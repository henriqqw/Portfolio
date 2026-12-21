import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';

// Full text of each blog post, one Markdown file per post named after its slug.
// Metadata (title, date, tags, cover, PT/EN summaries) stays in src/data/articles.json,
// which the home page and i18n.js also read.
const posts = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/posts' })
});

export const collections = { posts };
