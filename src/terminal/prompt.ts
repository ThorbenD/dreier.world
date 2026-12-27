/*
 * p10k "lean" prompt for look B: a framed two-line prompt,
 *   ╭─  ~/blog on  main ·········  ✓ 12:04 ─╮
 *   ╰─❯ _
 * Icons are Nerd Font glyphs (Powerline + Octicons, see public/fonts/LICENSES.md).
 * Line 2 (╰─❯) and the dotted filler are drawn in terminal.css.
 */
export interface PromptState {
  cwd: string;
  ok: boolean;
  now: Date;
}

const ICON = { home: '', dir: '', branch: '', ok: '', err: '' };

function seg(cls: string, text: string): HTMLSpanElement {
  const s = document.createElement('span');
  s.className = `term-seg term-seg-${cls}`;
  s.textContent = text;
  return s;
}

export function renderPrompt(left: HTMLElement, right: HTMLElement, st: PromptState): void {
  const icon = st.cwd === '~' ? ICON.home : ICON.dir;
  left.replaceChildren(seg('frame', '╭─'), seg('dir', `${icon} ${st.cwd}`), seg('on', 'on'), seg('git', `${ICON.branch} main`));
  const hh = String(st.now.getHours()).padStart(2, '0');
  const mm = String(st.now.getMinutes()).padStart(2, '0');
  right.replaceChildren(seg(st.ok ? 'ok' : 'err', st.ok ? ICON.ok : ICON.err), seg('time', `${hh}:${mm}`), seg('frame', '─╮'));
}

export function echoText(cwd: string, line: string): string {
  return `${cwd} ❯ ${line}`;
}
