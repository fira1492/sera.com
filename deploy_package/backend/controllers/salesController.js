const { pool } = require('../config/db');
const { logActivity } = require('../utils/logger');
const { sendNewOrderNotification, sendLowStockAlert } = require('../utils/telegramBot');

// Create sale
exports.createSale = async (req, res) => {
    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const { items, payment_method, discount, offline_id, customer_id } = req.body;
        const shopId = req.user.shop_id;
        const staffId = req.user.id;

        if (!items || items.length === 0) {
            return res.status(400).json({ success: false, message: 'No items in sale' });
        }

        // Idempotency check: If offline_id is provided, check if it already exists
        if (offline_id) {
            const [existingSales] = await connection.query(
                'SELECT id FROM sales WHERE offline_id = ? AND shop_id = ?',
                [offline_id, shopId]
            );

            if (existingSales.length > 0) {
                await connection.rollback();
                // Return 200/201 to tell the client it was successful (already synced)
                return res.status(200).json({
                    success: true,
                    message: 'Sale already synced',
                    saleId: existingSales[0].id
                });
            }
        }

        let originalTotal = 0;

        // Validate items and calculate total
        for (const item of items) {
            const [products] = await connection.query(
                'SELECT p.name, p.price, i.quantity, i.low_stock_threshold FROM products p JOIN inventory i ON p.id = i.product_id WHERE p.id = ? AND p.shop_id = ?',
                [item.product_id, shopId]
            );

            if (products.length === 0) {
                await connection.rollback();
                return res.status(404).json({ success: false, message: `Product "${item.name || item.product_id}" not found` });
            }

            if (products[0].quantity < item.quantity) {
                await connection.rollback();
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for "${products[0].name}". Available: ${products[0].quantity}, Requested: ${item.quantity}`
                });
            }

            originalTotal += products[0].price * item.quantity;
        }

        const discountAmount = parseFloat(discount || 0);
        const finalAmount = Math.max(0, originalTotal - discountAmount);

        // Create sale record
        const [saleResult] = await connection.query(
            'INSERT INTO sales (shop_id, staff_id, total_amount, original_total, discount_amount, payment_method, offline_id, customer_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [shopId, staffId, finalAmount, originalTotal, discountAmount, payment_method || 'cash', offline_id || null, customer_id || null]
        );

        // Update customer points if customer_id exists
        if (customer_id) {
            // Give 1 point per 1 ETB spent
            await connection.query(
                'UPDATE customers SET points = points + ? WHERE id = ? AND shop_id = ?',
                [Math.floor(finalAmount), customer_id, shopId]
            );
        }

        // Handle both MySQL (insertId on object/array) and Postgres (result[0].id via wrapper)
        const saleId = saleResult.insertId || saleResult[0]?.id;

        if (!saleId) {
            console.error('Sale ID missing. Result:', saleResult);
            throw new Error('Failed to retrieve Sale ID from database');
        }

        // Insert sale items and update inventory
        const lowStockItems = [];

        for (const item of items) {
            const [products] = await connection.query(
                `SELECT p.name, p.price, p.purchase_price, i.quantity, i.low_stock_threshold 
                 FROM products p 
                 JOIN inventory i ON p.id = i.product_id 
                 WHERE p.id = ?`,
                [item.product_id]
            );

            const product = products[0];

            await connection.query(
                'INSERT INTO sale_items (sale_id, product_id, quantity, price_at_sale, purchase_price) VALUES (?, ?, ?, ?, ?)',
                [saleId, item.product_id, item.quantity, product.price, product.purchase_price || 0]
            );

            await connection.query(
                'UPDATE inventory SET quantity = quantity - ? WHERE product_id = ?',
                [item.quantity, item.product_id]
            );

            // Check for low stock after update
            const newQuantity = product.quantity - item.quantity;
            if (newQuantity <= product.low_stock_threshold) {
                lowStockItems.push({
                    name: product.name,
                    quantity: newQuantity,
                    min: product.low_stock_threshold
                });
            }
        }

        await connection.commit();

        const logMsg = offline_id
            ? `Offline Sale #${saleId} synced (Original ID: ${offline_id}) - Total: $${finalAmount.toFixed(2)}`
            : `Sale #${saleId} created - Total: $${finalAmount.toFixed(2)}`;

        await logActivity(req.user.id, 'CREATE_SALE', logMsg, req.ip);

        // Send Telegram Notifications (Fire and Forget)
        // 1. Get Shop Owner's Chat ID
        try {
            const [owners] = await pool.query(
                `SELECT u.telegram_chat_id 
                 FROM shops s
                 JOIN users u ON s.owner_id = u.id
                 WHERE s.id = ? AND u.telegram_chat_id IS NOT NULL`,
                [shopId]
            );

            if (owners.length > 0) {
                // Send to owner (they get everything)
                // We use a Set to avoid duplicates if we add more logic later
                const uniqueChatIds = new Set(owners.map(o => o.telegram_chat_id));

                for (const chatId of uniqueChatIds) {
                    sendNewOrderNotification(chatId, saleId, finalAmount, items.length);
                    // Low Stock Alerts
                    for (const item of lowStockItems) {
                        sendLowStockAlert(chatId, item.name, item.quantity, item.min);
                    }
                }
            }
        } catch (error) {
            console.error('Telegram notification error:', error);
        }

        res.status(201).json({
            success: true,
            message: 'Sale created successfully',
            saleId,
            totalAmount: finalAmount.toFixed(2)
        });
    } catch (error) {
        if (connection) {
            try { await connection.rollback(); } catch (rbErr) { console.error('Rollback failed:', rbErr.message); }
        }

        console.error('💥 CREATE_SALE ERROR:', error.code || error.message);

        // Specific handling for duplicate offline_id (Postgres 23505 / MySQL 1062)
        if (error.code === '23505' || error.errno === 1062 || error.message?.includes('unique constraint')) {
            return res.status(200).json({
                success: true,
                message: 'Sale already synced',
                recovered: true
            });
        }

        res.status(500).json({ success: false, message: error.message || 'Server error' });
    } finally {
        if (connection) connection.release();
    }
};

// Get sales
exports.getSales = async (req, res) => {
    try {
        const { start_date, end_date, limit = 50, staff_id, shop_id: queryShopId } = req.query;
        const shopId = req.user.shop_id;
        const role = req.user.role_name;

        let query = `
            SELECT s.*, u.name as staff_name, sh.name as shop_name
            FROM sales s
            JOIN users u ON s.staff_id = u.id
            JOIN shops sh ON s.shop_id = sh.id
            WHERE 1=1
        `;
        const params = [];

        if (role === 'Admin') {
            // Super Admin can see all shops, or filter by a specific shop
            if (queryShopId) {
                query += ' AND s.shop_id = ?';
                params.push(queryShopId);
            }
        } else {
            // Shop Owners and Managers restricted to their own shop
            query += ' AND s.shop_id = ?';
            params.push(shopId);

            // Waiters and Cashiers only see their own sales
            if (role === 'Waiter' || role === 'Cashier') {
                query += ' AND s.staff_id = ?';
                params.push(req.user.id);
            }
        }

        // Optional staff filter (for Admins/Owners)
        if (staff_id) {
            query += ' AND s.staff_id = ?';
            params.push(staff_id);
        }

        if (start_date) {
            query += ' AND DATE(s.created_at) >= ?';
            params.push(start_date);
        }

        if (end_date) {
            query += ' AND DATE(s.created_at) <= ?';
            params.push(end_date);
        }

        query += ' ORDER BY s.created_at DESC';

        if (limit) {
            query += ' LIMIT ?';
            params.push(parseInt(limit));
        }

        const [sales] = await pool.query(query, params);

        res.json({ success: true, sales });
    } catch (error) {
        console.error('Get sales error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get sale details
exports.getSaleDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const shopId = req.user.shop_id;
        const role = req.user.role_name;

        // Safety Shield: prevent 500 errors if ID is not a number
        if (id === '[object Object]' || isNaN(id)) {
            return res.status(400).json({ success: false, message: 'Invalid sale ID format' });
        }

        // Build query with role-based access control
        let query = `
            SELECT s.*, u.name as staff_name, sh.name as shop_name
            FROM sales s
            JOIN users u ON s.staff_id = u.id
            JOIN shops sh ON s.shop_id = sh.id
            WHERE s.id = ?
        `;
        const params = [id];

        // Non-admin users can only view sales from their own shop
        if (role !== 'Admin') {
            query += ' AND s.shop_id = ?';
            params.push(shopId);
        }

        const [sales] = await pool.query(query, params);

        if (sales.length === 0) {
            return res.status(404).json({ success: false, message: 'Sale not found' });
        }

        const [items] = await pool.query(
            `SELECT si.*, p.name as product_name, p.category
             FROM sale_items si
             JOIN products p ON si.product_id = p.id
             WHERE si.sale_id = ?`,
            [id]
        );

        res.json({
            success: true,
            sale: { ...sales[0], items }
        });
    } catch (error) {
        console.error('Get sale details error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get sales analytics
exports.getSalesAnalytics = async (req, res) => {
    try {
        const shopId = req.user.shop_id;
        const role = req.user.role_name;
        const isStaff = role === 'Cashier' || role === 'Waiter';
        const staffId = req.user.id;

        const params = [shopId];
        if (isStaff) params.push(staffId);

        // Daily revenue
        const [dailyRevenue] = await pool.query(
            `SELECT DATE(created_at) as date, SUM(total_amount - refunded_amount) as revenue
             FROM sales
             WHERE shop_id = ? 
             AND status != 'returned'
             AND created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
             ${isStaff ? 'AND staff_id = ?' : ''}
             GROUP BY DATE(created_at)
             ORDER BY date DESC`,
            params
        );

        // Monthly revenue
        const [monthlyRevenue] = await pool.query(
            `SELECT SUM(total_amount - refunded_amount) as revenue
             FROM sales
             WHERE shop_id = ? 
             AND status != 'returned'
             AND MONTH(created_at) = MONTH(NOW()) 
             AND YEAR(created_at) = YEAR(NOW())
             ${isStaff ? 'AND staff_id = ?' : ''}`,
            params
        );

        // Top selling products
        const [topProducts] = await pool.query(
            `SELECT p.name, p.category, SUM(si.quantity) as total_sold, SUM(si.quantity * si.price_at_sale) as revenue
             FROM sale_items si
             JOIN products p ON si.product_id = p.id
             JOIN sales s ON si.sale_id = s.id
             WHERE s.shop_id = ? 
             ${isStaff ? 'AND s.staff_id = ?' : ''}
             GROUP BY si.product_id, p.name, p.category
             ORDER BY total_sold DESC
             LIMIT 10`,
            params
        );

        // Sales count
        const [salesCount] = await pool.query(
            `SELECT COUNT(*) as total FROM sales WHERE shop_id = ? AND status != 'returned' ${isStaff ? 'AND staff_id = ?' : ''}`,
            params
        );

        res.json({
            success: true,
            analytics: {
                dailyRevenue,
                monthlyRevenue: monthlyRevenue[0]?.revenue || 0,
                topProducts,
                totalSales: salesCount[0].total
            }
        });
    } catch (error) {
        console.error('Get sales analytics error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
