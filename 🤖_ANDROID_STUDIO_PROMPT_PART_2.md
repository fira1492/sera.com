# 🤖 ANDROID STUDIO AI PROMPT - PART 2: NETWORK LAYER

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

Continue to PART 3...
