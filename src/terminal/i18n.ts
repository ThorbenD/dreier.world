import type { Lang } from './content-index';

const en = {
  inputLabel: 'Command input',
  outputLabel: 'Terminal output',
  keysLabel: 'Extra keys',
  suggestLabel: 'Suggested commands',
  working: 'working…',
  readingMode: 'Reading mode',
  notFound: (cmd: string) => `zsh: command not found: ${cmd}`,
  didYouMean: 'Did you mean',
  tryHelp: ['Type ', ' to see what I can do.'] as [string, string],
  noEvent: (ev: string) => `zsh: event not found: ${ev.replace(/^!/, '')}`,
  crashed: (cmd: string) => `Oops, something went wrong while running ${cmd}. Please try again, or use the reading mode.`,
  truncated: (n: number) => `… ${n} more lines skipped.`,
  completions: 'Possible completions',
  aliasFor: (line: string) => `alias for '${line}'`,
  completionCount: (n: number) => `${n} completions`,
  completionAt: (c: string, i: number, n: number) => `${c}, ${i} of ${n}`,
  failing: 'failing ',
  grepUsage: 'usage: grep [-iv] pattern',
  pager: { label: 'Pager (less)', end: '(END)', notFound: 'Pattern not found', help: 'q quit · space next page · b back · / search' },
};

type Strings = typeof en;

const de: Strings = {
  inputLabel: 'Befehlseingabe',
  outputLabel: 'Terminal-Ausgabe',
  keysLabel: 'Zusatztasten',
  suggestLabel: 'Vorgeschlagene Befehle',
  working: 'arbeite…',
  readingMode: 'Lesemodus',
  notFound: (cmd) => `zsh: Befehl nicht gefunden: ${cmd}`,
  didYouMean: 'Meintest du',
  tryHelp: ['Tippe ', ', um zu sehen, was ich kann.'],
  noEvent: (ev) => `zsh: Ereignis nicht gefunden: ${ev.replace(/^!/, '')}`,
  crashed: (cmd) => `Hoppla, bei ${cmd} ist etwas schiefgelaufen. Versuch es noch einmal oder nutze den Lesemodus.`,
  truncated: (n) => `… ${n} weitere Zeilen übersprungen.`,
  completions: 'Mögliche Vervollständigungen',
  aliasFor: (line) => `Alias für '${line}'`,
  completionCount: (n) => `${n} Vervollständigungen`,
  completionAt: (c, i, n) => `${c}, ${i} von ${n}`,
  failing: 'erfolglose ',
  grepUsage: 'Aufruf: grep [-iv] muster',
  pager: { label: 'Pager (less)', end: '(ENDE)', notFound: 'Muster nicht gefunden', help: 'q beenden · Leertaste weiter · b zurück · / suchen' },
};

export const strings: Record<Lang, Strings> = { en, de };

export function readHome(lang: Lang): string {
  return lang === 'de' ? '/de/read/' : '/read/';
}
