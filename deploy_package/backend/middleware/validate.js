const { validationResult, matchedData } = require('express-validator');

// Validation middleware wrapper
// 1. Checks for validation errors
// 2. Implements INPUT WHITELISTING by replacing req.body with only the validated data
const validate = (validations) => {
    return async (req, res, next) => {
        // Run all validations
        await Promise.all(validations.map(validation => validation.run(req)));

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        // SECURITY: Whitelist input
        // Only keep data that was explicitly validated in the rules
        // This strips out any extra fields like "role": "admin" or "balance": 1000000
        const sanitizedData = matchedData(req, {
            locations: ['body'],
            includeOptionals: true
        });

        // Replace req.body with the sanitized version
        req.body = sanitizedData;

        next();
    };
};

module.exports = validate;
