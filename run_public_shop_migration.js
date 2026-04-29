const mysql = require('mysql2/promise');
require('dotenv').config();

async function runMigration() {
    let connection;
    
    try {
        console.log('🔄 Connecting to database...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'sera_inventory',
            multipleStatements: true
        });

        console.log('✅ Connected to database');
        console.log('🔄 Running public shop info migration...');

        // Check if columns already exist
        const [columns] = await connection.query(`
            SELECT COLUMN_NAME 
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'shops' AND COLUMN_NAME IN ('address', 'city', 'phone', 'latitude', 'longitude', 'is_public', 'opening_hours')
        `, [process.env.DB_NAME || 'sera_inventory']);

        const existingColumns = columns.map(c => c.COLUMN_NAME);
        console.log('📋 Existing columns:', existingColumns);

        // Add missing columns
        const columnsToAdd = [
            { name: 'address', sql: 'ADD COLUMN address TEXT DEFAULT NULL' },
            { name: 'city', sql: 'ADD COLUMN city VARCHAR(100) DEFAULT NULL' },
            { name: 'latitude', sql: 'ADD COLUMN latitude DECIMAL(10, 8) DEFAULT NULL' },
            { name: 'longitude', sql: 'ADD COLUMN longitude DECIMAL(11, 8) DEFAULT NULL' },
            { name: 'phone', sql: 'ADD COLUMN phone VARCHAR(20) DEFAULT NULL' },
            { name: 'is_public', sql: 'ADD COLUMN is_public BOOLEAN DEFAULT TRUE' },
            { name: 'opening_hours', sql: 'ADD COLUMN opening_hours TEXT DEFAULT NULL' }
        ];

        for (const col of columnsToAdd) {
            if (!existingColumns.includes(col.name)) {
                console.log(`➕ Adding column: ${col.name}`);
                await connection.query(`ALTER TABLE shops ${col.sql}`);
            } else {
                console.log(`✓ Column ${col.name} already exists`);
            }
        }

        // Create indexes
        console.log('🔄 Creating indexes...');
        
        try {
            await connection.query('CREATE INDEX idx_city ON shops(city)');
            console.log('✓ Created index: idx_city');
        } catch (e) {
            if (e.code === 'ER_DUP_KEYNAME') {
                console.log('✓ Index idx_city already exists');
            } else {
                throw e;
            }
        }

        try {
            await connection.query('CREATE INDEX idx_location ON shops(latitude, longitude)');
            console.log('✓ Created index: idx_location');
        } catch (e) {
            if (e.code === 'ER_DUP_KEYNAME') {
                console.log('✓ Index idx_location already exists');
            } else {
                throw e;
            }
        }

        try {
            await connection.query('CREATE INDEX idx_public ON shops(is_public)');
            console.log('✓ Created index: idx_public');
        } catch (e) {
            if (e.code === 'ER_DUP_KEYNAME') {
                console.log('✓ Index idx_public already exists');
            } else {
                throw e;
            }
        }

        console.log('✅ Migration completed successfully!');
        console.log('\n📝 Next steps:');
        console.log('1. Shop owners can now set their location at: /settings/shop');
        console.log('2. Public search is available at: /search');
        console.log('3. API endpoints: /api/public/search, /api/public/shops');

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
            console.log('🔌 Database connection closed');
        }
    }
}

runMigration();
