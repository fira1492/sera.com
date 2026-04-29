const { pool } = require('../config/db');
const { logActivity } = require('../utils/logger');

// Get all products for shop
exports.getProducts = async (req, res) => {
    try {
        const shopId = req.user.shop_id;
        const { category, search } = req.query;

        let query = `
            SELECT p.*, i.quantity, i.low_stock_threshold, i.expiry_date, 
                   COALESCE(p.like_count, 0) as like_count,
                   COALESCE(p.is_public, 1) as is_public
            FROM products p
            LEFT JOIN inventory i ON p.id = i.product_id
            WHERE p.shop_id = ?
        `;
        const params = [shopId];

        if (category) {
            query += ' AND p.category = ?';
            params.push(category);
        }

        if (search) {
            // Escape special characters for LIKE queries
            const escapedSearch = search.replace(/[%_\\]/g, '\\$&');
            query += ' AND (p.name LIKE ? OR p.barcode LIKE ?)';
            params.push(`%${escapedSearch}%`, `%${escapedSearch}%`);
        }

        query += ' ORDER BY p.created_at DESC';

        const [products] = await pool.query(query, params);

        res.json({ success: true, products });
    } catch (error) {
        console.error('❌ Get products error:', {
            message: error.message,
            stack: error.stack,
            userId: req.user?.id,
            shopId: req.user?.shop_id
        });
        res.status(500).json({ success: false, message: 'Server error: ' + error.message });
    }
};

// Add product
exports.addProduct = async (req, res) => {
    try {
        const { name, category, price, purchase_price, supplier, barcode, description, quantity, low_stock_threshold, expiry_date, image_url, is_public } = req.body;
        const shopId = req.user.shop_id;

        // Check Subscription Limits
        const [shops] = await pool.query('SELECT subscription_status, subscription_plan FROM shops WHERE id = ?', [shopId]);
        const status = shops[0]?.subscription_status;
        const plan = shops[0]?.subscription_plan || 'free';
        const isPaid = status === 'paid' || status === 'trial';

        const [countResult] = await pool.query('SELECT COUNT(*) as count FROM products WHERE shop_id = ?', [shopId]);
        const count = countResult[0].count;

        if (!isPaid && count >= 50) {
            return res.status(403).json({
                success: false,
                message: 'Free limit reached (50 items). Upgrade to Pro or Enterprise for more!'
            });
        }

        if (plan === 'pro' && count >= 200) {
            return res.status(403).json({
                success: false,
                message: 'Pro plan limit reached (200 items). Upgrade to Enterprise for unlimited products!'
            });
        }

        // Insert product
        const [result] = await pool.query(
            'INSERT INTO products (shop_id, name, category, price, purchase_price, supplier, barcode, description, expiry_date, image_url, is_public) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [shopId, name, category, parseFloat(price) || 0, parseFloat(purchase_price) || 0, supplier || null, String(barcode || '').trim() || null, description || null, expiry_date === '' ? null : (expiry_date || null), image_url || null, is_public !== undefined ? (is_public ? 1 : 0) : 1]
        );

        // Robust ID retrieval for both MySQL and Postgres wrapper
        const productId = result.insertId || result[0]?.id || result[0]?.insertId;

        if (!productId) {
            console.error('❌ Failed to retrieve Product ID. Result:', result);
            throw new Error('Product ID could not be retrieved');
        }

        // Insert inventory
        await pool.query(
            'INSERT INTO inventory (product_id, quantity, low_stock_threshold, expiry_date) VALUES (?, ?, ?, ?)',
            [productId, parseInt(quantity) || 0, parseInt(low_stock_threshold) || 10, expiry_date === '' ? null : (expiry_date || null)]
        );

        await logActivity(req.user.id, 'ADD_PRODUCT', `Added product: ${name}`, req.ip);

        res.status(201).json({ success: true, message: 'Product added successfully', productId });
    } catch (error) {
        console.error('Add product error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error',
            error: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

// Update product
exports.updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, category, price, purchase_price, supplier, barcode, description, quantity, low_stock_threshold, expiry_date, image_url, is_public } = req.body;
        const shopId = req.user.shop_id;

        // Verify product belongs to shop
        const [products] = await pool.query('SELECT id FROM products WHERE id = ? AND shop_id = ?', [id, shopId]);
        if (products.length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        // Update product
        await pool.query(
            'UPDATE products SET name = ?, category = ?, price = ?, purchase_price = ?, supplier = ?, barcode = ?, description = ?, expiry_date = ?, image_url = ?, is_public = ? WHERE id = ?',
            [name, category, parseFloat(price) || 0, parseFloat(purchase_price) || 0, supplier || null, barcode || null, description || null, expiry_date === '' ? null : (expiry_date || null), image_url || null, is_public !== undefined ? (is_public ? 1 : 0) : 1, id]
        );

        // Update inventory (handle empty date string for Postgres)
        const validExpiryDate = expiry_date === '' ? null : (expiry_date || null);

        await pool.query(
            'UPDATE inventory SET quantity = ?, low_stock_threshold = ?, expiry_date = ? WHERE product_id = ?',
            [parseInt(quantity) || 0, parseInt(low_stock_threshold) || 10, validExpiryDate, id]
        );

        await logActivity(req.user.id, 'UPDATE_PRODUCT', `Updated product: ${name}`, req.ip);

        res.json({ success: true, message: 'Product updated successfully' });
    } catch (error) {
        console.error('Update product error:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Server error',
            error: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
};

// Delete product
exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const shopId = req.user.shop_id;

        const [products] = await pool.query('SELECT name FROM products WHERE id = ? AND shop_id = ?', [id, shopId]);
        if (products.length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        await pool.query('DELETE FROM products WHERE id = ?', [id]);

        await logActivity(req.user.id, 'DELETE_PRODUCT', `Deleted product: ${products[0].name}`, req.ip);

        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        console.error('Delete product error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get low stock items
exports.getLowStock = async (req, res) => {
    try {
        const shopId = req.user.shop_id;

        const [products] = await pool.query(
            `SELECT p.*, i.quantity, i.low_stock_threshold
             FROM products p
             JOIN inventory i ON p.id = i.product_id
             WHERE p.shop_id = ? AND i.quantity <= i.low_stock_threshold
             ORDER BY i.quantity ASC`,
            [shopId]
        );

        res.json({ success: true, products });
    } catch (error) {
        console.error('Get low stock error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get expiring items
exports.getExpiringItems = async (req, res) => {
    try {
        const shopId = req.user.shop_id;
        const daysAhead = parseInt(req.query.days) || 30;

        const [products] = await pool.query(
            `SELECT p.*, i.quantity, i.expiry_date
             FROM products p
             JOIN inventory i ON p.id = i.product_id
             WHERE p.shop_id = ? 
             AND i.expiry_date IS NOT NULL 
             AND i.expiry_date <= DATE_ADD(NOW(), INTERVAL ? DAY)
             ORDER BY i.expiry_date ASC`,
            [shopId, daysAhead]
        );

        res.json({ success: true, products });
    } catch (error) {
        console.error('Get expiring items error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get categories
exports.getCategories = async (req, res) => {
    try {
        const shopId = req.user.shop_id;

        const [categories] = await pool.query(
            'SELECT DISTINCT category FROM products WHERE shop_id = ? ORDER BY category',
            [shopId]
        );

        res.json({ success: true, categories: categories.map(c => c.category) });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
