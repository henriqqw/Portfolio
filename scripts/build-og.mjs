/* Renders scripts/og-image.html to public/og/home-{pt,en}.png with a local Chrome.
   Set CHROME_PATH if Chrome is not in the default Windows location. */
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const page = new URL('./og-image.html', import.meta.url).href;
const out = fileURLToPath(new URL('../public/og/', import.meta.url));
mkdirSync(out, { recursive: true });
for (const lang of ['pt', 'en']) {
  execFileSync(chrome, ['--headless=new', '--hide-scrollbars', '--window-size=1200,630', '--virtual-time-budget=3000', `--screenshot=${out}home-${lang}.png`, `${page}#${lang}`]);
}
