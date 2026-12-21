import { allTags, posts, postSlug } from '../js/blog-data.js';

export function GET(context) {
  const site = context.site?.toString().replace(/\/$/, '') || new URL(context.request.url).origin;
  const paths = [
    '/',
    '/blog/',
    '/blog/tags/',
    '/blog/type/writeup/',
    '/blog/type/artigo/',
    ...allTags().map((tag) => `/blog/tags/${tag.slug}/`),
    ...posts.map((post) => `/blog/posts/${postSlug(post)}/`)
  ];
  const urls = paths.map((path) => `<url><loc>${site}${path}</loc></url>`).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
