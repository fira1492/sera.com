const rateLimit = require('express-rate-limit');

// General rate limiter
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes)
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    message: {
        success: false,
        message: 'Too many requests from this IP, please try again after 15 minutes'
    }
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
    // Track failed attempts could also be done here, but express-rate-limit 
    // usually tracks all requests unless configured otherwise.
    // For specific "failed only" logic, we'd need a custom store or complex logic.
});

module.exports = {
    apiLimiter,
    authLimiter
};
