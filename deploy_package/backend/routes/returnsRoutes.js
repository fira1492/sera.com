const express = require('express');
const router = express.Router();
const returnsController = require('../controllers/returnsController');
const { authenticate } = require('../middleware/authMiddleware');

router.post('/', authenticate, returnsController.createReturn);
router.get('/', authenticate, returnsController.getReturns);
router.get('/:id', authenticate, returnsController.getReturnDetails);

module.exports = router;
