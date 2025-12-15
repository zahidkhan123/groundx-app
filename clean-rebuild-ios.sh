#!/bin/bash

# Clean Rebuild Script for iOS Google Sign-In Fix
# This script cleans and rebuilds the iOS app to ensure URL schemes are properly registered

echo "🧹 Cleaning iOS build..."

# Navigate to project root
cd "$(dirname "$0")"

# Stop Metro bundler if running
echo "Stopping Metro bundler..."
pkill -f "react-native" || true
pkill -f "metro" || true

# Clean iOS build
echo "Cleaning iOS build folder..."
cd ios
rm -rf build
rm -rf ~/Library/Developer/Xcode/DerivedData/SportsHub-*

# Clean Pods
echo "Reinstalling Pods..."
pod deintegrate || true
pod install

cd ..

# Clean Metro cache
echo "Cleaning Metro bundler cache..."
rm -rf node_modules/.cache
rm -rf /tmp/metro-*

# Clean React Native cache
echo "Cleaning React Native cache..."
rm -rf /tmp/react-*

echo "✅ Clean complete!"
echo ""
echo "📱 Now rebuilding iOS app..."
echo "   (This may take a few minutes)"
echo ""

# Rebuild
npx react-native run-ios

echo ""
echo "✅ Rebuild complete!"
echo ""
echo "⚠️  IMPORTANT: If you still see URL scheme errors:"
echo "   1. Delete the app from simulator/device"
echo "   2. Run this script again"
echo "   3. Or manually add URL scheme in Xcode:"
echo "      - Open SportsHub.xcworkspace"
echo "      - Select project > Target > Info tab"
echo "      - Add URL Type: com.googleusercontent.apps.708960262190-kkfrb8itsk6bnpdgvoserb8ef30fhagj"

