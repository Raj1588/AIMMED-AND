# AIMMED Mobile App Build Guide

This guide walks you through building the AIMMED Clinic Flow app for Android and iOS devices using Capacitor.

## Prerequisites

### For Android Development
- **Node.js** (v18 or later)
- **Android Studio** (latest version)
- **Android SDK** (API level 33 or higher recommended)
- **Java JDK 17** or later
- **Git**

### For iOS Development
- **macOS** (required - iOS apps can only be built on Mac)
- **Node.js** (v18 or later)
- **Xcode** (latest version from App Store)
- **CocoaPods** (`sudo gem install cocoapods`)
- **Apple Developer Account** (for device testing and App Store distribution)

---

## Quick Start

### Step 1: Export Project to GitHub

1. In Lovable, click the **"Export to GitHub"** button in project settings
2. Connect your GitHub account if not already connected
3. Choose a repository name and export

### Step 2: Clone and Setup

```bash
# Clone your repository
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
cd YOUR_REPO_NAME

# Install dependencies
npm install
```

### Step 3: Add Mobile Platforms

```bash
# Add Android platform
npx cap add android

# Add iOS platform (Mac only)
npx cap add ios
```

### Step 4: Build and Sync

```bash
# Build the web app
npm run build

# Sync with native platforms
npx cap sync
```

### Step 5: Run on Device/Emulator

```bash
# Run on Android
npx cap run android

# Run on iOS (Mac only)
npx cap run ios
```

---

## Detailed Setup Instructions

### Android Setup

#### 1. Install Android Studio

