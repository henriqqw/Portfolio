import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { renderArticleCards } from './src/js/articles.js';
import { injectRepoStats } from './src/js/github-stats.js';

const ARTICLES_FILE = fileURLToPath(new URL('./src/data/articles.json', import.meta.url));
const ARTICLES_SLOT = /<!-- articles:list[^>]*-->/;
const STATS_FILE = fileURLToPath(new URL('./src/data/github-stats.json', import.meta.url));

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

/* Renders synced data into index.html: the Medium article cards from
   articles.json and the GitHub stats row on each project card.
   Runs "pre" so Vite still rewrites the card image URLs to hashed assets. */
function syncedContent() {
  const files = [ARTICLES_FILE, STATS_FILE];
  return {
    name: 'synced-content',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        html = html.replace(ARTICLES_SLOT, renderArticleCards(readJson(ARTICLES_FILE)));
        return injectRepoStats(html, readJson(STATS_FILE));
      }
    },
    configureServer(server) {
      server.watcher.add(files);
      server.watcher.on('change', (file) => {
        if (files.includes(file)) server.ws.send({ type: 'full-reload' });
      });
    }
  };
}

export default defineConfig({
  plugins: [syncedContent()]
});
