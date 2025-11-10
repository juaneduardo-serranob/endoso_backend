require('reflect-metadata');
const { createConnection } = require('typeorm');
const dbConfig = require('../src/config/database');
const CreateTemplatesSchema = require('../src/migrations/1699454000000-CreateTemplatesSchema');

/**
 * Script para ejecutar migraciones usando TypeORM
 */
async function runMigrations() {
  console.log('🔄 Iniciando ejecución de migraciones...\n');
  console.log('📋 Configuración de BD:');
  console.log(`   - Host: ${dbConfig.host}`);
  console.log(`   - Database: ${dbConfig.database}`);
  console.log(`   - Username: ${dbConfig.username}\n`);

  let connection = null;

  try {
    // Crear conexión
    console.log('🔌 Conectando a la base de datos...');
    connection = await createConnection({
      ...dbConfig,
      entities: [] // No necesitamos entidades para migraciones
    });
    console.log('✅ Conexión establecida\n');

    const queryRunner = connection.createQueryRunner();
    await queryRunner.connect();

    // Verificar si las tablas ya existen
    const tables = await queryRunner.query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_TYPE = 'BASE TABLE' 
      AND TABLE_NAME IN ('Templates', 'DynamicDataConfigs', 'EventAppliedConfigs')
    `);

    const existingTables = tables.map(t => t.TABLE_NAME);
    
    if (existingTables.length > 0) {
      console.log('⚠️  Las siguientes tablas ya existen:');
      existingTables.forEach(t => console.log(`   - ${t}`));
      console.log('\n💡 Si deseas recrearlas, elimínalas primero o ejecuta el script de setup-db\n');
      
      // Verificar si falta el campo eventDescription
      const templateColumns = await queryRunner.query(`
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_NAME = 'Templates' AND COLUMN_NAME = 'eventDescription'
      `);

      if (templateColumns.length === 0) {
        console.log('🔧 Agregando campo eventDescription a la tabla Templates...');
        await queryRunner.query(`
          ALTER TABLE Templates 
          ADD eventDescription VARCHAR(100) NULL
        `);
        console.log('✅ Campo eventDescription agregado\n');
      }
    } else {
      // Ejecutar migración
      console.log('📦 Ejecutando migración: CreateTemplatesSchema...');
      const migration = new CreateTemplatesSchema();
      await migration.up(queryRunner);
      console.log('✅ Migración ejecutada exitosamente\n');
    }

    await queryRunner.release();
    await connection.close();

    console.log('🎉 Migraciones completadas exitosamente!');
    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error ejecutando migraciones:\n');
    console.error('📝 Detalles del error:');
    console.error(`   - Mensaje: ${error.message}`);
    
    if (error.code) {
      console.error(`   - Código: ${error.code}`);
    }

    if (error.number) {
      console.error(`   - Número de error SQL: ${error.number}`);
    }

    console.error('\n💡 Posibles soluciones:');
    console.error('   1. Verificar que SQL Server esté ejecutándose');
    console.error('   2. Verificar credenciales de base de datos');
    console.error('   3. Verificar que la base de datos exista');
    console.error('   4. Verificar permisos del usuario\n');

    if (connection && connection.isConnected) {
      await connection.close();
    }

    process.exit(1);
  }
}

// Ejecutar migraciones
runMigrations().catch(error => {
  console.error('Error fatal:', error);
  process.exit(1);
});

