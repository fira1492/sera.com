# ✅ CORRECT ANDROID API FORMAT

## 🌐 YOUR ACTUAL API CONFIGURATION

Based on your `.env.local` and `api.js`:

```
Frontend ENV: NEXT_PUBLIC_API_URL=https://sera-inventory.com/api
Website calls: https://sera-inventory.com/api/auth/login
```

---

## 📱 CORRECT ANDROID CONFIGURATION

### Option 1: Base URL with /api (RECOMMENDED)

```kotlin
// ApiConfig.kt
object ApiConfig {
    const val BASE_URL = "https://sera-inventory.com/api/"  // ← Note the trailing slash!
    
    object Endpoints {
        // NO "api/" prefix - it's already in BASE_URL
        const val LOGIN = "auth/login"              // ← NO leading slash!
        const val REGISTER = "auth/register"
        const val VERIFY_OTP = "auth/verify-otp"
        const val PRODUCTS = "products"
        const val SALES = "sales"
    }
}

// Result: https://sera-inventory.com/api/ + auth/login
//       = https://sera-inventory.com/api/auth/login ✅
```

### Option 2: Base URL without /api

```kotlin
// ApiConfig.kt
object ApiConfig {
    const val BASE_URL = "https://sera-inventory.com/"
    
    object Endpoints {
        // WITH "api/" prefix
        const val LOGIN = "api/auth/login"          // ← WITH api/ prefix
        const val REGISTER = "api/auth/register"
        const val VERIFY_OTP = "api/auth/verify-otp"
        const val PRODUCTS = "api/products"
        const val SALES = "api/sales"
    }
}

// Result: https://sera-inventory.com/ + api/auth/login
//       = https://sera-inventory.com/api/auth/login ✅
```

---

## 🔧 RETROFIT INTERFACE (CORRECT)

```kotlin
interface ApiService {
    
    // Using Option 1 (BASE_URL includes /api/)
    @POST("auth/login")  // ← NO leading slash, NO api/ prefix
    suspend fun login(@Body request: LoginRequest): Response<AuthResponse>
    
    @GET("products")
    suspend fun getProducts(): Response<ProductsResponse>
    
    @GET("sales")
    suspend fun getSales(): Response<SalesResponse>
}
```

---

## ⚠️ COMMON MISTAKES

### ❌ WRONG - Double /api/
```kotlin
const val BASE_URL = "https://sera-inventory.com/api/"
const val LOGIN = "api/auth/login"  // ← WRONG!
// Result: https://sera-inventory.com/api/api/auth/login ❌
```

### ❌ WRONG - Leading slash
```kotlin
const val BASE_URL = "https://sera-inventory.com/api/"
const val LOGIN = "/auth/login"  // ← WRONG! Leading slash
// Retrofit may strip /api/ and result in: https://sera-inventory.com/auth/login ❌
```

### ❌ WRONG - Missing trailing slash
```kotlin
const val BASE_URL = "https://sera-inventory.com/api"  // ← No trailing slash
const val LOGIN = "auth/login"
// May result in: https://sera-inventory.com/apiauth/login ❌
```

### ✅ CORRECT
```kotlin
const val BASE_URL = "https://sera-inventory.com/api/"  // ← With trailing slash
const val LOGIN = "auth/login"  // ← No leading slash
// Result: https://sera-inventory.com/api/auth/login ✅
```

---

## 🧪 TEST YOUR API

Create a test to verify the URL is correct:

```kotlin
@Test
fun testApiUrl() {
    val retrofit = Retrofit.Builder()
        .baseUrl(ApiConfig.BASE_URL)
        .build()
    
    val request = retrofit.create(ApiService::class.java)
        .login(LoginRequest("test@test.com", "password"))
    
    // Print the actual URL
    println("API URL: ${request.request().url}")
    // Should print: https://sera-inventory.com/api/auth/login
}
```

---

## 🔍 DEBUG IN ANDROID

Add logging interceptor to see actual URLs:

```kotlin
val loggingInterceptor = HttpLoggingInterceptor().apply {
    level = HttpLoggingInterceptor.Level.BODY
}

val okHttpClient = OkHttpClient.Builder()
    .addInterceptor(loggingInterceptor)
    .build()

val retrofit = Retrofit.Builder()
    .baseUrl(ApiConfig.BASE_URL)
    .client(okHttpClient)
    .addConverterFactory(GsonConverterFactory.create())
    .build()
```

Check Logcat for:
```
--> POST https://sera-inventory.com/api/auth/login
```

If you see:
- `https://sera-inventory.com/api/api/auth/login` → Remove api/ from endpoint
- `https://sera-inventory.com/auth/login` → Add /api/ to BASE_URL
- `https://sera-inventory.com/apiauth/login` → Add trailing slash to BASE_URL

---

## ✅ FINAL CORRECT CONFIGURATION

```kotlin
// data/remote/ApiConfig.kt
package com.sera.inventory.data.remote

object ApiConfig {
    // ✅ CORRECT: With /api/ and trailing slash
    const val BASE_URL = "https://sera-inventory.com/api/"
    const val TIMEOUT_SECONDS = 30L
    
    object Endpoints {
        // ✅ CORRECT: No leading slash, no api/ prefix
        const val LOGIN = "auth/login"
        const val REGISTER = "auth/register"
        const val VERIFY_OTP = "auth/verify-otp"
        const val RESEND_OTP = "auth/resend-otp"
        const val PROFILE = "auth/profile"
        
        const val PRODUCTS = "products"
        const val PRODUCT_BY_ID = "products/{id}"
        const val PRODUCT_SEARCH = "products/search"
        
        const val SALES = "sales"
        const val SALES_TODAY = "sales/today"
        
        const val SHOPS = "shops"
        const val SHOPS_PUBLIC = "shops/public"
        
        const val ANALYTICS_DASHBOARD = "analytics/dashboard"
    }
}
```

```kotlin
// data/remote/ApiService.kt
interface ApiService {
    
    @POST("auth/login")  // ✅ No leading slash
    suspend fun login(@Body request: LoginRequest): Response<AuthResponse>
    
    @POST("auth/register")
    suspend fun register(@Body request: RegisterRequest): Response<AuthResponse>
    
    @GET("products")
    suspend fun getProducts(): Response<ProductsResponse>
    
    @GET("sales")
    suspend fun getSales(): Response<SalesResponse>
}
```

---

## 🎯 SUMMARY

**Your correct API format:**
```
Base URL:  https://sera-inventory.com/api/
Endpoints: auth/login, products, sales (no leading slash)
Result:    https://sera-inventory.com/api/auth/login ✅
```

This matches exactly how your website calls the API!
