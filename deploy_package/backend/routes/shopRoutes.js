const express = require('express');
const router = express.Router();
const shopController = require('../controllers/shopController');
const { authenticate, authorize, checkSubscription } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Basic authentication for all shop routes
router.use(authenticate);

// Shop management - Multi-shop support (Allowed even if current shop is expired)
router.get('/my-shops', shopController.getUserShops);
router.post('/create', authorize('Shop Owner', 'Admin'), shopController.createShop);
router.post('/switch', shopController.switchActiveShop);

// Subscription status required for these routes
router.use(checkSubscription);

// Shop details
router.get('/details', shopController.getShopDetails);

// Shop location and contact info (for public search)
router.put('/update-location', authorize('Shop Owner', 'Admin'), shopController.updateShopLocation);

// Staff management (Shop Owner & Admin)
router.get('/staff', authorize('Shop Owner', 'Admin'), shopController.getShopStaff);
router.post('/staff', authorize('Shop Owner', 'Admin'), shopController.addStaff);
router.put('/staff/:staffId/status', authorize('Shop Owner', 'Admin'), shopController.toggleStaffStatus);
router.delete('/staff/:staffId', authorize('Shop Owner', 'Admin'), shopController.deleteStaff);

// Subscription management (Admin ONLY - Shop Owners use Payment system)
router.put('/subscription', authorize('Admin'), shopController.updateSubscription);

// Inventory Forecast
const inventoryForecast = require('../controllers/inventoryForecast');
router.get('/inventory-forecast', inventoryForecast.getInventoryForecast);

// Customer Loyalty & Receipt Customization
const customerLoyalty = require('../controllers/customerLoyalty');
router.post('/customers', customerLoyalty.upsertCustomer);
router.get('/customers/:phone', customerLoyalty.getCustomerByPhone);
router.get('/receipt-settings', customerLoyalty.getReceiptSettings);
router.put('/receipt-settings', authorize('Shop Owner', 'Admin'), customerLoyalty.updateReceiptSettings);

// File Upload
router.post('/upload', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }
    const fileUrl = `${req.protocol}://${req.get('host')}/api/uploads/${req.file.filename}`;
    res.json({ success: true, url: fileUrl });
});

module.exports = router;
