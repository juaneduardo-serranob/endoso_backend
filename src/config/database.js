module.exports = {
    type: "mssql",
    host: process.env.DB_HOST || "SQL5074.site4now.net",
    port: parseInt(process.env.DB_PORT) || 1433,
    username: process.env.DB_USERNAME || "db_a743a8_interseguro_admin",
    password: process.env.DB_PASSWORD || "interseguro0",
    database: process.env.DB_DATABASE || "db_a743a8_interseguro",
    entities: ["src/entity/*.js"],
    synchronize: false,
    options: {
        trustServerCertificate: process.env.DB_TRUST_CERT !== 'false',
        encrypt: process.env.DB_ENCRYPT !== 'false',
        enableArithAbort: true,
        connectionTimeout: parseInt(process.env.DB_CONNECTION_TIMEOUT) || 30000,
        requestTimeout: parseInt(process.env.DB_REQUEST_TIMEOUT) || 30000
    }
};
