const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({
    name: "DynamicDataConfig",
    tableName: "DynamicDataConfigs",
    columns: {
        id: {
            primary: true,
            type: "int",
            generated: true
        },
        templateId: {
            type: "int"
        },
        label: {
            type: "varchar",
            length: 100
        },
        orderIndex: {
            type: "int"
        },
        defaultValue: {
            type: "varchar",
            length: 255,
            nullable: true
        },
        isRequired: {
            type: "bit",
            default: true
        }
    },
    relations: {
        template: {
            target: "Template",
            type: "many-to-one",
            joinColumn: { name: "templateId" },
            onDelete: "CASCADE"
        }
    }
});