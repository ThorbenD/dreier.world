// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { setup } from './helpers';
import { readTheme } from '../../src/lib/theme';

const html = () => document.documentElement;

beforeEach(() => {
  localStorage.clear();
  delete html().dataset.palette;
  delete html().dataset.mode;
});

describe('theme', () => {
  it('switches the palette, applies it to <html> and stores it', async () => {
    const t = setup('en');
    const out = await t.run('theme salbei');
    expect(out).toContain('Salbei');
    expect(html().dataset.palette).toBe('salbei');
    expect(localStorage.getItem('dw-palette')).toBe('salbei');
  });

  it('forces light or dark and returns to the system setting with auto', async () => {
    const t = setup('en');
    await t.run('theme dark');
    expect(html().dataset.mode).toBe('dark');
    expect(localStorage.getItem('dw-mode')).toBe('dark');
    await t.run('theme auto');
    expect(html().dataset.mode).toBeUndefined();
    expect(localStorage.getItem('dw-mode')).toBeNull();
  });

  it('takes palette and mode together and keeps the other part', async () => {
    const t = setup('en');
    await t.run('theme tresor dark');
    expect(readTheme()).toEqual({ palette: 'tresor', mode: 'dark' });
    await t.run('theme light');
    expect(readTheme()).toEqual({ palette: 'tresor', mode: 'light' });
  });

  it('defaults to Fjord and lists the options without arguments', async () => {
    const t = setup('de');
    const out = await t.run('theme');
    expect(out).toContain('Aktuell: Fjord');
    expect(out).toMatch(/theme salbei/);
    expect(html().dataset.palette).toBeUndefined();
  });

  it('rejects an unknown theme without changing anything', async () => {
    const t = setup('en');
    await t.run('theme fjord');
    const out = await t.run('theme neon');
    expect(out).toContain("unknown theme 'neon'");
    expect(readTheme().palette).toBe('fjord');
  });

  it('completes palettes and modes', async () => {
    const t = setup('en');
    t.input().value = 'theme sa';
    t.input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(t.input().value).toBe('theme salbei ');
  });
});
