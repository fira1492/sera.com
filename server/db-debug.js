const { pool } = require('./config/db');

async function debug() {
    try {
        const [tables] = await pool.query('SHOW TABLES');
        console.log('Tables:', tables.map(t => Object.values(t)[0]));

        const [usersCols] = await pool.query('DESCRIBE users');
        console.log('Users Colums:', usersCols.map(c => c.Field));

        const [shopsCols] = await pool.query('DESCRIBE shops');
        console.log('Shops Colums:', shopsCols.map(c => c.Field));

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}
debug();
