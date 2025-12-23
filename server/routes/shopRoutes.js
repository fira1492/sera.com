const express = require('express');
const router = express.Router();
const shopController = require('../controllers/shopController');
const { authenticate, authorize, checkSubscription } = require('../middleware/authMiddleware');

// All routes require authentication and subscription
router.use(authenticate, checkSubscription);

// Shop details
router.get('/details', shopController.getShopDetails);

// Staff management (Shop Owner only)
router.get('/staff', authorize('Shop Owner'), shopController.getShopStaff);
router.post('/staff', authorize('Shop Owner'), shopController.addStaff);
router.put('/staff/:staffId/status', authorize('Shop Owner'), shopController.toggleStaffStatus);

// Subscription
router.put('/subscription', authorize('Shop Owner'), shopController.updateSubscription);

module.exports = router;
