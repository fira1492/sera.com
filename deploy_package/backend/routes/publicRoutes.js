const express = require('express');
const router = express.Router();
const publicController = require('../controllers/publicController');

// Public routes (no authentication required)
router.get('/search', publicController.searchProducts);
router.get('/shops', publicController.getPublicShops);
router.get('/shops/:shopId', publicController.getShopDetails);
router.get('/cities', publicController.getCities);
router.get('/categories', publicController.getCategories);

// Product likes (public - no auth required)
router.post('/products/:productId/like', publicController.likeProduct);
router.get('/products/like-status', publicController.getLikeStatus);

// Get products by shop (public - no auth required)
router.get('/shops/:shopId/products', publicController.getShopProducts);

module.exports = router;
