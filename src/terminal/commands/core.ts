import type { Command, TerminalContext } from '../types';
import type { VNode } from '../vfs';
import { MODES, PALETTES, effectiveMode, isMode, isPalette, readTheme, setTheme, type Mode, type Palette } from '../../lib/theme';

const pathComplete =
  (filter?: (n: VNode) => boolean) =>
  (args: string[], ctx: TerminalContext): string[] =>
    ctx.fs.complete(args[args.length - 1] ?? '', ctx.fs.cwd, filter);

const L = (ctx: TerminalContext, en: string, de: string) => (ctx.lang === 'de' ? de : en);

export const help: Command = {
  name: 'help',
  aliases: ['?', 'hilfe'],
  summary: { en: 'Show this help (help --all shows everything)', de: 'Zeigt diese Hilfe (help --all zeigt alles)' },
  run(args, ctx) {
    const all = args.includes('--all') || args.includes('-a');
    const list = ctx.commands().filter((c) => all || !c.hidden);
    const width = Math.max(...list.map((c) => c.name.length)) + 2;
    ctx.print(L(ctx, 'Available commands:', 'Verfügbare Befehle:'), { style: 'heading' });
    for (const c of list) {
      ctx.printCommand(`${c.name.padEnd(width)}${c.summary[ctx.lang]}${c.hidden ? ' *' : ''}`, c.name, { style: 'help' });
    }
    if (all) ctx.print(L(ctx, '* secret. You found them.', '* geheim. Du hast sie gefunden.'), { style: 'dim' });
    ctx.printSuggestions(['cv', 'projects', 'blog', 'contact']);
  },
};

export const ls: Command = {
  name: 'ls',
  aliases: ['dir', 'll'],
  summary: { en: 'List files', de: 'Listet Dateien auf' },
  complete: pathComplete((n) => n.type === 'dir'),
  run(args, ctx) {
    const target = args.find((a) => !a.startsWith('-')) ?? ctx.fs.cwd;
    const nodes = ctx.fs.list(target);
    if (!nodes) {
      ctx.print(`ls: ${L(ctx, 'cannot access', 'Zugriff nicht möglich auf')} '${target.slice(0, 80)}': ${L(ctx, 'No such file or directory', 'Datei oder Verzeichnis nicht gefunden')}`, { style: 'error' });
      return;
    }
    const node = ctx.fs.resolve(target)!;
    const base = node.type === 'dir' ? ctx.fs.normalize(target) : ctx.fs.normalize(target + '/..');
    for (const n of nodes) {
      const path = `${base}/${n.name}`;
      ctx.printCommand(n.type === 'dir' ? `${n.name}/` : n.name, n.type === 'dir' ? `ls ${path}` : `cat ${path}`, { style: n.type });
    }
  },
};

export const cd: Command = {
  name: 'cd',
  summary: { en: 'Change directory', de: 'Wechselt das Verzeichnis' },
  complete: pathComplete(() => false),
  run(args, ctx) {
    const target = args[0] ?? '~';
    const node = ctx.fs.resolve(target);
    if (!node) ctx.print(`cd: ${L(ctx, 'no such directory', 'Verzeichnis nicht gefunden')}: ${target.slice(0, 80)}`, { style: 'error' });
    else if (node.type !== 'dir') ctx.print(`cd: ${L(ctx, 'not a directory', 'kein Verzeichnis')}: ${target.slice(0, 80)}`, { style: 'error' });
    else ctx.fs.cwd = ctx.fs.normalize(target);
  },
};

export const pwd: Command = {
  name: 'pwd',
  summary: { en: 'Show the current directory', de: 'Zeigt das aktuelle Verzeichnis' },
  run(_args, ctx) {
    ctx.print(ctx.fs.cwd);
  },
};

export const cat: Command = {
  name: 'cat',
  aliases: ['less', 'more', 'open'],
  summary: { en: 'Show a file', de: 'Zeigt eine Datei an' },
  complete: pathComplete(),
  run(args, ctx) {
    if (!args.length) {
      ctx.print(L(ctx, 'usage: cat <file>  (try: cat ~/about.md)', 'Aufruf: cat <datei>  (z. B. cat ~/about.md)'), { style: 'dim' });
      ctx.printSuggestions(['cat ~/about.md', 'ls']);
      return;
    }
    for (const a of args) {
      const node = ctx.fs.resolve(a);
      if (!node) {
        ctx.print(`cat: ${a.slice(0, 80)}: ${L(ctx, 'No such file or directory', 'Datei oder Verzeichnis nicht gefunden')}`, { style: 'error' });
        ctx.printSuggestions(['ls', 'help']);
      } else if (node.type === 'dir') {
        ctx.print(`cat: ${a.slice(0, 80)}: ${L(ctx, 'Is a directory', 'Ist ein Verzeichnis')}`, { style: 'error' });
        ctx.printCommand(`ls ${ctx.fs.normalize(a)}`, `ls ${ctx.fs.normalize(a)}`);
      } else {
        if (node.name.endsWith('.pdf')) ctx.printLink(node.name, node.url!);
        else ctx.print(node.content ?? '', { style: 'file' });
        if (node.url && !node.name.endsWith('.pdf')) ctx.printLink(L(ctx, '→ open in reading mode', '→ im Lesemodus öffnen'), node.url);
      }
    }
  },
};

