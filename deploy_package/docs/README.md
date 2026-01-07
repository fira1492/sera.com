# Sera Grocery Inventory Management System

A complete, modern, and secure web application for managing grocery shop inventory with a subscription-based model.

## 🌟 Features

### Admin Dashboard
- **Analytics**: Total shops, MAU, revenue, churn rate
- **Payment Toggle**: Enable/disable subscription requirements
- **User Management**: Ban/activate users
- **Broadcast Messages**: Send announcements to all clients
- **Activity Logs**: Track all system activities

### Shop Owner Features
- **Inventory Management**: Add, edit, delete products
- **Stock Alerts**: Low stock and expiry notifications
- **Sales Analytics**: Revenue charts and top-selling products
- **Staff Management**: Add cashiers and inventory managers
- **Multi-role Support**: Different permissions for staff

### POS System
- **Fast Checkout**: Quick product search and cart management
- **Multiple Payment Methods**: Cash, card, mobile money
- **Receipt Generation**: Print or view digital receipts
- **Real-time Inventory Updates**: Stock automatically updated

## 🛠️ Technology Stack

### Backend
- Node.js + Express
- MySQL Database
- JWT Authentication
- bcrypt Password Hashing
- Rate Limiting & Security Headers

### Frontend
- Next.js 14 (React)
- Tailwind CSS
- Recharts (Analytics)
- Axios (API calls)
- React Hot Toast (Notifications)

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- MySQL (v8 or higher)
- npm or yarn

### Backend Setup

1. Navigate to server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Update `.env` with your MySQL credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=sera_inventory
JWT_SECRET=your_secret_key
```

5. Import database schema:
```bash
mysql -u root -p < database/schema.sql
```

6. Create admin password hash:
```bash
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('admin123', 10).then(hash => console.log(hash));"
```

7. Update the admin user in database with the hashed password.

8. Start backend server:
```bash
npm run dev
```

Server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Update `.env.local` if needed:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

4. Start development server:
```bash
npm run dev
```

Application will run on `http://localhost:3000`

## 🚀 Deployment

### Hosting Options
- **Frontend**: Vercel, Netlify, Render
- **Backend**: Render, Railway, Heroku, VPS (DigitalOcean, Linode)
- **Database**: MySQL from hosting provider or managed service

### Production Build

**Backend**:
```bash
cd server
npm start
```

**Frontend**:
```bash
cd client
npm run build
npm start
```

### Environment Variables (Production)
Update your hosting platform with:
- Database credentials
- JWT secret (generate new secure key)
- Client URL for CORS
- Set `NODE_ENV=production`

## 👥 Default Users

After setup, you can login with:

- **Admin**: admin@sera.com / admin123
- Create shop owners through registration

## 📱 User Roles

1. **Admin**: Full system control
2. **Shop Owner**: Manage shop, inventory, staff
3. **Cashier**: Access POS only
4. **Inventory Manager**: Manage products only

## 🔒 Security Features

- JWT authentication
- Password hashing (bcrypt)
- Rate limiting
- CORS protection
- Input validation
- SQL injection prevention
- Role-based access control
- Session management

## 📊 Database Schema

- **users**: User accounts
- **roles**: User roles
- **shops**: Shop information
- **products**: Product catalog
- **inventory**: Stock tracking
- **sales**: Sales records
- **sale_items**: Sale line items
- **broadcasts**: Admin announcements
- **settings**: System settings
- **activity_logs**: Audit trail

## 🎨 UI Features

- Modern gradient design
- Responsive mobile-first layout
- Smooth animations
- Toast notifications
- Modal dialogs
- Charts and analytics
- Print-friendly receipts

## 📞 Support

For issues or questions, contact your system administrator.

## 📄 License

Proprietary - All rights reserved

---

**Developed with ❤️ for modern grocery businesses**
