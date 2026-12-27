import type { Lang } from './content-index';

const en = {
  inputLabel: 'Command input',
  outputLabel: 'Terminal output',
  chipsLabel: 'Suggested commands',
  readingMode: 'Reading mode',
  greeting: (name: string) => `Hi, I'm ${name}.`,
  bootLoaded: (posts: number, projects: number) => `content index loaded: ${posts} posts, ${projects} projects`,
  intro: 'Type help, or tap one of the suggestions below.',
  prefer: 'Prefer a classic website?',
  notFound: (cmd: string) => `zsh: command not found: ${cmd}`,
  didYouMean: 'Did you mean',
  tryHelp: 'Type help to see what I can do.',
  crashed: (cmd: string) => `Oops, something went wrong while running ${cmd}. Please try again, or use the reading mode.`,
  truncated: (n: number) => `… ${n} more lines skipped.`,
  completions: 'Possible completions:',
};

type Strings = typeof en;

const de: Strings = {
  inputLabel: 'Befehlseingabe',
  outputLabel: 'Terminal-Ausgabe',
  chipsLabel: 'Vorgeschlagene Befehle',
  readingMode: 'Lesemodus',
  greeting: (name) => `Hallo, ich bin ${name}.`,
  bootLoaded: (posts, projects) => `Inhaltsindex geladen: ${posts} Artikel, ${projects} Projekte`,
  intro: 'Tippe help oder tippe auf einen der Vorschläge unten.',
  prefer: 'Lieber eine klassische Website?',
  notFound: (cmd) => `zsh: Befehl nicht gefunden: ${cmd}`,
  didYouMean: 'Meintest du',
  tryHelp: 'Tippe help, um zu sehen, was ich kann.',
  crashed: (cmd) => `Hoppla, bei ${cmd} ist etwas schiefgelaufen. Versuch es noch einmal oder nutze den Lesemodus.`,
  truncated: (n) => `… ${n} weitere Zeilen übersprungen.`,
  completions: 'Mögliche Vervollständigungen:',
};

export const strings: Record<Lang, Strings> = { en, de };

export function readHome(lang: Lang): string {
  return lang === 'de' ? '/de/read/' : '/read/';
}
