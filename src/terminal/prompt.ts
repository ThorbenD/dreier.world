/*
 * p10k "lean" prompt for look B: a framed two-line prompt,
 *   ╭─  ~/blog on  main ·········  ✘ 1  12:04 ─╮
 *   ╰─❯ _
 * The status segment shows the exit code of the last command (p10k style:
 * ✓ for 0, ✘ <code> otherwise, ✘ INT for Ctrl+C).
 * Icons are Nerd Font glyphs (Powerline + Octicons, see public/fonts/LICENSES.md).
 * Line 2 (╰─❯) and the dotted filler are drawn in terminal.css.
 */
export { echoText } from './session';

export interface PromptState {
  cwd: string;
  status: number;
  now: Date;
}

export const ICON = { home: '\uf46d', dir: '\uf413', branch: '\ue0a0', ok: '\uf42e', err: '\uf467' };

function seg(cls: string, text: string): HTMLSpanElement {
  const s = document.createElement('span');
  s.className = `term-seg term-seg-${cls}`;
  s.textContent = text;
  return s;
}

export function statusText(code: number): string {
  if (code === 0) return ICON.ok;
  return `${ICON.err} ${code === 130 ? 'INT' : code}`;
}

export function renderPrompt(left: HTMLElement, right: HTMLElement, st: PromptState): void {
  const icon = st.cwd === '~' ? ICON.home : ICON.dir;
  left.replaceChildren(seg('frame', '╭─'), seg('dir', `${icon} ${st.cwd}`), seg('on', 'on'), seg('git', `${ICON.branch} main`));
  const hh = String(st.now.getHours()).padStart(2, '0');
  const mm = String(st.now.getMinutes()).padStart(2, '0');
  const status = seg(st.status === 0 ? 'ok' : 'err', statusText(st.status));
  status.classList.add('term-seg-status');
  right.replaceChildren(status, seg('time', `${hh}:${mm}`), seg('frame', '─╮'));
}
