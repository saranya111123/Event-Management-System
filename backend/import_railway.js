const mysql = require('mysql2/promise');

async function importSchema() {
    console.log('Connecting to Railway MySQL...');
    
    const connection = await mysql.createConnection({
        host: 'shinkansen.proxy.rlwy.net',
        port: 30530,
        user: 'root',
        password: 'KorVUoHOOsoLBWtjyPwmLDJDnTxqMfqu',
        database: 'railway',
        ssl: { rejectUnauthorized: false }
    });

    console.log('Connected successfully!');

    const queries = [
        `CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(50) NOT NULL UNIQUE,
            email VARCHAR(100) UNIQUE,
            password VARCHAR(255) NOT NULL,
            role ENUM('student', 'admin', 'super-admin') DEFAULT 'student',
            department VARCHAR(50) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS events (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            date_time DATETIME NOT NULL,
            deadline DATETIME,
            venue VARCHAR(100) NOT NULL,
            description TEXT,
            max_participants INT NOT NULL,
            brochure_path VARCHAR(255),
            created_by INT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (created_by) REFERENCES users(id)
        )`,
        `CREATE TABLE IF NOT EXISTS registrations (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            event_id INT,
            student_name VARCHAR(100),
            roll_no VARCHAR(50),
            num_participants INT DEFAULT 1,
            email_id VARCHAR(100),
            phone_no VARCHAR(20),
            certificate_path VARCHAR(255),
            registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (event_id) REFERENCES events(id),
            UNIQUE KEY unique_registration (user_id, event_id)
        )`,
        `INSERT IGNORE INTO users (username, password, role, department) VALUES ('superadmin', '$2b$10$rQZ9uAVUe6TjGHxJvgRfEeKj6d.KJ3dLt.lLrgXTp9V7IXDm5pMOi', 'super-admin', 'Administration')`
    ];

    const labels = ['users table', 'events table', 'registrations table', 'super-admin account'];

    for (let i = 0; i < queries.length; i++) {
        try {
            await connection.execute(queries[i]);
            console.log(`✅ Created: ${labels[i]}`);
        } catch (err) {
            console.error(`❌ Error on ${labels[i]}: ${err.message}`);
        }
    }

    await connection.end();
    console.log('\n🎉 Done! Railway database is fully set up.');
}

importSchema().catch(err => {
    console.error('Connection failed:', err.message);
    process.exit(1);
});
