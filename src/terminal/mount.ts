/*
 * Entry for the home pages: finds #terminal-root[data-lang] and the inline
 * <script type="application/json" id="content-index">, then mounts the
 * terminal over the server-rendered content. Any failure leaves that content as is.
 */
import '../styles/terminal.css';
import { createTerminal } from './engine';
import { registerCoreCommands } from './commands';
import type { ContentIndex, Lang, Terminal, TerminalOptions } from './types';
import { applyTheme, isMode, MODE_KEY, readTheme, setTheme } from '../lib/theme';
import { applySettings, readSettings } from './settings';

export function mountTerminal(doc: Document = document, extra: Partial<TerminalOptions> = {}): Terminal | null {
  const root = doc.getElementById('terminal-root');
  const data = doc.getElementById('content-index');
  if (!root || !data) return null;
  let index: ContentIndex;
  try {
    index = JSON.parse(data.textContent ?? '');
  } catch {
    return null;
  }
  const lang: Lang = root.dataset.lang === 'de' ? 'de' : index.lang;
  // Earlier builds stored only light/dark under 'dw-theme'; carry it over once.
  try {
    const legacy = localStorage.getItem('dw-theme');
    if (legacy) {
      localStorage.removeItem('dw-theme');
      if (isMode(legacy) && !localStorage.getItem(MODE_KEY)) setTheme({ mode: legacy });
    }
  } catch {
    /* storage unavailable: nothing to migrate */
  }
  applyTheme(readTheme());
  applySettings(readSettings());
  const term = createTerminal(root, { index, lang, ...extra });
  registerCoreCommands(term);
  // Command entries outside the window (the cheat sheet) type and run in it.
  for (const aside of Array.from(doc.querySelectorAll<HTMLElement>('.cheat'))) {
    aside.addEventListener('click', (e) => {
      const b = (e.target as Element).closest<HTMLElement>('[data-cmd]');
      if (!b || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      void term.type(b.dataset.cmd!);
    });
  }
  doc.documentElement.classList.add('has-terminal');
  return term;
}

if (typeof document !== 'undefined' && !import.meta.env?.VITEST) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mountTerminal(), { once: true });
  else mountTerminal();
}
