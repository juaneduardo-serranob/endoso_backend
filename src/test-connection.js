const { createConnection } = require('typeorm');
const dbConfig = require('./config/database');

async function testConnection() {
  console.log('🔍 Probando conexión a SQL Server...\n');
  console.log('📋 Configuración:');
  console.log(`   - Host: ${dbConfig.host}`);
  console.log(`   - Port: ${dbConfig.port || 'default (1433)'}`);
  console.log(`   - Instance: ${dbConfig.options?.instanceName || 'default'}`);
  console.log(`   - Database: ${dbConfig.database}`);
  console.log(`   - Username: ${dbConfig.username}`);
  console.log(`   - Type: ${dbConfig.type}\n`);

  let connection = null;

  try {
    // Crear configuración para la prueba (sin entidades para simplificar)
    const testConfig = {
      type: dbConfig.type,
      host: dbConfig.host,
      port: dbConfig.port,
      username: dbConfig.username,
      password: dbConfig.password,
      database: dbConfig.database,
      options: dbConfig.options || {},
      synchronize: false,
      logging: false
    };

    console.log('⏳ Intentando conectar...\n');

    connection = await createConnection(testConfig);

    console.log('✅ ¡Conexión exitosa!\n');
    console.log('📊 Información de la conexión:');
    console.log(`   - Estado: ${connection.isConnected ? 'Conectado' : 'Desconectado'}`);
    console.log(`   - Base de datos: ${connection.options.database}`);
    console.log(`   - Driver: ${connection.driver.constructor.name}\n`);

    // Probar una consulta simple
    console.log('🔬 Ejecutando consulta de prueba...');
    const result = await connection.query('SELECT @@VERSION as version, DB_NAME() as currentDB, @@SERVERNAME as serverName');
    
    if (result && result.length > 0) {
      console.log('✅ Consulta ejecutada correctamente\n');
      console.log('📋 Información del servidor:');
      console.log(`   - Servidor: ${result[0].serverName || 'N/A'}`);
      console.log(`   - Base de datos actual: ${result[0].currentDB}`);
      console.log(`   - Versión SQL Server: ${result[0].version.substring(0, 50)}...\n`);
    }

    console.log('🎉 ¡Prueba de conexión completada exitosamente!');

  } catch (error) {
    console.error('\n❌ Error al conectar con SQL Server:\n');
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
    console.error('   2. Verificar que el nombre del servidor/instancia sea correcto');
    console.error('   3. Verificar credenciales (usuario y contraseña)');
    console.error('   4. Verificar que la base de datos exista');
    console.error('   5. Verificar que el puerto 1433 esté abierto (si se especifica)');
    console.error('   6. Verificar configuración de firewall\n');

    process.exit(1);
  } finally {
    if (connection && connection.isConnected) {
      await connection.close();
      console.log('\n🔌 Conexión cerrada.');
    }
  }
}

// Ejecutar la prueba
testConnection().catch(error => {
  console.error('Error fatal:', error);
  process.exit(1);
});
