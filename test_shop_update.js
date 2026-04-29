/**
 * Test script to verify shop location update is working
 * 
 * This script tests the database UPDATE query directly
 * to see if the issue is with the backend code or something else
 * 
 * HOW TO RUN:
 * 1. Upload this file to your backend folder on cPanel
 * 2. SSH into your server or use cPanel Terminal
 * 3. cd ~/backend
 * 4. node test_shop_update.js
 */

require('dotenv').config();
const mysql = require('mysql2/promise');

async function testShopUpdate() {
    let connection;
    
    try {
        console.log('🔄 Connecting to database...');
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });
        
        console.log('✅ Connected to database');
        
        // Get the first shop to test with
        const [shops] = await connection.query('SELECT id, name FROM shops LIMIT 1');
        
        if (shops.length === 0) {
            console.log('❌ No shops found in database');
            return;
        }
        
        const shopId = shops[0].id;
        const shopName = shops[0].name;
        
        console.log(`\n📍 Testing with shop: ${shopName} (ID: ${shopId})`);
        
        // Test data
        const testData = {
            address: 'Test Address 123, Main Street',
            city: 'Bishoftu',
            phone: '+251912345678',
            latitude: 8.7530,
            longitude: 38.9830,
            is_public: true,
            opening_hours: 'Monday - Friday: 8:00 AM - 8:00 PM\nSaturday: 9:00 AM - 6:00 PM\nSunday: Closed'
        };
        
        console.log('\n🔄 Updating shop with test data...');
        console.log('Test data:', JSON.stringify(testData, null, 2));
        
        // Execute the same UPDATE query as the backend
        const [result] = await connection.query(
            `UPDATE shops 
             SET address = ?, city = ?, phone = ?, latitude = ?, longitude = ?, is_public = ?, opening_hours = ?
             WHERE id = ?`,
            [
                testData.address,
                testData.city,
                testData.phone,
                testData.latitude,
                testData.longitude,
                testData.is_public,
                testData.opening_hours,
                shopId
            ]
        );
        
        console.log('\n✅ UPDATE query executed');
        console.log('Affected rows:', result.affectedRows);
        console.log('Changed rows:', result.changedRows);
        
        if (result.affectedRows === 0) {
            console.log('⚠️  No rows were affected - shop ID might not exist');
        } else if (result.changedRows === 0) {
            console.log('⚠️  Row was found but no changes were made (data might be the same)');
        } else {
            console.log('✅ Data was successfully updated!');
        }
        
        // Verify the data was saved
        console.log('\n🔄 Verifying data was saved...');
        const [updatedShops] = await connection.query(
            'SELECT id, name, address, city, phone, latitude, longitude, is_public, opening_hours FROM shops WHERE id = ?',
            [shopId]
        );
        
        if (updatedShops.length > 0) {
            const shop = updatedShops[0];
            console.log('\n📊 Current shop data in database:');
            console.log('ID:', shop.id);
            console.log('Name:', shop.name);
            console.log('Address:', shop.address);
            console.log('City:', shop.city);
            console.log('Phone:', shop.phone);
            console.log('Latitude:', shop.latitude);
            console.log('Longitude:', shop.longitude);
            console.log('Is Public:', shop.is_public);
            console.log('Opening Hours:', shop.opening_hours);
            
            // Check if data matches
            let allMatch = true;
            if (shop.address !== testData.address) {
                console.log('❌ Address does not match!');
                allMatch = false;
            }
            if (shop.city !== testData.city) {
                console.log('❌ City does not match!');
                allMatch = false;
            }
            if (shop.phone !== testData.phone) {
                console.log('❌ Phone does not match!');
                allMatch = false;
            }
            if (parseFloat(shop.latitude) !== testData.latitude) {
                console.log('❌ Latitude does not match!');
                allMatch = false;
            }
            if (parseFloat(shop.longitude) !== testData.longitude) {
                console.log('❌ Longitude does not match!');
                allMatch = false;
            }
            if (shop.is_public !== (testData.is_public ? 1 : 0)) {
                console.log('❌ Is Public does not match!');
                allMatch = false;
            }
            if (shop.opening_hours !== testData.opening_hours) {
                console.log('❌ Opening Hours does not match!');
                allMatch = false;
            }
            
            if (allMatch) {
                console.log('\n✅✅✅ SUCCESS! All data was saved correctly!');
                console.log('\nThis means the database and UPDATE query are working fine.');
                console.log('The issue might be:');
                console.log('1. Frontend not sending the request');
                console.log('2. Backend not receiving the request');
                console.log('3. Authentication/authorization issue');
                console.log('4. Wrong shop_id being used');
            } else {
                console.log('\n❌ Some data did not save correctly');
            }
        }
        
    } catch (error) {
        console.error('\n❌ Error:', error.message);
        console.error('Full error:', error);
    } finally {
        if (connection) {
            await connection.end();
            console.log('\n🔌 Database connection closed');
        }
    }
}

// Run the test
console.log('='.repeat(60));
console.log('🧪 SHOP UPDATE TEST SCRIPT');
console.log('='.repeat(60));
testShopUpdate();
