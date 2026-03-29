@echo off
TITLE Hospital Frontend Setup

echo ===================================================
echo   Hospital Management System - Frontend Setup
echo ===================================================
echo.

:: Check if Node.js is installed
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is NOT installed!
    echo.
    echo Please go to https://nodejs.org/ and install it.
    echo After installing, run this script again.
    echo.
    pause
    exit /b
)

echo [OK] Node.js is detected.
echo.

:: Navigate to frontend directory
cd hospital-frontend

:: Install Dependencies
if not exist node_modules (
    echo [INFO] Installing dependencies (this may take a minute)...
    call npm install
    if %errorlevel% neq 0 (
        echo [ERROR] npm install failed.
        pause
        exit /b
    )
    echo [OK] Dependencies installed.
) else (
    echo [INFO] node_modules already exists. Skipping install.
)

:: Start Dev Server
echo.
echo [INFO] Starting Development Server...
echo [INFO] App will be available at http://localhost:5173
echo.
call npm run dev

pause
