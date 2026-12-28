import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { contentIndexSchema } from '../../src/lib/content-index/schema';
import { assertBuilt, DIST, exists, hrefs, html, htmlFiles, ORIGIN, read, urlOf } from './helpers';

const NAME = 'Thorben Dreier';
const ROLE = { en: 'Senior Fullstack Engineer · crypto & digital assets in banking', de: 'Senior Fullstack Engineer · Krypto & digitale Vermögenswerte im Bankenumfeld' };
const BIO = { en: 'Software engineer in banking, somewhere between technical innovation and regulation', de: 'Softwareentwickler im Bankenumfeld, irgendwo zwischen technischer Innovation und Regulatorik' };
const EN_ONLY = 'europes-dlt-settlement-stack';

beforeAll(assertBuilt);

describe.each([
  ['en', 'index.html', ''],
  ['de', 'de/index.html', '/de'],
] as const)('home page %s (no JS)', (lang, file, prefix) => {
  it('contains name, role and bio as server-rendered text', () => {
    const text = html(file).textContent;
    expect(text).toContain(NAME);
    expect(text).toContain(ROLE[lang]);
    expect(text).toContain(BIO[lang]);
  });

  it('links to CV, projects, blog, contact and the reading mode', () => {
    const links = hrefs(html(file));
    for (const target of ['/read/cv/', '/read/projects/', '/read/blog/', '/read/']) {
      expect(links).toContain(`${prefix}${target}`);
    }
    expect(links.some((h) => h.startsWith('mailto:') || h.includes('#contact'))).toBe(true);
  });

  it('has meta description and Open Graph tags', () => {
    const doc = html(file);
    expect(doc.querySelector('meta[name="description"]')?.getAttribute('content')).toBeTruthy();
    for (const prop of ['og:title', 'og:description', 'og:url', 'og:type', 'og:locale']) {
      expect(doc.querySelector(`meta[property="${prop}"]`)?.getAttribute('content'), prop).toBeTruthy();
    }
    expect(doc.querySelector('html')?.getAttribute('lang')).toBe(lang);
  });

  it('provides the terminal mount points: #terminal-root with data-lang and a valid inline #content-index', () => {
    const doc = html(file);
    expect(doc.querySelector('#terminal-root')?.getAttribute('data-lang')).toBe(lang);
    const script = doc.querySelector('script#content-index');
    expect(script?.getAttribute('type')).toBe('application/json');
    const index = contentIndexSchema.parse(JSON.parse(script?.textContent ?? ''));
    expect(index.lang).toBe(lang);
  });
});

describe('hreflang and canonical', () => {
  const pages = htmlFiles().filter((f) => f === 'index.html' || f.startsWith('read/') || f.startsWith('de/'));

  it('covers the expected reading-mode pages', () => {
    const urls = pages.map(urlOf);
    for (const u of ['/read/', '/read/blog/', '/read/projects/', '/read/journey/', '/read/cv/', '/read/about/', '/read/now/', '/read/search/', '/read/imprint/', '/read/privacy/', '/de/read/cv/', '/de/read/blog/']) {
      expect(urls).toContain(u);
    }
    expect(urls).not.toContain('/de/read/imprint/');
  });

  it.each(pages)('%s has a canonical url on the site origin', (file) => {
    const canonical = html(file).querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '';
    expect(canonical.startsWith(ORIGIN + '/')).toBe(true);
  });

  // Tag pages are per language (tags are translated), so they have no alternate.
  it.each(pages.filter((f) => !/read\/(imprint|privacy)\//.test(f) && !f.includes(EN_ONLY) && !f.includes('/blog/tags/')))('%s has hreflang en and de alternates', (file) => {
    const doc = html(file);
    const alt = (l: string) => doc.querySelector(`link[rel="alternate"][hreflang="${l}"]`)?.getAttribute('href') ?? '';
    expect(alt('en').startsWith(ORIGIN)).toBe(true);
    expect(alt('de').startsWith(ORIGIN + '/de/')).toBe(true);
    expect(doc.querySelector('link[rel="alternate"][hreflang="x-default"]')).not.toBeNull();
  });

  it('German-only pages carry only a de alternate', () => {
    const doc = html('read/imprint/index.html');
    expect(doc.querySelector('html')?.getAttribute('lang')).toBe('de');
    expect(doc.querySelector('link[rel="alternate"][hreflang="de"]')).not.toBeNull();
    expect(doc.querySelector('link[rel="alternate"][hreflang="en"]')).toBeNull();
  });
});

