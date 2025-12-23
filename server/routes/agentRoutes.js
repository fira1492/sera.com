const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { authenticate, authorize } = require('../middleware/authMiddleware');

// Get agent stats and referrals
router.get('/stats', authenticate, authorize('Agent'), async (req, res) => {
    try {
        const agentId = req.user.id;

        // Get stats
        const [stats] = await pool.query(
            `SELECT 
                (SELECT COUNT(*) FROM users WHERE referred_by = ?) as total_referrals,
                (SELECT COALESCE(SUM(amount), 0) FROM commissions WHERE agent_id = ? AND status = 'paid') as earned_commissions,
                (SELECT COALESCE(SUM(amount), 0) FROM commissions WHERE agent_id = ? AND status = 'pending') as pending_commissions`,
            [agentId, agentId, agentId]
        );

        // Get referral list
        const [referrals] = await pool.query(
            `SELECT u.name, u.email, u.created_at, s.subscription_status
             FROM users u
             LEFT JOIN shops s ON u.shop_id = s.id
             WHERE u.referred_by = ?
             ORDER BY u.created_at DESC`,
            [agentId]
        );

        // Get recent commissions
        const [commissions] = await pool.query(
            `SELECT c.*, s.name as shop_name
             FROM commissions c
             JOIN shops s ON c.referred_shop_id = s.id
             WHERE c.agent_id = ?
             ORDER BY c.created_at DESC`,
            [agentId]
        );

        // Get recent broadcasts
        const [broadcasts] = await pool.query(
            'SELECT * FROM broadcasts ORDER BY sent_at DESC LIMIT 5'
        );

        // Get user details for Telegram status
        const [userDetails] = await pool.query('SELECT telegram_chat_id FROM users WHERE id = ?', [agentId]);
        const telegramConnected = !!userDetails[0]?.telegram_chat_id;

        res.json({
            success: true,
            data: {
                stats: stats[0],
                referrals,
                commissions,
                broadcasts,
                telegramConnected,
                telegramChatId: userDetails[0]?.telegram_chat_id
            }
        });
    } catch (error) {
        console.error('Agent stats error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
