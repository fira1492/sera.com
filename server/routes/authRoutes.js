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
    body('referral_code').optional().trim()
];

const loginValidation = [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
];

const validate = require('../middleware/validate');

// Routes
// Using 'validate' middleware ensures only whitelisted fields (name, email, password) are passed to controller
router.post('/register', validate(registerValidation), authController.register);
router.post('/login', validate(loginValidation), authController.login);
router.post('/verify-otp', authController.verifyOTP);
router.post('/resend-otp', authController.resendOTP);
router.get('/profile', authenticate, authController.getProfile);
router.get('/settings', async (req, res) => {
    try {
        const [settings] = await pool.query('SELECT setting_key, setting_value FROM settings WHERE setting_key = "agent_system_enabled"');
        const settingsMap = {};
        settings.forEach(s => settingsMap[s.setting_key] = s.setting_value);
        res.json({ success: true, settings: settingsMap });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;