describe('content index JSON', () => {
  it.each(['en', 'de'] as const)('/index/%s.json validates against ContentIndex', (lang) => {
    const index = contentIndexSchema.parse(JSON.parse(read(`index/${lang}.json`)));
    expect(index.lang).toBe(lang);
    expect(index.posts.length).toBeGreaterThan(0);
    expect(index.projects.length).toBeGreaterThan(0);
    expect(index.journey.length).toBeGreaterThan(0);
    expect(index.cv.sections.length).toBeGreaterThan(0);
  });

  it('marks the EN-only post in the DE index and points to the DE notice page', () => {
    const de = contentIndexSchema.parse(JSON.parse(read('index/de.json')));
    const post = de.posts.find((p) => p.slug === EN_ONLY);
    expect(post).toMatchObject({ lang: 'en', url: `/de/read/blog/${EN_ONLY}/` });
  });
});

describe('one-language posts', () => {
  it('renders a notice page at the DE url that links to the EN article and is not indexed', () => {
    const doc = html(`de/read/blog/${EN_ONLY}/index.html`);
    expect(doc.textContent).toContain('nur auf Englisch');
    expect(hrefs(doc)).toContain(`/read/blog/${EN_ONLY}/`);
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute('content')).toContain('noindex');
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(`${ORIGIN}/read/blog/${EN_ONLY}/`);
  });

  it('the EN article itself is a full article', () => {
    expect(html(`read/blog/${EN_ONLY}/index.html`).querySelector('article')).not.toBeNull();
  });
});

describe('feeds and sitemap', () => {
  it.each([
    ['rss.xml', `${ORIGIN}/read/blog/`],
    ['de/rss.xml', `${ORIGIN}/de/read/blog/`],
  ])('%s is an RSS feed with items', (file, link) => {
    const xml = read(file);
    expect(xml).toContain('<rss');
    expect(xml).toContain('<item>');
    expect(xml).toContain(link);
  });

  it('the DE feed does not list the EN-only post', () => {
    expect(read('de/rss.xml')).not.toContain(EN_ONLY);
  });

  it('home pages advertise the feed', () => {
    expect(html('index.html').querySelector('link[rel="alternate"][type="application/rss+xml"]')?.getAttribute('href')).toBe('/rss.xml');
  });

  it('has a sitemap that excludes the JSON index', () => {
    expect(exists('sitemap-index.xml')).toBe(true);
    const sitemap = read('sitemap-0.xml');
    expect(sitemap).toContain(`${ORIGIN}/read/cv/`);
    expect(sitemap).not.toContain('/index/');
  });

  it('leaves noindex notice pages and the 404 page out of the sitemap', () => {
    const sitemap = read('sitemap-0.xml');
    expect(sitemap).not.toContain(`/de/read/blog/${EN_ONLY}/`);
    expect(sitemap).toContain(`/read/blog/${EN_ONLY}/`);
    expect(sitemap).not.toContain('404');
  });
});

describe('legal pages and 404', () => {
  it.each(['read/index.html', 'de/read/index.html', 'index.html', 'de/index.html'])('%s links to imprint and privacy', (file) => {
    const links = hrefs(html(file));
    expect(links).toContain('/read/imprint/');
    expect(links).toContain('/read/privacy/');
  });

  it('has a 404 page with a way back', () => {
    const links = hrefs(html('404.html'));
    expect(links).toContain('/');
    expect(links).toContain('/read/');
  });

  it('ships the initial .htaccess with the 404 document', () => {
    expect(read('.htaccess')).toContain('ErrorDocument 404 /404.html');
  });
});

