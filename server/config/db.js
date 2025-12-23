const mysql = require('mysql2/promise');
const { Pool } = require('pg');
require('dotenv').config();

let pool;
let isPostgres = false;

// 1. Identify Database Type
if (process.env.DATABASE_URL) {
    // We are using PostgreSQL (Supabase/Production)
    isPostgres = true;
    const poolConfig = {
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
        connectionTimeoutMillis: 5000,
        idleTimeoutMillis: 30000,
        max: 20
    };
    pool = new Pool(poolConfig);
} else {
    // We are using MySQL (Local)
    pool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'sera_inventory',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
    });
}

// 2. Compatibility Layer for PostgreSQL
if (isPostgres) {
    const transformQuery = (text, params) => {
        let queryText = (text || '').trim();
        if (params && Array.isArray(params)) {
            let index = 1;
            queryText = queryText.replace(/\?/g, () => `$${index++}`);
        }
        queryText = queryText.replace(/"([^"]+)"/g, "'$1'");
        queryText = queryText.replace(/CURDATE\s*\(\s*\)/gi, "CURRENT_DATE");
        queryText = queryText.replace(/DATE\s*\(\s*([^)]+)\s*\)/gi, "($1)::date");
        queryText = queryText.replace(/DATE_SUB\s*\(\s*([^,]+)\s*,\s*INTERVAL\s*(\d+|\$\d+)\s*DAY\s*\)/gi, "($1) - (INTERVAL '1 day' * ($2))");
        queryText = queryText.replace(/DATE_ADD\s*\(\s*([^,]+)\s*,\s*INTERVAL\s*(\d+|\$\d+)\s*DAY\s*\)/gi, "($1) + (INTERVAL '1 day' * ($2))");
        queryText = queryText.replace(/MONTH\s*\(\s*([^)]+)\s*\)/gi, "EXTRACT(MONTH FROM ($1))");
        queryText = queryText.replace(/YEAR\s*\(\s*([^)]+)\s*\)/gi, "EXTRACT(YEAR FROM ($1))");
        queryText = queryText.replace(/NOW\(\)/gi, "CURRENT_TIMESTAMP");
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

    const originalPoolQuery = pool.query.bind(pool);
    pool.query = async (text, params) => {
        const queryText = transformQuery(text, params);
        const isInsert = queryText.toUpperCase().startsWith('INSERT');
        try {
            const result = await originalPoolQuery(queryText, params);
            return wrapResult(result, isInsert);
        } catch (error) {
            console.error('Postgres Query Error:', error.message);
            throw error;
        }
    };

    pool.getConnection = async () => {
        const client = await pool.connect();
        const originalClientQuery = client.query.bind(client);
        client.query = async (text, params) => {
            const queryText = transformQuery(text, params);
            const isInsert = queryText.toUpperCase().startsWith('INSERT');
            try {
                const result = await originalClientQuery(queryText, params);
                return wrapResult(result, isInsert);
            } catch (error) {
                console.error('Postgres Transaction Error:', error.message);
                throw error;
            }
        };
        client.beginTransaction = () => client.query('BEGIN');
        client.commit = () => client.query('COMMIT');
        client.rollback = () => client.query('ROLLBACK');
        client.release = client.release.bind(client);
        return client;
    };
}

// Test connection
const testConnection = async () => {
    try {
        if (isPostgres) {
            const client = await pool.connect();
            console.log('✅ PostgreSQL Connected');
            client.release();
        } else {
            const connection = await pool.getConnection();
            console.log('✅ MySQL Connected');
            connection.release();
        }
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        process.exit(1);
    }
};

module.exports = { pool, testConnection };
