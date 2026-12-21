import rss from '@astrojs/rss';
import { posts, postSlug } from '../js/blog-data.js';

export async function GET(context) {
  const site = new URL(context.request.url).origin;
  return rss({
    title: 'Henrique Lanzoni — Artigos',
    description: 'Artigos sobre software, automação e segurança.',
    site,
    customData: '<language>pt-br</language>',
    items: posts.map((post) => ({
      title: post.title,
      link: `/blog/posts/${postSlug(post)}/`,
      pubDate: new Date(`${post.date}T12:00:00Z`),
      description: post.desc.pt,
      categories: post.tags,
      author: 'Henrique Lanzoni'
    }))
  });
}
