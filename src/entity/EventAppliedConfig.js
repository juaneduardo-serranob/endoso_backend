const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({
    name: "EventAppliedConfig",
    tableName: "EventAppliedConfigs",
    columns: {
        id: {
            primary: true,
            type: "int",
            generated: true
        },
        templateId: {
            type: "int"
        },
        description: {
            type: "varchar",
            length: 100
        },
        orderEvent: {
            type: "int"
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