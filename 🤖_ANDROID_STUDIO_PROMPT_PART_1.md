# 🤖 ANDROID STUDIO AI PROMPT - PART 1: PROJECT SETUP

## PASTE THIS INTO ANDROID STUDIO AI / GEMINI

---

# CREATE SERA INVENTORY ANDROID APP

Create a complete Android native application for SERA Inventory retail management system.

## PROJECT CONFIGURATION

```gradle
// app/build.gradle
plugins {
    id 'com.android.application'
    id 'org.jetbrains.kotlin.android'
    id 'kotlin-kapt'
    id 'dagger.hilt.android.plugin'
    id 'kotlin-parcelize'
}

android {
    namespace 'com.sera.inventory'
    compileSdk 34

    defaultConfig {
        applicationId "com.sera.inventory"
        minSdk 24
        targetSdk 34
        versionCode 1
        versionName "1.0.0"
        
        buildConfigField "String", "BASE_URL", "\"https://sera-inventory.com/api/\""
        buildConfigField "String", "API_VERSION", "\"v1\""
    }

    buildTypes {
        release {
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
        debug {
            applicationIdSuffix ".debug"
            debuggable true
        }
    }

    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = '17'
    }

    buildFeatures {
        viewBinding true
        buildConfig true
        compose true
    }

    composeOptions {
        kotlinCompilerExtensionVersion '1.5.3'
    }
}

dependencies {
    // Core Android
    implementation 'androidx.core:core-ktx:1.12.0'
    implementation 'androidx.appcompat:appcompat:1.6.1'
    implementation 'com.google.android.material:material:1.11.0'
    implementation 'androidx.constraintlayout:constraintlayout:2.1.4'
    
    // Jetpack Compose
    implementation platform('androidx.compose:compose-bom:2023.10.01')
    implementation 'androidx.compose.ui:ui'
    implementation 'androidx.compose.ui:ui-graphics'
    implementation 'androidx.compose.ui:ui-tooling-preview'
    implementation 'androidx.compose.material3:material3'
    implementation 'androidx.activity:activity-compose:1.8.2'
    
    // Navigation
    implementation 'androidx.navigation:navigation-fragment-ktx:2.7.6'
    implementation 'androidx.navigation:navigation-ui-ktx:2.7.6'
    implementation 'androidx.navigation:navigation-compose:2.7.6'
    
    // Lifecycle
    implementation 'androidx.lifecycle:lifecycle-viewmodel-ktx:2.7.0'
    implementation 'androidx.lifecycle:lifecycle-livedata-ktx:2.7.0'
    implementation 'androidx.lifecycle:lifecycle-runtime-ktx:2.7.0'
    
    // Coroutines
    implementation 'org.jetbrains.kotlinx:kotlinx-coroutines-android:1.7.3'
    
    // Dependency Injection - Hilt
    implementation 'com.google.dagger:hilt-android:2.48.1'
    kapt 'com.google.dagger:hilt-compiler:2.48.1'
    
    // Networking - Retrofit
    implementation 'com.squareup.retrofit2:retrofit:2.9.0'
    implementation 'com.squareup.retrofit2:converter-gson:2.9.0'
    implementation 'com.squareup.okhttp3:okhttp:4.12.0'
    implementation 'com.squareup.okhttp3:logging-interceptor:4.12.0'
    
    // Local Database - Room
    implementation 'androidx.room:room-runtime:2.6.1'
    implementation 'androidx.room:room-ktx:2.6.1'
    kapt 'androidx.room:room-compiler:2.6.1'
    
    // DataStore (for preferences)
    implementation 'androidx.datastore:datastore-preferences:1.0.0'
    
    // Image Loading - Coil
    implementation 'io.coil-kt:coil-compose:2.5.0'
    
    // Barcode Scanner
    implementation 'com.google.mlkit:barcode-scanning:17.2.0'
    implementation 'androidx.camera:camera-camera2:1.3.1'
    implementation 'androidx.camera:camera-lifecycle:1.3.1'
    implementation 'androidx.camera:camera-view:1.3.1'
    
    // Bluetooth Printer
    implementation 'com.github.DantSu:ESCPOS-ThermalPrinter-Android:3.3.0'
    
    // Biometric
    implementation 'androidx.biometric:biometric:1.1.0'
    
    // Charts
    implementation 'com.github.PhilJay:MPAndroidChart:v3.1.0'
    
    // Permissions
    implementation 'com.google.accompanist:accompanist-permissions:0.32.0'
    
    // Testing
    testImplementation 'junit:junit:4.13.2'
    androidTestImplementation 'androidx.test.ext:junit:1.1.5'
    androidTestImplementation 'androidx.test.espresso:espresso-core:3.5.1'
}
```

