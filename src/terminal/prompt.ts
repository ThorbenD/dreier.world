/*
 * p10k-style prompt with placeholder tokens. Glyphs are plain Unicode so the
 * prompt works without a Nerd Font; the look slot (terminal.css) may swap them.
 */
export interface PromptState {
  cwd: string;
  ok: boolean;
  now: Date;
}

function seg(cls: string, text: string): HTMLSpanElement {
  const s = document.createElement('span');
  s.className = `term-seg term-seg-${cls}`;
  s.textContent = text;
  return s;
}

export function renderPrompt(left: HTMLElement, right: HTMLElement, st: PromptState): void {
  left.replaceChildren(seg('os', '◆'), seg('dir', st.cwd), seg('git', '⎇ main'));
  const hh = String(st.now.getHours()).padStart(2, '0');
  const mm = String(st.now.getMinutes()).padStart(2, '0');
  right.replaceChildren(seg(st.ok ? 'ok' : 'err', st.ok ? '✔' : '✘'), seg('time', `${hh}:${mm}`));
}

export function echoText(cwd: string, line: string): string {
  return `${cwd} ❯ ${line}`;
}
