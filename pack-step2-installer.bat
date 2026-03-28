@echo off
setlocal
echo ========================================================
echo       Step 2: Package Signed Version into Installer
echo ========================================================

set UNPACKED_DIR=release_unpacked\win-unpacked

if not exist "%UNPACKED_DIR%" (
    echo [ERROR] Unpacked directory not found: %UNPACKED_DIR%
    echo Please run 'pack-step1-unpack.bat' first.
    pause
    exit /b 1
)

echo.
echo [CHECK] Ensuring you have signed the files in:
echo   %UNPACKED_DIR%
echo.
echo Press any key to confirm files are SIGNED and continue...
pause >nul

echo.
echo [1/1] Packaging Installer from Unpacked Source...
echo Output directory: release_signed_installer
if exist release_signed_installer rd /s /q release_signed_installer

:: We use --prepackaged to skip rebuild and use the signed files
call npx electron-builder --win --x64 --prepackaged "%UNPACKED_DIR%" --config electron-builder-step2.json
if %errorlevel% neq 0 (
    echo [ERROR] Packaging failed!
    pause
    exit /b %errorlevel%
)

echo.
echo ========================================================
echo       Step 2 Complete!
echo ========================================================
echo.
echo The final installer is located in:
echo   release_signed_installer
echo.
pause
