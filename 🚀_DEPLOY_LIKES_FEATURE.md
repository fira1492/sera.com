# 🚀 Deploy Product Likes Feature

## Step 1: Run Database Migration

1. Open phpMyAdmin on your cPanel
2. Select your database (sera_inventory)
3. Go to SQL tab
4. Copy and paste this SQL:

```sql
-- Create product_likes table
CREATE TABLE IF NOT EXISTS product_likes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    user_identifier VARCHAR(255) NOT NULL COMMENT 'Can be user_id or session_id for anonymous users',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_like (product_id, user_identifier),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_product_id (product_id),
    INDEX idx_user_identifier (user_identifier)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add like_count column to products table (if not exists)
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS like_count INT DEFAULT 0 COMMENT 'Cached count of likes';

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_like_count ON products(like_count);
```

4. Click "Go" to execute

## Step 2: Build Frontend

```bash
cd client
npm run build
```

This creates the `client/out/` folder with updated files.

## Step 3: Upload to cPanel

Upload these files from `client/out/` to your cPanel `public_html/`:

- `search.html` (updated with like functionality)
- `_next/` folder (updated JavaScript bundles)

## Step 4: Test

1. Go to https://sera-inventory.com/search.html
2. Search for products
3. Click the heart button on a product
4. Heart should turn red and like count should increase
5. Refresh the page and search again
6. Your likes should still be there (persisted)

## What Changed?

### Frontend Changes:
- Heart button now calls backend API
- Like count updates in real-time
- Likes persist across page refreshes
- Each anonymous user gets unique identifier

### Backend Changes:
- Already deployed! The like endpoints were added earlier:
  - `POST /api/public/products/:productId/like`
  - `GET /api/public/products/like-status`

### Database Changes:
- New `product_likes` table tracks who liked what
- `like_count` column on products for performance

## Troubleshooting

**Likes not saving?**
- Check browser console for errors
- Verify database migration ran successfully
- Check that backend is running

**Like count not showing?**
- Make sure products have `like_count` column
- Run the ALTER TABLE command again

**Likes reset after refresh?**
- Check if localStorage is enabled in browser
- Try in different browser/incognito mode

## Done! 🎉

Your product like system is now fully functional with:
- ✅ Real-time updates
- ✅ Anonymous user support
- ✅ Persistent likes
- ✅ Like count display
- ✅ Error handling
