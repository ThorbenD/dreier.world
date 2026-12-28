import AxeBuilder from '@axe-core/playwright';
import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { assertBuilt, serveDist, type DistServer } from './helpers';

let server: DistServer;
let browser: Browser;

beforeAll(async () => {
  assertBuilt();
  server = await serveDist();
  browser = await chromium.launch();
}, 30_000);

afterAll(async () => {
  await browser?.close();
  await server?.close();
});

const PAGES = ['/', '/de/', '/read/', '/read/blog/tokenization-compliance-layer/', '/de/read/blog/europes-dlt-settlement-stack/', '/read/projects/', '/read/journey/', '/de/read/cv/', '/read/search/', '/read/imprint/', '/404.html'];

const THEMES = ['fjord', 'salbei', 'tresor'].flatMap((palette) => (['light', 'dark'] as const).map((scheme) => [palette, scheme] as const));

describe.each(THEMES)('reading mode accessibility (%s, %s)', (palette, scheme) => {
  it.each(PAGES)('%s has no WCAG 2.1 AA axe violations', async (page) => {
    const context = await browser.newContext({ colorScheme: scheme });
    // Fjord is the default and also runs without a stored choice, as a first visit does.
    if (palette !== 'fjord') await context.addInitScript((p) => localStorage.setItem('dw-palette', p), palette);
    const tab = await context.newPage();
    await tab.goto(server.base + page);
    expect(await tab.evaluate(() => document.documentElement.dataset.palette ?? 'fjord')).toBe(palette);
    const result = await new AxeBuilder({ page: tab }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    await context.close();
    expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  }, 30_000);
});
