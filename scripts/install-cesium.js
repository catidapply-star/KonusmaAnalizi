const { execSync } = require('child_process');

try {
  console.log('Installing Cesium and FFmpeg dependencies...');
  
  const packages = [
    'cesium@^1.118.0',
    'ffmpeg-static@^5.2.0',
    'fluent-ffmpeg@^2.1.2',
    'formidable@^3.5.0',
    'fs-extra@^11.2.0'
  ];

  console.log('Installing packages:', packages.join(', '));
  
  execSync(`npm install ${packages.join(' ')}`, { 
    stdio: 'inherit',
    cwd: process.cwd()
  });
  
  console.log('✔ Dependencies installed successfully');
  
  // Run Cesium copy script
  console.log('Running Cesium copy script...');
  require('./copy-cesium.js');
  
} catch (error) {
  console.error('✗ Installation failed:', error.message);
  console.log('You may need to run the following commands manually:');
  console.log('npm install cesium@^1.118.0 ffmpeg-static@^5.2.0 fluent-ffmpeg@^2.1.2 formidable@^3.5.0 fs-extra@^11.2.0');
  console.log('node scripts/copy-cesium.js');
  process.exit(1);
}
