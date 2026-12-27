// @vitest-environment jsdom
/*
 * The terminal behaves like zsh/bash (spec addendum 2026-12-28-terminal-behaviour-design.md).
 */
import { describe, expect, it } from 'vitest';
import { fixtures, setup } from './helpers';

const tick = () => new Promise((r) => setTimeout(r, 0));

describe('one terminal window, no website chrome', () => {
  it('renders no chips, no reading-mode button, no side panel', () => {
    const t = setup('en');
    expect(t.root.querySelector('.term-chips')).toBeNull();
    expect(t.root.querySelector('.term-readmode')).toBeNull();
    expect(document.querySelector('.term-aside')).toBeNull();
  });

  it('greets with a MOTD whose tip names help, cv and web', () => {
    const t = setup('en');
    const motd = t.output().textContent ?? '';
    expect(motd).toContain('Thorben Dreier');
    expect(motd).toMatch(/Tip:.*help.*cv.*web/);
    expect(setup('de').output().textContent).toMatch(/Tipp:.*help.*cv.*web/);
  });

  it('adopts a server-rendered session instead of printing a second greeting', async () => {
    document.body.innerHTML = '';
    const root = document.createElement('main');
    root.id = 'terminal-root';
    root.innerHTML = '<div class="term"><div class="term-screen"><div class="term-output" data-term-session><h1 class="term-out">SSR name</h1></div><div class="term-line term-static">static</div></div></div>';
    document.body.append(root);
    const { createTerminal } = await import('../../src/terminal/engine');
    createTerminal(root, { index: fixtures.en, lang: 'en', reducedMotion: true, navigate: () => {} });
    expect(root.querySelectorAll('.term-output')).toHaveLength(1);
    expect(root.querySelector('.term-output h1')?.textContent).toBe('SSR name');
    expect(root.querySelector('.term-static')).toBeNull();
    expect(root.querySelector('input.term-input')).not.toBeNull();
    expect(root.textContent).not.toContain("Hi, I'm");
  });

  it('runs data-cmd links from the session in the terminal instead of following them', async () => {
    const t = setup('en');
    const a = t.output().querySelector<HTMLAnchorElement>('a[data-cmd="cv"]');
    expect(a?.getAttribute('href')).toBe('/read/cv/');
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
    a!.dispatchEvent(ev);
    await tick();
    expect(ev.defaultPrevented).toBe(true);
    expect(t.output().textContent).toContain('Software engineer (placeholder)');
  });
});

describe('web and read open the reading mode', () => {
  it.each(['web', 'read'])('%s navigates to the reading mode', async (cmd) => {
    const t = setup('en');
    await t.run(cmd);
    expect(t.navigations).toEqual(['/read/']);
  });
});

describe('exit codes and shell-style errors', () => {
  it('cat missing prints the coreutils error and status 1 in the prompt', async () => {
    const t = setup('en');
    expect(await t.run('cat missing')).toContain('cat: missing: No such file or directory');
    expect(t.status()).toEqual({ ok: false, text: expect.stringContaining('1') });
  });

  it('a successful command shows an ok status', async () => {
    const t = setup('en');
    await t.run('cat missing');
    await t.run('pwd');
    expect(t.status().ok).toBe(true);
  });

  it('foo prints zsh: command not found and a suggestion, status 127', async () => {
    const t = setup('en');
    const out = await t.run('foo');
    expect(out).toContain('zsh: command not found: foo');
    expect(out).toMatch(/did you mean/i);
    expect(t.status().text).toContain('127');
  });

  it('ls of a missing path exits 2', async () => {
    const t = setup('en');
    expect(await t.run('ls nope')).toContain("ls: cannot access 'nope': No such file or directory");
    expect(t.status().text).toContain('2');
  });

  it('cd into a file says not a directory', async () => {
    const t = setup('en');
    expect(await t.run('cd about.md')).toContain('cd: not a directory: about.md');
    expect(t.status().ok).toBe(false);
  });
});

