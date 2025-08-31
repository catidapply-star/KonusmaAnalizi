import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

(async () => {
  try {
    console.log('Copying Cesium static assets...');
    
    const src = path.join(__dirname, '..', 'node_modules', 'cesium', 'Build', 'Cesium');
    const dest = path.join(__dirname, '..', 'public', 'cesium');
    
    // Check if source exists
    if (!fs.existsSync(src)) {
      console.warn('⚠ Cesium source directory not found at:', src);
      console.log('Make sure cesium package is installed first with: npm install cesium');
      return;
    }
    
    // Ensure destination directory exists
    await fs.ensureDir(dest);
    
    // Copy Cesium static assets
    await fs.copy(src, dest, { overwrite: true });
    
    console.log('✔ Cesium static assets copied to /public/cesium');
    
    // Verify critical files exist
    const criticalFiles = [
      'Cesium.js',
      'Widgets/widgets.css',
      'Workers/createVerticesFromQuantizedTerrainMesh.js'
    ];
    
    for (const file of criticalFiles) {
      const filePath = path.join(dest, file);
      if (fs.existsSync(filePath)) {
        console.log(`✔ Found ${file}`);
      } else {
        console.warn(`⚠ Missing ${file}`);
      }
    }
    
  } catch (e) {
    console.warn('⚠ Could not copy Cesium assets:', e.message);
    
    // Create minimal structure if copy fails
    try {
      const dest = path.join(__dirname, '..', 'public', 'cesium');
      await fs.ensureDir(dest);
      await fs.writeFile(path.join(dest, '.gitkeep'), '');
      console.log('✔ Created minimal cesium directory structure');
    } catch (fallbackError) {
      console.error('✗ Failed to create cesium directory:', fallbackError.message);
    }
  }
})();
