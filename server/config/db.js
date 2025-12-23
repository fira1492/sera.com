const { Pool } = require('pg');
require('dotenv').config();

// Create connection pool
const poolConfig = process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: process.env.DB_PORT || 5432,
    };

const pool = new Pool({
    ...poolConfig,
    ssl: {
        rejectUnauthorized: false // Required for Supabase/Render
    },
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30000,
    max: 20
});

// Compatibility wrapper to allow MySQL-style '?' placeholders
// and return [rows] like mysql2/promise
const originalQuery = pool.query.bind(pool);
pool.query = async (text, params) => {
    let queryText = text.trim();
    const isInsert = queryText.toUpperCase().startsWith('INSERT');

    if (params && Array.isArray(params)) {
        let index = 1;
        queryText = queryText.replace(/\?/g, () => `$${index++}`);
    }

    // Auto-append RETURNING id for PostgreSQL inserts to emulate MySQL's lastInsertId
    if (isInsert && !queryText.toUpperCase().includes('RETURNING')) {
        queryText += ' RETURNING id';
    }

    try {
        const result = await originalQuery(queryText, params);

        // Emulate mysql2 return format [rows, fields]
        const rows = result.rows;

        // If it was an insert, ensure we have an insertId property for compatibility
        if (isInsert && rows.length > 0) {
            const insertId = rows[0].id;
            // Attach to the array itself so const [result] = await pool.query(...) works
            // and result.insertId is accessible.
            rows.insertId = insertId;
            // Also handle case where result is treated as the first element
            rows[0].insertId = insertId;
        }

        return [rows, result.fields];
    } catch (error) {
        console.error('Database Query Error:', error.message);
        console.error('Query:', queryText);
        throw error;
    }
};

// Test connection
const testConnection = async () => {
    try {
        const client = await pool.connect();
        console.log('✅ Supabase PostgreSQL connected successfully');
        client.release();
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        process.exit(1);
    }
};

module.exports = { pool, testConnection };
