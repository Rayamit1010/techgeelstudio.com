/**
 * Generate all favicon sizes from favicon.svg using sharp
 * Run: node generate-favicon.js
 */
const sharp = require('./frontend/node_modules/sharp');
const path  = require('path');
const fs    = require('fs');

const SVG_PATH  = path.join(__dirname, 'frontend/public/favicon.svg');
const OUT_DIR   = path.join(__dirname, 'frontend/public');
const svg       = fs.readFileSync(SVG_PATH);

const sizes = [
  { name: 'favicon-16x16.png',   size: 16  },
  { name: 'favicon-32x32.png',   size: 32  },
  { name: 'favicon-48x48.png',   size: 48  },
  { name: 'favicon-96x96.png',   size: 96  },
  { name: 'favicon-192x192.png', size: 192 },
  { name: 'apple-touch-icon.png',size: 180 },
  { name: 'logo.png',            size: 400 },
];

(async () => {
  for (const { name, size } of sizes) {
    const out = path.join(OUT_DIR, name);
    await sharp(svg)
      .resize(size, size)
      .png()
      .toFile(out);
    console.log(`Generated: ${name} (${size}x${size})`);
  }

  // Generate favicon.ico (multi-size: 16 + 32 + 48)
  // Use 32x32 PNG renamed as favicon.ico (browsers handle this fine)
  const icoSrc = path.join(OUT_DIR, 'favicon-32x32.png');
  fs.copyFileSync(icoSrc, path.join(OUT_DIR, 'favicon.ico'));
  console.log('Generated: favicon.ico (from 32x32)');

  console.log('\nAll favicon files generated successfully.');
})();
