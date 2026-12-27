/*
 * Contextual command buttons under the prompt (concept B's suggestion row):
 * after a command, the next useful steps; otherwise help, ls and web.
 */
import type { ContentIndex } from './content-index';

export const DEFAULT_SUGGESTIONS = ['help', 'ls', 'web'];

/** Follow-ups for a successful command, by its canonical name. */
export function followUps(name: string, args: string[], index: ContentIndex): string[] {
  const latest = index.posts[0]?.slug;
  switch (name) {
    case 'whoami':
    case 'about':
      return ['journey', 'cv', 'contact'];
    case 'cv':
      return ['projects', 'contact', 'web'];
    case 'projects':
      return ['blog', 'cv', 'contact'];
    case 'blog':
      return [latest ? `read ${latest}` : 'help', 'projects', 'cv'];
    case 'read':
      return args.length ? ['blog', 'cv', 'contact'] : DEFAULT_SUGGESTIONS;
    case 'contact':
      return ['cv', 'projects', 'about'];
    case 'journey':
      return ['cv', 'projects', 'blog'];
    case 'now':
      return ['projects', 'blog', 'contact'];
    default:
      return DEFAULT_SUGGESTIONS;
  }
}
