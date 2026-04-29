const { pool } = require('../config/db');

// Track visitor
exports.trackVisitor = async (req, res) => {
    try {
        const {
            page_url,
            page_title,
            referrer,
            session_id
        } = req.body;

        // Get IP address
        const ip_address = req.headers['x-forwarded-for']?.split(',')[0] || 
                          req.connection.remoteAddress || 
                          req.socket.remoteAddress;

        // Get user agent
        const user_agent = req.headers['user-agent'] || '';

        // Parse device info
        const device_type = getDeviceType(user_agent);
        const browser = getBrowser(user_agent);
        const os = getOS(user_agent);
        const is_bot = isBot(user_agent);

        // Check if visitor exists in this session
        const [existing] = await pool.query(
            'SELECT id FROM visitors WHERE session_id = ? ORDER BY created_at DESC LIMIT 1',
            [session_id]
        );

        let visitor_id;

        if (existing.length > 0) {
            visitor_id = existing[0].id;
        } else {
            // Create new visitor record
            const [result] = await pool.query(
                `INSERT INTO visitors (ip_address, user_agent, device_type, browser, os, 
                 page_url, referrer, session_id, is_bot) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [ip_address, user_agent, device_type, browser, os, page_url, referrer, session_id, is_bot]
            );
            visitor_id = result.insertId;
        }

        // Track page view
        await pool.query(
            'INSERT INTO page_views (visitor_id, page_url, page_title) VALUES (?, ?, ?)',
            [visitor_id, page_url, page_title]
        );

        res.json({ success: true, visitor_id });
    } catch (error) {
        console.error('Track visitor error:', error);
        res.status(500).json({ success: false, message: 'Failed to track visitor' });
    }
};

// Get visitor analytics
exports.getAnalytics = async (req, res) => {
    try {
        const { days = 7 } = req.query;

        // Total visitors
        const [totalVisitors] = await pool.query(
            `SELECT COUNT(DISTINCT id) as total 
             FROM visitors 
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)`,
            [days]
        );

        // Total page views
        const [totalPageViews] = await pool.query(
            `SELECT COUNT(*) as total 
             FROM page_views 
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)`,
            [days]
        );

        // Visitors by day
        const [visitorsByDay] = await pool.query(
            `SELECT DATE(created_at) as date, COUNT(DISTINCT id) as visitors
             FROM visitors
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
             GROUP BY DATE(created_at)
             ORDER BY date DESC`,
            [days]
        );

        // Top pages
        const [topPages] = await pool.query(
            `SELECT page_url, COUNT(*) as views
             FROM page_views
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
             GROUP BY page_url
             ORDER BY views DESC
             LIMIT 10`,
            [days]
        );

        // Device breakdown
        const [deviceBreakdown] = await pool.query(
            `SELECT device_type, COUNT(*) as count
             FROM visitors
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
             GROUP BY device_type`,
            [days]
        );

        // Browser breakdown
        const [browserBreakdown] = await pool.query(
            `SELECT browser, COUNT(*) as count
             FROM visitors
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
             GROUP BY browser
             ORDER BY count DESC
             LIMIT 5`,
            [days]
        );

        // Recent visitors
        const [recentVisitors] = await pool.query(
            `SELECT v.*, 
                    (SELECT COUNT(*) FROM page_views WHERE visitor_id = v.id) as page_count
             FROM visitors v
             WHERE v.created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
             AND v.is_bot = FALSE
             ORDER BY v.created_at DESC
             LIMIT 50`,
            [days]
        );

        res.json({
            success: true,
            analytics: {
                totalVisitors: totalVisitors[0].total,
                totalPageViews: totalPageViews[0].total,
                visitorsByDay,
                topPages,
                deviceBreakdown,
                browserBreakdown,
                recentVisitors
            }
        });
    } catch (error) {
        console.error('Get analytics error:', error);
        res.status(500).json({ success: false, message: 'Failed to get analytics' });
    }
};

// Get live visitors (last 5 minutes)
exports.getLiveVisitors = async (req, res) => {
    try {
        const [liveVisitors] = await pool.query(
            `SELECT v.*, 
                    pv.page_url as current_page,
                    pv.created_at as last_activity
             FROM visitors v
             LEFT JOIN page_views pv ON v.id = pv.visitor_id
             WHERE pv.created_at >= DATE_SUB(NOW(), INTERVAL 5 MINUTE)
             AND v.is_bot = FALSE
             GROUP BY v.id
             ORDER BY pv.created_at DESC`,
            []
        );

        res.json({
            success: true,
            count: liveVisitors.length,
            visitors: liveVisitors
        });
    } catch (error) {
        console.error('Get live visitors error:', error);
        res.status(500).json({ success: false, message: 'Failed to get live visitors' });
    }
};

// Helper functions
function getDeviceType(userAgent) {
    if (/mobile/i.test(userAgent)) return 'Mobile';
    if (/tablet|ipad/i.test(userAgent)) return 'Tablet';
    return 'Desktop';
}

function getBrowser(userAgent) {
    if (/chrome/i.test(userAgent) && !/edg/i.test(userAgent)) return 'Chrome';
    if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) return 'Safari';
    if (/firefox/i.test(userAgent)) return 'Firefox';
    if (/edg/i.test(userAgent)) return 'Edge';
    if (/opera|opr/i.test(userAgent)) return 'Opera';
    return 'Other';
}

function getOS(userAgent) {
    if (/windows/i.test(userAgent)) return 'Windows';
    if (/mac/i.test(userAgent)) return 'MacOS';
    if (/linux/i.test(userAgent)) return 'Linux';
    if (/android/i.test(userAgent)) return 'Android';
    if (/ios|iphone|ipad/i.test(userAgent)) return 'iOS';
    return 'Other';
}

function isBot(userAgent) {
    const botPatterns = /bot|crawler|spider|crawling|google|bing|yahoo|baidu/i;
    return botPatterns.test(userAgent);
}

// Track logged-in user activity
exports.trackUserActivity = async (req, res) => {
    try {
        const {
            action_type,
            page_url,
            page_title
        } = req.body;

        // Get user from auth middleware
        const user = req.user;
        if (!user) {
            return res.status(401).json({ success: false, message: 'Not authenticated' });
        }

        // Get IP address
        const ip_address = req.headers['x-forwarded-for']?.split(',')[0] || 
                          req.connection.remoteAddress || 
                          req.socket.remoteAddress;

        // Get user agent
        const user_agent = req.headers['user-agent'] || '';

        // Parse device info
        const device_type = getDeviceType(user_agent);
        const browser = getBrowser(user_agent);
        const os = getOS(user_agent);

        // Save user activity
        await pool.query(
            `INSERT INTO user_activity 
             (user_id, user_email, user_name, user_role, action_type, page_url, page_title, 
              ip_address, user_agent, device_type, browser, os) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                user.id,
                user.email,
                user.name,
                user.role,
                action_type || 'page_view',
                page_url,
                page_title,
                ip_address,
                user_agent,
                device_type,
                browser,
                os
            ]
        );

        res.json({ success: true });
    } catch (error) {
        console.error('Track user activity error:', error);
        res.status(500).json({ success: false, message: 'Failed to track activity' });
    }
};

