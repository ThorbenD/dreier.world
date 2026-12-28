/*
 * `less`: an alternate screen over the terminal. Keys as in less(1):
 * Space/f/PgDn page down, b/PgUp page up, j/↓/Enter one line, k/↑ back,
 * g/G start/end, /pattern search, n/N next/previous match, q quit.
 */
import { el, escapeRe, highlight, unhighlight } from './render';

export interface PagerStrings {
  label: string;
  end: string;
  notFound: string;
  help: string;
}

export interface PagerHost {
  /** Called after the pager closed, to restore the prompt. */
  closed(): void;
  strings: PagerStrings;
}

const LINE_FALLBACK = 20;

export class Pager {
  readonly el = el('section', 'term-pager');
  private body = el('div', 'term-pager-body');
  private status = el('div', 'term-pager-status');
  private lines: HTMLElement[] = [];
  private name = '';
  private top = 0;
  private pattern: RegExp | null = null;
  private onQuit: (() => void) | undefined;
  private search: HTMLInputElement | null = null;
  /** Lines actually on screen after the last render. */
  private shown = LINE_FALLBACK;

  constructor(private host: PagerHost) {
    this.el.hidden = true;
    this.el.tabIndex = -1;
    this.el.setAttribute('aria-label', host.strings.label);
    this.status.setAttribute('aria-live', 'polite');
    this.el.append(this.body, this.status);
    this.el.addEventListener('keydown', (e) => this.onKey(e));
    this.body.addEventListener('click', (e) => {
      if ((e.target as Element).closest('a, button')) return;
      const r = this.body.getBoundingClientRect();
      if (!r.height) return;
      this.move(e.clientY < r.top + r.height / 2 ? -this.shown : this.shown);
    });
  }

  get open(): boolean {
    return !this.el.hidden;
  }

  /** Text columns that fit, for wrapping files before paging. */
  cols(): number {
    const host = this.el.parentElement;
    if (!host) return 80;
    const probe = el('span', 'term-out', '0000000000');
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;min-height:0';
    host.append(probe);
    const cw = probe.getBoundingClientRect().width / 10;
    probe.remove();
    const cs = getComputedStyle(this.body);
    const w = host.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    // Lines stay readable on wide screens: at most 100 columns, like a man page.
    return w > 0 && cw > 0 ? Math.max(20, Math.min(100, Math.floor(w / cw) - 1)) : 80;
  }

  show(lines: HTMLElement[], name: string, onQuit?: () => void): void {
    this.lines = lines;
    this.name = name;
    this.top = 0;
    this.shown = this.rows();
    this.pattern = null;
    this.onQuit = onQuit;
    this.el.hidden = false;
    this.render();
    this.el.focus({ preventScroll: true });
  }

  quit(): void {
    if (!this.open) return;
    this.closeSearch();
    this.el.hidden = true;
    this.body.replaceChildren();
    this.lines = [];
    this.host.closed();
    const cb = this.onQuit;
    this.onQuit = undefined;
    cb?.();
  }

  private rows(): number {
    const h = this.body.clientHeight - (parseFloat(getComputedStyle(this.body).paddingTop) || 0);
    const first = this.body.firstElementChild as HTMLElement | null;
    const lh = first?.getBoundingClientRect().height || 0;
    return h && lh ? Math.max(1, Math.floor(h / lh)) : LINE_FALLBACK;
  }

  private maxTop(): number {
    return Math.max(0, this.lines.length - this.shown);
  }

  move(delta: number): void {
    this.top = Math.min(this.maxTop(), Math.max(0, this.top + delta));
    this.render();
  }

