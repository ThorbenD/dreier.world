import { describe, expect, it } from 'vitest';
import { buildContentIndex, resolvePosts, type IndexSource, type PostSource } from '../../src/lib/content-index/build';
import { contentIndexSchema } from '../../src/lib/content-index/schema';

const post = (over: Partial<PostSource>): PostSource => ({
  slug: 'a',
  lang: 'en',
  title: 'A',
  description: 'About A',
  date: new Date('2026-01-01'),
  tags: ['x'],
  draft: false,
  body: '# A\n\nBody **text**.',
  ...over,
});

const source = (posts: PostSource[]): IndexSource => ({
  site: { name: 'N', role: 'R', bio: 'B', contact: [{ label: 'Mail', href: 'mailto:a@example.com' }], social: [] },
  posts,
  projects: [
    { slug: 'p', lang: 'en', title: 'P', summary: 'S', status: 'live', stack: ['ts'], links: [{ label: 'Code', href: 'https://example.com' }] },
    { slug: 'q', lang: 'de', title: 'Q', summary: 'S', status: 'live', stack: [], links: [] },
  ],
  journey: [
    { lang: 'en', date: '2020', title: 'Older', kind: 'work', text: 'T' },
    { lang: 'en', date: '2024', title: 'Newer', kind: 'project', text: 'T', url: '/read/projects/p/' },
    { lang: 'de', date: '2024', title: 'Neuer', kind: 'project', text: 'T' },
  ],
  cv: [
    { lang: 'en', sections: [{ title: 'Skills', items: [{ title: 'TypeScript' }] }] },
    { lang: 'de', pdf: '/cv.pdf', sections: [] },
  ],
  pages: [
    { slug: 'about', lang: 'en', body: 'About **me**' },
    { slug: 'now', lang: 'en', body: 'Now' },
    { slug: 'about', lang: 'de', body: 'Über mich' },
    { slug: 'now', lang: 'de', body: 'Jetzt' },
  ],
});

describe('resolvePosts', () => {
  it('returns own-language posts newest first and drops drafts', () => {
    const posts = [
      post({ slug: 'old', date: new Date('2025-01-01') }),
      post({ slug: 'new', date: new Date('2026-05-01') }),
      post({ slug: 'draft', draft: true }),
    ];
    expect(resolvePosts(posts, 'en').map((p) => p.slug)).toEqual(['new', 'old']);
  });

  it('includes a post from the other language when no translation exists, marked as fallback', () => {
    const posts = [post({ slug: 'both', lang: 'en' }), post({ slug: 'both', lang: 'de', title: 'Beide' }), post({ slug: 'only-en' })];
    const de = resolvePosts(posts, 'de');
    expect(de.map((p) => [p.slug, p.lang, p.fallback])).toEqual([
      ['both', 'de', false],
      ['only-en', 'en', true],
    ]);
  });
});

describe('buildContentIndex', () => {
  it('produces an index that validates against the ContentIndex schema', () => {
    const index = buildContentIndex('en', source([post({})]));
    expect(() => contentIndexSchema.parse(index)).not.toThrow();
  });

  it('gives posts plain-text bodies and reading-mode urls', () => {
    const index = buildContentIndex('en', source([post({})]));
    expect(index.posts[0]).toMatchObject({ slug: 'a', url: '/read/blog/a/', body: 'A\n\nBody text.', date: '2026-01-01' });
    expect(index.posts[0]?.lang).toBeUndefined();
  });

  it('marks a one-language post with its language and points to the notice page of the index language', () => {
    const index = buildContentIndex('de', source([post({ slug: 'only-en' })]));
    expect(index.posts[0]).toMatchObject({ slug: 'only-en', lang: 'en', url: '/de/read/blog/only-en/' });
  });

  it('keeps only projects, journey, cv and pages of the requested language', () => {
    const de = buildContentIndex('de', source([]));
    expect(de.projects.map((p) => p.slug)).toEqual(['q']);
    expect(de.projects[0]?.url).toBe('/de/read/projects/q/');
    expect(de.journey.map((j) => j.title)).toEqual(['Neuer']);
    expect(de.cv).toEqual({ url: '/de/read/cv/', pdf: '/cv.pdf', sections: [] });
    expect(de.pages.about).toEqual({ url: '/de/read/about/', body: 'Über mich' });
  });

  it('sorts journey newest first', () => {
    const en = buildContentIndex('en', source([]));
    expect(en.journey.map((j) => j.title)).toEqual(['Newer', 'Older']);
  });

  it('links imprint and privacy to the German-only pages from both languages', () => {
    const en = buildContentIndex('en', source([]));
    expect(en.pages.imprint.url).toBe('/read/imprint/');
    expect(en.pages.privacy.url).toBe('/read/privacy/');
  });
});
