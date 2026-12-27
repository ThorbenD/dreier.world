import type { ContentIndex } from './content-index';

export interface VNode {
  name: string;
  type: 'dir' | 'file';
  children?: VNode[];
  /** Plain text shown by `cat`. */
  content?: string;
  /** Reading-mode page for this node. */
  url?: string;
  /** ISO date (posts), shown by ls -l. */
  date?: string;
}

export interface VirtualFS {
  root: VNode;
  cwd: string;
  /** Previous directory, for `cd -`. */
  oldpwd?: string;
  /** Resolves a path relative to cwd (defaults to fs.cwd). */
  resolve(path: string, cwd?: string): VNode | null;
  /** Canonical display path (`~`, `~/blog`, …) or null if it leaves the tree. */
  normalize(path: string, cwd?: string): string;
  list(path: string, cwd?: string): VNode[] | null;
  /** Path completions for a partial path, keeping the typed prefix. */
  complete(partial: string, cwd?: string, filter?: (n: VNode) => boolean): string[];
  /** Creates a directory and its parents in this session (like mkdir -p); null if a file is in the way. */
  mkdir(path: string, cwd?: string): VNode | null;
}

const HOME = '/home/guest';

function file(name: string, content: string, url?: string): VNode {
  return { name, type: 'file', content, url };
}
function dir(name: string, children: VNode[], url?: string): VNode {
  return { name, type: 'dir', children, url };
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function buildFS(index: ContentIndex): VirtualFS {
  const read = index.lang === 'de' ? '/de/read/' : '/read/';
  const blog = dir(
    'blog',
    index.posts.map((p) => ({ ...file(`${p.slug}.md`, `# ${p.title}\n${p.date} · ${p.tags.join(', ')}\n\n${p.body}`, p.url), date: p.date })),
    `${read}blog/`,
  );
  const projects = dir(
    'projects',
    index.projects.map((p) =>
      file(`${p.slug}.md`, `# ${p.title}\n${p.status} · ${p.stack.join(', ')}\n\n${p.summary}`, p.url),
    ),
    `${read}projects/`,
  );
  const journey = dir(
    'journey',
    index.journey.map((j) => file(`${slugify(`${j.date} ${j.title}`)}.md`, `${j.date} · ${j.title}\n\n${j.text}`, j.url)),
    index.journey.length ? `${read}journey/` : undefined,
  );
  const cvChildren = index.cv.sections.map((s) =>
    file(
      `${slugify(s.title)}.md`,
      `# ${s.title}\n\n` +
        s.items
          .map((i) => [i.title, [i.org, i.period].filter(Boolean).join(' · '), i.text].filter(Boolean).join('\n'))
          .join('\n\n'),
      index.cv.url,
    ),
  );
  if (index.cv.pdf) cvChildren.push(file('cv.pdf', index.cv.pdf, index.cv.pdf));
  const cv = dir('cv', cvChildren, index.cv.url);
  const contact = file(
    'contact',
    [...index.site.contact, ...index.site.social].map((c) => `${c.label}: ${c.href.replace(/^mailto:/, '')}`).join('\n'),
    `${read}about/#contact`,
  );
  const root = dir('~', [
    blog,
    projects,
    journey,
    cv,
    file('about.md', index.pages.about.body, index.pages.about.url),
    file('now.md', index.pages.now.body, index.pages.now.url),
    contact,
  ]);

  function segments(path: string, cwd: string): string[] | null {
    let p = path.trim();
    if (p === '' ) p = cwd;
    if (p.startsWith(HOME)) p = '~' + p.slice(HOME.length);
    if (p === '/') return null;
    let parts: string[];
    if (p === '~' || p.startsWith('~/')) parts = p.split('/').slice(1);
    else if (p.startsWith('/')) return null;
    else parts = [...(segments(cwd, '~') ?? []), ...p.split('/')];
    const out: string[] = [];
    for (const s of parts) {
      if (s === '' || s === '.') continue;
      if (s === '..') {
        if (out.length) out.pop();
      } else out.push(s);
    }
    return out;
  }

  function walk(segs: string[]): VNode | null {
    let node: VNode = root;
    for (const s of segs) {
      const next = node.children?.find((c) => c.name === s);
      if (!next) return null;
      node = next;
    }
    return node;
  }

  const fs: VirtualFS = {
    root,
    cwd: '~',
    resolve(path, cwd = fs.cwd) {
      const segs = segments(path, cwd);
      return segs ? walk(segs) : null;
    },
    normalize(path, cwd = fs.cwd) {
      const segs = segments(path, cwd);
      if (!segs) return '/';
      return ['~', ...segs].join('/');
    },
    list(path, cwd = fs.cwd) {
      const n = fs.resolve(path, cwd);
      if (!n) return null;
      return n.type === 'dir' ? (n.children ?? []) : [n];
    },
    complete(partial, cwd = fs.cwd, filter = () => true) {
      const slash = partial.lastIndexOf('/');
      const base = slash >= 0 ? partial.slice(0, slash + 1) : '';
      const stem = slash >= 0 ? partial.slice(slash + 1) : partial;
      const parent = base ? fs.resolve(base, cwd) : fs.resolve(cwd, '~');
      if (!parent || parent.type !== 'dir') return [];
      return (parent.children ?? [])
        .filter((c) => c.name.startsWith(stem) && (c.type === 'dir' || filter(c)))
        .map((c) => base + c.name + (c.type === 'dir' ? '/' : ''));
    },
    mkdir(path, cwd = fs.cwd) {
      const segs = segments(path, cwd);
      if (!segs) return null;
      let node: VNode = root;
      for (const s of segs) {
        let next = node.children?.find((c) => c.name === s);
        if (!next) {
          next = dir(s, []);
          (node.children ??= []).push(next);
        }
        if (next.type !== 'dir') return null;
        node = next;
      }
      return node;
    },
  };
  return fs;
}
