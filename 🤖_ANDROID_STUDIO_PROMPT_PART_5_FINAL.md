# 🤖 ANDROID STUDIO AI PROMPT - PART 5: COMPLETE IMPLEMENTATION GUIDE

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
