const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || '3306',
    database : process.env.DB_NAME || "identity_db",
    user: process.env.DB_USER || "admin",
    password: process.env.DB_PASSWORD || "changeme",
    waitForConnections: true,
    connectionLimit: 10,
}
);
module.exports = pool;