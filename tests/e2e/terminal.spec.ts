import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const out = (page: Page) => page.locator('.term-output');
const input = (page: Page) => page.locator('input.term-input');
const key = (page: Page, k: string) => page.locator(`.term-keys button[data-key="${k}"]`);
const chip = (page: Page, cmd: string) => page.locator(`.term .term-suggest [data-cmd="${cmd}"]`);
const chips = (page: Page) => page.locator('.term .term-suggest [data-cmd]').evaluateAll((els) => els.map((e) => e.getAttribute('data-cmd')));
const axe = (page: Page) => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();

test.describe('one terminal window', () => {
  test('only the window and its cheat sheet are on /, nothing else (no header, cards or chips outside)', async ({ page, isMobile }) => {
    await page.goto('/');
    await expect(page.locator('.term-prompt')).toBeVisible();
    for (const sel of ['.term-aside', '.term-chips', '.card', '.term-readmode', 'footer', 'header', '.desk-bar']) {
      await expect(page.locator(sel), sel).toHaveCount(0);
    }
    const outside = await page.evaluate(() => {
      const keep = [document.querySelector('.term')!, document.querySelector('.cheat')!];
      return Array.from(document.body.querySelectorAll('*'))
        .filter((e) => !keep.some((k) => k.contains(e) || e.contains(k)) && e.getClientRects().length > 0)
        .map((e) => e.tagName.toLowerCase());
    });
    expect(outside).toEqual([]);
    await expect(page.locator('.cheat')).toBeVisible({ visible: !isMobile });
  });

  for (const [w, h] of [[1920, 1080], [2560, 1440]]) {
    test(`at ${w} px the window is bounded and the composition centred`, async ({ browser, isMobile }) => {
      test.skip(!!isMobile, 'desktop project only');
      const ctx = await browser.newContext({ viewport: { width: w, height: h } });
      const page = await ctx.newPage();
      await page.goto('/');
      const term = (await page.locator('.term').boundingBox())!;
      const cheat = (await page.locator('.cheat').boundingBox())!;
      expect(term.width).toBeLessThanOrEqual(1200);
      expect(term.height).toBeLessThanOrEqual(860);
      expect(cheat.x).toBeGreaterThan(term.x + term.width);
      const left = term.x;
      const right = w - (cheat.x + cheat.width);
      expect(Math.abs(left - right)).toBeLessThanOrEqual(4);
      const top = term.y;
      expect(Math.abs(top - (h - term.y - term.height))).toBeLessThanOrEqual(4);
      await ctx.close();
    });
  }

  test('command buttons inside the window type and run their command; contextual ones follow cv', async ({ page }) => {
    await page.goto('/');
    await expect(chip(page, 'help')).toBeVisible();
    await chip(page, 'help').click();
    await expect(out(page).locator('.term-echo').last()).toContainText('help');
    await expect(out(page)).toContainText('dreier.world zsh, version 5.9');
    await input(page).fill('cv');
    await input(page).press('Enter');
    await expect.poll(() => chips(page)).toEqual(['projects', 'contact', 'web']);
  });

  test('the cheat sheet runs its commands in the terminal and changes settings', async ({ page, isMobile }) => {
    test.skip(!!isMobile, 'the cheat sheet is for large screens');
    await page.goto('/');
    await page.locator('.cheat [data-cmd="projects"]').click();
    await expect(out(page).locator('.term-echo').last()).toContainText('projects');
    const before = (await page.locator('.term').boundingBox())!.width;
    await page.locator('.cheat [data-cmd="config font-size -1"]').click();
    await expect(out(page)).toContainText('font-size 13');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('style', /--term-size: 13px/);
    await input(page).fill('config font-size 12');
    await input(page).press('Enter');
    await expect(out(page)).toContainText('font-size 12');
    expect((await page.locator('.term').boundingBox())!.width).toBeLessThanOrEqual(before);
  });

  test('the terminal text is 14 px by default on every viewport', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.term')).toHaveCSS('font-size', '14px');
    await expect(page.locator('.term-input')).toHaveCSS('font-size', '16px');
  });

  test('MOTD names help, cv and web; German home too', async ({ page }) => {
    await page.goto('/');
    await expect(out(page)).toContainText('Tip: type help, cv, or web for the normal website.');
    await page.goto('/de/');
    await expect(out(page)).toContainText('Tipp: help, cv, oder web für die normale Website.');
  });

  test('without JavaScript / shows the pre-rendered session with name, role and links', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('.term .term-output h1')).toHaveText('Thorben Dreier');
    await expect(page.locator('.term-output')).toContainText('Senior Fullstack Engineer · crypto & digital assets in banking');
    await expect(page.locator('.term-output')).toContainText('~ ❯ whoami');
    await expect(page.locator('.term-output')).toContainText('~ ❯ ls');
    for (const href of ['/read/cv/', '/read/projects/', '/read/blog/', '/read/', '/read/imprint/', '/read/privacy/']) {
      await expect(page.locator(`.term-output a[href="${href}"]`).first(), href).toBeVisible();
    }
    // The intent rows (phones) or the cheat sheet (large screens) link into the reading mode.
    await expect(page.locator('.term-output a.term-intent[href="/read/cv/"]:visible, .cheat a[href="/read/cv/"]:visible').first()).toBeVisible();
    await expect(page.locator('.term-output a[href^="mailto:"]').first()).toBeVisible();
    await expect(page.locator('.term-static')).toBeVisible();
    await ctx.close();
  });

  test('JavaScript adopts the pre-rendered session without a second greeting', async ({ page }) => {
    await page.goto('/');
    await expect(input(page)).toBeAttached();
    await expect(page.locator('.term-output h1')).toHaveCount(1);
    await expect(page.locator('.term-static')).toHaveCount(0);
  });
});

