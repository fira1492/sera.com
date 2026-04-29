# 📱 WEBSITE TO APP CONVERSION - PART 2: DASHBOARD & POS

## 4. 📊 DASHBOARD PAGE (dashboard/page.js)

**Purpose**: Main control center for shop owners

### Layout Structure:

**Desktop**: Sidebar (left) + Main Content (right)
**Mobile**: Bottom Navigation + Hamburger Menu

### Sidebar (Desktop) - 256px width:

**Top Section**:
- Shop logo (if available) or "SERA" text
- Collapse button (Menu/X icon)

**Shop Switcher** (if multiple shops):
- Current shop card with logo/initial
- Dropdown showing all shops
- "Add New Shop" button (emerald, dashed border)

**Navigation Links**:
1. **Core Actions** section:
   - POS (ShoppingCart icon - purple)
   - Add Product (Plus icon - indigo)
   - Returns (RotateCcw icon - emerald)
   - Sales History (FileText icon)
   - Profit Analytics (TrendingUp icon - indigo)
   - Announcements (Megaphone icon) - with red badge if unread

2. **Management** section (Shop Owner/Admin only):
   - Subscription (CreditCard icon)
   - Add Staff (Users icon - indigo)
   - Telegram (Send icon)
   - Receipt Designer (Edit icon)
   - Shop Settings (Settings icon - emerald)

**Bottom Section**:
- Theme toggle + Language selector
- User profile card:
  - Avatar circle (first letter of name)
  - Name and role
  - Logout button (rose color)

### Header (Sticky):
- Shop logo/name
- Subscription status badge (if trial/expired)
- Search bar (desktop)
- Notification bell
- User menu (mobile)

### Main Content:

**Subscription Banner** (if trial/expired):
- Warning message with days remaining
- "Upgrade Now" button
- Dismissible

**Stats Cards** (4 cards in grid):
1. **Today's Revenue**
   - DollarSign icon (emerald)
   - Large number with ETB
   - Percentage change from yesterday

2. **Today's Orders**
   - ShoppingCart icon (blue)
   - Number of sales
   - Comparison to yesterday

3. **Today's Profit**
   - TrendingUp icon (purple)
   - Profit amount
   - Profit margin percentage

4. **Low Stock Items**
   - AlertTriangle icon (amber)
   - Number of items
   - "View All" link

**Charts Section** (2 columns):
1. **Daily Revenue Chart** (Line chart)
   - Last 7 days
   - Gradient fill under line
   - Hover tooltips

2. **Top Products** (Bar chart)
   - Top 5 selling products
   - Horizontal bars
   - Product names and quantities

**Quick Actions** (3 cards):
1. **Low Stock Alert**
   - List of products below threshold
   - Red warning badges
   - "Restock" buttons

2. **Expired Products**
   - Products past expiry date
   - Orange warning
   - "Remove" buttons

3. **Inventory Forecast**
   - AI predictions for stock needs
   - Days until stockout
   - "Order Now" suggestions

**Products Table**:
- Search bar with filters
- Columns: Image, Name, Category, Price, Stock, Actions
- Actions: Edit (pencil), Delete (trash), Visibility toggle (eye)
- Pagination

**Staff Management** (Shop Owner only):
- Staff list with cards
- Name, email, role, status
- Actions: Ban/Activate, Delete

### Modals:

1. **Add/Edit Product Modal**:
   - Name, Category, Price, Purchase Price
   - Supplier, Barcode, Description
   - Quantity, Low Stock Threshold
   - Expiry Date, Image URL
   - Save/Cancel buttons

2. **Add Staff Modal**:
   - Name, Email, Password
   - Role dropdown (Cashier/Manager)
   - Add button

3. **Broadcasts Modal**:
   - List of announcements
   - Type badges (info/warning/error)
   - Date and message
   - Close button

4. **Create Shop Modal**:
   - Shop name
   - Business type dropdown
   - Create button

5. **Offline Queue Modal**:
   - List of pending sales
   - Sync individual button
   - Sync all button
   - Clear queue button

**Mobile App Equivalent**:
- Bottom Tab Navigation:
  - Home (Dashboard)
  - POS
  - Products
  - Analytics
  - More (Settings)
- Floating Action Button for quick actions
- Swipe gestures for navigation
- Pull to refresh

---

## 5. 🛒 POS PAGE (pos/page.js)

**Purpose**: Point of Sale for processing transactions

### Layout:

**Desktop**: 2-column layout (Products left, Cart right)
**Mobile**: Single column with tabs

### Header:
- Shop logo/name
- Online/Offline status indicator (green/red dot)
- Pending sync count (if offline sales exist)
- "Sync Data" button (emerald, pulsing if pending)
- "Connect Printer" button
- Dashboard link
- Returns button (amber)
- Theme toggle + Language selector
- Logout button

### Left Column - Products (Desktop) / Tab 1 (Mobile):

**Search Bar**:
- Search icon
- Input field: "Search products..."
- Filters button

**Product Grid**:
- Cards in 2-3 columns (responsive)
- Each card shows:
  - Product image (or placeholder)
  - Name
  - Category badge
  - Price (large, bold)
  - Stock status badge (green/red)
  - Visibility toggle (eye icon)
  - Add to cart button (plus icon)

### Right Column - Cart (Desktop) / Tab 2 (Mobile):

**Cart Header**:
- "Shopping Cart" title
- Item count badge
- Clear cart button

**Cart Items**:
- List of selected products
- Each item shows:
  - Name
  - Price per unit
  - Quantity controls (minus/plus buttons)
  - Subtotal
  - Remove button (trash icon)

**Customer Loyalty** (if enabled):
- Phone number input
- "Lookup Customer" button
- Customer info card (if found):
  - Name
  - Loyalty tier
  - Discount percentage
  - Points balance

**Payment Section**:
- Payment method selector:
  - Cash (default)
  - Card
  - Mobile Money
- Discount input field
- Summary:
  - Subtotal
  - Discount (if any)
  - Total (large, bold, gradient text)

**Checkout Button**:
- Full width
- Gradient background (indigo to purple)
- "Complete Sale" text
- Loading spinner when processing

### Modals:

1. **Receipt Modal**:
   - Sale ID
   - Date and time
   - Cashier name
   - Items list with quantities and prices
   - Subtotal, Discount, Total
   - "Print Receipt" button
   - "New Sale" button
   - "Close" button

2. **Printer Setup Modal**:
   - Bluetooth printer option
   - USB printer option
   - Auto-print toggle
   - Test print button
   - Connection status

3. **Offline Queue Modal**:
   - List of pending sales
   - Each with:
     - Offline ID
     - Date/time
     - Total amount
     - Item count
   - "Sync" button per sale
   - "Sync All" button
   - "Clear Queue" button

### Features:

**Offline Mode**:
- Automatic detection
- Sales saved to local storage
- Queue counter in header
- Auto-sync when online

**Printer Integration**:
- Bluetooth thermal printer support
- USB printer support
- Auto-print option
- Custom receipt templates

**Customer Loyalty**:
- Phone lookup
- Automatic discount application
- Points tracking
- Tier badges

**Product Visibility**:
- Toggle public visibility
- Eye icon (visible) / EyeOff icon (hidden)
- Affects public search results

**Mobile App Equivalent**:
- Native camera for barcode scanning
- NFC payment support
- Bluetooth printer pairing
- Offline-first architecture
- Background sync
- Push notifications for low stock

---

