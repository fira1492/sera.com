@echo off
echo ========================================
echo Testing Backend API Endpoints
echo ========================================
echo.

echo Testing backend at: https://sera-inventory.com/api
echo.

echo Test 1: Health Check
echo URL: https://sera-inventory.com/api/health
curl -s https://sera-inventory.com/api/health
echo.
echo.

echo Test 2: Public Categories
echo URL: https://sera-inventory.com/api/public/categories
curl -s https://sera-inventory.com/api/public/categories
echo.
echo.

echo Test 3: Public Cities
echo URL: https://sera-inventory.com/api/public/cities
curl -s https://sera-inventory.com/api/public/cities
echo.
echo.

echo Test 4: Public Shops
echo URL: https://sera-inventory.com/api/public/shops
curl -s https://sera-inventory.com/api/public/shops
echo.
echo.

echo ========================================
echo Analysis
echo ========================================
echo.
echo If you see 404 errors:
echo   - Public routes not deployed on production
echo   - Need to deploy backend with public routes
echo   - Check .htaccess routing
echo.
echo If you see CORS errors:
echo   - Backend needs to allow your domain
echo   - Check CORS configuration
echo.
echo If you see connection errors:
echo   - Backend server not running
echo   - Check cPanel Node.js app status
echo.
echo ========================================
echo SOLUTION:
echo ========================================
echo.
echo The backend needs to be deployed with:
echo 1. Public routes (deploy_package/backend/routes/publicRoutes.js)
echo 2. Public controller (deploy_package/backend/controllers/publicController.js)
echo 3. Database migration (run_public_shop_migration.js)
echo.
echo To deploy:
echo 1. Run: BUILD_AND_PACKAGE.bat
echo 2. Upload sera_deployment.zip to cPanel
echo 3. Extract and setup
echo 4. Run database migration
echo 5. Restart Node.js app
echo.
pause
