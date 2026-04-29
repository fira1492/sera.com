# 📱 WEBSITE TO APP CONVERSION - PART 3: SEARCH & OTHER PAGES

## 6. 🔍 PUBLIC SEARCH PAGE (search/page.js)

**Purpose**: Public product and shop discovery

### Header:
- Gradient background (indigo → purple → pink)
- "Find Products Near You" title
- "Discover local shops" subtitle
- "← Back to Home" link

### Search Section:

**Main Search Bar**:
- Large input field with Search icon
- "Search for products..." placeholder
- Search button (gradient)
- Filters button (with chevron)

**Recent Searches Dropdown**:
- Shows when input is focused
- Clock icon + "Recent Searches" header
- List of last 5 searches
- Click to search again

**Filters Panel** (collapsible):
1. **Category Dropdown**:
   - "All Categories" option
   - List with product counts

2. **City Dropdown**:
   - "All Cities" option
   - List with shop counts

3. **Location Button**:
   - "Use My Location" text
   - Navigation icon
   - Green when active

4. **Browse Shops Button**:
   - Store icon
   - Loads shop list

5. **Price Range**:
   - Min input
   - Max input
   - ETB label

6. **Search Radius Slider** (if location enabled):
   - 1-50 km range
   - Current value display

### View Modes:

**Products View** (default):
- Grid layout (1-3 columns responsive)
- Each product card shows:
  - Product image (or placeholder)
  - Name (bold, large)
  - Category badge (rounded pill)
  - Price (gradient text, 3xl)
  - Stock status badge (green/red)
  - Like count (if > 0)
  - Shop info:
    - Logo (if available)
    - Shop name
    - Address with MapPin icon
    - Phone with Phone icon
    - Distance (if location enabled)
  - Action buttons:
    - Like button (Heart icon, red when liked)
    - Share button (Share2 icon)
    - "View Shop" button
    - "Get Directions" button (gradient)

**Shops View**:
- Grid of shop cards
- Each shows:
  - Shop logo/initial
  - Shop name
  - Business type badge
  - Address
  - Phone
  - Product count
  - Distance (if location)
  - "View Products" button
  - "Get Directions" button

**Shop Products View**:
- Shows when clicking "View Shop"
- Header with shop name and "← Back" button
- Product grid (same as Products View)
- No "View Shop" button (already in shop)

### Sorting Options:
- Relevance (default)
- Price: Low to High
- Price: High to Low
- Distance (if location enabled)
- Name (A-Z)

### Features:

**Like System**:
- Anonymous user tracking
- Local storage + backend sync
- Heart icon fills when liked
- Like count display
- Optimistic updates

**Location Services**:
- Browser geolocation API
- Distance calculation
- Radius filtering
- "Near me" sorting

**Share Functionality**:
- Native share API (mobile)
- Clipboard fallback (desktop)
- Share product details

**Responsive Design**:
- Mobile: 1 column
- Tablet: 2 columns
- Desktop: 3 columns
- Sticky search bar

**Mobile App Equivalent**:
- Native map view with pins
- AR product preview
- Voice search
- Camera search (image recognition)
- Saved searches
- Favorites list
- Push notifications for price drops
- In-app navigation to shop

---

## 7. 📈 ANALYTICS PAGE (analytics/page.js)

**Purpose**: Detailed business insights

### Sections:

1. **Overview Cards**:
   - Total Revenue (all time)
   - Total Sales Count
   - Average Order Value
   - Total Profit

2. **Revenue Chart**:
   - Line chart
   - Daily/Weekly/Monthly toggle
   - Date range picker
   - Export button

3. **Sales by Category**:
   - Pie chart
   - Category breakdown
   - Percentage labels

4. **Top Products**:
   - Table with ranking
   - Product name, sales count, revenue
   - Trend indicators

5. **Sales by Payment Method**:
   - Bar chart
   - Cash, Card, Mobile Money

6. **Profit Margin Analysis**:
   - Product-wise profit margins
   - Color-coded (green = high, red = low)

7. **Customer Analytics** (if loyalty enabled):
   - New vs Returning
   - Top customers
   - Average purchase frequency

