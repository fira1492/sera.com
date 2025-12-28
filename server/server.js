// Version: 1.0.2 - Trigger Redeploy
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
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

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Robust CORS
app.use(cors({
    origin: true,
    credentials: true
}));

// Simple Request Logger for Debugging
app.use((req, res, next) => {
    console.log(`[REQ] ${req.method} ${req.url}`);
    next();
});

// Body parser
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// API Routes (with /api prefix)
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/shop', shopRoutes);
app.use('/api/products', productRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/telegram', telegramRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/agent', agentRoutes);

// Fallback Routes (without /api prefix for compatibility)
app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);
app.use('/shop', shopRoutes);
app.use('/products', productRoutes);
app.use('/sales', salesRoutes);
app.use('/telegram', telegramRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/payment', paymentRoutes);
app.use('/agent', agentRoutes);
app.use('/agent', agentRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Server is running', timestamp: new Date() });
});

const AppError = require('./utils/appError');

// Error handler
app.use((err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    // Detailed logging for debugging
    console.error(`💥 [${new Date().toISOString()}] ERROR:`, {
        message: err.message,
        path: req.path,
        method: req.method,
        code: err.code || 'NO_CODE',
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });

    // Handle Specific DB Synchronization Errors (Catching the issue seen in logs)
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

    // Handle specific Chapa/Telegram Timeout errors
    if (err.message && err.message.includes('timeout')) {
        return res.status(504).json({
            success: false,
            message: 'External service is taking too long to respond.',
            error: 'Gateway Timeout'
        });
    }

    // Standard Response
    res.status(err.statusCode).json({
        success: false,
        status: err.status,
        message: err.message || 'Internal server error',
        // Don't leak technical details in production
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

// Triggering deployment for offline sync and user schema updates v59 (Non-blocking Render Friendly Init)
const startServer = async () => {
    try {
        console.log('⏳ Initializing server...');
        await testConnection();

        // 1. Start listening IMMEDIATELY (Render Requirement)
        const server = app.listen(PORT, () => {
            console.log(`🚀 Server running on port ${PORT}`);
            console.log(`📦 Environment: ${process.env.NODE_ENV || 'production'}`);
        });

        // 2. Run background tasks without blocking port scan
        console.log('⚙️  Initializing background maintenance...');

        // Execute schema fix in background
        fixSchema().then(() => {
            console.log('✅ Schema synchronization complete');

            // 3. Init services ONLY after schema is likely ready
            try {
                initBot();
                console.log('✅ Telegram Bot initialized successfully');
            } catch (err) {
                console.error('⚠️  Telegram bot failed to start:', err.message);
            }

            scheduleReports();
            console.log('📅 Telegram Report Schedules Initialized');
        }).catch(err => {
            console.error('❌ Background maintenance failed:', err.message);
        });

        try {
            await checkExpiredSubscriptions();
            console.log('✅ Subscription check complete');
        } catch (err) {
            console.error('⚠️  Subscription check failed:', err.message);
        }

        try {
            await checkExpiredSubscriptions();
            console.log('✅ Subscription check complete');
        } catch (err) {
            console.error('⚠️  Subscription check failed:', err.message);
        }

        // Periodic subscription check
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
