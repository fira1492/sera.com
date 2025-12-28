const express = require('express');
const router = express.Router();
const telegramController = require('../controllers/telegramController');
const { authenticate } = require('../middleware/authMiddleware');

// All routes require authentication
router.use(authenticate);

// Link/unlink Telegram account
router.post('/link', telegramController.linkTelegramAccount);
router.post('/unlink', telegramController.unlinkTelegramAccount);

// Toggle notifications
router.post('/toggle-notifications', telegramController.toggleNotifications);

// Get Telegram status
router.get('/status', telegramController.getTelegramStatus);

// Send test notification
router.post('/test', telegramController.sendTestNotification);
router.post('/test-report', telegramController.sendTestReport);

// Admin only: Broadcast message
router.post('/broadcast', telegramController.broadcastToUsers);

module.exports = router;
