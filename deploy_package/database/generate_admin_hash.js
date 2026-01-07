const bcrypt = require('bcryptjs');

console.log('🔐 Generating password hash for admin user...\n');

const password = 'admin123';

bcrypt.hash(password, 10, (err, hash) => {
    if (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }

    console.log('✅ Password hash generated successfully!\n');
    console.log('Password:', password);
    console.log('Hash:', hash);
    console.log('\n📋 SQL to run in phpMyAdmin:\n');
    console.log(`UPDATE users SET password = '${hash}' WHERE email = 'admin@sera.com';\n`);
    console.log('Or use this for INSERT:\n');
    console.log(`INSERT INTO users (name, email, password, role_id, status) VALUES ('System Admin', 'admin@sera.com', '${hash}', 1, 'active');\n`);
});
