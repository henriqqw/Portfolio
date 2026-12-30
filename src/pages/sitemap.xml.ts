import { allTags, isThinTag, posts, postSlug, tagSlug } from '../js/blog-data.js';

export function GET(context) {
  const site = context.site.toString();
  const latest = posts[0].date;

  // lastmod only uses article dates: a made-up date teaches Google to ignore the field
  // Pages that exist in PT and EN list each other as alternates
  const pairs = [
    { path: '', lastmod: latest },
    { path: 'blog/', lastmod: latest },
    { path: 'blog/tags/', lastmod: latest },
    ...allTags().filter((tag) => !isThinTag(tag)).map((tag) => ({
      path: `blog/tags/${tag.slug}/`,
      lastmod: posts.find((post) => post.tags.some((name) => tagSlug(name) === tag.slug)).date
    }))
  ];
  const urls = pairs.flatMap(({ path, lastmod }) => {
    const links = [['pt-BR', ''], ['en', 'en/'], ['x-default', 'en/']]
      .map(([lang, prefix]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${site}${prefix}${path}"/>`).join('');
    return ['', 'en/'].map((prefix) => entry(`${site}${prefix}${path}`, lastmod, links));
  });
  urls.push(...posts.map((post) => entry(`${site}blog/posts/${postSlug(post)}/`, post.updated || post.date,
    `<image:image><image:loc>${new URL(post.image.src, site)}</image:loc></image:image>`)));

  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls.join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}

function entry(loc, lastmod, extra = '') {
  return `<url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${extra}</url>`;
}
