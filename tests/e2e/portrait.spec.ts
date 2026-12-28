import { expect, test, type Page } from '@playwright/test';

/** Portrait files the page requested, by mode. */
function portraitRequests(page: Page): string[] {
  const seen: string[] = [];
  page.on('request', (r) => {
    const m = /thorben-dreier-(light|dark)-\d+\.\w+/.exec(r.url());
    if (m) seen.push(m[0]);
  });
  return seen;
}

async function settle(page: Page) {
  await page.waitForLoadState('networkidle');
}

const cases = [
  { name: 'no choice, system light', scheme: 'light', stored: null, want: 'light' },
  { name: 'no choice, system dark', scheme: 'dark', stored: null, want: 'dark' },
  { name: 'stored dark over system light', scheme: 'light', stored: 'dark', want: 'dark' },
  { name: 'stored light over system dark', scheme: 'dark', stored: 'light', want: 'light' },
] as const;

test.describe('about portrait follows the colour mode', () => {
  for (const c of cases) {
    test(`${c.name} loads only the ${c.want} photo`, async ({ browser }) => {
      const ctx = await browser.newContext({ colorScheme: c.scheme });
      if (c.stored) await ctx.addInitScript((m) => localStorage.setItem('dw-mode', m), c.stored);
      const page = await ctx.newPage();
      const seen = portraitRequests(page);
      await page.goto('/read/about/');
      await settle(page);
      const portrait = page.locator('[data-portrait]');
      await expect(portrait).toBeVisible();
      expect(await portrait.evaluate((el) => getComputedStyle(el).backgroundImage)).toContain(`thorben-dreier-${c.want}-`);
      expect(seen.length, seen.join()).toBeGreaterThan(0);
      expect(seen.every((u) => u.includes(`-${c.want}-`)), seen.join()).toBe(true);
      await ctx.close();
    });
  }

  test('switching the mode swaps the photo', async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: 'light' });
    const page = await ctx.newPage();
    await page.goto('/read/about/');
    const bg = () => page.locator('[data-portrait]').evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(await bg()).toContain('-light-');
    await page.evaluate(() => document.documentElement.setAttribute('data-mode', 'dark'));
    expect(await bg()).toContain('-dark-');
    await ctx.close();
  });

  for (const scheme of ['light', 'dark'] as const) {
    test(`without JavaScript the ${scheme} system scheme picks the ${scheme} photo`, async ({ browser }) => {
      const ctx = await browser.newContext({ colorScheme: scheme, javaScriptEnabled: false });
      const page = await ctx.newPage();
      const seen = portraitRequests(page);
      await page.goto('/de/read/about/');
      await settle(page);
      expect(seen.length).toBeGreaterThan(0);
      expect(seen.every((u) => u.includes(`-${scheme}-`)), seen.join()).toBe(true);
      await ctx.close();
    });
  }
});
