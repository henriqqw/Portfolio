import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://henriquelanzoni.vercel.app',
  output: 'static',
  trailingSlash: 'always',
  vite: {
    server: { host: '127.0.0.1' },
    // Astro only exposes PUBLIC_* to the browser; analytics.js reads VITE_UMAMI_WEBSITE_ID
    envPrefix: ['PUBLIC_', 'VITE_']
  }
});
