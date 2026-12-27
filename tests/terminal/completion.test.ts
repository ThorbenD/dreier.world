// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { setup } from './helpers';
import { coreCommands } from '../../src/terminal/commands';
import { ALIASES } from '../../src/terminal/aliases';
import type { Command } from '../../src/terminal/types';

/** Every word that may start a command line: names, their aliases and the shell aliases. */
const WORDS = [...new Set([...coreCommands.flatMap((c) => [c.name, ...(c.aliases ?? [])]), ...Object.keys(ALIASES)])];

/** What a first word runs: the shell alias itself, or the canonical command. */
function identity(word: string): string {
  if (word in ALIASES) return `alias:${word}`;
  const c = coreCommands.find((x) => x.name === word || x.aliases?.includes(word));
  return c ? c.name : `?${word}`;
}

/** Commands whose arguments are free text or that take none: nothing to complete. */
const NO_ARGUMENTS = new Set([
  'whoami', 'about', 'now', 'projects', 'blog', 'cv', 'journey', 'contact', 'imprint', 'privacy', 'desktop', 'play',
  'pwd', 'alias', 'clear', 'history', 'web', 'hint', 'exit', 'echo', 'seq', 'cd..', 'ipconfig', 'powershell', 'cls', 'get-location',
]);

function tab(line: string) {
  const t = setup('en');
  t.type(line);
  t.key('Tab');
  return { value: t.input().value, candidates: t.completions() };
}

describe('first word completion covers every command and alias', () => {
  it.each(WORDS)('%s completes from a prefix', (word) => {
    let ok = false;
    for (let n = 1; n <= word.length && !ok; n++) {
      const { value } = tab(word.slice(0, n));
      const m = /^(\S+) $/.exec(value);
      ok = !!m && identity(m[1]) === identity(word);
    }
    // A name that is the start of another one (vi, tip) is offered in the list instead.
    if (!ok) ok = tab(word).candidates.includes(word);
    expect(ok).toBe(true);
  });

  it('completes hidden commands: gi -> git', () => {
    expect(tab('gi').value).toBe('git ');
  });

  it('completes aliases: projek -> projekte', () => {
    expect(tab('projek').value).toBe('projekte ');
  });

  it('offers a command once, not with every alias of it', () => {
    expect(tab('proj').value).toBe('projects ');
  });

  it('lists only visible commands on an empty prompt', () => {
    const t = setup('en');
    t.root.querySelector<HTMLButtonElement>('[data-key="tab"]')?.click();
    const visible = coreCommands.filter((c) => !c.hidden).map((c) => c.name);
    expect(t.completions().length).toBeGreaterThan(0);
    for (const c of t.completions()) expect(visible).toContain(c);
  });

  it('suggests hidden commands in grey', () => {
    const t = setup('en');
    t.type('gi');
    expect(t.root.querySelector('.term-ghost')?.textContent).toBe('t');
  });

  it('help without --all still lists only visible commands', async () => {
    const t = setup('en');
    const out = await t.run('help');
    expect(out).not.toMatch(/\bgit\b/);
  });
});

describe('argument completion covers every command', () => {
  const withArgs = coreCommands.filter((c) => !NO_ARGUMENTS.has(c.name));

  it.each(withArgs.map((c) => [c.name, c] as [string, Command]))('%s completes its arguments', (_name, cmd) => {
    for (const word of [cmd.name, ...(cmd.aliases ?? [])]) {
      const line = cmd.complete ? `${word} ` : `${word} -`;
      const { value, candidates } = tab(line);
      expect(value !== line || candidates.length > 0, `${line}<Tab>`).toBe(true);
    }
  });

  it.each([
    ['git s', 'git status '],
    ['g s', 'g status '],
    ['theme t', 'theme tresor '],
    ['farbe t', 'farbe tresor '],
    ['config f', 'config font-size '],
    ['settings f', 'settings font-size '],
    ['cd pr', 'cd projects/'],
    ['sl pr', 'sl projects/'],
    ['gci pr', 'gci projects/'],
    ['gc ab', 'gc about.md '],
    ['vim ab', 'vim about.md '],
    ['rm ab', 'rm about.md '],
    ['man gi', 'man git '],
    ['sudo gi', 'sudo git '],
    ['help -', 'help --all '],
    ['lang d', 'lang de '],
  ])('%s -> %s', (line, want) => {
    expect(tab(line).value).toBe(want);
  });

  it('man on an empty argument lists only visible commands', () => {
    const { candidates } = tab('man ');
    expect(candidates).not.toContain('git');
    expect(candidates).toContain('help');
  });
});

describe('menu-select on an ambiguous prefix', () => {
  it('first Tab completes the common prefix and lists all candidates without a selection', () => {
    const t = setup('en');
    t.type('conf');
    t.key('Tab');
    expect(t.input().value).toBe('config ');
    const u = setup('en');
    u.type('co');
    u.key('Tab');
    expect(u.input().value).toBe('con');
    expect(u.completions()).toEqual(['config', 'contact']);
    expect(u.root.querySelector('[aria-selected="true"]')).toBeNull();
  });

  it('hides the grey autosuggestion while the list is open', () => {
    const t = setup('en');
    t.type('c');
    t.key('Tab');
    expect(t.root.querySelector('.term-ghost')?.textContent).toBe('');
    t.key('Tab');
    expect(t.input().value).toBe('cat ');
    expect(t.root.querySelector('.term-ghost')?.textContent).toBe('');
  });

  it('tells screen readers the number of candidates and the selected one', () => {
    const t = setup('en');
    const input = t.input();
    expect(input.getAttribute('aria-expanded')).toBe('false');
    t.type('c');
    t.key('Tab');
    const list = t.root.querySelector('.term-completions')!;
    expect(input.getAttribute('aria-controls')).toBe(list.id);
    expect(input.getAttribute('aria-expanded')).toBe('true');
    const status = () => t.root.querySelector('.term-completion-status')?.textContent;
    expect(status()).toBe(`${t.completions().length} completions`);
    t.key('Tab');
    const selected = t.root.querySelector('[aria-selected="true"]')!;
    expect(input.getAttribute('aria-activedescendant')).toBe(selected.id);
    expect(status()).toBe(`cat, 1 of ${t.completions().length}`);
    t.key('Escape');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.hasAttribute('aria-activedescendant')).toBe(false);
  });

  it('works with the Tab key of the extra keys row', () => {
    const t = setup('en');
    t.type('g');
    const tabKey = () => t.root.querySelector<HTMLButtonElement>('[data-key="tab"]')!.click();
    tabKey();
    expect(t.completions()).toContain('git');
    tabKey();
    expect(t.root.querySelector('[aria-selected="true"]')).not.toBeNull();
  });
});

describe('candidate descriptions', () => {
  it('describes shell aliases by what they run', () => {
    const t = setup('en');
    t.type('g');
    t.key('Tab');
    const desc = (w: string) =>
      Array.from(t.root.querySelectorAll('.term-candidate')).find((b) => b.querySelector('.term-cand-name')?.textContent?.trim() === w)?.querySelector('.term-cand-desc')?.textContent;
    expect(desc('gl')).toBe("-- alias for 'git pull'");
    expect(desc('gst')).toBe("-- alias for 'git status'");
    expect(desc('g')).toBe("-- alias for 'git'");
  });

  it('describes them in German too', () => {
    const t = setup('de');
    t.type('l');
    t.key('Tab');
    expect(t.completions()[0]).toBe('l');
    expect(t.root.querySelector('.term-cand-desc')?.textContent).toBe("-- Alias für 'ls -la'");
  });
});
