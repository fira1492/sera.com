# ✅ YOUR ACTUAL BACKEND URL CONFIGURATION

## 🌐 CORRECT BACKEND URL

Based on your `.env.local` file:

```
Frontend: https://sera-inventory.com
Backend API: https://sera-inventory.com/api
```

---

## 📱 FOR ANDROID APP

Update the Android Studio prompts with this configuration:

```kotlin
// data/remote/ApiConfig.kt
package com.sera.inventory.data.remote

object ApiConfig {
    // ✅ YOUR ACTUAL BACKEND URL
    const val BASE_URL = "https://sera-inventory.com/"
    const val TIMEOUT_SECONDS = 30L
    
    // API Endpoints (all start with "api/")
    object Endpoints {
        // Auth
        const val LOGIN = "api/auth/login"
        const val REGISTER = "api/auth/register"
        const val VERIFY_OTP = "api/auth/verify-otp"
        const val RESEND_OTP = "api/auth/resend-otp"
        const val PROFILE = "api/auth/profile"
        
        // Products
        const val PRODUCTS = "api/products"
        const val PRODUCT_SEARCH = "api/products/search"
        
        // Sales
        const val SALES = "api/sales"
        const val SALES_TODAY = "api/sales/today"
        
        // Shop
        const val SHOPS = "api/shops"
        const val SHOPS_PUBLIC = "api/shops/public"
        
        // Analytics
        const val ANALYTICS_DASHBOARD = "api/analytics/dashboard"
        const val ANALYTICS_SALES = "api/analytics/sales"
    }
}
```

---

## 🔧 GRADLE BUILD CONFIG

```gradle
android {
    defaultConfig {
        // ✅ YOUR ACTUAL BACKEND URL
        buildConfigField "String", "BASE_URL", "\"https://sera-inventory.com/\""
        buildConfigField "String", "API_PREFIX", "\"api/\""
    }
}
```

---

## 🌍 FULL API EXAMPLES

With your actual URL, API calls will be:

```
Login:          https://sera-inventory.com/api/auth/login
Register:       https://sera-inventory.com/api/auth/register
Get Products:   https://sera-inventory.com/api/products
Create Sale:    https://sera-inventory.com/api/sales
Get Dashboard:  https://sera-inventory.com/api/analytics/dashboard
```

---

## ✅ REPLACE IN ALL ANDROID PROMPTS

In all 5 Android Studio prompt files, replace:

```
❌ OLD (WRONG):
const val BASE_URL = "https://sera-inventory.com/backend/"

✅ NEW (CORRECT):
const val BASE_URL = "https://sera-inventory.com/"
```

All endpoints already have "api/" prefix, so they will work correctly:
- `api/auth/login` → `https://sera-inventory.com/api/auth/login` ✅
- `api/products` → `https://sera-inventory.com/api/products` ✅
- `api/sales` → `https://sera-inventory.com/api/sales` ✅

---

## 🚀 READY TO USE

Your backend is hosted on:
- **Domain**: sera-inventory.com
- **Frontend**: https://sera-inventory.com (Next.js static files)
- **Backend API**: https://sera-inventory.com/api (Node.js + Express)
- **Database**: MySQL on cPanel

The Android app will connect to the same backend API that your web app uses!
