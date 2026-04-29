// Security Dashboard Controller - Real-time Attack Monitoring
// Handles live attacker tracking, attack timeline, and security events

const { getSecurityEvents, getBlockedIPs, getAttackStats } = require('../middleware/securityMonitor');

// Get comprehensive security dashboard data
exports.getSecurityDashboard = async (req, res) => {
    try {
        const [events, blockedIPs, stats] = await Promise.all([
            getSecurityEvents(50),
            Promise.resolve(getBlockedIPs()),
            Promise.resolve(getAttackStats())
        ]);
        
        res.json({
            success: true,
            data: {
                recentEvents: events,
                blockedIPs,
                stats
            }
        });
    } catch (error) {
        console.error('Security dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to load security dashboard'
        });
    }
};

// Get live attackers with risk levels
exports.getLiveAttackers = async (req, res) => {
    try {
        const blockedIPs = getBlockedIPs();
        const stats = getAttackStats();
        
        res.json({
            success: true,
            data: {
                blockedIPs,
                totalBlocked: stats.blockedIPs,
                highRisk: stats.highRiskIPs,
                mediumRisk: stats.mediumRiskIPs
            }
        });
    } catch (error) {
        console.error('Live attackers error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get live attackers'
        });
    }
};

// Get attack timeline with hourly breakdown
exports.getAttackTimeline = async (req, res) => {
    try {
        const { hours = 24 } = req.query;
        const events = await getSecurityEvents(1000);
        
        // Group by hour
        const timeline = {};
        const now = Date.now();
        const cutoff = now - (hours * 60 * 60 * 1000);
        
        events.forEach(event => {
            const eventTime = new Date(event.created_at).getTime();
            if (eventTime < cutoff) return;
            
            const hour = new Date(event.created_at).toISOString().slice(0, 13);
            if (!timeline[hour]) {
                timeline[hour] = {
                    hour,
                    total: 0,
                    bruteForce: 0,
                    maliciousInput: 0,
                    requestFlood: 0,
                    other: 0
                };
            }
            
            timeline[hour].total++;
            if (event.event_type === 'BRUTE_FORCE_ATTACK') timeline[hour].bruteForce++;
            else if (event.event_type === 'MALICIOUS_INPUT') timeline[hour].maliciousInput++;
            else if (event.event_type === 'REQUEST_FLOOD') timeline[hour].requestFlood++;
            else timeline[hour].other++;
        });
        
        res.json({
            success: true,
            timeline: Object.values(timeline).sort((a, b) => a.hour.localeCompare(b.hour))
        });
    } catch (error) {
        console.error('Attack timeline error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get attack timeline'
        });
    }
};

// Get recent security events with filtering
exports.getSecurityEvents = async (req, res) => {
    try {
        const { limit = 50, eventType, severity } = req.query;
        let events = await getSecurityEvents(parseInt(limit));
        
        // Filter by event type if specified
        if (eventType) {
            events = events.filter(e => e.event_type === eventType);
        }
        
        // Filter by severity if specified
        if (severity) {
            events = events.filter(e => e.severity === severity);
        }
        
        res.json({
            success: true,
            events,
            total: events.length
        });
    } catch (error) {
        console.error('Security events error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get security events'
        });
    }
};

// Get attack statistics summary
exports.getAttackStats = async (req, res) => {
    try {
        const stats = getAttackStats();
        
        res.json({
            success: true,
            stats: {
                totalBlocked: stats.blockedIPs,
                highRisk: stats.highRiskIPs,
                mediumRisk: stats.mediumRiskIPs,
                lowRisk: stats.lowRiskIPs,
                totalEvents: stats.totalEvents || 0,
                last24Hours: stats.last24Hours || 0
            }
        });
    } catch (error) {
        console.error('Attack stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get attack statistics'
        });
    }
};

module.exports = exports;
