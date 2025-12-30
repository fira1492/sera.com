const TelegramBot = require('node-telegram-bot-api');
const db = require('../config/db');

// Initialize bot (will only start if token is provided)
let bot = null;

const initBot = () => {
    const token = process.env.TELEGRAM_BOT_TOKEN;

    if (!token) {
        console.log('❌ TELEGRAM_BOT_TOKEN is missing from environment variables!');
        console.log('⚠️  Telegram Bot features will remain OFFLINE (503).');
        return null;
    }

    try {
        const tokenMasked = token.substring(0, 4) + '...' + token.substring(token.length - 4);
        console.log(`🤖 Initializing Telegram Bot with token: ${tokenMasked}`);
        bot = new TelegramBot(token, { polling: true });

        // Handle polling errors gracefully
        bot.on('polling_error', (error) => {
            // Only log if it's not a temporary network issue to avoid spam
            if (!error.message.includes('ECONNRESET') && !error.message.includes('ETIMEDOUT') && !error.message.includes('ENOTFOUND')) {
                console.error(`[Telegram Polling Error] ${error.code || error.message}`);
            }
        });

        console.log('✅ Telegram Bot initialized successfully');

        // Handle /start command
        bot.onText(/\/start/, async (msg) => {
            const chatId = msg.chat.id;
            const username = msg.from.username || msg.from.first_name;

            const welcomeMessage =
                `🎉 *Welcome to Sera Inventory Bot!* (English)\n` +
                `Hi ${username}! To link your account:\n` +
                `1. Copy your Chat ID: \`${chatId}\`\n` +
                `2. Go to Settings in your dashboard\n` +
                `3. Paste the Chat ID to enable notifications\n\n` +

                `🎉 *እንኳን ወደ Sera ኢንቬንተሪ ቦት በደህና መጡ!* (Amharic)\n` +
                `ሰላም ${username}! መለያዎን ለማገናኘት፦\n` +
                `1. የቻት መለያዎን (Chat ID) ኮፒ ያድርጉ፦ \`${chatId}\`\n` +
                `2. በዳሽቦርድዎ ላይ ወደ ቅንብሮች (Settings) ይሂዱ\n` +
                `3. ማሳወቂያዎችን ለማግኘት የቻት መለያውን እዚያ ይለጥፉ\n\n` +

                `🎉 *Gara sera Inventory Bot baga nagaan dhuftan!* (Oromo)\n` +
                `Akkam ${username}! Herrega keessan waliin hidhuuf:\n` +
                `1. Chat ID keessan garagalchaa: \`${chatId}\`\n` +
                `2. Sera dashboard keessan irratti gara Settings deemaa\n` +
                `3. Beeksisa argachuuf Chat ID achi irratti fageessaa\n\n` +

                `🎉 *ናብ Sera Inventory Bot ብደሓን መጻእኩም!* (Tigrinya)\n` +
                `ሰላም ${username}! ኣካውንትኩም ንምትእስሳር፦\n` +
                `1. ናይ ቻት መለለዪኹም (Chat ID) ኮፒ ግበሩ፦ \`${chatId}\`\n` +
                `2. ኣብ Sera dashboard ናብ Settings ኪዱ\n` +
                `3. መለክእታታት ንምርካብ ነቲ Chat ID ኣብኡ ለጥፍዎ\n\n` +

                `✅ Low stock alerts | ✅ New order alerts | ✅ Daily reports`;

            await bot.sendMessage(chatId, welcomeMessage, { parse_mode: 'Markdown' });
        });

        // Handle /help command
        bot.onText(/\/help/, async (msg) => {
            const chatId = msg.chat.id;
            await bot.sendMessage(chatId,
                `📋 *Sera Inventory Bot Commands*\n\n` +
                `/start - Get your Chat ID\n` +
                `/help - Show this help message\n` +
                `/status - Check connection status\n\n` +
                `Need support? Contact your administrator.`,
                { parse_mode: 'Markdown' }
            );
        });

        // Handle /status command
        bot.onText(/\/status/, async (msg) => {
            const chatId = msg.chat.id;

            try {
                const [users] = await db.pool.query(
                    'SELECT name, email FROM users WHERE telegram_chat_id = ?',
                    [chatId.toString()]
                );

                if (users.length > 0) {
                    const user = users[0];
                    await bot.sendMessage(chatId,
                        `✅ *Connected Account*\n\n` +
                        `👤 Name: ${user.name}\n` +
                        `📧 Email: ${user.email}\n\n` +
                        `Notifications are active!`,
                        { parse_mode: 'Markdown' }
                    );
                } else {
                    await bot.sendMessage(chatId,
                        `❌ *Not Connected*\n\n` +
                        `Your Telegram account is not linked to any Sera account.\n\n` +
                        `Use /start to get your Chat ID and link your account.`,
                        { parse_mode: 'Markdown' }
                    );
                }
            } catch (error) {
                console.error('Status check error:', error);
                await bot.sendMessage(chatId, '⚠️ Unable to check status. Please try again.');
            }
        });

        return bot;
    } catch (error) {
        console.error('❌ Failed to initialize Telegram Bot:', error.message);
        return null;
    }
};

