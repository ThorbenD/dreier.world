// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { setup } from './helpers';
import type { Command } from '../../src/terminal/types';

describe('unknown and odd input', () => {
  it('suggests the nearest command for a typo', async () => {
    const t = setup('en');
    const out = await t.run('hlep');
    expect(out).toMatch(/command not found: hlep/);
    expect(out).toMatch(/did you mean.*help/i);
  });

  it('does not suggest commands more than 2 edits away', async () => {
    const t = setup('en');
    const out = await t.run('xyzzyplugh');
    expect(out).toMatch(/command not found/);
    expect(out).not.toMatch(/did you mean/i);
    expect(out).toMatch(/help/);
  });

  it('speaks German in the German terminal', async () => {
    const t = setup('de');
    expect(await t.run('hlep')).toMatch(/meintest du.*help/i);
  });

  it('empty and whitespace input print nothing but the prompt echo', async () => {
    const t = setup('en');
    expect(await t.run('')).not.toMatch(/not found/);
    expect(await t.run('    ')).not.toMatch(/not found/);
  });

  it('10 000 characters do not throw', async () => {
    const t = setup('en');
    await expect(t.run('a'.repeat(10_000))).resolves.toMatch(/command not found/);
    await expect(t.run('cat ' + 'x'.repeat(10_000))).resolves.toBeTypeOf('string');
  });

  it('multi-line paste runs line by line without throwing', async () => {
    const t = setup('en');
    const out = await t.run('whoami\n\nls ~/projects\r\nnope');
    expect(out).toContain('Thorben Dreier');
    expect(out).toContain('ledger-replay');
    expect(out).toMatch(/command not found: nope/);
  });

  it('a throwing command prints a friendly error instead of crashing', async () => {
    const t = setup('en');
    const boom: Command = { name: 'boom', summary: { en: 'x', de: 'x' }, hidden: true, run: () => { throw new Error('kaputt'); } };
    t.term.register(boom);
    const out = await t.run('boom');
    expect(out).toMatch(/went wrong/i);
    expect(await t.run('whoami')).toContain('Thorben Dreier');
  });

  it('unbalanced quotes are tolerated', async () => {
    const t = setup('en');
    await expect(t.run('cat "about.md')).resolves.toBeTypeOf('string');
  });
});

describe('extensibility', () => {
  it('registered commands appear in help and run with a context', async () => {
    const t = setup('en');
    t.term.register({
      name: 'egg',
      summary: { en: 'An egg', de: 'Ein Ei' },
      run: (args, ctx) => ctx.print(`egg ${args.join(',')} ${ctx.lang} ${ctx.index.site.name}`),
    });
    expect(await t.run('help')).toContain('An egg');
    expect(await t.run('egg a b')).toContain('egg a,b en Thorben Dreier');
  });

  it('async commands are awaited', async () => {
    const t = setup('en');
    t.term.register({ name: 'slow', summary: { en: 's', de: 's' }, run: async (_a, ctx) => { await new Promise((r) => setTimeout(r, 5)); ctx.print('done'); } });
    expect(await t.run('slow')).toContain('done');
  });

  it('destroy restores the original content', () => {
    document.body.innerHTML = '<div id="terminal-root"><p>server content</p></div>';
    const t = setup('en');
    t.term.destroy();
    expect(t.root.querySelector('.term-output')).toBeNull();
  });
});

describe('hints', () => {
  it('eventually hints at help --all', async () => {
    const t = setup('en');
    let all = '';
    for (let i = 0; i < 6; i++) all += await t.run('whoami');
    expect(all).toContain('help --all');
  });
});
