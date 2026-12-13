const mysql = require('mysql2/promise');
require('dotenv').config();

async function wipeData() {
    console.log('🧹 Preparing to clear events and registrations...');
    
    // Connect to RAILWAY (Uses the verified credentials)
    const railwayUrl = process.env.MYSQL_URL || 'mysql://root:KorVUoHOOsoLBWtjyPwmLDJDnTxqMfqu@shinkansen.proxy.rlwy.net:30530/railway';
    
    let connection;
    try {
        connection = await mysql.createConnection(railwayUrl);
        console.log('✅ Connected to Railway.');

        console.log('🗑️ Deleting all registrations...');
        await connection.execute('DELETE FROM registrations');
        
        console.log('🗑️ Deleting all events...');
        await connection.execute('DELETE FROM events');
        
        // Reset Auto-Increments
        await connection.execute('ALTER TABLE registrations AUTO_INCREMENT = 1');
        await connection.execute('ALTER TABLE events AUTO_INCREMENT = 1');

        console.log('\n✨ ALL DATA CLEARED! Your database is now fresh and ready.');
    } catch (err) {
        console.error('❌ WIPE FAILED:', err.message);
    } finally {
        if (connection) await connection.end();
    }
}

wipeData();
