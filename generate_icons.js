const sharp = require('sharp');
const path = require('path');

const logo = path.join(__dirname, 'public', 'logo.png');
const resDir = path.join(__dirname, 'android', 'app', 'src', 'main', 'res');

// Android mipmap sizes for legacy icons
const sizes = {
  'mipmap-mdpi': 48,
  'mipmap-hdpi': 72,
  'mipmap-xhdpi': 96,
  'mipmap-xxhdpi': 144,
  'mipmap-xxxhdpi': 192,
};

// Adaptive icon foreground sizes (108dp at each density)
// The safe zone is the inner 66/108 = 61% — logo must fit inside that
const fgSizes = {
  'mipmap-mdpi': 108,
  'mipmap-hdpi': 162,
  'mipmap-xhdpi': 216,
  'mipmap-xxhdpi': 324,
  'mipmap-xxxhdpi': 432,
};

async function generate() {
  for (const [dir, size] of Object.entries(sizes)) {
    const outDir = path.join(resDir, dir);
    
    // ic_launcher.png — full square icon (legacy, no border)
    await sharp(logo)
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 1 } })
      .png()
      .toFile(path.join(outDir, 'ic_launcher.png'));
    
    // ic_launcher_round.png — same, the OS handles the rounding
    await sharp(logo)
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 1 } })
      .png()
      .toFile(path.join(outDir, 'ic_launcher_round.png'));
    
    console.log(`✓ ${dir}: ${size}x${size}`);
  }
  
  // Adaptive icon foregrounds
  // The logo sits in the center 66dp of 108dp (safe zone)
  // So logo takes 66/108 ≈ 61% of the foreground canvas
  for (const [dir, size] of Object.entries(fgSizes)) {
    const outDir = path.join(resDir, dir);
    
    // Safe zone: 66/108 = ~61% of total size
    const safeZone = Math.round(size * 0.61);
    const padding = Math.round((size - safeZone) / 2);
    
    const resized = await sharp(logo)
      .resize(safeZone, safeZone, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    
    // Create transparent canvas with logo centered
    await sharp({
      create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }
    })
      .composite([{ input: resized, top: padding, left: padding }])
      .png()
      .toFile(path.join(outDir, 'ic_launcher_foreground.png'));
    
    console.log(`✓ ${dir} foreground: ${size}x${size} (logo: ${safeZone}x${safeZone})`);
  }
  
  console.log('\nAll icons generated — OnePlus-ready with proper safe zones!');
}

generate().catch(console.error);
