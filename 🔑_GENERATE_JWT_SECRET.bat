@echo off
color 0B
title Generate JWT Secret

echo ========================================
echo   GENERATE SECURE JWT SECRET
echo ========================================
echo.
echo This will generate a secure random JWT secret
echo that you can use in your production .env file.
echo.
pause

echo.
echo Generating secure JWT secret...
echo.

node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

echo.
echo ========================================
echo   COPY THE VALUE ABOVE
echo ========================================
echo.
echo 1. Copy the long string above
echo 2. Login to cPanel
echo 3. Go to File Manager
echo 4. Navigate to: public_html/backend/
echo 5. Edit .env file
echo 6. Find: JWT_SECRET=CHANGE_THIS_MINIMUM_32_CHARACTERS
echo 7. Replace with: JWT_SECRET=YOUR_COPIED_VALUE
echo 8. Save file
echo 9. Restart Node.js app in cPanel
echo.
echo ========================================
pause