test.describe('touch only, 375 px', () => {
  test.skip(({ isMobile }) => !isMobile, 'phone project only');

  test('a recruiter reaches CV, projects, contact and the reading mode by tapping only', async ({ page }) => {
    await page.goto('/');
    await expect(input(page)).not.toBeFocused();
    await expect(page.locator('.cheat')).toBeHidden();
    await expect(page.locator('.term-keys [data-key]')).toHaveCount(3);

    await out(page).locator('.term-intent[data-cmd="cv"]').tap();
    await expect(out(page).locator('a[href="/read/cv/"]').last()).toBeVisible();

    await chip(page, 'projects').tap();
    await expect(out(page).locator('[data-cmd^="cat ~/projects/"]').first()).toBeVisible();

    await chip(page, 'contact').tap();
    await expect(out(page).locator('.term-echo').last()).toContainText('contact');
    await expect(out(page).locator('.term-block').last()).toContainText('contact@dreier.world');

    // Typing works too: tap into the terminal, type cv.
    await page.locator('.term-line').tap();
    await expect(input(page)).toBeFocused();
    await page.keyboard.type('cv');
    await page.keyboard.press('Enter');
    await expect(out(page).locator('.term-echo').last()).toContainText('cv');

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(375);

    await chip(page, 'web').tap();
    await expect(page).toHaveURL(/\/read\/$/);
  });

  test('tapping the prompt while output streams focuses it and runs nothing else', async ({ page }) => {
    await page.goto('/');
    await out(page).locator('.term-intent[data-cmd="cv"]').tap();
    await expect(page.locator('.term')).toHaveClass(/is-busy/);
    const echoes = await out(page).locator('.term-echo').count();
    await page.locator('.term-line').tap();
    await expect(input(page)).toBeFocused();
    await expect(page.locator('.term')).not.toHaveClass(/is-busy/);
    await expect(out(page).locator('.term-stream-wait')).toHaveCount(0);
    expect(await out(page).locator('.term-echo').count()).toBe(echoes);
  });

  test('the pager is usable with the extra keys', async ({ page }) => {
    await page.goto('/');
    await page.locator('.term-line').tap();
    await page.keyboard.type('read tokenization-compliance-layer');
    await page.keyboard.press('Enter');
    const pager = page.locator('.term-pager');
    await expect(pager).toBeVisible();
    const top = await pager.getAttribute('data-top');
    await key(page, 'PageDown').tap();
    await expect(pager).not.toHaveAttribute('data-top', top!);
    await key(page, 'q').tap();
    await expect(pager).toBeHidden();
    await expect(key(page, 'tab')).toBeVisible();
  });
});

