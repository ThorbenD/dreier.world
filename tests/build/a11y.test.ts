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

const PAGES = ['/', '/de/', '/read/', '/read/blog/keys-policies-patience/', '/de/read/blog/sourdough-and-debugging/', '/read/projects/', '/read/journey/', '/de/read/cv/', '/read/search/', '/read/imprint/', '/404.html'];

describe.each(['light', 'dark'] as const)('reading mode accessibility (%s)', (scheme) => {
  it.each(PAGES)('%s has no WCAG 2.1 AA axe violations', async (page) => {
    const context = await browser.newContext({ colorScheme: scheme });
    const tab = await context.newPage();
    await tab.goto(server.base + page);
    const result = await new AxeBuilder({ page: tab }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    await context.close();
    expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
  }, 30_000);
});
