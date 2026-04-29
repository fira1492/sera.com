const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { logActivity } = require('../utils/logger');
const { validationResult } = require('express-validator');
const { sendOTP } = require('../utils/emailService');

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

// Register new user
exports.register = async (req, res) => {
    try {
        // Validation handled by middleware
        const { name, email, password, role, phone, bank_account, referral_code, business_type } = req.body;

        if (!phone) {
            return res.status(400).json({ success: false, message: 'Phone number is required for all accounts' });
        }

        // Validate password strength
        if (password.length < 8) {
            return res.status(400).json({ 
                success: false, 
                message: 'Password must be at least 8 characters long' 
            });
        }

        const hasUpperCase = /[A-Z]/.test(password);
        const hasLowerCase = /[a-z]/.test(password);
        const hasNumber = /[0-9]/.test(password);

        if (!hasUpperCase || !hasLowerCase || !hasNumber) {
            return res.status(400).json({ 
                success: false, 
                message: 'Password must contain uppercase, lowercase, and numbers' 
            });
        }

        // Check availability
        const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Get role ID
        const [roles] = await pool.query('SELECT id FROM roles WHERE name = ?', [role || 'Shop Owner']);
        const roleId = roles[0]?.id || 2;
        const roleName = roles[0]?.name || 'Shop Owner';

        // Check if Agent system is enabled
        if (roleName === 'Agent') {
            const [settings] = await pool.query('SELECT setting_value FROM settings WHERE setting_key = "agent_system_enabled"');
            if (settings.length > 0 && settings[0].setting_value === 'false') {
                return res.status(403).json({ success: false, message: 'Agent registration is currently disabled' });
            }
        }

        // Check for referral
        let referredById = null;
        if (referral_code) {
            const [agents] = await pool.query('SELECT id FROM users WHERE referral_code = ?', [referral_code.trim()]);
            if (agents.length > 0) {
                referredById = agents[0].id;
            }
        }

        // Generate referral code if user is an agent
        let userReferralCode = null;
        if (roleName === 'Agent') {
            userReferralCode = Math.random().toString(36).substring(2, 8).toUpperCase();
        }

        // Generate OTP
        const otp = generateOTP();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

        // Create user with pending status
        const [result] = await pool.query(
            'INSERT INTO users (name, email, password, role_id, status, phone, bank_account, referral_code, referred_by, otp_code, otp_expiry) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [name, email, hashedPassword, roleId, 'pending', phone || null, bank_account || null, userReferralCode, referredById, otp, otpExpiry]
        );

        const userId = result.insertId;

        // If Shop Owner, create a shop with 14-day free trial
        if (roleName === 'Shop Owner') {
            const validTypes = ['shop', 'cafe', 'hotel', 'resort', 'wholesaler'];
            const bType = validTypes.includes(business_type) ? business_type : 'shop';

            // Generate dynamic shop name based on business type
            const suffixMap = {
                'shop': 'Shop',
                'cafe': 'Cafe',
                'hotel': 'Hotel',
                'resort': 'Resort',
                'wholesaler': 'Wholesale'
            };
            const suffix = suffixMap[bType] || 'Shop';
            const shopName = `${name}'s ${suffix}`;

            const trialExpiryDate = new Date();
            trialExpiryDate.setDate(trialExpiryDate.getDate() + 14);
            const formattedExpiryDate = trialExpiryDate.toISOString().split('T')[0];

            // Create shop with phone number from registration
            await pool.query(
                'INSERT INTO shops (name, owner_id, subscription_status, subscription_expiry, business_type, phone) VALUES (?, ?, ?, ?, ?, ?)',
                [shopName, userId, 'trial', formattedExpiryDate, bType, phone || null]
            );

            const [shops] = await pool.query('SELECT id FROM shops WHERE owner_id = ?', [userId]);
            const shopId = shops[0].id;
            await pool.query('UPDATE users SET shop_id = ? WHERE id = ?', [shopId, userId]);
        }

        // Send OTP in Background
        sendOTP(email, otp).catch(e => console.error('Background Registration OTP Error:', e));

        await logActivity(userId, 'REGISTER_INIT', `User started registration: ${email} as ${roleName}`, req.ip);

        res.status(201).json({
            success: true,
            message: 'Registration successful. Please check your email for the verification code.',
            email: email
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Login user
exports.login = async (req, res) => {
    const { email, password } = req.body;
    console.log(`🔑 Login attempt for: ${email}`);

    try {
        // Step 1: Fetch User
        console.log('Step 1: Fetching user from DB...');
        let users;
        try {
            [users] = await pool.query(
                `SELECT u.*, r.name as role_name, s.subscription_status, s.subscription_expiry, s.subscription_plan 
                 FROM users u 
                 JOIN roles r ON u.role_id = r.id 
                 LEFT JOIN shops s ON u.shop_id = s.id
                 WHERE u.email = ?`,
                [email]
            );
        } catch (dbErr) {
            console.error('❌ DB Query Error during login:', dbErr.message);
            return res.status(500).json({ success: false, message: 'Database query failed', error: dbErr.message });
        }

        if (!users || users.length === 0) {
            console.log(`❌ Login failed: User ${email} not found`);
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const user = users[0];
        console.log(`✅ User found (ID: ${user.id}, Role: ${user.role_name})`);

        // Step 2: Check Status
        if (user.status !== 'active' && user.status !== 'pending') {
            console.log(`❌ Login failed: Account status is ${user.status}`);
            return res.status(403).json({ success: false, message: `Account is ${user.status}` });
        }

        if (user.status === 'banned') {
            return res.status(403).json({ success: false, message: 'Your account has been blocked. Please contact support.' });
        }

        // Step 3: Check Password
        console.log('Step 3: Comparing passwords...');
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            console.log('❌ Login failed: Incorrect password');
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        console.log('✅ Password verified');

        // Step 4: Handle Subscription (for Shop Owners)
        if (user.role_name === 'Shop Owner' && user.subscription_expiry) {
            const expiry = new Date(user.subscription_expiry);
            if (expiry < new Date() && user.subscription_status !== 'expired') {
                console.log('⚠️ Subscription expired - updating DB...');
                await pool.query("UPDATE shops SET subscription_status = 'expired' WHERE id = ?", [user.shop_id]);
                user.subscription_status = 'expired';
            }
        }

        // Step 5: OTP Generation
        console.log('Step 5: Generating OTP...');
        const otp = generateOTP();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

        try {
            await pool.query('UPDATE users SET otp_code = ?, otp_expiry = ? WHERE id = ?', [otp, otpExpiry, user.id]);
        } catch (otpDbErr) {
            console.error('❌ Failed to save OTP to DB:', otpDbErr.message);
            return res.status(500).json({ success: false, message: 'Failed to generate verification code' });
        }

        // Step 6: Trigger background email
        console.log('Step 6: Triggering background OTP email...');
        sendOTP(email, otp).then(sent => {
            if (sent) console.log(`📧 OTP email sent to ${email}`);
            else console.error(`📧 Failed to send background OTP to ${email}`);
        }).catch(err => {
            console.error(`📧 Background Mailer Error:`, err.message);
        });

        console.log('🏁 Login request successful, returning response to client.');
        res.json({
            success: true,
            message: 'Verification code sent to your email',
            requireOtp: true,
            email: email
        });
    } catch (error) {
        console.error('💥 UNEXPECTED LOGIN FATAL ERROR:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error during login',
            debug: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
};

// Verify OTP
exports.verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const [users] = await pool.query(
            `SELECT u.*, r.name as role_name, s.subscription_status, s.subscription_expiry, s.subscription_plan 
             FROM users u 
             JOIN roles r ON u.role_id = r.id 
             LEFT JOIN shops s ON u.shop_id = s.id
             WHERE u.email = ?`,
            [email]
        );

        if (users.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const user = users[0];

        // Validate OTP (Robust comparison)
        if (user.otp_code?.toString() !== otp?.toString()) {
            return res.status(400).json({ success: false, message: 'Invalid OTP' });
        }

        if (new Date() > new Date(user.otp_expiry)) {
            return res.status(400).json({ success: false, message: 'OTP expired' });
        }

        // Clear OTP and activate user
        await pool.query(
            "UPDATE users SET otp_code = NULL, otp_expiry = NULL, status = 'active' WHERE id = ?",
            [user.id]
        );

        // Generate token
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            console.error('CRITICAL: JWT_SECRET is not configured');
            return res.status(500).json({ success: false, message: 'Server configuration error' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role_name, shop_id: user.shop_id },
            jwtSecret,
            { expiresIn: process.env.JWT_EXPIRE || '7d' }
        );

        await logActivity(user.id, 'LOGIN_SUCCESS', `User logged in with OTP`, req.ip);

        // Check for expiry again just in case
        let status = user.subscription_status;
        if (user.role_name === 'Shop Owner' && user.subscription_expiry) {
            if (new Date(user.subscription_expiry) < new Date()) {
                status = 'expired';
            }
        }

        // Self-Healing Plan: If status is paid/trial but plan is missing, detect it
        let plan = user.subscription_plan;
        if (user.role_name === 'Shop Owner' && !plan && (status === 'paid' || status === 'trial')) {
            const expiry = new Date(user.subscription_expiry);
            const now = new Date();
            const daysRemaining = Math.max(0, Math.ceil((expiry - now) / (1000 * 60 * 60 * 24)));

            plan = daysRemaining > 60 ? 'enterprise' : 'pro';

            console.log(`🔧 Self-healing plan for Shop ${user.shop_id}: Detected ${plan} based on ${daysRemaining} days remaining`);
            await pool.query('UPDATE shops SET subscription_plan = ? WHERE id = ?', [plan, user.shop_id]);
        }

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role_name,
                shop_id: user.shop_id,
                phone: user.phone,
                bank_account: user.bank_account,
                referral_code: user.referral_code,
                subscription_status: status, // Send updated status
                subscription_plan: plan // Use healed plan
            }
        });
    } catch (error) {
        console.error('Verify OTP error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get current user profile
exports.getProfile = async (req, res) => {
    try {
        const [users] = await pool.query(
            `SELECT u.id, u.name, u.email, u.role_id, u.shop_id, u.status, u.created_at,
             u.phone, u.bank_account, u.referral_code,
             r.name as role_name, r.name as role, s.name as shop_name, s.subscription_status, s.subscription_expiry, s.subscription_plan
             FROM users u 
             JOIN roles r ON u.role_id = r.id 
             LEFT JOIN shops s ON u.shop_id = s.id 
             WHERE u.id = ?`,
            [req.user.id]
        );

        const user = users[0];

        // Self-Healing Plan: If status is paid/trial but plan is missing, detect it
        if (user.role_name === 'Shop Owner' && !user.subscription_plan && (user.subscription_status === 'paid' || user.subscription_status === 'trial')) {
            const expiry = new Date(user.subscription_expiry);
            const now = new Date();
            const daysRemaining = Math.max(0, Math.ceil((expiry - now) / (1000 * 60 * 60 * 24)));

            const detectedPlan = daysRemaining > 60 ? 'enterprise' : 'pro';
            console.log(`🔧 getProfile healed plan for Shop ${user.shop_id}: Detected ${detectedPlan}`);
            await pool.query('UPDATE shops SET subscription_plan = ? WHERE id = ?', [detectedPlan, user.shop_id]);
            user.subscription_plan = detectedPlan;
        }

        // Self-Healing: Generate referral code if missing for Agents
        if (user.role_name === 'Agent' && !user.referral_code) {
            console.log(`🔧 Generating missing referral code for Agent ID: ${user.id}`);
            const newCode = Math.random().toString(36).substring(2, 8).toUpperCase();
            await pool.query('UPDATE users SET referral_code = ? WHERE id = ?', [newCode, user.id]);
            user.referral_code = newCode;
        }

        res.json({ success: true, user: user });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Resend OTP
exports.resendOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ success: false, message: 'Email is required' });
        }

        const [users] = await pool.query('SELECT id, email FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        const user = users[0];

        // Generate OTP
        const otp = generateOTP();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

        // Save OTP
        await pool.query('UPDATE users SET otp_code = ?, otp_expiry = ? WHERE id = ?', [otp, otpExpiry, user.id]);

        // Send OTP
        const sent = await sendOTP(email, otp);
        if (!sent) {
            return res.status(500).json({ success: false, message: 'Failed to send OTP email' });
        }

        await logActivity(user.id, 'OTP_RESEND', `OTP resent to ${email}`, req.ip);

        res.json({ success: true, message: 'New OTP sent to your email' });
    } catch (error) {
        console.error('Resend OTP error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Forgot Password - Request Reset OTP
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

        const [users] = await pool.query('SELECT id, email, status FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(404).json({ success: false, message: 'No account found with this email' });
        }

        const user = users[0];
        if (user.status === 'banned') {
            return res.status(403).json({ success: false, message: 'Account is blocked' });
        }

        const otp = generateOTP();
        const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

        await pool.query('UPDATE users SET otp_code = ?, otp_expiry = ? WHERE id = ?', [otp, otpExpiry, user.id]);

        await sendOTP(email, otp);
        await logActivity(user.id, 'FORGOT_PASSWORD_REQUEST', `Password reset OTP sent to ${email}`, req.ip);

        res.json({ success: true, message: 'Password reset code sent to your email' });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Reset Password - Verify OTP and Save New Password
exports.resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        if (!email || !otp || !newPassword) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        // Validate new password strength
        if (newPassword.length < 8) {
            return res.status(400).json({ 
                success: false, 
                message: 'Password must be at least 8 characters long' 
            });
        }

        const hasUpperCase = /[A-Z]/.test(newPassword);
        const hasLowerCase = /[a-z]/.test(newPassword);
        const hasNumber = /[0-9]/.test(newPassword);

        if (!hasUpperCase || !hasLowerCase || !hasNumber) {
            return res.status(400).json({ 
                success: false, 
                message: 'Password must contain uppercase, lowercase, and numbers' 
            });
        }

        const [users] = await pool.query('SELECT id, otp_code, otp_expiry FROM users WHERE email = ?', [email]);
        if (users.length === 0) return res.status(404).json({ success: false, message: 'User not found' });

        const user = users[0];

        if (user.otp_code !== otp || new Date() > new Date(user.otp_expiry)) {
            return res.status(400).json({ success: false, message: 'Invalid or expired code' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await pool.query('UPDATE users SET password = ?, otp_code = NULL, otp_expiry = NULL WHERE id = ?', [hashedPassword, user.id]);

        await logActivity(user.id, 'PASSWORD_RESET_SUCCESS', `Password successfully changed via OTP`, req.ip);

        res.json({ success: true, message: 'Password reset successful. You can now login.' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
