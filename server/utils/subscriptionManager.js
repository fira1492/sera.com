const { pool } = require('../config/db');

/**
 * Check and update expired subscriptions
 * This should be run periodically (e.g., daily via cron job)
 */
async function checkExpiredSubscriptions() {
    try {
        const today = new Date().toISOString().split('T')[0];

        // Update expired trials and paid subscriptions
        const [result] = await pool.query(
            `UPDATE shops 
             SET subscription_status = 'expired' 
             WHERE subscription_expiry < ? 
             AND subscription_status IN ('trial', 'paid')`,
            [today]
        );

        if (result.affectedRows > 0) {
            console.log(`✅ Updated ${result.affectedRows} expired subscription(s)`);
        }

        return result.affectedRows;
    } catch (error) {
        console.error('Error checking expired subscriptions:', error);
        throw error;
    }
}

/**
 * Get subscription statistics
 */
async function getSubscriptionStats() {
    try {
        const [stats] = await pool.query(
            `SELECT 
                subscription_status,
                COUNT(*) as count,
                GROUP_CONCAT(name SEPARATOR ', ') as shop_names
             FROM shops 
             GROUP BY subscription_status`
        );

        return stats;
    } catch (error) {
        console.error('Error getting subscription stats:', error);
        throw error;
    }
}

/**
 * Send expiry reminders (placeholder for future email integration)
 * Get shops expiring in next 3 days
 */
async function getExpiringShops(daysAhead = 3) {
    try {
        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + daysAhead);
        const formattedDate = targetDate.toISOString().split('T')[0];

        const today = new Date().toISOString().split('T')[0];

        const [shops] = await pool.query(
            `SELECT s.*, u.name as owner_name, u.email as owner_email
             FROM shops s
             JOIN users u ON s.owner_id = u.id
             WHERE s.subscription_expiry BETWEEN ? AND ?
             AND s.subscription_status IN ('trial', 'paid')`,
            [today, formattedDate]
        );

        return shops;
    } catch (error) {
        console.error('Error getting expiring shops:', error);
        throw error;
    }
}

module.exports = {
    checkExpiredSubscriptions,
    getSubscriptionStats,
    getExpiringShops
};
