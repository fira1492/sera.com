const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

// Verify JWT token
const authenticate = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({ success: false, message: 'No token provided' });
        }

        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            console.error('CRITICAL: JWT_SECRET is not configured');
            return res.status(500).json({ success: false, message: 'Server configuration error' });
        }

        const decoded = jwt.verify(token, jwtSecret);

        // Get user from database
        const [users] = await pool.query(
            'SELECT u.id, u.name, u.email, u.role_id, u.shop_id, u.status, u.created_at, r.name as role_name FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = ?',
            [decoded.id]
        );

        if (users.length === 0) {
            return res.status(401).json({ success: false, message: 'User not found' });
        }

        const user = users[0];

        if (user.status !== 'active') {
            return res.status(403).json({ success: false, message: 'Account is inactive or banned' });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error('Authentication Middleware Error:', error);
        return res.status(401).json({ success: false, message: 'Invalid or expired token', error: error.message });
    }
};

// Check if user has required role
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role_name)) {
            return res.status(403).json({
                success: false,
                message: 'You do not have permission to perform this action'
            });
        }
        next();
    };
};

// Check subscription status for shop owners
const checkSubscription = async (req, res, next) => {
    try {
        // Admins and Agents bypass subscription check
        const role = req.user.role_name?.toLowerCase();
        if (role === 'admin' || role === 'agent') {
            return next();
        }

        // Check if payment is required
        const [settings] = await pool.query(
            'SELECT setting_value FROM settings WHERE setting_key = ?',
            ['payment_required']
        );

        const paymentRequired = settings[0]?.setting_value === 'true';

        if (!paymentRequired) {
            return next();
        }

        // Check shop subscription status
        if (!req.user.shop_id) {
            return res.status(403).json({
                success: false,
                message: 'No shop associated with your account'
            });
        }

        const [shops] = await pool.query(
            'SELECT subscription_status, subscription_expiry FROM shops WHERE id = ?',
            [req.user.shop_id]
        );

        if (shops.length === 0) {
            return res.status(403).json({ success: false, message: 'Shop not found' });
        }

        const shop = shops[0];

        if (shop.subscription_status === 'expired') {
            return res.status(402).json({
                success: false,
                message: 'Your subscription has expired. Please renew to continue.'
            });
        }

        if (shop.subscription_status === 'trial' && new Date() > new Date(shop.subscription_expiry)) {
            // Update to expired
            await pool.query('UPDATE shops SET subscription_status = ? WHERE id = ?', ['expired', req.user.shop_id]);
            return res.status(402).json({
                success: false,
                message: 'Your trial period has expired. Please subscribe to continue.'
            });
        }

        next();
    } catch (error) {
        console.error('Subscription check error:', error);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { authenticate, authorize, checkSubscription };
