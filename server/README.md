# Sera Inventory Backend

Backend API for the Grocery Shop Inventory Management System.

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and update the values:
```bash
cp .env.example .env
```

Update these settings:
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` - Your MySQL credentials
- `JWT_SECRET` - A random secure string
- `CLIENT_URL` - Frontend URL (e.g., http://localhost:3000)

### 3. Setup Database
Run the SQL schema file in your MySQL database:
```bash
mysql -u root -p < database/schema.sql
```

Or import via MySQL Workbench/phpMyAdmin.

### 4. Create Admin User
After running the schema, you need to hash the admin password. Run this Node.js script:

```javascript
const bcrypt = require('bcryptjs');
const password = 'admin123'; // Change this
bcrypt.hash(password, 10).then(hash => console.log(hash));
```

Then update the admin user in the database with the hashed password.

### 5. Start Server
Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get current user profile

### Admin (Admin role required)
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/payment-setting` - Get payment requirement status
- `PUT /api/admin/toggle-payment` - Toggle payment requirement
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:userId/status` - Update user status
- `POST /api/admin/broadcasts` - Send broadcast message
- `GET /api/admin/broadcasts` - Get broadcasts
- `GET /api/admin/logs` - Get activity logs

### Shop Management
- `GET /api/shop/details` - Get shop details
- `GET /api/shop/staff` - Get shop staff (Owner only)
- `POST /api/shop/staff` - Add staff member (Owner only)
- `PUT /api/shop/subscription` - Update subscription

### Products
- `GET /api/products` - Get all products
- `POST /api/products` - Add product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `GET /api/products/low-stock` - Get low stock items
- `GET /api/products/expiring` - Get expiring items
- `GET /api/products/categories` - Get categories

### Sales
- `POST /api/sales` - Create sale (POS)
- `GET /api/sales` - Get sales history
- `GET /api/sales/:id` - Get sale details
- `GET /api/sales/analytics` - Get sales analytics

## Security Features
- JWT authentication
- Password hashing with bcrypt
- Rate limiting
- Helmet.js security headers
- CORS protection
- Input validation
- SQL injection prevention (prepared statements)
- Role-based access control

## Default Roles
1. Admin - Super administrator
2. Shop Owner - Business owner
3. Cashier - Sales staff
4. Inventory Manager - Stock management staff
