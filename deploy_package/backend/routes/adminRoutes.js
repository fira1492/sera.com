const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const analyticsController = require('../controllers/analyticsController');
const { authenticate, authorize } = require('../middleware/authMiddleware');

// All routes require Admin role
router.use(authenticate, authorize('Admin'));

// Dashboard and analytics
router.get('/dashboard-data', adminController.getCombinedDashboardData);
router.get('/stats', adminController.getDashboardStats);
router.get('/revenue-analytics', adminController.getRevenueAnalytics);
router.get('/logs', adminController.getActivityLogs);
router.get('/shops-by-status/:status', adminController.getShopsByStatus);

// Visitor Analytics (Admin only)
router.get('/analytics/stats', analyticsController.getAnalytics);
router.get('/analytics/live', analyticsController.getLiveVisitors);
router.get('/analytics/user-activity', analyticsController.getUserActivity);

// Payment toggle
router.get('/payment-setting', adminController.getPaymentSetting);
router.put('/toggle-payment', adminController.togglePayment);

// User management
router.get('/users', adminController.getAllUsers);
router.put('/users/:userId/status', adminController.toggleUserStatus);
router.delete('/users/:userId', adminController.deleteUser);
router.get('/users/:userId/shops', adminController.getUserShops);

// Agent & Commission management
router.put('/toggle-agent-system', adminController.toggleAgentSystem);
router.put('/commissions/:commissionId/status', adminController.updateCommissionStatus);
router.post('/agents/:agentId/report', adminController.sendAgentReport);

// Broadcasts
router.post('/broadcasts', adminController.sendBroadcast);
router.get('/broadcasts', adminController.getBroadcasts);

// Enterprise Admin Controls
const enterpriseControls = require('../controllers/adminEnterpriseControls');
router.post('/grant-access', enterpriseControls.grantFreeAccess);
router.get('/churn-warnings', enterpriseControls.getChurnWarnings);

module.exports = router;
