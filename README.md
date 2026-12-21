# Henrique Lanzoni — portfolio

Portfolio, blog local e feed RSS em Astro. O visual usa base escura, tipografia monoespaçada e acento vermelho.

## Desenvolvimento

```bash
npm install
npm run dev
```

O Astro inicia em `http://127.0.0.1:4321` com hot reload. Rotas locais:

- `/` — portfolio
- `/blog/` — artigos
- `/blog/tags/` — tags
- `/blog/posts/<slug>/` — página de artigo
- `/feed.xml` — RSS

## Build

```bash
npm run build
npm run preview
```

## Estrutura

- `src/pages/` — rotas Astro, páginas de artigos e endpoints RSS/sitemap
- `src/layouts/` — layouts do portfolio e do blog
- `src/components/` — cartões de artigos e estatísticas de projetos
- `src/data/articles.json` — metadados dos artigos e tags
- `src/styles/` — identidade visual e estilos responsivos
- `public/images/` — imagens públicas dos projetos, certificados e artigos
- `src/js/` — interações progressivas em JavaScript

O feed RSS é gerado a partir de `src/data/articles.json`. O catálogo tem títulos, resumos, datas e imagens que já estavam no portfolio; o texto integral dos artigos ainda precisa ser adicionado ao projeto.
