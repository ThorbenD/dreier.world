// @vitest-environment jsdom
/*
 * Terminal preferences (Thorben, 2026-12-28): `config` command, persisted in
 * localStorage, applied as CSS variables/attributes; Ctrl/Cmd +/-/0 for the font size.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { setup } from './helpers';
import { createTerminal } from '../../src/terminal/engine';
import { registerCoreCommands } from '../../src/terminal/commands';
import { fixtures } from './fixtures';
import { readTheme } from '../../src/lib/theme';
import { FONT_DEFAULT } from '../../src/terminal/settings';

const root = () => document.documentElement;
const size = () => root().style.getPropertyValue('--term-size');
const saved = () => JSON.parse(localStorage.getItem('dw-term') ?? '{}');

beforeEach(() => {
  localStorage.clear();
  root().removeAttribute('style');
  delete root().dataset.cursor;
  delete root().dataset.blink;
});

describe('config', () => {
  it('defaults to 14 px (Thorben, 2026-12-28)', () => {
    expect(FONT_DEFAULT).toBe(14);
  });

  it('sets the font size, persists it and rejects values out of range', async () => {
    const t = setup('en');
    await t.run('config font-size 18');
    expect(size()).toBe('18px');
    expect(saved().fontSize).toBe(18);
    await t.run('config font-size 40');
    expect(t.status().text).toContain('1');
    expect(size()).toBe('18px');
    await t.run('config font-size +1');
    expect(size()).toBe('19px');
  });

  it('Ctrl/Cmd + and - change the font size, 0 resets it', () => {
    const t = setup('en');
    t.key('=', { ctrlKey: true });
    expect(size()).toBe('15px');
    t.key('-', { metaKey: true });
    t.key('-', { metaKey: true });
    expect(size()).toBe('13px');
    t.key('0', { ctrlKey: true });
    expect(size()).toBe('');
    expect(saved().fontSize).toBeUndefined();
  });

  it('line height, cursor style and blink', async () => {
    const t = setup('en');
    await t.run('config line-height compact');
    expect(root().style.getPropertyValue('--term-lh')).toBe('1.35');
    await t.run('config cursor bar');
    expect(root().dataset.cursor).toBe('bar');
    await t.run('config blink off');
    expect(root().dataset.blink).toBe('off');
  });

  it('suggestions off hides the grey autosuggestion', async () => {
    const t = setup('en');
    await t.run('config suggestions off');
    t.type('proj');
    expect(t.root.querySelector('.term-ghost')?.textContent).toBe('');
  });

  it('stream off shows output at once even with motion', async () => {
    localStorage.setItem('dw-term', JSON.stringify({ stream: 'off' }));
    document.body.innerHTML = '<div id="terminal-root"></div>';
    const r = document.getElementById('terminal-root')!;
    const term = createTerminal(r, { index: fixtures.en, lang: 'en', navigate: () => {}, reducedMotion: false });
    registerCoreCommands(term);
    const done = term.exec('cv');
    expect(r.querySelectorAll('.term-stream-wait')).toHaveLength(0);
    await done;
  });

  it('config theme delegates to theme', async () => {
    const t = setup('en');
    await t.run('config theme salbei');
    expect(readTheme().palette).toBe('salbei');
  });

  it('config list shows every setting; config reset restores the defaults', async () => {
    const t = setup('en');
    await t.run('config cursor underline');
    const list = await t.run('config list');
    for (const k of ['font-size', 'line-height', 'cursor', 'blink', 'stream', 'suggestions', 'theme']) expect(list).toContain(k);
    expect(list).toContain('underline');
    expect(list).toMatch(/font-size\s+14 \(default\)/);
    await t.run('config reset');
    expect(root().dataset.cursor).toBe('block');
    expect(localStorage.getItem('dw-term')).toBeNull();
  });

  it('completes setting names and values', () => {
    const t = setup('en');
    t.type('config cu');
    t.key('Tab');
    expect(t.input().value).toBe('config cursor ');
    t.type('config cursor b');
    t.key('Tab');
    expect(t.completions()).toEqual(expect.arrayContaining(['bar', 'block']));
  });
});
