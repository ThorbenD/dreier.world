import type { Command, Terminal, TerminalContext, TerminalOptions } from './types';
import { buildFS } from './vfs';
import { splitPipes, tokenize } from './parse';
import { nearest } from './levenshtein';
import { strings, readHome } from './i18n';
import { echoText, renderPrompt } from './prompt';
import { HintSystem } from './hints';
import { sessionLines, type Part } from './session';
import { appendLinkified, el, escapeRe, highlight, renderLine, renderPart, wrap } from './render';
import { Pager } from './pager';
import { DEFAULT_SUGGESTIONS, followUps } from './suggest';
import { ALIASES } from './aliases';
import { nudgeFont, readSettings } from './settings';

const MAX_LINES_PER_EXEC = 20;
const MAX_ECHO = 300;
/** Kept for compatibility; the command buttons come from suggest.ts. */
export const DEFAULT_CHIPS: string[] = [];

/** Termux-style extra keys for touch screens. */
const KEYS: { key: string; label: string; aria?: Record<'en' | 'de', string> }[] = [
  { key: 'esc', label: 'Esc', aria: { en: 'Escape', de: 'Escape' } },
  { key: 'tab', label: 'Tab', aria: { en: 'Tab: complete', de: 'Tab: vervollständigen' } },
  { key: 'up', label: '↑', aria: { en: 'Previous command', de: 'Vorheriger Befehl' } },
];
const PAGER_KEYS: { key: string; label: string; aria: Record<'en' | 'de', string> }[] = [
  { key: 'q', label: 'q', aria: { en: 'Quit pager', de: 'Pager beenden' } },
  { key: 'PageUp', label: 'PgUp', aria: { en: 'Page up', de: 'Seite hoch' } },
  { key: 'PageDown', label: 'PgDn', aria: { en: 'Page down', de: 'Seite runter' } },
  { key: 'ArrowUp', label: '↑', aria: { en: 'Line up', de: 'Zeile hoch' } },
  { key: 'ArrowDown', label: '↓', aria: { en: 'Line down', de: 'Zeile runter' } },
  { key: '/', label: '/', aria: { en: 'Search', de: 'Suchen' } },
];

function clip(s: string, n: number): string {
  return s.length > n ? s.slice(0, n) + '…' : s;
}

function commonPrefix(items: string[]): string {
  if (!items.length) return '';
  let p = items[0];
  for (const s of items) while (!s.startsWith(p)) p = p.slice(0, -1);
  return p;
}

let instances = 0;

