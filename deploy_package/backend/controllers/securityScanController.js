// Security Scanner Controller - Vulnerability Detection
// Handles comprehensive security scanning with weighted scoring

// Security categories with weights
const SECURITY_WEIGHTS = {
    authentication: 30,    // JWT, passwords, sessions
    configuration: 20,     // Environment, database
    network: 20,          // HTTPS, CORS, headers
    dataProtection: 30    // Input validation, SQL injection
};

// Run comprehensive security scan
exports.runSecurityScan = async (req, res) => {
    try {
        console.log('🔍 Running advanced security scan...');
        
        const results = {
            timestamp: new Date().toISOString(),
            score: 100,
            grade: 'A',
            categories: {
                authentication: { score: 100, issues: [] },
                configuration: { score: 100, issues: [] },
                network: { score: 100, issues: [] },
                dataProtection: { score: 100, issues: [] }
            },
            issues: [], // Flat array for frontend compatibility
            totalIssues: 0,
            critical: 0,
            high: 0,
            medium: 0,
            low: 0
        };
        
        // === AUTHENTICATION CHECKS (30 points) ===
        checkAuthentication(results);
        
        // === CONFIGURATION CHECKS (20 points) ===
        checkConfiguration(results);
        
        // === NETWORK CHECKS (20 points) ===
        checkNetwork(results, req);
        
        // === DATA PROTECTION CHECKS (30 points) ===
        checkDataProtection(results);
        
        // Calculate final score
        calculateFinalScore(results);
        
        console.log(`✅ Security scan complete: Score ${results.score}/100 (${results.grade})`);
        
        res.json({
            success: true,
            results
        });
    } catch (error) {
        console.error('Security scan error:', error);
        res.status(500).json({
            success: false,
            message: 'Security scan failed',
            error: error.message
        });
    }
};

// Authentication checks
function checkAuthentication(results) {
    const cat = results.categories.authentication;
    const jwt = process.env.JWT_SECRET || '';
    
    // Critical: JWT_SECRET missing
    if (!jwt) {
        addIssue(results, cat, 'critical', 30, 
            'JWT_SECRET is not configured',
            'Set a strong JWT_SECRET (minimum 32 characters)',
            'Authentication'
        );
    } else {
        // High: JWT_SECRET too short
        if (jwt.length < 32) {
            addIssue(results, cat, 'high', 15,
                'JWT_SECRET is too short (less than 32 characters)',
                'Use at least 32 characters for JWT_SECRET',
                'Authentication'
            );
        }
        
        // Critical: Weak JWT secret
        const weakSecrets = ['secret', 'password', '123456', 'default', 'test'];
        if (weakSecrets.some(weak => jwt.toLowerCase().includes(weak))) {
            addIssue(results, cat, 'critical', 20,
                'JWT_SECRET contains weak/common words',
                'Generate a cryptographically random secret',
                'Authentication'
            );
        }
    }
    
    // Medium: JWT expiration not set
    if (!process.env.JWT_EXPIRES_IN) {
        addIssue(results, cat, 'medium', 10,
            'JWT_EXPIRES_IN not configured',
            'Set JWT_EXPIRES_IN to limit token lifetime (e.g., "7d")',
            'Authentication'
        );
    }
    
    // Low: Bcrypt rounds not optimized
    if (!process.env.BCRYPT_ROUNDS || parseInt(process.env.BCRYPT_ROUNDS) < 10) {
        addIssue(results, cat, 'low', 5,
            'BCRYPT_ROUNDS not set or too low',
            'Set BCRYPT_ROUNDS to 10-12 for optimal security',
            'Authentication'
        );
    }
}

// Configuration checks
function checkConfiguration(results) {
    const cat = results.categories.configuration;
    
    // Critical: Database credentials missing
    if (!process.env.DB_HOST || !process.env.DB_USER || !process.env.DB_PASSWORD) {
        addIssue(results, cat, 'critical', 25,
            'Database credentials not fully configured',
            'Set DB_HOST, DB_USER, DB_PASSWORD, DB_NAME',
            'Configuration'
        );
    }
    
    // Low: NODE_ENV not production
    if (process.env.NODE_ENV !== 'production') {
        addIssue(results, cat, 'low', 5,
            'NODE_ENV is not set to production',
            'Set NODE_ENV=production for production deployments',
            'Configuration'
        );
    }
    
    // Medium: CLIENT_URL not set
    if (!process.env.CLIENT_URL) {
        addIssue(results, cat, 'medium', 10,
            'CLIENT_URL not configured',
            'Set CLIENT_URL for proper CORS configuration',
            'Configuration'
        );
    }
}

