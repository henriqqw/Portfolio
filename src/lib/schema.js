/* Structured data (schema.org) read by search engines. One Person and one WebSite for the
   whole site: every page points at them by @id, with the home page as the main address. */
import { HTML_LANG, url } from './i18n.js';

const NAME = 'Henrique Lanzoni';
export const absolute = (site, path) => new URL(path, site).toString();
// Dates in the data have no time; noon in Brazil keeps the same day in any reader's time zone
export const isoDate = (date) => `${date}T12:00:00-03:00`;

export const graph = (...nodes) => ({ '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) });

// Google takes the site name in its results from here (only from the root home page)
export const webSite = (site) => ({
  '@type': 'WebSite',
  '@id': `${site}#website`,
  name: NAME,
  alternateName: ['henriqqw', new URL(site).hostname],
  url: `${site}`,
  inLanguage: Object.values(HTML_LANG),
  publisher: { '@id': `${site}#person` }
});

export const person = (site, details = {}) => ({
  '@type': 'Person',
  '@id': `${site}#person`,
  name: NAME,
  alternateName: 'henriqqw',
  url: `${site}`,
  sameAs: ['https://github.com/henriqqw', 'https://www.linkedin.com/in/henrique-lanzoni-ab0828371/'],
  ...details
});

export const page = (site, { type = 'WebPage', path, title, description, lang, ...rest }) => ({
  '@type': type,
  '@id': `${absolute(site, path)}#webpage`,
  url: absolute(site, path),
  name: title,
  description,
  inLanguage: HTML_LANG[lang],
  isPartOf: { '@id': `${site}#website` },
  ...rest
});

/* trail: [{ name, path }] after the home page, in the same order as the visible breadcrumb */
export const breadcrumb = (site, lang, trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: NAME, path: url(lang) }, ...trail].map(({ name, path }, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: absolute(site, path)
  }))
});
