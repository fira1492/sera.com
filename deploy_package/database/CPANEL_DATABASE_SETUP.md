# 🔧 CPANEL DATABASE SETUP - STEP BY STEP

## ⚠️ ISSUE FIXED
The original `schema.sql` tried to create the database, but cPanel doesn't allow this via SQL.
You must create the database through cPanel's interface first.

---

## ✅ CORRECT STEPS FOR CPANEL

### **STEP 1: Create Database via cPanel Interface** (3 minutes)

1. **Login to cPanel**
   - Go to: https://your-cpanel-url.com
   - Use your cPanel credentials

2. **Navigate to MySQL® Databases**
   - Find in the "Databases" section
   - Click on "MySQL® Databases"

3. **Create New Database**
   - Under "Create New Database"
   - Database Name: `inventory` (cPanel will add prefix like `cpses_sepct9i605_inventory`)
   - Click **"Create Database"**
   - Note the full database name shown (you'll need this)

4. **Create MySQL User**
   - Scroll to "MySQL Users" section
   - Username: `admin` (will become `cpses_sepct9i605_admin`)
   - Password: **Create a STRONG password** (save it!)
   - Click **"Create User"**
   - Note the full username

5. **Add User to Database**
   - Scroll to "Add User To Database"
   - User: Select the user you just created
   - Database: Select the database you just created
   - Click **"Add"**
   
6. **Set Privileges**
   - Check **"ALL PRIVILEGES"**
   - Click **"Make Changes"**

7. **Note Your Credentials** ✍️
   ```
   Database Name: cpses_sepct9i605_inventory
   Database User: cpses_sepct9i605_admin
   Database Password: [your-strong-password]
   Database Host: localhost
   ```

---

### **STEP 2: Import Schema via phpMyAdmin** (2 minutes)

1. **Open phpMyAdmin**
   - In cPanel, click on "phpMyAdmin"
   - Or find it in the "Databases" section

2. **Select Your Database**
   - On the left sidebar, click on your database
   - (e.g., `cpses_sepct9i605_inventory`)

3. **Import Schema**
   - Click the **"Import"** tab at the top
   - Click **"Choose File"**
   - Select: `schema_cpanel.sql` ⭐ (NOT schema.sql)
   - **Format:** SQL
   - Click **"Go"** at the bottom

4. **Verify Success** ✓
   - You should see: "Import has been successfully finished"
   - Click on your database name in the left sidebar
   - You should see **14 tables**:
     ```
     ✓ activity_logs
     ✓ agents
     ✓ broadcasts
     ✓ commissions
     ✓ inventory
     ✓ otp_codes
     ✓ products
     ✓ return_items
     ✓ returns
     ✓ roles
     ✓ sale_items
     ✓ sales
     ✓ settings
     ✓ shops
     ✓ transactions
     ✓ users
     ```

---

### **STEP 3: Create Admin User** (2 minutes)

**Option A: Using phpMyAdmin (Quick)**

1. In phpMyAdmin, click on the `users` table
2. Click "Insert" tab
3. Fill in:
   - `name`: System Admin
   - `email`: admin@sera.com
   - `password`: (leave blank for now)
   - `role_id`: 1
   - `status`: active
4. Click "Go"

**Then update the password:**
1. Use the generate-hash.js script locally to create a hashed password:
   ```bash
   cd c:\Users\FIRA\Desktop\sera.com\server
   node generate-hash.js
   ```
2. Copy the generated hash
3. In phpMyAdmin, find the admin user in `users` table
4. Edit the row and paste the hash in the `password` field
5. Save

**Option B: Using SQL (Recommended)**

You'll need to generate the password hash first. I'll create a script for you below.

---

## 📝 FILES TO USE

### ✅ **USE THIS FILE for cPanel:**
```
deploy_package/database/schema_cpanel.sql
```

### ❌ **DO NOT USE:**
```
deploy_package/database/schema.sql (original - has CREATE DATABASE)
```

---

## 🔐 UPDATE YOUR .ENV FILE

After creating the database, update your backend `.env` file with the credentials:

```env
DB_HOST=localhost
DB_USER=cpses_sepct9i605_admin
DB_PASSWORD=your-strong-password-here
DB_NAME=cpses_sepct9i605_inventory
```

**IMPORTANT:** Use the FULL names with the cPanel prefix (cpses_sepct9i605_)

---

## ⚠️ COMMON ISSUES & FIXES

### Issue: "Table already exists"
**Solution:** 
- Drop all tables first (be careful!)
- Or use `IF NOT EXISTS` (already in schema_cpanel.sql)

### Issue: "Foreign key constraint fails"
**Solution:**
- Import in order (schema_cpanel.sql is already ordered correctly)
- Ensure all parent tables exist before child tables

### Issue: "Access denied"
**Solution:**
- Verify user has ALL PRIVILEGES on the database
- Check username/password in .env file
- Ensure you're using the full prefixed names

---

## ✅ VERIFICATION CHECKLIST

After importing, verify:

- [ ] Database created with cPanel prefix
- [ ] User created with ALL PRIVILEGES
- [ ] 14 tables imported successfully
- [ ] `roles` table has 4 default roles
- [ ] `settings` table has default settings
- [ ] No import errors in phpMyAdmin
- [ ] .env file updated with correct credentials

---

## 🎯 NEXT STEP

After database setup is complete:

**Continue to:** Backend Deployment (Phase 2)
- Upload backend files to cPanel
- Create .env file with database credentials
- Setup Node.js application
- Install dependencies
- Start the backend

**Reference:** See `FINAL_DEPLOYMENT_CHECKLIST.md` Phase 2

---

## 📞 NEED HELP?

If you see any errors:
1. Copy the full error message
2. Check which step failed
3. Verify all credentials are correct
4. Ensure database name includes cPanel prefix

---

**Created:** December 30, 2025  
**Status:** ✅ Ready to use  
**File to import:** `schema_cpanel.sql`
