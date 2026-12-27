import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const out = (page: import('@playwright/test').Page) => page.locator('.term-output');

test.describe('first load', () => {
  test('shows prompt, greeting, reading-mode button and 3–4 suggestions', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.term-prompt')).toBeVisible();
    await expect(page.locator('input.term-input')).toBeVisible();
    await expect(out(page)).toContainText("Hi, I'm Thorben Dreier.");
    const read = page.getByRole('link', { name: 'Reading mode' }).first();
    await expect(read).toBeVisible();
    await expect(read).toHaveAttribute('href', '/read/');
    const chips = page.locator('.term-chips button');
    expect(await chips.count()).toBeGreaterThanOrEqual(3);
    expect(await chips.count()).toBeLessThanOrEqual(4);
  });

  test('German home shows the Lesemodus button', async ({ page }) => {
    await page.goto('/de/');
    await expect(page.getByRole('link', { name: 'Lesemodus' }).first()).toBeVisible();
    await expect(out(page)).toContainText('Hallo, ich bin Thorben Dreier.');
  });

  test('without JavaScript the server-rendered content stays usable', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('h1')).toHaveText('Thorben Dreier');
    await expect(page.locator('a[href^="/read/cv"]').first()).toBeVisible();
    await ctx.close();
  });
});

test.describe('touch only, 375 px', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone project only');

  test('reaches CV, projects, contact and reading mode by tapping', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('input.term-input')).not.toBeFocused();

    await page.locator('.term-chips button[data-cmd="cv"]').tap();
    await expect(out(page).locator('a[href="/read/cv/"]')).toBeVisible();

    await page.locator('.term-chips button[data-cmd="projects"]').tap();
    await expect(out(page).locator('a[href="/read/projects/custody-policy-engine/"]')).toBeVisible();

    await page.locator('.term-chips button[data-cmd="contact"]').tap();
    await expect(out(page).locator('a[href="mailto:hello@example.com"]')).toBeVisible();
    await expect(page.locator('input.term-input')).not.toBeFocused();

    const box = await page.locator('.term').boundingBox();
    expect(box!.width).toBeLessThanOrEqual(375);
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(375);

    await page.locator('a.term-readmode').tap();
    await expect(page).toHaveURL(/\/read\/$/);
  });
});

test.describe('keyboard only', () => {
  test.skip(({ isMobile }) => !!isMobile, 'desktop project only');

  test('type, complete, run, history and reach a suggestion by Tab', async ({ page }) => {
    await page.goto('/');
    const input = page.locator('input.term-input');
    await expect(input).toBeFocused();
    await page.keyboard.type('hel');
    await page.keyboard.press('Tab');
    await expect(input).toHaveValue('help ');
    await page.keyboard.press('Enter');
    await expect(out(page)).toContainText('Available commands:');
    await page.keyboard.press('ArrowUp');
    await expect(input).toHaveValue('help');
    await page.keyboard.press('Control+c');
    await expect(input).toHaveValue('');

    await page.keyboard.press('Tab');
    const chip = page.locator('.term-chips button').first();
    await expect(chip).toBeFocused();
    const cmd = await chip.getAttribute('data-cmd');
    await page.keyboard.press('Enter');
    await expect(out(page).locator('.term-echo').last()).toContainText(cmd!);

    await input.focus();
    await page.keyboard.type('read keys-policies-patience');
    await page.keyboard.press('Enter');
    const link = out(page).locator('a[href="/read/blog/keys-policies-patience/"]');
    await expect(link).toBeVisible();
  });
});

test.describe('accessibility', () => {
  for (const path of ['/', '/de/']) {
    test(`axe finds no violations on ${path}`, async ({ page }) => {
      await page.goto(path);
      await expect(out(page)).toContainText('Thorben Dreier');
      await page.locator('input.term-input').fill('help');
      await page.locator('input.term-input').press('Enter');
      await page.locator('input.term-input').fill('cv');
      await page.locator('input.term-input').press('Enter');
      await page.waitForTimeout(1000); // let the boot animation finish before contrast checks
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
    });
  }
});

test.describe('motion', () => {
  test('reduced motion disables the boot animation', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('.term')).toHaveAttribute('data-motion', 'reduced');
    expect(await page.locator('.term-anim').count()).toBe(0);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    await ctx.close();
  });

  test('full motion plays the boot animation', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'no-preference' });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('.term')).toHaveAttribute('data-motion', 'full');
    expect(await page.locator('.term-anim').count()).toBeGreaterThan(0);
    await ctx.close();
  });
});
