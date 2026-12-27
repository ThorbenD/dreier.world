import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const POST = '/read/blog/keys-policies-patience/';

const phoneOnly = () => test.skip(({ isMobile }) => !isMobile, 'phone project only');
const desktopOnly = () => test.skip(({ isMobile }) => !!isMobile, 'desktop project only');

/** Collects console errors (e.g. CSP violations) for the page's lifetime. */
function consoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

/**
 * astro preview sends no headers: serve HTML with the production CSP from
 * public/.htaccess, plus the hashes tools/deploy/csp-hashes.mjs would add.
 */
async function withProductionCsp(page: Page): Promise<void> {
  const htaccess = readFileSync(new URL('../../public/.htaccess', import.meta.url), 'utf8');
  const policy = /Content-Security-Policy "([^"]+)"/.exec(htaccess)![1]!;
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const res = await route.fetch();
    const body = await res.text();
    const hashes = [...body.matchAll(/<script(?![^>]*\bsrc=)(?![^>]*type="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/g)]
      .filter((m) => m[1]!.trim())
      .map((m) => `'sha256-${createHash('sha256').update(m[1]!).digest('base64')}'`);
    const csp = policy.replace(/script-src 'self'/, `script-src 'self' ${hashes.join(' ')}`);
    await route.fulfill({ response: res, body, headers: { ...res.headers(), 'content-security-policy': csp } });
  });
}

test.describe('search', () => {
  test('Enter stays on the page, keeps results and logs no errors', async ({ page }) => {
    const errors = consoleErrors(page);
    await withProductionCsp(page);
    await page.goto('/read/search/');
    const input = page.locator('#search-input');
    await expect(input).toBeEnabled();
    await input.fill('policy');
    await expect(page.locator('[data-search-results] li').first()).toBeVisible();
    await input.press('Enter');
    await page.waitForTimeout(300);
    expect(new URL(page.url()).search).toBe('');
    await expect(page.locator('[data-search-results] li').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
});

test.describe('favicon', () => {
  test('every page declares an icon that exists', async ({ page, request }) => {
    for (const path of ['/', '/read/', POST]) {
      await page.goto(path);
      const icons = await page.locator('link[rel~="icon"]').evaluateAll((els) => els.map((e) => (e as HTMLLinkElement).href));
      expect(icons.length, path).toBeGreaterThan(0);
      for (const href of icons) expect((await request.get(href)).status(), href).toBe(200);
    }
    expect((await request.get('/favicon.ico')).status()).toBe(200);
  });
});

test.describe('reading mode, 375 px', () => {
  phoneOnly();

  test('the header leaves the title within the first screen', async ({ page }) => {
    await page.goto('/read/');
    const h1 = await page.locator('h1').boundingBox();
    expect(h1!.y).toBeLessThan(200);
    // Nav, language switch and back-to-terminal stay in the header.
    await expect(page.locator('.read-header nav a').first()).toBeVisible();
    await expect(page.locator('.read-header a[hreflang]')).toBeVisible();
    await expect(page.locator('.read-header .read-terminal-link')).toBeVisible();
  });

  test('the colour switcher sits behind one button and still persists', async ({ page }) => {
    await page.goto('/read/');
    const toggle = page.getByRole('button', { name: 'Colours' });
    await expect(toggle).toBeVisible();
    await expect(page.locator('.read-header [data-palette-btn="salbei"]')).toBeHidden();
    await toggle.tap();
    await page.locator('.read-header [data-palette-btn="salbei"]').tap();
    await expect(page.locator('html')).toHaveAttribute('data-palette', 'salbei');
    await page.goto('/read/blog/');
    await expect(page.locator('html')).toHaveAttribute('data-palette', 'salbei');
  });

  test('a post shows title, date and tags before the table of contents', async ({ page }) => {
    await page.goto(POST);
    const y = async (sel: string) => (await page.locator(sel).first().boundingBox())!.y;
    const toc = await y('.post-toc');
    expect(await y('article h1')).toBeLessThan(toc);
    expect(await y('article .meta')).toBeLessThan(toc);
    expect(await y('article .tags')).toBeLessThan(toc);
  });

  test('"More writing" links are at least 24 px tall', async ({ page }) => {
    await page.goto(POST);
    const heights = await page.locator('.post-more a').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    expect(heights.length).toBeGreaterThan(0);
    for (const h of heights) expect(h).toBeGreaterThanOrEqual(24);
  });
});

test.describe('reading mode, desktop', () => {
  desktopOnly();

  test('the colour switcher stays inline in the header', async ({ page }) => {
    await page.goto('/read/');
    await expect(page.locator('.read-header [data-palette-btn="salbei"]')).toBeVisible();
  });

  test('the post keeps its side table of contents', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(POST);
    const toc = (await page.locator('.post-toc').boundingBox())!;
    const article = (await page.locator('article').boundingBox())!;
    expect(toc.x + toc.width).toBeLessThanOrEqual(article.x);
  });

  test('focus ring uses the focus colour', async ({ page }) => {
    await page.goto('/read/');
    await page.keyboard.press('Tab'); // skip link
    await page.keyboard.press('Tab'); // brand link
    const [outline, focus] = await page.evaluate(() => {
      const probe = document.createElement('i');
      probe.style.color = 'var(--color-focus)';
      document.body.append(probe);
      const want = getComputedStyle(probe).color;
      probe.remove();
      return [getComputedStyle(document.activeElement!).outlineColor, want];
    });
    expect(outline).toBe(focus);
  });

  test('home project cards are clickable as a whole', async ({ page }) => {
    await page.goto('/read/');
    const card = page.locator('.read-home__projects .card').first();
    const box = (await card.boundingBox())!;
    await page.mouse.click(box.x + box.width - 12, box.y + box.height - 12);
    await expect(page).toHaveURL(/\/read\/projects\/[^/]+\/$/);
  });
});

test.describe('icon buttons', () => {
  for (const [path, sel] of [
    ['/', 'a.term-readmode'],
    ['/read/', '.read-terminal-link'],
  ] as const) {
    test(`${sel} keeps a gap between icon and label`, async ({ page }) => {
      await page.goto(path);
      const gap = await page.locator(sel).first().evaluate((el) => {
        const icon = getComputedStyle(el, '::before');
        const size = parseFloat(getComputedStyle(el).fontSize);
        return parseFloat(getComputedStyle(el).columnGap) / size + (parseFloat(icon.marginRight) || 0) / size;
      });
      expect(gap).toBeGreaterThanOrEqual(0.35);
    });
  }
});
