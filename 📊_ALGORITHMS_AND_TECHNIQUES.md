# 📊 Algorithms & Techniques Used in Sera Inventory System

## 1. Geospatial Algorithms

### Haversine Formula (Distance Calculation)

**Purpose**: Calculate distance between two GPS coordinates (latitude/longitude)

**Location**: `deploy_package/backend/controllers/publicController.js`

**Implementation**:
```sql
(6371 * acos(
    cos(radians(?)) * cos(radians(s.latitude)) *
    cos(radians(s.longitude) - radians(?)) +
    sin(radians(?)) * sin(radians(s.latitude))
)) as distance_km
```

**How it works**:
- Uses spherical trigonometry to calculate great-circle distance
- 6371 = Earth's radius in kilometers
- Takes user's coordinates and shop coordinates
- Returns distance in kilometers
- Used for radius-based search and sorting results by proximity

**Use Cases**:
- Find nearest shops within X km radius
- Sort search results by distance
- Display "X km away" to users
- Location-based product search

---

## 2. Time Series Forecasting

### Simple Moving Average (Inventory Prediction)

**Purpose**: Predict when products will run out of stock

**Location**: `deploy_package/backend/controllers/inventoryForecast.js`

**Implementation**:
```javascript
const dailyAverage = product.total_sold_14d / 14; // 14-day moving average
const daysUntilEmpty = Math.floor(product.current_stock / dailyAverage);
```

**How it works**:
- Analyzes sales data from last 14 days
- Calculates average daily sales rate
- Divides current stock by daily average
- Predicts days until stock runs out

**Alert Levels**:
- Critical: ≤ 3 days remaining
- Warning: ≤ 7 days remaining
- Caution: ≤ 14 days remaining
- Good: > 14 days remaining

**Use Cases**:
- Automatic restock alerts
- Inventory planning
- Prevent stockouts
- Optimize ordering schedules

---

## 3. Customer Loyalty Algorithm

### Visit-Based Discount System

**Purpose**: Reward repeat customers with automatic discounts

**Location**: `deploy_package/backend/controllers/customerLoyalty.js`

**Implementation**:
```javascript
const visits = purchaseCount[0].count || 0; // Count purchases in last 30 days
const loyaltyDiscount = visits >= 5 ? 5 : 0; // 5% off on 5th+ purchase
```

**How it works**:
- Tracks customer purchases in rolling 30-day window
- Automatically applies 5% discount after 5 purchases
- No manual intervention required
- Encourages repeat business

**Use Cases**:
- Customer retention
- Automatic loyalty rewards
- Increase repeat purchases
- Build customer relationships

---

## 4. Search & Ranking Algorithms

### Multi-Criteria Product Search

**Purpose**: Find products using multiple filters and ranking criteria

**Location**: `deploy_package/backend/controllers/publicController.js`

**Search Criteria**:
1. Text matching (product name, description, category)
2. Geographic proximity (distance from user)
3. Category filtering
4. City filtering
5. Stock availability
6. Public visibility status

**Ranking Logic**:
```javascript
// If location provided: Sort by distance (nearest first)
ORDER BY distance_km ASC, p.name ASC

// If no location: Sort alphabetically
ORDER BY p.name ASC
```

**SQL Injection Prevention**:
```javascript
const sanitizeForLike = (str) => {
    return str.replace(/[%_\\]/g, '\\$&'); // Escape LIKE wildcards
};
```

**Use Cases**:
- Public product search
- Shop discovery
- Location-based recommendations
- Category browsing

---

## 5. Like/Unlike System

### Toggle-Based Engagement Tracking

**Purpose**: Track product popularity and user preferences

**Location**: `deploy_package/backend/controllers/publicController.js`

**Implementation**:
```javascript
// Check if already liked
if (existing.length > 0) {
    // Unlike: Remove like and decrement counter
    DELETE FROM product_likes WHERE product_id = ? AND user_identifier = ?
    UPDATE products SET like_count = like_count - 1
} else {
    // Like: Add like and increment counter
    INSERT INTO product_likes (product_id, user_identifier)
    UPDATE products SET like_count = like_count + 1
}
```

**Features**:
- Toggle behavior (like/unlike)
- Atomic counter updates
- User identifier tracking (supports anonymous users)
- Prevents duplicate likes

**Use Cases**:
- Product popularity tracking
- User engagement metrics
- Trending products
- Social proof

---

## 6. Security Algorithms

### Password Hashing (bcrypt)

**Purpose**: Securely store user passwords

**Implementation**: bcrypt with salt rounds
- One-way hashing (cannot be reversed)
- Automatic salt generation
- Configurable work factor
- Industry-standard security

### JWT Token Authentication

**Purpose**: Stateless user authentication

**Features**:
- Token-based authentication
- Expiration handling (7 days default)
- Role-based access control
- Secure secret key

### Rate Limiting

**Purpose**: Prevent abuse and DDoS attacks

**Implementation**: Token bucket algorithm
- Limits requests per IP address
- Configurable time windows
- Automatic reset

---

## 7. Data Validation & Sanitization

### Input Validation

**Techniques Used**:
1. Type checking (parseInt, parseFloat)
2. Range validation (radius, limits)
3. SQL injection prevention
4. XSS prevention
5. LIKE wildcard escaping

**Example**:
```javascript
// Sanitize LIKE queries
const sanitizeForLike = (str) => {
    return str.replace(/[%_\\]/g, '\\$&');
};

// Validate numeric inputs
const radius = parseFloat(req.query.radius) || 10;
const limit = parseInt(req.query.limit) || 20;
```

---

## 8. Database Query Optimization

### Techniques Used:

1. **Indexed Columns**: is_public, city, latitude, longitude
2. **JOIN Optimization**: LEFT JOIN for optional data
3. **LIMIT Clauses**: Prevent excessive data retrieval
4. **Selective Columns**: Only fetch needed fields
5. **Aggregate Functions**: COUNT, SUM for statistics
6. **Conditional Queries**: Dynamic WHERE clauses

**Example**:
```sql
-- Efficient query with indexes
SELECT p.*, s.*, 
    (Haversine formula) as distance_km
FROM products p
JOIN shops s ON p.shop_id = s.id
WHERE s.is_public = TRUE  -- Indexed
AND s.city = ?            -- Indexed
HAVING distance_km <= ?
ORDER BY distance_km ASC
LIMIT 100
```

---

## 9. Caching Strategy

### Client-Side Caching:
- Recent searches stored in localStorage
- Reduces API calls
- Improves user experience
- Faster repeat searches

### Server-Side:
- Database connection pooling
- Prepared statements
- Query result optimization

---

## 10. Error Handling & Logging

### Graceful Degradation:
- Try-catch blocks on all async operations
- User-friendly error messages
- Detailed server logs
- HTTP status codes (400, 404, 500)

### Activity Logging:
- User actions tracked
- Security events logged
- Audit trail for compliance
- Debugging information

---

## Summary

The Sera Inventory System uses a combination of:

1. **Geospatial algorithms** for location-based features
2. **Time series analysis** for inventory forecasting
3. **Behavioral algorithms** for customer loyalty
4. **Search algorithms** with multi-criteria ranking
5. **Security algorithms** for data protection
6. **Optimization techniques** for performance
7. **Validation algorithms** for data integrity

All algorithms are designed for:
- ✅ Performance (fast queries, indexed data)
- ✅ Security (input validation, SQL injection prevention)
- ✅ Scalability (efficient queries, pagination)
- ✅ User Experience (relevant results, fast responses)
- ✅ Business Value (forecasting, loyalty, engagement)
