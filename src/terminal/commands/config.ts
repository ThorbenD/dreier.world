import type { Command } from '../types';
import { L, theme } from './core';
import { CHOICES, DEFAULTS, FONT_DEFAULT, FONT_MAX, FONT_MIN, readSettings, writeSettings, type Settings } from '../settings';
import { effectiveMode, readTheme } from '../../lib/theme';

const KEYS = ['font-size', 'line-height', 'cursor', 'blink', 'stream', 'suggestions', 'theme', 'list', 'reset'] as const;
const FIELD: Record<string, keyof Settings> = { 'line-height': 'lineHeight', cursor: 'cursor', blink: 'blink', stream: 'stream', suggestions: 'suggestions' };

/** `config`: terminal preferences, like a dotfile you edit from the prompt. */
export const config: Command = {
  name: 'config',
  aliases: ['settings', 'prefs', 'einstellungen'],
  usage: 'config list | reset | <setting> <value>',
  summary: { en: 'Terminal settings: font size, cursor, … (config list)', de: 'Terminal-Einstellungen: Schriftgröße, Cursor, … (config list)' },
  man: {
    en: `config font-size ${FONT_MIN}-${FONT_MAX} | +1 | -1, config line-height compact|normal|relaxed, config cursor block|bar|underline, config blink on|off, config stream off|fast|normal, config suggestions on|off, config theme <name>. Ctrl/Cmd + and - change the font size, Ctrl/Cmd 0 resets it. Settings stay in this browser.`,
    de: `config font-size ${FONT_MIN}-${FONT_MAX} | +1 | -1, config line-height compact|normal|relaxed, config cursor block|bar|underline, config blink on|off, config stream off|fast|normal, config suggestions on|off, config theme <name>. Strg/Cmd + und - ändern die Schriftgröße, Strg/Cmd 0 setzt sie zurück. Die Einstellungen bleiben in diesem Browser.`,
  },
  complete(args, ctx) {
    if (args.length <= 1) return [...KEYS];
    const key = args[0];
    if (key === 'theme') return theme.complete?.(args.slice(1), ctx) ?? [];
    if (key === 'font-size') return ['12', '14', '16', '18', '20', '22', '+1', '-1'];
    return key in CHOICES ? [...CHOICES[key as keyof typeof CHOICES]] : [];
  },
  run(args, ctx) {
    const [key, value, ...rest] = args.map((a) => a.toLowerCase());
    if (!key || key === 'list') {
      const s = readSettings();
      const th = readTheme();
      const rows: [string, string][] = [
        ['font-size', s.fontSize ? `${s.fontSize}` : L(ctx, `auto (~${FONT_DEFAULT})`, `automatisch (~${FONT_DEFAULT})`)],
        ['line-height', s.lineHeight],
        ['cursor', s.cursor],
        ['blink', s.blink],
        ['stream', s.stream],
        ['suggestions', s.suggestions],
        ['theme', `${th.palette} ${th.mode ?? `auto (${effectiveMode(th)})`}`],
      ];
      for (const [k, v] of rows) ctx.printParts([{ text: k, cmd: `config ${k}`, cls: 'term-help-name' }, `${' '.repeat(13 - k.length)}${v}`]);
      ctx.printParts([L(ctx, 'Change one: ', 'Ändern: '), { text: 'config cursor bar', cmd: 'config cursor bar' }, L(ctx, ', reset all: ', ', alles zurück: '), { text: 'config reset', cmd: 'config reset' }], { style: 'dim' });
      return;
    }
    if (key === 'reset') {
      writeSettings(null);
      ctx.print(L(ctx, 'Settings reset to the defaults.', 'Einstellungen auf Standard zurückgesetzt.'));
      return;
    }
    if (key === 'theme') return theme.run([value, ...rest].filter(Boolean), ctx);
    const usage = () => {
      ctx.printParts([L(ctx, 'usage: ', 'Aufruf: '), { text: 'config list', cmd: 'config list' }, ` | config ${key} ${key === 'font-size' ? `${FONT_MIN}-${FONT_MAX}` : (CHOICES[key as keyof typeof CHOICES] ?? []).join('|')}`], { style: 'dim' });
      return 1;
    };
    if (key === 'font-size') {
      const cur = readSettings().fontSize ?? FONT_DEFAULT;
      const n = value && /^[+-]\d+$/.test(value) ? cur + Number(value) : Number(value);
      if (!value || !Number.isInteger(n) || n < FONT_MIN || n > FONT_MAX) {
        ctx.print(L(ctx, `config: font-size must be ${FONT_MIN} to ${FONT_MAX}`, `config: font-size muss zwischen ${FONT_MIN} und ${FONT_MAX} liegen`), { style: 'error' });
        return usage();
      }
      writeSettings({ fontSize: n });
      ctx.print(`font-size ${n}`);
      return;
    }
    const field = FIELD[key];
    if (!field) {
      ctx.print(L(ctx, `config: unknown setting '${key.slice(0, 30)}'`, `config: unbekannte Einstellung '${key.slice(0, 30)}'`), { style: 'error' });
      ctx.printColumns(KEYS.map((k) => ({ text: k, cmd: `config ${k}` })));
      return 1;
    }
    const allowed = CHOICES[key as keyof typeof CHOICES] as readonly string[];
    if (!value) {
      ctx.print(`${key} ${readSettings()[field] ?? DEFAULTS[field]}`);
      ctx.printColumns(allowed.map((v) => ({ text: v, cmd: `config ${key} ${v}` })));
      return;
    }
    if (!allowed.includes(value)) {
      ctx.print(L(ctx, `config: ${key} cannot be '${value.slice(0, 30)}'`, `config: ${key} kann nicht '${value.slice(0, 30)}' sein`), { style: 'error' });
      return usage();
    }
    writeSettings({ [field]: value } as Partial<Settings>);
    ctx.print(`${key} ${value}`);
  },
};
