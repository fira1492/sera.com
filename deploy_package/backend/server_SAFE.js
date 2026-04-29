// Version: 1.0.3 - Safe version without security routes
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const { testConnection } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const shopRoutes = require('./routes/shopRoutes');
const productRoutes = require('./routes/productRoutes');
const salesRoutes = require('./routes/salesRoutes');
const telegramRoutes = require('./routes/telegramRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const agentRoutes = require('./routes/agentRoutes');
const returnsRoutes = require('./routes/returnsRoutes');
const publicRoutes = require('./routes/publicRoutes');

// Try to load security routes, but don't crash if missing
let securityRoutes;
try {
    securityRoutes = require('./routes/securityRoutes');
    console.log('✅ Security routes loaded successfully');
} catch (error) {
    console.warn('⚠️  Security routes not available:', error.message);
}

const { apiLimiter, authLimiter, paymentLimiter } = require('./middleware/rateLimiter');

const app = express();
app.set('trust proxy', 1);

const PORT = process.env.PORT || 5000;

// Enhanced Security middleware
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
    },
    frameguard: { action: 'deny' },
    noSniff: true,
    xssFilter: true,
}));

// Robust CORS
app.use(cors({
    origin: [
        'https://sera-inventory.com',
        'https://www.sera-inventory.com',
        'http://localhost:3000',
        'http://localhost:3001'
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Global Rate Limiter
app.use('/api', apiLimiter);

// Disable Caching for API routes
app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    res.set('Surrogate-Control', 'no-store');
    next();
});

// Specific Auth Limiter
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

// Payment initialization Limiter
app.use('/api/payment/initialize', paymentLimiter);

// Simple Request Logger
app.use((req, res, next) => {
    console.log(`[REQ] ${req.method} ${req.url}`);
    next();
});

// Body parser
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// Serve static files
app.use('/api/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Public Routes
const publicLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP, please try again later.',
    standardHeaders: true,
    legacyHeaders: false,
});

app.use('/api/public', publicLimiter, publicRoutes);

// API Routes (with /api prefix)
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// Only add security routes if they loaded successfully
if (securityRoutes) {
    app.use('/api/admin/security', securityRoutes);
    console.log('✅ Security routes registered at /api/admin/security');
}

app.use('/api/shop', shopRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/telegram', telegramRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/agent', agentRoutes);
app.use('/api/returns', returnsRoutes);

// Fallback Routes (without /api prefix)
app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/shop', shopRoutes);
app.use('/products', productRoutes);
app.use('/sales', salesRoutes);
app.use('/telegram', telegramRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/payment', paymentRoutes);
app.use('/agent', agentRoutes);
app.use('/returns', returnsRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Server is running', timestamp: new Date() });
});

app.get('/health', (req, res) => {
    res.json({ success: true, message: 'Server is running', timestamp: new Date() });
});

const AppError = require('./utils/appError');

// Error handler
app.use((err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    console.error(`💥 [${new Date().toISOString()}] ERROR:`, {
        message: err.message,
        path: req.path,
        method: req.method,
        code: err.code || 'NO_CODE',
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });

    if (err.message && (
        err.message.includes('column') && err.message.includes('does not exist') ||
        err.message.includes('relation') && err.message.includes('does not exist')
    )) {
        return res.status(503).json({
            success: false,
            message: 'System database is currently being synchronized. Please wait 5 seconds and try again.',
            error: 'Database Schema Out-of-Sync',
            tip: 'If you just updated, the background schema fixer is running.'
        });
    }

    if (err.message && err.message.includes('timeout')) {
        return res.status(504).json({
            success: false,
            message: 'External service is taking too long to respond.',
            error: 'Gateway Timeout'
        });
    }

    res.status(err.statusCode).json({
        success: false,
        status: err.status,
        message: err.message || 'Internal server error',
        error: process.env.NODE_ENV === 'production' ? 'Server Error' : err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});

// Init services and start server
const { checkExpiredSubscriptions } = require('./utils/subscriptionManager');
const { initBot } = require('./utils/telegramBot');
const { scheduleReports } = require('./utils/reportManager');
const fixSchema = require('./utils/schemaFixer');
const validateEnv = require('./utils/validateEnv');

const startServer = async () => {
    try {
        console.log('⏳ Initializing server...');
        
        validateEnv();
        await testConnection();

        const server = app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
            console.log(`📦 Environment: ${process.env.NODE_ENV || 'production'}`);
        });

        console.log('⚙️  Initializing background services...');

        try {
            initBot();
            console.log('✅ Telegram Bot initialized successfully');
        } catch (err) {
            console.error('⚠️  Telegram bot failed to start:', err.message);
        }

        scheduleReports();
        console.log('📅 Telegram Report Schedules Initialized');

        fixSchema().then(() => {
            console.log('✅ Schema synchronization complete');
        }).catch(err => {
            console.error('❌ Background maintenance failed:', err.message);
        });

        try {
            await checkExpiredSubscriptions();
            console.log('✅ Initial subscription check complete');
        } catch (err) {
            console.error('⚠️  Subscription check failed:', err.message);
        }

        setInterval(async () => {
            try {
                await checkExpiredSubscriptions();
            } catch (error) {
                console.error('Periodic subscription check error:', error);
            }
        }, 60 * 60 * 1000);

    } catch (error) {
        console.error('🛑 Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
