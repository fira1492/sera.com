const { pool } = require('../config/db');

// Log activity
const logActivity = async (userId, action, description, ipAddress = null) => {
    try {
        await pool.query(
            'INSERT INTO activity_logs (user_id, action, description, ip_address) VALUES (?, ?, ?, ?)',
            [userId, action, description, ipAddress]
        );
    } catch (error) {
        console.error('Activity log error:', error);
    }
};

module.exports = { logActivity };
