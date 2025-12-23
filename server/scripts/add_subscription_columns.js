const { pool } = require('../config/db');
const fs = require('fs');
const path = require('path');

async function runMigration() {
    try {
        const sql = fs.readFileSync(
            path.join(__dirname, '../database/migrations/add_subscription_columns.sql'),
            'utf8'
        );

        const statements = sql.split(';').filter(stmt => stmt.trim());

        for (const statement of statements) {
            if (statement.trim()) {
                await pool.query(statement);
                console.log('✅ Executed:', statement.substring(0, 50) + '...');
            }
        }

        console.log('\n✅ Migration completed successfully!');

        // Verify columns exist
        const [columns] = await pool.query("SHOW COLUMNS FROM shops LIKE 'subscription%'");
        console.log('\nNew columns:');
        columns.forEach(col => console.log('-', col.Field));

        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        process.exit(1);
    }
}

runMigration();
