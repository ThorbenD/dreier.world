// @vitest-environment jsdom
/*
 * Oh My Zsh-like conveniences (Thorben, 2026-12-28): autosuggestions,
 * menu-select completion with descriptions, syntax highlighting, the common
 * aliases, auto_cd, cd -, take, and a tiny git plugin joke.
 */
import { describe, expect, it } from 'vitest';
import { setup } from './helpers';

const ghost = (root: HTMLElement) => root.querySelector('.term-ghost')?.textContent ?? '';
const view = (root: HTMLElement) => root.querySelector('.term-view') as HTMLElement;
const last = (text: string) => text.split('\n').filter((l) => !/^(psst|Tip:|Rumour)/.test(l)).pop();

describe('zsh-autosuggestions', () => {
  it('suggests from history first', async () => {
    const t = setup('en');
    await t.run('cat ~/now.md');
    t.type('cat');
    expect(ghost(t.root)).toBe(' ~/now.md');
  });

  it('falls back to known commands and paths', () => {
    const t = setup('en');
    t.type('proj');
    expect(ghost(t.root)).toBe('ects');
    t.type('cat ~/ab');
    expect(ghost(t.root)).toBe('out.md');
  });

  it('Right arrow accepts all, Ctrl+Right and Alt+F accept one word', async () => {
    const t = setup('en');
    await t.run('cat ~/now.md');
    t.type('c');
    t.key('ArrowRight', { ctrlKey: true });
    expect(t.input().value).toBe('cat');
    t.key('f', { altKey: true, code: 'KeyF' });
    expect(t.input().value).toBe('cat ~/now.md');
    t.type('c');
    t.key('ArrowRight');
    expect(t.input().value).toBe('cat ~/now.md');
  });
});

describe('menu-select completion', () => {
  it('lists commands with their descriptions', () => {
    const t = setup('en');
    t.type('c');
    t.key('Tab');
    const cv = Array.from(t.root.querySelectorAll('.term-completions [data-candidate]')).find((b) => b.querySelector('.term-cand-name')?.textContent === 'cv');
    expect(cv?.querySelector('.term-cand-desc')?.textContent).toContain('My profile');
  });

  it('Tab, Shift+Tab and arrows cycle with a highlight; Enter accepts without running', async () => {
    const t = setup('en');
    t.type('c');
    t.key('Tab');
    t.key('Tab');
    const first = t.input().value;
    expect(t.root.querySelector('.term-completions [aria-selected="true"]')).not.toBeNull();
    t.key('ArrowDown');
    expect(t.input().value).not.toBe(first);
    t.key('ArrowUp');
    expect(t.input().value).toBe(first);
    t.key('Tab', { shiftKey: true });
    expect(t.input().value).not.toBe(first);
    const echoes = t.output().querySelectorAll('.term-echo').length;
    t.key('Enter');
    expect(t.root.querySelector('.term-completions')?.hasAttribute('hidden')).toBe(true);
    expect(t.output().querySelectorAll('.term-echo').length).toBe(echoes);
    expect(t.input().value).toMatch(/^c\S+ $/);
  });

  it('completes options and theme names', () => {
    const t = setup('en');
    t.type('ls -');
    t.key('Tab');
    expect(t.completions()).toEqual(expect.arrayContaining(['-a', '-l']));
    t.key('Escape');
    t.type('theme sa');
    t.key('Tab');
    expect(t.input().value).toBe('theme salbei ');
  });
});

describe('zsh-syntax-highlighting', () => {
  it('colours a known command green and an unknown one red', () => {
    const t = setup('en');
    t.type('cv');
    expect(view(t.root).querySelector('.term-hl-cmd')).not.toBeNull();
    t.type('foo');
    expect(view(t.root).querySelector('.term-hl-bad')).not.toBeNull();
    expect(view(t.root).querySelector('.term-hl-cmd')).toBeNull();
  });

  it('underlines existing paths and colours strings', () => {
    const t = setup('en');
    t.type('cat ~/now.md ~/missing');
    const paths = Array.from(view(t.root).querySelectorAll('.term-hl-path')).map((e) => e.textContent).join('');
    expect(paths).toContain('~/now.md');
    expect(paths).not.toContain('missing');
    t.type('echo "hi there"');
    expect(Array.from(view(t.root).querySelectorAll('.term-hl-str')).map((e) => e.textContent).join('')).toBe('"hi there"');
  });

  it('keeps the visible text and the cursor position', () => {
    const t = setup('en');
    t.type('cat ~/now.md');
    expect(view(t.root).textContent?.trimEnd()).toBe('cat ~/now.md');
    expect(t.root.querySelectorAll('.term-view .term-cursor')).toHaveLength(1);
  });
});

describe('aliases and conveniences', () => {
  it('ll, la and l list like ls -l, -a and -la', async () => {
    const t = setup('en');
    expect(await t.run('ll')).toContain('total');
    const la = await t.run('la');
    expect(la).toContain('.zshrc');
    expect(la).not.toContain('total');
    const l = await t.run('l');
    expect(l).toContain('total');
    expect(l).toContain('.zshrc');
  });

  it('.. and ... go up, auto_cd enters a directory by its path', async () => {
    const t = setup('en');
    await t.run('~/projects');
    expect(last(await t.run('pwd'))).toBe('/home/guest/projects');
    await t.run('..');
    expect(last(await t.run('pwd'))).toBe('/home/guest');
    await t.run('cd cv');
    await t.run('...');
    expect(last(await t.run('pwd'))).toBe('/home/guest');
  });

  it('cd - returns to the previous directory and prints it', async () => {
    const t = setup('en');
    await t.run('cd blog');
    await t.run('cd ~/projects');
    expect(last(await t.run('cd -'))).toBe('~/blog');
    expect(last(await t.run('pwd'))).toBe('/home/guest/blog');
  });

  it('take creates a directory and enters it', async () => {
    const t = setup('en');
    await t.run('take notes');
    expect(last(await t.run('pwd'))).toBe('/home/guest/notes');
    expect(await t.run('ls ~')).toContain('notes');
  });

  it('alias lists the aliases', async () => {
    const t = setup('en');
    const out = await t.run('alias');
    expect(out).toContain("ll='ls -l'");
    expect(out).toContain("gst='git status'");
  });

  it('git plugin joke: gst and gl', async () => {
    const t = setup('en');
    expect(await t.run('gst')).toContain('On branch main');
    expect(await t.run('gl')).toContain('Already up to date.');
  });
});