export function createTerminal(root: HTMLElement, opts: TerminalOptions): Terminal {
  const { index, lang } = opts;
  const t = strings[lang];
  const reduced =
    opts.reducedMotion ?? (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const navigate = opts.navigate ?? ((href: string) => location.assign(href));
  // Output streams in like an AI coding CLI; off with reduced motion or ?stream=0.
  const streamOn = !reduced && (opts.stream ?? !(typeof location !== 'undefined' && /[?&]stream=0\b/.test(location.search)));

  // ---- window: adopt the server-rendered session, or build it ------------

  const original = Array.from(root.childNodes);
  let shell = root.querySelector<HTMLElement>('.term');
  const adopted = !!shell?.querySelector('[data-term-session]');
  const removed: { node: Node; parent: Node; next: Node | null }[] = [];
  const created: Node[] = [];
  if (!adopted) {
    shell = el('div', 'term');
    shell.append(el('div', 'term-bar'));
    shell.querySelector('.term-bar')!.append(el('span', 'term-title'));
    const screen = el('div', 'term-screen');
    const out = el('div', 'term-output');
    screen.append(out);
    shell.append(screen);
    for (const n of original) n.parentNode?.removeChild(n);
    root.append(shell);
  }
  const term = shell!;
  if (opts.theme) term.dataset.theme = opts.theme;
  const title = term.querySelector<HTMLElement>('.term-title') ?? el('span', 'term-title');
  title.setAttribute('aria-hidden', 'true');
  const screen = term.querySelector<HTMLElement>('.term-screen')!;
  const output = term.querySelector<HTMLElement>('.term-output')!;
  output.setAttribute('role', 'log');
  output.setAttribute('aria-live', 'polite');
  output.setAttribute('aria-label', t.outputLabel);
  for (const n of Array.from(term.querySelectorAll('.term-static, noscript'))) {
    removed.push({ node: n, parent: n.parentNode!, next: n.nextSibling });
    n.remove();
  }

  const form = el('form', 'term-line');
  form.setAttribute('autocomplete', 'off');
  const left = el('span', 'term-prompt');
  left.setAttribute('aria-hidden', 'true');
  const field = el('span', 'term-field');
  const input = el('input', 'term-input');
  input.type = 'text';
  input.setAttribute('aria-label', t.inputLabel);
  for (const [k, v] of Object.entries({ autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'go' })) {
    input.setAttribute(k, v);
  }
  // The visible line: text, a block cursor and the grey autosuggestion. The input itself is transparent.
  const view = el('span', 'term-view');
  view.setAttribute('aria-hidden', 'true');
  const before = el('span', 'term-before');
  const cursor = el('span', 'term-cursor');
  const after = el('span', 'term-after');
  const ghost = el('span', 'term-ghost');
  view.append(before, cursor, after, ghost);
  const searchLabel = el('span', 'term-search');
  searchLabel.hidden = true;
  const searchMatch = el('span', 'term-search-match');
  field.append(searchLabel, view, input);
  const right = el('span', 'term-rprompt');
  right.setAttribute('aria-hidden', 'true');
  form.append(left, field, right);

  const completions = el('div', 'term-completions');
  completions.hidden = true;
  completions.setAttribute('role', 'listbox');
  completions.setAttribute('aria-label', t.completions);
  completions.id = `term-completions-${++instances}`;
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-controls', completions.id);
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-autocomplete', 'list');
  // Screen readers hear the number of candidates and the one selected.
  const completionStatus = el('div', 'term-completion-status');
  completionStatus.setAttribute('role', 'status');

  const pager = new Pager({
    strings: t.pager,
    closed: () => {
      screen.hidden = false;
      renderKeys();
      refreshPrompt();
      focusInput();
      scroll();
    },
  });

  // Command buttons under the prompt: the next useful steps, as in concept B.
  const suggest = el('div', 'term-suggest');
  suggest.setAttribute('role', 'group');
  suggest.setAttribute('aria-label', t.suggestLabel);

  const keys = el('div', 'term-keys');
  keys.setAttribute('role', 'toolbar');
  keys.setAttribute('aria-label', t.keysLabel);

  screen.append(form, completions, completionStatus, suggest);
  term.append(pager.el, keys);
  created.push(form, completions, completionStatus, suggest, pager.el, keys);
  root.classList.add('term-mounted');

  const commands: Command[] = [];
  const history: string[] = [];
  let histPos = -1;
  let draft = '';
  let status = 0;
  let current: HTMLElement = output;
  let tty = true;
  let last: { name: string; args: string[] } | null = null;
  const hints = new HintSystem(lang);
  const fs = buildFS(index);

  function line(style?: string): HTMLDivElement {
    const d = el('div', 'term-out' + (style ? ` term-${style}` : ''));
    current.append(d);
    return d;
  }

  const ctx: TerminalContext = {
    index,
    lang,
    fs,
    get tty() {
      return tty;
    },
    print(text, o) {
      appendLinkified(line(o?.style), text);
    },
    printLink(label, href) {
      line('linkline').append(renderPart({ text: label, href }));
    },
    printCommand(label, cmdLine, o) {
      line(o?.style).append(renderPart({ text: label, cmd: cmdLine }));
    },
    printParts(parts, o) {
      line(o?.style).append(...parts.map(renderPart));
    },
    printColumns(items) {
      if (!tty) {
        for (const i of items) line().append(renderPart(i));
        return;
      }
      current.append(renderLine({ parts: [], columns: items }));
    },
    page(content, o) {
      const cols = typeof content === 'string' ? pager.cols() : 0;
      const lines =
        typeof content === 'string'
          ? content.split('\n').flatMap((raw) =>
              wrap(raw, cols).map((l) => {
                const d = el('div', 'term-out' + (/^#{1,3} /.test(raw) ? ' term-heading' : ''));
                appendLinkified(d, l);
                return d;
              }),
            )
          : content;
      if (!tty) {
        current.append(...lines);
        return;
      }
      screen.hidden = true;
      pager.show(lines, o.name, o.onQuit);
      renderKeys();
    },
    printSuggestions() {
      /* no chips in the shell any more */
    },
    clear() {
      output.replaceChildren();
      current = output;
    },
    navigate,
    commands: () => commands.slice(),
    history: () => history.slice(),
  };

  function find(name: string): Command | undefined {
    const n = name.toLowerCase();
    return commands.find((c) => c.name === n || c.aliases?.includes(n));
  }

  function visibleNames(): string[] {
    return commands.filter((c) => !c.hidden).map((c) => c.name);
  }

  /**
   * First words for a typed prefix, like zsh completing every executable on PATH: all commands, their
   * aliases and the shell aliases, hidden ones included. An empty prompt lists only the visible commands,
   * so the easter eggs stay secret. An alias is left out when its command's own name is offered too.
   */
  function commandWords(prefix: string): string[] {
    if (!prefix) return visibleNames().sort();
    const p = prefix.toLowerCase();
    const words = new Set([...commands.flatMap((c) => [c.name, ...(c.aliases ?? [])]), ...Object.keys(ALIASES)].filter((w) => w.startsWith(p)));
    return [...words].filter((w) => w in ALIASES || !words.has(find(w)!.name) || find(w)!.name === w).sort();
  }

  function refreshPrompt() {
    renderPrompt(left, right, { cwd: fs.cwd, status, now: new Date() });
    title.textContent = `guest@dreier.world: ${fs.cwd} — zsh`;
  }

  function scroll() {
    screen.scrollTop = screen.scrollHeight;
  }

  const coarse = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  function focusInput() {
    if (!pager.open) input.focus({ preventScroll: true });
  }

  function echo(text: string) {
    output.append(el('div', 'term-out term-echo', echoText(fs.cwd, clip(text, MAX_ECHO))));
  }

  /** Runs one command; output goes to `current`. Returns its exit code. */
  async function runCommand(input: string[]): Promise<number> {
    const alias = ALIASES[input[0] ?? ''];
    const words = alias ? [...tokenize(alias), ...input.slice(1)] : input;
    const [name = '', ...args] = words;
    let cmd = find(name);
    if (!cmd && name.startsWith('/')) cmd = find(name.slice(1));
    // auto_cd: a directory typed as a command changes into it.
    if (!cmd && !args.length && fs.resolve(name)?.type === 'dir' && find('cd')) return runCommand(['cd', name]);
    if (!cmd) {
      ctx.print(t.notFound(clip(name, 60)), { style: 'error' });
      const near = nearest(name.toLowerCase(), commands.filter((c) => !c.hidden).flatMap((c) => [c.name, ...(c.aliases ?? [])]));
      if (near) {
        const target = find(near)!.name;
        ctx.printParts([`${t.didYouMean} `, { text: target, cmd: target }, '?'], { style: 'dim' });
      } else ctx.printParts([t.tryHelp[0], { text: 'help', cmd: 'help' }, t.tryHelp[1]], { style: 'dim' });
      return 127;
    }
    if (tty) last = { name: cmd.name, args };
    try {
      const code = await cmd.run(args, ctx);
      return typeof code === 'number' ? code : 0;
    } catch (err) {
      ctx.print(t.crashed(cmd.name), { style: 'error' });
      if (err instanceof Error && err.message) ctx.print(clip(err.message, 200), { style: 'dim' });
      ctx.printLink(t.readingMode, readHome(lang));
      return 1;
    }
  }

  const FILTERS = ['grep', 'less', 'more', 'head', 'tail', 'wc'];

  /** Applies a pipe stage to captured lines. Returns the new lines and an exit code. */
  function filter(words: string[], lines: HTMLElement[], target: HTMLElement): { lines: HTMLElement[]; code: number; paged?: boolean } {
    const [name, ...args] = words;
    const flags = args.filter((a) => /^-[a-zA-Z]+$/.test(a)).join('');
    const rest = args.filter((a) => !/^-[a-zA-Z]+$/.test(a));
    if (name === 'grep') {
      const pat = rest[0];
      if (!pat) {
        target.append(el('div', 'term-out term-error', t.grepUsage));
        return { lines: [], code: 2 };
      }
      const re = new RegExp(escapeRe(pat), flags.includes('i') ? 'gi' : 'g');
      const keep = lines.filter((l) => {
        re.lastIndex = 0;
        return re.test(l.textContent ?? '') !== flags.includes('v');
      });
      if (!flags.includes('v')) for (const l of keep) highlight(l, re);
      return { lines: keep, code: keep.length ? 0 : 1 };
    }
    if (name === 'head' || name === 'tail') {
      const n = Number(args.find((a) => /^-?\d+$/.test(a))?.replace('-', '') ?? (rest[0] === undefined ? 10 : rest[0])) || 10;
      return { lines: name === 'head' ? lines.slice(0, n) : lines.slice(-n), code: 0 };
    }
    if (name === 'wc') {
      const text = lines.map((l) => l.textContent ?? '').join('\n');
      const out = flags.includes('l') ? String(lines.length) : `${String(lines.length).padStart(7)} ${String(text.split(/\s+/).filter(Boolean).length).padStart(7)} ${String(text.length + lines.length).padStart(7)}`;
      return { lines: [el('div', 'term-out', out)], code: 0 };
    }
    return { lines, code: 0, paged: true };
  }

  function expandHistory(line: string): string | null {
    if (!line.startsWith('!') || line === '!') return line;
    const ref = line.slice(1).split(/\s/)[0];
    const restOf = line.slice(1 + ref.length);
    let hit: string | undefined;
    if (ref === '!') hit = history[history.length - 1];
    else if (/^-?\d+$/.test(ref)) {
      const n = Number(ref);
      hit = n < 0 ? history[history.length + n] : history[n - 1];
    } else hit = [...history].reverse().find((h) => h.startsWith(ref));
    return hit === undefined ? null : hit + restOf;
  }

  async function runOne(raw: string): Promise<HTMLElement | null> {
    echo(raw);
    let trimmed = raw.trim();
    if (!trimmed) return null;
    const block = el('div', 'term-block');
    output.append(block);
    current = block;
    last = null;
    try {
      const expanded = expandHistory(trimmed);
      if (expanded === null) {
        ctx.print(t.noEvent(clip(trimmed, 60)), { style: 'error' });
        status = 1;
        return block;
      }
      if (expanded !== trimmed) {
        ctx.print(expanded, { style: 'dim' });
        trimmed = expanded;
      }
      if (history[history.length - 1] !== trimmed) history.push(trimmed);

      const stages = splitPipes(trimmed).map(tokenize);
      if (stages.length === 1) {
        status = await runCommand(stages[0]);
        return block;
      }
      for (const s of stages.slice(1)) {
        const n = (s[0] ?? '').toLowerCase();
        if (!FILTERS.includes(n)) {
          ctx.print(t.notFound(clip(s[0] ?? '', 60)), { style: 'error' });
          status = 127;
          return block;
        }
      }
      const capture = el('div');
      current = capture;
      tty = false;
      let code = await runCommand(stages[0]);
      tty = true;
      current = block;
      let lines = Array.from(capture.querySelectorAll<HTMLElement>('.term-out')).filter((l) => !l.querySelector('.term-out'));
      for (const [i, s] of stages.slice(1).entries()) {
        const name = s[0].toLowerCase();
        if ((name === 'less' || name === 'more') && i === stages.length - 2) {
          ctx.page(lines, { name: 'less' });
          status = code;
          return block;
        }
        const r = filter([name, ...s.slice(1)], lines, block);
        lines = r.lines;
        code = r.code;
      }
      block.append(...lines);
      status = code;
      return block;
    } finally {
      tty = true;
      current = output;
      const hint = hints.tick();
      if (hint && block.isConnected && !pager.open) block.append(el('div', 'term-out term-hint', hint));
    }
  }

  async function exec(text: string) {
    hideCompletions();
    const lines = text.split(/\r?\n|\r/);
    const runnable = lines.length > 1 ? lines.filter((l) => l.trim()) : lines;
    for (const l of runnable.slice(0, MAX_LINES_PER_EXEC)) {
      const block = await runOne(l);
      if (block?.isConnected && !pager.open) await stream(block);
    }
    if (runnable.length > MAX_LINES_PER_EXEC) ctx.print(t.truncated(runnable.length - MAX_LINES_PER_EXEC), { style: 'dim' });
    renderSuggestions();
    refreshPrompt();
    scroll();
  }

  // ---- streamed output -------------------------------------------------

  let streaming: { finish(): void; abort(): void } | null = null;
  const SPIN = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];

  /** Reveals a block's lines one after another, as if written; a key shows all, Ctrl+C stops. */
  async function stream(block: HTMLElement) {
    const lines = Array.from(block.children) as HTMLElement[];
    const speed = readSettings().stream;
    if (!streamOn || speed === 'off' || !lines.length) return;
    let wake: () => void = () => {};
    let stopped = false;
    let aborted = false;
    const sleep = (ms: number) => new Promise<void>((r) => {
      const id = setTimeout(r, ms);
      wake = () => {
        clearTimeout(id);
        r();
      };
    });
    const reveal = (l: HTMLElement) => l.classList.remove('term-stream-wait');
    for (const l of lines) l.classList.add('term-stream-wait');
    output.setAttribute('aria-busy', 'true');
    term.classList.add('is-busy');
    streaming = {
      finish() {
        stopped = true;
        lines.forEach(reveal);
        wake();
      },
      abort() {
        stopped = aborted = true;
        for (const l of lines) if (l.classList.contains('term-stream-wait')) l.remove();
        wake();
      },
    };
    try {
      // Longer answers get a short spinner first, like an AI CLI thinking.
      if (lines.length > 6 && speed === 'normal') {
        const spin = el('div', 'term-out term-spinner', `${SPIN[0]} ${t.working}`);
        spin.setAttribute('aria-hidden', 'true');
        block.prepend(spin);
        for (let i = 1; i < 4 && !stopped; i++) {
          await sleep(70);
          spin.textContent = `${SPIN[i]} ${t.working}`;
        }
        spin.remove();
      }
      const per = Math.min(90, 1100 / lines.length) * (speed === 'fast' ? 0.4 : 1);
      for (const l of lines) {
        if (stopped) break;
        reveal(l);
        l.classList.add('term-typed');
        scroll();
        await sleep(per);
      }
      if (aborted) {
        block.append(el('div', 'term-out', '^C'));
        status = 130;
      }
    } finally {
      lines.forEach((l) => l.isConnected && reveal(l));
      streaming = null;
      output.setAttribute('aria-busy', 'false');
      term.classList.remove('is-busy');
    }
  }

  // Any key or click shows the rest at once; Ctrl+C stops it (capture phase, before the line editor).
  function onStreamKey(e: KeyboardEvent) {
    if (typing) {
      // Finish the button's typing first, so the visitor's keys never mix into it.
      typing = false;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (!streaming) return;
    if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      e.stopPropagation();
      streaming.abort();
    } else if (!['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) streaming.finish();
  }
  // On click, not pointerdown: the rest of the output moves the page, and a phone hit-tests its
  // mousedown and click again after touchend, so they would land on whatever moved under the finger.
  const onStreamClick = () => streaming?.finish();
  term.addEventListener('keydown', onStreamKey, true);
  const doc = term.ownerDocument;
  doc.addEventListener('click', onStreamClick, true);

  function renderSuggestions() {
    const list = last && status === 0 ? followUps(last.name, last.args, index) : DEFAULT_SUGGESTIONS;
    suggest.replaceChildren(
      ...list.map((c) => {
        const b = el('button', 'term-chip', c);
        b.type = 'button';
        b.dataset.cmd = c;
        return b;
      }),
    );
  }

  /** Types `line` into the prompt, then runs it, as if the visitor had typed it. Clicks queue up. */
  let queue: Promise<void> = Promise.resolve();
  function typeAndRun(line: string): Promise<void> {
    queue = queue.then(() => typeNow(line), () => typeNow(line));
    return queue;
  }
  let typing = false;
  async function typeNow(line: string) {
    if (search) endSearch('none');
    hideCompletions();
    // The command types itself into the prompt; a key press of the visitor skips the rest.
    typing = !reduced;
    const step = Math.min(28, 320 / line.length);
    for (let i = 1; typing && i <= line.length; i++) {
      setValue(line.slice(0, i));
      await new Promise((r) => setTimeout(r, step));
    }
    typing = false;
    histPos = -1;
    setValue('');
    await exec(line);
    if (!coarse()) focusInput();
  }

  // ---- the input line ---------------------------------------------------

  let lastValue = '';
  function suggestion(value: string): string {
    if (!value || input.selectionStart !== value.length || readSettings().suggestions === 'off') return '';
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i].startsWith(value) && history[i] !== value) return history[i].slice(value.length);
    }
    // No history match: the first completion (strategy "history completion").
    const { partial, items } = candidatesFor(value);
    const c = items[0];
    return c && c.length > partial.length && c.startsWith(partial) ? c.slice(partial.length).replace(/\/$/, '/') : '';
  }

  /** Splits the line into coloured runs, like zsh-syntax-highlighting. */
  function paintClasses(v: string): string[] {
    const cls: string[] = new Array(v.length).fill('');
    let expectCmd = true;
    for (const m of v.matchAll(/"[^"]*"?|'[^']*'?|\|{1,2}|&&|;|[^\s|;&]+/g)) {
      const w = m[0];
      const at = m.index!;
      let c = '';
      if (/^(\|{1,2}|&&|;)$/.test(w)) {
        c = 'term-hl-op';
        expectCmd = true;
      } else if (expectCmd) {
        const known = !!find(w) || w in ALIASES || FILTERS.includes(w.toLowerCase()) || w.startsWith('!') || fs.resolve(w)?.type === 'dir' || (w.startsWith('/') && !!find(w.slice(1)));
        c = known ? 'term-hl-cmd' : 'term-hl-bad';
        expectCmd = false;
      } else if (/^["']/.test(w)) c = 'term-hl-str';
      else if (!w.startsWith('-') && fs.resolve(w)) c = 'term-hl-path';
      for (let i = at; i < at + w.length; i++) cls[i] = c;
    }
    return cls;
  }

  /** Fills `target` with v[from, to), one span per run of equal colour. */
  function paint(target: HTMLElement, v: string, cls: string[], from: number, to: number) {
    target.replaceChildren();
    let i = from;
    while (i < to) {
      let j = i + 1;
      while (j < to && cls[j] === cls[i]) j++;
      const text = v.slice(i, j);
      target.append(cls[i] ? el('span', cls[i], text) : text);
      i = j;
    }
  }

  function updateView() {
    const v = input.value;
    const pos = input.selectionStart ?? v.length;
    const cls = search ? new Array(v.length).fill('') : paintClasses(v);
    paint(before, v, cls, 0, pos);
    cursor.textContent = v.slice(pos, pos + 1) || ' ';
    paint(after, v, cls, pos + 1, v.length);
    ghost.textContent = search || menu ? '' : suggestion(v);
    lastValue = v;
  }

  function setValue(v: string, caret = v.length) {
    input.value = v;
    input.setSelectionRange?.(caret, caret);
    updateView();
  }

  // ---- zsh-style completion list ---------------------------------------

  let menu: { head: string; items: string[]; sel: number } | null = null;

  function hideCompletions() {
    menu = null;
    completions.hidden = true;
    completions.replaceChildren();
    completionStatus.textContent = '';
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }

  function showCompletions(head: string, items: string[]) {
    menu = { head, items, sel: -1 };
    const width = Math.max(...items.map((c) => display(c).length)) + 2;
    // Commands get their summary beside them, like Oh My Zsh's menu.
    const described = head === '';
    completions.classList.toggle('has-desc', described);
    completions.style.setProperty('--col', `${width}ch`);
    completions.replaceChildren(
      ...items.map((c, i) => {
        const b = el('button', 'term-candidate' + (c.endsWith('/') ? ' term-ls-dir' : ''));
        const name = el('span', 'term-cand-name', display(c));
        b.append(name);
        const summary = !described ? undefined : c in ALIASES ? t.aliasFor(ALIASES[c]) : find(c)?.summary[lang];
        if (summary) {
          name.style.minWidth = `${width}ch`;
          b.append(el('span', 'term-cand-desc', `-- ${summary}`));
        }
        b.type = 'button';
        b.dataset.candidate = String(i);
        b.id = `${completions.id}-${i}`;
        b.setAttribute('role', 'option');
        b.tabIndex = -1;
        return b;
      }),
    );
    completions.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    completionStatus.textContent = t.completionCount(items.length);
    updateView();
  }

  function display(c: string): string {
    return c.slice(c.lastIndexOf('/', c.length - 2) + 1);
  }

  function selectCandidate(i: number) {
    if (!menu) return;
    const m = menu;
    m.sel = (i + m.items.length) % m.items.length;
    completions.querySelectorAll('[data-candidate]').forEach((b, j) => b.setAttribute('aria-selected', String(j === m.sel)));
    const c = m.items[m.sel];
    setValue(m.head + c + (c.endsWith('/') ? '' : ' '));
    menu = m; // setValue does not reset it; input events from typing do
    input.setAttribute('aria-activedescendant', `${completions.id}-${m.sel}`);
    completionStatus.textContent = t.completionAt(display(c), m.sel + 1, m.items.length);
    updateView();
  }

  function candidatesFor(value: string): { head: string; partial: string; items: string[] } {
    const spaced = value.lastIndexOf(' ');
    if (spaced < 0) {
      return { head: '', partial: value, items: commandWords(value) };
    }
    const words = tokenize(value.slice(0, spaced));
    const partial = value.slice(spaced + 1);
    const first = ALIASES[words[0] ?? ''] ? tokenize(ALIASES[words[0]])[0] : words[0];
    const cmd = find(first ?? '');
    const source = partial.startsWith('-') && cmd?.options ? cmd.options : (cmd?.complete?.([...words.slice(1), partial], ctx) ?? []);
    const items = source.filter((c) => c.startsWith(partial));
    return { head: value.slice(0, value.length - partial.length), partial, items: [...new Set(items)] };
  }

  function complete(backwards = false): void {
    if (menu) {
      selectCandidate(menu.sel + (backwards ? -1 : 1));
      return;
    }
    const { head, partial, items } = candidatesFor(input.value);
    if (items.length === 1) {
      const c = items[0];
      setValue(head + c + (c.endsWith('/') ? '' : ' '));
      return;
    }
    if (items.length > 1) {
      const prefix = commonPrefix(items);
      if (prefix.length > partial.length) setValue(head + prefix);
      showCompletions(head, items);
      scroll();
    }
  }

  // ---- reverse-i-search (Ctrl+R) ----------------------------------------

  let search: { query: string; idx: number; match: string; saved: string } | null = null;

  function findBack(query: string, from: number): number {
    for (let i = Math.min(from, history.length - 1); i >= 0; i--) if (query && history[i].includes(query)) return i;
    return -1;
  }

  function renderSearch() {
    if (!search) return;
    const failing = search.query && search.idx < 0 ? t.failing : '';
    searchLabel.replaceChildren(`(${failing}reverse-i-search)'`, el('span', 'term-search-query', search.query), "': ", searchMatch);
    searchMatch.textContent = search.match;
  }

  function startSearch() {
    if (search) {
      const i = findBack(search.query, search.idx - 1);
      if (i >= 0) {
        search.idx = i;
        search.match = history[i];
      }
      renderSearch();
      return;
    }
    hideCompletions();
    search = { query: '', idx: history.length, match: '', saved: input.value };
    form.classList.add('is-searching');
    searchLabel.hidden = false;
    setValue('');
    renderSearch();
  }

  function endSearch(keep: 'match' | 'saved' | 'none') {
    if (!search) return;
    const s = search;
    search = null;
    form.classList.remove('is-searching');
    searchLabel.hidden = true;
    setValue(keep === 'match' ? s.match || s.query : keep === 'saved' ? s.saved : '');
  }

  function onSearchInput() {
    if (!search) return;
    search.query = input.value;
    const i = findBack(search.query, history.length - 1);
    search.idx = i;
    if (i >= 0) search.match = history[i];
    renderSearch();
    updateView();
  }

  // ---- keys -----------------------------------------------------------

  function submit() {
    let v = input.value;
    if (search) {
      v = search.match || search.query;
      endSearch('none');
    }
    histPos = -1;
    hideCompletions();
    setValue('');
    void exec(v);
  }

  function interrupt() {
    const v = search ? search.query : input.value;
    if (search) endSearch('none');
    echo(v + '^C');
    histPos = -1;
    status = 130;
    hideCompletions();
    setValue('');
    refreshPrompt();
    scroll();
  }

  function historyMove(dir: -1 | 1) {
    if (dir < 0) {
      if (!history.length) return;
      if (histPos === -1) {
        draft = input.value;
        histPos = history.length - 1;
      } else if (histPos > 0) histPos--;
      setValue(history[histPos]);
    } else if (histPos !== -1) {
      histPos++;
      if (histPos >= history.length) {
        histPos = -1;
        setValue(draft);
      } else setValue(history[histPos]);
    }
  }

  /** Emacs-style line editing keys of zsh/bash. Returns true when handled. */
  function ctrlKey(letter: string): boolean {
    const v = input.value;
    const pos = input.selectionStart ?? v.length;
    switch (letter.toLowerCase()) {
      case 'c': interrupt(); return true;
      case 'l': ctx.clear(); scroll(); return true;
      case 'r': startSearch(); return true;
      case 'g': if (search) endSearch('saved'); hideCompletions(); return true;
      case 'a': setValue(v, 0); return true;
      case 'e':
        if (search) endSearch('match');
        else if (ghost.textContent && pos === v.length) setValue(v + ghost.textContent);
        else setValue(v, v.length);
        return true;
      case 'u': setValue(v.slice(pos), 0); return true;
      case 'k': setValue(v.slice(0, pos)); return true;
      case 'w': {
        const head = v.slice(0, pos).replace(/\S*\s*$/, '');
        setValue(head + v.slice(pos), head.length);
        return true;
      }
      case 'd':
        if (!v) return true;
        setValue(v.slice(0, pos) + v.slice(pos + 1), pos);
        return true;
      default: return false;
    }
  }

  let ctrlLatched = false;
  function setCtrlLatch(on: boolean) {
    ctrlLatched = on;
    keys.querySelector('[data-key="ctrl"]')?.setAttribute('aria-pressed', String(on));
  }

  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    const k = e.key;
    if (ctrlLatched && k.length === 1) {
      e.preventDefault();
      setCtrlLatch(false);
      ctrlKey(k);
      return;
    }
    // Accept one word of the autosuggestion: Ctrl+Right or Alt+F (forward-word).
    if ((e.ctrlKey && k === 'ArrowRight') || (e.altKey && !e.ctrlKey && (e.code === 'KeyF' || k === 'f' || k === 'ƒ'))) {
      const g = ghost.textContent ?? '';
      if (g && input.selectionStart === input.value.length) {
        e.preventDefault();
        setValue(input.value + (g.match(/^\s*\S+/)?.[0] ?? g));
        return;
      }
      if (e.altKey) return;
    }
    // Ctrl/Cmd + and - change the terminal's font size, 0 resets it (config font-size).
    if ((e.ctrlKey || e.metaKey) && !e.altKey && ['=', '+', '-', '0'].includes(k)) {
      e.preventDefault();
      nudgeFont(k === '0' ? 0 : k === '-' ? -1 : 1);
      scroll();
      return;
    }
    if (e.ctrlKey && !e.altKey && !e.metaKey && k.length === 1) {
      // Ctrl+C with a selection copies, as in terminal apps.
      if (k.toLowerCase() === 'c' && input.selectionStart !== input.selectionEnd) return;
      if (ctrlKey(k)) e.preventDefault();
      return;
    }
    if (k === 'Enter' && menu && menu.sel >= 0) {
      // menu-select: Enter takes the highlighted candidate; a second Enter runs the line.
      e.preventDefault();
      hideCompletions();
      updateView();
    } else if (menu && (k === 'ArrowDown' || k === 'ArrowUp' || k === 'ArrowLeft' || k === 'ArrowRight')) {
      e.preventDefault();
      selectCandidate(menu.sel + (k === 'ArrowDown' || k === 'ArrowRight' ? 1 : menu.sel < 0 ? 0 : -1));
    } else if (k === 'Enter') {
      e.preventDefault();
      submit();
    } else if (k === 'Tab') {
      if (search) {
        e.preventDefault();
        endSearch('match');
      } else if (input.value.trim() || menu) {
        e.preventDefault();
        complete(e.shiftKey);
      }
    } else if (k === 'Escape') {
      if (search) endSearch('match');
      else if (menu) hideCompletions();
    } else if (search && (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown')) {
      e.preventDefault();
      endSearch('match');
    } else if (k === 'ArrowUp') {
      e.preventDefault();
      hideCompletions();
      historyMove(-1);
    } else if (k === 'ArrowDown') {
      e.preventDefault();
      hideCompletions();
      historyMove(1);
    } else if ((k === 'ArrowRight' || k === 'End') && ghost.textContent && input.selectionStart === input.value.length) {
      e.preventDefault();
      setValue(input.value + ghost.textContent);
    } else if (k === 'PageUp' || k === 'PageDown') {
      e.preventDefault();
      screen.scrollBy?.({ top: (k === 'PageUp' ? -0.9 : 0.9) * screen.clientHeight });
    }
  });

  input.addEventListener('input', () => {
    const v = input.value;
    // Ctrl latched on the extra-keys row, then a letter typed on the soft keyboard.
    if (ctrlLatched && v.length === lastValue.length + 1) {
      const pos = input.selectionStart ?? v.length;
      const ch = v.slice(pos - 1, pos);
      setValue(lastValue, pos - 1);
      setCtrlLatch(false);
      ctrlKey(ch);
      return;
    }
    hideCompletions();
    if (search) onSearchInput();
    else updateView();
  });
  const syncView = () => queueMicrotask(updateView);
  input.addEventListener('keyup', syncView);
  input.addEventListener('click', syncView);
  input.addEventListener('focus', () => term.classList.add('is-focused'));
  input.addEventListener('blur', () => term.classList.remove('is-focused'));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    submit();
  });

  // ---- extra keys row (touch) --------------------------------------------

  function renderKeys() {
    const list = pager.open ? PAGER_KEYS : KEYS;
    keys.replaceChildren(
      ...list.map((k) => {
        const b = el('button', 'term-key' + (k.aria ? '' : ' term-key-cmd'), k.label);
        b.type = 'button';
        b.dataset.key = k.key;
        // The accessible name starts with the visible label (WCAG 2.5.3).
        if (k.aria) b.setAttribute('aria-label', `${k.label}, ${k.aria[lang]}`);
        if (k.key === 'ctrl') b.setAttribute('aria-pressed', String(ctrlLatched));
        return b;
      }),
    );
  }

  function pressKey(key: string) {
    if (pager.open) {
      pager.key(key);
      return;
    }
    switch (key) {
      case 'esc':
        if (search) endSearch('match');
        else hideCompletions();
        setCtrlLatch(false);
        break;
      case 'tab': complete(); break;
      case 'ctrl': setCtrlLatch(!ctrlLatched); break;
      case 'up': historyMove(-1); break;
      case 'down': historyMove(1); break;
    }
  }

  // Keep the soft keyboard state: pressing an extra key must not move focus.
  keys.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('button')) e.preventDefault();
  });
  keys.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-key]');
    if (b) pressKey(b.dataset.key!);
  });

  completions.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-candidate]');
    if (!b || !menu) return;
    selectCandidate(Number(b.dataset.candidate));
    hideCompletions();
    input.focus({ preventScroll: true });
  });

  // ---- clicks in the window --------------------------------------------

  function onClick(e: MouseEvent) {
    const target = e.target as HTMLElement;
    if (target.closest('.term-keys, .term-completions')) return;
    const cmdEl = target.closest<HTMLElement>('[data-cmd]');
    if (cmdEl && !(e.ctrlKey || e.metaKey || e.shiftKey)) {
      e.preventDefault();
      if (pager.open) pager.quit();
      void typeAndRun(cmdEl.dataset.cmd!);
      if (!coarse()) focusInput();
      return;
    }
    if (target.closest('a, input, button')) return;
    // Tapping into the terminal opens the keyboard, as in terminal apps.
    if (!window.getSelection?.()?.toString()) focusInput();
  }
  term.addEventListener('click', onClick);

  // On phones the window follows the visual viewport, so the extra keys sit above the keyboard.
  const vv = typeof window !== 'undefined' ? window.visualViewport : null;
  function fitViewport() {
    if (!vv) return;
    term.style.setProperty('--vvh', `${vv.height}px`);
    term.style.setProperty('--vvt', `${vv.offsetTop}px`);
    scroll();
  }
  vv?.addEventListener('resize', fitViewport);
  vv?.addEventListener('scroll', fitViewport);

  // ---- boot -------------------------------------------------------------

  if (!adopted) {
    sessionLines(index, lang).forEach((l, i) => {
      const d = renderLine(l);
      if (!reduced) {
        d.classList.add('term-anim');
        d.style.setProperty('--i', String(i));
      }
      output.append(d);
    });
  } else if (reduced) {
    for (const a of Array.from(output.querySelectorAll('.term-anim'))) a.classList.remove('term-anim');
  }
  term.dataset.motion = reduced ? 'reduced' : 'full';
  renderKeys();
  renderSuggestions();
  refreshPrompt();
  updateView();
  scroll();
  if (!coarse()) input.focus({ preventScroll: true });

  return {
    register(cmd) {
      const i = commands.findIndex((c) => c.name === cmd.name);
      if (i >= 0) commands[i] = cmd;
      else commands.push(cmd);
    },
    exec,
    type: typeAndRun,
    destroy() {
      term.removeEventListener('click', onClick);
      term.removeEventListener('keydown', onStreamKey, true);
      doc.removeEventListener('click', onStreamClick, true);
      vv?.removeEventListener('resize', fitViewport);
      vv?.removeEventListener('scroll', fitViewport);
      for (const n of created) n.parentNode?.removeChild(n);
      for (const r of removed.reverse()) r.parent.insertBefore(r.node, r.next && r.next.parentNode === r.parent ? r.next : null);
      if (!adopted) {
        term.remove();
        root.append(...original);
      }
      root.classList.remove('term-mounted');
    },
  };
}

export type { Part };
