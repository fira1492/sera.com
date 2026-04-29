// Real-Time Attack Detection System - Event Capture Layer
const { pool } = require('../config/db');

// In-memory tracking (for fast detection)
const failedLogins = new Map(); // IP -> [timestamps]
const requestCounts = new Map(); // IP -> [timestamps]
const suspiciousPatterns = new Map(); // IP -> count
const riskScores = new Map(); // IP -> score

// Clean old entries every minute
setInterval(() => {
    const now = Date.now();
    const oneHourAgo = now - (60 * 60 * 1000);
    
    // Clean failed logins
    for (const [ip, timestamps] of failedLogins.entries()) {
        const recent = timestamps.filter(t => t > oneHourAgo);
        if (recent.length === 0) {
            failedLogins.delete(ip);
        } else {
            failedLogins.set(ip, recent);
        }
    }
    
    // Clean request counts
    for (const [ip, timestamps] of requestCounts.entries()) {
        const recent = timestamps.filter(t => t > oneHourAgo);
        if (recent.length === 0) {
            requestCounts.delete(ip);
        } else {
            requestCounts.set(ip, recent);
        }
    }
    
    // Reset risk scores older than 1 hour
    for (const [ip, data] of riskScores.entries()) {
        if (now - data.lastUpdate > oneHourAgo) {
            riskScores.delete(ip);
        }
    }
}, 60000);

// Event Logger Middleware
const securityMonitor = async (req, res, next) => {
    const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.ip || req.connection.remoteAddress;
    const now = Date.now();
    
    // Track request
    if (!requestCounts.has(ip)) {
        requestCounts.set(ip, []);
    }
    requestCounts.get(ip).push(now);
    
    // Check for request flooding (DDoS)
    const recentRequests = requestCounts.get(ip).filter(t => now - t < 60000); // Last minute
    if (recentRequests.length > 100) {
        await logSecurityEvent(ip, 'REQUEST_FLOOD', {
            count: recentRequests.length,
            endpoint: req.originalUrl
        });
        increaseRiskScore(ip, 30, 'Request flooding detected');
    }
    
    // Check for malicious input patterns
    const inputToCheck = JSON.stringify({
        body: req.body,
        query: req.query,
        params: req.params
    });
    
    if (detectMaliciousInput(inputToCheck)) {
        await logSecurityEvent(ip, 'MALICIOUS_INPUT', {
            endpoint: req.originalUrl,
            method: req.method
        });
        increaseRiskScore(ip, 20, 'Malicious input pattern detected');
    }
    
    // Check for admin route access attempts
    if (req.originalUrl.includes('/admin') && !req.user) {
        await logSecurityEvent(ip, 'UNAUTHORIZED_ADMIN_ACCESS', {
            endpoint: req.originalUrl
        });
        increaseRiskScore(ip, 15, 'Unauthorized admin access attempt');
    }
    
    // Log event to database (async, don't block request)
    logRequestEvent(ip, req).catch(err => {
        console.error('Failed to log request event:', err);
    });
    
    // Check if IP should be blocked
    const riskData = riskScores.get(ip);
    if (riskData && riskData.score >= 80) {
        return res.status(403).json({
            success: false,
            message: 'Access denied due to suspicious activity',
            riskScore: riskData.score
        });
    }
    
    next();
};

// Track failed login attempts
const trackFailedLogin = async (ip, email) => {
    const now = Date.now();
    
    if (!failedLogins.has(ip)) {
        failedLogins.set(ip, []);
    }
    
    failedLogins.get(ip).push(now);
    
    // Check for brute force
    const recentFailures = failedLogins.get(ip).filter(t => now - t < 60000); // Last minute
    
    if (recentFailures.length >= 5) {
        await logSecurityEvent(ip, 'BRUTE_FORCE_ATTACK', {
            email,
            attempts: recentFailures.length
        });
        increaseRiskScore(ip, 50, 'Brute force attack detected');
        return 'BRUTE_FORCE_DETECTED';
    }
    
    if (recentFailures.length >= 3) {
        increaseRiskScore(ip, 10, 'Multiple failed login attempts');
    }
    
    return 'OK';
};

