import { STRINGS } from '../data/strings.js';

export const LANGS = ['pt', 'en'];
export const HTML_LANG = { pt: 'pt-BR', en: 'en' };

/* getStaticPaths entries for a [...lang] route: / in PT, /en/ in EN */
export const langPaths = () => LANGS.map((lang) => ({ params: { lang: lang === 'pt' ? undefined : lang }, props: { lang } }));

export const url = (lang, path = '') => (lang === 'en' ? '/en/' : '/') + path;

/* Returns t(key) for one language; an unknown key fails the build */
export function useStrings(lang) {
  return (key) => {
    const entry = STRINGS[key];
    if (!entry) throw new Error(`Missing string: ${key}`);
    return entry[lang];
  };
}
