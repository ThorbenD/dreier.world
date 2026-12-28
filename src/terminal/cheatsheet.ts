/*
 * The cheat sheet beside the terminal on large screens (layout v4): how to use
 * the terminal, the main keys and the most useful commands. Server-rendered by
 * Home.astro; its command entries type and run their command in the terminal,
 * and without JavaScript they are plain links into the reading mode.
 */
import type { ContentIndex, Lang } from './content-index';

export interface CheatCommand {
  cmd: string;
  text: string;
  href: string;
}

export interface CheatSheet {
  label: string;
  title: string;
  intro: string;
  commandsTitle: string;
  commands: CheatCommand[];
  keysTitle: string;
  keys: { keys: string[]; text: string }[];
  settingsTitle: string;
  settings: { label: string; options: { text: string; cmd: string; aria?: string }[] }[];
}

export function cheatSheet(index: ContentIndex, lang: Lang): CheatSheet {
  const read = lang === 'de' ? '/de/read/' : '/read/';
  const de = lang === 'de';
  const c = (cmd: string, en: string, deText: string, href: string): CheatCommand => ({ cmd, text: de ? deText : en, href });
  return {
    label: de ? 'So benutzt du das Terminal' : 'How to use this terminal',
    title: de ? 'So geht’s' : 'How this works',
    intro: de
      ? 'Tippe einen Befehl und drück Enter. Oder klick auf einen Befehl, er wird für dich getippt.'
      : 'Type a command and press Enter. Or click one, and it is typed for you.',
    commandsTitle: de ? 'Befehle' : 'Commands',
    commands: [
      c('cv', 'my profile', 'mein Profil', index.cv.url),
      c('projects', 'what I have built', 'was ich gebaut habe', `${read}projects/`),
      c('blog', 'articles', 'Artikel', `${read}blog/`),
      c('contact', 'how to reach me', 'so erreichst du mich', `${read}about/#contact`),
      c('ls', 'list the files', 'Dateien auflisten', `${read}`),
      c('help', 'all commands', 'alle Befehle', `${read}`),
      c('web', 'the classic website', 'die klassische Website', read),
    ],
    keysTitle: de ? 'Tasten' : 'Keys',
    keys: [
      { keys: ['Tab'], text: de ? 'vervollständigen' : 'complete' },
      { keys: ['↑', '↓'], text: de ? 'Verlauf' : 'history' },
      { keys: ['→'], text: de ? 'Vorschlag übernehmen' : 'accept suggestion' },
      { keys: ['Ctrl', 'R'], text: de ? 'im Verlauf suchen' : 'search history' },
      { keys: ['Ctrl', 'L'], text: de ? 'Bildschirm leeren' : 'clear screen' },
      { keys: ['Ctrl', 'C'], text: de ? 'abbrechen' : 'cancel' },
    ],
    settingsTitle: de ? 'Einstellungen' : 'Settings',
    settings: [
      {
        label: de ? 'Schrift' : 'Font',
        options: [
          { text: 'A−', cmd: 'config font-size -1', aria: de ? 'A−: Schrift kleiner' : 'A−: smaller text' },
          { text: 'A+', cmd: 'config font-size +1', aria: de ? 'A+: Schrift größer' : 'A+: larger text' },
        ],
      },
      { label: 'Theme', options: ['fjord', 'salbei', 'tresor'].map((v) => ({ text: v, cmd: `theme ${v}` })) },
      { label: de ? 'Modus' : 'Mode', options: ['light', 'dark'].map((v) => ({ text: v, cmd: `theme ${v}` })) },
      { label: 'Cursor', options: ['block', 'bar', 'underline'].map((v) => ({ text: v, cmd: `config cursor ${v}` })) },
      { label: de ? 'Ausgabe' : 'Output', options: ['normal', 'fast', 'off'].map((v) => ({ text: v, cmd: `config stream ${v}` })) },
    ],
  };
}
