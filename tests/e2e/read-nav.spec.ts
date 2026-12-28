import { expect, test } from '@playwright/test';

const phoneOnly = () => test.skip(({ isMobile }) => !isMobile, 'phone project only');
const desktopOnly = () => test.skip(({ isMobile }) => !!isMobile, 'desktop project only');
const PAGES = ['/read/', '/read/blog/', '/read/blog/tokenization-compliance-layer/', '/read/projects/white-label-robo-advisor/', '/read/cv/', '/de/read/journey/'];

test.describe('reading navigation, desktop', () => {
  desktopOnly();

  for (const path of PAGES) {
    test(`${path}: the main nav is visible and reachable by keyboard`, async ({ page }) => {
      await page.goto(path);
      const nav = page.locator('header nav[data-site-nav]');
      await expect(nav).toBeVisible();
      await expect(page.locator('[data-menu-open]')).toBeHidden();
      // Tab from the top: skip link, brand, then the first nav link.
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await expect(nav.locator('a').first()).toBeFocused();
    });
  }

  test('the header stays in view while scrolling a post', async ({ page }) => {
    await page.goto('/read/blog/tokenization-compliance-layer/');
    await page.mouse.wheel(0, 2000);
    await page.waitForTimeout(200);
    const box = (await page.locator('.site-header').boundingBox())!;
    expect(box.y).toBe(0);
  });

  test('the colours popover opens, persists a palette and closes on Escape', async ({ page }) => {
    await page.goto('/read/');
    const toggle = page.locator('.site-header [data-colours-toggle]');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.locator('#site-colours-panel [data-palette-btn="tresor"]').click();
    await expect(page.locator('html')).toHaveAttribute('data-palette', 'tresor');
    await page.keyboard.press('Escape');
    await expect(page.locator('#site-colours-panel')).toBeHidden();
    await expect(toggle).toBeFocused();
    await page.goto('/read/cv/');
    await expect(page.locator('html')).toHaveAttribute('data-palette', 'tresor');
  });
});

test.describe('reading navigation, phone', () => {
  phoneOnly();

  test('the header is one compact row with search and menu', async ({ page }) => {
    await page.goto('/read/');
    const box = (await page.locator('.site-header').boundingBox())!;
    expect(box.height).toBeLessThanOrEqual(72);
    await expect(page.locator('header nav[data-site-nav]')).toBeHidden();
    await expect(page.locator('[data-menu-open]')).toBeVisible();
    await expect(page.locator('.site-header .site-tool--search')).toBeVisible();
  });

  test('the menu opens as a modal, traps focus, closes on Escape and returns focus', async ({ page }) => {
    await page.goto('/read/blog/tokenization-compliance-layer/');
    const open = page.locator('[data-menu-open]');
    await open.tap();
    const menu = page.locator('#site-menu');
    await expect(menu).toBeVisible();
    await expect(open).toHaveAttribute('aria-expanded', 'true');
    // Focus starts on the current section.
    await expect(menu.locator('a[aria-current]')).toBeFocused();
    await expect(menu.locator('a[aria-current]')).toHaveAttribute('href', '/read/blog/');
    // Tabbing through every item never leaves the menu.
    const count = await menu.locator('a[href], button:visible').count();
    for (let i = 0; i < count + 2; i++) {
      await page.keyboard.press('Tab');
      expect(await page.evaluate(() => !!document.activeElement?.closest('#site-menu'))).toBe(true);
    }
    await page.keyboard.press('Shift+Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('#site-menu'))).toBe(true);
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(open).toBeFocused();
    await expect(open).toHaveAttribute('aria-expanded', 'false');
  });

  test('the close button closes the menu and a menu link navigates', async ({ page }) => {
    await page.goto('/read/');
    await page.locator('[data-menu-open]').tap();
    await page.locator('[data-menu-close]').tap();
    await expect(page.locator('#site-menu')).toBeHidden();
    await page.locator('[data-menu-open]').tap();
    await page.locator('#site-menu a[href="/read/cv/"]').tap();
    await expect(page).toHaveURL(/\/read\/cv\/$/);
  });

  test('colours chosen in the menu persist', async ({ page }) => {
    await page.goto('/read/');
    await page.locator('[data-menu-open]').tap();
    await page.locator('#site-menu [data-palette-btn="salbei"]').tap();
    await expect(page.locator('html')).toHaveAttribute('data-palette', 'salbei');
    await page.goto('/read/blog/');
    await expect(page.locator('html')).toHaveAttribute('data-palette', 'salbei');
  });

  test('no horizontal scroll on reading pages', async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the nav is a visible list and the menu button stays hidden', async ({ page }) => {
    await page.goto('/read/cv/');
    await expect(page.locator('header nav[data-site-nav] a[href="/read/blog/"]')).toBeVisible();
    await expect(page.locator('[data-menu-open]')).toBeHidden();
  });

  test('tag links lead to a filtered tag page', async ({ page }) => {
    await page.goto('/read/blog/');
    await page.locator('[data-tag-filter] a[href="/read/blog/tags/bitcoin/"]').click();
    await expect(page).toHaveURL(/\/read\/blog\/tags\/bitcoin\/$/);
    await expect(page.locator('.post-list__item:visible')).toHaveCount(1);
  });
});

test.describe('tag filter with JavaScript', () => {
  test('filters in place, updates the url and Back restores the full list', async ({ page }) => {
    await page.goto('/read/blog/');
    const items = page.locator('.post-list__item:visible');
    const total = await items.count();
    await page.locator('[data-tag-filter] a[data-tag="bitcoin"]').click();
    await expect(items).toHaveCount(1);
    await expect(page).toHaveURL(/\/read\/blog\/tags\/bitcoin\/$/);
    await expect(page.locator('[data-tag-filter] a[data-tag="bitcoin"]')).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('[data-blog-count]')).toHaveText('1 post');
    await page.goBack();
    await expect(items).toHaveCount(total);
    await expect(page.locator('[data-tag-filter] a[data-tag=""]')).toHaveAttribute('aria-current', 'page');
  });

  test('a tag page reveals other tags in place too', async ({ page }) => {
    await page.goto('/read/blog/tags/bitcoin/');
    await page.locator('[data-tag-filter] a[data-tag=""]').click();
    await expect(page).toHaveURL(/\/read\/blog\/$/);
    expect(await page.locator('.post-list__item:visible').count()).toBeGreaterThan(1);
  });
});

test.describe('previous and next', () => {
  test('older/newer links walk through the posts', async ({ page }) => {
    await page.goto('/read/blog/tokenization-compliance-layer/');
    await page.locator('nav[data-pager] a[rel="prev"]').click();
    await expect(page).toHaveURL(/europes-dlt-settlement-stack/);
    await page.locator('nav[data-pager] a[rel="next"]').click();
    await expect(page).toHaveURL(/tokenization-compliance-layer/);
  });
});
