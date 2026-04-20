const pool = require('./db');

async function initDatabase(){
    const sql = `
    CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        avatar_url VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
    `;
const blacklistTable =  `
    CREATE TABLE IF NOT EXISTS token_blacklist(
        id INT AUTO_INCREMENT PRIMARY KEY,
        token TEXT NOT NULL,
        expired_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`;

    await pool.query(sql);
    await pool.query(blacklistTable);
    console.log("Database initialized - users & token_blackelist tables ready");
}
module.exports = initDatabase;