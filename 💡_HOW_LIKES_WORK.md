# 💡 How Product Likes Work - Visual Guide

## The Complete Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    USER VISITS SEARCH PAGE                   │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  Frontend checks localStorage for userIdentifier             │
│  - Found? Use it                                             │
│  - Not found? Create new: anon_1234567890_abc123xyz          │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  User searches for products                                  │
│  GET /api/public/search?query=phone                          │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  Backend returns products with like_count                    │
│  [                                                           │
│    { id: 1, name: "iPhone", like_count: 42 },               │
│    { id: 2, name: "Samsung", like_count: 15 }               │
│  ]                                                           │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  Frontend loads like status for these products               │
│  GET /api/public/products/like-status?                       │
│      productIds=1,2&userIdentifier=anon_123                  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  Backend checks product_likes table                          │
│  Returns: { likedProducts: [1] }  // User liked product 1   │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  Frontend displays products:                                 │
│  - Product 1: ❤️ (red heart) - 42 likes                     │
│  - Product 2: 🤍 (gray heart) - 15 likes                    │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  USER CLICKS HEART ON PRODUCT 2                              │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  Frontend: Optimistic Update (INSTANT)                       │
│  - Heart turns red ❤️                                        │
│  - Like count: 15 → 16                                       │
│  - Save to localStorage                                      │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  Frontend calls backend API                                  │
│  POST /api/public/products/2/like                            │
│  Body: { userIdentifier: "anon_123..." }                     │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  Backend checks product_likes table                          │
│  - Already liked? Remove like                                │
│  - Not liked? Add like                                       │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  Database Operations:                                        │
│  1. INSERT INTO product_likes (product_id, user_identifier)  │
│     VALUES (2, 'anon_123...')                                │
│  2. UPDATE products SET like_count = like_count + 1          │
│     WHERE id = 2                                             │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  Backend returns success                                     │
│  { success: true, liked: true, likeCount: 16 }               │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  Frontend confirms update                                    │
│  - UI already updated (optimistic)                           │
│  - If error: Rollback to previous state                      │
└─────────────────────────────────────────────────────────────┘
```

## Database Structure

```
┌─────────────────────────────────────────────────────────────┐
│                      PRODUCTS TABLE                          │
├─────────────────────────────────────────────────────────────┤
│ id  │ name      │ price │ ... │ like_count                  │
├─────┼───────────┼───────┼─────┼─────────────────────────────┤
│ 1   │ iPhone    │ 50000 │ ... │ 42                          │
│ 2   │ Samsung   │ 30000 │ ... │ 16                          │
│ 3   │ Laptop    │ 80000 │ ... │ 8                           │
└─────────────────────────────────────────────────────────────┘
                              ↓
                    (Foreign Key: product_id)
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                   PRODUCT_LIKES TABLE                        │
├─────────────────────────────────────────────────────────────┤
│ id │ product_id │ user_identifier      │ created_at         │
├────┼────────────┼──────────────────────┼────────────────────┤
│ 1  │ 1          │ anon_123...          │ 2024-01-15 10:30   │
│ 2  │ 1          │ anon_456...          │ 2024-01-15 11:00   │
│ 3  │ 2          │ anon_123...          │ 2024-01-15 12:00   │
│ 4  │ 1          │ anon_789...          │ 2024-01-15 13:00   │
└─────────────────────────────────────────────────────────────┘

UNIQUE CONSTRAINT: (product_id, user_identifier)
→ Prevents same user from liking same product twice
```

## User Identification

```
┌─────────────────────────────────────────────────────────────┐
│                    ANONYMOUS USER                            │
├─────────────────────────────────────────────────────────────┤
│ Browser localStorage:                                        │
│   userIdentifier: "anon_1704123456789_x7k9m2p"              │
│                                                              │
│ Format: anon_[timestamp]_[random]                            │
│                                                              │
│ Persists across:                                             │
│   ✅ Page refreshes                                          │
│   ✅ Browser restarts                                        │
│   ✅ Different pages on same site                            │
│                                                              │
│ Different for:                                               │
│   ❌ Different browsers                                      │
│   ❌ Incognito mode                                          │
│   ❌ Different devices                                       │
└─────────────────────────────────────────────────────────────┘
```

## Like/Unlike Flow

```
USER CLICKS HEART (Not Liked → Liked)
═══════════════════════════════════════
Frontend:
  1. favorites: [] → [2]
  2. localStorage: Save [2]
  3. UI: Gray heart → Red heart
  4. like_count: 15 → 16

Backend:
  1. Check: product_id=2, user=anon_123 exists? NO
  2. INSERT INTO product_likes
  3. UPDATE products SET like_count = like_count + 1
  4. Return: { liked: true, likeCount: 16 }

Result: ❤️ 16 likes


USER CLICKS HEART AGAIN (Liked → Not Liked)
═══════════════════════════════════════════
Frontend:
  1. favorites: [2] → []
  2. localStorage: Save []
  3. UI: Red heart → Gray heart
  4. like_count: 16 → 15

Backend:
  1. Check: product_id=2, user=anon_123 exists? YES
  2. DELETE FROM product_likes
  3. UPDATE products SET like_count = like_count - 1
  4. Return: { liked: false, likeCount: 15 }

Result: 🤍 15 likes
```

## Error Handling

```
┌─────────────────────────────────────────────────────────────┐
│  User clicks heart                                           │
│  Frontend: Optimistic update (heart turns red)               │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  API call fails (network error, server error, etc.)          │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│  Frontend: Automatic Rollback                                │
│  - Heart turns back to gray                                  │
│  - Like count reverts to original                            │
│  - localStorage reverts                                      │
│  - User sees error (optional)                                │
└─────────────────────────────────────────────────────────────┘
```

## Why This Design?

### Optimistic Updates
- **Instant feedback**: User sees change immediately
- **Better UX**: No waiting for server response
- **Feels fast**: Even on slow connections

### Anonymous Support
- **No login required**: Lower barrier to entry
- **More engagement**: Users can like without account
- **Privacy friendly**: No personal data collected

### Cached Like Count
- **Performance**: No COUNT(*) queries on every load
- **Scalability**: Fast even with millions of likes
- **Consistency**: Single source of truth

### Unique Constraint
- **Data integrity**: Prevents duplicate likes
- **Database level**: Can't be bypassed
- **Automatic**: No extra code needed

## Real-World Example

```
Scenario: 3 users like the same product

User A (anon_111):
  - Clicks heart on Product 1
  - product_likes: INSERT (1, anon_111)
  - products: like_count = 1

User B (anon_222):
  - Clicks heart on Product 1
  - product_likes: INSERT (1, anon_222)
  - products: like_count = 2

User C (anon_333):
  - Clicks heart on Product 1
  - product_likes: INSERT (1, anon_333)
  - products: like_count = 3

User A clicks again (unlike):
  - product_likes: DELETE (1, anon_111)
  - products: like_count = 2

Final state:
  - Product 1 has 2 likes
  - From User B and User C
  - User A's like was removed
```

## Summary

✅ **Fast**: Optimistic updates for instant feedback
✅ **Reliable**: Database-backed with error handling
✅ **Scalable**: Cached counts for performance
✅ **Simple**: No login required for users
✅ **Secure**: Unique constraints prevent abuse
✅ **Persistent**: Likes saved across sessions

The system is production-ready and fully functional! 🚀
