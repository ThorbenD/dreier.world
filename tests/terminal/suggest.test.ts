// @vitest-environment jsdom
/*
 * Clickable command buttons inside the terminal (spec addendum, "Korrektur 2026-12-28"):
 * intent rows after the greeting and a contextual suggestion row under the prompt.
 * A button types its command into the prompt and runs it, so it lands in the history.
 */
import { describe, expect, it } from 'vitest';
import { setup } from './helpers';

const tick = () => new Promise((r) => setTimeout(r, 0));
const click = (e: Element) => e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
const suggested = (root: HTMLElement) => Array.from(root.querySelectorAll('.term-suggest [data-cmd]')).map((b) => b.getAttribute('data-cmd'));

describe('command buttons inside the terminal', () => {
  it('greets with intent rows that name the command they run', () => {
    const t = setup('en');
    const rows = Array.from(t.output().querySelectorAll('.term-intent'));
    expect(rows.map((r) => r.getAttribute('data-cmd'))).toEqual(['cv', 'projects', 'blog', 'contact']);
    expect(rows[0].textContent).toContain('CV');
    expect(rows[0].textContent).toContain('cv');
    expect(t.term).toBeDefined();
    expect(t.root.querySelector('.term')!.contains(rows[0])).toBe(true);
  });

  it('German intent rows', () => {
    const t = setup('de');
    expect(t.output().querySelector('.term-intents')?.textContent).toContain('Lebenslauf');
  });

  it('shows a suggestion row under the prompt, inside the window', () => {
    const t = setup('en');
    const row = t.root.querySelector('.term .term-suggest');
    expect(row).not.toBeNull();
    expect(row!.getAttribute('aria-label')).toBeTruthy();
    expect(suggested(t.root)).toEqual(['help', 'ls', 'web']);
    // directly after the prompt line (and the completion list)
    const line = t.root.querySelector('.term-line')!;
    expect(line.compareDocumentPosition(row!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('a button types its command into the prompt and runs it, visible in the history', async () => {
    const t = setup('en');
    click(t.root.querySelector('.term-intent[data-cmd="cv"]')!);
    await tick();
    await tick();
    const echoes = Array.from(t.output().querySelectorAll('.term-echo')).map((e) => e.textContent);
    expect(echoes[echoes.length - 1]).toMatch(/❯ cv$/);
    expect(t.output().textContent).toContain('Software engineer (placeholder)');
    expect(t.input().value).toBe('');
    await t.run('history');
    expect(t.output().textContent).toMatch(/1\s+cv/);
  });

  it('offers contextual follow-ups after cv: projects, contact, web', async () => {
    const t = setup('en');
    await t.run('cv');
    expect(suggested(t.root)).toEqual(['projects', 'contact', 'web']);
    await t.run('projects');
    expect(suggested(t.root)).toEqual(['blog', 'cv', 'contact']);
  });

  it('falls back to help, ls, web after unknown commands and errors', async () => {
    const t = setup('en');
    await t.run('cv');
    await t.run('foo');
    expect(suggested(t.root)).toEqual(['help', 'ls', 'web']);
  });

  it('clicking a suggestion runs it and updates the row', async () => {
    const t = setup('en');
    await t.run('cv');
    click(t.root.querySelector('.term-suggest [data-cmd="contact"]')!);
    await tick();
    await tick();
    expect(t.output().textContent).toContain('hello@example.com');
    expect(suggested(t.root)).toEqual(['cv', 'projects', 'about']);
  });

  it('suggestion buttons are real buttons with an accessible name that starts with the command', () => {
    const t = setup('en');
    for (const b of Array.from(t.root.querySelectorAll('.term-suggest [data-cmd]'))) {
      expect(b.tagName).toBe('BUTTON');
      expect((b.getAttribute('aria-label') ?? b.textContent ?? '').trim().startsWith(b.getAttribute('data-cmd')!)).toBe(true);
    }
  });

  it('the touch extra-keys row is slim: Esc, Tab, ↑ only (commands live in the buttons)', () => {
    const t = setup('en');
    expect(Array.from(t.root.querySelectorAll('.term-keys [data-key]')).map((b) => b.getAttribute('data-key'))).toEqual(['esc', 'tab', 'up']);
  });
});
