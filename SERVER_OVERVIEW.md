# 🖥️ Backend Server Overview

## ✅ Server Status: COMPLETE & READY

Your backend server is fully configured and ready for deployment!

---

## 📁 Server Structure

```
deploy_package/backend/
├── server.js                    # Main entry point
├── package.json                 # Dependencies & scripts
├── .env.example                 # Environment template
│
├── config/
│   └── db.js                    # Database connection
│
├── controllers/                 # Business logic
│   ├── authController.js        # Login, register, OTP
│   ├── adminController.js       # Admin operations
│   ├── productController.js     # Product CRUD
│   ├── salesController.js       # Sales management
│   ├── shopController.js        # Shop settings
│   ├── paymentController.js     # Chapa integration
│   ├── publicController.js      # Public search API ✨
│   ├── telegramController.js    # Telegram bot
│   ├── returnsController.js     # Returns management
│   └── ...more
│
├── middleware/                  # Request processing
│   ├── authMiddleware.js        # JWT verification
│   ├── rateLimiter.js           # Rate limiting
│   ├── uploadMiddleware.js      # File uploads
│   └── validate.js              # Input validation
│
├── routes/                      # API endpoints
│   ├── authRoutes.js            # /api/auth/*
│   ├── productRoutes.js         # /api/products/*
│   ├── salesRoutes.js           # /api/sales/*
│   ├── publicRoutes.js          # /api/public/* ✨
│   └── ...more
│
└── utils/                       # Helper functions
    ├── validateEnv.js           # Environment validation ✨
    ├── emailService.js          # Email/OTP sending
    ├── telegramBot.js           # Telegram integration
    ├── logger.js                # Activity logging
    ├── subscriptionManager.js   # Subscription checks
    └── ...more
```

---

## 🚀 Server Features

### Core Features:
- ✅ RESTful API architecture
- ✅ JWT authentication & authorization
- ✅ MySQL database integration
- ✅ Role-based access control (Admin, Shop Owner, Agent)
- ✅ File upload handling (Multer)
- ✅ Email service (Nodemailer/Resend)
- ✅ Activity logging

### Security Features:
- ✅ Helmet security headers
- ✅ CORS protection
- ✅ Rate limiting (API, Auth, Payment)
- ✅ Password hashing (bcrypt)
- ✅ SQL injection prevention
- ✅ Environment validation
- ✅ Input sanitization

### Payment Integration:
- ✅ Chapa payment gateway
- ✅ Transaction tracking
- ✅ Subscription management
- ✅ Commission system for agents

### Telegram Integration:
- ✅ Bot notifications
- ✅ Sales reports
- ✅ Scheduled reports
- ✅ Real-time alerts

### Public API (New):
- ✅ Product search without login
- ✅ Location-based shop finder
- ✅ Category browsing
- ✅ City filtering

---

## 📦 Dependencies

### Production:
```json
{
  "express": "^4.18.2",           // Web framework
  "mysql2": "^3.16.0",            // Database driver
  "jsonwebtoken": "^9.0.2",       // JWT tokens
  "bcryptjs": "^2.4.3",           // Password hashing
  "helmet": "^7.1.0",             // Security headers
  "cors": "^2.8.5",               // CORS handling
  "express-rate-limit": "^7.1.5", // Rate limiting
  "express-validator": "^7.0.1",  // Input validation
  "multer": "^1.4.5-lts.1",       // File uploads
  "axios": "^1.13.2",             // HTTP client
  "nodemailer": "^7.0.12",        // Email service
  "node-telegram-bot-api": "^0.67.0", // Telegram
  "node-cron": "^4.2.1",          // Scheduled tasks
  "dotenv": "^16.3.1"             // Environment vars
}
```

### Development:
```json
{
  "nodemon": "^3.0.2"             // Auto-restart
}
```

---

## 🔌 API Endpoints

### Authentication (`/api/auth`)
- `POST /register` - User registration
- `POST /login` - User login (sends OTP)
- `POST /verify-otp` - Verify OTP & get token
- `POST /resend-otp` - Resend OTP
- `POST /forgot-password` - Request password reset
- `POST /reset-password` - Reset password with OTP
- `GET /profile` - Get user profile

### Products (`/api/products`)
- `GET /` - List products
- `POST /` - Create product
- `GET /:id` - Get product details
- `PUT /:id` - Update product
- `DELETE /:id` - Delete product
- `POST /bulk-upload` - Bulk import

### Sales (`/api/sales`)
- `GET /` - List sales
- `POST /` - Create sale
- `GET /:id` - Get sale details
- `GET /stats` - Sales statistics

### Public API (`/api/public`) ✨ NEW
- `GET /search` - Search products (no auth)
- `GET /shops` - List public shops
- `GET /shops/:id` - Shop details
- `GET /cities` - Available cities
- `GET /categories` - Product categories

### Admin (`/api/admin`)
- `GET /users` - List users
- `GET /shops` - List shops
- `POST /broadcast` - Send broadcast
- `GET /revenue` - Revenue reports
- `PUT /settings` - Update settings

