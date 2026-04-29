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
             WHERE u.shop_id = ? AND r.name IN ('Cashier', 'Manager', 'Waiter')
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
        const [shop] = await pool.query('SELECT subscription_status, subscription_plan, owner_id FROM shops WHERE id = ?', [shopId]);
        const plan = shop[0].subscription_plan || 'free';
        const isPaid = shop[0].subscription_status === 'paid' || shop[0].subscription_status === 'trial';

        // Count existing staff (excluding owner)
        const [staffCount] = await pool.query('SELECT COUNT(*) as count FROM users WHERE shop_id = ? AND id != ?', [shopId, shop[0].owner_id]);
        const currentCount = staffCount[0].count;

        if (!isPaid && currentCount >= 1) {
            return res.status(403).json({ success: false, message: 'Free limit reached (1 Staff). Upgrade to Pro or Enterprise for more!' });
        }

        if (plan === 'pro' && currentCount >= 2) {
            return res.status(403).json({ success: false, message: 'Pro plan limit reached (2 Staff). Upgrade to Enterprise for unlimited staff!' });
        }

        // Check if email exists
        const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: 'Email already in use' });
        }

        // Roles allowed to be added by Shop Owner
        const [roles] = await pool.query('SELECT id FROM roles WHERE name = ?', [role]);
        const allowedRoles = ['Cashier', 'Inventory Manager', 'Waiter'];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({ success: false, message: 'Invalid role selected' });
        }

        if (roles.length === 0) {
            return res.status(400).json({ success: false, message: 'Role not found in system' });
        }

        const roleId = roles[0].id;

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