  private render(note?: string): void {
    const rows = this.rows();
    this.body.replaceChildren(...this.lines.slice(this.top, this.top + rows));
    // The first render measures with fallback rows; re-slice once line heights are known.
    let real = this.rows();
    if (real !== rows) this.body.replaceChildren(...this.lines.slice(this.top, this.top + real));
    // Never show a cut-off last line (a line may still wrap on a narrow screen).
    const bottom = this.body.getBoundingClientRect().bottom;
    while (real > 1 && bottom && (this.body.lastElementChild?.getBoundingClientRect().bottom ?? 0) > bottom + 0.5) {
      this.body.lastElementChild!.remove();
      real--;
    }
    this.shown = real;
    this.el.dataset.top = String(this.top);
    if (this.search) return;
    const atEnd = this.top >= this.maxTop();
    const end = Math.min(this.lines.length, this.top + real);
    const pct = this.lines.length ? Math.round((end / this.lines.length) * 100) : 100;
    const text = note ?? (atEnd ? `${this.name} ${this.host.strings.end}` : `${this.name} ${this.top + 1}-${end}/${this.lines.length} ${pct}%`);
    this.status.replaceChildren(el('span', 'term-pager-mode', text), el('span', 'term-pager-help', this.host.strings.help));
  }

  private find(from: number, dir: 1 | -1): number {
    if (!this.pattern) return -1;
    for (let i = from; i >= 0 && i < this.lines.length; i += dir) {
      this.pattern.lastIndex = 0;
      if (this.pattern.test(this.lines[i].textContent ?? '')) return i;
    }
    return -1;
  }

  private jump(from: number, dir: 1 | -1): void {
    const i = this.find(from, dir);
    if (i < 0) {
      this.render(this.host.strings.notFound);
      return;
    }
    this.top = i; // the match becomes the top line, as in less
    this.render();
  }

  private startSearch(): void {
    const input = el('input', 'term-pager-search');
    input.type = 'text';
    input.setAttribute('aria-label', '/');
    for (const [k, v] of Object.entries({ autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'search' })) input.setAttribute(k, v);
    this.search = input;
    this.status.replaceChildren(el('span', 'term-pager-mode', '/'), input);
    input.focus();
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        e.preventDefault();
        const q = input.value;
        this.closeSearch();
        if (q) this.setPattern(q);
        this.jump(this.top, 1);
        this.el.focus({ preventScroll: true });
      } else if (e.key === 'Escape') {
        e.preventDefault();
        this.closeSearch();
        this.render();
        this.el.focus({ preventScroll: true });
      }
    });
  }

  private closeSearch(): void {
    this.search?.remove();
    this.search = null;
  }

  private setPattern(q: string): void {
    for (const l of this.lines) unhighlight(l);
    this.pattern = new RegExp(escapeRe(q), 'gi');
    for (const l of this.lines) highlight(l, this.pattern);
  }

  /** Handles a key; returns true when it was a pager key. Also used by the extra-keys row. */
  key(k: string): boolean {
    const rows = this.shown;
    switch (k) {
      case 'q': case 'Q': case 'Escape': this.quit(); break;
      case ' ': case 'f': case 'PageDown': case 'z': this.move(rows); break;
      case 'b': case 'PageUp': case 'w': this.move(-rows); break;
      case 'd': this.move(Math.ceil(rows / 2)); break;
      case 'u': this.move(-Math.ceil(rows / 2)); break;
      case 'j': case 'e': case 'ArrowDown': case 'Enter': this.move(1); break;
      case 'k': case 'y': case 'ArrowUp': this.move(-1); break;
      case 'g': case '<': case 'Home': this.top = 0; this.render(); break;
      case 'G': case '>': case 'End': this.top = this.maxTop(); this.render(); break;
      case '/': this.startSearch(); break;
      case 'n': this.jump(this.top + 1, 1); break;
      case 'N': this.jump(this.top - 1, -1); break;
      default: return false;
    }
    return true;
  }

  private onKey(e: KeyboardEvent): void {
    const t = e.target as Element;
    if (t === this.search || !this.el.contains(t) || e.ctrlKey || e.metaKey || e.altKey) return;
    // A focused link inside the pager keeps Enter and Space for itself.
    if (t !== this.el && (e.key === 'Enter' || e.key === ' ' || e.key === 'Tab')) return;
    if (this.key(e.key)) e.preventDefault();
  }
}
