@echo off
echo [FullStack-Guardian] Starting build process...

echo 1. Cleaning dist...
if exist dist rd /s /q dist

echo 2. Building and Packaging...
call npm run build

echo [FullStack-Guardian] Build complete! 
echo Check the 'release_build_v4' folder for the output.
pause