// Get user activity (Admin only)
exports.getUserActivity = async (req, res) => {
    try {
        const { days = 7, limit = 50 } = req.query;

        // Recent user activity
        const [recentActivity] = await pool.query(
            `SELECT * FROM user_activity
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
             ORDER BY created_at DESC
             LIMIT ?`,
            [days, parseInt(limit)]
        );

        // Activity by user
        const [activityByUser] = await pool.query(
            `SELECT user_email, user_name, user_role, COUNT(*) as activity_count,
                    MAX(created_at) as last_active
             FROM user_activity
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
             GROUP BY user_email, user_name, user_role
             ORDER BY activity_count DESC
             LIMIT 20`,
            [days]
        );

        // Activity by action type
        const [activityByType] = await pool.query(
            `SELECT action_type, COUNT(*) as count
             FROM user_activity
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
             GROUP BY action_type
             ORDER BY count DESC`,
            [days]
        );

        // Most active pages
        const [topPages] = await pool.query(
            `SELECT page_url, COUNT(*) as views, COUNT(DISTINCT user_id) as unique_users
             FROM user_activity
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
             GROUP BY page_url
             ORDER BY views DESC
             LIMIT 10`,
            [days]
        );

        res.json({
            success: true,
            data: {
                recentActivity,
                activityByUser,
                activityByType,
                topPages
            }
        });
    } catch (error) {
        console.error('Get user activity error:', error);
        res.status(500).json({ success: false, message: 'Failed to get user activity' });
    }
};

module.exports = exports;
