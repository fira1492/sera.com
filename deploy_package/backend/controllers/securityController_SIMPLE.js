// Simplified Security Controller - No file scanning
// This version does basic checks without reading files

// Simple security checks without file system access
exports.runSecurityScan = async (req, res) => {
    try {
        console.log('🔍 Running simplified security scan...');
        
        const results = {
            timestamp: new Date().toISOString(),
            totalIssues: 0,
            critical: 0,
            high: 0,
            medium: 0,
            low: 0,
            issues: []
        };
        
        // Check 1: Environment Variables
        if (!process.env.JWT_SECRET) {
            results.issues.push({
                severity: 'critical',
                type: 'Configuration',
                file: '.env',
                line: 0,
                description: 'JWT_SECRET is not configured',
                recommendation: 'Set a strong JWT_SECRET (minimum 32 characters)'
            });
        } else if (process.env.JWT_SECRET.length < 32) {
            results.issues.push({
                severity: 'high',
                type: 'Configuration',
                file: '.env',
                line: 0,
                description: 'JWT_SECRET is too short',
                recommendation: 'Use at least 32 characters for JWT_SECRET'
            });
        }
        
        // Check 2: Weak JWT Secret
        const weakSecrets = ['secret', 'password', '123456', 'default'];
        if (weakSecrets.some(weak => process.env.JWT_SECRET?.toLowerCase().includes(weak))) {
            results.issues.push({
                severity: 'critical',
                type: 'Configuration',
                file: '.env',
                line: 0,
                description: 'JWT_SECRET contains weak/common words',
                recommendation: 'Generate a cryptographically random secret'
            });
        }
        
        // Check 3: NODE_ENV
        if (process.env.NODE_ENV !== 'production') {
            results.issues.push({
                severity: 'low',
                type: 'Configuration',
                file: '.env',
                line: 0,
                description: 'NODE_ENV is not set to production',
                recommendation: 'Set NODE_ENV=production for production deployments'
            });
        }
        
        // Check 4: Database Configuration
        if (!process.env.DB_HOST || !process.env.DB_USER || !process.env.DB_PASSWORD) {
            results.issues.push({
                severity: 'critical',
                type: 'Configuration',
                file: '.env',
                line: 0,
                description: 'Database credentials not fully configured',
                recommendation: 'Set DB_HOST, DB_USER, DB_PASSWORD, DB_NAME'
            });
        }
        
        // Check 5: CORS Configuration
        if (!process.env.CLIENT_URL) {
            results.issues.push({
                severity: 'medium',
                type: 'Configuration',
                file: '.env',
                line: 0,
                description: 'CLIENT_URL not configured',
                recommendation: 'Set CLIENT_URL for proper CORS configuration'
            });
        }
        
        // Check 6: Payment Configuration
        if (!process.env.CHAPA_SECRET_KEY) {
            results.issues.push({
                severity: 'medium',
                type: 'Configuration',
                file: '.env',
                line: 0,
                description: 'Payment gateway not configured',
                recommendation: 'Set CHAPA_SECRET_KEY if using payment features'
            });
        }
        
        // Calculate statistics
        results.issues.forEach(issue => {
            results.totalIssues++;
            results[issue.severity]++;
        });
        
        console.log(`✅ Security scan complete: ${results.totalIssues} issues found`);
        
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

// Get security score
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
