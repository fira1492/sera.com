# 🚀 Quick Start with XAMPP

## Step 1: Start XAMPP

1. Open **XAMPP Control Panel**
2. Start **Apache** (for phpMyAdmin)
3. Start **MySQL** (for database)

Both should show green "Running" status.

## Step 2: Import Database

### Option A: Using phpMyAdmin (Recommended)

1. Open your browser and go to: **http://localhost/phpmyadmin**

2. Click on **"SQL"** tab at the top

3. Copy the entire contents of this file:
   `server/database/setup-local.sql`

4. Paste it into the SQL query box

5. Click **"Go"** button at the bottom

6. You should see: "Database sera_inventory created successfully!"

### Option B: Using Import Feature

1. Go to **http://localhost/phpmyadmin**

2. Click **"Import"** tab

3. Click **"Choose File"** and select:
   `C:/Users/FIRA/Desktop/sera.com/server/database/setup-local.sql`

4. Click **"Import"** button at the bottom

5. Wait for success message

## Step 3: Verify Database

In phpMyAdmin:
- You should see **`sera_inventory`** database in the left sidebar
- Click on it to see all tables (users, products, sales, etc.)
- You should have 10 tables created

## Step 4: Update Backend Configuration

The default XAMPP MySQL settings should work:
- Host: `localhost`
- Port: `3306`
- User: `root`
- Password: (empty by default)

Your `server/.env` file should already have these defaults!

## Step 5: Start Backend Server

Open a terminal in the project folder:

```bash
cd server
npm run dev
```

You should see:
```
✅ Database connected successfully
🚀 Server running on port 5000
```

## Step 6: Start Frontend Server

Open a **NEW terminal**:

```bash
cd client
npm run dev
```

You should see:
```
✓ Ready in 2.5s
○ Local: http://localhost:3000
```

## Step 7: Open the Application

Go to your browser: **http://localhost:3000**

## 🔐 Login Credentials

### Admin Account
- Email: **admin@sera.com**
- Password: **admin123**

### Demo Shop Owner
- Email: **owner@demo.com**
- Password: **demo123**

## ✅ What You Get

The database includes:
- ✅ Admin user ready to login
- ✅ Demo shop owner account
- ✅ "Demo Grocery Store" with 5 sample products:
  - Milk, Bread, Eggs, Rice, Cooking Oil
- ✅ Inventory stock levels set
- ✅ All system settings configured

## 🔧 Troubleshooting

### XAMPP MySQL Won't Start
- Check if another MySQL is running
- Stop any other MySQL services
- Try changing MySQL port in XAMPP config

### Cannot Connect to Database
- Ensure XAMPP MySQL is running (green in control panel)
- Database should be `sera_inventory`
- Default password is empty for XAMPP

### Backend Error "Database connection failed"
- Check `server/.env` has correct MySQL credentials
- Default XAMPP: user=root, password=(empty)

## 📱 Testing the System

1. **Login as Admin** (admin@sera.com / admin123)
   - View dashboard statistics
   - Toggle payment requirement ON/OFF
   - Send a broadcast message
   - Check activity logs

2. **Login as Shop Owner** (owner@demo.com / demo123)
   - See the 5 demo products
   - Add a new product
   - Add a staff member (Cashier)
   - View sales analytics

3. **Test POS System**
   - From shop owner dashboard, click "Open POS"
   - Search for products
   - Add items to cart
   - Complete a sale
   - View receipt

---

**Ready to go!** Your grocery inventory system is now running locally with XAMPP! 🎉
