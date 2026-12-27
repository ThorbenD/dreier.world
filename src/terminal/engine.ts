import type { Command, Terminal, TerminalContext, TerminalOptions } from './types';
import { buildFS } from './vfs';
import { tokenize } from './parse';
import { nearest } from './levenshtein';
import { strings, readHome } from './i18n';
import { echoText, renderPrompt } from './prompt';
import { HintSystem } from './hints';

const MAX_LINES_PER_EXEC = 20;
const MAX_ECHO = 300;
export const DEFAULT_CHIPS = ['cv', 'projects', 'blog', 'contact'];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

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

  // Keep the server-rendered content in the DOM (hidden) so destroy() can restore it.
  const ssr = el('div', 'term-ssr');
  ssr.hidden = true;
  ssr.append(...Array.from(root.childNodes));

  const shell = el('div', 'term');
  if (opts.theme) shell.dataset.theme = opts.theme;
  const bar = el('div', 'term-bar');
  const title = el('span', 'term-title');
  title.setAttribute('aria-hidden', 'true');
  const readLink = el('a', 'term-readmode', t.readingMode);
  readLink.href = readHome(lang);
  bar.append(title, readLink);

  const output = el('div', 'term-output');
  output.setAttribute('role', 'log');
  output.setAttribute('aria-live', 'polite');
  output.setAttribute('aria-label', t.outputLabel);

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
  const ghostWrap = el('span', 'term-ghost-wrap');
  ghostWrap.setAttribute('aria-hidden', 'true');
  const mirror = el('span', 'term-mirror');
  const ghost = el('span', 'term-ghost');
  ghostWrap.append(mirror, ghost);
  field.append(input, ghostWrap);
  const right = el('span', 'term-rprompt');
  right.setAttribute('aria-hidden', 'true');
  form.append(left, field, right);

  const chips = el('div', 'term-chips');
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', t.chipsLabel);

  shell.append(bar, output, form, chips);
  root.append(ssr, shell);
  root.classList.add('term-mounted');

  const commands: Command[] = [];
  const history: string[] = [];
  let histPos = -1;
  let draft = '';
  let lastOk = true;
  let pendingChips: string[] | null = null;
  let current: HTMLElement = output;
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
    print(text, o) {
      line(o?.style).textContent = text;
    },
    printLink(label, href) {
      const a = el('a', 'term-link', label);
      a.href = href;
      if (/^https?:/.test(href)) a.rel = 'noopener';
      line('linkline').append(a);
    },
    printCommand(label, cmdLine, o) {
      const b = el('button', 'term-cmd', label);
      b.type = 'button';
      b.dataset.cmd = cmdLine;
      line(o?.style).append(b);
    },
    printSuggestions(cmds) {
      pendingChips = cmds;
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

  function renderChips(list: string[]) {
    chips.replaceChildren(
      ...list.slice(0, 4).map((cmd) => {
        const b = el('button', 'term-chip', cmd);
        b.type = 'button';
        b.dataset.cmd = cmd;
        return b;
      }),
    );
  }

  function refreshPrompt() {
    renderPrompt(left, right, { cwd: fs.cwd, ok: lastOk, now: new Date() });
    title.textContent = `guest@dreier.world: ${fs.cwd}`;
  }

  function scroll() {
    form.scrollIntoView?.({ block: 'nearest' });
  }

  async function runOne(raw: string) {
    const echo = el('div', 'term-out term-echo', echoText(fs.cwd, clip(raw, MAX_ECHO)));
    output.append(echo);
    const trimmed = raw.trim();
    if (!trimmed) return;
    if (history[history.length - 1] !== trimmed) history.push(trimmed);
    const [name = '', ...args] = tokenize(trimmed);
    let cmd = find(name);
    if (!cmd && name.startsWith('/')) cmd = find(name.slice(1));
    const block = el('div', 'term-block');
    output.append(block);
    current = block;
    try {
      if (!cmd) {
        lastOk = false;
        ctx.print(t.notFound(clip(name, 60)), { style: 'error' });
        const near = nearest(name.toLowerCase(), commands.filter((c) => !c.hidden).flatMap((c) => [c.name, ...(c.aliases ?? [])]));
        if (near) {
          const target = find(near)!.name;
          ctx.print(`${t.didYouMean} ${target}?`);
          ctx.printCommand(target, target);
          pendingChips = [target, 'help', ...DEFAULT_CHIPS];
        } else {
          ctx.print(t.tryHelp);
          pendingChips = ['help', ...DEFAULT_CHIPS];
        }
        return;
      }
      lastOk = true;
      await cmd.run(args, ctx);
    } catch (err) {
      lastOk = false;
      ctx.print(t.crashed(cmd?.name ?? name), { style: 'error' });
      if (err instanceof Error && err.message) ctx.print(clip(err.message, 200), { style: 'dim' });
      ctx.printLink(t.readingMode, readHome(lang));
    } finally {
      // clear() may have detached the block; only print hints into a live output.
      current = output;
      const hint = hints.tick();
      if (hint && block.isConnected) {
        const h = el('div', 'term-out term-hint', hint);
        block.append(h);
      }
    }
  }

  async function exec(text: string) {
    pendingChips = null;
    const lines = text.split(/\r?\n|\r/);
    const runnable = lines.length > 1 ? lines.filter((l) => l.trim()) : lines;
    for (const l of runnable.slice(0, MAX_LINES_PER_EXEC)) await runOne(l);
    if (runnable.length > MAX_LINES_PER_EXEC) ctx.print(t.truncated(runnable.length - MAX_LINES_PER_EXEC), { style: 'dim' });
    renderChips(pendingChips ?? DEFAULT_CHIPS);
    refreshPrompt();
    scroll();
  }

  // ---- input handling -----------------------------------------------------

  function suggestion(value: string): string {
    if (!value || input.selectionStart !== value.length) return '';
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i].startsWith(value) && history[i] !== value) return history[i].slice(value.length);
    }
    return '';
  }

  function updateGhost() {
    mirror.textContent = input.value;
    ghost.textContent = suggestion(input.value);
  }

  function setValue(v: string) {
    input.value = v;
    input.setSelectionRange?.(v.length, v.length);
    updateGhost();
  }

  function complete(): void {
    const value = input.value;
    const spaced = value.lastIndexOf(' ');
    let candidates: string[];
    let partial: string;
    if (spaced < 0) {
      partial = value;
      candidates = visibleNames().filter((n) => n.startsWith(partial.toLowerCase()));
    } else {
      const words = tokenize(value.slice(0, spaced));
      partial = value.slice(spaced + 1);
      const cmd = find(words[0] ?? '');
      candidates = (cmd?.complete?.([...words.slice(1), partial], ctx) ?? []).filter((c) => c.startsWith(partial));
    }
    const head = value.slice(0, value.length - partial.length);
    if (candidates.length === 1) {
      const c = candidates[0];
      setValue(head + c + (c.endsWith('/') ? '' : ' '));
      return;
    }
    if (candidates.length > 1) {
      const prefix = commonPrefix(candidates);
      if (prefix.length > partial.length) {
        setValue(head + prefix);
        return;
      }
      output.append(el('div', 'term-out term-echo', echoText(fs.cwd, clip(value, MAX_ECHO))));
      const list = el('div', 'term-out term-completions', candidates.map((c) => c.slice(c.lastIndexOf('/', c.length - 2) + 1)).join('  '));
      list.setAttribute('aria-label', `${t.completions} ${candidates.join(', ')}`);
      output.append(list);
      scroll();
    }
  }

  function submit() {
    const v = input.value;
    histPos = -1;
    setValue('');
    void exec(v);
  }

  input.addEventListener('keydown', (e) => {
    if (e.isComposing) return;
    const k = e.key;
    if (k === 'Enter') {
      e.preventDefault();
      submit();
    } else if (k === 'Tab' && !e.shiftKey && input.value.trim()) {
      e.preventDefault();
      complete();
    } else if (k === 'ArrowUp' && history.length) {
      e.preventDefault();
      if (histPos === -1) {
        draft = input.value;
        histPos = history.length - 1;
      } else if (histPos > 0) histPos--;
      setValue(history[histPos]);
    } else if (k === 'ArrowDown' && histPos !== -1) {
      e.preventDefault();
      histPos++;
      if (histPos >= history.length) {
        histPos = -1;
        setValue(draft);
      } else setValue(history[histPos]);
    } else if ((k === 'ArrowRight' || k === 'End') && ghost.textContent && input.selectionStart === input.value.length) {
      e.preventDefault();
      setValue(input.value + ghost.textContent);
    } else if (e.ctrlKey && k.toLowerCase() === 'l') {
      e.preventDefault();
      ctx.clear();
    } else if (e.ctrlKey && k.toLowerCase() === 'c' && input.selectionStart === input.selectionEnd) {
      e.preventDefault();
      output.append(el('div', 'term-out term-echo', echoText(fs.cwd, clip(input.value, MAX_ECHO) + '^C')));
      histPos = -1;
      setValue('');
      scroll();
    }
  });
  input.addEventListener('input', updateGhost);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    submit();
  });

  const coarse = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  function onClick(e: MouseEvent) {
    const target = e.target as HTMLElement;
    const btn = target.closest<HTMLButtonElement>('button[data-cmd]');
    if (btn) {
      void exec(btn.dataset.cmd!);
      if (!coarse()) input.focus({ preventScroll: true });
      return;
    }
    if (target.closest('a, input')) return;
    if (!coarse() && !window.getSelection?.()?.toString()) input.focus({ preventScroll: true });
  }
  shell.addEventListener('click', onClick);

  // ---- boot ---------------------------------------------------------------

  function boot() {
    const lines: [string, string?][] = [
      [`[ ok ] ${t.bootLoaded(index.posts.length, index.projects.length)}`, 'boot'],
      [t.greeting(index.site.name), 'heading'],
      [index.site.role, 'accent'],
      [index.site.bio],
      [t.intro, 'dim'],
    ];
    lines.forEach(([text, style], i) => {
      const d = el('div', 'term-out' + (style ? ` term-${style}` : ''), text);
      if (!reduced) {
        d.classList.add('term-anim');
        d.style.setProperty('--i', String(i));
      }
      output.append(d);
    });
    const p = el('div', 'term-out term-linkline' + (reduced ? '' : ' term-anim'), `${t.prefer} `);
    if (!reduced) p.style.setProperty('--i', String(lines.length));
    const a = el('a', 'term-link', t.readingMode);
    a.href = readHome(lang);
    p.append(a);
    output.append(p);
    shell.dataset.motion = reduced ? 'reduced' : 'full';
  }

  boot();
  renderChips(DEFAULT_CHIPS);
  refreshPrompt();
  if (!coarse()) input.focus({ preventScroll: true });

  return {
    register(cmd) {
      const i = commands.findIndex((c) => c.name === cmd.name);
      if (i >= 0) commands[i] = cmd;
      else commands.push(cmd);
    },
    exec,
    destroy() {
      shell.removeEventListener('click', onClick);
      shell.remove();
      ssr.remove();
      root.append(...Array.from(ssr.childNodes));
      root.classList.remove('term-mounted');
    },
  };
}
