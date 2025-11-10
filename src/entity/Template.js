const { EntitySchema } = require('typeorm');

module.exports = new EntitySchema({
    name: "Template",
    tableName: "Templates",
    columns: {
        id: {
            primary: true,
            type: "int",
            generated: true
        },
        productCode: {
            type: "varchar",
            length: 50
        },
        endorseType: {
            type: "varchar",
            length: 50
        },
        eventDescription: {
            type: "varchar",
            length: 100,
            nullable: true
        },
        defaultValues: {
            type: "text",
            nullable: true
        },
        createdAt: {
            type: "datetime",
            createDate: true
        },
        updatedAt: {
            type: "datetime",
            updateDate: true
        }
    }
});