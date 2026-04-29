const express = require('express');
const router = express.Router();
const salesController = require('../controllers/salesController');
const { authenticate, authorize, checkSubscription } = require('../middleware/authMiddleware');

// All routes require authentication and subscription
router.use(authenticate, checkSubscription);

// Sales operations
router.post('/', authorize('Shop Owner', 'Cashier', 'Waiter'), salesController.createSale);
router.get('/', salesController.getSales);
router.get('/analytics', salesController.getSalesAnalytics);
router.get('/:id', salesController.getSaleDetails);

module.exports = router;
