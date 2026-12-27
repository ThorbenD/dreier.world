import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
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

  test('the header is compact, so the title starts early', async ({ page }) => {
    await page.goto('/read/');
    const header = (await page.locator('.read-header').boundingBox())!;
    expect(header.height).toBeLessThanOrEqual(185); // was ~215 with the inline switcher
    // Every visible nav link stays reachable on one screen width.
    const navRight = await page.locator('.read-nav a').evaluateAll((els) => Math.max(...els.map((e) => e.getBoundingClientRect().right)));
    expect(navRight).toBeLessThanOrEqual(375);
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
    const title = (await page.locator('article h1').boundingBox())!;
    const body = (await page.locator('article .post-body').boundingBox())!;
    expect(toc.x + toc.width).toBeLessThanOrEqual(title.x);
    expect(toc.y).toBeLessThanOrEqual(title.y + title.height); // side column starts at the top
    expect(body.x).toBe(title.x);
  });

  for (const palette of ['fjord', 'salbei', 'tresor']) {
    for (const scheme of ['light', 'dark'] as const) {
      test(`focus ring uses the focus colour (${palette}, ${scheme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.addInitScript((p) => localStorage.setItem('dw-palette', p), palette);
        await page.goto('/read/');
        const want = await page.evaluate(() => {
          const probe = document.createElement('i');
          probe.style.color = 'var(--color-focus)';
          document.body.append(probe);
          const c = getComputedStyle(probe).color;
          probe.remove();
          return c;
        });
        const seen = new Set<string>();
        for (let i = 0; i < 14; i++) {
          await page.keyboard.press('Tab');
          const [tag, outline, style] = await page.evaluate(() => {
            const cs = getComputedStyle(document.activeElement!);
            return [document.activeElement!.tagName + '.' + document.activeElement!.className, cs.outlineColor, cs.outlineStyle];
          });
          if (style === 'none') continue; // e.g. stretched card links ring their ::after
          expect(outline, tag).toBe(want);
          seen.add(tag);
        }
        expect(seen.size).toBeGreaterThan(5);
      });
    }
  }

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
    test(`${sel} keeps a visible gap between icon and label`, async ({ page }) => {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      // Nerd Font icons draw past their advance width, so measure the ink.
      const gap = await page.locator(sel).first().evaluate((el) => {
        const icon = getComputedStyle(el, '::before');
        const glyph = JSON.parse(icon.content) as string;
        const ctx = document.createElement('canvas').getContext('2d')!;
        ctx.font = `${icon.fontWeight} ${icon.fontSize} ${icon.fontFamily}`;
        const m = ctx.measureText(glyph);
        const overflow = Math.max(0, m.actualBoundingBoxRight - m.width);
        const size = parseFloat(icon.fontSize);
        const space = parseFloat(getComputedStyle(el).columnGap) + (parseFloat(icon.marginRight) || 0) + (parseFloat(icon.width) - m.width || 0);
        return (space - overflow) / size;
      });
      expect(gap).toBeGreaterThanOrEqual(0.35);
    });
  }
});

test.describe('reading mode accessibility, 375 px', () => {
  phoneOnly();

  for (const path of ['/read/', '/de/read/', POST, '/read/projects/']) {
    test(`${path} has no WCAG 2.1 AA axe violations, colours open`, async ({ page }) => {
      await page.goto(path);
      await page.locator('[data-colours-toggle]').tap();
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }
});
