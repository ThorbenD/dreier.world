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

test.describe('about layout', () => {
  test('on desktop the portrait sits beside the text, top-aligned', async ({ page, isMobile }) => {
    test.skip(!!isMobile, 'desktop project only');
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/read/about/');
    const photo = (await page.locator('[data-portrait]').boundingBox())!;
    const text = (await page.locator('[data-about-text]').boundingBox())!;
    // Side by side: no horizontal overlap, the portrait to the right of the text.
    expect(photo.x).toBeGreaterThanOrEqual(text.x + text.width);
    // Top-aligned with the first paragraph and not below the text column's start.
    expect(Math.abs(photo.y - text.y)).toBeLessThanOrEqual(8);
    // The layout uses more width than the single reading column.
    const measure = await page.locator('[data-about-text] p').first().evaluate((p) => p.getBoundingClientRect().width);
    expect(photo.x + photo.width - text.x).toBeGreaterThan(measure + 100);
  });

  test('on a 375 px phone the portrait stays above the text', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.goto('/read/about/');
    const photo = (await page.locator('[data-portrait]').boundingBox())!;
    const text = (await page.locator('[data-about-text]').boundingBox())!;
    expect(photo.y + photo.height).toBeLessThanOrEqual(text.y + 1);
    expect(photo.x + photo.width).toBeLessThanOrEqual(375);
    await ctx.close();
  });

  test('the portrait reserves its space before the photo loads (no layout shift)', async ({ browser }) => {
    for (const width of [1280, 375]) {
      const boxes = async (blockPhoto: boolean) => {
        const ctx = await browser.newContext({ viewport: { width, height: 900 } });
        const page = await ctx.newPage();
        if (blockPhoto) await page.route(/thorben-dreier-/, () => new Promise(() => {})); // never deliver the photo
        await page.goto('/read/about/', { waitUntil: blockPhoto ? 'domcontentloaded' : 'networkidle' });
        const photo = (await page.locator('[data-portrait]').boundingBox())!;
        const text = (await page.locator('[data-about-text] p').first().boundingBox())!;
        await ctx.close();
        return { photo, text };
      };
      const before = await boxes(true);
      const after = await boxes(false);
      expect(before.photo.height / before.photo.width).toBeCloseTo(1195 / 896, 1);
      expect(after.photo).toEqual(before.photo);
      expect(after.text.y, `text moved at ${width}`).toBeCloseTo(before.text.y, 0);
    }
  });
});
