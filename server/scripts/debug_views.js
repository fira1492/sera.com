const mysql = require('mysql2/promise');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

async function checkDB() {
    console.log('🔍 Checking Broadcast Views Table...');

    const config = {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME
    };

    try {
        const connection = await mysql.createConnection(config);

        // 1. Check if table exists
        const [tables] = await connection.query(`SHOW TABLES LIKE 'broadcast_views'`);
        if (tables.length === 0) {
            console.error('❌ Table broadcast_views DOES NOT EXIST!');
        } else {
            console.log('✅ Table broadcast_views exists.');

            // 2. Check columns
            const [columns] = await connection.query(`SHOW COLUMNS FROM broadcast_views`);
            console.log('Columns:', columns.map(c => c.Field).join(', '));

            // 3. Check data
            const [rows] = await connection.query(`SELECT * FROM broadcast_views`);
            console.log(`📊 Total rows in broadcast_views: ${rows.length}`);
            if (rows.length > 0) console.log('Sample:', rows[0]);
        }

        // 4. Check broadcasts view_count
        const [broadcasts] = await connection.query(`SELECT id, message, view_count FROM broadcasts LIMIT 5`);
        console.log('📢 Broadcasts Data:', broadcasts);

        await connection.end();
    } catch (err) {
        console.error('Error:', err.message);
    }
}

checkDB();
