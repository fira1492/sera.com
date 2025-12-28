const express = require('express');
const router = express.Router();
const shopController = require('../controllers/shopController');
const { authenticate, authorize, checkSubscription } = require('../middleware/authMiddleware');

// All routes require authentication and subscription
router.use(authenticate, checkSubscription);

// Shop details
router.get('/details', shopController.getShopDetails);

// Staff management (Shop Owner & Admin)
router.get('/staff', authorize('Shop Owner', 'Admin'), shopController.getShopStaff);
router.post('/staff', authorize('Shop Owner', 'Admin'), shopController.addStaff);
router.put('/staff/:staffId/status', authorize('Shop Owner', 'Admin'), shopController.toggleStaffStatus);

// Subscription
router.put('/subscription', authorize('Shop Owner', 'Admin'), shopController.updateSubscription);

// Inventory Forecast
const inventoryForecast = require('../controllers/inventoryForecast');
router.get('/inventory-forecast', inventoryForecast.getInventoryForecast);

// Customer Loyalty & Receipt Customization
const customerLoyalty = require('../controllers/customerLoyalty');
router.post('/customers', customerLoyalty.upsertCustomer);
router.get('/customers/:phone', customerLoyalty.getCustomerByPhone);
router.get('/receipt-settings', customerLoyalty.getReceiptSettings);
router.put('/receipt-settings', authorize('Shop Owner', 'Admin'), customerLoyalty.updateReceiptSettings);

module.exports = router;
