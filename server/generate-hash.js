const bcrypt = require('bcryptjs');

const password = 'admin123';

bcrypt.hash(password, 10).then(hash => {
    console.log('\n=================================');
    console.log('Admin Password Hash Generated:');
    console.log('=================================');
    console.log(hash);
    console.log('\n=================================');
    console.log('Copy this hash to use in the database');
    console.log('=================================\n');
});
