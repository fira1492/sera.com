@echo off
echo ========================================
echo Starting Sera Frontend (Next.js)
echo ========================================
echo.

cd client

echo Checking if .env.local file exists...
if not exist .env.local (
    echo WARNING: .env.local file not found!
    echo Creating default .env.local...
    echo NEXT_PUBLIC_API_URL=http://localhost:5000/api > .env.local
    echo.
)

echo .env.local file found!
echo.
echo Installing dependencies...
call npm install

echo.
echo Starting Next.js development server...
echo.
echo Frontend will be available at: http://localhost:3000
echo.
echo Press Ctrl+C to stop the server
echo.

npm run dev

pause
