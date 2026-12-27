/*
 * Entry for the home pages: finds #terminal-root[data-lang] and the inline
 * <script type="application/json" id="content-index">, then mounts the
 * terminal over the server-rendered content. Any failure leaves that content as is.
 */
import '../styles/terminal.css';
import { createTerminal } from './engine';
import { registerCoreCommands } from './commands';
import type { ContentIndex, Lang, Terminal, TerminalOptions } from './types';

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
  let theme: string | undefined;
  try {
    theme = localStorage.getItem('dw-theme') ?? undefined;
  } catch {
    theme = undefined;
  }
  const term = createTerminal(root, { index, lang, theme, ...extra });
  registerCoreCommands(term);
  return term;
}

if (typeof document !== 'undefined' && !import.meta.env?.VITEST) {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => mountTerminal(), { once: true });
  else mountTerminal();
}