describe('ls, tree, pwd', () => {
  it('ls prints names in columns', async () => {
    const t = setup('en');
    const els = await t.runEls('ls');
    const grid = els.flatMap((e) => [e, ...Array.from(e.querySelectorAll('*'))]).find((e) => e.classList.contains('term-ls'));
    expect(grid).toBeTruthy();
    const names = Array.from(grid!.children).map((c) => c.textContent);
    expect(names).toEqual(expect.arrayContaining(['blog', 'projects', 'about.md', 'contact']));
    expect(names).not.toContain('.zshrc');
  });

  it('ls -a shows dot files', async () => {
    const t = setup('en');
    const els = await t.runEls('ls -a');
    const names = Array.from(els[1].querySelectorAll('.term-ls > *')).map((e) => e.textContent);
    expect(names.slice(0, 2)).toEqual(['.', '..']);
    expect(names).toContain('.zshrc');
  });

  it('ls -l prints a long listing with permissions', async () => {
    const t = setup('en');
    const out = await t.run('ls -l ~');
    expect(out).toMatch(/^total \d+/m);
    expect(out).toMatch(/^drwxr-xr-x .*guest .* blog$/m);
    expect(out).toMatch(/^-rw-r--r-- .* about\.md$/m);
  });

  it('ls -la combines both flags', async () => {
    const t = setup('en');
    expect(await t.run('ls -la')).toMatch(/^-rw-r--r-- .* \.zshrc$/m);
  });

  it('tree draws the file tree with a summary', async () => {
    const t = setup('en');
    const out = await t.run('tree');
    expect(out).toContain('├── about.md');
    expect(out).toMatch(/└── /);
    expect(out).toMatch(/\d+ directories, \d+ files/);
  });

  it('pwd prints the absolute path', async () => {
    const t = setup('en');
    await t.run('cd blog');
    expect(await t.run('pwd')).toMatch(/\n\/home\/guest\/blog$/);
  });
});

describe('man and history', () => {
  it('man ls opens a manual page in the pager', async () => {
    const t = setup('en');
    await t.run('man ls');
    expect(t.pager()).not.toBeNull();
    const text = t.pager()!.textContent ?? '';
    expect(text).toContain('LS(1)');
    expect(text).toContain('NAME');
    expect(text).toContain('ls - List files');
  });

  it('man without a page asks which one, exit 1', async () => {
    const t = setup('en');
    expect(await t.run('man')).toContain('What manual page do you want?');
    expect(t.status().ok).toBe(false);
  });

  it('man of an unknown command has no entry', async () => {
    const t = setup('en');
    expect(await t.run('man frobnicate')).toContain('No manual entry for frobnicate');
  });

  it('history numbers entries like zsh', async () => {
    const t = setup('en');
    await t.run('whoami');
    await t.run('pwd');
    const out = await t.run('history');
    expect(out).toMatch(/^\s+1\s+whoami$/m);
    expect(out).toMatch(/^\s+2\s+pwd$/m);
  });

  it('!! repeats the last command', async () => {
    const t = setup('en');
    await t.run('pwd');
    expect(await t.run('!!')).toContain('/home/guest');
  });
});

describe('less pager', () => {
  it('shows a file and q quits back to the prompt', async () => {
    const t = setup('en');
    await t.run('less ~/blog/keys-policies-patience.md');
    expect(t.pager()).not.toBeNull();
    expect(t.pager()!.textContent).toContain('Keys, policies and patience');
    expect(t.root.querySelector<HTMLElement>('.term-screen')!.hidden).toBe(true);
    t.key('q');
    expect(t.pager()).toBeNull();
    expect(t.root.querySelector<HTMLElement>('.term-screen')!.hidden).toBe(false);
  });

  it('pages: space goes forward, b back, j one line, G to the end', async () => {
    const t = setup('en');
    await t.run('seq 100 | less');
    expect(t.pager()!.textContent).toContain('1');
    const first = t.pagerTop();
    t.key(' ');
    expect(t.pagerTop()).toBeGreaterThan(first);
    t.key('b');
    expect(t.pagerTop()).toBe(first);
    t.key('j');
    expect(t.pagerTop()).toBe(first + 1);
    t.key('G');
    expect(t.pager()!.textContent).toContain('100');
    expect(t.pager()!.querySelector('.term-pager-status')!.textContent).toContain('(END)');
    t.key('q');
    expect(t.pager()).toBeNull();
  });

  it('/ searches inside the pager', async () => {
    const t = setup('en');
    await t.run('less ~/blog/keys-policies-patience.md');
    t.key('/');
    const search = t.root.querySelector<HTMLInputElement>('.term-pager input');
    expect(search).not.toBeNull();
    search!.value = 'patience';
    search!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(t.pager()!.querySelector('mark')?.textContent?.toLowerCase()).toBe('patience');
  });

  it('read <slug> opens the article in less and links the reading page afterwards', async () => {
    const t = setup('en');
    await t.run('read keys-policies-patience');
    expect(t.pager()!.textContent).toContain('A private key is just a number.');
    t.key('q');
    expect(t.links(Array.from(t.output().children))).toContain('/read/blog/keys-policies-patience/');
  });

  it('less without a file explains itself', async () => {
    const t = setup('en');
    expect(await t.run('less')).toContain('Missing filename');
  });
});

describe('pipes', () => {
  it('| grep filters lines and highlights the match', async () => {
    const t = setup('en');
    const els = await t.runEls('ls ~/projects | grep ledger');
    const text = els.map((e) => e.textContent).join('\n');
    expect(text).toContain('ledger-replay');
    expect(text).not.toContain('custody-policy-engine');
  });

  it('| grep without a match exits 1', async () => {
    const t = setup('en');
    await t.run('cat ~/about.md | grep zzzzzz');
    expect(t.status().text).toContain('1');
  });

  it('| less opens the output in the pager', async () => {
    const t = setup('en');
    await t.run('help | less');
    expect(t.pager()!.textContent).toContain('cv');
  });

  it('an unknown pipe target is a command-not-found', async () => {
    const t = setup('en');
    expect(await t.run('ls | frob')).toContain('zsh: command not found: frob');
  });
});

