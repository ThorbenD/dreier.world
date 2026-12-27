import type { Command, Terminal } from '../types';
import { cat, cd, clear, help, history, lang, less, ls, man, pwd, theme, tree, web } from './core';
import { about, blog, contact, cv, desktop, imprint, journey, now, play, privacy, projects, read, whoami } from './content';
import { echo, exit, hint, powershell, rm, seq, sudo, vim } from './gags';

export const coreCommands: Command[] = [
  help, whoami, about, ls, cd, pwd, cat, less, tree, man, projects, blog, read, cv, journey, now, contact,
  web, lang, theme, clear, history, hint, imprint, privacy, desktop, play,
  sudo, rm, exit, vim, echo, seq, ...powershell,
];

export function registerCoreCommands(term: Pick<Terminal, 'register'>): void {
  for (const c of coreCommands) term.register(c);
}
