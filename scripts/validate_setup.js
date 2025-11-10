require('reflect-metadata');
const { getConnectionPromise } = require('../src/db');

/**
 * Script para validar que la configuración de BD esté correcta
 * y que las tablas existan con la estructura esperada
 */
async function validateSetup() {
  console.log('🔍 Validando configuración de base de datos...\n');

  let connection = null;

  try {
    // Probar conexión
    console.log('1️⃣ Probando conexión a BD...');
    connection = await getConnectionPromise();
    console.log('   ✅ Conexión establecida\n');

    // Verificar tablas
    console.log('2️⃣ Verificando tablas...');
    const tables = await connection.query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_TYPE = 'BASE TABLE' 
      AND TABLE_NAME IN ('Templates', 'DynamicDataConfigs', 'EventAppliedConfigs')
      ORDER BY TABLE_NAME
    `);

    const expectedTables = ['Templates', 'DynamicDataConfigs', 'EventAppliedConfigs'];
    const existingTables = tables.map(t => t.TABLE_NAME);

    for (const table of expectedTables) {
      if (existingTables.includes(table)) {
        console.log(`   ✅ Tabla ${table} existe`);
      } else {
        console.log(`   ❌ Tabla ${table} NO existe`);
        throw new Error(`Tabla ${table} no encontrada`);
      }
    }
    console.log('');

    // Verificar estructura de Templates
    console.log('3️⃣ Verificando estructura de tabla Templates...');
    const templateColumns = await connection.query(`
      SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'Templates'
      ORDER BY ORDINAL_POSITION
    `);

    const requiredColumns = ['id', 'productCode', 'endorseType', 'eventDescription', 'defaultValues', 'createdAt', 'updatedAt'];
    const existingColumns = templateColumns.map(c => c.COLUMN_NAME);

    for (const col of requiredColumns) {
      if (existingColumns.includes(col)) {
        console.log(`   ✅ Columna ${col} existe`);
      } else {
        console.log(`   ⚠️  Columna ${col} NO existe (puede ser opcional)`);
      }
    }
    console.log('');

    // Verificar datos de prueba
    console.log('4️⃣ Verificando datos en tablas...');
    const templateCount = await connection.query('SELECT COUNT(*) as count FROM Templates');
    const dynamicDataCount = await connection.query('SELECT COUNT(*) as count FROM DynamicDataConfigs');
    const eventAppliedCount = await connection.query('SELECT COUNT(*) as count FROM EventAppliedConfigs');

    console.log(`   - Templates: ${templateCount[0].count} registros`);
    console.log(`   - DynamicDataConfigs: ${dynamicDataCount[0].count} registros`);
    console.log(`   - EventAppliedConfigs: ${eventAppliedCount[0].count} registros`);

    if (templateCount[0].count === 0) {
      console.log('\n   ⚠️  No hay plantillas en la BD. Ejecuta: npm run seed\n');
    } else {
      console.log('   ✅ Hay datos en las tablas\n');
    }

    // Probar consulta de template
    console.log('5️⃣ Probando consulta de template...');
    const testTemplate = await connection.query(`
      SELECT TOP 1 id, productCode, endorseType, eventDescription
      FROM Templates
      WHERE productCode = 'Rumbo' AND endorseType = 'CambioFrecuencia'
    `);

    if (testTemplate && testTemplate.length > 0) {
      console.log('   ✅ Template de prueba encontrado');
      console.log(`      - ID: ${testTemplate[0].id}`);
      console.log(`      - Product: ${testTemplate[0].productCode}`);
      console.log(`      - Endorse Type: ${testTemplate[0].endorseType}`);
    } else {
      console.log('   ⚠️  Template de prueba no encontrado (ejecuta: npm run seed)');
    }
    console.log('');

    await connection.close();

    console.log('🎉 Validación completada exitosamente!');
    console.log('\n✅ La base de datos está configurada correctamente');
    console.log('✅ Puedes iniciar el servidor con: npm start\n');

    process.exit(0);

  } catch (error) {
    console.error('\n❌ Error en la validación:\n');
    console.error('📝 Detalles del error:');
    console.error(`   - Mensaje: ${error.message}`);
    
    if (error.code) {
      console.error(`   - Código: ${error.code}`);
    }

    console.error('\n💡 Posibles soluciones:');
    console.error('   1. Ejecutar setup: npm run setup-db');
    console.error('   2. Ejecutar migraciones: npm run migrate');
    console.error('   3. Verificar credenciales de BD\n');

    if (connection && connection.isConnected) {
      await connection.close();
    }

    process.exit(1);
  }
}

validateSetup();