test.describe('keyboard only, desktop', () => {
  test.skip(({ isMobile }) => !!isMobile, 'desktop project only');

  test('a full shell session by keyboard', async ({ page }) => {
    await page.goto('/');
    await expect(input(page)).toBeFocused();
    await expect(page.locator('.term-keys')).toBeHidden();

    await page.keyboard.type('hel');
    await page.keyboard.press('Tab');
    await expect(input(page)).toHaveValue('help ');
    await page.keyboard.press('Enter');
    await expect(out(page)).toContainText('dreier.world zsh, version 5.9');

    await page.keyboard.type('c');
    await page.keyboard.press('Tab');
    await expect(page.locator('.term-completions [data-candidate]')).toHaveCount(10);
    await expect(page.locator('.term-completions')).toContainText('-- My profile');
    await page.keyboard.press('Control+u');

    await page.keyboard.type('cat missing');
    await page.keyboard.press('Enter');
    await expect(out(page)).toContainText('cat: missing: No such file or directory');
    await expect(page.locator('.term-seg-status')).toContainText('1');

    await page.keyboard.type('foo');
    await page.keyboard.press('Enter');
    await expect(out(page)).toContainText('zsh: command not found: foo');

    await page.keyboard.press('Control+r');
    await page.keyboard.type('hel');
    await expect(page.locator('.term-search-match')).toHaveText('help');
    await page.keyboard.press('Enter');
    await expect(out(page).locator('.term-echo').last()).toContainText('help');

    await page.keyboard.type('read tokenization-compliance-layer');
    await page.keyboard.press('Enter');
    await expect(page.locator('.term-pager')).toBeVisible();
    await expect(page.locator('.term-pager')).toBeFocused();
    await page.keyboard.press('Space');
    await page.keyboard.press('q');
    await expect(page.locator('.term-pager')).toBeHidden();
    await expect(input(page)).toBeFocused();
    await expect(out(page).locator('a[href="/read/blog/tokenization-compliance-layer/"]').last()).toBeVisible();

    await page.keyboard.type('foo');
    await expect(page.locator('.term-view .term-hl-bad')).toHaveText('foo');
    await page.keyboard.press('Control+u');
    await page.keyboard.type('ll');
    await page.keyboard.press('Enter');
    await expect(out(page).locator('.term-block').last()).toContainText('total');

    await page.keyboard.type('ls | grep pro');
    await page.keyboard.press('Enter');
    await expect(out(page).locator('.term-block').last()).toHaveText('projects');

    await page.keyboard.press('Control+l');
    await expect(out(page)).toHaveText('');

    await page.keyboard.type('cv');
    await page.keyboard.press('Enter');
    await expect(out(page).locator('a[href="/read/cv/"]')).toBeVisible();

    // Links in the output are reachable with Shift+Tab and open with Enter.
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('.term-output a:focus, .term-output button:focus')).toHaveCount(1);

    await input(page).focus();
    await page.keyboard.type('web');
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/read\/$/);
  });
});

