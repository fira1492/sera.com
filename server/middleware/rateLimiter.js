const rateLimit = require('express-rate-limit');

// General rate limiter
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // Increased to 1000 to prevent 429 on polling dashboards
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many requests, please slow down.'
    },
    validate: { xForwardedForHeader: false }
});

// Stricter limiter for auth routes (login/register) - Brute force protection
const authLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 30, // Increased to 30
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many authentication attempts, please try again after an hour'
    },
    validate: { xForwardedForHeader: false },
});

// Limiter for payment initialization
const paymentLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 50, // Increased to 50
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many payment initialization attempts. Please wait before trying again.'
    },
    validate: { xForwardedForHeader: false }
});

module.exports = {
    apiLimiter,
    authLimiter,
    paymentLimiter
};
