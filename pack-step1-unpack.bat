@echo off
setlocal
echo ========================================================
echo       Step 1: Build Unpacked Version for Signing
echo ========================================================

echo.
echo [1/2] Building React Application...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] React build failed!
    pause
    exit /b %errorlevel%
)

echo.
echo [2/2] Generating Unpacked Directory (win-unpacked)...
echo Output directory: release_unpacked
if exist release_unpacked rd /s /q release_unpacked
call npx electron-builder --win --x64 --dir --config electron-builder-step1.json
if %errorlevel% neq 0 (
    echo [ERROR] Electron build failed!
    pause
    exit /b %errorlevel%
)

echo.
echo ========================================================
echo       Step 1 Complete!
echo ========================================================
echo.
echo The unpacked files are located in:
echo   release_unpacked\win-unpacked
echo.
echo Please sign the executable files in that directory NOW.
echo After signing, run 'pack-step2-installer.bat'.
echo.
pause