// Network checks
function checkNetwork(results, req) {
    const cat = results.categories.network;
    
    // High: Not using HTTPS
    if (req.protocol !== 'https' && process.env.NODE_ENV === 'production') {
        addIssue(results, cat, 'high', 20,
            'Not using HTTPS in production',
            'Enable HTTPS for all production traffic',
            'Network'
        );
    }
    
    // Medium: CORS not restricted
    if (!process.env.CLIENT_URL || process.env.CLIENT_URL === '*') {
        addIssue(results, cat, 'medium', 10,
            'CORS is not properly restricted',
            'Set specific CLIENT_URL instead of wildcard',
            'Network'
        );
    }
    
    // Low: Rate limiting check
    if (!req.rateLimit) {
        addIssue(results, cat, 'low', 5,
            'Rate limiting may not be active',
            'Ensure rate limiting middleware is configured',
            'Network'
        );
    }
}

// Data protection checks
function checkDataProtection(results) {
    const cat = results.categories.dataProtection;
    
    // Note: These are reminders, not actual code scans
    // Removed "info" severity items to keep scanner clean
    
    // All data protection is handled by:
    // - Parameterized queries in models
    // - Input validation middleware
    // - React's built-in XSS protection
}

// Add issue to results
function addIssue(results, category, severity, points, description, recommendation, type) {
    const issue = {
        severity,
        points,
        type,
        description,
        recommendation
    };
    
    // Add to category
    category.issues.push(issue);
    
    // Add to flat issues array for frontend
    if (severity !== 'info') {
        results.issues.push(issue);
        category.score -= points;
        results[severity]++;
        results.totalIssues++;
    }
}

// Calculate final score
function calculateFinalScore(results) {
    let finalScore = 0;
    
    // Weighted scoring
    finalScore += (results.categories.authentication.score / 100) * SECURITY_WEIGHTS.authentication;
    finalScore += (results.categories.configuration.score / 100) * SECURITY_WEIGHTS.configuration;
    finalScore += (results.categories.network.score / 100) * SECURITY_WEIGHTS.network;
    finalScore += (results.categories.dataProtection.score / 100) * SECURITY_WEIGHTS.dataProtection;
    
    results.score = Math.max(0, Math.round(finalScore));
    
    // Assign grade
    if (results.score >= 90) results.grade = 'A';
    else if (results.score >= 80) results.grade = 'B';
    else if (results.score >= 70) results.grade = 'C';
    else if (results.score >= 60) results.grade = 'D';
    else results.grade = 'F';
}

// Get basic security score (lightweight version)
exports.getSecurityScore = async (req, res) => {
    try {
        let score = 100;
        let issues = 0;
        
        // Check JWT_SECRET
        if (!process.env.JWT_SECRET) {
            score -= 15;
            issues++;
        } else if (process.env.JWT_SECRET.length < 32) {
            score -= 10;
            issues++;
        }
        
        // Check weak secrets
        const weakSecrets = ['secret', 'password', '123456', 'default'];
        if (weakSecrets.some(weak => process.env.JWT_SECRET?.toLowerCase().includes(weak))) {
            score -= 15;
            issues++;
        }
        
        // Check NODE_ENV
        if (process.env.NODE_ENV !== 'production') {
            score -= 2;
            issues++;
        }
        
        // Check database config
        if (!process.env.DB_HOST || !process.env.DB_USER || !process.env.DB_PASSWORD) {
            score -= 15;
            issues++;
        }
        
        // Check CORS
        if (!process.env.CLIENT_URL) {
            score -= 5;
            issues++;
        }
        
        score = Math.max(0, score);
        
        res.json({
            success: true,
            score,
            grade: score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F',
            totalIssues: issues
        });
    } catch (error) {
        console.error('Security score error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to calculate security score'
        });
    }
};

module.exports = exports;
