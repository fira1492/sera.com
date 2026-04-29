# 🏪 Sera Inventory Management System

A comprehensive inventory management system with POS, payment integration, and public product search.

## 🚀 Quick Start

### For cPanel Deployment:
```bash
# Double-click this file:
DEPLOY_MENU.bat

# Or directly:
PACKAGE_FOR_CPANEL.bat
```

This creates `sera_cpanel_package.zip` ready to upload to cPanel.

### For Local Development:
```bash
# Setup (one-time):
QUICK_SETUP.bat

# Start servers:
START_BOTH_SERVERS.bat
```

---

## 📦 What's Included

### Backend (Node.js/Express)
- RESTful API
- JWT authentication
- MySQL database
- Payment integration (Chapa)
- Telegram notifications
- Rate limiting
- Security headers

### Frontend (Next.js 14)
- Modern React UI
- Server-side rendering
- Public product search
- Location-based finder
- Responsive design
- Dark/Light themes

### Features
- ✅ User management (Admin, Shop Owner, Agent)
- ✅ Inventory management
- ✅ Point of Sale (POS)
- ✅ Sales tracking
- ✅ Returns management
- ✅ Payment processing
- ✅ Subscription management
- ✅ Public product search
- ✅ Location-based shop finder
- ✅ Telegram notifications
- ✅ Analytics dashboard

---

## 🔐 Security Features

- ✅ Password hashing (bcrypt)
- ✅ JWT token authentication
- ✅ SQL injection prevention
- ✅ Rate limiting
- ✅ CORS protection
- ✅ Security headers (Helmet)
- ✅ Input validation
- ✅ Environment variable validation
- ✅ Audit logging

---

## 📋 Requirements

### Development:
- Node.js 18.x or higher
- MySQL 8.0 or higher
- npm or yarn

### Production (cPanel):
- Node.js support in cPanel
- MySQL database
- SSL certificate (recommended)
- Domain or subdomain

---

## 🛠️ Installation

### Local Development:

1. **Clone and Setup**
   ```bash
   QUICK_SETUP.bat
   ```

2. **Configure Environment**
   - Edit `deploy_package/backend/.env`
   - Set database credentials
   - Generate JWT_SECRET:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```

3. **Create Database**
   ```sql
   CREATE DATABASE sera_inventory;
   ```

4. **Start Servers**
   ```bash
   START_BOTH_SERVERS.bat
   ```

5. **Access Application**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000
   - API Health: http://localhost:5000/api/health

### cPanel Deployment:

1. **Create Package**
   ```bash
   PACKAGE_FOR_CPANEL.bat
   ```

2. **Upload to cPanel**
   - Upload `sera_cpanel_package.zip`
   - Extract in `public_html`

3. **Follow Installation Guide**
   - Read `INSTALLATION_GUIDE.txt`
   - Configure database
   - Setup Node.js app
   - Build frontend

4. **Detailed Instructions**
   - See `CPANEL_DEPLOYMENT_GUIDE.md`

---

## 📚 Documentation

### Deployment:
- `DEPLOYMENT_SUMMARY.md` - Overview and checklist
- `CPANEL_DEPLOYMENT_GUIDE.md` - Detailed cPanel setup
- `INSTALLATION_GUIDE.txt` - Step-by-step instructions

### Security:
- `SECURITY_AUDIT_2024.md` - Full security audit
- `SECURITY_FIXES_APPLIED.md` - Applied security fixes
- `SECURITY_QUICK_REFERENCE.md` - Security best practices

### Features:
- `FEATURE_PUBLIC_SEARCH.md` - Public search documentation
- `SEARCH_ENHANCEMENTS.md` - Search feature details

### Troubleshooting:
- `FIX_NETWORK_ERRORS.md` - Fix connection issues
- `README_START_HERE.md` - Quick troubleshooting

---

## 🔧 Configuration

### Backend Environment Variables:
```env
# Server
PORT=5000
NODE_ENV=production

# Database
DB_HOST=localhost
DB_USER=your_user
DB_PASSWORD=your_password
DB_NAME=sera_inventory

# Security
JWT_SECRET=your_32_char_secret
JWT_EXPIRE=7d

# URLs
CLIENT_URL=https://yourdomain.com
SERVER_URL=https://yourdomain.com

# Payment
CHAPA_SECRET_KEY=your_chapa_key

# Telegram (Optional)
TELEGRAM_BOT_TOKEN=your_bot_token
```

### Frontend Environment Variables:
```env
NEXT_PUBLIC_API_URL=https://yourdomain.com/api
```

---

## 🧪 Testing

### Test Backend:
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "Server is running"
}
```

### Test Public Search:
```bash
curl http://localhost:5000/api/public/categories
```

### Test Frontend:
Open http://localhost:3000 in browser

---

## 📊 Database Migrations

Run migrations after deployment:
```bash
node run_public_shop_migration.js
```

Or manually import from `database/migrations/`:
- `add_advanced_pos_fields.sql`
- `add_agents_support.sql`
- `add_broadcast_views.sql`
- `add_public_shop_info.sql`

---

## 🎯 Default Credentials

After setup, create admin user through registration or SQL:
```sql
INSERT INTO users (name, email, password, role_id, status) 
VALUES ('Admin', 'admin@sera.com', '$2a$10$...', 1, 'active');
```

---

## 🔄 Updates and Maintenance

### Update Dependencies:
```bash
cd deploy_package/backend && npm update
cd client && npm update
```

### Backup Database:
```bash
mysqldump -u user -p sera_inventory > backup.sql
```

### Monitor Logs:
- Backend: Check console output
- Frontend: Check browser console
- Database: Check MySQL logs

---

## 🐛 Troubleshooting

### Backend won't start:
- Check `.env` file exists
- Verify database connection
- Check port 5000 is available
- Review error messages

### Frontend shows network errors:
- Verify backend is running
- Check API URL in `.env.local`
- Test API endpoint directly

### Database errors:
- Verify database exists
- Check credentials
- Run migrations
- Check MySQL is running

### Build fails:
- Check Node.js version
- Clear `node_modules`
- Run `npm install` again
- Check for syntax errors

---

## 📞 Support

### Documentation:
- Check `/docs` folder
- Read markdown files in root
- Review code comments

### Common Issues:
- See `FIX_NETWORK_ERRORS.md`
- See `README_START_HERE.md`
- Check GitHub issues (if applicable)

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

---

## 📄 License

Proprietary - All rights reserved

---

## 🎉 Credits

Developed for Sera Inventory Management
- Backend: Node.js, Express, MySQL
- Frontend: Next.js, React, Tailwind CSS
- Security: Helmet, bcrypt, JWT
- Payments: Chapa
- Notifications: Telegram Bot API

---

## 📈 Version History

### v1.0.0 (December 2024)
- Initial release
- Public product search
- Location-based finder
- Security enhancements
- cPanel deployment ready

---

**Ready to deploy? Run `DEPLOY_MENU.bat` to get started!**
