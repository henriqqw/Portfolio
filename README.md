# Henrique Lanzoni — portfolio

Portfolio, blog local e feed RSS em Astro. O visual usa base escura, tipografia monoespaçada e acento vermelho.

## Desenvolvimento

```bash
npm install
npm run dev
```

O Astro inicia em `http://127.0.0.1:4321` com hot reload. Rotas locais:

- `/` — portfolio em português; `/en/` em inglês
- `/blog/` e `/en/blog/` — artigos, tags e tipos
- `/blog/posts/<slug>/` — página de artigo, no idioma do texto (inglês)
- `/feed.xml` — RSS com o texto completo

## Build

```bash
npm run build
npm run preview
```

## SEO

- `src/lib/schema.js` — dados estruturados (perfil, site, artigos e trilha de navegação)
- `src/components/BaseHead.astro` — título, descrição, canonical, idiomas, imagem de compartilhamento e ícones
- `scripts/check-seo.mjs` — roda no fim do build e o interrompe se faltar título, canonical, sitemap, dados estruturados ou houver link quebrado

## Estrutura

- `src/pages/[...lang]/` — rotas que existem em PT e EN
- `src/pages/blog/posts/` — páginas de artigo; `src/pages/feed.xml.ts` e `sitemap.xml.ts` — feed e sitemap
- `src/data/strings.js` — textos da interface em PT e EN, renderizados no build
- `src/data/projects.js` — cards de projeto, na ordem em que aparecem
- `src/data/articles.json` — metadados dos artigos; o texto fica em `src/content/posts/<slug>.md`
- `src/styles/` — identidade visual e estilos responsivos
- `src/js/` — interações progressivas em JavaScript
- `api/track.js` — recebe os eventos de analytics e repassa ao servidor

## Variáveis na Vercel

- `ANALYTICS_ENDPOINT` (use `https://`) e `ANALYTICS_KEY` — sem as duas, os eventos são descartados
- `VITE_UMAMI_WEBSITE_ID` — opcional, carrega o Umami
- `PUBLIC_GOOGLE_VERIFICATION` — opcional, código da meta tag do Google Search Console

A imagem de compartilhamento é gerada com `npm run build:og` a partir de `scripts/og-image.html`. Os ícones (`favicon.ico` e PNGs) saem de `public/favicon/favicon.svg` com `npm run build:favicon`.
