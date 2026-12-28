import type { Lang } from './content-index/types';

export const SITE_ORIGIN = 'https://dreier.world';
export const LANGS: readonly Lang[] = ['en', 'de'];

const prefix = (lang: Lang) => (lang === 'en' ? '' : `/${lang}`);
const trim = (path: string) => path.replace(/^\/+|\/+$/g, '');

export function homeUrl(lang: Lang): string {
  return `${prefix(lang)}/`;
}

/** Reading-mode url, e.g. readUrl('de', 'blog/x') -> /de/read/blog/x/ */
export function readUrl(lang: Lang, path = ''): string {
  const rest = trim(path);
  return `${prefix(lang)}/read/${rest ? `${rest}/` : ''}`;
}

/** Imprint and privacy exist only in German at /read/imprint/ and /read/privacy/. */
export const IMPRINT_URL = '/read/imprint/';
export const PRIVACY_URL = '/read/privacy/';

/** Public repository of this site. */
export const SOURCE_URL = 'https://github.com/ThorbenD/dreier.world';

export function feedUrl(lang: Lang): string {
  return `${prefix(lang)}/rss.xml`;
}

export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'de' : 'en';
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_ORIGIN).href;
}
