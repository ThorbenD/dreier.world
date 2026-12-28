import { expect, test, chromium, webkit, type BrowserType, type Page } from '@playwright/test';
import { existsSync } from 'node:fs';

/*
 * On phones the terminal is the whole screen: the page never scrolls, in
 * neither direction, and only the output area scrolls, vertically, like a
 * terminal app. Measured after every kind of output in Chromium (Android) and
 * WebKit (iPhone), portrait and landscape, inside the phone project. Locally
 * WebKit runs where it is installed (`npx playwright install webkit`); in CI,
 * which installs it (.github/workflows/ci.yml), a missing browser fails.
 */

const commands = [
  'help', 'ls', 'ls -la', 'ls ~/projects', 'tree', 'whoami', 'about', 'cv', 'projects', 'blog', 'contact', 'journey', 'now',
  'man ls', 'man git', 'theme', 'config list', 'config', 'history', 'alias', 'git log', 'git status', 'ipconfig', 'powershell',
  'sudo rm -rf /', 'vim', 'seq 1 200', 'hint', 'imprint', 'privacy', 'lang', 'pwd', 'mkdir x', 'nosuchcommand',
  `echo ${'a'.repeat(120)}`, `echo ${'word '.repeat(40)}`,
];
const completions = ['', 'c', 'g', 'l', 'cd '];
const viewports = [
  { width: 375, height: 812 },
  { width: 390, height: 844 },
  { width: 812, height: 375 },
  { width: 844, height: 390 },
];
const engines: [string, BrowserType][] = [['chromium', chromium], ['webkit', webkit]];

async function measure(page: Page) {
  return page.evaluate(() => {
    const doc = document.scrollingElement!;
    const screen = document.querySelector<HTMLElement>('.term-screen')!;
    scrollTo(400, 400);
    const scrolled = [scrollX, scrollY];
    scrollTo(0, 0);
    return {
      pageWidth: doc.scrollWidth,
      pageHeight: doc.scrollHeight,
      innerWidth,
      innerHeight,
      scrolled,
      screenHidden: screen.hidden,
      screenOverflowX: screen.scrollWidth - screen.clientWidth,
      screenOverflowY: getComputedStyle(screen).overflowY,
      screenScrollable: screen.scrollHeight > screen.clientHeight,
    };
  });
}

function expectNoPageScroll(m: Awaited<ReturnType<typeof measure>>, label: string) {
  expect(m.pageWidth, `${label}: page wider than the viewport`).toBeLessThanOrEqual(m.innerWidth);
  expect(m.pageHeight, `${label}: page taller than the viewport`).toBeLessThanOrEqual(m.innerHeight + 1);
  expect(m.scrolled, `${label}: the page scrolled`).toEqual([0, 0]);
  if (!m.screenHidden) {
    expect(m.screenOverflowX, `${label}: the output area scrolls sideways`).toBeLessThanOrEqual(0);
    expect(m.screenOverflowY, `${label}: the output area is the scroll container`).toBe('auto');
  }
}

test.describe('phones: only the output area scrolls', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone project only; it starts its own browsers');

  for (const [name, type] of engines) {
    for (const vp of viewports) {
      test(`${name} ${vp.width}×${vp.height}: no page scroll after any command`, async () => {
        if (!process.env.CI) test.skip(!existsSync(type.executablePath()), `${name} is not installed`);
        test.setTimeout(120_000);
        const browser = await type.launch();
        // WebKit's Playwright build has no isMobile emulation; touch and the viewport are what matter here.
        const ctx = await browser.newContext({ viewport: vp, hasTouch: true, isMobile: name === 'chromium', deviceScaleFactor: 2, reducedMotion: 'reduce' });
        const page = await ctx.newPage();
        try {
          for (const path of ['/', '/de/']) {
            await page.goto(path);
            const input = page.locator('input.term-input');
            await expect(input).toBeAttached();
            expectNoPageScroll(await measure(page), `${path} boot`);
            for (const cmd of path === '/' ? commands : ['help', 'ls', 'cv']) {
              await input.focus();
              await page.keyboard.type(cmd);
              await page.keyboard.press('Enter');
              const pager = page.locator('.term-pager:not([hidden])');
              if (await pager.count()) {
                expectNoPageScroll(await measure(page), `${path} ${cmd} (pager)`);
                await page.keyboard.press('q');
                await expect(pager).toHaveCount(0);
              }
              expectNoPageScroll(await measure(page), `${path} ${cmd}`);
            }
            for (const prefix of completions) {
              await input.focus();
              await page.keyboard.type(prefix);
              await page.keyboard.press('Tab');
              expectNoPageScroll(await measure(page), `${path} completion "${prefix}"`);
              await page.keyboard.press('Escape');
              await page.keyboard.press('Control+U');
            }
            // After all that output the output area, not the page, holds the scrollback.
            if (path === '/') expect((await measure(page)).screenScrollable).toBe(true);
          }
          await page.screenshot({ path: test.info().outputPath(`${name}-${vp.width}x${vp.height}.png`) });
        } finally {
          await ctx.close();
          await browser.close();
        }
      });
    }
  }
});
