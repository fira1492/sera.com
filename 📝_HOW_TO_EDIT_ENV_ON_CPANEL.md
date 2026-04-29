# 📝 How to Edit .env File on cPanel

## Method 1: cPanel File Manager (Easiest)

### Step 1: Open File Manager
1. Login to cPanel
2. Click "File Manager"
3. Navigate to: `/public_html/backend/`

### Step 2: Find .env File
1. Look for `.env` file
2. If you don't see it, click "Settings" (top right)
3. Check "Show Hidden Files (dotfiles)"
4. Click "Save"

### Step 3: Edit .env File
1. Right-click on `.env`
2. Click "Edit"
3. Add this line at the bottom:
   ```
   CLIENT_URL=https://sera-inventory.com
   ```
4. Click "Save Changes"

### Step 4: Restart Backend
1. Go to cPanel → Node.js App
2. Click "Restart"
3. Done!

---

## Method 2: cPanel Node.js App Environment Variables

### Step 1: Open Node.js App
1. Login to cPanel
2. Click "Setup Node.js App"
3. Click on your app

### Step 2: Add Environment Variable
1. Scroll down to "Environment variables"
2. Click "Add Variable"
3. Name: `CLIENT_URL`
4. Value: `https://sera-inventory.com`
5. Click "Save"

### Step 3: Restart
1. Click "Restart" button
2. Done!

---

## Method 3: SSH (Advanced)

If you have SSH access:

```bash
# Connect to server
ssh username@sera-inventory.com

# Navigate to backend
cd public_html/backend

# Edit .env file
nano .env

# Add this line:
CLIENT_URL=https://sera-inventory.com

# Save: Ctrl + X, then Y, then Enter

# Restart backend
pm2 restart all
```

---

## What to Add to .env

Add these lines if missing:

```env
# Frontend URL
CLIENT_URL=https://sera-inventory.com

# Backend URL (if not set)
SERVER_URL=https://sera-inventory.com

# Make sure these exist too:
NODE_ENV=production
JWT_SECRET=your_existing_secret_here
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=sera_inventory
```

---

## After Editing

1. **Save the file**
2. **Restart Node.js app** in cPanel
3. **Run security scan again** in admin dashboard
4. **Score should be 100/100!**

---

## Important Notes

- ⚠️ Never upload `.env` to Git/GitHub
- ⚠️ Keep `.env` file secure (contains passwords)
- ⚠️ Always restart backend after editing `.env`
- ⚠️ Use cPanel File Manager if you don't have SSH

---

## Troubleshooting

### Can't Find .env File?
- Enable "Show Hidden Files" in File Manager settings
- File might be named `.env.example` - rename it to `.env`

### Changes Not Working?
- Make sure you restarted the Node.js app
- Check if file saved properly
- Verify no typos in variable names

### Backend Won't Start?
- Check for syntax errors in .env
- Make sure no spaces around `=` sign
- Example: `CLIENT_URL=https://sera-inventory.com` ✅
- Wrong: `CLIENT_URL = https://sera-inventory.com` ❌

---

**Recommended Method**: Use cPanel File Manager (Method 1)  
**Time**: 2 minutes  
**Difficulty**: Easy
