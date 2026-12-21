/* Writes the static logo files in public/brand from src/js/pixel-logo.js.
   `node scripts/build-logo.mjs` after changing a glyph or a color. */
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pixelLogoSvg } from '../src/js/pixel-logo.js';

const OUT = fileURLToPath(new URL('../public/brand/', import.meta.url));
mkdirSync(OUT, { recursive: true });

const FULL = [{ text: 'HENRIQUE', tone: 'base' }, { text: 'LANZONI', tone: 'accent' }];
const SHORT = [{ text: 'HENRIQUE', tone: 'base' }];
const MARK = [{ text: 'H', tone: 'base' }, { text: 'L', tone: 'accent' }];

const dark = { base: '#c9c7c2', baseShadow: '#4a4a50', accent: '#ff2d3d', accentShadow: '#7a1620' };
const light = { base: '#1c1612', baseShadow: '#b9a988', accent: '#b3261e', accentShadow: '#e0b49a' };

const files = {
  'logo.svg': pixelLogoSvg(FULL, dark),
  'logo-light.svg': pixelLogoSvg(FULL, light),
  'logo-short.svg': pixelLogoSvg(SHORT, dark),
  'logo-mark.svg': pixelLogoSvg(MARK, dark)
};
for (const [name, svg] of Object.entries(files)) {
  writeFileSync(OUT + name, svg);
  console.log('public/brand/' + name);
}
