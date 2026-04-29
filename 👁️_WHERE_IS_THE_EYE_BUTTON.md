# 👁️ Where to Find the Eye Button

## Location: POS Page

The eye button appears on **every product card** in the POS page.

## Step-by-Step Guide

### 1. Go to POS Page
- Login to your shop account
- Click "POS" or "Point of Sale" from the menu
- Or navigate to: `https://sera-inventory.com/pos`

### 2. Look at Product Cards
You'll see a grid of product cards that look like this:

```
┌─────────────────────────────┐
│ Laptop              👁️ ←──┐ │  Eye button is HERE
│ ELECTRONICS            │ │  (top-right corner)
│                        │ │
│ 15,000 ETB            │ │
│ Stock: 5    💗 3      │ │
│                        │ │
│ [ADD TO CART]         │ │
└─────────────────────────────┘
```

### 3. Eye Button Position
- **Location**: Top-right corner of each product card
- **Size**: Small icon button
- **Colors**:
  - 🟢 **Green eye** = Product is PUBLIC (visible in search)
  - ⚪ **Gray eye** = Product is PRIVATE (hidden from search)

## Visual Example

### Before Deployment (Current):
```
┌─────────────────────────────┐
│ Laptop                      │
│ ELECTRONICS                 │
│                             │
│ 15,000 ETB                  │
│ Stock: 5    💗 3            │
└─────────────────────────────┘
```

### After Deployment (New):
```
┌─────────────────────────────┐
│ Laptop              👁️      │ ← Eye button added here!
│ ELECTRONICS                 │
│                             │
│ 15,000 ETB                  │
│ Stock: 5    💗 3            │
└─────────────────────────────┘
```

## How to Use

### 1. Click the Eye Button
- Click once to toggle visibility
- No need to save - it updates automatically

### 2. Watch the Color Change
- **Green eye** 👁️ = Public (everyone can see in search)
- **Gray eye** 👁️ = Private (only you see in POS)

### 3. See the Notification
When you click, you'll see a toast message:
- ✅ "Product is now visible in public search"
- ✅ "Product hidden from public search"

## Screenshot Guide

### Full POS Page Layout:
```
┌─────────────────────────────────────────────────────────┐
│  SERA POS                    [Dashboard] [Returns] [⚙️]  │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  🔍 Search products...                                   │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐             │
│  │ Product1 │  │ Product2 │  │ Product3 │             │
│  │      👁️  │  │      👁️  │  │      👁️  │  ← Eye buttons
│  │ 500 ETB  │  │ 300 ETB  │  │ 800 ETB  │             │
│  └──────────┘  └──────────┘  └──────────┘             │
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐             │
│  │ Product4 │  │ Product5 │  │ Product6 │             │
│  │      👁️  │  │      👁️  │  │      👁️  │  ← Eye buttons
│  │ 200 ETB  │  │ 600 ETB  │  │ 400 ETB  │             │
│  └──────────┘  └──────────┘  └──────────┘             │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

## What Each State Means

### 🟢 Green Eye (Public)
- ✅ Product appears in public search
- ✅ Customers can find it on search page
- ✅ Product is discoverable
- ✅ You can still sell it in POS

### ⚪ Gray Eye (Private)
- ❌ Product hidden from public search
- ❌ Customers cannot find it
- ✅ You can still see it in POS
- ✅ You can still sell it in POS

## Testing After Deployment

### Test 1: Check if Button Appears
1. Go to POS page
2. Look at top-right corner of product cards
3. You should see eye icon on each card

### Test 2: Toggle Visibility
1. Click the eye icon
2. Watch it change color
3. See toast notification appear

### Test 3: Verify Public Search
1. Make a product private (gray eye)
2. Open public search in incognito window
3. Search for that product
4. It should NOT appear in results

### Test 4: Verify POS Access
1. Make a product private
2. Stay on POS page
3. Product should still be visible
4. You can still add it to cart

## Troubleshooting

### "I don't see the eye button"
**Solution:**
1. Make sure you deployed the frontend
2. Clear browser cache (Ctrl+Shift+R)
3. Check if you're on the POS page (not dashboard)
4. Verify `client/out/` was uploaded to `public_html/`

### "Eye button doesn't do anything"
**Solution:**
1. Check browser console (F12) for errors
2. Verify backend files were uploaded
3. Run the database migration SQL
4. Restart Node.js app in cPanel

### "Button is there but no color change"
**Solution:**
1. Check if database column exists
2. Run: `DESCRIBE products;` in phpMyAdmin
3. Should see `is_public` column
4. If not, run the migration SQL

## Quick Reference

| What You See | What It Means | What Happens |
|--------------|---------------|--------------|
| 🟢 Green Eye | Public | Appears in search |
| ⚪ Gray Eye | Private | Hidden from search |
| Click Eye | Toggle | Changes visibility |
| Toast Message | Confirmation | Update successful |

## Navigation Path

```
Login → Dashboard → POS → See Product Cards → Eye Button (top-right)
```

Or directly:
```
https://sera-inventory.com/pos
```

## Important Notes

1. **Only shop owners see the eye button**
   - Public users don't see it
   - Only appears in POS page

2. **Button appears on ALL products**
   - Every product card has one
   - No exceptions

3. **Works immediately**
   - No page refresh needed
   - Updates in real-time

4. **Persistent**
   - Setting is saved to database
   - Survives page refresh
   - Survives logout/login

## Summary

**Where**: POS page → Product cards → Top-right corner
**What**: Small eye icon button
**Colors**: Green (public) or Gray (private)
**Action**: Click to toggle visibility
**Effect**: Shows/hides product in public search
