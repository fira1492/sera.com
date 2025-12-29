const express = require('express');
const router = express.Router();
const returnsController = require('../controllers/returnsController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, returnsController.createReturn);
router.get('/', protect, returnsController.getReturns);
router.get('/:id', protect, returnsController.getReturnDetails);

module.exports = router;
