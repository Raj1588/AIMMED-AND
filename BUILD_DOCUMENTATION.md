# AIMMED Clinic Flow - Build & Deployment Guide

## 🚀 Automated Build System

### Overview
This project uses GitHub Actions to automatically build and release cross-platform applications whenever you create a new version tag.

## 📦 Available Builds

### 1. Web Application
- **Format**: ZIP archive
- **Deployment**: Upload to any web hosting service
- **URL**: Deploy to Vercel, Netlify, or your own server

### 2. Android Application
- **Format**: APK file
- **Installation**: Download and install on Android devices (requires enabling "Unknown Sources")
- **Minimum Android**: 7.0 (API 24)

### 3. Windows Application
- **Format**: EXE installer
- **Installation**: Run the installer on Windows 10/11 (x64)
- **Auto-updates**: Supported via electron-updater

### 4. macOS Application
- **Format**: DMG disk image
- **Installation**: Drag to Applications folder
- **Architectures**: Intel (x64) and Apple Silicon (arm64)

### 5. Linux Application
- **Format**: AppImage
- **Installation**: Make executable and run
- **Compatibility**: Works on most Linux distributions

## 🔄 Creating a New Release

### Method 1: Git Tag (Recommended)
```bash
# Create and push a new version tag
git tag v1.0.0
git push origin v1.0.0
```

### Method 2: GitHub UI
1. Go to your repository on GitHub
2. Click "Releases" → "Create a new release"
3. Create a new tag (e.g., `v1.0.0`)
4. Click "Publish release"

### Method 3: Manual Trigger
1. Go to Actions tab in your repository
2. Select "Build and Release Apps"
3. Click "Run workflow"
4. Enter version number and run

## 🛠️ Build Process

When you create a release tag, GitHub Actions automatically:

1. **Builds Web App** (3-5 minutes)
   - Runs `npm run build`
   - Creates optimized production bundle
   - Packages as ZIP

2. **Builds Android APK** (8-12 minutes)
   - Syncs Capacitor
   - Compiles Android application
   - Signs APK (if keystore configured)

3. **Builds Windows EXE** (5-8 minutes)
   - Bundles Electron app
   - Creates NSIS installer
   - Includes auto-updater

4. **Builds macOS DMG** (8-12 minutes)
   - Creates universal binary
   - Generates DMG installer
   - Code signs (if certificate configured)

5. **Builds Linux AppImage** (5-8 minutes)
   - Packages Electron app
   - Creates portable AppImage

6. **Creates GitHub Release**
   - Attaches all build artifacts
   - Generates release notes
   - Makes downloadable

## 🔐 Code Signing (Optional)

### Android APK Signing
Add these secrets to your GitHub repository:

```
ANDROID_KEYSTORE_BASE64: Base64 encoded keystore file
KEYSTORE_PASSWORD: Keystore password
KEY_ALIAS: Key alias
KEY_PASSWORD: Key password
```

Generate keystore:
```bash
keytool -genkey -v -keystore release.keystore -alias release -keyalg RSA -keysize 2048 -validity 10000
base64 release.keystore > keystore.base64
```

### macOS Code Signing
Add these secrets for macOS signing:
```
APPLE_ID: Your Apple ID
APPLE_ID_PASSWORD: App-specific password
APPLE_TEAM_ID: Your team ID
CSC_LINK: Base64 encoded certificate
CSC_KEY_PASSWORD: Certificate password
```

## 📱 Installation Instructions

### Android
1. Download `aimmed-android-vX.X.X.apk`
2. Enable "Install from Unknown Sources" in Settings
3. Open APK file and install
4. Grant necessary permissions

### Windows
1. Download `AIMMED-Setup-X.X.X.exe`
2. Run the installer
3. Follow installation wizard
4. Launch from Start Menu

### macOS
1. Download `AIMMED-X.X.X.dmg`
2. Open DMG file
3. Drag app to Applications folder
4. Right-click app → Open (first time only)

### Linux
1. Download `AIMMED-X.X.X.AppImage`
2. Make executable: `chmod +x AIMMED-X.X.X.AppImage`
3. Run: `./AIMMED-X.X.X.AppImage`

## 🔧 Troubleshooting

### Build Failures

**Android Build Fails**
- Ensure Capacitor is properly configured
- Check `capacitor.config.ts` for correct appId
- Verify Java 17 is being used

**Windows Build Fails**
- Check electron-builder.yml configuration
- Ensure icon files exist in electron/build/
- Verify Node.js version compatibility

**macOS Build Fails**
- Check code signing certificates
- Verify entitlements are correct
- Ensure Xcode Command Line Tools installed

### Installation Issues

**Android: "App not installed"**
- Enable "Unknown Sources"
- Check if previous version needs uninstall
- Verify architecture compatibility

**Windows: "Windows protected your PC"**
- Click "More info" → "Run anyway"
- Or configure code signing certificate

**macOS: "App can't be opened"**
- Right-click → Open (first time)
- Or: System Preferences → Security → Allow
- For Gatekeeper: `xattr -cr /Applications/AIMMED.app`

## 🌐 Web Deployment

### Deploy to Vercel
```bash
npm install -g vercel
vercel --prod
```

### Deploy to Netlify
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

### Deploy to Custom Server
1. Extract `aimmed-web-vX.X.X.zip`
2. Upload contents to web server
3. Configure web server (nginx/apache)
4. Ensure proper MIME types for .js/.css

## 📊 Build Monitoring

Monitor builds at:
- GitHub Actions: `https://github.com/YOUR_USERNAME/YOUR_REPO/actions`
- Build logs available for each job
- Download artifacts before creating release

## 🔄 Auto-Updates

### Desktop Apps (Electron)
- Auto-update configured via electron-updater
- Checks for updates on startup
- Downloads in background
- Prompts user to install

### Mobile Apps
- Android: Manual APK update or Play Store
- iOS: Manual IPA update or App Store

## 📝 Version Numbering

Use semantic versioning:
- `v1.0.0` - Major release
- `v1.1.0` - Minor release (new features)
- `v1.1.1` - Patch release (bug fixes)
- `v1.0.0-beta.1` - Pre-release

## 🆘 Support

For build issues:
1. Check GitHub Actions logs
2. Review error messages
3. Ensure all dependencies installed
4. Verify configuration files
5. Check platform-specific requirements

## 📚 Additional Resources

- [Electron Builder Docs](https://www.electron.build/)
- [Capacitor Docs](https://capacitorjs.com/docs)
- [GitHub Actions Docs](https://docs.github.com/en/actions)
- [App Signing Guide](https://developer.android.com/studio/publish/app-signing)
