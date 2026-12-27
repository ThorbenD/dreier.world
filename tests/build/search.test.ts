import { chromium, type Browser } from 'playwright';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { assertBuilt, serveDist, type DistServer } from './helpers';

let server: DistServer;
let browser: Browser;
let base = '';
const external: string[] = [];

beforeAll(async () => {
  assertBuilt();
  server = await serveDist();
  base = server.base;
  browser = await chromium.launch();
}, 30_000);

afterAll(async () => {
  await browser?.close();
  await server?.close();
});

describe('reading-mode search (Pagefind)', () => {
  it.each([
    ['/read/search/', 'sourdough', '/read/blog/sourdough-and-debugging/'],
    ['/de/read/search/', 'Whitepaper', '/de/read/blog/reading-a-whitepaper-slowly/'],
  ])('%s finds a placeholder post', async (page, query, expected) => {
    const tab = await browser.newPage();
    tab.on('request', (r) => {
      if (!r.url().startsWith(base) && !r.url().startsWith('data:')) external.push(r.url());
    });
    await tab.goto(base + page);
    await tab.getByRole('searchbox').fill(query);
    const hit = tab.locator(`a[href^="${expected}"]`).first();
    await hit.waitFor({ timeout: 10_000 });
    expect(await hit.count()).toBe(1);
    expect(external).toEqual([]);
    await tab.close();
  }, 30_000);
});
