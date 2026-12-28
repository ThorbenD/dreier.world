/*
 * Terminal preferences: font size, line height, cursor, blink, streaming speed
 * and autosuggestions. Stored as JSON under 'dw-term' (next to the theme keys of
 * src/lib/theme.ts) and applied to <html> as CSS variables and data attributes.
 * Only values that differ from the default are stored. EARLY_SETTINGS_SCRIPT
 * applies them before the first paint (Home.astro).
 */
export const SETTINGS_KEY = 'dw-term';
export const FONT_MIN = 12;
export const FONT_MAX = 22;
/** The default size in px on every viewport (--term-size in tokens.css); Ctrl+0 returns to it. */
export const FONT_DEFAULT = 14;

export const LINE_HEIGHTS = { compact: 1.35, normal: 1.55, relaxed: 1.8 } as const;
export const CHOICES = {
  'line-height': ['compact', 'normal', 'relaxed'],
  cursor: ['block', 'bar', 'underline'],
  blink: ['on', 'off'],
  stream: ['off', 'fast', 'normal'],
  suggestions: ['on', 'off'],
} as const;

export interface Settings {
  fontSize?: number;
  lineHeight: keyof typeof LINE_HEIGHTS;
  cursor: (typeof CHOICES.cursor)[number];
  blink: 'on' | 'off';
  stream: (typeof CHOICES.stream)[number];
  suggestions: 'on' | 'off';
}

export const DEFAULTS: Settings = { lineHeight: 'normal', cursor: 'block', blink: 'on', stream: 'normal', suggestions: 'on' };

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function readSettings(): Settings {
  let raw: Partial<Settings> = {};
  try {
    raw = JSON.parse(storage()?.getItem(SETTINGS_KEY) ?? '{}') ?? {};
  } catch {
    /* corrupt: defaults */
  }
  const pick = <K extends keyof typeof CHOICES>(k: K, v: unknown, d: string) => ((CHOICES[k] as readonly string[]).includes(v as string) ? v : d);
  const size = Number(raw.fontSize);
  return {
    fontSize: Number.isInteger(size) && size >= FONT_MIN && size <= FONT_MAX ? size : undefined,
    lineHeight: pick('line-height', raw.lineHeight, DEFAULTS.lineHeight) as Settings['lineHeight'],
    cursor: pick('cursor', raw.cursor, DEFAULTS.cursor) as Settings['cursor'],
    blink: pick('blink', raw.blink, DEFAULTS.blink) as Settings['blink'],
    stream: pick('stream', raw.stream, DEFAULTS.stream) as Settings['stream'],
    suggestions: pick('suggestions', raw.suggestions, DEFAULTS.suggestions) as Settings['suggestions'],
  };
}

export function applySettings(s: Settings, root: HTMLElement = document.documentElement): void {
  if (s.fontSize) root.style.setProperty('--term-size', `${s.fontSize}px`);
  else root.style.removeProperty('--term-size');
  if (s.lineHeight !== 'normal') root.style.setProperty('--term-lh', String(LINE_HEIGHTS[s.lineHeight]));
  else root.style.removeProperty('--term-lh');
  root.dataset.cursor = s.cursor;
  root.dataset.blink = s.blink;
}

export function writeSettings(change: Partial<Settings> | null): Settings {
  const next: Settings = change === null ? { ...DEFAULTS } : { ...readSettings(), ...change };
  const diff: Partial<Settings> = {};
  for (const k of Object.keys(next) as (keyof Settings)[]) if (next[k] !== undefined && next[k] !== DEFAULTS[k]) (diff as Record<string, unknown>)[k] = next[k];
  try {
    if (Object.keys(diff).length) storage()?.setItem(SETTINGS_KEY, JSON.stringify(diff));
    else storage()?.removeItem(SETTINGS_KEY);
  } catch {
    /* storage unavailable: applies for this page only */
  }
  if (typeof document !== 'undefined') applySettings(next);
  return next;
}

/** Changes the font size by `delta` px (0 resets); returns the new size or null when out of range. */
export function nudgeFont(delta: number): number | null {
  if (delta === 0) {
    writeSettings({ fontSize: undefined });
    return FONT_DEFAULT;
  }
  const cur = readSettings().fontSize ?? FONT_DEFAULT;
  const next = cur + delta;
  if (next < FONT_MIN || next > FONT_MAX) return null;
  writeSettings({ fontSize: next });
  return next;
}

export const EARLY_SETTINGS_SCRIPT =
  "try{var s=JSON.parse(localStorage.getItem('dw-term')||'{}'),d=document.documentElement;" +
  "if(s.fontSize>=12&&s.fontSize<=22)d.style.setProperty('--term-size',s.fontSize+'px');" +
  "var l={compact:1.35,relaxed:1.8}[s.lineHeight];if(l)d.style.setProperty('--term-lh',l);" +
  "if(s.cursor)d.dataset.cursor=s.cursor;if(s.blink)d.dataset.blink=s.blink}catch(e){}";
