@echo off
echo ========================================================
echo       FullStack-Guardian Build Script
echo ========================================================
echo.
echo [1/3] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] npm install failed!
    pause
    exit /b %errorlevel%
)

echo.
echo [2/3] Building React application...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Build failed!
    pause
    exit /b %errorlevel%
)

echo.
echo [3/3] Packaging Electron app...
call npx electron-builder --win --x64
if %errorlevel% neq 0 (
    echo [ERROR] Packaging failed!
    pause
    exit /b %errorlevel%
)

echo.
echo ========================================================
echo       Build Success! Installer is in 'release' folder.
echo ========================================================
pause
