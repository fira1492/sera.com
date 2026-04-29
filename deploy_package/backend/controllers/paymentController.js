const axios = require('axios');
const { pool } = require('../config/db');
const { logActivity } = require('../utils/logger');

const CHAPA_URL = 'https://api.chapa.co/v1/transaction/initialize';
const CHAPA_VERIFY_URL = 'https://api.chapa.co/v1/transaction/verify';

exports.initializePayment = async (req, res) => {
    try {
        const { amount, email, first_name, last_name, phone_number } = req.body;
        const userId = req.user.id;
        const shopId = req.user.shop_id;

        // Prevent duplicate payment initialization within a short window (5 minutes)
        const [existingPending] = await pool.query(
            'SELECT id FROM transactions WHERE shop_id = ? AND amount = ? AND status = "pending" AND created_at > DATE_SUB(NOW(), INTERVAL 5 MINUTE) LIMIT 1',
            [shopId, amount]
        );

        if (existingPending.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'A similar payment is already being processed. Please check your transaction history or wait a few minutes.'
            });
        }

        // Generate unique transaction reference
        const tx_ref = `tx-sera-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

        // Create pending transaction record
        await pool.query(
            'INSERT INTO transactions (user_id, shop_id, tx_ref, amount, status) VALUES (?, ?, ?, ?, ?)',
            [userId, shopId, tx_ref, amount, 'pending']
        );

        const config = {
            headers: {
                Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY?.trim()}`,
                'Content-Type': 'application/json',
            },
        };

        const protocol = req.headers['x-forwarded-proto'] || req.protocol;
        const host = req.get('host');

        // Use environment variables if set, otherwise detect automatically
        const clientUrl = process.env.CLIENT_URL || `${protocol}://${host.replace('api.', '')}`;
        const serverUrl = process.env.SERVER_URL || `${protocol}://${host}`;

        // DEBUG: Check URLs
        console.log('🔗 Payment URLs detected:', {
            clientUrl,
            serverUrl,
            callback: `${serverUrl}/api/payment/callback`,
            return: `${clientUrl}/payment/verify?tx_ref=${tx_ref}`
        });

        const data = {
            amount: amount,
            currency: 'ETB',
            email: email,
            first_name: first_name,
            last_name: last_name,
            phone_number: phone_number,
            tx_ref: tx_ref,
            callback_url: `${serverUrl}/api/payment/callback`, // Webhook must hit Backend
            return_url: `${clientUrl}/payment/verify?tx_ref=${tx_ref}`, // User redirect must hit Frontend
            customization: {
                title: 'Sera Premium',
                description: 'Monthly subscription for Sera Inventory',
            },
        };

        // DEBUG: Validate Key and Payload in Logs (Development Only)
        if (process.env.NODE_ENV === 'development') {
            const key = process.env.CHAPA_SECRET_KEY?.trim();
            console.log('🔍 Debug Chapa Init:', {
                keyConfigured: !!key,
                keyLength: key ? key.length : 0,
                payloadAmount: amount,
                payloadEmail: email
            });
        }

        const response = await axios.post(CHAPA_URL, data, config);

        res.json({
            success: true,
            checkout_url: response.data.data.checkout_url,
        });

    } catch (error) {
        const errorMsg = error.response?.data?.message || error.message;
        console.error('Chapa init error:', error.response?.data || error.message);

        // Return 400 for bad requests (invalid key, etc)
        if (error.response?.status === 400 || error.response?.status === 401 || error.response?.status === 404) {
            return res.status(400).json({ success: false, message: `Payment Provider Error: ${errorMsg}` });
        }
        res.status(500).json({ success: false, message: 'Payment initialization failed' });
    }
};

exports.verifyPayment = async (req, res) => {
    try {
        const { tx_ref } = req.body;

        // Check if transaction exists and is pending
        const [transactions] = await pool.query('SELECT * FROM transactions WHERE tx_ref = ?', [tx_ref]);
        if (transactions.length === 0) {
            return res.status(404).json({ success: false, message: 'Transaction not found' });
        }

        const transaction = transactions[0];
        if (transaction.status === 'success') {
            return res.json({ success: true, message: 'Payment already verified' });
        }

        // Verify with Chapa
        const config = {
            headers: {
                Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}`,
            },
        };

        const response = await axios.get(`${CHAPA_VERIFY_URL}/${tx_ref}`, config);

        if (response.data.status === 'success') {
            // Update transaction status
            await pool.query("UPDATE transactions SET status = 'success' WHERE id = ?", [transaction.id]);

            // Determine Plan & Duration
            let plan = 'pro';
            let addedDays = 30;

            // 1000 = Pro Monthly
            // 2500 = Enterprise Monthly
            // 15000 = Enterprise Yearly
            if (transaction.amount >= 15000) {
                plan = 'enterprise';
                addedDays = 365;
            } else if (transaction.amount >= 2500) {
                plan = 'enterprise';
                addedDays = 30;
            } else {
                plan = 'pro';
                addedDays = 30;
            }

            // Get current expiry
            const [shops] = await pool.query('SELECT subscription_expiry FROM shops WHERE id = ?', [transaction.shop_id]);
            let currentExpiry = new Date(shops[0].subscription_expiry);

            if (currentExpiry < new Date()) {
                currentExpiry = new Date(); // If expired, start from today
            }

            currentExpiry.setDate(currentExpiry.getDate() + addedDays);
            const newExpiry = currentExpiry.toISOString().split('T')[0];

            await pool.query(
                "UPDATE shops SET subscription_status = 'paid', subscription_plan = ?, subscription_expiry = ?, last_payment_date = NOW() WHERE id = ?",
                [plan, newExpiry, transaction.shop_id]
            );

            // Add Commission if referred by an agent
            const [referrals] = await pool.query(
                'SELECT referred_by FROM users WHERE id = ?',
                [transaction.user_id]
            );

            if (referrals.length > 0 && referrals[0].referred_by) {
                const agentId = referrals[0].referred_by;

                // CHECK: Only pay commission for the VERY FIRST successful payment made by this USER (Owner)
                // If the owner adds a second shop and pays, the agent does NOT get another commission.
                const [existingCommission] = await pool.query(
                    `SELECT c.id FROM commissions c 
                     JOIN shops s ON c.referred_shop_id = s.id 
                     WHERE s.owner_id = ? LIMIT 1`,
                    [transaction.user_id]
                );

                if (existingCommission.length === 0) {
                    // Commission: 10% of the payment amount
                    const commissionAmount = Math.floor(transaction.amount * 0.1);

                    await pool.query(
                        'INSERT INTO commissions (agent_id, referred_shop_id, amount, status) VALUES (?, ?, ?, ?)',
                        [agentId, transaction.shop_id, commissionAmount, 'pending']
                    );
                } else {
                    console.log(`ℹ️ Commission skipped for owner ${transaction.user_id}: Agent already rewarded for a previous shop/payment.`);
                }
            }

            await logActivity(transaction.user_id, 'PAYMENT_SUCCESS', `Payment verified: ${tx_ref}`, req.ip);

            return res.json({ success: true, message: 'Payment verified successfully' });
        } else {
            await pool.query("UPDATE transactions SET status = 'failed' WHERE id = ?", [transaction.id]);
            return res.status(400).json({ success: false, message: 'Payment verification failed' });
        }

    } catch (error) {
        console.error('Chapa verify error:', error.response?.data || error.message);
        res.status(500).json({ success: false, message: 'Payment verification failed' });
    }
};
