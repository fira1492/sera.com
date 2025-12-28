const { pool } = require('../config/db');
const { logActivity } = require('../utils/logger');

// Get shop details
exports.getShopDetails = async (req, res) => {
    try {
        const shopId = req.user.shop_id;

        if (!shopId) {
            return res.status(404).json({ success: false, message: 'No shop associated with account' });
        }

        const [shops] = await pool.query(
            `SELECT s.*, u.name as owner_name, u.email as owner_email
             FROM shops s
             JOIN users u ON s.owner_id = u.id
             WHERE s.id = ?`,
            [shopId]
        );

        if (shops.length === 0) {
            return res.status(404).json({ success: false, message: 'Shop not found' });
        }

        res.json({ success: true, shop: shops[0] });
    } catch (error) {
        console.error('Get shop details error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get shop staff
exports.getShopStaff = async (req, res) => {
    try {
        let shopId = req.user.shop_id;

        // If admin, they can specify a shopId in query
        if (req.user.role_name === 'Admin' && req.query.shopId) {
            shopId = req.query.shopId;
        }

        const [staff] = await pool.query(
            `SELECT u.id, u.name, u.email, u.status, u.created_at, r.name as role
             FROM users u
             JOIN roles r ON u.role_id = r.id
             WHERE u.shop_id = ? AND r.name IN ('Cashier', 'Manager')
             ORDER BY u.created_at DESC`,
            [shopId]
        );

        res.json({ success: true, staff });
    } catch (error) {
        console.error('Get shop staff error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Add staff member
exports.addStaff = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const shopId = req.user.shop_id;

        // Check subscription limits
        const [shop] = await pool.query('SELECT subscription_status, owner_id FROM shops WHERE id = ?', [shopId]);

        // Count existing staff (excluding owner)
        const [staffCount] = await pool.query('SELECT COUNT(*) as count FROM users WHERE shop_id = ? AND id != ?', [shopId, shop[0].owner_id]);

        if (!['paid', 'trial'].includes(shop[0].subscription_status) && staffCount[0].count >= 1) {
            return res.status(403).json({ success: false, message: 'Free limit reached (1 Staff). Upgrade to Premium for unlimited staff!' });
        }

        // Check if email exists
        const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: 'Email already in use' });
        }

        // Get role ID (Cashier or Inventory Manager)
        const [roles] = await pool.query('SELECT id FROM roles WHERE name = ?', [role]);
        if (roles.length === 0) {
            return res.status(400).json({ success: false, message: 'Invalid role' });
        }

        const roleId = roles[0].id;
        if (![3, 4].includes(roleId)) {
            return res.status(400).json({ success: false, message: 'Can only add Cashier or Inventory Manager' });
        }

        const bcrypt = require('bcryptjs');
        const hashedPassword = await bcrypt.hash(password, 10);

        await pool.query(
            'INSERT INTO users (name, email, password, role_id, shop_id) VALUES (?, ?, ?, ?, ?)',
            [name, email, hashedPassword, roleId, shopId]
        );

        await logActivity(req.user.id, 'ADD_STAFF', `Added staff: ${name} (${role})`, req.ip);

        res.status(201).json({ success: true, message: 'Staff member added successfully' });
    } catch (error) {
        console.error('Add staff error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Update subscription
exports.updateSubscription = async (req, res) => {
    try {
        const { subscription_status, subscription_expiry } = req.body;
        const shopId = req.user.shop_id;

        await pool.query(
            'UPDATE shops SET subscription_status = ?, subscription_expiry = ? WHERE id = ?',
            [subscription_status, subscription_expiry, shopId]
        );

        await logActivity(req.user.id, 'UPDATE_SUBSCRIPTION', `Updated subscription to ${subscription_status}`, req.ip);

        res.json({ success: true, message: 'Subscription updated' });
    } catch (error) {
        console.error('Update subscription error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Toggle staff status (Ban/Unban)
exports.toggleStaffStatus = async (req, res) => {
    try {
        const { staffId } = req.params;
        const { status } = req.body; // 'active' or 'banned'
        const shopId = req.user.shop_id;

        if (!['active', 'banned'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Invalid status' });
        }

        // Verify staff belongs to shop
        const [staff] = await pool.query('SELECT * FROM users WHERE id = ? AND shop_id = ?', [staffId, shopId]);
        if (staff.length === 0) {
            return res.status(404).json({ success: false, message: 'Staff member not found in your shop' });
        }

        await pool.query('UPDATE users SET status = ? WHERE id = ?', [status, staffId]);

        await logActivity(req.user.id, 'TOGGLE_STAFF_STATUS', `Updated staff ${staff[0].name} to ${status}`, req.ip);

        res.json({ success: true, message: `Staff member ${status === 'active' ? 'activated' : 'banned'} successfully` });
    } catch (error) {
        console.error('Toggle staff status error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
