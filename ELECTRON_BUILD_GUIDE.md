# AIMMED Electron Desktop App - Complete Build & Release Guide

This guide provides step-by-step instructions for cloning, building, and releasing the AIMMED Electron desktop application.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Initial Setup After Cloning](#initial-setup-after-cloning)
3. [Development Mode](#development-mode)
4. [Building Desktop Applications](#building-desktop-applications)
5. [Testing Built Applications](#testing-built-applications)
6. [Manual GitHub Release](#manual-github-release)
7. [Automated GitHub Releases (CI/CD)](#automated-github-releases-cicd)
8. [Troubleshooting](#troubleshooting)
9. [Platform-Specific Notes](#platform-specific-notes)

---

## Prerequisites

### Required Software

1. **Node.js** (version 18 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version` and `npm --version`

2. **Git**
   - Download from: https://git-scm.com/
   - Verify installation: `git --version`

3. **Platform-Specific Requirements**

   **For Windows Builds:**
   - Windows 10 or higher
   - No additional requirements (electron-builder handles everything)

   **For macOS Builds:**
   - macOS 10.14 or higher
   - Xcode Command Line Tools: `xcode-select --install`
   - For code signing: Apple Developer account and certificates

   **For Linux Builds:**
   - Ubuntu 18.04+ or equivalent
   - Install dependencies:
     ```bash
     sudo apt-get update
     sudo apt-get install -y build-essential libssl-dev
     ```

---

## Initial Setup After Cloning

### Step 1: Clone the Repository

```bash
# Clone from GitHub
git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Navigate to project directory
cd YOUR_REPO_NAME
```

### Step 2: Install Dependencies

```bash
# Install all npm packages (this may take a few minutes)
npm install
```

**Important:** This will install:
- All React/Vite dependencies
- Electron and electron-builder
- All UI components and libraries

### Step 3: Configure Environment Variables (Optional)

If your app requires Supabase or other API keys:

1. Copy the example environment file (if exists):
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and add your credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

### Step 4: Verify Setup

```bash
# Test that the web version builds correctly
npm run build
```

If successful, you'll see a `dist/` folder created with your built files.

---

## Development Mode

### Running in Development (with Hot Reload)

```bash
npm run electron:dev
```

This command:
1. Starts the Vite development server on `http://localhost:5173`
2. Waits for the server to be ready
3. Launches Electron with the app loaded from localhost
4. Enables hot-reload for code changes
5. Opens DevTools automatically

**What you'll see:**
- The Electron window opens with your app
- DevTools panel appears for debugging
- Changes to React code reload instantly
- Changes to Electron main process require restart

**To stop:** Press `Ctrl+C` in the terminal

---

## Building Desktop Applications

### Understanding the Build Process

The build process:
1. Builds the React app (`npm run build`) → creates `dist/` folder
2. Packages the `dist/` folder with Electron
3. Creates platform-specific installers

### Build for Your Current Platform

```bash
npm run electron:build
```

This creates an installer for the platform you're currently on:
- **Windows:** Creates `.exe` installer
- **macOS:** Creates `.dmg` disk image
- **Linux:** Creates `.AppImage` executable

**Output location:** `dist-electron/`

**Build time:** 2-5 minutes depending on your system

### Build for Specific Platforms

```bash
# Windows only (x64 and x86)
npm run electron:build:win

# macOS only (Intel and Apple Silicon)
npm run electron:build:mac

# Linux only (AppImage)
npm run electron:build:linux

# All platforms (Windows, macOS, Linux)
npm run electron:build:all
```

**Note:** Cross-platform builds have limitations:
- **Windows → macOS:** Cannot build macOS apps from Windows
- **Windows → Linux:** Can build Linux apps from Windows
- **macOS → Windows:** Can build Windows apps from macOS
- **macOS → Linux:** Can build Linux apps from macOS
- **Linux → macOS:** Cannot build macOS apps from Linux

### Build Output Files

After building, check `dist-electron/` folder:

```
dist-electron/
├── AIMMED Clinic Flow-Setup-0.0.0.exe          (Windows installer)
├── AIMMED Clinic Flow-0.0.0.dmg                (macOS disk image)
├── AIMMED Clinic Flow-0.0.0.AppImage           (Linux executable)
├── AIMMED Clinic Flow-0.0.0-arm64-mac.zip     (macOS Apple Silicon)
├── AIMMED Clinic Flow-0.0.0-mac.zip           (macOS Intel)
├── win-unpacked/                               (Windows unpacked files)
├── mac/                                        (macOS unpacked files)
└── linux-unpacked/                             (Linux unpacked files)
```

### Customizing Build Configuration

Edit `electron-builder.yml` to customize:

```yaml
appId: app.aimmed.clinic.flow          # Unique app identifier
productName: AIMMED Clinic Flow        # Display name
directories:
  output: dist-electron                # Output folder
  
# Version number is taken from package.json
```

To change version number:
1. Edit `package.json`
2. Change `"version": "0.0.0"` to your desired version (e.g., `"1.0.0"`)
3. Rebuild

---

## Testing Built Applications

### Windows Testing

1. Navigate to `dist-electron/`
2. Double-click `AIMMED Clinic Flow-Setup-0.0.0.exe`
3. Follow installation wizard
4. App installs to `C:\Program Files\AIMMED Clinic Flow\`
5. Desktop shortcut and Start Menu entry created
6. Launch and test all features

**Uninstall:** Control Panel → Programs → Uninstall

### macOS Testing

1. Navigate to `dist-electron/`
2. Double-click `AIMMED Clinic Flow-0.0.0.dmg`
3. Drag app to Applications folder
4. First launch: Right-click → Open (to bypass Gatekeeper)
5. Test all features

**Uninstall:** Drag app from Applications to Trash

### Linux Testing

1. Navigate to `dist-electron/`
2. Make AppImage executable:
   ```bash
   chmod +x AIMMED\ Clinic\ Flow-0.0.0.AppImage
   ```
3. Run it:
   ```bash
   ./AIMMED\ Clinic\ Flow-0.0.0.AppImage
   ```
4. Test all features

**Uninstall:** Simply delete the AppImage file

---

## Manual GitHub Release

### Step 1: Prepare for Release

1. **Update version number** in `package.json`:
   ```json
   {
     "version": "1.0.0"
   }
   ```

2. **Commit changes:**
   ```bash
   git add package.json
   git commit -m "Bump version to 1.0.0"
   git push origin main
   ```

### Step 2: Build All Platform Installers

```bash
# Build for all platforms (if possible on your OS)
npm run electron:build:all
```

Or build for each platform separately and gather files.

### Step 3: Create Git Tag

```bash
# Create annotated tag
git tag -a v1.0.0 -m "Release version 1.0.0"

# Push tag to GitHub
git push origin v1.0.0
```

### Step 4: Create GitHub Release

1. Go to your GitHub repository
2. Click **Releases** (right sidebar)
3. Click **Draft a new release**
4. Fill in release details:
   - **Tag version:** `v1.0.0` (select the tag you just pushed)
   - **Release title:** `AIMMED v1.0.0`
   - **Description:** Changelog and release notes
   
5. **Upload installers:**
   - Drag and drop files from `dist-electron/`:
     - `AIMMED Clinic Flow-Setup-1.0.0.exe`
     - `AIMMED Clinic Flow-1.0.0.dmg`
     - `AIMMED Clinic Flow-1.0.0.AppImage`

6. Click **Publish release**

### Step 5: Verify Release

- Check that all files are downloadable
- Test download and installation on each platform
- Verify checksums if needed

---

## Automated GitHub Releases (CI/CD)

### Understanding GitHub Actions Workflow

The repository includes `.github/workflows/build-release.yml` which automatically:
1. Builds for all platforms (Windows, macOS, Linux, Android, Web)
2. Creates installers
3. Uploads to GitHub Releases

### Triggering Automated Build

**Method 1: Push a Tag (Recommended)**

```bash
# Update version in package.json first
# Then create and push tag
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin v1.0.0
```

This automatically triggers the workflow.

**Method 2: Manual Workflow Dispatch**

1. Go to your GitHub repository
2. Click **Actions** tab
3. Click **Build and Release Apps** workflow
4. Click **Run workflow** button
5. Enter version (e.g., `v1.0.0`)
6. Click **Run workflow**

### Monitoring Build Progress

1. Go to **Actions** tab in GitHub
2. Click on the running workflow
3. See progress of each build job:
   - `build-web`
   - `build-android`
   - `build-windows`
   - `build-macos`
   - `build-linux`
   - `create-release`

**Build time:** 15-30 minutes for all platforms

### What Gets Built Automatically

The workflow builds:
- ✅ **Web app** (ZIP archive)
- ✅ **Windows** EXE installer (x64 + x86)
- ✅ **macOS** DMG (Intel + Apple Silicon)
- ✅ **Linux** AppImage
- ✅ **Android** APK (optional, requires keystore)

### Downloading from Release

Once complete:
1. Go to **Releases** page
2. Find your release (e.g., `v1.0.0`)
3. Download assets for your platform
4. Install and test

---

## Troubleshooting

### Build Fails: "Cannot find module 'electron'"

**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
```

### Build Fails: "command not found: electron-builder"

**Solution:**
```bash
npm install electron-builder --save-dev
```

### Windows Build: Code Signing Error

**Problem:** Build fails with certificate error

**Solution (Development):**
Edit `electron-builder.yml` and add:
```yaml
win:
  target: 
    - target: nsis
      arch:
        - x64
        - ia32
  icon: electron/build/icon.ico
  certificateFile: null      # Add this
  certificatePassword: null  # Add this
```

### macOS Build: "Code signing required"

**Problem:** Cannot build macOS app without developer certificate

**Solution (Development):**
```bash
# Build without code signing (local testing only)
export CSC_IDENTITY_AUTO_DISCOVERY=false
npm run electron:build:mac
```

**Solution (Production):**
Get Apple Developer account and certificate, then set:
```bash
export CSC_LINK=/path/to/certificate.p12
export CSC_KEY_PASSWORD=your_password
npm run electron:build:mac
```

### Linux Build: Permission Denied

**Solution:**
```bash
chmod +x dist-electron/*.AppImage
```

### Electron Window Shows Blank White Screen

**Possible causes:**
1. `dist/` folder not built before Electron packaging
2. Base path in Vite config incorrect
3. File paths in `electron/main.js` incorrect

**Solution:**
1. Ensure `vite.config.mts` has `base: "./"`:
   ```ts
   export default defineConfig({
     base: "./",  // Critical for Electron
     // ...
   });
   ```

2. Rebuild:
   ```bash
   npm run build
   npm run electron:build
   ```

### GitHub Actions: Build Fails

**Check:**
1. Workflow file is in `.github/workflows/build-release.yml`
2. Tag format is correct: `v1.0.0` (starts with 'v')
3. All dependencies in `package.json`
4. No syntax errors in configuration files

**View logs:**
1. Go to Actions tab
2. Click failed workflow
3. Click failed job
4. Read error logs

### Development Mode: Hot Reload Not Working

**Solution:**
1. Ensure `electron-reload` is installed
2. Check that `NODE_ENV=development` is set
3. Restart development server:
   ```bash
   npm run electron:dev
   ```

---

## Platform-Specific Notes

### Windows

- **Installer type:** NSIS (allows custom install location)
- **Installation path:** `C:\Program Files\AIMMED Clinic Flow\`
- **Auto-updates:** Supported (if configured)
- **Code signing:** Optional for distribution, recommended for avoiding warnings

**Windows Defender Warning:**
If users see "Windows protected your PC":
1. Click "More info"
2. Click "Run anyway"

To avoid this, get a code signing certificate.

### macOS

- **Installer type:** DMG disk image
- **Architecture:** Universal binary (Intel + Apple Silicon)
- **First launch:** Right-click → Open (to bypass Gatekeeper)
- **Code signing:** Required for distribution outside App Store

**Gatekeeper Warning:**
If users see "App can't be opened":
```bash
xattr -cr /Applications/AIMMED\ Clinic\ Flow.app
```

### Linux

- **Format:** AppImage (portable, no installation needed)
- **Dependencies:** Bundled in AppImage
- **Make executable:** `chmod +x AIMMED-*.AppImage`
- **Integration:** Desktop entry created on first run

---

## Advanced Configuration

### Custom App Icons

Place icons in `electron/build/`:
```
electron/build/
├── icon.icns    # macOS (required)
├── icon.ico     # Windows (required)
└── icon.png     # Linux (required, 512x512px or larger)
```

Generate icons from PNG:
```bash
# Install icon generator
npm install -g electron-icon-maker

# Generate all formats from single PNG (1024x1024 recommended)
electron-icon-maker --input=./icon.png --output=./electron/build/
```

### Environment Variables in Built App

Set environment variables that persist in built app:

1. Create `.env.production`:
   ```env
   VITE_API_URL=https://api.production.com
   VITE_APP_ENV=production
   ```

2. Variables are baked into build at build-time

### Changing App Name

1. Edit `package.json`:
   ```json
   {
     "name": "my-custom-app-name",
     "productName": "My Custom App Name"
   }
   ```

2. Edit `electron-builder.yml`:
   ```yaml
   productName: My Custom App Name
   appId: com.mycompany.mycustomapp
   ```

3. Rebuild all platforms

---

## Release Checklist

Before each release:

- [ ] Update version in `package.json`
- [ ] Update CHANGELOG.md with changes
- [ ] Test app in development mode
- [ ] Build for all platforms
- [ ] Test installers on each platform
- [ ] Verify all features work in built app
- [ ] Check file sizes are reasonable
- [ ] Create git tag
- [ ] Push tag to trigger CI/CD
- [ ] Monitor automated build
- [ ] Download and test final releases
- [ ] Write release notes
- [ ] Publish release on GitHub
- [ ] Announce release to users

---

## Support & Resources

- **Electron Documentation:** https://www.electronjs.org/docs
- **electron-builder Documentation:** https://www.electron.build/
- **Vite Documentation:** https://vitejs.dev/
- **GitHub Actions Documentation:** https://docs.github.com/en/actions

---

## Quick Reference Commands

```bash
# Development
npm run electron:dev                    # Run in dev mode with hot reload

# Building
npm run electron:build                  # Build for current platform
npm run electron:build:win              # Build Windows installer
npm run electron:build:mac              # Build macOS DMG
npm run electron:build:linux            # Build Linux AppImage
npm run electron:build:all              # Build all platforms

# Release
git tag -a v1.0.0 -m "Release v1.0.0"  # Create tag
git push origin v1.0.0                  # Push tag (triggers CI/CD)

# Cleanup
rm -rf dist dist-electron node_modules  # Clean all build artifacts
npm install                             # Reinstall dependencies
```

---

**Last Updated:** November 2025  
**Version:** 1.0.0
