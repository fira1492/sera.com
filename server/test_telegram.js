// Telegram Bot Diagnostic Tool
require('dotenv').config();

console.log('🔍 TELEGRAM BOT DIAGNOSTICS\n');
console.log('='.repeat(50));

// Step 1: Check if environment variable exists
console.log('\n📋 Step 1: Checking Environment Variables...');
const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
    console.error('❌ TELEGRAM_BOT_TOKEN is NOT SET in environment!');
    console.log('\n💡 Solution:');
    console.log('   1. Check your .env file exists');
    console.log('   2. Add: TELEGRAM_BOT_TOKEN=your_bot_token_here');
    console.log('   3. Or set it in your hosting environment variables');
    process.exit(1);
} else {
    const masked = token.substring(0, 8) + '...' + token.substring(token.length - 8);
    console.log(`✅ Token found: ${masked}`);
    console.log(`   Length: ${token.length} characters`);
}

// Step 2: Check if polling is enabled
console.log('\n📋 Step 2: Checking Polling Settings...');
const pollingEnabled = process.env.ENABLE_TELEGRAM_POLLING !== 'false';
console.log(`   ENABLE_TELEGRAM_POLLING: ${pollingEnabled ? 'ENABLED ✅' : 'DISABLED ❌'}`);

if (!pollingEnabled) {
    console.log('⚠️  Polling is disabled! Bot won\'t receive messages.');
    console.log('   Solution: Remove ENABLE_TELEGRAM_POLLING from .env or set it to "true"');
}

// Step 3: Test bot initialization
console.log('\n📋 Step 3: Testing Bot Initialization...');
try {
    const TelegramBot = require('node-telegram-bot-api');
    const testBot = new TelegramBot(token, { polling: false }); // No polling for test
    console.log('✅ TelegramBot library loaded successfully');

    // Step 4: Test bot connectivity
    console.log('\n📋 Step 4: Testing Telegram API Connection...');
    testBot.getMe()
        .then(botInfo => {
            console.log('✅ Successfully connected to Telegram!');
            console.log('\n🤖 Bot Information:');
            console.log(`   Bot Username: @${botInfo.username}`);
            console.log(`   Bot ID: ${botInfo.id}`);
            console.log(`   Bot Name: ${botInfo.first_name}`);
            console.log(`   Can Join Groups: ${botInfo.can_join_groups ? 'Yes' : 'No'}`);

            console.log('\n✅ DIAGNOSIS: Bot is configured correctly!');
            console.log('\n📝 Next Steps:');
            console.log('   1. Make sure your server is running with this token');
            console.log('   2. Send /start to @' + botInfo.username + ' on Telegram');
            console.log('   3. Check server logs for: "📱 Telegram /start command received"');

            process.exit(0);
        })
        .catch(error => {
            console.error('❌ Failed to connect to Telegram API!');
            console.error('   Error:', error.message);

            if (error.message.includes('401')) {
                console.log('\n💡 Token is INVALID or REVOKED!');
                console.log('   Solution:');
                console.log('   1. Talk to @BotFather on Telegram');
                console.log('   2. Send /mybots');
                console.log('   3. Select your bot');
                console.log('   4. Click "API Token" to get a new token');
            } else if (error.message.includes('Network')) {
                console.log('\n💡 Network/Firewall Issue!');
                console.log('   - Your server cannot reach api.telegram.org');
                console.log('   - Check firewall settings');
            }

            process.exit(1);
        });
} catch (error) {
    console.error('❌ Failed to load TelegramBot library!');
    console.error('   Error:', error.message);
    console.log('\n💡 Solution: Run: npm install node-telegram-bot-api');
    process.exit(1);
}
