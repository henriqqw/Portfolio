/* Writes the PNG and ICO icons from public/favicon/favicon.svg.
   `node scripts/build-favicon.mjs` after changing the drawing. Google Search reads ICO and
   PNG but not SVG, and keeps icons by address: use a new file name when the drawing changes. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url));
const svg = readFileSync(`${PUBLIC}favicon/favicon.svg`, 'utf8');
const png = (source, size) => sharp(Buffer.from(source), { density: (72 * size) / 32 }).resize(size, size).png().toBuffer();

// An .ico is a small directory followed by the PNG files themselves
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((size) => png(svg, size)));
const directory = Buffer.alloc(6 + 16 * sizes.length);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);
let offset = directory.length;
images.forEach((image, i) => {
  const at = 6 + 16 * i;
  directory.writeUInt8(sizes[i], at);
  directory.writeUInt8(sizes[i], at + 1);
  directory.writeUInt16LE(1, at + 4);
  directory.writeUInt16LE(32, at + 6);
  directory.writeUInt32LE(image.length, at + 8);
  directory.writeUInt32LE(offset, at + 12);
  offset += image.length;
});
writeFileSync(`${PUBLIC}favicon.ico`, Buffer.concat([directory, ...images]));
writeFileSync(`${PUBLIC}favicon/icon-192.png`, await png(svg, 192));
// iOS rounds the corners by itself, so this one is a full square
writeFileSync(`${PUBLIC}apple-touch-icon.png`, await png(svg.replace(' rx="6"', ''), 180));
