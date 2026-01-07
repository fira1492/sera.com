const { pool } = require('./config/db');

async function debugDatabase() {
    try {
        console.log('🔍 Checking database connection...');
        await pool.query('SELECT 1');
        console.log('✅ Database connected.');

        console.log('\n📊 Checking `shops` table columns...');
        try {
            // Attempt to select business_type from shops
            const [cols] = await pool.query("SHOW COLUMNS FROM shops LIKE 'business_type'");
            if (cols.length > 0) {
                console.log('✅ Column `business_type` EXISTS in `shops`. Details:', cols[0]);
            } else {
                console.error('❌ Column `business_type` DOES NOT EXIST in `shops` table!');
            }
        } catch (e) {
            console.error('⚠️ Checking columns failed (might be PostgreSQL?). Error:', e.message);
        }

        console.log('\n👥 Checking recent users...');
        const [users] = await pool.query('SELECT id, name, email, role_id, shop_id FROM users ORDER BY id DESC LIMIT 5');
        console.table(users);

        console.log('\n🏪 Checking recent shops...');
        try {
            const [shops] = await pool.query('SELECT id, name, owner_id, business_type FROM shops ORDER BY id DESC LIMIT 5');
            console.table(shops);
        } catch (e) {
            console.error('❌ Failed to select from shops (maybe bad column?):', e.message);
        }

    } catch (error) {
        console.error('❌ Critical Error:', error);
    } finally {
        process.exit();
    }
}

debugDatabase();
