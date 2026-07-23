import sharp from 'sharp';
import fs from 'fs';
import pngToIco from 'png-to-ico';

const svg = fs.readFileSync('./public/favicon.svg', 'utf8');
const staticSvg = svg.replace('<style>', '<style>.m { fill: #1A1A1A; } /*').replace('</style>', '*/</style>');

async function generate() {
  const buffer = Buffer.from(staticSvg);
  
  await sharp(buffer).resize(180, 180).png().toFile('./public/apple-touch-icon.png');
  await sharp(buffer).resize(32, 32).png().toFile('./public/favicon-32x32.png');
  await sharp(buffer).resize(16, 16).png().toFile('./public/favicon-16x16.png');
    
  const buf = await pngToIco(['./public/favicon-32x32.png', './public/favicon-16x16.png']);
  fs.writeFileSync('./public/favicon.ico', buf);

  console.log('Icons generated successfully.');
}

generate().catch(console.error);
