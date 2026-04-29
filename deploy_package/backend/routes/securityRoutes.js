const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/authMiddleware');
const securityController = require('../controllers/security/index');

// All routes require Admin authentication
router.use(authenticate);
router.use(authorize('Admin'));

// Run full security scan
router.get('/scan', securityController.runSecurityScan);

// Get security score
router.get('/score', securityController.getSecurityScore);

// Get security dashboard data
router.get('/dashboard', securityController.getSecurityDashboard);

// Get live attackers
router.get('/live-attackers', securityController.getLiveAttackers);

// Get attack timeline
router.get('/attack-timeline', securityController.getAttackTimeline);

module.exports = router;
