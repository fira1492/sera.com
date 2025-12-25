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
        max: 10 // Increased from 5 to 10 for better parallelism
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

        // Core transformations
        queryText = queryText.replace(/"([^"]+)"/g, "'$1'");
        queryText = queryText.replace(/CURDATE\s*\(\s*\)/gi, "CURRENT_DATE");
        queryText = queryText.replace(/NOW\s*\(\s*\)/gi, "CURRENT_TIMESTAMP");

        // DATE_FORMAT to TO_CHAR conversion
        // DATE_FORMAT(field, '%b %Y') => TO_CHAR(field, 'Mon YYYY')
        queryText = queryText.replace(/DATE_FORMAT\s*\(\s*([^,]+)\s*,\s*'%b\s*%Y'\s*\)/gi, "TO_CHAR($1, 'Mon YYYY')");
        queryText = queryText.replace(/DATE_FORMAT\s*\(\s*([^,]+)\s*,\s*'%Y-%m-%d'\s*\)/gi, "TO_CHAR($1, 'YYYY-MM-DD')");
        queryText = queryText.replace(/DATE_FORMAT\s*\(\s*([^,]+)\s*,\s*'%Y-%m'\s*\)/gi, "TO_CHAR($1, 'YYYY-MM')");

        // DATE() function
        queryText = queryText.replace(/DATE\s*\(\s*([^)]+)\s*\)/gi, "($1)::date");

        // INTERVAL transformations for DAY
        queryText = queryText.replace(/DATE_SUB\s*\(\s*([^,]+)\s*,\s*INTERVAL\s*(\d+|\$\d+)\s*DAY\s*\)/gi, "($1) - (INTERVAL '1 day' * ($2))");
        queryText = queryText.replace(/DATE_ADD\s*\(\s*([^,]+)\s*,\s*INTERVAL\s*(\d+|\$\d+)\s*DAY\s*\)/gi, "($1) + (INTERVAL '1 day' * ($2))");

        // INTERVAL transformations for MONTH
        queryText = queryText.replace(/DATE_SUB\s*\(\s*([^,]+)\s*,\s*INTERVAL\s*(\d+|\$\d+)\s*MONTH\s*\)/gi, "($1) - (INTERVAL '1 month' * ($2))");
        queryText = queryText.replace(/DATE_ADD\s*\(\s*([^,]+)\s*,\s*INTERVAL\s*(\d+|\$\d+)\s*MONTH\s*\)/gi, "($1) + (INTERVAL '1 month' * ($2))");

        // INTERVAL transformations for YEAR
        queryText = queryText.replace(/DATE_SUB\s*\(\s*([^,]+)\s*,\s*INTERVAL\s*(\d+|\$\d+)\s*YEAR\s*\)/gi, "($1) - (INTERVAL '1 year' * ($2))");
        queryText = queryText.replace(/DATE_ADD\s*\(\s*([^,]+)\s*,\s*INTERVAL\s*(\d+|\$\d+)\s*YEAR\s*\)/gi, "($1) + (INTERVAL '1 year' * ($2))");

        // Plain INTERVAL transformations (if standalone)
        queryText = queryText.replace(/INTERVAL\s*(\d+|\$\d+)\s*MONTH/gi, "(INTERVAL '1 month' * ($1))");

        queryText = queryText.replace(/INTERVAL\s*(\d+|\$\d+)\s*YEAR/gi, "(INTERVAL '1 year' * ($1))");

        // MONTH() and YEAR() functions
        queryText = queryText.replace(/MONTH\s*\(\s*([^)]+)\s*\)/gi, "EXTRACT(MONTH FROM ($1))");
        queryText = queryText.replace(/YEAR\s*\(\s*([^)]+)\s*\)/gi, "EXTRACT(YEAR FROM ($1))");

        // RETURNING clause for INSERT
        const isInsert = queryText.toUpperCase().startsWith('INSERT');
        if (isInsert && !queryText.toUpperCase().includes('RETURNING')) {
            queryText += ' RETURNING id';
        }

        // Debug logging
        if (process.env.NODE_ENV === 'development' && text !== queryText) {
            console.log('🔄 Query transformed:', { original: text.substring(0, 100), transformed: queryText.substring(0, 100) });
        }

        return queryText;
    };

    const wrapResult = (result, isInsert) => {
        if (!result) {
            console.error('⚠️ DB Driver returned null result');
            return [[], []];
        }

        const rows = result.rows || [];
        if (isInsert && rows.length > 0) {
            const id = rows[0].id || rows[0].insertId;
            rows.insertId = id;
            if (rows[0]) rows[0].insertId = id;
        }
        return [rows, result.fields || []];
    };

    // Only patch pool.query once
    if (!pool._isPatched) {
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
        pool._isPatched = true;
    }

    // Only patch pool.connect/getConnection once to provide a patched client
    if (!pool._isConnectorPatched) {
        const originalConnect = pool.connect.bind(pool);

        pool.connect = async () => {
            const client = await originalConnect();

            // Only patch this specific client if not already patched
            if (!client._isPatched) {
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
                client._isPatched = true;
            }

            return client;
        };

        pool.getConnection = async () => {
            return await pool.connect();
        };

        pool._isConnectorPatched = true;
    }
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
