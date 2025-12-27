const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');
const { authenticate, authorize } = require('../middleware/authMiddleware');

// Get agent stats and referrals
// Get agent stats and referrals (Resilient Partial Loading with Debugging)
router.get('/stats', authenticate, authorize('Agent'), async (req, res) => {
    // Initialize response with error tracking
    const responseData = {
        stats: { total_referrals: 0, earned_commissions: 0, pending_commissions: 0 },
        referrals: [],
        commissions: [],
        broadcasts: [],
        telegramConnected: false,
        telegramChatId: null,
        _errors: [] // Debugging errors
    };

    const agentId = req.user.id;

    try {
        // 1. Get Stats (Critical)
        try {
            const [stats] = await pool.query(
                `SELECT 
                    (SELECT COUNT(*) FROM users WHERE referred_by = ?) as total_referrals,
                    (SELECT COALESCE(SUM(amount), 0) FROM commissions WHERE agent_id = ? AND status = 'paid') as earned_commissions,
                    (SELECT COALESCE(SUM(amount), 0) FROM commissions WHERE agent_id = ? AND status = 'pending') as pending_commissions`,
                [agentId, agentId, agentId]
            );
            if (stats && stats[0]) responseData.stats = stats[0];
        } catch (err) {
            responseData._errors.push({ section: 'stats', error: err.message });
            console.error('Agent Stats Fetch Error:', err.message);
        }

        // 2. Get Referrals
        try {
            const [referrals] = await pool.query(
                `SELECT u.name, u.email, u.created_at, s.subscription_status
                 FROM users u
                 LEFT JOIN shops s ON u.shop_id = s.id
                 WHERE u.referred_by = ?
                 ORDER BY u.created_at DESC LIMIT 50`,
                [agentId]
            );
            responseData.referrals = referrals || [];
        } catch (err) {
            responseData._errors.push({ section: 'referrals', error: err.message });
            console.error('Agent Referrals Fetch Error:', err.message);
        }

        // 3. Get Commissions
        try {
            const [commissions] = await pool.query(
                `SELECT c.*, s.name as shop_name
                 FROM commissions c
                 JOIN shops s ON c.referred_shop_id = s.id
                 WHERE c.agent_id = ?
                 ORDER BY c.created_at DESC LIMIT 50`,
                [agentId]
            );
            responseData.commissions = commissions || [];
        } catch (err) {
            responseData._errors.push({ section: 'commissions', error: err.message });
            console.error('Agent Commissions Fetch Error:', err.message);
        }

        // 4. Get Broadcasts (Filtered by role and registration date)
        try {
            const [broadcasts] = await pool.query(
                `SELECT * FROM broadcasts 
                 WHERE (target_role = 'All' OR target_role = 'Agent' OR target_role IS NULL)
                 AND sent_at >= ?
                 ORDER BY sent_at DESC LIMIT 5`,
                [req.user.created_at]
            );
            responseData.broadcasts = broadcasts || [];
        } catch (err) {
            responseData._errors.push({ section: 'broadcasts', error: err.message });
        }

        // 5. Get Telegram Status
        try {
            const [userDetails] = await pool.query('SELECT telegram_chat_id FROM users WHERE id = ?', [agentId]);
            responseData.telegramConnected = !!userDetails[0]?.telegram_chat_id;
            responseData.telegramChatId = userDetails[0]?.telegram_chat_id;
        } catch (err) {
            responseData._errors.push({ section: 'telegram', error: err.message });
        }

        res.json({
            success: true,
            data: responseData
        });

    } catch (globalError) {
        console.error('Critical Agent Dashboard Error:', globalError);
        res.json({ success: true, data: responseData, _critical: globalError.message });
    }
});

module.exports = router;