---

## BACKEND CONNECTION CONFIGURATION

```kotlin
// data/remote/ApiConfig.kt
package com.sera.inventory.data.remote

object ApiConfig {
    const val BASE_URL = "https://sera-inventory.com/api/"
    const val TIMEOUT_SECONDS = 30L
    
    // API Endpoints
    object Endpoints {
        // Auth
        const val LOGIN = "api/auth/login"
        const val REGISTER = "api/auth/register"
        const val VERIFY_OTP = "api/auth/verify-otp"
        const val RESEND_OTP = "api/auth/resend-otp"
        const val FORGOT_PASSWORD = "api/auth/forgot-password"
        const val RESET_PASSWORD = "api/auth/reset-password"
        const val PROFILE = "api/auth/profile"
        
        // Products
        const val PRODUCTS = "api/products"
        const val PRODUCT_SEARCH = "api/products/search"
        const val PRODUCT_LOW_STOCK = "api/products/low-stock"
        const val PRODUCT_PUBLIC = "api/products/public"
        
        // Sales
        const val SALES = "api/sales"
        const val SALES_TODAY = "api/sales/today"
        const val SALES_RECEIPT = "api/sales/receipt/{id}"
        
        // Shop
        const val SHOPS = "api/shops"
        const val SHOPS_PUBLIC = "api/shops/public"
        
        // Analytics
        const val ANALYTICS_DASHBOARD = "api/analytics/dashboard"
        const val ANALYTICS_SALES = "api/analytics/sales"
        const val ANALYTICS_REVENUE = "api/analytics/revenue"
        
        // Notifications
        const val NOTIFICATIONS = "api/notifications"
        const val ANNOUNCEMENTS = "api/announcements"
    }
}
```




## RETROFIT SETUP WITH ABAY HOST BACKEND

