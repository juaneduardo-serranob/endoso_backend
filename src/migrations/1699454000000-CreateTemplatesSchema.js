const { MigrationInterface, QueryRunner } = require("typeorm");

module.exports = class CreateTemplatesSchema1699454000000 {

    async up(queryRunner) {
        // Crear tabla Templates
        await queryRunner.query(`
            CREATE TABLE Templates (
                id INT IDENTITY(1,1) PRIMARY KEY,
                productCode VARCHAR(50) NOT NULL,
                endorseType VARCHAR(50) NOT NULL,
                eventDescription VARCHAR(100),
                defaultValues TEXT,
                createdAt DATETIME DEFAULT GETDATE(),
                updatedAt DATETIME DEFAULT GETDATE(),
                CONSTRAINT UC_Template UNIQUE (productCode, endorseType)
            )
        `);

        // Crear tabla DynamicDataConfigs
        await queryRunner.query(`
            CREATE TABLE DynamicDataConfigs (
                id INT IDENTITY(1,1) PRIMARY KEY,
                templateId INT NOT NULL,
                label VARCHAR(100) NOT NULL,
                orderIndex INT NOT NULL,
                defaultValue VARCHAR(255),
                isRequired BIT DEFAULT 1,
                CONSTRAINT FK_DynamicData_Template FOREIGN KEY (templateId)
                    REFERENCES Templates(id) ON DELETE CASCADE
            )
        `);

        // Crear tabla EventAppliedConfigs
        await queryRunner.query(`
            CREATE TABLE EventAppliedConfigs (
                id INT IDENTITY(1,1) PRIMARY KEY,
                templateId INT NOT NULL,
                description VARCHAR(100) NOT NULL,
                orderEvent INT NOT NULL,
                isRequired BIT DEFAULT 1,
                CONSTRAINT FK_EventApplied_Template FOREIGN KEY (templateId)
                    REFERENCES Templates(id) ON DELETE CASCADE
            )
        `);

        // Crear índices
        await queryRunner.query(`
            CREATE INDEX IX_Template_Product_Endorse 
            ON Templates(productCode, endorseType)
        `);

        await queryRunner.query(`
            CREATE INDEX IX_DynamicData_Template 
            ON DynamicDataConfigs(templateId)
        `);

        await queryRunner.query(`
            CREATE INDEX IX_EventApplied_Template 
            ON EventAppliedConfigs(templateId)
        `);
    }

    async down(queryRunner) {
        // Eliminar índices
        await queryRunner.query(`DROP INDEX IF EXISTS IX_EventApplied_Template ON EventAppliedConfigs`);
        await queryRunner.query(`DROP INDEX IF EXISTS IX_DynamicData_Template ON DynamicDataConfigs`);
        await queryRunner.query(`DROP INDEX IF EXISTS IX_Template_Product_Endorse ON Templates`);

        // Eliminar tablas
        await queryRunner.query(`DROP TABLE IF EXISTS EventAppliedConfigs`);
        await queryRunner.query(`DROP TABLE IF EXISTS DynamicDataConfigs`);
        await queryRunner.query(`DROP TABLE IF EXISTS Templates`);
    }
}