1. Download from [developer.android.com/studio](https://developer.android.com/studio)
2. During installation, ensure these are selected:
   - Android SDK
   - Android SDK Platform
   - Android Virtual Device (AVD)

#### 2. Configure Android SDK

1. Open Android Studio
2. Go to **Settings/Preferences → Appearance & Behavior → System Settings → Android SDK**
3. Install:
   - Android SDK Platform 33 (or latest)
   - Android SDK Build-Tools
   - Android Emulator
   - Android SDK Platform-Tools

#### 3. Set Environment Variables

**Windows (PowerShell):**
```powershell
[Environment]::SetEnvironmentVariable("ANDROID_HOME", "$env:LOCALAPPDATA\Android\Sdk", "User")
[Environment]::SetEnvironmentVariable("Path", "$env:Path;$env:ANDROID_HOME\platform-tools", "User")
```

**macOS/Linux (add to ~/.bashrc or ~/.zshrc):**
```bash
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/platform-tools
export PATH=$PATH:$ANDROID_HOME/tools
```

#### 4. Create an Emulator (Optional)

1. Open Android Studio → **Tools → Device Manager**
2. Click **Create Device**
3. Select a device (e.g., Pixel 6)
4. Download and select a system image (API 33+)
5. Finish and launch the emulator

#### 5. Run on Android

```bash
# Using emulator
npx cap run android

# Or open in Android Studio for more control
npx cap open android
```

---

### iOS Setup (Mac Only)

#### 1. Install Xcode

1. Download Xcode from the Mac App Store
2. Open Xcode and accept the license agreement
3. Install command line tools:
   ```bash
   xcode-select --install
   ```

#### 2. Install CocoaPods

```bash
sudo gem install cocoapods
```

#### 3. Run on iOS

```bash
# Using simulator
npx cap run ios

# Or open in Xcode for more control
npx cap open ios
```

#### 4. Running on Physical iOS Device

1. Connect your iPhone/iPad via USB
2. Open the project in Xcode: `npx cap open ios`
3. Select your device from the device dropdown
4. You may need to:
   - Sign in with your Apple ID in Xcode → Preferences → Accounts
   - Select a development team in the project settings
   - Trust the developer on your device (Settings → General → VPN & Device Management)

---

## Development Workflow

### Hot Reload During Development

The app is configured to connect to the Lovable preview server for hot reload:

1. Ensure your device/emulator is on the same network as your development machine
2. The app will automatically load from the preview URL during development
3. Changes made in Lovable will reflect immediately on the device

### Building for Production

When ready to create a production build:

1. Update `capacitor.config.ts` to remove or comment out the server URL:
   ```typescript
   // server: {
   //   url: "https://...",
   //   cleartext: true
   // },
   ```

2. Build and sync:
   ```bash
   npm run build
   npx cap sync
   ```

3. Open in native IDE and build release:
   ```bash
   # For Android
   npx cap open android
   # In Android Studio: Build → Generate Signed Bundle/APK

   # For iOS
   npx cap open ios
   # In Xcode: Product → Archive
   ```

---

## Generating App Icons and Splash Screens

### Using Capacitor Assets (Recommended)

1. Install the assets package:
   ```bash
   npm install -D @capacitor/assets
   ```

2. Create source images:
   - `assets/icon.png` - 1024x1024px app icon
   - `assets/splash.png` - 2732x2732px splash screen

3. Generate assets:
   ```bash
   npx capacitor-assets generate
   ```

### Manual Icon Setup

#### Android
Place icons in `android/app/src/main/res/`:
- `mipmap-hdpi/ic_launcher.png` - 72x72px
- `mipmap-mdpi/ic_launcher.png` - 48x48px
- `mipmap-xhdpi/ic_launcher.png` - 96x96px
- `mipmap-xxhdpi/ic_launcher.png` - 144x144px
- `mipmap-xxxhdpi/ic_launcher.png` - 192x192px

#### iOS
Use Xcode Asset Catalog in `ios/App/App/Assets.xcassets/AppIcon.appiconset/`

---

## Building Release Versions

### Android APK/AAB

1. Open Android Studio: `npx cap open android`
2. Go to **Build → Generate Signed Bundle/APK**
3. Create or use existing keystore
4. Choose APK (for direct install) or AAB (for Play Store)
5. Build and locate output in `android/app/build/outputs/`

### iOS IPA

1. Open Xcode: `npx cap open ios`
2. Select **Product → Archive**
3. In Organizer, click **Distribute App**
4. Choose distribution method:
   - **App Store Connect** - For TestFlight/App Store
   - **Ad Hoc** - For direct device installation
   - **Development** - For testing

---

## Troubleshooting

### Common Android Issues

**"SDK location not found"**
- Create `android/local.properties` with:
  ```
  sdk.dir=/path/to/Android/Sdk
  ```

**Gradle build fails**
- Run `cd android && ./gradlew clean` then rebuild

**App crashes on launch**
- Check Android Studio Logcat for errors
- Ensure minimum SDK version is compatible

### Common iOS Issues

**"No signing certificate"**
- Add your Apple ID in Xcode → Preferences → Accounts
- Select a team in project signing settings

**Pod install fails**
```bash
cd ios/App
pod deintegrate
pod install
```

**Simulator not showing**
- Open Xcode → Window → Devices and Simulators
- Create a new simulator if needed

### General Issues

**White screen on app launch**
- Run `npx cap sync` after any changes
- Check browser console for JavaScript errors
- Verify `dist` folder exists with built files

**Changes not reflecting**
- Rebuild: `npm run build && npx cap sync`
- For Android: Clean and rebuild in Android Studio
- For iOS: Clean build folder (Cmd+Shift+K in Xcode)

---

## App Store Submission Checklist

### Google Play Store
- [ ] Signed AAB file
- [ ] App icons (512x512px feature graphic)
- [ ] Screenshots (phone and tablet)
- [ ] Privacy policy URL
- [ ] App description and metadata
- [ ] Content rating questionnaire completed
- [ ] Target API level compliance

### Apple App Store
- [ ] Valid Apple Developer Program membership
- [ ] App icons in all required sizes
- [ ] Screenshots for all device sizes
- [ ] Privacy policy URL
- [ ] App description and metadata
- [ ] App Review Information
- [ ] Export compliance information

---

## Useful Commands Reference

```bash
# Install dependencies
npm install

# Build web app
npm run build

# Add platforms
npx cap add android
npx cap add ios

# Sync after changes
npx cap sync

# Run on device/emulator
npx cap run android
npx cap run ios

# Open in native IDE
npx cap open android
npx cap open ios

# Update Capacitor
npx cap update

# Check doctor for issues
npx cap doctor
```

---

## Additional Resources

- [Capacitor Documentation](https://capacitorjs.com/docs)
- [Android Developer Guide](https://developer.android.com/guide)
- [Apple Developer Documentation](https://developer.apple.com/documentation/)
- [Lovable Mobile Development Guide](https://docs.lovable.dev/)

---

## Support

If you encounter issues:
1. Run `npx cap doctor` to check for common problems
2. Check the console logs in the native IDE
3. Refer to the [Capacitor troubleshooting guide](https://capacitorjs.com/docs/troubleshooting)
