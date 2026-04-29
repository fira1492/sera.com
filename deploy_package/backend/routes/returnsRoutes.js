const express = require('express');
const router = express.Router();
const returnsController = require('../controllers/returnsController');
const { authenticate, checkSubscription } = require('../middleware/authMiddleware');

router.use(authenticate, checkSubscription);

router.post('/', returnsController.createReturn);
router.get('/', returnsController.getReturns);
router.get('/:id', returnsController.getReturnDetails);

module.exports = router;
