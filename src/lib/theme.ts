/*
 * Colour theme state shared by the terminal and the reading mode.
 * Palette: fjord (default) | salbei | tresor. Mode: light | dark, or unset to
 * follow prefers-color-scheme. Stored in localStorage and applied as
 * <html data-palette data-mode>; tokens.css reads those attributes.
 * The inline head script in BaseLayout applies the stored values before paint.
 */
export const PALETTES = ['fjord', 'salbei', 'tresor'] as const;
export const MODES = ['light', 'dark'] as const;
export type Palette = (typeof PALETTES)[number];
export type Mode = (typeof MODES)[number];

export const PALETTE_KEY = 'dw-palette';
export const MODE_KEY = 'dw-mode';
export const DEFAULT_PALETTE: Palette = 'fjord';

export const isPalette = (v: unknown): v is Palette => PALETTES.includes(v as Palette);
export const isMode = (v: unknown): v is Mode => MODES.includes(v as Mode);

function store(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export interface ThemeState {
  palette: Palette;
  /** null: follows the system setting. */
  mode: Mode | null;
}

export function readTheme(): ThemeState {
  const s = store();
  const ds = typeof document === 'undefined' ? undefined : document.documentElement.dataset;
  let p: string | null | undefined;
  let m: string | null | undefined;
  try {
    p = s?.getItem(PALETTE_KEY);
    m = s?.getItem(MODE_KEY);
  } catch {
    /* fall back to what is applied on <html> */
  }
  p ??= ds?.palette;
  m ??= ds?.mode;
  return { palette: isPalette(p) ? p : DEFAULT_PALETTE, mode: isMode(m) ? m : null };
}

/** The mode actually shown: the stored one, else the system preference. */
export function effectiveMode(state: ThemeState = readTheme()): Mode {
  if (state.mode) return state.mode;
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(state: ThemeState, root: HTMLElement = document.documentElement): void {
  root.dataset.palette = state.palette;
  if (state.mode) root.dataset.mode = state.mode;
  else delete root.dataset.mode;
}

/** Updates and persists one part of the theme; storage failures only skip persistence. */
export function setTheme(change: Partial<ThemeState>): ThemeState {
  const next = { ...readTheme(), ...change };
  const s = store();
  try {
    s?.setItem(PALETTE_KEY, next.palette);
    if (next.mode) s?.setItem(MODE_KEY, next.mode);
    else s?.removeItem(MODE_KEY);
  } catch {
    /* private mode: the theme still applies for this visit */
  }
  if (typeof document !== 'undefined') applyTheme(next);
  return next;
}

/** Minified copy of the early-apply logic, inlined in <head> (hashed into the CSP at deploy). */
export const EARLY_THEME_SCRIPT =
  "try{var d=document.documentElement,p=localStorage.getItem('dw-palette'),m=localStorage.getItem('dw-mode');" +
  "if(/^(fjord|salbei|tresor)$/.test(p))d.dataset.palette=p;if(/^(light|dark)$/.test(m))d.dataset.mode=m}catch(e){}";
