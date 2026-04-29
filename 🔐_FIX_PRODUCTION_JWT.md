# 🔐 Fix Production JWT_SECRET Error

## The Problem

Your production server at `sera-inventory.com` won't start because:
```
❌ JWT_SECRET (should be at least 32 characters)
❌ JWT_SECRET (using default/example value - CHANGE THIS!)
```

## The Solution

You need to update the `.env` file on your production server with a strong JWT_SECRET.

## Step 1: Generate a Secure JWT_SECRET

Run this command on your local machine:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Example output:**
```
7e655054eb8f0fb561acc610255e82b183bded79f3da1d8218017f30531ebeb9
```

**Copy this value!** You'll need it in the next step.

## Step 2: Update Production .env File

### Option A: Via cPanel File Manager

1. **Login to cPanel**
2. **Go to File Manager**
3. **Navigate to:** `public_html/backend/`
4. **Find:** `.env` file
5. **Right-click → Edit**
6. **Find the line:**
   ```env
   JWT_SECRET=CHANGE_THIS_MINIMUM_32_CHARACTERS
   ```
7. **Replace with your generated secret:**
   ```env
   JWT_SECRET=7e655054eb8f0fb561acc610255e82b183bded79f3da1d8218017f30531ebeb9
   ```
8. **Save the file**

### Option B: Via SSH

```bash
# Connect to server
ssh your-username@sera-inventory.com

# Navigate to backend
cd ~/public_html/backend

# Generate new secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Edit .env file
nano .env

# Update JWT_SECRET line with the generated value
# Press Ctrl+X, then Y, then Enter to save
```

### Option C: Via cPanel Terminal

1. **Go to cPanel → Terminal**
2. **Run:**
```bash
cd ~/public_html/backend
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
3. **Copy the output**
4. **Edit .env:**
```bash
nano .env
```
5. **Update JWT_SECRET**
6. **Save:** Ctrl+X, Y, Enter

## Step 3: Verify .env File

Your production `.env` should look like this:

```env
# Server Configuration
PORT=5000
NODE_ENV=production

# Database Configuration
DB_HOST=localhost
DB_USER=your_cpanel_db_user
DB_PASSWORD=your_db_password
DB_NAME=your_db_name
DB_PORT=3306

# JWT Configuration (MUST BE 32+ CHARACTERS!)
JWT_SECRET=7e655054eb8f0fb561acc610255e82b183bded79f3da1d8218017f30531ebeb9
JWT_EXPIRE=7d

# URLs
CLIENT_URL=https://sera-inventory.com
SERVER_URL=https://sera-inventory.com

# Optional Services
CHAPA_SECRET_KEY=your_chapa_key
TELEGRAM_BOT_TOKEN=your_telegram_token
ENABLE_TELEGRAM_POLLING=false
```

## Step 4: Restart Node.js App

1. **Go to cPanel**
2. **Find:** "Setup Node.js App" or "Node.js Selector"
3. **Click:** Your application
4. **Click:** "Restart" button
5. **Wait:** 10-15 seconds

## Step 5: Verify It's Working

Test the health endpoint:
```
https://sera-inventory.com/api/health
```

Should return:
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "..."
}
```

## Common Issues

### Issue: Can't find .env file
**Location:** `public_html/backend/.env`

If it doesn't exist, create it with the template above.

### Issue: File permissions
```bash
chmod 600 ~/public_html/backend/.env
```

### Issue: Still getting error after restart
1. Check .env file was saved correctly
2. Verify JWT_SECRET is at least 32 characters
3. Check Node.js app logs in cPanel
4. Try stopping and starting (not just restart)

## Security Notes

⚠️ **IMPORTANT:**
- Never share your JWT_SECRET
- Never commit .env to git
- Use different secrets for dev/production
- Keep .env file permissions at 600

## Quick Fix Script

If you have SSH access, run this:

```bash
cd ~/public_html/backend

# Backup current .env
cp .env .env.backup

# Generate new secret and update .env
NEW_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
sed -i "s/JWT_SECRET=.*/JWT_SECRET=$NEW_SECRET/" .env

# Verify
grep JWT_SECRET .env

# Restart app
touch tmp/restart.txt
```

## Summary

1. ✅ Generate secure JWT_SECRET (32+ characters)
2. ✅ Update production `.env` file
3. ✅ Restart Node.js app
4. ✅ Test health endpoint
5. ✅ Should work now!

---

**After fixing JWT_SECRET, your backend will start and the 404 errors will be fixed!**
