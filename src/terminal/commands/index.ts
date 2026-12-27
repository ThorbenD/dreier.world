import type { Command, Terminal } from '../types';
import { alias, cat, cd, clear, help, history, lang, less, ls, man, mkdir, pwd, take, theme, tree, web } from './core';
import { about, blog, contact, cv, desktop, imprint, journey, now, play, privacy, projects, read, whoami } from './content';
import { config } from './config';
import { echo, exit, git, hint, powershell, rm, seq, sudo, vim } from './gags';

export const coreCommands: Command[] = [
  help, whoami, about, ls, cd, pwd, cat, less, tree, man, projects, blog, read, cv, journey, now, contact,
  web, lang, theme, config, clear, history, mkdir, take, alias, hint, imprint, privacy, desktop, play, git,
  sudo, rm, exit, vim, echo, seq, ...powershell,
];

export function registerCoreCommands(term: Pick<Terminal, 'register'>): void {
  for (const c of coreCommands) term.register(c);
}
