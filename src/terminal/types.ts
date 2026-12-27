import type { ContentIndex, Lang } from './content-index';
import type { VirtualFS } from './vfs';

export type { ContentIndex, Lang, VirtualFS };

import type { Part } from './session';

export type { Part };

export interface TerminalContext {
  index: ContentIndex;
  lang: Lang;
  print(text: string, opts?: { style?: string }): void;
  printLink(label: string, href: string): void;
  /** Additive extension: a clickable output entry that runs `line` (file names, list items). */
  printCommand(label: string, line: string, opts?: { style?: string }): void;
  /** Kept for the Phase 1 contract (no-op); the command buttons under the prompt follow the last command instead (suggest.ts). */
  printSuggestions(cmds: string[]): void;
  /** A line made of text, links and command parts. */
  printParts(parts: Part[], opts?: { style?: string }): void;
  /** Names in columns (ls); one per line when the output goes into a pipe. */
  printColumns(items: Part[]): void;
  /** Opens the pager (less) on text or prepared lines; returns at once, onQuit runs after `q`. */
  page(content: string | HTMLElement[], opts: { name: string; onQuit?: () => void }): void;
  /** false while the output goes into a pipe (`cmd | grep x`). */
  tty: boolean;
  clear(): void;
  navigate(href: string): void;
  fs: VirtualFS;
  /** Additive extension: registered commands (for help) and executed history. */
  commands(): Command[];
  history(): string[];
}

export interface Command {
  name: string;
  aliases?: string[];
  summary: Record<Lang, string>;
  hidden?: boolean;
  /** Flags offered by Tab completion, e.g. `-l`. */
  options?: string[];
  /** Synopsis for man, e.g. `ls [-al] [path]`. */
  usage?: string;
  /** Longer description for man. */
  man?: Record<Lang, string>;
  complete?(args: string[], ctx: TerminalContext): string[];
  /** Returns the exit code (nothing = 0), shown in the prompt's status segment. */
  run(args: string[], ctx: TerminalContext): void | number | Promise<void | number>;
}

export interface TerminalOptions {
  index: ContentIndex;
  lang: Lang;
  theme?: string;
  /** Defaults to location.assign; injectable for tests. */
  navigate?: (href: string) => void;
  /** Defaults to matchMedia('(prefers-reduced-motion: reduce)'). */
  reducedMotion?: boolean;
  /** Stream output in as if written (default: on, unless reduced motion or ?stream=0). */
  stream?: boolean;
}

export interface Terminal {
  register(cmd: Command): void;
  exec(line: string): Promise<void>;
  /** Types `line` into the prompt and runs it, as a click on a command button does. */
  type(line: string): Promise<void>;
  destroy(): void;
}
