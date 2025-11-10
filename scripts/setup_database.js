require('reflect-metadata');
const sql = require('mssql');
const dbConfig = require('../src/config/database');

/**
 * Script para crear la base de datos y tablas si no existen
 * Usa las credenciales de src/config/database.js
 */
async function createDatabase() {
    console.log('🔧 Configurando base de datos...\n');
    console.log('📋 Configuración:');
    console.log(`   - Host: ${dbConfig.host}`);
    console.log(`   - Database: ${dbConfig.database}`);
    console.log(`   - Username: ${dbConfig.username}\n`);

    const config = {
        user: dbConfig.username,
        password: dbConfig.password,
        server: dbConfig.host,
        port: dbConfig.port,
        options: {
            trustServerCertificate: dbConfig.options.trustServerCertificate,
            encrypt: dbConfig.options.encrypt,
            enableArithAbort: dbConfig.options.enableArithAbort
        }
    };

    try {
        // Conectar a SQL Server (sin especificar base de datos)
        console.log('🔌 Conectando a SQL Server...');
        let pool = await sql.connect(config);
        console.log('✅ Conectado a SQL Server\n');
        
        // Crear la base de datos si no existe
        console.log(`📦 Verificando/Creando base de datos: ${dbConfig.database}...`);
        await pool.request().query(`
            IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = '${dbConfig.database}')
            BEGIN
                CREATE DATABASE [${dbConfig.database}];
            END
        `);
        console.log(`✅ Base de datos ${dbConfig.database} lista\n`);

        // Cerrar la conexión
        await pool.close();

        // Reconectar especificando la base de datos
        const dbConfigWithDb = { ...config, database: dbConfig.database };
        pool = await sql.connect(dbConfigWithDb);
        console.log(`🔌 Conectado a base de datos: ${dbConfig.database}\n`);

        // Verificar si las tablas ya existen
        const tablesCheck = await pool.request().query(`
            SELECT TABLE_NAME 
            FROM INFORMATION_SCHEMA.TABLES 
            WHERE TABLE_TYPE = 'BASE TABLE' 
            AND TABLE_NAME IN ('Templates', 'DynamicDataConfigs', 'EventAppliedConfigs')
        `);

        if (tablesCheck.recordset.length > 0) {
            console.log('⚠️  Las siguientes tablas ya existen:');
            tablesCheck.recordset.forEach(t => console.log(`   - ${t.TABLE_NAME}`));
            console.log('\n💡 Para recrearlas, elimínalas primero o ejecuta: npm run migrate\n');
        } else {
            // Crear tablas
            console.log('📦 Creando tablas...');
            await pool.request().query(`
                CREATE TABLE Templates (
                    id INT IDENTITY(1,1) PRIMARY KEY,
                    productCode VARCHAR(50) NOT NULL,
                    endorseType VARCHAR(50) NOT NULL,
                    eventDescription VARCHAR(100),
                    defaultValues TEXT,
                    createdAt DATETIME DEFAULT GETDATE(),
                    updatedAt DATETIME DEFAULT GETDATE(),
                    CONSTRAINT UC_Template UNIQUE (productCode, endorseType)
                );

                CREATE TABLE DynamicDataConfigs (
                    id INT IDENTITY(1,1) PRIMARY KEY,
                    templateId INT NOT NULL,
                    label VARCHAR(100) NOT NULL,
                    orderIndex INT NOT NULL,
                    defaultValue VARCHAR(255),
                    isRequired BIT DEFAULT 1,
                    CONSTRAINT FK_DynamicData_Template FOREIGN KEY (templateId)
                        REFERENCES Templates(id) ON DELETE CASCADE
                );

                CREATE TABLE EventAppliedConfigs (
                    id INT IDENTITY(1,1) PRIMARY KEY,
                    templateId INT NOT NULL,
                    description VARCHAR(100) NOT NULL,
                    orderEvent INT NOT NULL,
                    isRequired BIT DEFAULT 1,
                    CONSTRAINT FK_EventApplied_Template FOREIGN KEY (templateId)
                        REFERENCES Templates(id) ON DELETE CASCADE
                );

                -- Crear índices
                CREATE INDEX IX_Template_Product_Endorse ON Templates(productCode, endorseType);
                CREATE INDEX IX_DynamicData_Template ON DynamicDataConfigs(templateId);
                CREATE INDEX IX_EventApplied_Template ON EventAppliedConfigs(templateId);
            `);
            console.log('✅ Tablas creadas exitosamente\n');
        }

        await pool.close();
        console.log('🎉 Configuración de base de datos completada!');
        console.log('\n📝 Próximos pasos:');
        console.log('   1. Ejecutar migraciones: npm run migrate');
        console.log('   2. Poblar datos: npm run seed');
        console.log('   3. Probar conexión: npm run test-connection\n');

        process.exit(0);

    } catch (err) {
        console.error('\n❌ Error configurando base de datos:\n');
        console.error('📝 Detalles del error:');
        console.error(`   - Mensaje: ${err.message}`);
        
        if (err.code) {
            console.error(`   - Código: ${err.code}`);
        }

        if (err.number) {
            console.error(`   - Número de error SQL: ${err.number}`);
        }

        console.error('\n💡 Posibles soluciones:');
        console.error('   1. Verificar que SQL Server esté ejecutándose');
        console.error('   2. Verificar credenciales de base de datos');
        console.error('   3. Verificar permisos del usuario');
        console.error('   4. Verificar configuración de firewall\n');

        process.exit(1);
    }
}

createDatabase();