```kotlin
// data/remote/ApiService.kt
package com.sera.inventory.data.remote

import com.sera.inventory.data.model.*
import retrofit2.Response
import retrofit2.http.*

interface ApiService {
    
    // ============ AUTHENTICATION ============
    @POST("api/auth/register")
    suspend fun register(@Body request: RegisterRequest): Response<AuthResponse>
    
    @POST("api/auth/login")
    suspend fun login(@Body request: LoginRequest): Response<AuthResponse>
    
    @POST("api/auth/verify-otp")
    suspend fun verifyOtp(@Body request: OtpRequest): Response<AuthResponse>
    
    @POST("api/auth/resend-otp")
    suspend fun resendOtp(@Body request: ResendOtpRequest): Response<BaseResponse>
    
    @POST("api/auth/forgot-password")
    suspend fun forgotPassword(@Body request: ForgotPasswordRequest): Response<BaseResponse>
    
    @POST("api/auth/reset-password")
    suspend fun resetPassword(@Body request: ResetPasswordRequest): Response<BaseResponse>
    
    @GET("api/auth/profile")
    suspend fun getProfile(): Response<UserResponse>
    
    @PUT("api/auth/profile")
    suspend fun updateProfile(@Body request: UpdateProfileRequest): Response<UserResponse>
    
    // ============ PRODUCTS ============
    @GET("api/products")
    suspend fun getProducts(
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20,
        @Query("category") category: String? = null
    ): Response<ProductsResponse>
    
    @GET("api/products/{id}")
    suspend fun getProduct(@Path("id") id: Int): Response<ProductResponse>
    
    @POST("api/products")
    @Multipart
    suspend fun createProduct(
        @Part("name") name: String,
        @Part("category") category: String,
        @Part("price") price: Double,
        @Part("cost_price") costPrice: Double,
        @Part("quantity") quantity: Int,
        @Part("barcode") barcode: String?,
        @Part("description") description: String?,
        @Part image: MultipartBody.Part?
    ): Response<ProductResponse>
    
    @PUT("api/products/{id}")
    suspend fun updateProduct(
        @Path("id") id: Int,
        @Body request: UpdateProductRequest
    ): Response<ProductResponse>
    
    @DELETE("api/products/{id}")
    suspend fun deleteProduct(@Path("id") id: Int): Response<BaseResponse>
    
    @GET("api/products/search")
    suspend fun searchProducts(
        @Query("q") query: String,
        @Query("category") category: String? = null
    ): Response<ProductsResponse>
    
    @GET("api/products/low-stock")
    suspend fun getLowStockProducts(): Response<ProductsResponse>
    
    // ============ SALES ============
    @POST("api/sales")
    suspend fun createSale(@Body request: CreateSaleRequest): Response<SaleResponse>
    
    @GET("api/sales")
    suspend fun getSales(
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20,
        @Query("start_date") startDate: String? = null,
        @Query("end_date") endDate: String? = null
    ): Response<SalesResponse>
    
    @GET("api/sales/{id}")
    suspend fun getSale(@Path("id") id: Int): Response<SaleResponse>
    
    @GET("api/sales/today")
    suspend fun getTodaySales(): Response<TodaySalesResponse>
    
    @POST("api/sales/{id}/refund")
    suspend fun refundSale(
        @Path("id") id: Int,
        @Body request: RefundRequest
    ): Response<BaseResponse>
    
    // ============ SHOP ============
    @GET("api/shops")
    suspend fun getShops(): Response<ShopsResponse>
    
    @GET("api/shops/{id}")
    suspend fun getShop(@Path("id") id: Int): Response<ShopResponse>
    
    @POST("api/shops")
    @Multipart
    suspend fun createShop(
        @Part("shop_name") shopName: String,
        @Part("phone") phone: String,
        @Part("city") city: String,
        @Part("region") region: String,
        @Part("country") country: String,
        @Part logo: MultipartBody.Part?
    ): Response<ShopResponse>
    
    @PUT("api/shops/{id}")
    suspend fun updateShop(
        @Path("id") id: Int,
        @Body request: UpdateShopRequest
    ): Response<ShopResponse>
    
    @GET("api/shops/public")
    suspend fun getPublicShops(
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 20
    ): Response<ShopsResponse>
    
    // ============ ANALYTICS ============
    @GET("api/analytics/dashboard")
    suspend fun getDashboardAnalytics(): Response<DashboardAnalyticsResponse>
    
    @GET("api/analytics/sales")
    suspend fun getSalesAnalytics(
        @Query("period") period: String = "daily",
        @Query("start_date") startDate: String? = null,
        @Query("end_date") endDate: String? = null
    ): Response<SalesAnalyticsResponse>
    
    @GET("api/analytics/revenue")
    suspend fun getRevenueAnalytics(
        @Query("period") period: String = "monthly"
    ): Response<RevenueAnalyticsResponse>
    
    // ============ NOTIFICATIONS ============
    @GET("api/notifications")
    suspend fun getNotifications(
        @Query("page") page: Int = 1
    ): Response<NotificationsResponse>
    
    @POST("api/notifications/mark-read")
    suspend fun markNotificationAsRead(@Body request: MarkReadRequest): Response<BaseResponse>
    
    @GET("api/announcements")
    suspend fun getAnnouncements(): Response<AnnouncementsResponse>
}
```


## DATA MODELS

```kotlin
// data/model/AuthModels.kt
package com.sera.inventory.data.model

import com.google.gson.annotations.SerializedName

data class RegisterRequest(
    val email: String,
    val password: String,
    @SerializedName("full_name") val fullName: String,
    val phone: String,
    val role: String = "Shop Owner"
)

data class LoginRequest(
    val email: String,
    val password: String
)

data class OtpRequest(
    val email: String,
    val otp: String
)

data class AuthResponse(
    val success: Boolean,
    val message: String,
    val token: String?,
    val user: User?,
    @SerializedName("requireOtp") val requireOtp: Boolean = false,
    val email: String?
)

data class User(
    val id: Int,
    val email: String,
    @SerializedName("full_name") val fullName: String,
    val phone: String,
    val role: String,
    @SerializedName("shop_id") val shopId: Int?,
    @SerializedName("subscription_status") val subscriptionStatus: String?,
    @SerializedName("created_at") val createdAt: String
)

data class BaseResponse(
    val success: Boolean,
    val message: String
)
```

