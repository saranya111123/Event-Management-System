const mysql = require('mysql2/promise');
require('dotenv').config();

/**
 * 🌉 THE DATA BRIDGE
 * This script copies your local events and registrations to Railway.
 */
async function migrate() {
    console.log('🚀 Starting Data Migration...');

    // 1. Connect to LOCAL
    const local = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || 'rexyroot',
        database: process.env.DB_NAME || 'event_management'
    });
    console.log('✅ Connected to LOCAL database.');

    // 2. Connect to RAILWAY (Replace with your actual Railway MYSQL_URL if this fails)
    const railwayUrl = process.env.MYSQL_URL || 'mysql://root:KorVUoHOOsoLBWtjyPwmLDJDnTxqMfqu@shinkansen.proxy.rlwy.net:30530/railway';
    const railway = await mysql.createConnection(railwayUrl);
    console.log('✅ Connected to RAILWAY database.');

    try {
        console.log('🛡️ Hardening Railway Schema for migration...');
        // Force the role column to be VARCHAR to prevent "Data Truncated" ENUM errors
        await railway.execute('ALTER TABLE users MODIFY COLUMN role VARCHAR(50)');
        
        console.log('🧹 Cleaning Railway tables...');
        await railway.execute('SET FOREIGN_KEY_CHECKS = 0');
        await railway.execute('TRUNCATE TABLE users');
        await railway.execute('TRUNCATE TABLE events');
        await railway.execute('TRUNCATE TABLE registrations');
        await railway.execute('SET FOREIGN_KEY_CHECKS = 1');

        // 3. Migrate USERS
        console.log('👥 Migrating Users...');
        const [users] = await local.execute('SELECT * FROM users');
        for (const user of users) {
            // Standardize role to "superadmin" if it was "super-admin"
            const role = user.role === 'super-admin' ? 'superadmin' : user.role;
            const email = user.email || `${user.username}@krce.ac.in`;
            
            await railway.execute(
                'INSERT INTO users (id, username, email, password, role, department, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
                [user.id, user.username, email, user.password, role, user.department, user.created_at]
            );
        }
        console.log(`✅ Migrated ${users.length} users.`);

        // 4. Migrate EVENTS
        console.log('📅 Migrating Events...');
        const [events] = await local.execute('SELECT * FROM events');
        for (const event of events) {
            await railway.execute(
                'INSERT INTO events (id, name, date_time, deadline, venue, description, max_participants, brochure_path, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [event.id, event.name, event.date_time, event.deadline, event.venue, event.description, event.max_participants, event.brochure_path, event.created_by, event.created_at]
            );
        }
        console.log(`✅ Migrated ${events.length} events.`);

        // 5. Migrate REGISTRATIONS
        console.log('📝 Migrating Registrations...');
        const [regs] = await local.execute('SELECT * FROM registrations');
        for (const r of regs) {
            await railway.execute(
                'INSERT INTO registrations (id, user_id, event_id, student_name, roll_no, email_id, phone_no, num_participants, certificate_path, registered_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [r.id, r.user_id, r.event_id, r.student_name, r.roll_no, r.email_id, r.phone_no, r.num_participants, r.certificate_path, r.registered_at]
            );
        }
        console.log(`✅ Migrated ${regs.length} registrations.`);

        console.log('\n🎉 ALL DATA MIGRATED SUCCESSFULLY TO RAILWAY!');
        console.log('You can now refresh your Railway dashboard.');

    } catch (err) {
        console.error('\n❌ MIGRATION FAILED:', err.message);
    } finally {
        await local.end();
        await railway.end();
    }
}

migrate();
