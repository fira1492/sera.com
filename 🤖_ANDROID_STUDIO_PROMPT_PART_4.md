# 🤖 ANDROID STUDIO AI PROMPT - PART 4: COMPLETE PROJECT STRUCTURE

## FULL PROJECT FOLDER STRUCTURE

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

Continue to PART 5...