```kotlin
// data/model/ProductModels.kt
package com.sera.inventory.data.model

import com.google.gson.annotations.SerializedName

data class Product(
    val id: Int,
    val name: String,
    val category: String,
    val price: Double,
    @SerializedName("cost_price") val costPrice: Double,
    val quantity: Int,
    val barcode: String?,
    val description: String?,
    @SerializedName("image_url") val imageUrl: String?,
    @SerializedName("shop_id") val shopId: Int,
    @SerializedName("is_public") val isPublic: Boolean = false,
    @SerializedName("likes_count") val likesCount: Int = 0,
    @SerializedName("created_at") val createdAt: String
)

data class ProductsResponse(
    val success: Boolean,
    val message: String,
    val data: List<Product>,
    val pagination: Pagination?
)

data class ProductResponse(
    val success: Boolean,
    val message: String,
    val data: Product
)

data class Pagination(
    val page: Int,
    val limit: Int,
    val total: Int,
    @SerializedName("total_pages") val totalPages: Int
)
```

## NETWORK MODULE (HILT)

```kotlin
// di/NetworkModule.kt
package com.sera.inventory.di

import com.sera.inventory.data.local.TokenManager
import com.sera.inventory.data.remote.ApiConfig
import com.sera.inventory.data.remote.ApiService
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import okhttp3.Interceptor
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {
    
    @Provides
    @Singleton
    fun provideLoggingInterceptor(): HttpLoggingInterceptor {
        return HttpLoggingInterceptor().apply {
            level = HttpLoggingInterceptor.Level.BODY
        }
    }
    
    @Provides
    @Singleton
    fun provideAuthInterceptor(tokenManager: TokenManager): Interceptor {
        return Interceptor { chain ->
            val request = chain.request()
            val token = tokenManager.getToken()
            
            val newRequest = if (token != null) {
                request.newBuilder()
                    .addHeader("Authorization", "Bearer $token")
                    .build()
            } else {
                request
            }
            
            chain.proceed(newRequest)
        }
    }
    
    @Provides
    @Singleton
    fun provideOkHttpClient(
        loggingInterceptor: HttpLoggingInterceptor,
        authInterceptor: Interceptor
    ): OkHttpClient {
        return OkHttpClient.Builder()
            .addInterceptor(authInterceptor)
            .addInterceptor(loggingInterceptor)
            .connectTimeout(ApiConfig.TIMEOUT_SECONDS, TimeUnit.SECONDS)
            .readTimeout(ApiConfig.TIMEOUT_SECONDS, TimeUnit.SECONDS)
            .writeTimeout(ApiConfig.TIMEOUT_SECONDS, TimeUnit.SECONDS)
            .build()
    }
    
    @Provides
    @Singleton
    fun provideRetrofit(okHttpClient: OkHttpClient): Retrofit {
        return Retrofit.Builder()
            .baseUrl(ApiConfig.BASE_URL)
            .client(okHttpClient)
            .addConverterFactory(GsonConverterFactory.create())
            .build()
    }
    
    @Provides
    @Singleton
    fun provideApiService(retrofit: Retrofit): ApiService {
        return retrofit.create(ApiService::class.java)
    }
}
```

FULL PROJECT FOLDER STRUCTURE

