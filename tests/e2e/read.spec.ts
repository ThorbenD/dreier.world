import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const POST = '/read/blog/tokenization-compliance-layer/';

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
    await input.fill('compliance');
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

  // Header height, menu and colours on the phone: see read-nav.spec.ts.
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
    const card = page.locator('.home2__projects .card').first();
    await card.scrollIntoViewIfNeeded();
    const box = (await card.boundingBox())!;
    await page.mouse.click(box.x + box.width - 12, box.y + box.height - 12);
    await expect(page).toHaveURL(/\/read\/projects\/[^/]+\/$/);
  });
});

test.describe('icon buttons', () => {
  for (const [path, sel] of [['/read/', '.site-header .site-terminal']] as const) {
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
    test(`${path} has no WCAG 2.1 AA axe violations`, async ({ page }) => {
      await page.goto(path);
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });

    test(`${path} has no WCAG 2.1 AA axe violations with the menu open`, async ({ page }) => {
      await page.goto(path);
      await page.locator('[data-menu-open]').tap();
      // Check the settled menu: wait for its open animation to finish instead of sleeping.
      await page.locator('#site-menu').evaluate((menu) => Promise.all(menu.getAnimations().map((a) => a.finished)));
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }

  for (const palette of ['fjord', 'salbei', 'tresor']) {
    for (const scheme of ['light', 'dark'] as const) {
      test(`the open menu meets WCAG AA colour contrast (${palette}, ${scheme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme });
        await page.addInitScript((p) => localStorage.setItem('dw-palette', p), palette);
        await page.goto('/read/');
        await page.locator('[data-menu-open]').tap();
        await page.locator('#site-menu').evaluate((menu) => Promise.all(menu.getAnimations().map((a) => a.finished)));
        const result = await new AxeBuilder({ page }).include('#site-menu').withRules(['color-contrast']).analyze();
        expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      });
    }
  }

  test('the menu open animation never fades the text (contrast holds in every frame)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/read/');
    await page.locator('[data-menu-open]').tap();
    const opacities = await page.locator('#site-menu').evaluate((menu) => {
      const anims = menu.getAnimations();
      const seen: number[] = [];
      for (const a of anims) a.pause();
      for (const t of [0, 0.25, 0.5, 0.75]) {
        for (const a of anims) {
          const end = a.effect?.getComputedTiming().endTime;
          a.currentTime = t * (typeof end === 'number' ? end : 0);
        }
        seen.push(Number(getComputedStyle(menu).opacity));
      }
      return { count: anims.length, seen };
    });
    expect(opacities.count).toBeGreaterThan(0);
    expect(opacities.seen).toEqual([1, 1, 1, 1]);
  });
});
