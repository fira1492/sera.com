const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticate, authorize, checkSubscription } = require('../middleware/authMiddleware');

// All routes require authentication and subscription
router.use(authenticate, checkSubscription);

// Product management
router.get('/', productController.getProducts);
router.post('/', authorize('Shop Owner', 'Inventory Manager', 'Cashier', 'Admin'), productController.addProduct);
router.put('/:id', authorize('Shop Owner', 'Inventory Manager', 'Cashier', 'Admin'), productController.updateProduct);
router.delete('/:id', authorize('Shop Owner', 'Inventory Manager', 'Admin'), productController.deleteProduct);

// Alerts
router.get('/low-stock', productController.getLowStock);
router.get('/expiring', productController.getExpiringItems);

// Categories
router.get('/categories', productController.getCategories);

module.exports = router;
