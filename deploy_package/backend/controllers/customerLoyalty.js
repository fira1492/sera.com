const { pool } = require('../config/db');
const { logActivity } = require('../utils/logger');

// Add or update customer
exports.upsertCustomer = async (req, res) => {
    try {
        const { phone, name, email } = req.body;
        const shopId = req.user.shop_id;

        if (!phone) {
            return res.status(400).json({ success: false, message: 'Phone number required' });
        }

        // Check if customer exists
        const [existing] = await pool.query(
            'SELECT * FROM customers WHERE phone = ? AND shop_id = ?',
            [phone, shopId]
        );

        let customer;
        if (existing.length > 0) {
            // Update existing customer
            customer = existing[0];
            if (name && name !== customer.name) {
                await pool.query('UPDATE customers SET name = ? WHERE id = ?', [name, customer.id]);
                customer.name = name;
            }
        } else {
            // Create new customer
            const [result] = await pool.query(
                'INSERT INTO customers (shop_id, name, phone, email, points) VALUES (?, ?, ?, ?, 0)',
                [shopId, name || 'Customer', phone, email || null]
            );
            customer = {
                id: result.insertId,
                shop_id: shopId,
                name: name || 'Customer',
                phone,
                email,
                points: 0
            };
        }

        // Get purchase count in last 30 days
        const [purchaseCount] = await pool.query(
            'SELECT COUNT(*) as count FROM sales WHERE customer_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)',
            [customer.id]
        );

        const visits = purchaseCount[0].count || 0;
        const loyaltyDiscount = visits >= 5 ? 5 : 0; // 5% off on 5th+ purchase

        res.json({
            success: true,
            customer: {
                ...customer,
                visits,
                loyaltyDiscount,
                message: loyaltyDiscount > 0 ? `🎉 Loyal customer! ${loyaltyDiscount}% discount applied` : null
            }
        });
    } catch (error) {
        console.error('Upsert customer error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get customer by phone
exports.getCustomerByPhone = async (req, res) => {
    try {
        const { phone } = req.params;
        const shopId = req.user.shop_id;

        const [customers] = await pool.query(
            'SELECT * FROM customers WHERE phone = ? AND shop_id = ?',
            [phone, shopId]
        );

        if (customers.length === 0) {
            return res.json({ success: true, customer: null });
        }

        const customer = customers[0];

        // Get purchase count
        const [purchaseCount] = await pool.query(
            'SELECT COUNT(*) as count FROM sales WHERE customer_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)',
            [customer.id]
        );

        const visits = purchaseCount[0].count || 0;
        const loyaltyDiscount = visits >= 5 ? 5 : 0;

        res.json({
            success: true,
            customer: {
                ...customer,
                visits,
                loyaltyDiscount,
                message: loyaltyDiscount > 0 ? `🎉 Loyal customer! ${loyaltyDiscount}% discount applied` : null
            }
        });
    } catch (error) {
        console.error('Get customer error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Update shop receipt settings
exports.updateReceiptSettings = async (req, res) => {
    try {
        const { receipt_header, receipt_footer, logo_url } = req.body;
        const shopId = req.user.shop_id;

        await pool.query(
            'UPDATE shops SET receipt_header = ?, receipt_footer = ?, logo_url = ? WHERE id = ?',
            [receipt_header || null, receipt_footer || null, logo_url || null, shopId]
        );

        await logActivity(req.user.id, 'UPDATE_RECEIPT_SETTINGS', 'Updated receipt customization', req.ip);

        res.json({
            success: true,
            message: 'Receipt settings updated successfully'
        });
    } catch (error) {
        console.error('Update receipt settings error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get shop receipt settings
exports.getReceiptSettings = async (req, res) => {
    try {
        const shopId = req.user.shop_id;

        const [shops] = await pool.query(
            'SELECT receipt_header, receipt_footer, logo_url FROM shops WHERE id = ?',
            [shopId]
        );

        if (shops.length === 0) {
            return res.status(404).json({ success: false, message: 'Shop not found' });
        }

        res.json({
            success: true,
            settings: {
                receipt_header: shops[0].receipt_header,
                receipt_footer: shops[0].receipt_footer,
                logo_url: shops[0].logo_url
            }
        });
    } catch (error) {
        console.error('Get receipt settings error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