// Notification functions
const sendLowStockAlert = async (chatId, productName, currentStock, minStock) => {
    if (!bot) return false;

    try {
        await bot.sendMessage(chatId,
            `⚠️ *LOW STOCK ALERT*\n\n` +
            `📦 Product: ${productName}\n` +
            `📊 Current Stock: ${currentStock}\n` +
            `📉 Minimum Required: ${minStock}\n\n` +
            `Please restock soon!`,
            { parse_mode: 'Markdown' }
        );
        return true;
    } catch (error) {
        console.error('Failed to send low stock alert:', error);
        return false;
    }
};

const sendNewOrderNotification = async (chatId, orderId, totalAmount, itemCount) => {
    if (!bot) return false;

    try {
        await bot.sendMessage(chatId,
            `🛒 *NEW ORDER RECEIVED*\n\n` +
            `📋 Order ID: #${orderId}\n` +
            `💰 Total: $${totalAmount.toFixed(2)}\n` +
            `📦 Items: ${itemCount}\n\n` +
            `Check your dashboard for details.`,
            { parse_mode: 'Markdown' }
        );
        return true;
    } catch (error) {
        console.error('Failed to send order notification:', error);
        return false;
    }
};

const sendDailySalesReport = async (chatId, stats) => {
    if (!bot) return false;

    try {
        const title = stats.isGlobal ? '🌐 *GLOBAL SYSTEM PERFORMANCE*' : '📊 *DAILY INSIGHTS REPORT*';
        const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

        let bestSellers = '';
        if (stats.topProducts && stats.topProducts.length > 0) {
            const medals = ['🥇', '🥈', '🥉'];
            stats.topProducts.slice(0, 3).forEach((p, i) => {
                bestSellers += `${medals[i] || '•'} *${p.name}* (Qty: ${p.total_sold})\n`;
            });
        } else {
            bestSellers = 'No sales today yet.';
        }

        const message =
            `${title}\n` +
            `📅 _${dateStr}_\n\n` +

            `💰 *Financial Pulse*\n` +
            `• Today's Revenue: \`${stats.revenue.toLocaleString()} ETB\`\n` +
            `• *Total Profit (All Time):* \`${stats.totalProfit.toLocaleString()} ETB\`\n\n` +

            `🏪 *Shop Health*\n` +
            `• Total Products: \`${stats.totalProducts}\`\n` +
            `• Dead Stock: \`${stats.deadStock}\` items\n` +
            `• Orders Today: \`${stats.orders}\`\n` +
            `• ⏰ Expiring Soon: \`${stats.expiringSoonCount}\` items\n` +
            `• ❌ Expired: \`${stats.expiredCount}\` items\n\n` +

            (stats.expiringItems.length > 0 ? `⏰ *Expiring Soon*\n• ${stats.expiringItems.join('\n• ')}\n\n` : '') +
            (stats.expiredItems.length > 0 ? `❌ *Expired Products*\n• ${stats.expiredItems.join('\n• ')}\n\n` : '') +

            `🏆 *Best Sellers Today*\n` +
            `${bestSellers}\n` +

            `🚀 Keep pushing! Check dashboard for more.`;

        await bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
        return true;
    } catch (error) {
        console.error('Failed to send daily report:', error);
        return false;
    }
};

