import type { ContentIndex, Lang } from './content-index';
import type { VirtualFS } from './vfs';

export type { ContentIndex, Lang, VirtualFS };

export interface TerminalContext {
  index: ContentIndex;
  lang: Lang;
  print(text: string, opts?: { style?: string }): void;
  printLink(label: string, href: string): void;
  /** Additive extension: a clickable output entry that runs `line` (file names, list items). */
  printCommand(label: string, line: string, opts?: { style?: string }): void;
  printSuggestions(cmds: string[]): void;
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
  complete?(args: string[], ctx: TerminalContext): string[];
  run(args: string[], ctx: TerminalContext): void | Promise<void>;
}

export interface TerminalOptions {
  index: ContentIndex;
  lang: Lang;
  theme?: string;
  /** Defaults to location.assign; injectable for tests. */
  navigate?: (href: string) => void;
  /** Defaults to matchMedia('(prefers-reduced-motion: reduce)'). */
  reducedMotion?: boolean;
}

export interface Terminal {
  register(cmd: Command): void;
  exec(line: string): Promise<void>;
  destroy(): void;
}
