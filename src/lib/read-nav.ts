/** Helpers for the reading mode's navigation: tag urls, previous/next, current state. */

const UMLAUTS: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' };

/** "Software Engineering" -> "software-engineering", "Über" -> "ueber" */
export function tagSlug(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/[äöüß]/g, (c) => UMLAUTS[c]!)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Neighbours of `key` in a newest-first list. */
export function neighbours<T>(list: readonly T[], key: string, keyOf: (item: T) => string): { newer: T | undefined; older: T | undefined } {
  const i = list.findIndex((item) => keyOf(item) === key);
  if (i < 0) return { newer: undefined, older: undefined };
  return { newer: list[i - 1], older: list[i + 1] };
}

/** aria-current for a nav link: "page" on the page itself, "true" inside its section. Fragment links never match. */
export function currentState(pathname: string, href: string): 'page' | 'true' | undefined {
  if (href.includes('#')) return undefined;
  if (pathname === href) return 'page';
  return pathname.startsWith(href) ? 'true' : undefined;
}
