// @vitest-environment jsdom
/*
 * Streamed output, like an AI coding CLI (Thorben, 2026-12-28): lines appear as
 * if written, a key or click shows everything, Ctrl+C stops, reduced motion and
 * ?stream=0 show it at once, and the log is busy (one announcement) meanwhile.
 */
import { describe, expect, it } from 'vitest';
import { createTerminal } from '../../src/terminal/engine';
import { registerCoreCommands } from '../../src/terminal/commands';
import { fixtures } from './fixtures';

function make(opts: { reducedMotion?: boolean; stream?: boolean } = {}) {
  document.body.innerHTML = '';
  const root = document.createElement('div');
  root.id = 'terminal-root';
  document.body.append(root);
  const term = createTerminal(root, { index: fixtures.en, lang: 'en', navigate: () => {}, reducedMotion: false, ...opts });
  registerCoreCommands(term);
  const output = root.querySelector('.term-output') as HTMLElement;
  const input = root.querySelector('input.term-input') as HTMLInputElement;
  const pending = () => output.querySelectorAll('.term-stream-wait').length;
  return { root, term, output, input, pending };
}

describe('streamed output', () => {
  it('reveals a long output progressively and finishes within 1.5 s', async () => {
    const t = make();
    const start = Date.now();
    const done = t.term.exec('cv');
    await new Promise((r) => setTimeout(r, 30));
    expect(t.pending()).toBeGreaterThan(0);
    expect(t.output.getAttribute('aria-busy')).toBe('true');
    await done;
    expect(Date.now() - start).toBeLessThan(1600);
    expect(t.pending()).toBe(0);
    expect(t.output.getAttribute('aria-busy')).toBe('false');
    expect(t.output.textContent).toContain('Software engineer (placeholder)');
  });

  it('a key press shows the full output at once', async () => {
    const t = make();
    const done = t.term.exec('cv');
    await new Promise((r) => setTimeout(r, 20));
    t.input.dispatchEvent(new KeyboardEvent('keydown', { key: 'x', bubbles: true, cancelable: true }));
    expect(t.pending()).toBe(0);
    await done;
  });

  it('a click shows the full output at once, but only once the gesture ends', async () => {
    // The page must not move between touch and click: the click would land on what moved under the finger.
    const t = make();
    const done = t.term.exec('cv');
    await new Promise((r) => setTimeout(r, 20));
    t.input.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
    t.input.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    await Promise.resolve();
    expect(t.pending()).toBeGreaterThan(0);
    t.input.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(t.pending()).toBe(0);
    await done;
  });

  it('Ctrl+C stops the output', async () => {
    const t = make();
    const done = t.term.exec('cv');
    await new Promise((r) => setTimeout(r, 20));
    t.input.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', ctrlKey: true, bubbles: true, cancelable: true }));
    await done;
    expect(t.pending()).toBe(0);
    expect(t.output.textContent).toContain('^C');
    expect(t.output.textContent).not.toContain('profile in reading mode');
    expect(t.root.querySelector('.term-seg-status')?.textContent).toContain('INT');
  });

  it('reduced motion and stream: false show everything at once', async () => {
    for (const opts of [{ reducedMotion: true }, { stream: false }]) {
      const t = make(opts);
      const done = t.term.exec('cv');
      expect(t.pending()).toBe(0);
      await done;
      expect(t.output.textContent).toContain('profile in reading mode');
    }
  });
});
