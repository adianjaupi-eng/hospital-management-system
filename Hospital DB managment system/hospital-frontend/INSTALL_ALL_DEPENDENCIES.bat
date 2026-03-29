@echo off
echo ========================================
echo Hospital Management System - Frontend Dependencies Installer
echo ========================================
echo.

echo Installing required npm packages...
echo This will resolve all TypeScript compilation errors
echo.

cd /d "Hospital DB managment\Hospital DB managment system\hospital-frontend"

echo Installing core React packages...
npm install react@^18.2.0 react-dom@^18.2.0 @types/react@^18.2.0 @types/react-dom@^18.2.0

echo Installing UI libraries...
npm install lucide-react@^0.323.0

echo Installing state management...
npm install @reduxjs/toolkit@^1.9.7 react-redux@^8.1.3

echo Installing form validation...
npm install react-hook-form@^7.50.1 @hookform/resolvers@^3.10.0 zod@^3.25.76

echo Installing utility libraries...
npm install clsx@^2.1.0 tailwind-merge@^2.2.1

echo.
echo ========================================
echo Installation complete!
echo.
echo Verifying installation...
npm run build

echo.
echo ========================================
echo If build succeeds, all TypeScript errors should be resolved
echo ========================================

pause
