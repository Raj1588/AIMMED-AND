# AIMMED Cross-Platform App - Complete Setup Guide

This guide provides step-by-step instructions for setting up, building, and distributing the AIMMED application for Desktop (Windows, macOS, Linux), Mobile (iOS, Android), and Web platforms.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Initial Setup](#initial-setup)
3. [Development Setup](#development-setup)
4. [Building Desktop Apps](#building-desktop-apps)
5. [Building Mobile Apps](#building-mobile-apps)
6. [App Icons Setup](#app-icons-setup)
7. [Distribution](#distribution)
8. [Troubleshooting](#troubleshooting)
9. [Advanced Configuration](#advanced-configuration)

## 🛠️ Prerequisites

### Required Software

- **Node.js 18+** - [Download](https://nodejs.org/)
- **npm** or **bun** (comes with Node.js)
- **Git** - [Download](https://git-scm.com/)

### Electron Dependencies (Already Installed)

The following Electron-specific dependencies are pre-configured in this project:

- `electron@^32.1.2` - The Electron runtime framework
- `electron-builder@^25.1.7` - Build and package Electron applications
- `electron-reload@^2.0.0-alpha.1` - Live reload for development
- `cross-env@^10.0.0` - Cross-platform environment variables
- `concurrently@^9.2.0` - Run multiple commands concurrently
- `wait-on@^8.0.4` - Wait for resources to become available

### Platform-Specific Requirements

#### For Windows builds:
- Windows 10+ or Windows Server 2019+
- No additional software required

#### For macOS builds:
- macOS 10.15+ (Catalina)
- Xcode Command Line Tools: `xcode-select --install`
- Apple Developer Account (for code signing - optional)

#### For Linux builds:
- Ubuntu 18.04+ / CentOS 8+ / similar
- No additional software required

#### For iOS mobile builds:
- macOS 10.15+ (Catalina)
- Xcode 12+ - [Download](https://developer.apple.com/xcode/)
- iOS Simulator (included with Xcode)
- Apple Developer Account (for device testing and App Store distribution)

#### For Android mobile builds:
- Android Studio - [Download](https://developer.android.com/studio)
- Java Development Kit (JDK) 8+
- Android SDK (included with Android Studio)
- Android device or emulator for testing

## 🚀 Initial Setup

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <YOUR_REPOSITORY_URL>
cd aimmed-clinic-flow

# Install all dependencies
npm install
```

### 2. Verify Installation

```bash
# Check if all desktop dependencies are installed
npm list electron electron-builder concurrently wait-on
```

You should see all packages listed without errors.

## 💻 Development Setup

### Running in Development Mode

```bash
# Terminal 1: Start the web development server
npm run dev

# Terminal 2: Start the electron app (in a new terminal)
npm run electron:dev
```

The desktop app will open and automatically reload when you make changes to your code.

### Development Scripts

```bash
# Start web dev server only
npm run dev

# Start electron in development (requires web server to be running)
npm run electron:dev

# Run both web server and electron together
npm run electron:dev:all
```

## 🏗️ Building Desktop Apps

### Quick Build (Recommended)

```bash
# One-command build for all platforms
npm run electron:build
```

This will:
1. Build the web application
2. Package it into desktop apps for all platforms
3. Generate installers in `dist-electron/`

### Manual Build Process

If you prefer step-by-step control:

```bash
# 1. Build the web application
npm run build

# 2. Build desktop apps for all platforms
npx electron-builder -c electron-builder.yml

# 3. Build for specific platform only
npx electron-builder --win -c electron-builder.yml  # Windows only
npx electron-builder --mac -c electron-builder.yml  # macOS only
npx electron-builder --linux -c electron-builder.yml  # Linux only
```

### Build Output

After building, you'll find these files in `dist-electron/`:

```
dist-electron/
├── AIMMED Clinic Flow-Setup-1.0.0.exe    # Windows installer
├── AIMMED Clinic Flow-1.0.0.dmg          # macOS installer
├── AIMMED Clinic Flow-1.0.0.AppImage     # Linux portable app
└── latest.yml                            # Update metadata
```

## 📱 Building Mobile Apps

### Initial Mobile Setup

```bash
# Initialize Capacitor in your project
npx cap init

# Add iOS platform (macOS only)
npx cap add ios

# Add Android platform
npx cap add android
```

### Development Setup for Mobile

```bash
# Build web app first
npm run build

# Sync web assets to mobile platforms
npx cap sync

# Open in Xcode (iOS)
npx cap open ios

# Open in Android Studio (Android)
npx cap open android
```

### Mobile Development Workflow

```bash
# Make changes to your web app
npm run dev

# Build web app
npm run build

# Sync changes to mobile platforms
npx cap sync

# Run on device/simulator
npx cap run ios
npx cap run android

# Run with live reload (development)
npx cap run ios --livereload --external
npx cap run android --livereload --external
```

### Building for Production (Mobile)

#### iOS Production Build:
1. Open project in Xcode: `npx cap open ios`
2. Configure signing & capabilities in Xcode
3. Archive and export for App Store or ad-hoc distribution
4. Upload to App Store Connect for review

#### Android Production Build:
1. Open project in Android Studio: `npx cap open android`
2. Generate signed APK or AAB:
   - Build → Generate Signed Bundle/APK
   - Create keystore if needed
   - Build release variant
3. Upload to Google Play Console for review

### Mobile Build Output

After building mobile apps:

```
ios/App/build/                           # iOS build artifacts
├── Release-iphoneos/                    # iOS device build
└── Release-iphonesimulator/             # iOS simulator build

android/app/build/outputs/               # Android build artifacts
├── apk/release/app-release.apk          # Android APK
└── bundle/release/app-release.aab       # Android App Bundle
```

## 🎨 App Icons Setup

### Icon Requirements

Create icons in these formats and place them in `electron/build/`:

- **Windows**: `icon.ico` (256x256, 128x128, 64x64, 48x48, 32x32, 16x16)
- **macOS**: `icon.icns` (1024x1024, 512x512, 256x256, 128x128, 64x64, 32x32, 16x16)
- **Linux**: `icon.png` (512x512 or 1024x1024)

### Creating Icons

#### Option 1: Online Converters
1. Create a 1024x1024 PNG image
2. Use [icoconvert.com](https://icoconvert.com/) for Windows ICO
3. Use [cloudconvert.com](https://cloudconvert.com/) for macOS ICNS

#### Option 2: Using electron-icon-builder
```bash
# Install icon builder
npm install -g electron-icon-builder

# Generate all icon formats from a 1024x1024 PNG
electron-icon-builder --input=source-icon.png --output=electron/build --flatten
```

### Icon Directory Structure

```
electron/build/
├── icon.ico    # Windows
├── icon.icns   # macOS
└── icon.png    # Linux
```

## 📦 Distribution

### Desktop Distribution

#### Method 1: GitHub Releases (Recommended)

1. **Create a Release on GitHub:**
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```

2. **Upload Build Files:**
   - Go to GitHub → Releases → Create new release
   - Upload files from `dist-electron/`
   - Add release notes

3. **Download URLs:**
   ```
   Windows: https://github.com/username/repo/releases/download/v1.0.0/AIMMED-Clinic-Flow-Setup-1.0.0.exe
   macOS: https://github.com/username/repo/releases/download/v1.0.0/AIMMED-Clinic-Flow-1.0.0.dmg
   Linux: https://github.com/username/repo/releases/download/v1.0.0/AIMMED-Clinic-Flow-1.0.0.AppImage
   ```

#### Method 2: Direct Website Hosting

1. **Copy to Website:**
   ```bash
   # Copy built files to your website's public folder
   cp dist-electron/*.exe dist-electron/*.dmg dist-electron/*.AppImage /path/to/website/downloads/
   ```

2. **Update Download Component:**
   ```typescript
   // In your React download component
   const downloadUrls = {
     windows: '/downloads/AIMMED-Setup.exe',
     mac: '/downloads/AIMMED.dmg',
     linux: '/downloads/AIMMED.AppImage'
   };
   ```

#### Method 3: Auto-Updates (Advanced)

Configure automatic updates by setting up a release server:

```yaml
# In electron-builder.yml
publish:
  provider: github
  owner: your-username
  repo: your-repo-name
```

### Mobile Distribution

#### iOS App Store Distribution:
1. **Prepare for Review:**
   ```bash
   # Ensure app is built for production
   npm run build
   npx cap sync ios
   ```

2. **In Xcode:**
   - Archive the app (Product → Archive)
   - Validate archive
   - Upload to App Store Connect
   - Submit for review

3. **App Store Connect:**
   - Add app metadata, screenshots, description
   - Set pricing and availability
   - Submit for Apple review

#### Android Play Store Distribution:
1. **Prepare Release:**
   ```bash
   # Build production web app
   npm run build
   npx cap sync android
   ```

2. **In Android Studio:**
   - Generate signed bundle: Build → Generate Signed Bundle/APK
   - Choose Android App Bundle (AAB) format
   - Select release variant

3. **Google Play Console:**
   - Create new app listing
   - Upload AAB file
   - Add store listing information
   - Submit for review

#### TestFlight (iOS) / Internal Testing (Android):
```bash
# For beta testing
npx cap build ios --prod
npx cap build android --prod
```

- **iOS TestFlight:** Upload via Xcode or Transporter app
- **Android Internal Testing:** Upload AAB to Play Console internal testing track

## 🔧 Troubleshooting

### Desktop Build Issues

#### Issue: "electron-builder not found"
```bash
# Solution: Install electron-builder globally
npm install -g electron-builder
# Or use npx
npx electron-builder --version
```

#### Issue: "Build failed on macOS"
```bash
# Solution: Install Xcode command line tools
xcode-select --install
```

#### Issue: "Code signing failed"
```bash
# Solution: Disable code signing for development
# Add to electron-builder.yml:
mac:
  identity: null
```

#### Issue: "App won't start"
1. Check that `dist/` folder exists and contains built web files
2. Verify file paths in `electron/main.js`
3. Check console for errors: `npm run electron:dev`

### Build Performance

#### Speed up builds:
```bash
# Build for current platform only
npx electron-builder --publish=never

# Skip code signing (development)
export CSC_IDENTITY_AUTO_DISCOVERY=false
npm run electron:build
```

#### Reduce bundle size:
```yaml
# In electron-builder.yml
files:
  - electron/**/*
  - dist/**/*
  - "!node_modules/**/*"
  - "!src/**/*"
  - "!public/**/*"
```

### Debugging

#### Enable debug logging:
```bash
# Windows
set DEBUG=electron-builder
npm run electron:build

# macOS/Linux
DEBUG=electron-builder npm run electron:build
```

#### Check app in development:
```bash
# Start with DevTools open
npm run electron:dev
```

### Mobile Build Issues

#### iOS Issues:

**Issue: "Build failed - no provisioning profile"**
```bash
# Solution: Configure signing in Xcode
# 1. Open ios/App.xcworkspace in Xcode
# 2. Select project → Signing & Capabilities
# 3. Select your development team
# 4. Enable "Automatically manage signing"
```

**Issue: "Command PhaseScriptExecution failed"**
```bash
# Solution: Clean and rebuild
npx cap sync ios
# In Xcode: Product → Clean Build Folder
# Then rebuild
```

#### Android Issues:

**Issue: "Gradle build failed"**
```bash
# Solution: Clear Gradle cache
cd android
./gradlew clean
cd ..
npx cap sync android
```

**Issue: "SDK not found"**
```bash
# Solution: Set ANDROID_HOME environment variable
export ANDROID_HOME=/path/to/Android/sdk
export PATH=$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/platform-tools
```

**Issue: "Java version incompatible"**
```bash
# Solution: Use Java 8 or 11
# Install correct Java version and set JAVA_HOME
export JAVA_HOME=/path/to/java8
```

#### General Mobile Issues:

**Issue: "White screen on mobile app"**
```bash
# Solution: Check capacitor.config.ts
# Ensure webDir points to 'dist'
# Ensure npm run build was successful
npx cap sync
```

**Issue: "Live reload not working"**
```bash
# Solution: Check network connectivity
# Ensure device and computer are on same network
# Use --external flag: npx cap run ios --livereload --external
```

## ⚙️ Advanced Configuration

### Desktop Build Scripts

Add to `package.json`:

```json
{
  "scripts": {
    "electron:dev": "concurrently \"npm run dev\" \"wait-on http://localhost:5173 && electron electron/main.js\"",
    "electron:build": "node scripts/build-electron.js",
    "electron:build:win": "npm run build && npx electron-builder --win -c electron-builder.yml",
    "electron:build:mac": "npm run build && npx electron-builder --mac -c electron-builder.yml",
    "electron:build:linux": "npm run build && npx electron-builder --linux -c electron-builder.yml",
    "electron:dist": "npm run build && npx electron-builder -c electron-builder.yml --publish=never"
  }
}
```

### Environment-Specific Builds

Create different configurations:

```javascript
// electron-builder.dev.yml
appId: app.aimmed.clinic.flow.dev
productName: AIMMED Clinic Flow (Development)

// electron-builder.prod.yml  
appId: app.aimmed.clinic.flow
productName: AIMMED Clinic Flow
```

Build with specific config:
```bash
npx electron-builder -c electron-builder.prod.yml
```

### Code Signing (Production)

#### macOS Code Signing:
```yaml
# electron-builder.yml
mac:
  hardenedRuntime: true
  gatekeeperAssess: false
  entitlements: "electron/entitlements.mac.plist"
  entitlementsInherit: "electron/entitlements.mac.plist"
```

#### Windows Code Signing:
```yaml
# electron-builder.yml
win:
  certificateFile: "path/to/certificate.p12"
  certificatePassword: "certificate-password"
```

### Mobile Configuration

#### Capacitor Configuration (capacitor.config.ts):
```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.aimmed.clinic.flow',
  appName: 'AIMMED Clinic Flow',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#ffffff",
      showSpinner: false
    }
  }
};
```

#### iOS Configuration (ios/App/App/Info.plist):
```xml
<!-- Add permissions as needed -->
<key>NSCameraUsageDescription</key>
<string>This app needs camera access to take photos</string>
<key>NSLocationWhenInUseUsageDescription</key>
<string>This app needs location access for features</string>
```

#### Android Configuration (android/app/src/main/AndroidManifest.xml):
```xml
<!-- Add permissions as needed -->
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
```

## 📱 Integration with Website

### Download Component Integration

Create a download page component:

```typescript
// src/components/DownloadPage.tsx
export const DownloadPage = () => {
  const handleDownload = (platform: string) => {
    const urls = {
      windows: '/downloads/AIMMED-Setup.exe',
      mac: '/downloads/AIMMED.dmg', 
      linux: '/downloads/AIMMED.AppImage'
    };
    
    window.open(urls[platform], '_blank');
  };
  
  return (
    <div className="download-section">
      <h2>Download AIMMED Desktop App</h2>
      <div className="download-buttons">
        <button onClick={() => handleDownload('windows')}>
          Download for Windows
        </button>
        <button onClick={() => handleDownload('mac')}>
          Download for macOS
        </button>
        <button onClick={() => handleDownload('linux')}>
          Download for Linux
        </button>
      </div>
    </div>
  );
};
```

## 🔄 Continuous Integration

### GitHub Actions (Optional)

Create `.github/workflows/build.yml`:

```yaml
name: Build Desktop App

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
    
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      
      - run: npm install
      - run: npm run build
      - run: npx electron-builder --publish=never
      
      - uses: actions/upload-artifact@v3
        with:
          name: ${{ matrix.os }}-build
          path: dist-electron/
```

## 📄 Final Checklist

### Desktop App Checklist:
- [ ] Icons added to `electron/build/`
- [ ] Desktop app builds successfully on target platforms
- [ ] Desktop app starts and functions correctly
- [ ] Download links updated on website
- [ ] Release notes prepared
- [ ] Security: Code signing configured (production)
- [ ] Auto-updater configured (optional)

### Mobile App Checklist:
- [ ] Capacitor configured properly
- [ ] iOS app builds and runs on simulator/device
- [ ] Android app builds and runs on emulator/device
- [ ] App icons and splash screens configured
- [ ] Required permissions added to platform manifests
- [ ] App store metadata and screenshots prepared
- [ ] Privacy policy and terms of service created
- [ ] Beta testing completed

### General Checklist:
- [ ] All platforms tested thoroughly
- [ ] User documentation updated
- [ ] Support channels established

## 🆘 Support

For additional help:

### Desktop Development:
- [Electron Documentation](https://electronjs.org/docs)
- [electron-builder Documentation](https://www.electron.build/)

### Mobile Development:
- [Capacitor Documentation](https://capacitorjs.com/docs)
- [iOS Development Guide](https://developer.apple.com/documentation/)
- [Android Development Guide](https://developer.android.com/docs)

### Project Support:
- [AIMMED Project Issues](https://github.com/your-repo/issues)

---

**Success!** 🎉 You now have a complete cross-platform app setup for AIMMED that can be distributed across Desktop (Windows, macOS, Linux), Mobile (iOS, Android), and Web platforms.