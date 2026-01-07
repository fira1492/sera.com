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
    max: 10, // Limit each IP to 10 login/register attempts per hour
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many authentication attempts, please try again after an hour'
    },
    validate: { xForwardedForHeader: false }, // Disable validation,
    // Track failed attempts could also be done here, but express-rate-limit 
    // usually tracks all requests unless configured otherwise.
    // For specific "failed only" logic, we'd need a custom store or complex logic.
});

// Limiter for payment initialization
const paymentLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 5, // Only 5 payment initializations per hour per IP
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
