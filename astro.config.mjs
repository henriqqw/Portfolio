import { defineConfig } from 'astro/config';
import { codeThemeDark, codeThemeLight, codeFrameTransformer } from './src/lib/code-theme.mjs';

export default defineConfig({
  site: 'https://henriquelanzoni.vercel.app',
  output: 'static',
  trailingSlash: 'always',
  // CSS goes inside each page: a page kept by a browser from before a deploy would otherwise
  // ask for a stylesheet that no longer exists and show up as plain HTML
  build: { inlineStylesheets: 'always' },
  markdown: {
    shikiConfig: {
      // Both themes are emitted as CSS variables; blog.css switches them with data-theme
      themes: { light: codeThemeLight, dark: codeThemeDark },
      defaultColor: false,
      wrap: false,
      transformers: [codeFrameTransformer]
    }
  },
  vite: {
    server: { host: '127.0.0.1' },
    // Astro only exposes PUBLIC_* to the browser; analytics.js reads VITE_UMAMI_WEBSITE_ID
    envPrefix: ['PUBLIC_', 'VITE_']
  }
});
