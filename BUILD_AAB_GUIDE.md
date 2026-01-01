# Building Android App Bundle (.aab) for Play Store

This guide will help you build a release Android App Bundle (.aab) file for uploading to the Google Play Store.

## Prerequisites

1. **Java Development Kit (JDK)** - Version 17 or higher
2. **Android SDK** - Installed and configured
3. **Release Keystore** - A keystore file for signing your release builds

## Step 1: Create a Release Keystore (If you don't have one)

If you already have a keystore file, skip to Step 2.

**⚠️ IMPORTANT:** Keep your keystore file and passwords safe! You'll need them for all future updates to your app on the Play Store.

Run this command in your terminal (replace the values with your information):

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore android/app/my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

You'll be prompted to enter:
- **Keystore password**: Choose a strong password (remember this!)
- **Key password**: Usually the same as keystore password
- **Your name**: Your first and last name
- **Organizational unit**: Your company/department name
- **Organization**: Your company name
- **City**: Your city
- **State**: Your state/province
- **Country code**: Two-letter country code (e.g., US, PK, IN)

**Example:**
```bash
keytool -genkeypair -v -storetype PKCS12 -keystore android/app/playlio-release-key.keystore -alias playlio-key -keyalg RSA -keysize 2048 -validity 10000
```

## Step 2: Configure Keystore Properties

1. Copy the template file:
   ```bash
   cp android/keystore.properties.template android/keystore.properties
   ```

2. Edit `android/keystore.properties` with your actual keystore information:
   ```properties
   MYAPP_RELEASE_STORE_FILE=my-release-key.keystore
   MYAPP_RELEASE_KEY_ALIAS=my-key-alias
   MYAPP_RELEASE_STORE_PASSWORD=your-store-password
   MYAPP_RELEASE_KEY_PASSWORD=your-key-password
   ```

   **Note:** 
   - If your keystore is in `android/app/`, use just the filename (e.g., `my-release-key.keystore`)
   - If your keystore is elsewhere, use the relative path from `android/app/` or an absolute path

3. **Security:** The `keystore.properties` file is already in `.gitignore` and won't be committed to version control.

## Step 3: Build the AAB

### Option A: Using the Build Script (Recommended)

Simply run:
```bash
./build-aab.sh
```

The script will:
- Check for keystore configuration
- Clean previous builds
- Build the release AAB
- Show you the location of the generated file

### Option B: Manual Build

1. Navigate to the android directory:
   ```bash
   cd android
   ```

2. Clean previous builds:
   ```bash
   ./gradlew clean
   ```

3. Build the release AAB:
   ```bash
   ./gradlew bundleRelease
   ```

4. Find your AAB file at:
   ```
   android/app/build/outputs/bundle/release/app-release.aab
   ```

## Step 4: Verify the Build

After building, you should see:
- ✅ Build successful message
- 📦 AAB file location
- 📊 AAB file size

The AAB file will be located at:
```
SportsHub/android/app/build/outputs/bundle/release/app-release.aab
```

## Step 5: Upload to Play Store

1. Go to [Google Play Console](https://play.google.com/console)
2. Select your app
3. Go to **Production** (or your desired track)
4. Click **Create new release**
5. Upload the `.aab` file
6. Fill in release notes and other required information
7. Review and roll out

## Troubleshooting

### Error: "Keystore file not found"
- Make sure the `MYAPP_RELEASE_STORE_FILE` path in `keystore.properties` is correct
- The path should be relative to `android/app/` directory or absolute

### Error: "Keystore was tampered with, or password was incorrect"
- Double-check your keystore password in `keystore.properties`
- Make sure there are no extra spaces or special characters

### Error: "Task :app:bundleRelease FAILED"
- Check the full error message in the terminal
- Make sure all dependencies are installed: `npm install` or `yarn install`
- Try cleaning the build: `cd android && ./gradlew clean`

### Build is using debug keystore
- Make sure `keystore.properties` exists and is properly configured
- Verify the keystore file path is correct
- Check that `android/app/build.gradle` has the release signing config

## Important Notes

1. **Keep your keystore safe!** If you lose it, you won't be able to update your app on the Play Store.
2. **Backup your keystore** to a secure location (encrypted cloud storage, password manager, etc.)
3. **Version Code**: Update `versionCode` in `android/app/build.gradle` for each release
4. **Version Name**: Update `versionName` in `android/app/build.gradle` for each release

## Updating Version for New Releases

Before building a new release, update the version in `android/app/build.gradle`:

```gradle
defaultConfig {
    applicationId "com.playlio"
    minSdkVersion rootProject.ext.minSdkVersion
    targetSdkVersion rootProject.ext.targetSdkVersion
    versionCode 2  // Increment this for each release
    versionName "1.1"  // Update this with your version
}
```

## Additional Resources

- [React Native Android Release Builds](https://reactnative.dev/docs/signed-apk-android)
- [Google Play Console Help](https://support.google.com/googleplay/android-developer)
- [Android App Bundle Guide](https://developer.android.com/guide/app-bundle)

