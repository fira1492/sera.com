# Deployment Guide

## Quick Deployment Steps

### 1. Prepare the Project

**Create deployment package**:
```bash
# Remove node_modules
rm -rf server/node_modules client/node_modules client/.next

# Create zip file
zip -r sera-inventory.zip . -x "*.git*" "node_modules/*" ".next/*"
```

### 2. Backend Deployment (Node.js Hosting)

#### Option A: Render / Railway / Heroku

1. **Create new Web Service**
2. **Set Build Command**: `cd server && npm install`
3. **Set Start Command**: `cd server && npm start`
4. **Add Environment Variables**:
   ```
   DB_HOST=your_mysql_host
   DB_USER=your_mysql_user
   DB_PASSWORD=your_mysql_password
   DB_NAME=sera_inventory
   DB_PORT=3306
   JWT_SECRET=generate_random_secure_string
   JWT_EXPIRE=7d
   CLIENT_URL=https://your-frontend-url.com
   NODE_ENV=production
   PORT=5000
   ```

5. **Import Database**:
   - Use hosting provider's MySQL service
   - Import `server/database/schema.sql`
   - Create admin user with hashed password

#### Option B: Traditional Hosting (cPanel/Plesk)

1. **Upload Files**: 
   - Upload `server` folder to your hosting
   - Place outside public_html for security

2. **Setup Node.js App**:
   - Create Node.js application in hosting panel
   - Set entry point: `server.js`
   - Set Node version: 18.x

3. **Install Dependencies**:
   ```bash
   npm install
   ```

4. **Configure Environment**:
   - Create `.env` file with production values

5. **Setup MySQL**:
   - Create database via cPanel/Plesk
   - Import schema file
   - Update `.env` with DB credentials

6. **Start Application**:
   - Use hosting panel to start/restart app
   - Or use PM2: `pm2 start server.js`

### 3. Frontend Deployment

#### Option A: Vercel (Recommended)

1. **Connect GitHub Repository** or upload code
2. **Framework Preset**: Next.js
3. **Root Directory**: `client`
4. **Build Command**: `npm run build`
5. **Install Command**: `npm install`
6. **Environment Variables**:
   ```
   NEXT_PUBLIC_API_URL=https://your-backend-url.com/api
   ```
7. **Deploy**: Click Deploy button

#### Option B: Netlify

1. **Create New Site**
2. **Build settings**:
   - Base directory: `client`
   - Build command: `npm run build`
   - Publish directory: `client/.next`
3. **Environment Variables**: Same as Vercel
4. **Deploy**

#### Option C: Static Hosting (cPanel)

1. **Build locally**:
   ```bash
   cd client
   npm run build
   ```

2. **Export static files**:
   - Next.js requires server, so better use Vercel

### 4. Database Setup

**For Managed MySQL** (Recommended):

1. Create database on provider (PlanetScale, Railway, etc.)
2. Get connection string
3. Import schema:
   ```bash
   mysql -h host -u user -p db_name < server/database/schema.sql
   ```

**Create Admin User**:
```sql
-- Generate hash first
-- Run: node -e "require('bcryptjs').hash('your_password', 10).then(console.log)"

UPDATE users 
SET password = 'your_bcrypt_hash' 
WHERE email = 'admin@sera.com';
```

### 5. SSL Certificate

- **Vercel/Netlify**: Auto SSL ✅
- **Render/Railway**: Auto SSL ✅
- **Traditional Hosting**: Enable Let's Encrypt in cPanel

### 6. Post-Deployment

1. **Test Login**: Try admin and shop owner accounts
2. **Test Payment Toggle**: Enable/disable in admin panel
3. **Create Test Shop**: Register new shop owner
4. **Add Products**: Test inventory management
5. **Process Sale**: Test POS system
6. **Check Analytics**: Verify charts and stats

### 7. Monitoring

- Check application logs
- Monitor error rates
- Track response times
- Setup alerts for downtime

## Common Issues

**CORS Errors**:
- Update `CLIENT_URL` in backend `.env`
- Verify CORS settings in `server.js`

**Database Connection Failed**:
- Check DB credentials
- Verify DB host is accessible
- Check firewall rules

**JWT Errors**:
- Ensure JWT_SECRET is set
- Check token expiry settings

**Build Errors**:
- Clear node_modules and reinstall
- Check Node.js version compatibility

## Backup Strategy

**Database**:
```bash
# Automated daily backups
mysqldump -u user -p sera_inventory > backup_$(date +%Y%m%d).sql
```

**Files**:
- Regular backups of uploaded files
- Version control with Git

## Scaling

**Backend**:
- Use PM2 cluster mode
- Add load balancer
- Scale horizontally

**Database**:
- Connection pooling (already configured)
- Read replicas for analytics
- Caching with Redis

**Frontend**:
- CDN for static assets (Vercel does this)
- Image optimization

## Support

For deployment assistance:
1. Check logs first
2. Verify environment variables
3. Test API endpoints with Postman
4. Review error messages

---

**Need Help?** Contact your system administrator or hosting provider support.
