/* DOM rendering of output lines, shared by the engine and the pager. */
import { lineClass, type Line, type Part } from './session';

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

const URL_RE = /\bhttps?:\/\/[^\s<>"'`]+[^\s<>"'`.,;:!?)\]]/g;

/** Appends text to `parent`, turning http(s) URLs into links (like OSC 8 hyperlinks). */
export function appendLinkified(parent: HTMLElement, text: string): void {
  let last = 0;
  for (const m of text.matchAll(URL_RE)) {
    if (m.index! > last) parent.append(text.slice(last, m.index));
    const a = el('a', 'term-link', m[0]);
    a.href = m[0];
    a.rel = 'noopener';
    parent.append(a);
    last = m.index! + m[0].length;
  }
  if (last < text.length) parent.append(text.slice(last));
}

export function renderPart(p: Part): Node {
  if (typeof p === 'string') {
    const span = el('span');
    appendLinkified(span, p);
    return span.childNodes.length === 1 ? span.firstChild! : span;
  }
  let node: HTMLElement;
  if (p.href) {
    const a = el('a', 'term-link', p.text);
    a.href = p.href;
    if (/^https?:/.test(p.href)) a.rel = 'noopener';
    node = a;
  } else if (p.cmd) {
    const b = el('button', 'term-cmd', p.text);
    b.type = 'button';
    node = b;
  } else node = el('span', undefined, p.text);
  if (p.cmd) node.dataset.cmd = p.cmd;
  if (p.cls) node.classList.add(...p.cls.split(' '));
  if (p.lang) node.lang = p.lang;
  return node;
}

export function renderLine(line: Line): HTMLElement {
  const d = el(line.tag ?? 'div', lineClass(line));
  if (line.columns) {
    const width = Math.max(1, ...line.columns.map((c) => (typeof c === 'string' ? c : c.text).length)) + 2;
    d.style.setProperty('--col', `${width}ch`);
    for (const c of line.columns) d.append(renderPart(c));
  } else if (line.intents) {
    for (const i of line.intents) {
      const a = el('a', 'term-intent');
      a.href = i.href;
      a.dataset.cmd = i.cmd;
      const cmd = el('span', 'term-intent-cmd');
      cmd.append(el('span', 'term-intent-runs', i.runs), ` ${i.cmd}`);
      a.append(el('span', 'term-intent-label', i.label), cmd);
      d.append(a);
    }
  } else for (const p of line.parts) d.append(renderPart(p));
  return d;
}

/** Wraps every match of `re` inside text nodes of `root` in <mark>. Returns the number of matches. */
export function highlight(root: Node, re: RegExp): number {
  let count = 0;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  for (const t of texts) {
    const s = t.data;
    re.lastIndex = 0;
    if (!re.test(s)) continue;
    re.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let last = 0;
    for (const m of s.matchAll(re)) {
      if (!m[0]) break;
      frag.append(s.slice(last, m.index), el('mark', 'term-match', m[0]));
      last = m.index! + m[0].length;
      count++;
    }
    frag.append(s.slice(last));
    t.replaceWith(frag);
  }
  return count;
}

/** Removes <mark class="term-match"> again. */
export function unhighlight(root: HTMLElement): void {
  for (const m of Array.from(root.querySelectorAll('mark.term-match'))) m.replaceWith(m.textContent ?? '');
  root.normalize();
}

export function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Word-wraps text to `cols` columns, keeping existing line breaks and indentation. */
export function wrap(text: string, cols: number): string[] {
  const out: string[] = [];
  for (const raw of text.split('\n')) {
    if (raw.length <= cols) {
      out.push(raw);
      continue;
    }
    const indent = raw.match(/^\s*/)![0];
    let cur = '';
    for (const word of raw.trim().split(/\s+/)) {
      const next = cur ? `${cur} ${word}` : indent + word;
      if (next.length > cols && cur) {
        out.push(cur);
        cur = indent + word;
      } else cur = next;
      while (cur.length > cols) {
        out.push(cur.slice(0, cols));
        cur = cur.slice(cols);
      }
    }
    out.push(cur);
  }
  return out;
}