describe('no external requests', () => {
  const isLocal = (url: string) => url === '' || url.startsWith('/') || url.startsWith('#') || url.startsWith('data:') || url.startsWith(ORIGIN) || !/^[a-z]+:|^\/\//i.test(url);

  it.each(htmlFiles())('%s loads nothing from other origins', (file) => {
    const doc = html(file);
    const loaded = [
      ...doc.querySelectorAll('[src]').map((e) => e.getAttribute('src') ?? ''),
      ...doc.querySelectorAll('[srcset]').flatMap((e) => (e.getAttribute('srcset') ?? '').split(',').map((s) => s.trim().split(/\s+/)[0] ?? '')),
      ...doc.querySelectorAll('link[href]').map((e) => e.getAttribute('href') ?? ''),
      ...doc.querySelectorAll('meta[property="og:image"]').map((e) => e.getAttribute('content') ?? ''),
    ];
    expect(loaded.filter((u) => !isLocal(u))).toEqual([]);
    expect(read(file)).not.toMatch(/url\(\s*['"]?(https?:)?\/\//);
  });
});

describe('placeholders', () => {
  it('the reading mode no longer shows the sample-content notice', () => {
    expect(html('read/index.html').querySelector('.sample-notice')).toBeNull();
    expect(html('de/read/index.html').querySelector('.sample-notice')).toBeNull();
  });
});

describe('content security policy', () => {
  it.each(htmlFiles())('%s has no inline event handler attributes (blocked by the CSP)', (file) => {
    expect(read(file)).not.toMatch(/<[a-z][^>]*\son[a-z]+\s*=/i);
  });
});

describe('share images and icons', () => {
  const pngSize = (rel: string) => {
    const buf = fs.readFileSync(path.join(DIST, rel));
    expect(buf.subarray(1, 4).toString()).toBe('PNG');
    return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  };

  it.each(htmlFiles())('%s has a large share card with a local default image', (file) => {
    const doc = html(file);
    const og = doc.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '';
    expect(og.startsWith(ORIGIN + '/')).toBe(true);
    expect(exists(new URL(og).pathname.slice(1))).toBe(true);
    expect(doc.querySelector('meta[property="og:image:width"]')?.getAttribute('content')).toBe('1200');
    expect(doc.querySelector('meta[property="og:image:height"]')?.getAttribute('content')).toBe('630');
    expect(doc.querySelector('meta[property="og:image:alt"]')?.getAttribute('content')).toBeTruthy();
    expect(doc.querySelector('meta[name="twitter:card"]')?.getAttribute('content')).toBe('summary_large_image');
    expect(doc.querySelector('meta[name="twitter:image"]')?.getAttribute('content')).toBe(og);
  });

  it('the default share image is a 1200x630 PNG', () => {
    expect(pngSize('og.png')).toEqual([1200, 630]);
  });

  it.each(htmlFiles())('%s links the SVG favicon and the 32 px fallback', (file) => {
    const doc = html(file);
    expect(doc.querySelector('link[rel="icon"][type="image/svg+xml"]')?.getAttribute('href')).toBe('/favicon.svg');
    expect(doc.querySelector('link[rel="icon"][sizes="32x32"]')?.getAttribute('href')).toBe('/favicon.ico');
  });

  it('ships favicon.svg, a 32 px favicon.ico and the apple touch icon', () => {
    expect(read('favicon.svg')).toContain('<svg');
    const ico = fs.readFileSync(path.join(DIST, 'favicon.ico'));
    expect(ico.readUInt16LE(2)).toBe(1); // icon type
    expect([ico[6], ico[7]]).toEqual([32, 32]);
    expect(pngSize('apple-touch-icon.png')).toEqual([180, 180]);
  });
});

describe('font licences', () => {
  it.each([
    ['MIT-nerd-fonts.txt', 'Ryan L McIntyre'],
    ['MIT-octicons.txt', 'GitHub Inc.'],
    ['MIT-powerline.txt', 'Kim Silkebækken'],
  ])('ships %s with its copyright line next to the fonts', (file, holder) => {
    const text = read(`fonts/${file}`);
    expect(text).toContain('Permission is hereby granted, free of charge');
    expect(text).toContain(`Copyright (c)`);
    expect(text).toContain(holder);
    expect(read('fonts/LICENSES.md')).toContain(file);
    expect(fs.readFileSync('README.md', 'utf8')).toContain(file);
  });
});

describe('home performance', () => {
  it.each(['index.html', 'de/index.html'])('%s preloads the regular mono font used by the first paint', (file) => {
    const link = html(file).querySelector('link[rel="preload"][as="font"]');
    expect(link?.getAttribute('href')).toBe('/fonts/atkynsonmono-nf-400.woff2');
    expect(link?.getAttribute('type')).toBe('font/woff2');
    expect(link?.hasAttribute('crossorigin')).toBe(true);
  });
});