describe('tab completion, zsh style', () => {
  it('lists several candidates under the prompt', () => {
    const t = setup('en');
    t.type('c');
    t.key('Tab');
    const list = t.completions();
    expect(list).toEqual(expect.arrayContaining(['cat', 'cd', 'clear', 'contact', 'cv']));
    expect(t.input().value).toBe('c');
  });

  it('a second Tab selects the first candidate, typing hides the list', () => {
    const t = setup('en');
    t.type('c');
    t.key('Tab');
    t.key('Tab');
    expect(t.completions()).not.toEqual([]);
    expect(['cat', 'cd', 'clear', 'contact', 'cv'].map((c) => `${c}`)).toContain(t.input().value.trim());
    t.type('cv');
    expect(t.completions()).toEqual([]);
  });
});

describe('line editing keys', () => {
  it('Ctrl+R finds a previous command and Enter runs it', async () => {
    const t = setup('en');
    await t.run('cat ~/about.md');
    await t.run('whoami');
    t.key('r', { ctrlKey: true });
    expect(t.root.querySelector('.term-line')?.textContent).toContain('reverse-i-search');
    t.type('abo');
    expect(t.root.querySelector('.term-search-match')?.textContent).toBe('cat ~/about.md');
    t.key('Enter');
    await tick();
    expect(t.output().textContent).toContain(fixtures.en.pages.about.body);
  });

  it('Ctrl+C prints ^C and sets status 130', () => {
    const t = setup('en');
    t.type('half');
    t.key('c', { ctrlKey: true });
    expect(t.output().textContent).toContain('half^C');
    expect(t.status().ok).toBe(false);
  });

  it('Ctrl+A / Ctrl+E move to start and end', () => {
    const t = setup('en');
    t.type('cat about.md');
    t.key('a', { ctrlKey: true });
    expect(t.input().selectionStart).toBe(0);
    t.key('e', { ctrlKey: true });
    expect(t.input().selectionStart).toBe(12);
  });

  it('Ctrl+U kills to the start, Ctrl+W the previous word', () => {
    const t = setup('en');
    t.type('cat ~/about.md');
    t.key('w', { ctrlKey: true });
    expect(t.input().value).toBe('cat ');
    t.key('u', { ctrlKey: true });
    expect(t.input().value).toBe('');
  });

  it('Ctrl+L clears the screen but keeps the prompt', async () => {
    const t = setup('en');
    await t.run('whoami');
    t.key('l', { ctrlKey: true });
    expect(t.output().textContent).toBe('');
    expect(t.input()).not.toBeNull();
  });
});

describe('PowerShell and cmd jokes', () => {
  it('Get-ChildItem jokes and lists the directory', async () => {
    const t = setup('en');
    const els = await t.runEls('Get-ChildItem');
    const text = els.map((e) => e.textContent).join('\n');
    expect(text).toMatch(/PowerShell/i);
    expect(text).toContain('projects');
    expect(t.status().ok).toBe(true);
  });

  it('cls jokes and clears', async () => {
    const t = setup('en');
    await t.run('whoami');
    await t.run('cls');
    expect(t.output().textContent).not.toContain(fixtures.en.site.role);
  });
});

describe('clickable links', () => {
  it('turns URLs in plain output into links', async () => {
    const t = setup('en');
    const els = await t.runEls('echo see https://example.org/x for more');
    expect(t.links(els)).toContain('https://example.org/x');
  });
});

describe('extra keys row', () => {
  it('has Tab, arrows, Esc, Ctrl and the common commands', () => {
    const t = setup('en');
    const keys = Array.from(t.root.querySelectorAll('.term-keys button')).map((b) => b.textContent?.trim());
    expect(keys).toEqual(expect.arrayContaining(['Esc', 'Tab', 'Ctrl', '↑', '↓', 'help', 'cv', 'ls', 'web']));
  });

  it('the cv key runs cv', async () => {
    const t = setup('en');
    t.root.querySelector<HTMLButtonElement>('.term-keys button[data-key="cv"]')!.click();
    await tick();
    expect(t.output().textContent).toContain('Software engineer (placeholder)');
  });

  it('Ctrl then c on the soft keyboard acts as Ctrl+C', () => {
    const t = setup('en');
    t.type('abc');
    t.root.querySelector<HTMLButtonElement>('.term-keys button[data-key="ctrl"]')!.click();
    t.type('abcc');
    expect(t.input().value).toBe('');
    expect(t.output().textContent).toContain('abc^C');
  });
});
