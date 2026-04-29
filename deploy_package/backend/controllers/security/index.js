// Security Controller Index - Unified Export
// Combines all security controllers into a single import point

const scanController = require('../securityScanController');
const dashboardController = require('../securityDashboardController');

// Export all security functions
module.exports = {
    // Scanner functions
    runSecurityScan: scanController.runSecurityScan,
    getSecurityScore: scanController.getSecurityScore,
    
    // Dashboard functions
    getSecurityDashboard: dashboardController.getSecurityDashboard,
    getLiveAttackers: dashboardController.getLiveAttackers,
    getAttackTimeline: dashboardController.getAttackTimeline,
    getSecurityEvents: dashboardController.getSecurityEvents,
    getAttackStats: dashboardController.getAttackStats
};
