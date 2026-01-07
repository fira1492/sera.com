const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');

// Validation middleware
const registerValidation = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('role').optional().isIn(['Shop Owner', 'Agent']).withMessage('Invalid role'),
    body('phone').optional().trim(),
    body('bank_account').optional().trim(),
    body('referral_code').optional().trim(),
    body('business_type').optional().trim()
];

const loginValidation = [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
];

const validate = require('../middleware/validate');

const { pool } = require('../config/db');

// Routes
// Using 'validate' middleware ensures only whitelisted fields (name, email, password) are passed to controller
router.post('/register', validate(registerValidation), authController.register);
router.post('/login', validate(loginValidation), authController.login);
router.post('/verify-otp', authController.verifyOTP);
router.post('/resend-otp', authController.resendOTP);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);
router.get('/profile', authenticate, authController.getProfile);

// Temporary Setup Route (REMOVE AFTER USE or Protect)
router.get('/make-admin', async (req, res) => {
    try {
        const { email, secret } = req.query;

        // Simple protection
        if (secret !== 'sera_master_key_2024') {
            return res.status(403).json({ success: false, message: 'Forbidden: Invalid Secret Key' });
        }

        if (!email) {
            return res.status(400).json({ success: false, message: 'Email required' });
        }

        // Get Admin Role ID
        const [roles] = await pool.query("SELECT id FROM roles WHERE name = 'Admin'");
        if (roles.length === 0) {
            return res.status(500).json({ success: false, message: 'Admin role not found in DB' });
        }
        const adminRoleId = roles[0].id;

        // Update User
        const [result] = await pool.query('UPDATE users SET role_id = ? WHERE email = ?', [adminRoleId, email]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.json({ success: true, message: `User ${email} is now an Admin! Please logout and login again.` });

    } catch (error) {
        console.error('Make Admin Error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

router.get('/settings', async (req, res) => {
    try {
        const [settings] = await pool.query("SELECT setting_key, setting_value FROM settings WHERE setting_key = 'agent_system_enabled'");
        const settingsMap = {};
        settings.forEach(s => settingsMap[s.setting_key] = s.setting_value);
        res.json({ success: true, settings: settingsMap });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
