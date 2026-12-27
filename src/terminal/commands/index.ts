import type { Command, Terminal } from '../types';
import { cat, cd, clear, help, history, lang, ls, pwd, theme } from './core';
import { about, blog, contact, cv, desktop, imprint, journey, now, play, privacy, projects, read, whoami } from './content';
import { echo, exit, hint, rm, sudo, vim } from './gags';

export const coreCommands: Command[] = [
  help, whoami, about, ls, cd, cat, pwd, projects, blog, read, cv, journey, now, contact,
  lang, theme, clear, history, hint, imprint, privacy, desktop, play,
  sudo, rm, exit, vim, echo,
];

export function registerCoreCommands(term: Pick<Terminal, 'register'>): void {
  for (const c of coreCommands) term.register(c);
}
