#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Building AIMMED Desktop App...\n');

// Step 1: Build the web app
console.log('📦 Building web application...');
try {
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ Web build completed successfully\n');
} catch (error) {
  console.error('❌ Web build failed:', error.message);
  process.exit(1);
}

// Step 2: Check if dist directory exists
if (!fs.existsSync('dist')) {
  console.error('❌ dist directory not found. Web build may have failed.');
  process.exit(1);
}

// Step 3: Build electron app
console.log('🖥️  Building desktop application...');
try {
  execSync('npx electron-builder -c electron-builder.yml', { stdio: 'inherit' });
  console.log('✅ Desktop build completed successfully\n');
} catch (error) {
  console.error('❌ Desktop build failed:', error.message);
  process.exit(1);
}

// Step 4: Show output information
console.log('🎉 Build completed successfully!');
console.log('\n📁 Generated files are in the dist-electron/ directory:');

const distElectronPath = path.join(process.cwd(), 'dist-electron');
if (fs.existsSync(distElectronPath)) {
  const files = fs.readdirSync(distElectronPath);
  files.forEach(file => {
    const filePath = path.join(distElectronPath, file);
    const stats = fs.statSync(filePath);
    if (stats.isFile()) {
      const sizeInMB = (stats.size / (1024 * 1024)).toFixed(2);
      console.log(`   • ${file} (${sizeInMB} MB)`);
    }
  });
}

console.log('\n🚀 To distribute your app:');
console.log('   1. Copy files from dist-electron/ to your hosting service');
console.log('   2. Or use GitHub Releases to distribute');
console.log('   3. Update download links on your website\n');