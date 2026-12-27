// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { fixtures, setup } from './helpers';

describe('help', () => {
  it('lists every visible command with its English summary', async () => {
    const t = setup('en');
    const out = await t.run('help');
    for (const name of ['help', 'ls', 'cat', 'cv', 'read', 'contact', 'lang', 'projects', 'blog']) {
      expect(out).toMatch(new RegExp(`\\b${name}\\b`));
    }
    expect(out).toContain('Show this help');
    expect(out).not.toMatch(/\bsudo\b/);
  });

  it('uses German summaries in the German terminal', async () => {
    const t = setup('de');
    const out = await t.run('help');
    expect(out).toContain('Zeigt diese Hilfe');
    expect(out).not.toContain('Show this help');
  });

  it('reveals hidden commands with --all', async () => {
    const t = setup('en');
    const out = await t.run('help --all');
    expect(out).toMatch(/\bsudo\b/);
    expect(out).toMatch(/\bvim\b/);
  });
});

describe('virtual file system commands', () => {
  it('ls ~/projects lists fixture projects', async () => {
    const t = setup('en');
    const out = await t.run('ls ~/projects');
    for (const p of fixtures.en.projects) expect(out).toContain(p.slug);
  });

  it('ls entries are clickable and open the file', async () => {
    const t = setup('en');
    const els = await t.runEls('ls ~/projects');
    const button = els.flatMap((e) => Array.from(e.querySelectorAll<HTMLElement>('[data-cmd]'))).find((b) => b.textContent?.includes('ledger-replay'));
    expect(button).toBeTruthy();
    button!.click();
    await new Promise((r) => setTimeout(r, 0));
    expect(t.output().textContent).toContain('replays a day of booking events');
  });

  it('cat ~/about.md prints the about body', async () => {
    const t = setup('en');
    const out = await t.run('cat ~/about.md');
    expect(out).toContain(fixtures.en.pages.about.body);
  });

  it('cd changes directory and relative cat works', async () => {
    const t = setup('en');
    await t.run('cd blog');
    expect(await t.run('pwd')).toContain('/home/guest/blog');
    expect(await t.run('cat ai-that-cites-its-sources.md')).toContain('AI that cites its sources');
    await t.run('cd ..');
    expect(await t.run('pwd')).toMatch(/\/home\/guest$/);
  });

  it('reports missing files kindly', async () => {
    const t = setup('en');
    expect(await t.run('cat nope.md')).toMatch(/no such file/i);
  });
});

describe('content commands', () => {
  it('cv prints sections and links to the reading-mode CV', async () => {
    const t = setup('en');
    const els = await t.runEls('cv');
    const text = els.map((e) => e.textContent).join('\n');
    for (const s of fixtures.en.cv.sections) expect(text).toContain(s.title);
    expect(text).toContain('Software engineer (placeholder)');
    expect(t.links(els)).toContain('/read/cv/');
  });

  it('projects lists projects with reading-mode links', async () => {
    const t = setup('en');
    const els = await t.runEls('projects');
    expect(t.links(els)).toContain('/read/projects/custody-policy-engine/');
  });

  it('contact prints contact and social links', async () => {
    const t = setup('en');
    const els = await t.runEls('contact');
    expect(t.links(els)).toEqual(expect.arrayContaining(['mailto:hello@example.com', 'https://github.com/example']));
  });

  it('read <slug> pages the post and links its page', async () => {
    const t = setup('en');
    await t.run('read keys-policies-patience');
    const text = t.pager()!.textContent ?? '';
    t.key('q');
    const els = Array.from(t.output().children);
    expect(text).toContain('Keys, policies and patience');
    expect(text).toContain('A private key is just a number.');
    expect(t.links(els)).toContain('/read/blog/keys-policies-patience/');
  });

  it('read of an English-only post in German prints a notice and a link', async () => {
    const t = setup('de');
    const els = await t.runEls('read sourdough-and-debugging');
    const text = els.map((e) => e.textContent).join('\n');
    expect(text).toMatch(/nur auf Englisch/i);
    expect(t.links(els)).toContain('/de/read/blog/sourdough-and-debugging/');
  });

  it('read without a slug opens the reading mode', async () => {
    const t = setup('de');
    await t.run('read');
    expect(t.navigations).toEqual(['/de/read/']);
  });

  it('read of an unknown slug suggests posts', async () => {
    const t = setup('en');
    const out = await t.run('read keys-policies');
    expect(out).toMatch(/not found/i);
    expect(out).toContain('keys-policies-patience');
  });

  it('blog lists posts', async () => {
    const t = setup('en');
    const out = await t.run('blog');
    for (const p of fixtures.en.posts) expect(out).toContain(p.title);
  });

  it('journey prints timeline entries', async () => {
    const t = setup('en');
    const out = await t.run('journey');
    expect(out).toContain('Placeholder: first bank project');
  });

  it('whoami prints name and role', async () => {
    const t = setup('en');
    const out = await t.run('whoami');
    expect(out).toContain('Thorben Dreier');
    expect(out).toContain(fixtures.en.site.role);
  });
});

describe('lang, desktop, play', () => {
  it('lang de navigates to /de/', async () => {
    const t = setup('en');
    await t.run('lang de');
    expect(t.navigations).toEqual(['/de/']);
  });

  it('lang en navigates to /', async () => {
    const t = setup('de');
    await t.run('lang en');
    expect(t.navigations).toEqual(['/']);
  });

  it.each(['desktop', 'play', '/desktop'])('%s prints coming soon with a reading-mode link', async (cmd) => {
    const t = setup('en');
    const els = await t.runEls(cmd);
    expect(els.map((e) => e.textContent).join('\n')).toMatch(/coming soon/i);
    expect(t.links(els)).toContain('/read/');
    expect(t.navigations).toEqual([]);
  });
});

describe('classic gags', () => {
  it.each(['sudo rm -rf /', 'sudo', 'rm -rf /', 'exit', 'vim', 'vim about.md'])('%s answers kindly without side effects', async (cmd) => {
    const t = setup('en');
    const before = await t.run('ls');
    const out = await t.run(cmd);
    expect(out.length).toBeGreaterThan(0);
    expect(out).not.toMatch(/command not found/);
    expect(t.navigations).toEqual([]);
    expect(await t.run('ls')).toBe(before);
    expect(t.root.querySelector('input.term-input')).not.toBeNull();
  });
});