const sendWeeklySalesReport = async (chatId, stats) => {
    if (!bot) return false;

    try {
        const title = stats.isGlobal ? '🌐 *GLOBAL WEEKLY GROWTH*' : '🌟 *WEEKLY GROWTH SUMMARY*';
        const message =
            `${title}\n` +
            `📅 _Week Ending ${new Date().toLocaleDateString()}_\n\n` +
            `💰 *Financial Performance*\n` +
            `• Weekly Revenue: \`${stats.revenue.toLocaleString()} ETB\`\n` +
            `• *Total Profit (All Time):* \`${stats.totalProfit.toLocaleString()} ETB\`\n\n` +
            `🛒 *Volume Metrics*\n` +
            `• Total Orders: \`${stats.orders}\`\n` +
            `• Total Items: \`${stats.itemsSold}\`\n\n` +
            `🏪 *Stock Alerts*\n` +
            `• ⏰ Expiring Soon: \`${stats.expiringSoonCount}\` items\n` +
            `• ❌ Expired: \`${stats.expiredCount}\` items\n\n` +
            (stats.expiringItems.length > 0 ? `⏰ *Expiring Soon List*\n• ${stats.expiringItems.join('\n• ')}\n\n` : '') +
            `🚀 Keep expanding your business!`;

        await bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
        return true;
    } catch (error) {
        console.error('Failed to send weekly report:', error);
        return false;
    }
};

const sendMonthlySalesReport = async (chatId, stats) => {
    if (!bot) return false;

    try {
        const title = stats.isGlobal ? '🌐 *GLOBAL MONTHLY REVIEW*' : '🏆 *MONTHLY BUSINESS REVIEW*';
        const message =
            `${title}\n` +
            `📅 _Month: ${new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })}_\n\n` +
            `💰 *Revenue & Profit*\n` +
            `• Monthly Total: \`${stats.revenue.toLocaleString()} ETB\`\n` +
            `• *Total Profit (All Time):* \`${stats.totalProfit.toLocaleString()} ETB\`\n\n` +
            `📊 *Sales Insights*\n` +
            `• Total Transactions: \`${stats.orders}\`\n` +
            `• Avg Rev per Order: \`${(stats.revenue / (stats.orders || 1)).toFixed(2)} ETB\`\n\n` +
            `🏪 *Inventory Summary*\n` +
            `• ⏰ Expiring Soon: \`${stats.expiringSoonCount}\` items\n` +
            `• ❌ Expired: \`${stats.expiredCount}\` items\n\n` +
            `📈 Here's to an even more profitable next month! 🥂`;

        await bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
        return true;
    } catch (error) {
        console.error('Failed to send monthly report:', error);
        return false;
    }
};

const sendCustomNotification = async (chatId, message) => {
    if (!bot) return false;

    try {
        await bot.sendMessage(chatId, message, { parse_mode: 'Markdown' });
        return true;
    } catch (error) {
        console.error('Failed to send custom notification:', error);
        return false;
    }
};

// Broadcast to all users
const broadcastMessage = async (message, roleFilter = null) => {
    if (!bot) return { success: 0, failed: 0 };

    try {
        let query = 'SELECT u.telegram_chat_id, u.name FROM users u JOIN roles r ON u.role_id = r.id WHERE u.telegram_chat_id IS NOT NULL';
        const params = [];

        if (roleFilter) {
            query += ' AND r.name = ?';
            params.push(roleFilter);
        }

        const [users] = await db.pool.query(query, params);

        let success = 0;
        let failed = 0;

        for (const user of users) {
            try {
                await bot.sendMessage(user.telegram_chat_id, message, { parse_mode: 'Markdown' });
                success++;
            } catch (error) {
                console.error(`Failed to send to ${user.name}:`, error.message);
                failed++;
            }
        }

        return { success, failed };
    } catch (error) {
        console.error('Broadcast error:', error);
        return { success: 0, failed: 0 };
    }
};

function isBotReady() {
    return bot !== null;
}

module.exports = {
    initBot,
    isBotReady,
    sendLowStockAlert,
    sendNewOrderNotification,
    sendDailySalesReport,
    sendWeeklySalesReport,
    sendMonthlySalesReport,
    sendCustomNotification,
    broadcastMessage
};