### Payment (`/api/payment`)
- `POST /initialize` - Start payment
- `POST /verify` - Verify payment
- `POST /callback` - Chapa webhook

### Shop (`/api/shop`)
- `GET /` - Get shop details
- `PUT /` - Update shop
- `PUT /location` - Update location ✨

### Dashboard (`/api/dashboard`)
- `GET /stats` - Dashboard statistics
- `GET /recent-sales` - Recent sales
- `GET /low-stock` - Low stock alerts

---

## ⚙️ Configuration

### Environment Variables Required:

```env
# Server
PORT=5000
NODE_ENV=production

# Database
DB_HOST=localhost
DB_USER=your_user
DB_PASSWORD=your_password
DB_NAME=sera_inventory
DB_PORT=3306

# Security (CRITICAL)
JWT_SECRET=<32+ character random string>
JWT_EXPIRE=7d

# URLs
CLIENT_URL=https://yourdomain.com
SERVER_URL=https://yourdomain.com

# Payment (Optional)
CHAPA_SECRET_KEY=your_chapa_key

# Telegram (Optional)
TELEGRAM_BOT_TOKEN=your_bot_token
ENABLE_TELEGRAM_POLLING=false
```

### Generate JWT Secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 🚀 Starting the Server

### Development:
```bash
cd deploy_package/backend
npm install
npm run dev
```

### Production:
```bash
cd deploy_package/backend
npm install --production
npm start
```

### cPanel:
1. Setup Node.js app in cPanel
2. Application root: `/public_html/backend`
3. Startup file: `server.js`
4. Node version: 18.x or higher
5. Click "Start"

---

## 🧪 Testing the Server

### Health Check:
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-12-..."
}
```

### Test Public API:
```bash
curl http://localhost:5000/api/public/categories
```

### Test Authentication:
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

---

## 📊 Server Startup Process

When you start the server, it:

1. ✅ Validates environment variables
2. ✅ Connects to MySQL database
3. ✅ Initializes Telegram bot (if configured)
4. ✅ Schedules report tasks
5. ✅ Runs schema fixer (background)
6. ✅ Checks expired subscriptions
7. ✅ Starts listening on port 5000

Console output:
```
⏳ Initializing server...
✅ Environment validation passed
✅ Database connected successfully
✅ Telegram Bot initialized successfully
📅 Telegram Report Schedules Initialized
🚀 Server running on port 5000
📦 Environment: production
```

---

## 🔒 Security Features

### Implemented:
- ✅ JWT token authentication
- ✅ Password hashing (bcrypt, 10 rounds)
- ✅ Rate limiting (100/15min general, 10/15min auth)
- ✅ Helmet security headers
- ✅ CORS protection
- ✅ SQL injection prevention (parameterized queries)
- ✅ Input validation (express-validator)
- ✅ Environment validation at startup
- ✅ Activity logging
- ✅ Subscription checks

### Rate Limits:
- General API: 100 requests / 15 minutes
- Auth endpoints: 10 requests / 15 minutes
- Payment endpoints: 10 requests / 15 minutes
- Public API: 100 requests / 15 minutes

---

## 🐛 Troubleshooting

### Server won't start:
```
Error: JWT_SECRET is not configured
```
**Fix**: Set JWT_SECRET in `.env` file (32+ characters)

### Database connection failed:
```
Error: Access denied for user
```
**Fix**: Check database credentials in `.env`

### Port already in use:
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Fix**: Kill process on port 5000 or change PORT in `.env`

### Module not found:
```
Error: Cannot find module 'express'
```
**Fix**: Run `npm install`

---

## 📈 Performance

### Optimizations:
- Connection pooling for database
- Rate limiting to prevent abuse
- Efficient SQL queries
- Background tasks for heavy operations
- Caching where appropriate

### Monitoring:
- Activity logs for audit trail
- Error logging
- Performance metrics
- Database query logging

---

## 🔄 Maintenance

### Regular Tasks:
- Update dependencies monthly
- Review security logs
- Backup database daily
- Monitor disk space
- Check error rates

### Updates:
```bash
cd deploy_package/backend
npm update
npm audit fix
```

---

## ✅ Server Checklist

Before deployment:
- [x] All dependencies installed
- [x] Environment variables configured
- [x] Database connection tested
- [x] Security features enabled
- [x] Rate limiting configured
- [x] Error handling implemented
- [x] Logging configured
- [x] API endpoints tested

---

## 📞 Support

### Logs Location:
- Console output (stdout)
- Activity logs (database)
- Error logs (stderr)

### Common Commands:
```bash
# Start server
npm start

# Development mode
npm run dev

# Install dependencies
npm install

# Production install
npm install --production

# Check for vulnerabilities
npm audit

# Update dependencies
npm update
```

---

**Your server is complete and ready for deployment!** 🎉

Run `PACKAGE_FOR_CPANEL.bat` to include it in the deployment package.
