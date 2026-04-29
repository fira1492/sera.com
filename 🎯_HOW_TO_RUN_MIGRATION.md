# 🗄️ How to Run Database Migration on Production

## The Problem
You're getting these errors:
```
Unknown column 'city' in 'SELECT'
Unknown column 's.is_public' in 'WHERE'
```

This means the database columns don't exist yet on production.

---

## ✅ Solution: Run SQL in cPanel phpMyAdmin

### Step 1: Open phpMyAdmin
1. Log into cPanel at `https://sera-inventory.com/cpanel`
2. Find and click **phpMyAdmin** (usually under "Databases" section)
3. Select your database (probably `serainve_sera_inventory` or similar)

### Step 2: Run the SQL
1. Click the **SQL** tab at the top
2. Open the file: `🗄️_RUN_THIS_SQL_IN_PHPMYADMIN.sql`
3. Copy ALL the SQL code from that file
4. Paste it into the SQL query box in phpMyAdmin
5. Click **Go** button

### Step 3: Verify
You should see success messages like:
```
✓ 7 rows affected
✓ Indexes created
```

---

## 🎉 What This Does

Adds these columns to your `shops` table:
- `address` - Shop street address
- `city` - City name (for filtering)
- `latitude` - GPS latitude
- `longitude` - GPS longitude  
- `phone` - Contact phone number
- `is_public` - Whether shop appears in public search
- `opening_hours` - Business hours text

---

## 🔄 After Running Migration

1. **Restart your Node.js app** in cPanel (Setup Node.js App → Restart)
2. **Clear browser cache** or use incognito mode
3. **Test the search page**: https://sera-inventory.com/search
4. **Set your shop location**: Go to Dashboard → Shop Settings → Use Current Location

---

## ❓ Troubleshooting

### If you get "column already exists" errors:
✅ That's OK! It means some columns were already added. The migration is safe to run multiple times.

### If you get "table doesn't exist" errors:
❌ Wrong database selected. Make sure you selected the correct database in phpMyAdmin.

### If search still doesn't work after migration:
1. Check Node.js app is running in cPanel
2. Clear browser cache completely
3. Check browser console for new errors
4. Make sure `.htaccess` file exists in public_html with API routing rules

---

## 📝 Alternative: Run via SSH (Advanced)

If you have SSH access:

```bash
cd ~/backend
node run_public_shop_migration.js
```

This will automatically run the migration using your `.env` database credentials.

---

## ✅ How to Know It Worked

After running the SQL, test these URLs in your browser:

1. **Cities endpoint**: https://sera-inventory.com/api/public/cities
   - Should return: `{"cities": []}`  (empty at first, until shops set their city)

2. **Categories endpoint**: https://sera-inventory.com/api/public/categories
   - Should return: `{"categories": [...]}`  (list of product categories)

3. **Search page**: https://sera-inventory.com/search
   - Should load without 404 errors in console

---

## 🎯 Next Steps After Migration

1. **Make your shop public**:
   - Login to dashboard
   - Go to Shop Settings
   - Toggle "Make shop visible in public search"
   - Click "Use Current Location" to set GPS coordinates
   - Fill in address, city, phone number
   - Save changes

2. **Test public search**:
   - Open https://sera-inventory.com/search (without logging in)
   - Search for your products
   - Your shop should appear in results

---

Need help? Check the browser console for errors and share them.
