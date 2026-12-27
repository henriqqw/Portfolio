import { allTags, isThinTag, posts, postSlug } from '../js/blog-data.js';

export function GET(context) {
  const site = context.site.toString();
  const latest = posts[0].date;

  // Pages that exist in PT and EN list each other as alternates
  const pairs = [
    { path: '' },
    { path: 'blog/', lastmod: latest },
    { path: 'blog/tags/', lastmod: latest },
    ...allTags().filter((tag) => !isThinTag(tag)).map((tag) => ({ path: `blog/tags/${tag.slug}/` }))
  ];
  const urls = pairs.flatMap(({ path, lastmod }) => {
    const links = [['pt-BR', ''], ['en', 'en/']]
      .map(([lang, prefix]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${site}${prefix}${path}"/>`).join('');
    return ['', 'en/'].map((prefix) => entry(`${site}${prefix}${path}`, lastmod, links));
  });
  urls.push(...posts.map((post) => entry(`${site}blog/posts/${postSlug(post)}/`, post.date)));

  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}

function entry(loc, lastmod, links = '') {
  return `<url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${links}</url>`;
}
