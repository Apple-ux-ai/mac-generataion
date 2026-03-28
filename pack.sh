#!/bin/bash
set -e

echo "========================================================"
echo "      FullStack-Guardian Build Script"
echo "========================================================"
echo ""
echo "[1/3] Installing dependencies..."
npm install

echo ""
echo "[2/3] Building React application..."
npm run build

echo ""
echo "[3/3] Packaging Electron app..."
npx electron-builder --win --x64

echo ""
echo "========================================================"
echo "      Build Success! Installer is in 'release' folder."
echo "========================================================"
