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

// Compatibility wrapper to transform MySQL queries to PostgreSQL
const transformQuery = (text, params) => {
    let queryText = (text || '').trim();

    // 1. Replace MySQL ? with Postgres $1, $2, etc.
    if (params && Array.isArray(params)) {
        let index = 1;
        queryText = queryText.replace(/\?/g, () => `$${index++}`);
    }

    // 2. Replace double quotes with single quotes for string literals
    // Specifically targeting values like = "active" or "Shop Owner"
    queryText = queryText.replace(/"([^"]+)"/g, "'$1'");

    // 3. MySQL vs Postgres function differences
    queryText = queryText.replace(/DATE_SUB\(NOW\(\), INTERVAL (\d+) DAY\)/gi, "NOW() - INTERVAL '$1 days'");
    queryText = queryText.replace(/DATE_ADD\(NOW\(\), INTERVAL (\d+) DAY\)/gi, "NOW() + INTERVAL '$1 days'");

    // 4. Auto-append RETURNING id for inserts
    const isInsert = queryText.toUpperCase().startsWith('INSERT');
    if (isInsert && !queryText.toUpperCase().includes('RETURNING')) {
        queryText += ' RETURNING id';
    }

    return queryText;
};

const wrapResult = (result, isInsert) => {
    const rows = result.rows;
    if (isInsert && rows.length > 0) {
        const id = rows[0].id || rows[0].insertId;
        rows.insertId = id;
        rows[0].insertId = id;
    }
    return [rows, result.fields];
};

// Wrap the main pool query
const originalPoolQuery = pool.query.bind(pool);
pool.query = async (text, params) => {
    const queryText = transformQuery(text, params);
    const isInsert = queryText.toUpperCase().startsWith('INSERT');
    try {
        const result = await originalPoolQuery(queryText, params);
        return wrapResult(result, isInsert);
    } catch (error) {
        console.error('Database Query Error:', error.message);
        console.error('Query:', queryText);
        throw error;
    }
};

// Add mysql2 style connection pooling
pool.getConnection = async () => {
    const client = await pool.connect();

    // Wrap client.query
    const originalClientQuery = client.query.bind(client);
    client.query = async (text, params) => {
        const queryText = transformQuery(text, params);
        const isInsert = queryText.toUpperCase().startsWith('INSERT');
        try {
            const result = await originalClientQuery(queryText, params);
            return wrapResult(result, isInsert);
        } catch (error) {
            console.error('Transaction Query Error:', error.message);
            console.error('Query:', queryText);
            throw error;
        }
    };

    // Add transaction helpers
    client.beginTransaction = () => client.query('BEGIN');
    client.commit = () => client.query('COMMIT');
    client.rollback = () => client.query('ROLLBACK');

    // Add release alias
    client.release = client.release.bind(client);

    return client;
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
