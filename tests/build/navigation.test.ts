import { beforeAll, describe, expect, it } from 'vitest';
import { assertBuilt, exists, hrefs, html, htmlFiles, urlOf } from './helpers';

beforeAll(assertBuilt);

const readPages = () => htmlFiles().filter((f) => /^(de\/)?read\//.test(f));
const prefixOf = (file: string) => (file.startsWith('de/') ? '/de' : '');
const SECTIONS = ['blog', 'projects', 'journey', 'cv', 'about'] as const;

describe('global navigation', () => {
  it.each(readPages())('%s has the main nav with all sections, contact, search, language and terminal', (file) => {
    const doc = html(file);
    // Imprint and privacy are German pages under /read/, so they navigate in German.
    const p = doc.querySelector('html')?.getAttribute('lang') === 'de' ? '/de' : '';
    const nav = doc.querySelector('header nav[data-site-nav]');
    expect(nav, 'main nav').not.toBeNull();
    const links = hrefs(nav!);
    for (const s of SECTIONS) expect(links, s).toContain(`${p}/read/${s}/`);
    expect(links, 'contact').toContain(`${p}/read/about/#contact`);
    const header = doc.querySelector('header')!;
    expect(hrefs(header), 'search').toContain(`${p}/read/search/`);
    expect(hrefs(header), 'terminal').toContain(`${p}/`);
    expect(header.querySelector('a[hreflang]'), 'language').not.toBeNull();
  });

  it.each(readPages())('%s marks at most one nav item as current', (file) => {
    const current = html(file).querySelectorAll('header nav[data-site-nav] [aria-current]');
    expect(current.length).toBeLessThanOrEqual(1);
  });

  it('marks the section page with aria-current="page" and a child page with aria-current="true"', () => {
    const cur = (file: string) => html(file).querySelector('header nav[data-site-nav] [aria-current]');
    expect(cur('read/blog/index.html')?.getAttribute('aria-current')).toBe('page');
    expect(cur('read/blog/index.html')?.getAttribute('href')).toBe('/read/blog/');
    expect(cur('read/blog/tokenization-compliance-layer/index.html')?.getAttribute('aria-current')).toBe('true');
    expect(cur('read/blog/tokenization-compliance-layer/index.html')?.getAttribute('href')).toBe('/read/blog/');
    expect(cur('de/read/projects/white-label-robo-advisor/index.html')?.getAttribute('href')).toBe('/de/read/projects/');
  });

  it('marks the brand as current on the reading home', () => {
    expect(html('read/index.html').querySelector('header a[data-brand]')?.getAttribute('aria-current')).toBe('page');
  });

  it('has a phone menu button that controls a dialog with the same links', () => {
    const doc = html('read/cv/index.html');
    const button = doc.querySelector('header button[data-menu-open]');
    expect(button?.getAttribute('aria-controls')).toBeTruthy();
    const dialog = doc.querySelector(`dialog#${button!.getAttribute('aria-controls')}`);
    expect(dialog, 'dialog').not.toBeNull();
    for (const s of SECTIONS) expect(hrefs(dialog!)).toContain(`/read/${s}/`);
    expect(dialog!.querySelector('button[data-menu-close]')).not.toBeNull();
  });
});

describe('breadcrumbs', () => {
  it.each([
    ['read/blog/tokenization-compliance-layer/index.html', ['/read/', '/read/blog/']],
    ['de/read/blog/tokenization-compliance-layer/index.html', ['/de/read/', '/de/read/blog/']],
    ['read/projects/white-label-robo-advisor/index.html', ['/read/', '/read/projects/']],
    ['read/blog/tags/bitcoin/index.html', ['/read/', '/read/blog/']],
  ])('%s has a breadcrumb trail ending in the current page', (file, trail) => {
    const crumbs = html(file).querySelector('nav[aria-label="Breadcrumb"], nav[aria-label="Brotkrumen"]');
    expect(crumbs, 'breadcrumb nav').not.toBeNull();
    const items = crumbs!.querySelectorAll('ol > li');
    expect(hrefs(crumbs!).slice(0, trail.length)).toEqual(trail);
    expect(items.at(-1)!.querySelector('[aria-current="page"]')).not.toBeNull();
  });
});

describe('previous and next', () => {
  const pager = (file: string) => html(file).querySelector('nav[data-pager]');

  // EN order (newest first): tokenization-compliance-layer (2026-05-20), europes-dlt-settlement-stack (04-24).
  it('the oldest post has only a newer neighbour', () => {
    const p = pager('read/blog/europes-dlt-settlement-stack/index.html')!;
    expect(p.querySelector('[rel="prev"]')).toBeNull();
    expect(p.querySelector('[rel="next"]')?.getAttribute('href')).toBe('/read/blog/tokenization-compliance-layer/');
  });

  it('the newest post has only an older neighbour', () => {
    const p = pager('read/blog/tokenization-compliance-layer/index.html')!;
    expect(p.querySelector('[rel="next"]')).toBeNull();
    expect(p.querySelector('[rel="prev"]')?.getAttribute('href')).toBe('/read/blog/europes-dlt-settlement-stack/');
  });

  it('project pages link to another project', () => {
    expect(hrefs(pager('read/projects/white-label-robo-advisor/index.html')!).some((h) => h.startsWith('/read/projects/'))).toBe(true);
  });
});

describe('tags', () => {
  it('builds a tag page per tag and language', () => {
    for (const f of ['read/blog/tags/bitcoin/index.html', 'read/blog/tags/compliance/index.html', 'de/read/blog/tags/tokenisierung/index.html', 'read/blog/tags/digital-assets/index.html']) {
      expect(exists(f), f).toBe(true);
    }
  });

  it('a tag page lists only posts with that tag', () => {
    // Posts outside the tag are rendered with `hidden` (works without JS) so the in-place filter can reveal them.
    const visible = html('read/blog/tags/bitcoin/index.html').querySelectorAll('main .post-list > li:not([hidden])');
    const links = visible.flatMap((li) => hrefs(li));
    expect(links).toContain('/read/blog/europes-dlt-settlement-stack/');
    expect(links).not.toContain('/read/blog/tokenization-compliance-layer/');
  });

  it('the writing index offers the tag filter as links to the tag pages', () => {
    const filter = html('read/blog/index.html').querySelector('nav[data-tag-filter]');
    expect(filter).not.toBeNull();
    expect(hrefs(filter!)).toContain('/read/blog/tags/bitcoin/');
    expect(filter!.querySelector('[aria-current="page"]')?.getAttribute('href')).toBe('/read/blog/');
  });

  it('post tags link to their tag pages', () => {
    expect(hrefs(html('read/blog/tokenization-compliance-layer/index.html').querySelector('article .tags')!)).toContain('/read/blog/tags/compliance/');
  });
});

describe('reading home', () => {
  it.each(['read/index.html', 'de/read/index.html'])('%s has intro, featured projects, latest posts and a CV/contact CTA', (file) => {
    const doc = html(file);
    const p = prefixOf(file);
    const main = doc.querySelector('main')!;
    expect(main.querySelector('h1')).not.toBeNull();
    expect(main.querySelector('[data-home="projects"] a[href^="' + p + '/read/projects/"]')).not.toBeNull();
    expect(main.querySelector('[data-home="posts"] a[href^="' + p + '/read/blog/"]')).not.toBeNull();
    const cta = hrefs(main.querySelector('[data-home="cta"]')!);
    expect(cta).toContain(`${p}/read/cv/`);
    expect(cta).toContain(`${p}/read/about/#contact`);
    expect(main.querySelector('.read-hero'), 'old hero is gone').toBeNull();
  });
});

describe('footer', () => {
  it.each(readPages())('%s footer links imprint, privacy, RSS and the source on GitHub', (file) => {
    const links = hrefs(html(file).querySelector('footer')!);
    expect(links).toContain('/read/imprint/');
    expect(links).toContain('/read/privacy/');
    expect(links.some((h) => h.endsWith('rss.xml'))).toBe(true);
    expect(links).toContain('https://github.com/ThorbenD/dreier.world');
  });
});

describe('urls', () => {
  it('every internal link on reading pages resolves to a built page', () => {
    const missing = new Set<string>();
    const built = new Set(htmlFiles().map(urlOf));
    for (const f of readPages()) {
      for (const h of hrefs(html(f))) {
        if (!h.startsWith('/') || h.startsWith('//') || /\.(xml|png|svg|ico|pdf)$/.test(h)) continue;
        const path = h.split('#')[0]!;
        if (!built.has(path)) missing.add(`${f} -> ${h}`);
      }
    }
    expect([...missing]).toEqual([]);
  });
});
