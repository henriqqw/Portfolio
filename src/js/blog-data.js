import articles from '../data/articles.json';

export const posts = [...articles].sort((a, b) => b.date.localeCompare(a.date));

export function postSlug(post) {
  return post.slug || post.id;
}

export function tagSlug(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function allTags() {
  const counts = new Map();
  for (const post of posts) {
    for (const tag of post.tags) counts.set(tag, (counts.get(tag) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count, slug: tagSlug(name) }))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export function articleKind(post) {
  return post.kind || 'ARTIGO';
}