export const clear: Command = {
  name: 'clear',
  aliases: ['cls'],
  summary: { en: 'Clear the screen (Ctrl+L)', de: 'Leert den Bildschirm (Strg+L)' },
  run(_args, ctx) {
    ctx.clear();
  },
};

export const history: Command = {
  name: 'history',
  summary: { en: 'Show your command history', de: 'Zeigt deinen Befehlsverlauf' },
  run(_args, ctx) {
    ctx.history().forEach((h, i) => ctx.printCommand(`${String(i + 1).padStart(4)}  ${h.slice(0, 200)}`, h, { style: 'history' }));
  },
};

export const lang: Command = {
  name: 'lang',
  aliases: ['language', 'sprache'],
  summary: { en: 'Switch language: lang de | lang en', de: 'Sprache wechseln: lang de | lang en' },
  complete: () => ['de', 'en'],
  run(args, ctx) {
    const want = args[0]?.toLowerCase();
    if (want === 'de' || want === 'en') {
      ctx.navigate(want === 'de' ? '/de/' : '/');
      return;
    }
    ctx.print(L(ctx, `Current language: English. Usage: lang de | lang en`, `Aktuelle Sprache: Deutsch. Aufruf: lang de | lang en`));
    ctx.printSuggestions(['lang de', 'lang en']);
  },
};

const THEME_WORDS = [...PALETTES, ...MODES, 'auto'];
const PALETTE_NAMES: Record<Palette, string> = { fjord: 'Fjord', salbei: 'Salbei', tresor: 'Tresor' };
export const theme: Command = {
  name: 'theme',
  aliases: ['farbe'],
  summary: { en: 'Colours: theme fjord | salbei | tresor | light | dark', de: 'Farben: theme fjord | salbei | tresor | light | dark' },
  complete: (args) => THEME_WORDS.filter((w) => !args.slice(0, -1).includes(w)),
  run(args, ctx) {
    const words = args.map((a) => a.toLowerCase());
    const bad = words.find((w) => !THEME_WORDS.includes(w));
    if (bad || !words.length) {
      if (bad) ctx.print(L(ctx, `theme: unknown theme '${bad.slice(0, 40)}'`, `theme: unbekanntes Farbschema '${bad.slice(0, 40)}'`), { style: 'error' });
      const cur = readTheme();
      const mode = cur.mode ?? L(ctx, `auto (${effectiveMode(cur)})`, `automatisch (${effectiveMode(cur)})`);
      ctx.print(L(ctx, `Current: ${PALETTE_NAMES[cur.palette]}, ${mode}`, `Aktuell: ${PALETTE_NAMES[cur.palette]}, ${mode}`));
      ctx.print(L(ctx, 'Palettes: fjord, salbei, tresor. Modes: light, dark, auto (follows your system).', 'Paletten: fjord, salbei, tresor. Modus: light, dark, auto (folgt deinem System).'), { style: 'dim' });
      for (const p of PALETTES) ctx.printCommand(`theme ${p}`, `theme ${p}`);
      ctx.printSuggestions(['theme fjord', 'theme salbei', 'theme tresor', effectiveMode(cur) === 'dark' ? 'theme light' : 'theme dark']);
      return;
    }
    const change: { palette?: Palette; mode?: Mode | null } = {};
    for (const w of words) {
      if (isPalette(w)) change.palette = w;
      else if (isMode(w)) change.mode = w;
      else change.mode = null;
    }
    const next = setTheme(change);
    const mode = next.mode ?? L(ctx, `auto (${effectiveMode(next)})`, `automatisch (${effectiveMode(next)})`);
    ctx.print(L(ctx, `Theme: ${PALETTE_NAMES[next.palette]}, ${mode}. The reading mode uses it too.`, `Farbschema: ${PALETTE_NAMES[next.palette]}, ${mode}. Der Lesemodus übernimmt es.`));
    ctx.printSuggestions([effectiveMode(next) === 'dark' ? 'theme light' : 'theme dark', ...PALETTES.filter((p) => p !== next.palette).map((p) => `theme ${p}`)]);
  },
};
