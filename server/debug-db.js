const { Client } = require('pg');
const client = new Client({
    connectionString: 'postgresql://postgres:Firaol@124hailu@db.ghpcqmirxziovqsnmtmf.supabase.co:5432/postgres',
    ssl: { rejectUnauthorized: false }
});
client.connect()
    .then(() => {
        console.log('Connected');
        client.end();
    })
    .catch(err => console.error('Connection error', err.stack));
