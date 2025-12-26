const mysql = require('mysql2/promise');
const { Pool } = require('pg');
require('dotenv').config();

let rawPool;
let isPostgres = false;

// 1. Identify Database Type
if (process.env.DATABASE_URL) {
    isPostgres = true;
    rawPool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
        connectionTimeoutMillis: 2000, // Fail fast if pool is full
        idleTimeoutMillis: 5000,       // Release idle clients quickly
        max: 4                         // Strictly limit pool size for Render Free Tier
    });
} else {
    rawPool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'sera_inventory',
        waitForConnections: true,
        connectionLimit: 15,
        queueLimit: 0
    });
}

// 2. Query Transformation Logic (Postgres Compatibility)
const transformQuery = (text, params) => {
    if (typeof text !== 'string') return text;
    let queryText = text.trim();

    // MySQL '?' to Postgres '$1, $2...'
    if (params && Array.isArray(params)) {
        let index = 1;
        queryText = queryText.replace(/\?/g, () => `$${index++}`);
    }

    // Common MySQL to Postgres substitutions
    queryText = queryText.replace(/CURDATE\s*\(\s*\)/gi, "CURRENT_DATE");
    queryText = queryText.replace(/NOW\s*\(\s*\)/gi, "CURRENT_TIMESTAMP");
    queryText = queryText.replace(/DATE_FORMAT\s*\(\s*([^,]+)\s*,\s*'%b\s*%Y'\s*\)/gi, "TO_CHAR($1, 'Mon YYYY')");
    queryText = queryText.replace(/DATE_FORMAT\s*\(\s*([^,]+)\s*,\s*'%Y-%m-%d'\s*\)/gi, "TO_CHAR($1, 'YYYY-MM-DD')");
    queryText = queryText.replace(/DATE_FORMAT\s*\(\s*([^,]+)\s*,\s*'%Y-%m'\s*\)/gi, "TO_CHAR($1, 'YYYY-MM')");
    queryText = queryText.replace(/DATE\s*\(\s*([^)]+)\s*\)/gi, "($1)::date");

    // Additional translations for dashboard functionality
    queryText = queryText.replace(/DATE_SUB\s*\(\s*([^,]+)\s*,\s*INTERVAL\s*(\d+|\$\d+)\s*DAY\s*\)/gi, "($1) - (INTERVAL '1 day' * ($2))");
    queryText = queryText.replace(/DATE_ADD\s*\(\s*([^,]+)\s*,\s*INTERVAL\s*(\d+|\$\d+)\s*DAY\s*\)/gi, "($1) + (INTERVAL '1 day' * ($2))");
    queryText = queryText.replace(/INTERVAL\s*(\d+|\$\d+)\s*DAY/gi, "(INTERVAL '1 day' * ($1))");
    queryText = queryText.replace(/MONTH\s*\(\s*([^)]+)\s*\)/gi, "EXTRACT(MONTH FROM ($1))");
    queryText = queryText.replace(/YEAR\s*\(\s*([^)]+)\s*\)/gi, "EXTRACT(YEAR FROM ($1))");

    // RETURNING clause for simple INSERTs (one statement only)
    const isSimpleInsert = queryText.toUpperCase().startsWith('INSERT') && !queryText.includes(';');
    if (isSimpleInsert && !queryText.toUpperCase().includes('RETURNING')) {
        queryText += ' RETURNING id';
    }

    return queryText;
};

// 3. Result Wrapping (Postgres to MySQL structure)
const wrapResult = (result, isInsert) => {
    if (!result) return [[], []];

    // Postgres returns rows in .rows
    const rows = result.rows || [];
    if (isInsert && rows.length > 0) {
        const id = rows[0].id || rows[0].insertId;
        rows.insertId = id;
        if (rows[0] && typeof rows[0] === 'object') rows[0].insertId = id;
    }
    return [rows, result.fields || []];
};

// 4. Create the exported pool object (Abstraction Layer)
const pool = {
    query: async (text, params) => {
        if (!isPostgres) return rawPool.query(text, params);

        const queryText = transformQuery(text, params);
        const isInsert = typeof queryText === 'string' && queryText.toUpperCase().startsWith('INSERT');

        try {
            const result = await rawPool.query(queryText, params);
            return wrapResult(result, isInsert);
        } catch (error) {
            console.error('❌ DB Error:', { message: error.message, query: queryText?.substring(0, 100) });
            throw error;
        }
    },

    connect: async () => {
        if (!isPostgres) return rawPool.getConnection();

        const client = await rawPool.connect();

        // Wrap the client's query method
        const originalClientQuery = client.query.bind(client);
        client.query = async (text, params) => {
            const queryText = transformQuery(text, params);
            const isInsert = typeof queryText === 'string' && queryText.toUpperCase().startsWith('INSERT');
            try {
                const result = await originalClientQuery(queryText, params);
                return wrapResult(result, isInsert);
            } catch (error) {
                console.error('❌ Transaction DB Error:', error.message);
                throw error;
            }
        };

        // Add compatibility methods
        client.release = client.release.bind(client);
        client.beginTransaction = () => client.query('BEGIN');
        client.commit = () => client.query('COMMIT');
        client.rollback = () => client.query('ROLLBACK');

        return client;
    },

    getConnection: async () => {
        return pool.connect();
    },

    // Pass through other properties if needed
    on: (...args) => rawPool.on(...args),
    end: (...args) => rawPool.end(...args)
};

const testConnection = async () => {
    try {
        const client = await pool.connect();
        console.log(`✅ ${isPostgres ? 'PostgreSQL' : 'MySQL'} Connected`);
        client.release();
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        // Don't exit immediately, let the app try to bind to port
        setTimeout(() => process.exit(1), 5000);
    }
};

module.exports = { pool, testConnection };
