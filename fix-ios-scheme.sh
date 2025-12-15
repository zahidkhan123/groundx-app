#!/bin/bash

# Script to fix iOS scheme issue
# This script opens Xcode to regenerate the scheme with proper platform information

echo "🔧 Fixing iOS Scheme Issue"
echo ""
echo "This script will:"
echo "1. Open the project in Xcode"
echo "2. You need to manually fix the scheme (see instructions below)"
echo ""
echo "INSTRUCTIONS:"
echo "1. Xcode should open automatically"
echo "2. In Xcode, go to: Product > Scheme > Manage Schemes..."
echo "3. Find 'SportsHub' scheme"
echo "4. Make sure it's checked under 'Shared'"
echo "5. Click 'Close'"
echo "6. Try running: npm run ios"
echo ""
echo "Opening Xcode now..."
echo ""

cd "$(dirname "$0")/ios"
open SportsHub.xcworkspace

echo ""
echo "✅ Xcode opened. Please follow the instructions above to fix the scheme."
echo "   After fixing, you can run: npm run ios"

