const sharp = require('sharp');
const fs = require('fs');

const svg = fs.readFileSync('./public/favicon.svg', 'utf8');

// Render specifically without the CSS media queries for the static PNGs
// We'll replace the CSS class with a hardcoded black fill for the PNG/ICO
const staticSvg = svg.replace('<style>', '<style>.m { fill: #1A1A1A; } /*').replace('</style>', '*/</style>');

async function generate() {
  const buffer = Buffer.from(staticSvg);
  
  // apple-touch-icon.png (180x180)
  await sharp(buffer)
    .resize(180, 180)
    .png()
    .toFile('./public/apple-touch-icon.png');
    
  // favicon-32x32.png
  await sharp(buffer)
    .resize(32, 32)
    .png()
    .toFile('./public/favicon-32x32.png');
    
  // favicon-16x16.png
  await sharp(buffer)
    .resize(16, 16)
    .png()
    .toFile('./public/favicon-16x16.png');
    
  console.log('Icons generated successfully.');
}

generate().catch(console.error);
