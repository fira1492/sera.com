/**
 * Environment Variable Validation
 * Ensures all required environment variables are set before server starts
 */

const validateEnv = () => {
    const required = [
        'JWT_SECRET',
        'DB_HOST',
        'DB_USER',
        'DB_PASSWORD',
        'DB_NAME'
    ];

    const missing = [];
    const weak = [];

    // Check for missing variables
    required.forEach(varName => {
        if (!process.env[varName]) {
            missing.push(varName);
        }
    });

    // Check for weak JWT secret
    if (process.env.JWT_SECRET) {
        if (process.env.JWT_SECRET.length < 32) {
            weak.push('JWT_SECRET (should be at least 32 characters)');
        }
        if (process.env.JWT_SECRET === 'sera_secret_key_2024' || 
            process.env.JWT_SECRET === 'your_super_secret_jwt_key_change_this_in_production') {
            weak.push('JWT_SECRET (using default/example value - CHANGE THIS!)');
        }
    }

    // Report issues
    if (missing.length > 0) {
        console.error('❌ CRITICAL: Missing required environment variables:');
        missing.forEach(varName => {
            console.error(`   - ${varName}`);
        });
        console.error('\n💡 Solution: Set these variables in your .env file or hosting environment');
        process.exit(1);
    }

    if (weak.length > 0) {
        console.warn('⚠️  WARNING: Weak security configuration detected:');
        weak.forEach(issue => {
            console.warn(`   - ${issue}`);
        });
        if (process.env.NODE_ENV === 'production') {
            console.error('\n❌ CRITICAL: Cannot start in production with weak security settings');
            process.exit(1);
        }
    }

    // Optional but recommended
    const recommended = [
        'CHAPA_SECRET_KEY',
        'TELEGRAM_BOT_TOKEN',
        'CLIENT_URL'
    ];

    const missingRecommended = recommended.filter(varName => !process.env[varName]);
    if (missingRecommended.length > 0) {
        console.warn('⚠️  Optional environment variables not set (some features may be disabled):');
        missingRecommended.forEach(varName => {
            console.warn(`   - ${varName}`);
        });
    }

    console.log('✅ Environment validation passed');
};

module.exports = validateEnv;
