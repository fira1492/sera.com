# 🤖 ANDROID STUDIO AI PROMPT - PART 3: DATA MODELS & NETWORK MODULE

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

Continue to PART 4...
