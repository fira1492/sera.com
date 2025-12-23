const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

async function runMigration() {
    try {
        console.log('Connecting to database...');
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            multipleStatements: true
        });

        console.log('Reading migration file...');
        const migrationPath = path.join(__dirname, '../database/migrations/add_otp_columns.sql');
        const sql = fs.readFileSync(migrationPath, 'utf8');

        console.log('Executing migration...');
        await connection.query(sql);

        console.log('✅ Migration executed successfully');
        await connection.end();
    } catch (error) {
        console.error('❌ Migration failed:', error.message);
        if (error.code === 'ER_DUP_FIELDNAME') {
            console.log('Columns already exist, skipping.');
        } else {
            process.exit(1);
        }
    }
}

runMigration();
