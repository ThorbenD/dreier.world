/*
 * Public entry of the terminal engine (plan: "Terminal engine API").
 *
 * Additive extensions to the planned contract (accepted by the orchestrator):
 * - TerminalContext.printCommand(label, line, opts?): clickable output entry
 *   that runs `line` when activated (file names in `ls`, list items, help rows).
 * - TerminalContext.commands(): all registered commands (used by `help`).
 * - TerminalContext.history(): executed command lines (used by `history`).
 * - createTerminal options `navigate(href)` (default: location.assign) and
 *   `reducedMotion` (default: prefers-reduced-motion media query), mainly for tests.
 *
 * Phase 1b eggs are added as `Command`s via `terminal.register(cmd)`;
 * `mount.ts` registers the core commands for the home pages.
 */
export { createTerminal } from './engine';
export { coreCommands, registerCoreCommands } from './commands';
export type { Command, ContentIndex, Lang, Terminal, TerminalContext, TerminalOptions, VirtualFS } from './types';