```
SeraInventory/
├── app/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/sera/inventory/
│   │   │   │   ├── data/
│   │   │   │   │   ├── local/
│   │   │   │   │   │   ├── database/
│   │   │   │   │   │   │   ├── AppDatabase.kt
│   │   │   │   │   │   │   ├── dao/
│   │   │   │   │   │   │   │   ├── ProductDao.kt
│   │   │   │   │   │   │   │   ├── SaleDao.kt
│   │   │   │   │   │   │   │   └── UserDao.kt
│   │   │   │   │   │   │   └── entity/
│   │   │   │   │   │   │       ├── ProductEntity.kt
│   │   │   │   │   │   │       ├── SaleEntity.kt
│   │   │   │   │   │   │       └── UserEntity.kt
│   │   │   │   │   │   ├── TokenManager.kt
│   │   │   │   │   │   └── PreferencesManager.kt
│   │   │   │   │   ├── remote/
│   │   │   │   │   │   ├── ApiConfig.kt
│   │   │   │   │   │   ├── ApiService.kt
│   │   │   │   │   │   └── NetworkResult.kt
│   │   │   │   │   ├── model/
│   │   │   │   │   │   ├── AuthModels.kt
│   │   │   │   │   │   ├── ProductModels.kt
│   │   │   │   │   │   ├── SaleModels.kt
│   │   │   │   │   │   ├── ShopModels.kt
│   │   │   │   │   │   └── AnalyticsModels.kt
│   │   │   │   │   └── repository/
│   │   │   │   │       ├── AuthRepository.kt
│   │   │   │   │       ├── ProductRepository.kt
│   │   │   │   │       ├── SaleRepository.kt
│   │   │   │   │       ├── ShopRepository.kt
│   │   │   │   │       └── AnalyticsRepository.kt
│   │   │   │   ├── di/
│   │   │   │   │   ├── AppModule.kt
│   │   │   │   │   ├── NetworkModule.kt
│   │   │   │   │   └── DatabaseModule.kt
│   │   │   │   ├── domain/
│   │   │   │   │   ├── usecase/
│   │   │   │   │   │   ├── auth/
│   │   │   │   │   │   │   ├── LoginUseCase.kt
│   │   │   │   │   │   │   ├── RegisterUseCase.kt
│   │   │   │   │   │   │   └── VerifyOtpUseCase.kt
│   │   │   │   │   │   ├── product/
│   │   │   │   │   │   │   ├── GetProductsUseCase.kt
│   │   │   │   │   │   │   ├── CreateProductUseCase.kt
│   │   │   │   │   │   │   └── SearchProductsUseCase.kt
│   │   │   │   │   │   └── sale/
│   │   │   │   │   │       ├── CreateSaleUseCase.kt
│   │   │   │   │   │       └── GetSalesUseCase.kt
│   │   │   │   │   └── model/
│   │   │   │   │       └── DomainModels.kt
│   │   │   │   ├── ui/
│   │   │   │   │   ├── theme/
│   │   │   │   │   │   ├── Color.kt
│   │   │   │   │   │   ├── Theme.kt
│   │   │   │   │   │   └── Type.kt
│   │   │   │   │   ├── components/
│   │   │   │   │   │   ├── LoadingDialog.kt
│   │   │   │   │   │   ├── ErrorDialog.kt
│   │   │   │   │   │   ├── CustomButton.kt
│   │   │   │   │   │   └── CustomTextField.kt
│   │   │   │   │   ├── auth/
│   │   │   │   │   │   ├── login/
│   │   │   │   │   │   │   ├── LoginScreen.kt
│   │   │   │   │   │   │   └── LoginViewModel.kt
│   │   │   │   │   │   ├── register/
│   │   │   │   │   │   │   ├── RegisterScreen.kt
│   │   │   │   │   │   │   └── RegisterViewModel.kt
│   │   │   │   │   │   └── otp/
│   │   │   │   │   │       ├── OtpScreen.kt
│   │   │   │   │   │       └── OtpViewModel.kt
│   │   │   │   │   ├── dashboard/
│   │   │   │   │   │   ├── DashboardScreen.kt
│   │   │   │   │   │   └── DashboardViewModel.kt
│   │   │   │   │   ├── pos/
│   │   │   │   │   │   ├── PosScreen.kt
│   │   │   │   │   │   ├── PosViewModel.kt
│   │   │   │   │   │   └── components/
│   │   │   │   │   │       ├── ProductSearchBar.kt
│   │   │   │   │   │       ├── CartItem.kt
│   │   │   │   │   │       └── PaymentDialog.kt
│   │   │   │   │   ├── products/
│   │   │   │   │   │   ├── list/
│   │   │   │   │   │   │   ├── ProductListScreen.kt
│   │   │   │   │   │   │   └── ProductListViewModel.kt
│   │   │   │   │   │   ├── detail/
│   │   │   │   │   │   │   ├── ProductDetailScreen.kt
│   │   │   │   │   │   │   └── ProductDetailViewModel.kt
│   │   │   │   │   │   └── add/
│   │   │   │   │   │       ├── AddProductScreen.kt
│   │   │   │   │   │       └── AddProductViewModel.kt
│   │   │   │   │   ├── sales/
│   │   │   │   │   │   ├── SalesScreen.kt
│   │   │   │   │   │   └── SalesViewModel.kt
│   │   │   │   │   ├── analytics/
│   │   │   │   │   │   ├── AnalyticsScreen.kt
│   │   │   │   │   │   └── AnalyticsViewModel.kt
│   │   │   │   │   └── settings/
│   │   │   │   │       ├── SettingsScreen.kt
│   │   │   │   │       └── SettingsViewModel.kt
│   │   │   │   ├── util/
│   │   │   │   │   ├── Constants.kt
│   │   │   │   │   ├── Extensions.kt
│   │   │   │   │   ├── DateUtils.kt
│   │   │   │   │   └── CurrencyUtils.kt
│   │   │   │   ├── navigation/
│   │   │   │   │   ├── NavGraph.kt
│   │   │   │   │   └── Screen.kt
│   │   │   │   ├── SeraApp.kt
│   │   │   │   └── MainActivity.kt
│   │   │   ├── res/
│   │   │   │   ├── values/
│   │   │   │   │   ├── strings.xml
│   │   │   │   │   ├── colors.xml
│   │   │   │   │   └── themes.xml
│   │   │   │   ├── drawable/
│   │   │   │   ├── mipmap/
│   │   │   │   └── xml/
│   │   │   └── AndroidManifest.xml
│   │   └── build.gradle
│   └── build.gradle
├── build.gradle
└── settings.gradle
```



