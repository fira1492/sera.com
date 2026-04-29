const rateLimit = require('express-rate-limit');

// General rate limiter
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
        // Use user ID if authenticated, otherwise IP
        return req.user?.id || req.ip;
    },
    handler: (req, res) => {
        console.log('⚠️ API Rate limit hit:', req.ip, req.originalUrl);
        res.status(429).json({
            success: false,
            message: 'Too many requests, please slow down.'
        });
    }
});

// Stricter limiter for auth routes (login/register) - Brute force protection
const authLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
        // For auth, use email + IP for better security
        const identifier = req.body?.email || req.ip;
        return identifier;
    },
    handler: (req, res) => {
        console.log('🔐 Auth rate limit hit:', req.ip, req.body?.email);
        res.status(429).json({
            success: false,
            message: 'Too many authentication attempts, please try again after an hour'
        });
    }
});

// Limiter for payment initialization
const paymentLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
        // Use user ID for payments (must be authenticated)
        return req.user?.id || req.ip;
    },
    handler: (req, res) => {
        console.log('💰 Payment rate limit hit:', req.ip, req.user?.email);
        res.status(429).json({
            success: false,
            message: 'Too many payment initialization attempts. Please wait before trying again.'
        });
    }
});

// Lenient limiter for analytics (frequent polling for live updates)
const analyticsLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    max: 300, // Increased to 300 per minute (handles React re-renders + polling)
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
        // Use user ID if authenticated, otherwise IP
        return req.user?.id || req.ip;
    },
    skip: (req) => {
        // Skip rate limiting for admins (they need real-time data)
        return req.user?.role === 'Admin';
    },
    handler: (req, res) => {
        console.log('📊 Analytics rate limit hit:', req.ip, req.user?.email);
        res.status(429).json({
            success: false,
            message: 'Too many analytics requests, please slow down.'
        });
    }
});

module.exports = {
    apiLimiter,
    authLimiter,
    paymentLimiter,
    analyticsLimiter
};
