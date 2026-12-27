// @ts-check
import fs from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const SITE = 'https://dreier.world';

/**
 * Notice pages for posts that exist in one language only are noindex, so they
 * stay out of the sitemap: /de/read/blog/<en-only>/ and /read/blog/<de-only>/.
 */
function noticePages() {
  /** @param {string} lang */
  const slugs = (lang) =>
    new Set(fs.existsSync(`./src/content/posts/${lang}`) ? fs.readdirSync(`./src/content/posts/${lang}`).filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)) : []);
  const en = slugs('en');
  const de = slugs('de');
  return new Set([...[...en].filter((s) => !de.has(s)).map((s) => `${SITE}/de/read/blog/${s}/`), ...[...de].filter((s) => !en.has(s)).map((s) => `${SITE}/read/blog/${s}/`)]);
}

const NOTICE_PAGES = noticePages();

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/index/') && !page.includes('/404') && !NOTICE_PAGES.has(page),
    }),
  ],
});