## FINAL COMPLETE PROMPT TO PASTE IN ANDROID STUDIO AI

---

# BUILD COMPLETE SERA INVENTORY ANDROID APP

Create a production-ready Android application with the following specifications:

## 1. PROJECT SETUP
- Package name: `com.sera.inventory`
- Min SDK: 24 (Android 7.0)
- Target SDK: 34 (Android 14)
- Language: Kotlin
- Architecture: MVVM + Clean Architecture
- Dependency Injection: Hilt
- UI: Jetpack Compose + Material 3

## 2. BACKEND CONNECTION
- Base URL: `https://sera-inventory.com/backend/`
- Authentication: JWT Bearer Token
- All API endpoints from PART 2
- Automatic token refresh
- Offline support with Room database

## 3. CORE FEATURES TO IMPLEMENT

### Authentication Flow:
1. Splash Screen (check if user logged in)
2. Login Screen
3. Register Screen
4. OTP Verification Screen
5. Forgot Password Screen

### Main App Features:
1. Dashboard (role-based: Admin, Shop Owner, Agent, POS User)
2. Point of Sale (POS) with barcode scanner
3. Product Management (CRUD operations)
4. Sales History & Analytics
5. Shop Profile Management
6. Settings & Preferences
7. Notifications Center

## 4. IMPLEMENT ALL SCREENS

