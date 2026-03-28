@echo off
echo ========================================================
echo       FullStack-Guardian Signed Build Script
echo ========================================================

echo.
echo [1/4] Generating/Checking Self-Signed Certificate...
powershell -ExecutionPolicy Bypass -File generate-cert.ps1
if %errorlevel% neq 0 (
    echo [ERROR] Certificate generation failed!
    pause
    exit /b %errorlevel%
)

echo.
echo [2/4] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] npm install failed!
    pause
    exit /b %errorlevel%
)

echo.
echo [3/4] Building React application...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Build failed!
    pause
    exit /b %errorlevel%
)

echo.
echo [4/4] Packaging and Signing Electron app...
set CSC_LINK=GenerationTool.pfx
set CSC_KEY_PASSWORD=123456
call npx electron-builder --win --x64
if %errorlevel% neq 0 (
    echo [ERROR] Packaging failed!
    pause
    exit /b %errorlevel%
)

echo.
echo ========================================================
echo       Build Success! Signed Installer & Portable are in 'release' folder.
echo ========================================================
pause