// Delete staff member
exports.deleteStaff = async (req, res) => {
    try {
        const { staffId } = req.params;
        const shopId = req.user.shop_id;

        // Verify staff belongs to shop and is not the owner
        const [staff] = await pool.query('SELECT * FROM users WHERE id = ? AND shop_id = ?', [staffId, shopId]);

        if (staff.length === 0) {
            return res.status(404).json({ success: false, message: 'Staff member not found in your shop' });
        }

        // Check if staffId is the same as the requester (owner shouldn't delete themselves here)
        if (parseInt(staffId) === req.user.id) {
            return res.status(400).json({ success: false, message: 'You cannot delete yourself' });
        }

        // Check if user is actually a staff (role name check preferred, but ID valid too)
        // Assuming Waiter has a higher ID, we should check against the allowed list query effectively or loose ID
        const disallowedRoleIds = [1, 2, 5]; // Admin, Shop Owner, Agent (Assuming Agent is 5, Waiter is 6)
        // Safer: Get their role Name
        const [roleName] = await pool.query('SELECT name FROM roles WHERE id = ?', [staff[0].role_id]);

        if (!['Cashier', 'Inventory Manager', 'Waiter'].includes(roleName[0].name)) {
            return res.status(403).json({ success: false, message: 'Only staff members can be removed' });
        }

        await pool.query('DELETE FROM users WHERE id = ?', [staffId]);

        await logActivity(req.user.id, 'DELETE_STAFF', `Deleted staff: ${staff[0].name}`, req.ip);

        res.json({ success: true, message: 'Staff member removed successfully' });
    } catch (error) {
        console.error('Delete staff error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Create a new shop for existing owner
exports.createShop = async (req, res) => {
    try {
        const { name } = req.body;
        const ownerId = req.user.id;

        if (!name) {
            return res.status(400).json({ success: false, message: 'Shop name is required' });
        }

        // Check if this is their first shop
        const [existingShops] = await pool.query('SELECT id FROM shops WHERE owner_id = ? LIMIT 1', [ownerId]);
        const hasExistingShop = existingShops.length > 0;

        // Set status and expiry: Only first shop gets trial, others start as expired
        const status = hasExistingShop ? 'expired' : 'trial';
        const trialExpiryDate = new Date();
        if (!hasExistingShop) {
            trialExpiryDate.setDate(trialExpiryDate.getDate() + 14);
        }
        const formattedExpiryDate = trialExpiryDate.toISOString().split('T')[0];

        // Valid Business Types
        const validTypes = ['shop', 'cafe', 'hotel', 'resort', 'wholesaler'];
        const businessType = validTypes.includes(req.body.business_type) ? req.body.business_type : 'shop';

        // Auto-append suffix if not present
        const suffixMap = {
            'shop': 'Shop',
            'cafe': 'Cafe',
            'hotel': 'Hotel',
            'resort': 'Resort',
            'wholesaler': 'Wholesale'
        };
        const suffix = suffixMap[businessType] || 'Shop';

        let finalName = name.trim();
        // Only append if the name doesn't already end with the suffix (case insensitive)
        if (!finalName.toLowerCase().endsWith(suffix.toLowerCase())) {
            finalName = `${finalName} ${suffix}`;
        }

        const [result] = await pool.query(
            'INSERT INTO shops (name, owner_id, subscription_status, subscription_expiry, business_type) VALUES (?, ?, ?, ?, ?)',
            [finalName, ownerId, status, formattedExpiryDate, businessType]
        );

        const newShopId = result.insertId;

        // Automatically switch user to the new shop
        await pool.query('UPDATE users SET shop_id = ? WHERE id = ?', [newShopId, ownerId]);

        await logActivity(ownerId, 'CREATE_SHOP', `Created new shop: ${name}`, req.ip);

        res.status(201).json({
            success: true,
            message: 'Shop created successfully',
            shop_id: newShopId
        });
    } catch (error) {
        console.error('Create shop error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get all shops owned by the user
exports.getUserShops = async (req, res) => {
    try {
        const ownerId = req.user.id;

        const [shops] = await pool.query(
            'SELECT id, name, subscription_status, subscription_expiry, subscription_plan, logo_url FROM shops WHERE owner_id = ?',
            [ownerId]
        );

        res.json({ success: true, shops });
    } catch (error) {
        console.error('Get user shops error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Switch active shop
exports.switchActiveShop = async (req, res) => {
    try {
        const { shopId } = req.body;
        const userId = req.user.id;

        // Verify user owns the shop or is staff in it
        const [shops] = await pool.query(
            'SELECT id FROM shops WHERE id = ? AND owner_id = ?',
            [shopId, userId]
        );

        if (shops.length === 0) {
            // Check if user is staff in this shop
            const [staff] = await pool.query(
                'SELECT id FROM users WHERE id = ? AND shop_id = ?',
                [userId, shopId]
            );

            if (staff.length === 0 && req.user.role !== 'Admin') {
                return res.status(403).json({ success: false, message: 'Unauthorized access to this shop' });
            }
        }

        await pool.query('UPDATE users SET shop_id = ? WHERE id = ?', [shopId, userId]);

        await logActivity(userId, 'SWITCH_SHOP', `Switched active shop to ID: ${shopId}`, req.ip);

        res.json({ success: true, message: 'Shop switched successfully' });
    } catch (error) {
        console.error('Switch shop error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Update shop location and contact info
exports.updateShopLocation = async (req, res) => {
    try {
        const shopId = req.user.shop_id;
        const { address, city, phone, latitude, longitude, is_public, opening_hours } = req.body;

        if (!shopId) {
            return res.status(404).json({ success: false, message: 'No shop associated with account' });
        }

        await pool.query(
            `UPDATE shops 
             SET address = ?, city = ?, phone = ?, latitude = ?, longitude = ?, is_public = ?, opening_hours = ?
             WHERE id = ?`,
            [address || null, city || null, phone || null, latitude || null, longitude || null, is_public ? 1 : 0, opening_hours || null, shopId]
        );

        await logActivity(req.user.id, 'UPDATE_SHOP_LOCATION', `Updated shop location and contact info`, req.ip);

        res.json({ success: true, message: 'Shop location updated successfully' });
    } catch (error) {
        console.error('Update shop location error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