### LoginScreen.kt
```kotlin
@Composable
fun LoginScreen(
    navController: NavController,
    viewModel: LoginViewModel = hiltViewModel()
) {
    val state by viewModel.state.collectAsState()
    
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center
    ) {
        // Logo
        Image(
            painter = painterResource(id = R.drawable.logo),
            contentDescription = "Logo",
            modifier = Modifier.size(120.dp)
        )
        
        Spacer(modifier = Modifier.height(32.dp))
        
        // Email TextField
        OutlinedTextField(
            value = state.email,
            onValueChange = { viewModel.onEmailChange(it) },
            label = { Text("Email") },
            modifier = Modifier.fillMaxWidth(),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Email)
        )
        
        Spacer(modifier = Modifier.height(16.dp))
        
        // Password TextField
        OutlinedTextField(
            value = state.password,
            onValueChange = { viewModel.onPasswordChange(it) },
            label = { Text("Password") },
            modifier = Modifier.fillMaxWidth(),
            visualTransformation = PasswordVisualTransformation(),
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password)
        )
        
        Spacer(modifier = Modifier.height(24.dp))
        
        // Login Button
        Button(
            onClick = { viewModel.login() },
            modifier = Modifier.fillMaxWidth(),
            enabled = !state.isLoading
        ) {
            if (state.isLoading) {
                CircularProgressIndicator(
                    modifier = Modifier.size(24.dp),
                    color = Color.White
                )
            } else {
                Text("Login")
            }
        }
        
        // Register Link
        TextButton(onClick = { navController.navigate("register") }) {
            Text("Don't have an account? Register")
        }
    }
    
    // Handle navigation
    LaunchedEffect(state.isSuccess) {
        if (state.isSuccess) {
            if (state.requireOtp) {
                navController.navigate("otp/${state.email}")
            } else {
                navController.navigate("dashboard") {
                    popUpTo("login") { inclusive = true }
                }
            }
        }
    }
    
    // Show error
    state.error?.let { error ->
        AlertDialog(
            onDismissRequest = { viewModel.clearError() },
            title = { Text("Error") },
            text = { Text(error) },
            confirmButton = {
                TextButton(onClick = { viewModel.clearError() }) {
                    Text("OK")
                }
            }
        )
    }
}
```

### DashboardScreen.kt
```kotlin
@Composable
fun DashboardScreen(
    navController: NavController,
    viewModel: DashboardViewModel = hiltViewModel()
) {
    val state by viewModel.state.collectAsState()
    
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Dashboard") },
                actions = {
                    IconButton(onClick = { navController.navigate("notifications") }) {
                        Icon(Icons.Default.Notifications, "Notifications")
                    }
                    IconButton(onClick = { navController.navigate("settings") }) {
                        Icon(Icons.Default.Settings, "Settings")
                    }
                }
            )
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(16.dp)
        ) {
            // Stats Cards
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    StatCard(
                        title = "Today's Sales",
                        value = state.todaySales.toString(),
                        modifier = Modifier.weight(1f)
                    )
                    StatCard(
                        title = "Revenue",
                        value = "${state.todayRevenue} ETB",
                        modifier = Modifier.weight(1f)
                    )
                }
            }
            
            item { Spacer(modifier = Modifier.height(16.dp)) }
            
            // Quick Actions
            item {
                Text(
                    text = "Quick Actions",
                    style = MaterialTheme.typography.titleLarge,
                    modifier = Modifier.padding(vertical = 8.dp)
                )
            }
            
            item {
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    item {
                        QuickActionCard(
                            icon = Icons.Default.ShoppingCart,
                            title = "New Sale",
                            onClick = { navController.navigate("pos") }
                        )
                    }
                    item {
                        QuickActionCard(
                            icon = Icons.Default.Add,
                            title = "Add Product",
                            onClick = { navController.navigate("add_product") }
                        )
                    }
                    item {
                        QuickActionCard(
                            icon = Icons.Default.List,
                            title = "Products",
                            onClick = { navController.navigate("products") }
                        )
                    }
                }
            }
            
            // Recent Sales
            item {
                Text(
                    text = "Recent Sales",
                    style = MaterialTheme.typography.titleLarge,
                    modifier = Modifier.padding(vertical = 16.dp)
                )
            }
            
            items(state.recentSales) { sale ->
                SaleItem(
                    sale = sale,
                    onClick = { navController.navigate("sale/${sale.id}") }
                )
            }
        }
    }
}
```

## 5. IMPLEMENT REPOSITORIES

