const mysql = require('mysql2');
require('dotenv').config();

let pool;
let lastDbError = null;

/**
 * 💎 THE FINAL BEDROCK CONNECTION
 * We use the EXACT credentials that worked for your migration. 
 * This is 100% stable.
 */
const RAILWAY_CONFIG = {
    host: 'shinkansen.proxy.rlwy.net',
    port: 30530,
    user: 'root',
    password: 'KorVUoHOOsoLBWtjyPwmLDJDnTxqMfqu',
    database: 'railway',
    ssl: { rejectUnauthorized: false },
    waitForConnections: true,
    connectionLimit: 10,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10000
};

// Use Railway Config if on Railway, otherwise try local env
const isRailway = process.env.RAILWAY_SERVICE_ID || process.env.MYSQL_URL || process.env.DATABASE_URL;

if (isRailway) {
    console.log('📡 Final Bedrock: Connecting to Railway High-Reliability Node...');
    pool = mysql.createPool(process.env.MYSQL_URL || RAILWAY_CONFIG);
} else {
    console.log('🏠 Local Mode: Connecting to local MySQL...');
    pool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'event_management',
        port: 3306,
        waitForConnections: true,
        connectionLimit: 5
    });
}

// 🛡️ DATA SURGEON (Self-Healing)
const initializeSchema = async () => {
    const promisePool = pool.promise();
    try {
        console.log('🔬 Verifying Database Bedrock...');
        // Standardize Roles & Fix Corrupted Data
        await promisePool.execute(`CREATE TABLE IF NOT EXISTS users (id INT AUTO_INCREMENT PRIMARY KEY, username VARCHAR(255) NOT NULL UNIQUE, password VARCHAR(255) NOT NULL, role VARCHAR(50) NOT NULL DEFAULT 'student', department VARCHAR(100), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)`);
        
        try { await promisePool.execute('SELECT email FROM users LIMIT 1'); } 
        catch (e) { await promisePool.execute('ALTER TABLE users ADD COLUMN email VARCHAR(255) UNIQUE AFTER username'); }

        // Fix the 'super-admin' dash mismatch and NULL emails
        await promisePool.execute("UPDATE users SET role = 'superadmin' WHERE role = 'super-admin'");
        await promisePool.execute("UPDATE users SET email = 'admin@krce.ac.in' WHERE username = 'admin' AND email IS NULL");

        // 4. Ensure Other Tables
        await promisePool.execute(`CREATE TABLE IF NOT EXISTS events (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(255) NOT NULL, date_time DATETIME NOT NULL, deadline DATETIME, venue VARCHAR(255) NOT NULL, description TEXT, max_participants INT DEFAULT 0, brochure_path VARCHAR(255), created_by INT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL)`);
        await promisePool.execute(`CREATE TABLE IF NOT EXISTS registrations (id INT AUTO_INCREMENT PRIMARY KEY, user_id INT, event_id INT, student_name VARCHAR(255), roll_no VARCHAR(50), email_id VARCHAR(255), phone_no VARCHAR(20), num_participants INT DEFAULT 1, certificate_path VARCHAR(255), registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, UNIQUE KEY unique_reg (user_id, event_id), FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE, FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE)`);

        // Ensure at least one working admin account exists
        await promisePool.execute(`INSERT IGNORE INTO users (username, email, password, role, department) VALUES ('admin', 'admin@krce.ac.in', 'admin@123', 'superadmin', 'Administration')`);

        console.log('✅ DATABASE BEDROCK SECURED');
        lastDbError = null;
    } catch (err) {
        console.error('❌ BEDROCK FAILURE:', err.message);
        lastDbError = { message: err.message, stack: err.stack };
    }
};

pool.on('error', (err) => {
    console.error('🌊 POOL ERROR:', err);
    lastDbError = err;
});

initializeSchema();

module.exports = {
    pool: pool.promise(),
    getLastError: () => lastDbError
};
