const { pool } = require('../config/db');
const { logActivity } = require('../utils/logger');
const { isBotReady, sendCustomNotification } = require('../utils/telegramBot');

// Create a return
exports.createReturn = async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const { sale_id, product_id, quantity, refund_amount, reason, condition } = req.body;
        const shopId = req.user.shop_id;
        const userId = req.user.id;

        if (!product_id || !quantity) {
            return res.status(400).json({ success: false, message: 'Product ID and quantity are required' });
        }

        // 1. Verify product exists in shop
        const [products] = await connection.query(
            'SELECT name FROM products WHERE id = ? AND shop_id = ?',
            [product_id, shopId]
        );

        if (products.length === 0) {
            await connection.rollback();
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        const productName = products[0].name;

        // 2. Insert return record
        const [returnResult] = await connection.query(
            `INSERT INTO returns (shop_id, sale_id, product_id, quantity, refund_amount, reason, "condition", processed_by) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [shopId, sale_id || null, product_id, quantity, refund_amount || 0, reason || 'No reason provided', condition || 'restockable', userId]
        );

        const returnId = returnResult.insertId || returnResult[0]?.id;

        // 3. Update Original Sale (Financial Adjustment)
        if (sale_id) {
            // Subtract refund amount from total revenue
            await connection.query(
                'UPDATE sales SET total_amount = total_amount - ? WHERE id = ? AND shop_id = ?',
                [refund_amount || 0, sale_id, shopId]
            );

            // Reduce items sold count in the sale items table (for profit/volume analytics)
            await connection.query(
                'UPDATE sale_items SET quantity = quantity - ? WHERE sale_id = ? AND product_id = ?',
                [quantity, sale_id, product_id]
            );
        }

        // 4. Update Inventory if restockable
        if (condition === 'restockable') {
            await connection.query(
                'UPDATE inventory SET quantity = quantity + ? WHERE product_id = ?',
                [quantity, product_id]
            );
        }

        await connection.commit();

        // 4. Activity Log
        await logActivity(userId, 'PROCESS_RETURN', `Processed return for ${quantity}x ${productName} (Return ID: ${returnId})`, req.ip);

        // 5. Telegram Notification
        try {
            const [owners] = await pool.query(
                "SELECT telegram_chat_id FROM users WHERE shop_id = ? AND role_id = (SELECT id FROM roles WHERE name = 'Shop Owner') AND telegram_notifications = 1 AND telegram_chat_id IS NOT NULL",
                [shopId]
            );

            if (owners.length > 0 && isBotReady()) {
                const chatId = owners[0].telegram_chat_id;
                const message =
                    `🔄 *NEW PRODUCT RETURN*\n\n` +
                    `📦 Product: *${productName}*\n` +
                    `🔢 Quantity: \`${quantity}\`\n` +
                    `💰 Refund: \`${refund_amount || 0} ETB\`\n` +
                    `🛠 Condition: \`${condition === 'restockable' ? '✅ Restocked' : '❌ Damaged'}\`\n` +
                    `📝 Reason: _${reason || 'N/A'}_\n\n` +
                    `Processed by: ${req.user.name}`;

                sendCustomNotification(chatId, message);
            }
        } catch (tgErr) {
            console.error('Return notification failed:', tgErr.message);
        }

        res.json({
            success: true,
            message: 'Return processed successfully',
            returnId
        });

    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error processing return:', error);
        res.status(500).json({ success: false, message: 'Failed to process return' });
    } finally {
        if (connection) connection.release();
    }
};

// Get returns for a shop
exports.getReturns = async (req, res) => {
    try {
        const shopId = req.user.shop_id;
        const [returns] = await pool.query(
            `SELECT r.*, p.name as product_name, u.name as processed_by_name
             FROM returns r
             LEFT JOIN products p ON r.product_id = p.id
             LEFT JOIN users u ON r.processed_by = u.id
             WHERE r.shop_id = ?
             ORDER BY r.created_at DESC`,
            [shopId]
        );

        res.json({ success: true, returns });
    } catch (error) {
        console.error('Error fetching returns:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get return details
exports.getReturnDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const shopId = req.user.shop_id;

        const [returns] = await pool.query(
            `SELECT r.*, p.name as product_name, p.category, u.name as processed_by_name
             FROM returns r
             LEFT JOIN products p ON r.product_id = p.id
             LEFT JOIN users u ON r.processed_by = u.id
             WHERE r.id = ? AND r.shop_id = ?`,
            [id, shopId]
        );

        if (returns.length === 0) {
            return res.status(404).json({ success: false, message: 'Return not found' });
        }

        res.json({ success: true, return: returns[0] });
    } catch (error) {
        console.error('Error fetching return details:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
