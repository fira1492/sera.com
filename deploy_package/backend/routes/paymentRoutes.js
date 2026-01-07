const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { authenticate } = require('../middleware/authMiddleware');

router.post('/initialize', authenticate, paymentController.initializePayment);
router.post('/verify', authenticate, paymentController.verifyPayment);

module.exports = router;
