/* Checks the built site (dist/) before it goes live; runs at the end of `npm run build`.
   A failed check stops the build, so a page never loses its search data unnoticed. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const read = (file) => readFileSync(DIST + file, 'utf8');
const errors = [];
const site = read('sitemap.xml').match(/<loc>(https:\/\/[^/]+)\//)[1];
// google<code>.html proves to Search Console who owns the site; it is not a page
const files = readdirSync(DIST, { recursive: true }).map((file) => file.replaceAll('\\', '/')).filter((file) => file.endsWith('.html') && !/^google[0-9a-f]+\.html$/.test(file));
const one = (html, pattern) => html.match(pattern)?.[1];
const inDist = (path) => existsSync(DIST + decodeURI(path).slice(1).replace(/\/$/, '/index.html').replace(/^$/, 'index.html'));

const pages = files.map((file) => {
  const html = read(file);
  const path = `/${file.replace(/index\.html$/, '')}`;
  const fail = (message) => errors.push(`${path}: ${message}`);
  const page = {
    path, html, fail,
    url: site + path,
    title: one(html, /<title>(.*?)<\/title>/),
    description: one(html, /<meta name="description" content="(.*?)"/),
    indexed: !/<meta name="robots" content="noindex/.test(html),
    alternates: [...html.matchAll(/hreflang="([^"]+)" href="(https?:[^"]+)"/g)].map(([, lang, href]) => ({ lang, href }))
  };

  if (!page.title) fail('no title');
  if (!page.description) fail('no description');
  if (html.match(/<h1[\s>]/g)?.length !== 1) fail('needs exactly one h1');
  for (const [, src] of html.matchAll(/<img(?![^>]*\balt[=\s>])[^>]*src="([^"]+)"/g)) fail(`image without alt: ${src}`);

  // Links, icons and images have to exist in the build
  for (const [, href] of html.matchAll(/(?:href|src)="(\/(?!\/)[^"#?]*)/g)) {
    if (!inDist(href)) fail(`broken link: ${href}`);
  }
  const image = one(html, /<meta property="og:image" content="(.*?)"/);
  if (!image || !inDist(new URL(image).pathname)) fail(`missing share image: ${image}`);

  if (page.indexed) {
    const canonical = one(html, /<link rel="canonical" href="(.*?)"/);
    if (canonical !== page.url) fail(`canonical is ${canonical}`);
    checkSchema(page);
  }
  return page;
});

function checkSchema({ path, url, html, fail }) {
  let nodes = [];
  try {
    nodes = JSON.parse(one(html, /<script type="application\/ld\+json">(.*?)<\/script>/s))['@graph'];
  } catch {
    return fail('no valid structured data');
  }
  const node = (type) => nodes.find((item) => item['@type'] === type);
  if (node('WebSite')?.name !== 'Henrique Lanzoni' || node('WebSite')?.url !== `${site}/`) fail('WebSite needs the site name and the root address');
  if (!node('Person')) fail('no Person');
  if (!nodes.some((item) => item['@id'] === `${url}#webpage`)) fail('no node for the page itself');
  if (['/', '/en/'].includes(path)) {
    if (!node('ProfilePage')?.mainEntity) fail('home is not a ProfilePage');
  } else if (!(node('BreadcrumbList')?.itemListElement.at(-1).item === url)) fail('breadcrumb does not end at this page');
  if (path.startsWith('/blog/posts/')) {
    const post = node('BlogPosting');
    for (const key of ['headline', 'description', 'image', 'datePublished', 'dateModified', 'author']) if (!post?.[key]) fail(`BlogPosting without ${key}`);
  }
}

const indexed = pages.filter((page) => page.indexed);
for (const key of ['title', 'description']) {
  const seen = new Map();
  for (const page of indexed) {
    if (seen.has(page[key])) page.fail(`same ${key} as ${seen.get(page[key])}`);
    else seen.set(page[key], page.path);
  }
}
// Each translation has to point back, or Google ignores the pair
for (const page of indexed) {
  for (const { lang, href } of page.alternates) {
    const other = indexed.find((item) => item.url === href);
    if (!other) page.fail(`hreflang ${lang} points to a page that is not indexed: ${href}`);
    else if (!other.alternates.some((item) => item.href === page.url)) page.fail(`${href} does not link back`);
  }
}
// The sitemap lists every indexed page and nothing else
const listed = new Set([...read('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(([, loc]) => loc));
for (const page of indexed) if (!listed.delete(page.url)) page.fail('not in the sitemap');
for (const loc of listed) errors.push(`sitemap lists a page that is not indexed: ${loc}`);
if (!read('robots.txt').includes(`Sitemap: ${site}/sitemap.xml`)) errors.push('robots.txt does not name the sitemap');
if (!existsSync(`${DIST}favicon.ico`)) errors.push('no favicon.ico');

if (errors.length) {
  console.error(`SEO check failed:\n${errors.map((error) => `  ${error}`).join('\n')}`);
  process.exit(1);
}
console.log(`SEO check passed: ${pages.length} pages, ${indexed.length} for search engines`);
