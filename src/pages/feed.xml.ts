import rss from '@astrojs/rss';
import { getEntry } from 'astro:content';
import { posts, postSlug } from '../js/blog-data.js';

// The articles are in English, so the feed is too; each item carries the full text
export async function GET(context) {
  const site = context.site;
  const items = await Promise.all(posts.map(async (post) => {
    const entry = await getEntry('posts', postSlug(post));
    return {
      title: post.title,
      link: `/blog/posts/${postSlug(post)}/`,
      pubDate: new Date(`${post.date}T12:00:00Z`),
      description: post.desc.en,
      categories: post.tags,
      content: entry?.rendered && feedHtml(entry.rendered.html, site),
      customData: '<dc:creator>Henrique Lanzoni</dc:creator>'
    };
  }));
  return rss({
    title: 'Henrique Lanzoni — Articles',
    description: 'Software, automation and security, from real projects.',
    site,
    xmlns: { dc: 'http://purl.org/dc/elements/1.1/', atom: 'http://www.w3.org/2005/Atom' },
    customData: `<language>en</language><atom:link href="${new URL('/feed.xml', site)}" rel="self" type="application/rss+xml"/>`,
    items
  });
}

// Readers have no use for the copy bar or syntax colours, and need absolute URLs
function feedHtml(html, site) {
  return html
    .replace(/<div class="code-bar">.*?<\/div>/gs, '')
    .replace(/<span[^>]*>|<\/span>/g, '')
    .replace(/ (?:style|class|tabindex|data-[\w-]+)="[^"]*"/g, '')
    .replace(/ (src|href)="\/(?!\/)/g, ` $1="${site}`);
}
