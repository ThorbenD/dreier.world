// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { setup } from './helpers';

const tick = () => new Promise((r) => setTimeout(r, 0));

describe('tab completion', () => {
  it('completes a unique command name', () => {
    const t = setup('en');
    t.type('proj');
    t.key('Tab');
    expect(t.input().value).toBe('projects ');
  });

  it('completes paths for cat', () => {
    const t = setup('en');
    t.type('cat ~/ab');
    t.key('Tab');
    expect(t.input().value).toBe('cat ~/about.md ');
  });

  it('completes directories with a trailing slash', () => {
    const t = setup('en');
    t.type('ls ~/pro');
    t.key('Tab');
    expect(t.input().value).toBe('ls ~/projects/');
  });

  it('completes post slugs for read', () => {
    const t = setup('en');
    t.type('read sour');
    t.key('Tab');
    expect(t.input().value).toBe('read sourdough-and-debugging ');
  });

  it('lists candidates when ambiguous', () => {
    const t = setup('en');
    t.type('c');
    t.key('Tab');
    const text = t.output().textContent ?? '';
    expect(text).toContain('cat');
    expect(text).toContain('cv');
    expect(t.input().value).toBe('c');
  });

  it('prevents focus from leaving on Tab', () => {
    const t = setup('en');
    t.type('he');
    const ev = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    t.input().dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
  });

  it('lets Tab move focus when the input is empty', () => {
    const t = setup('en');
    t.type('');
    const ev = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    t.input().dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(false);
  });
});

describe('history', () => {
  it('ArrowUp/ArrowDown walk through previous commands', async () => {
    const t = setup('en');
    t.type('whoami');
    t.key('Enter');
    await tick();
    t.type('cv');
    t.key('Enter');
    await tick();
    t.key('ArrowUp');
    expect(t.input().value).toBe('cv');
    t.key('ArrowUp');
    expect(t.input().value).toBe('whoami');
    t.key('ArrowDown');
    expect(t.input().value).toBe('cv');
    t.key('ArrowDown');
    expect(t.input().value).toBe('');
  });

  it('history command lists executed commands', async () => {
    const t = setup('en');
    await t.run('whoami');
    const out = await t.run('history');
    expect(out).toContain('whoami');
  });
});

describe('autosuggestions', () => {
  it('shows a grey suggestion from history and accepts it with ArrowRight', async () => {
    const t = setup('en');
    await t.run('cat ~/about.md');
    t.type('cat ~/a');
    expect(t.root.querySelector('.term-ghost')?.textContent).toBe('bout.md');
    t.key('ArrowRight');
    expect(t.input().value).toBe('cat ~/about.md');
  });
});

describe('keys and suggestion chips', () => {
  it('Enter runs the typed command and echoes it', async () => {
    const t = setup('en');
    t.type('whoami');
    t.key('Enter');
    await tick();
    expect(t.output().textContent).toContain('whoami');
    expect(t.output().textContent).toContain('Thorben Dreier');
    expect(t.input().value).toBe('');
  });

  it('Ctrl+L clears the screen', async () => {
    const t = setup('en');
    await t.run('whoami');
    t.key('l', { ctrlKey: true });
    expect(t.output().textContent).toBe('');
  });

  it('Ctrl+C abandons the current line', () => {
    const t = setup('en');
    t.type('some half typed');
    t.key('c', { ctrlKey: true });
    expect(t.input().value).toBe('');
    expect(t.output().textContent).toContain('^C');
  });

  it('shows start suggestions and runs a chip on click', async () => {
    const t = setup('en');
    expect(t.chips().length).toBeGreaterThanOrEqual(3);
    expect(t.chips().length).toBeLessThanOrEqual(4);
    const cv = Array.from(t.root.querySelectorAll<HTMLButtonElement>('.term-chips button')).find((b) => b.dataset.cmd === 'cv');
    cv!.click();
    await tick();
    expect(t.output().textContent).toContain('Software engineer (placeholder)');
  });

  it('shows a visible reading-mode link in the active language', () => {
    expect(setup('en').root.querySelector('a.term-readmode')?.getAttribute('href')).toBe('/read/');
    const de = setup('de').root.querySelector('a.term-readmode');
    expect(de?.getAttribute('href')).toBe('/de/read/');
    expect(de?.textContent).toContain('Lesemodus');
  });

  it('greets with name, role and bio on load', () => {
    const t = setup('en');
    const text = t.output().textContent ?? '';
    expect(text).toContain('Thorben Dreier');
    expect(text).toContain('Software engineer for Bitcoin');
  });
});