**Mobile App Equivalent**:
- Dashboard widgets
- Swipeable chart cards
- Export to PDF/Excel
- Scheduled reports via email

---

## 8. 🔄 RETURNS PAGE (returns/page.js)

**Purpose**: Process product returns and refunds

### Layout:

**Search Section**:
- Sale ID input
- Date range picker
- Customer phone input
- Search button

**Returns List**:
- Table/Cards showing:
  - Return ID
  - Original Sale ID
  - Date
  - Customer info
  - Items returned
  - Refund amount
  - Status badge (Pending/Approved/Rejected)
  - Actions (Approve/Reject)

**Process Return Modal**:
- Sale details
- Select items to return
- Quantity selector
- Reason dropdown
- Refund method
- Notes field
- Submit button

**Mobile App Equivalent**:
- Scan receipt barcode
- Camera for product condition
- Signature capture
- Instant refund processing

---

## 9. 💳 SUBSCRIPTION PAGE (subscription/page.js)

**Purpose**: Manage shop subscription

### Current Plan Card:
- Plan name (Free/Pro/Enterprise)
- Status badge
- Expiry date
- Days remaining
- Features list

### Available Plans:

**Free Plan**:
- 50 products
- 1 staff member
- Basic features
- "Current Plan" or "Downgrade" button

**Pro Plan** (500 ETB/month):
- 200 products
- 2 staff members
- Advanced features
- Telegram integration
- "Upgrade" button

**Enterprise Plan** (1500 ETB/month):
- Unlimited products
- Unlimited staff
- All features
- Priority support
- Custom branding
- "Upgrade" button

### Payment Section:
- Chapa payment integration
- Payment method selector
- Amount display
- "Pay Now" button

**Mobile App Equivalent**:
- In-app purchases
- Subscription management
- Auto-renewal toggle
- Payment history

---

## 10. ⚙️ SETTINGS PAGES

### Shop Settings (settings/shop/page.js):
- Shop name
- Business type
- Logo upload
- Phone
- Address (City, Region, Country)
- Location (Latitude, Longitude)
- Public visibility toggle
- Save button

### Receipt Designer (settings/receipt/page.js):
- Header text input
- Footer text input
- Logo toggle
- Font size selector
- Preview panel
- Save button

### Telegram Settings (settings/telegram/page.js):
- Bot token input
- Chat ID input
- Test connection button
- Enable/Disable toggle
- Notification preferences:
  - Low stock alerts
  - Daily reports
  - Sale notifications

**Mobile App Equivalent**:
- Native settings UI
- Image picker for logo
- Map picker for location
- Push notification settings

---

## 11. 👥 AGENT PAGE (agent/page.js)

**Purpose**: Agent dashboard for referral tracking

### Stats Cards:
- Total Referrals
- Active Shops
- Total Earnings
- Pending Payouts

### Referral Link:
- Unique referral code
- Copy button
- Share button
- QR code

### Referrals Table:
- Shop name
- Owner name
- Registration date
- Status
- Commission earned

### Earnings Chart:
- Monthly earnings
- Line chart
- Total display

**Mobile App Equivalent**:
- Share sheet integration
- QR code scanner
- Push notifications for new referrals

---

## 12. 👨‍💼 ADMIN PAGE (admin/page.js)

**Purpose**: System administration

### Sections:

1. **System Stats**:
   - Total Users
   - Total Shops
   - Total Products
   - Total Sales

2. **User Management**:
   - Search users
   - Ban/Activate
   - View details
   - Delete

3. **Shop Management**:
   - All shops list
   - Subscription status
   - Approve/Reject
   - View analytics

4. **Broadcast System**:
   - Create announcement
   - Type selector (info/warning/error)
   - Message input
   - Send to all button

5. **Security Dashboard**:
   - Attack detection
   - Blocked IPs
   - Security events log
   - Risk scores

6. **Analytics**:
   - Platform-wide stats
   - Revenue charts
   - User growth
   - Popular categories

7. **Controls**:
   - Enable/Disable agent system
   - Maintenance mode
   - System settings

**Mobile App Equivalent**:
- Admin-only app or section
- Push notifications for alerts
- Quick actions
- Real-time monitoring

---

