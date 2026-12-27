import { createTerminal } from '../../src/terminal/engine';
import { registerCoreCommands } from '../../src/terminal/commands';
import { fixtures } from './fixtures';
import type { Lang } from '../../src/terminal/types';

export { fixtures };


export function setup(lang: Lang = 'en') {
  document.body.innerHTML = '';
  const root = document.createElement('div');
  root.id = 'terminal-root';
  document.body.append(root);
  const navigations: string[] = [];
  const term = createTerminal(root, {
    index: fixtures[lang],
    lang,
    navigate: (href) => navigations.push(href),
    reducedMotion: true,
  });
  registerCoreCommands(term);
  const output = () => root.querySelector('.term-output') as HTMLElement;
  const input = () => root.querySelector('input.term-input') as HTMLInputElement;
  /** Runs a line and returns only the text it added to the output. */
  async function run(line: string): Promise<string> {
    const before = output().childElementCount;
    await term.exec(line);
    return Array.from(output().children)
      .slice(before)
      .flatMap((el) => (el.matches('.term-out') ? [el] : Array.from(el.querySelectorAll('.term-out'))))
      .map((el) => el.textContent ?? '')
      .join('\n');
  }
  /** Runs a line and returns the elements it added. */
  async function runEls(line: string): Promise<Element[]> {
    const before = output().childElementCount;
    await term.exec(line);
    return Array.from(output().children).slice(before);
  }
  function key(k: string, init: KeyboardEventInit = {}) {
    input().dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init }));
  }
  function type(text: string) {
    input().value = text;
    input().dispatchEvent(new Event('input', { bubbles: true }));
  }
  const chips = () => Array.from(root.querySelectorAll('.term-chips button')).map((b) => b.textContent?.trim());
  const links = (els: Element[]) =>
    els.flatMap((el) => Array.from(el.querySelectorAll('a'))).map((a) => a.getAttribute('href'));
  return { root, term, navigations, output, input, run, runEls, key, type, chips, links };
}
