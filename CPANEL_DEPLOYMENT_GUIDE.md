# cPanel Deployment Guide

## 🚀 Quick Deployment Steps

### 1. Prepare Files
```bash
# Build frontend
cd client
npm run build

# Create deployment package
cd ..
node create_deploy_package.js
```

### 2. Upload to cPanel
1. **Upload** `deploy_package.zip` to cPanel File Manager
2. **Extract** in your domain folder (e.g., `public_html`)
3. **Set permissions** 755 for folders, 644 for files

### 3. Database Setup
1. **Create MySQL database** in cPanel
2. **Import** `deploy_package/database/schema.sql`
3. **Run migration**: `node run_public_shop_migration.js`

### 4. Environment Configuration
Create `.env` file in backend folder:
```env
NODE_ENV=production
PORT=3000

# Database (from cPanel)
DB_HOST=localhost
DB_USER=your_cpanel_db_user
DB_PASSWORD=your_strong_password
DB_NAME=your_database_name

# Security
JWT_SECRET=your_super_strong_64_character_secret_key_here_change_this
JWT_EXPIRE=7d

# URLs
CLIENT_URL=https://yourdomain.com
SERVER_URL=https://yourdomain.com

# Telegram (optional)
TELEGRAM_BOT_TOKEN=your_bot_token_from_botfather

# Email (optional)
SMTP_HOST=mail.yourdomain.com
SMTP_USER=noreply@yourdomain.com
SMTP_PASS=your_email_password
EMAIL_FROM=noreply@yourdomain.com
```

### 5. Frontend Configuration
Update `client/.env.local`:
```env
NEXT_PUBLIC_API_URL=https://yourdomain.com/api
```

### 6. Start Application
```bash
# Install dependencies
cd backend
npm install

# Start server
npm start
```

### 7. Test Everything
- ✅ Visit your domain
- ✅ Test login/register
- ✅ Test search page: `/search`
- ✅ Test shop settings: `/settings/shop`

## 🔒 Security Checklist

- [ ] Strong JWT secret (64+ characters)
- [ ] Strong database password
- [ ] HTTPS enabled
- [ ] Remove debug logs
- [ ] Set proper file permissions
- [ ] Enable rate limiting
- [ ] Hide .env files

## 🐛 Troubleshooting

### API 404 Errors
- Check `.htaccess` file exists
- Verify API routes are working
- Check server logs

### Database Connection
- Verify DB credentials
- Check if database exists
- Run migration script

### Frontend Issues
- Clear browser cache
- Check console for errors
- Verify API_URL is correct

## 📁 File Structure After Deployment
```
public_html/
├── backend/
│   ├── server.js
│   ├── package.json
│   └── .env
├── frontend/
│   └── (Next.js build files)
├── .htaccess
└── index.html
```

## ⚡ Performance Tips
- Enable gzip compression
- Use CDN for static files
- Enable browser caching
- Optimize images
- Minify CSS/JS

Your app will be live at: `https://yourdomain.com` 🎉