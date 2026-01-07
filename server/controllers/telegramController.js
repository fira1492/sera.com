const db = require('../config/db');
const telegramBot = require('../utils/telegramBot');
const { getShopStats } = require('../utils/reportManager');

// Link Telegram account
exports.linkTelegramAccount = async (req, res) => {
    try {
        const { chatId } = req.body;
        const userId = req.user.id;

        if (!telegramBot.isBotReady()) {
            return res.status(503).json({ error: 'Telegram engine is offline. Please configure TELEGRAM_BOT_TOKEN.' });
        }

        if (!chatId) {
            return res.status(400).json({ error: 'Chat ID is required' });
        }

        // 1. Check if the CURRENT user already has something linked
        const [currentUser] = await db.pool.query(
            'SELECT telegram_chat_id FROM users WHERE id = ?',
            [userId]
        );

        if (currentUser[0]?.telegram_chat_id) {
            return res.status(400).json({
                success: false,
                error: 'Your account is already linked to a Telegram account. Please unlink it first before connecting a new one.'
            });
        }

        // 2. Check if this chatId is already used by ANOTHER user
        const [existingLink] = await db.pool.query(
            'SELECT id, name FROM users WHERE telegram_chat_id = ? AND id != ?',
            [chatId, userId]
        );

        if (existingLink.length > 0) {
            return res.status(400).json({
                success: false,
                error: 'This Telegram account is already linked to another shop or user. Please use a different Telegram account or unlink it from the other profile.'
            });
        }

        await db.pool.query(
            'UPDATE users SET telegram_chat_id = ?, telegram_notifications = 1 WHERE id = ?',
            [chatId, userId]
        );

        // Send confirmation message
        await telegramBot.sendCustomNotification(
            chatId,
            `✅ *Account Linked Successfully!*\n\n` +
            `Your Telegram account is now connected to Sera Inventory.\n\n` +
            `You'll receive notifications for:\n` +
            `• Low stock alerts\n` +
            `• New orders\n` +
            `• Daily reports`
        );

        res.json({ message: 'Telegram account linked successfully' });
    } catch (error) {
        console.error('❌ Detailed Telegram Linking Error:', {
            message: error.message,
            stack: error.stack,
            userId: req.user.id
        });
        res.status(500).json({
            success: false,
            error: 'Failed to link Telegram account',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Unlink Telegram account
exports.unlinkTelegramAccount = async (req, res) => {
    try {
        const userId = req.user.id;

        await db.pool.query(
            'UPDATE users SET telegram_chat_id = NULL, telegram_notifications = 0 WHERE id = ?',
            [userId]
        );

        res.json({ message: 'Telegram account unlinked successfully' });
    } catch (error) {
        console.error('Error unlinking Telegram:', error);
        res.status(500).json({ error: 'Failed to unlink Telegram account' });
    }
};

// Toggle notifications
exports.toggleNotifications = async (req, res) => {
    try {
        const { enabled } = req.body;
        const userId = req.user.id;

        await db.pool.query(
            'UPDATE users SET telegram_notifications = ? WHERE id = ?',
            [enabled ? 1 : 0, userId]
        );

        res.json({ message: 'Notification settings updated' });
    } catch (error) {
        console.error('Error toggling notifications:', error);
        res.status(500).json({ error: 'Failed to update settings' });
    }
};

// Get Telegram status
exports.getTelegramStatus = async (req, res) => {
    try {
        const userId = req.user.id;

        const [users] = await db.pool.query(
            'SELECT telegram_chat_id, telegram_notifications FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({ error: 'User not found' });
        }

        const user = users[0];
        res.json({
            linked: !!user.telegram_chat_id,
            chatId: user.telegram_chat_id,
            notificationsEnabled: !!user.telegram_notifications
        });
    } catch (error) {
        console.error('Error getting Telegram status:', error);
        res.status(500).json({ error: 'Failed to get status' });
    }
};

// Test notification (useful for testing)
exports.sendTestNotification = async (req, res) => {
    try {
        const userId = req.user.id;

        if (!telegramBot.isBotReady()) {
            return res.status(503).json({ error: 'Telegram bot not initialized on the server.' });
        }

        const [users] = await db.pool.query(
            'SELECT telegram_chat_id, name FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0 || !users[0].telegram_chat_id) {
            return res.status(400).json({ error: 'Telegram account not linked' });
        }

        const success = await telegramBot.sendCustomNotification(
            users[0].telegram_chat_id,
            `🔔 *Test Notification*\n\n` +
            `Hi ${users[0].name}! Your Telegram notifications are working perfectly! ✅`
        );

        if (success) {
            res.json({ message: 'Test notification sent' });
        } else {
            res.status(500).json({ error: 'Failed to send test notification. The bot may have been blocked or the Chat ID is invalid.' });
        }
    } catch (error) {
        console.error('Error sending test notification:', error);
        res.status(500).json({ error: 'Failed to send test notification' });
    }
};

// Admin: Broadcast message
exports.broadcastToUsers = async (req, res) => {
    try {
        // Only admins can broadcast
        if (req.user.role_name !== 'Admin') {
            return res.status(403).json({ error: 'Access denied' });
        }

        const { message, roleFilter } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        const result = await telegramBot.broadcastMessage(message, roleFilter);

        res.json({
            message: 'Broadcast completed',
            success: result.success,
            failed: result.failed
        });
    } catch (error) {
        console.error('Error broadcasting:', error);
        res.status(500).json({ error: 'Failed to broadcast message' });
    }
};
// Send test daily report
exports.sendTestReport = async (req, res) => {
    try {
        const userId = req.user.id;
        const shopId = req.user.shop_id;

        if (!telegramBot.isBotReady()) {
            return res.status(503).json({ error: 'Telegram bot not initialized on the server.' });
        }

        const [users] = await db.pool.query(
            'SELECT telegram_chat_id FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0 || !users[0].telegram_chat_id) {
            return res.status(400).json({ error: 'Telegram account not linked' });
        }

        // Get last 24h stats
        const stats = await getShopStats(shopId, 1);

        if (!stats) {
            return res.status(500).json({ error: 'Failed to fetch shop stats' });
        }

        const success = await telegramBot.sendDailySalesReport(users[0].telegram_chat_id, stats);

        if (success) {
            res.json({ success: true, message: 'Test report sent to your Telegram' });
        } else {
            res.status(500).json({ error: 'Failed to send test report' });
        }
    } catch (error) {
        console.error('Error sending test report:', error);
        res.status(500).json({ error: 'Failed to send test report' });
    }
};
