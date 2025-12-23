
const { pool } = require('./config/db');

async function debugSchema() {
    try {
        const [rows] = await pool.query("DESCRIBE shops");
        console.log('--- SHOPS TABLE SCHEMA ---');
        console.log(JSON.stringify(rows, null, 2));
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

debugSchema();
