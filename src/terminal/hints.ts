import type { Lang } from './content-index';

export const HINTS: Record<Lang, string[]> = {
  en: [
    'psst… help does not show everything. Try help --all.',
    'Tip: press Tab to complete commands and file names, ↑ for your history.',
    'Tip: cat ~/now.md shows what I am working on right now.',
    'Rumour has it that sudo works here. Sort of.',
  ],
  de: [
    'Psst… help zeigt nicht alles. Probier help --all.',
    'Tipp: Tab vervollständigt Befehle und Dateinamen, ↑ holt den Verlauf.',
    'Tipp: cat ~/now.md zeigt, woran ich gerade arbeite.',
    'Gerüchten zufolge funktioniert sudo hier. So halb.',
  ],
};

/** Prints a hint after the 4th, 9th, 15th, … command; each hint once. */
export class HintSystem {
  private count = 0;
  private next = 0;
  private schedule = [4, 9, 15, 22];

  constructor(private lang: Lang) {}

  /** Call after each executed command; returns a hint to show or undefined. */
  tick(): string | undefined {
    this.count++;
    if (this.next < HINTS[this.lang].length && this.count === this.schedule[this.next]) {
      return HINTS[this.lang][this.next++];
    }
    return undefined;
  }

}
