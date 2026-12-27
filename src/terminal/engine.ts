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

const MAX_LINES_PER_EXEC = 20;
const MAX_ECHO = 300;
/** Kept for compatibility; the shell no longer shows suggestion chips. */
export const DEFAULT_CHIPS: string[] = [];

/** Termux-style extra keys for touch screens. */
const KEYS: { key: string; label: string; aria?: Record<'en' | 'de', string> }[] = [
  { key: 'esc', label: 'Esc', aria: { en: 'Escape', de: 'Escape' } },
  { key: 'tab', label: 'Tab', aria: { en: 'Tab: complete', de: 'Tab: vervollständigen' } },
  { key: 'ctrl', label: 'Ctrl', aria: { en: 'Control', de: 'Steuerung' } },
  { key: 'up', label: '↑', aria: { en: 'Previous command', de: 'Vorheriger Befehl' } },
  { key: 'down', label: '↓', aria: { en: 'Next command', de: 'Nächster Befehl' } },
  { key: 'help', label: 'help' },
  { key: 'cv', label: 'cv' },
  { key: 'ls', label: 'ls' },
  { key: 'web', label: 'web' },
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

export function createTerminal(root: HTMLElement, opts: TerminalOptions): Terminal {
  const { index, lang } = opts;
  const t = strings[lang];
  const reduced =
    opts.reducedMotion ?? (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const navigate = opts.navigate ?? ((href: string) => location.assign(href));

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

  const keys = el('div', 'term-keys');
  keys.setAttribute('role', 'toolbar');
  keys.setAttribute('aria-label', t.keysLabel);

  screen.append(form, completions);
  term.append(pager.el, keys);
  created.push(form, completions, pager.el, keys);
  root.classList.add('term-mounted');

  const commands: Command[] = [];
  const history: string[] = [];
  let histPos = -1;
  let draft = '';
  let status = 0;
  let current: HTMLElement = output;
  let tty = true;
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
  async function runCommand(words: string[]): Promise<number> {
    const [name = '', ...args] = words;
    let cmd = find(name);
    if (!cmd && name.startsWith('/')) cmd = find(name.slice(1));
    if (!cmd) {
      ctx.print(t.notFound(clip(name, 60)), { style: 'error' });
      const near = nearest(name.toLowerCase(), commands.filter((c) => !c.hidden).flatMap((c) => [c.name, ...(c.aliases ?? [])]));
      if (near) {
        const target = find(near)!.name;
        ctx.printParts([`${t.didYouMean} `, { text: target, cmd: target }, '?'], { style: 'dim' });
      } else ctx.printParts([t.tryHelp[0], { text: 'help', cmd: 'help' }, t.tryHelp[1]], { style: 'dim' });
      return 127;
    }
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

  async function runOne(raw: string) {
    echo(raw);
    let trimmed = raw.trim();
    if (!trimmed) return;
    const block = el('div', 'term-block');
    output.append(block);
    current = block;
    try {
      const expanded = expandHistory(trimmed);
      if (expanded === null) {
        ctx.print(t.noEvent(clip(trimmed, 60)), { style: 'error' });
        status = 1;
        return;
      }
      if (expanded !== trimmed) {
        ctx.print(expanded, { style: 'dim' });
        trimmed = expanded;
      }
      if (history[history.length - 1] !== trimmed) history.push(trimmed);

      const stages = splitPipes(trimmed).map(tokenize);
      if (stages.length === 1) {
        status = await runCommand(stages[0]);
        return;
      }
      for (const s of stages.slice(1)) {
        const n = (s[0] ?? '').toLowerCase();
        if (!FILTERS.includes(n)) {
          ctx.print(t.notFound(clip(s[0] ?? '', 60)), { style: 'error' });
          status = 127;
          return;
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
          return;
        }
        const r = filter([name, ...s.slice(1)], lines, block);
        lines = r.lines;
        code = r.code;
      }
      block.append(...lines);
      status = code;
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
    for (const l of runnable.slice(0, MAX_LINES_PER_EXEC)) await runOne(l);
    if (runnable.length > MAX_LINES_PER_EXEC) ctx.print(t.truncated(runnable.length - MAX_LINES_PER_EXEC), { style: 'dim' });
    refreshPrompt();
    scroll();
  }

  // ---- the input line ---------------------------------------------------

  let lastValue = '';
  function suggestion(value: string): string {
    if (!value || input.selectionStart !== value.length) return '';
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i].startsWith(value) && history[i] !== value) return history[i].slice(value.length);
    }
    return '';
  }

  function updateView() {
    const v = input.value;
    const pos = input.selectionStart ?? v.length;
    before.textContent = v.slice(0, pos);
    cursor.textContent = v.slice(pos, pos + 1) || ' ';
    after.textContent = v.slice(pos + 1);
    ghost.textContent = search ? '' : suggestion(v);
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
  }

  function showCompletions(head: string, items: string[]) {
    menu = { head, items, sel: -1 };
    const width = Math.max(...items.map((c) => display(c).length)) + 2;
    completions.style.setProperty('--col', `${width}ch`);
    completions.replaceChildren(
      ...items.map((c, i) => {
        const b = el('button', 'term-candidate' + (c.endsWith('/') ? ' term-ls-dir' : ''), display(c));
        b.type = 'button';
        b.dataset.candidate = String(i);
        b.setAttribute('role', 'option');
        b.tabIndex = -1;
        return b;
      }),
    );
    completions.hidden = false;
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
  }

  function candidatesFor(value: string): { head: string; partial: string; items: string[] } {
    const spaced = value.lastIndexOf(' ');
    if (spaced < 0) {
      return { head: '', partial: value, items: visibleNames().filter((n) => n.startsWith(value.toLowerCase())).sort() };
    }
    const words = tokenize(value.slice(0, spaced));
    const partial = value.slice(spaced + 1);
    const cmd = find(words[0] ?? '');
    const items = (cmd?.complete?.([...words.slice(1), partial], ctx) ?? []).filter((c) => c.startsWith(partial));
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
    if (e.ctrlKey && !e.altKey && !e.metaKey && k.length === 1) {
      // Ctrl+C with a selection copies, as in terminal apps.
      if (k.toLowerCase() === 'c' && input.selectionStart !== input.selectionEnd) return;
      if (ctrlKey(k)) e.preventDefault();
      return;
    }
    if (k === 'Enter') {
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
      default:
        // Command keys type the command and run it, like Termux shortcuts.
        if (search) endSearch('none');
        setValue('');
        void exec(key);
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
      void exec(cmdEl.dataset.cmd!);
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
    destroy() {
      term.removeEventListener('click', onClick);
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