```kotlin
// data/repository/AuthRepository.kt
class AuthRepository @Inject constructor(
    private val apiService: ApiService,
    private val tokenManager: TokenManager,
    private val userDao: UserDao
) {
    suspend fun login(email: String, password: String): NetworkResult<AuthResponse> {
        return try {
            val response = apiService.login(LoginRequest(email, password))
            if (response.isSuccessful && response.body() != null) {
                val authResponse = response.body()!!
                if (authResponse.success) {
                    authResponse.token?.let { tokenManager.saveToken(it) }
                    authResponse.user?.let { userDao.insertUser(it.toEntity()) }
                }
                NetworkResult.Success(authResponse)
            } else {
                NetworkResult.Error(response.message())
            }
        } catch (e: Exception) {
            NetworkResult.Error(e.message ?: "Unknown error")
        }
    }
    
    // Implement other auth methods...
}
```

## 6. IMPLEMENT VIEWMODELS

```kotlin
// ui/auth/login/LoginViewModel.kt
@HiltViewModel
class LoginViewModel @Inject constructor(
    private val authRepository: AuthRepository
) : ViewModel() {
    
    private val _state = MutableStateFlow(LoginState())
    val state: StateFlow<LoginState> = _state.asStateFlow()
    
    fun onEmailChange(email: String) {
        _state.update { it.copy(email = email) }
    }
    
    fun onPasswordChange(password: String) {
        _state.update { it.copy(password = password) }
    }
    
    fun login() {
        viewModelScope.launch {
            _state.update { it.copy(isLoading = true, error = null) }
            
            when (val result = authRepository.login(_state.value.email, _state.value.password)) {
                is NetworkResult.Success -> {
                    _state.update {
                        it.copy(
                            isLoading = false,
                            isSuccess = true,
                            requireOtp = result.data.requireOtp,
                            email = result.data.email
                        )
                    }
                }
                is NetworkResult.Error -> {
                    _state.update {
                        it.copy(
                            isLoading = false,
                            error = result.message
                        )
                    }
                }
            }
        }
    }
    
    fun clearError() {
        _state.update { it.copy(error = null) }
    }
}

data class LoginState(
    val email: String = "",
    val password: String = "",
    val isLoading: Boolean = false,
    val isSuccess: Boolean = false,
    val requireOtp: Boolean = false,
    val error: String? = null
)
```

## 7. IMPLEMENT NAVIGATION

```kotlin
// navigation/NavGraph.kt
@Composable
fun NavGraph(
    navController: NavHostController,
    startDestination: String
) {
    NavHost(
        navController = navController,
        startDestination = startDestination
    ) {
        composable("login") {
            LoginScreen(navController)
        }
        composable("register") {
            RegisterScreen(navController)
        }
        composable("otp/{email}") { backStackEntry ->
            OtpScreen(
                navController = navController,
                email = backStackEntry.arguments?.getString("email") ?: ""
            )
        }
        composable("dashboard") {
            DashboardScreen(navController)
        }
        composable("pos") {
            PosScreen(navController)
        }
        composable("products") {
            ProductListScreen(navController)
        }
        composable("add_product") {
            AddProductScreen(navController)
        }
        composable("sales") {
            SalesScreen(navController)
        }
        composable("analytics") {
            AnalyticsScreen(navController)
        }
        composable("settings") {
            SettingsScreen(navController)
        }
    }
}
```

## 8. IMPLEMENT OFFLINE SUPPORT

- Use Room database for local caching
- Sync data when online
- Queue operations when offline
- Show offline indicator

## 9. IMPLEMENT BARCODE SCANNER

- Use ML Kit Barcode Scanning
- Camera permission handling
- Scan and search products

## 10. IMPLEMENT RECEIPT PRINTING

- Bluetooth printer support
- ESC/POS commands
- Receipt template

---

## DELIVERABLES

Generate complete, production-ready code for:
1. All screens and ViewModels
2. All repositories and use cases
3. Network layer with Retrofit
4. Local database with Room
5. Dependency injection with Hilt
6. Navigation with Jetpack Compose
7. Material 3 UI components
8. Offline support
9. Barcode scanner
10. Receipt printing

Make sure all code is:
- Well-structured and organized
- Follows Android best practices
- Includes error handling
- Has proper loading states
- Supports offline mode
- Is production-ready

Backend URL: https://sera-inventory.com/backend/
All API endpoints are documented in PART 2.

BUILD THE COMPLETE APP NOW!



