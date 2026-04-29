const axios = require('axios');
const BASE_URL = 'https://sera-inventory.com/api';

async function test() {
    try {
        const email = 'test_' + Date.now() + '@test.com';
        console.log(`Attempting to register with email: ${email} and business_type: hotel`);

        const res = await axios.post(BASE_URL + '/auth/register', {
            name: 'TestUser',
            email: email,
            password: 'password123',
            phone: '0911223344',
            role: 'Shop Owner',
            business_type: 'hotel'
        });

        console.log('Registration Response:', res.data);
    } catch (e) {
        console.error('Error:', e.response ? e.response.data : e.message);
    }
}

test();
