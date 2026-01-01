#!/bin/bash

# Build Android App Bundle (.aab) for Play Store
# This script builds a release AAB file for the Playlio app

set -e  # Exit on any error

echo "🚀 Building Android App Bundle (.aab) for Play Store..."

# Navigate to the SportsHub directory
cd "$(dirname "$0")/SportsHub"

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: package.json not found. Please run this script from the project root."
    exit 1
fi

# Check if keystore.properties exists
if [ ! -f "android/keystore.properties" ]; then
    echo "⚠️  Warning: keystore.properties not found!"
    echo "📝 Creating keystore.properties from template..."
    
    if [ -f "android/keystore.properties.template" ]; then
        cp android/keystore.properties.template android/keystore.properties
        echo "✅ Created keystore.properties from template"
        echo "⚠️  IMPORTANT: Please edit android/keystore.properties with your actual keystore information!"
        echo ""
        echo "If you don't have a keystore yet, create one with:"
        echo "  keytool -genkeypair -v -storetype PKCS12 -keystore android/app/my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000"
        echo ""
        read -p "Press Enter after you've configured keystore.properties, or Ctrl+C to cancel..."
    else
        echo "❌ Error: keystore.properties.template not found!"
        exit 1
    fi
fi

# Clean previous builds
echo "🧹 Cleaning previous builds..."
cd android
./gradlew clean

# Build the AAB
echo "📦 Building release AAB..."
./gradlew bundleRelease

# Check if build was successful
if [ $? -eq 0 ]; then
    AAB_PATH="app/build/outputs/bundle/release/app-release.aab"
    if [ -f "$AAB_PATH" ]; then
        AAB_SIZE=$(du -h "$AAB_PATH" | cut -f1)
        echo ""
        echo "✅ Build successful!"
        echo "📦 AAB file location: $AAB_PATH"
        echo "📊 AAB file size: $AAB_SIZE"
        echo ""
        echo "🎉 Your .aab file is ready to upload to the Play Store!"
        echo "📍 Full path: $(pwd)/$AAB_PATH"
    else
        echo "❌ Error: AAB file not found at expected location: $AAB_PATH"
        exit 1
    fi
else
    echo "❌ Build failed! Please check the error messages above."
    exit 1
fi

