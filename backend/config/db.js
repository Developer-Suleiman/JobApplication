const mariadb = require('mariadb');

// Connection details come from backend/.env (see .env.example)
const pool = mariadb.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'job_tracker',
    connectionLimit: 5
});

module.exports = pool;
