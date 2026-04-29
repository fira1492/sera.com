const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const analyticsController = require('../controllers/analyticsController');

// Public route - track visitor (no auth required)
router.post('/track', analyticsController.trackVisitor);

// Authenticated user activity tracking (requires login)
router.post('/user-activity', authenticate, analyticsController.trackUserActivity);

// Admin only routes
router.get('/stats', authenticate, authorize('Admin'), analyticsController.getAnalytics);
router.get('/live', authenticate, authorize('Admin'), analyticsController.getLiveVisitors);

module.exports = router;