// Detect malicious input patterns
function detectMaliciousInput(input) {
    if (!input || typeof input !== 'string') return false;
    
    const lower = input.toLowerCase();
    const patterns = [
        "' or ",
        "' or'",
        "-- ",
        "<script",
        "union select",
        "../",
        "..\\",
        "drop table",
        "delete from",
        "insert into",
        "update ",
        "exec(",
        "execute(",
        "javascript:",
        "onerror=",
        "onload="
    ];
    
    return patterns.some(pattern => lower.includes(pattern));
}

// Increase risk score for IP
function increaseRiskScore(ip, points, reason) {
    if (!riskScores.has(ip)) {
        riskScores.set(ip, {
            score: 0,
            reasons: [],
            lastUpdate: Date.now()
        });
    }
    
    const data = riskScores.get(ip);
    data.score += points;
    data.reasons.push({ reason, points, timestamp: Date.now() });
    data.lastUpdate = Date.now();
    
    console.log(`🚨 Risk score increased for ${ip}: ${data.score} (${reason})`);
}

// Get risk score for IP
function getRiskScore(ip) {
    const data = riskScores.get(ip);
    return data ? data.score : 0;
}

// Get risk level
function getRiskLevel(score) {
    if (score >= 81) return 'CRITICAL';
    if (score >= 51) return 'HIGH';
    if (score >= 21) return 'MEDIUM';
    return 'LOW';
}

// Log request event to database
async function logRequestEvent(ip, req) {
    try {
        const userAgent = req.headers['user-agent'] || '';
        const userId = req.user?.id || null;
        
        await pool.query(
            `INSERT INTO security_events 
             (ip_address, user_id, event_type, endpoint, method, user_agent, request_body_size, status_code) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                ip,
                userId,
                'REQUEST',
                req.originalUrl,
                req.method,
                userAgent,
                JSON.stringify(req.body).length,
                null // Status code will be updated later
            ]
        );
    } catch (error) {
        // Silently fail - don't break the request
        console.error('Failed to log request event:', error.message);
    }
}

// Log security event
async function logSecurityEvent(ip, eventType, details) {
    try {
        await pool.query(
            `INSERT INTO security_events 
             (ip_address, event_type, details, risk_score) 
             VALUES (?, ?, ?, ?)`,
            [
                ip,
                eventType,
                JSON.stringify(details),
                getRiskScore(ip)
            ]
        );
        
        console.log(`🚨 Security event logged: ${eventType} from ${ip}`);
    } catch (error) {
        console.error('Failed to log security event:', error.message);
    }
}

// Get all security events (for admin dashboard)
async function getSecurityEvents(limit = 100) {
    try {
        const [events] = await pool.query(
            `SELECT * FROM security_events 
             ORDER BY created_at DESC 
             LIMIT ?`,
            [limit]
        );
        return events;
    } catch (error) {
        console.error('Failed to get security events:', error);
        return [];
    }
}

// Get blocked IPs
function getBlockedIPs() {
    const blocked = [];
    for (const [ip, data] of riskScores.entries()) {
        if (data.score >= 80) {
            blocked.push({
                ip,
                score: data.score,
                level: getRiskLevel(data.score),
                reasons: data.reasons,
                lastUpdate: data.lastUpdate
            });
        }
    }
    return blocked;
}

// Get attack statistics
function getAttackStats() {
    const stats = {
        totalTrackedIPs: riskScores.size,
        blockedIPs: 0,
        highRiskIPs: 0,
        mediumRiskIPs: 0,
        lowRiskIPs: 0,
        failedLoginAttempts: 0,
        requestFloodAttempts: 0
    };
    
    for (const [ip, data] of riskScores.entries()) {
        const level = getRiskLevel(data.score);
        if (level === 'CRITICAL') stats.blockedIPs++;
        else if (level === 'HIGH') stats.highRiskIPs++;
        else if (level === 'MEDIUM') stats.mediumRiskIPs++;
        else stats.lowRiskIPs++;
    }
    
    stats.failedLoginAttempts = Array.from(failedLogins.values())
        .reduce((sum, arr) => sum + arr.length, 0);
    
    return stats;
}

module.exports = {
    securityMonitor,
    trackFailedLogin,
    detectMaliciousInput,
    increaseRiskScore,
    getRiskScore,
    getRiskLevel,
    getSecurityEvents,
    getBlockedIPs,
    getAttackStats
};