test.describe('accessibility', () => {
  const THEMES = ['fjord', 'salbei', 'tresor'].flatMap((p) => (['light', 'dark'] as const).map((s) => [p, s] as const));
  for (const [palette, scheme] of THEMES) {
    test(`axe finds no violations on / (${palette}, ${scheme}) after commands and in the pager`, async ({ browser, isMobile, viewport, hasTouch }) => {
      const ctx = await browser.newContext({ colorScheme: scheme, isMobile, viewport, hasTouch });
      await ctx.addInitScript((p) => localStorage.setItem('dw-palette', p), palette);
      const page = await ctx.newPage();
      await page.goto('/');
      await expect(out(page)).toContainText('Thorben Dreier');
      for (const cmd of ['help', 'cv', 'cat missing', 'ls -la']) {
        await input(page).fill(cmd);
        await input(page).press('Enter');
      }
      await input(page).fill('c');
      await input(page).press('Tab');
      expect((await axe(page)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      await input(page).fill('man ls');
      await input(page).press('Enter');
      await expect(page.locator('.term-pager')).toBeVisible();
      expect((await axe(page)).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      await ctx.close();
    });
  }

  test('axe finds no violations on /de/', async ({ page }) => {
    await page.goto('/de/');
    await input(page).fill('help');
    await input(page).press('Enter');
    expect((await axe(page)).violations.map((v) => v.id)).toEqual([]);
  });
});

test.describe('motion', () => {
  test('reduced motion disables the boot animation', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('.term')).toHaveAttribute('data-motion', 'reduced');
    expect(await page.locator('.term-anim').count()).toBe(0);
    expect(await page.evaluate(() => document.getAnimations().filter((a) => (a as CSSAnimation).animationName === 'term-in').length)).toBe(0);
    // Output appears at once, without streaming.
    await page.locator('input.term-input').fill('cv');
    await page.locator('input.term-input').press('Enter');
    expect(await page.locator('.term-stream-wait').count()).toBe(0);
    await expect(out(page)).toContainText('profile in reading mode');
    await ctx.close();
  });

  test('full motion streams long output, and a key shows it all', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'no-preference' });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.locator('input.term-input').fill('cv');
    await page.locator('input.term-input').press('Enter');
    await expect(out(page)).toHaveAttribute('aria-busy', 'true');
    await page.keyboard.press('ArrowLeft');
    await expect(out(page)).toHaveAttribute('aria-busy', 'false');
    await expect(out(page)).toContainText('profile in reading mode');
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

test.describe('Tab completion like zsh', () => {
  const list = (page: Page) => page.locator('.term-completions');
  const cands = (page: Page) => page.locator('.term-completions [data-candidate]');
  const selected = (page: Page) => page.locator('.term-completions [aria-selected="true"]');

  /** The list must really be on screen, inside the terminal window, not cut off or scrolled away. */
  async function expectListOnScreen(page: Page) {
    await expect(list(page)).toBeVisible();
    const { list: l, screen: s, vw } = await page.evaluate(() => {
      const r = (sel: string) => document.querySelector(sel)!.getBoundingClientRect();
      const c = r('.term-completions');
      const sc = r('.term-screen');
      return { list: { top: c.top, bottom: c.bottom, right: c.right }, screen: { top: sc.top, bottom: sc.bottom }, vw: document.documentElement.clientWidth };
    });
    expect(l.top).toBeGreaterThanOrEqual(s.top - 1);
    expect(l.bottom).toBeLessThanOrEqual(s.bottom + 1);
    expect(l.right).toBeLessThanOrEqual(vw + 1);
  }

  test('gi + Tab completes the hidden git', async ({ page }) => {
    await page.goto('/');
    await input(page).fill('gi');
    await input(page).press('Tab');
    await expect(input(page)).toHaveValue('git ');
  });

  test('c + Tab lists candidates; Tab, Shift+Tab and arrows select; Enter accepts', async ({ page }, info) => {
    await page.goto('/');
    await expect(out(page)).toContainText('Thorben Dreier');
    const echoes = await out(page).locator('.term-echo').count();
    await input(page).pressSequentially('c');
    await input(page).press('Tab');
    await expect(cands(page)).toHaveCount(10);
    await expect(list(page)).toContainText('cv-- My profile');
    await expect(selected(page)).toHaveCount(0);
    await expectListOnScreen(page);
    await expect(page.locator('.term-completion-status')).toHaveText('10 completions');
    await input(page).press('Tab');
    await expect(selected(page)).toHaveText(/^cat/);
    await expect(input(page)).toHaveValue('cat ');
    await expect(page.locator('.term-ghost')).toHaveText('');
    await expect(page.locator('.term-completion-status')).toHaveText('cat, 1 of 10');
    await page.screenshot({ path: `tests/e2e/.out/shots/${info.project.name}-c-menu.png` });
    await input(page).press('Tab');
    await expect(input(page)).toHaveValue('cd ');
    await input(page).press('Shift+Tab');
    await expect(input(page)).toHaveValue('cat ');
    await input(page).press('ArrowDown');
    await expect(input(page)).toHaveValue('cd ');
    await input(page).press('Enter');
    await expect(list(page)).toBeHidden();
    await expect(input(page)).toHaveValue('cd ');
    await expect(out(page).locator('.term-echo')).toHaveCount(echoes);
  });

  test('Esc and typing leave the menu', async ({ page }) => {
    await page.goto('/');
    await input(page).pressSequentially('c');
    await input(page).press('Tab');
    await input(page).press('Tab');
    await input(page).press('Escape');
    await expect(list(page)).toBeHidden();
    await expect(input(page)).toHaveValue('cat ');
    await input(page).fill('');
    await input(page).pressSequentially('g');
    await input(page).press('Tab');
    await expect(list(page)).toBeVisible();
    await input(page).pressSequentially('i');
    await expect(list(page)).toBeHidden();
  });

  test('g + Tab lists git and the git aliases', async ({ page }, info) => {
    await page.goto('/');
    await input(page).pressSequentially('g');
    await input(page).press('Tab');
    await expect(input(page)).toHaveValue('g');
    const names = await page.locator('.term-completions .term-cand-name').allTextContents();
    expect(names.map((n) => n.trim())).toEqual(expect.arrayContaining(['g', 'git', 'gst', 'glog']));
    await expectListOnScreen(page);
    await page.screenshot({ path: `tests/e2e/.out/shots/${info.project.name}-g-list.png` });
  });

  test('cd + Tab lists the directories; a click takes one', async ({ page }, info) => {
    await page.goto('/');
    await input(page).pressSequentially('cd ');
    await input(page).press('Tab');
    const dirs = (await page.locator('.term-completions .term-cand-name').allTextContents()).map((n) => n.trim());
    expect(dirs.length).toBeGreaterThan(1);
    for (const d of dirs) expect(d).toMatch(/\/$/);
    await expect(cands(page).first()).toBeVisible();
    await expectListOnScreen(page);
    await page.screenshot({ path: `tests/e2e/.out/shots/${info.project.name}-cd-list.png` });
    const first = (await cands(page).first().textContent())!.trim();
    await cands(page).first().click();
    await expect(input(page)).toHaveValue(`cd ${first}`);
    await expect(list(page)).toBeHidden();
  });

  test('the Tab key of the phone key row lists and selects', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phone project only');
    await page.goto('/');
    await input(page).fill('c');
    await key(page, 'tab').tap();
    await expect(cands(page)).toHaveCount(10);
    await expectListOnScreen(page);
    await key(page, 'tab').tap();
    await expect(selected(page)).toHaveText(/^cat/);
    await expect(input(page)).toHaveValue('cat ');
  });
});
