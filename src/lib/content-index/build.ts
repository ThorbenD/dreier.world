import type { ContentIndex, JourneyKind, Lang } from './types';
import { toPlainText } from './plaintext';
import { IMPRINT_URL, PRIVACY_URL, readUrl } from '../urls';

type Link = { label: string; href: string };

export interface PostSource {
  slug: string;
  lang: Lang;
  title: string;
  description: string;
  date: Date;
  tags: string[];
  draft: boolean;
  body: string;
}
export interface ProjectSource {
  slug: string;
  lang: Lang;
  title: string;
  summary: string;
  status: string;
  stack: string[];
  links: Link[];
}
export interface JourneySource {
  lang: Lang;
  date: string;
  title: string;
  kind: JourneyKind;
  text: string;
  url?: string | undefined;
}
export interface CvSource {
  lang: Lang;
  pdf?: string | undefined;
  sections: { title: string; items: { title: string; org?: string | undefined; period?: string | undefined; text?: string | undefined }[] }[];
}
export interface PageSource {
  slug: string;
  lang: Lang;
  body: string;
}
export interface IndexSource {
  site: ContentIndex['site'];
  posts: PostSource[];
  projects: ProjectSource[];
  journey: JourneySource[];
  cv: CvSource[];
  pages: PageSource[];
}

export type ResolvedPost<P extends PostSource = PostSource> = P & { fallback: boolean };

/**
 * Posts visible in `lang`: its own non-draft posts plus posts that exist only
 * in the other language (`fallback: true`), newest first.
 */
export function resolvePosts<P extends PostSource>(posts: P[], lang: Lang): ResolvedPost<P>[] {
  const live = posts.filter((p) => !p.draft);
  const own = new Set(live.filter((p) => p.lang === lang).map((p) => p.slug));
  return live
    .filter((p) => p.lang === lang || !own.has(p.slug))
    .filter((p, i, all) => p.lang === lang || all.findIndex((q) => q.slug === p.slug) === i)
    .map((p) => ({ ...p, fallback: p.lang !== lang }))
    .sort((a, b) => b.date.getTime() - a.date.getTime() || a.slug.localeCompare(b.slug));
}

const isoDate = (d: Date) => d.toISOString().slice(0, 10);
const strip = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;

export function buildContentIndex(lang: Lang, src: IndexSource): ContentIndex {
  const mine = <T extends { lang: Lang }>(items: T[]) => items.filter((i) => i.lang === lang);
  const page = (slug: string) => {
    const found = mine(src.pages).find((p) => p.slug === slug);
    if (!found) throw new Error(`content: missing page "${slug}" for ${lang}`);
    return { url: readUrl(lang, slug), body: toPlainText(found.body) };
  };
  const cv = mine(src.cv)[0];
  if (!cv) throw new Error(`content: missing cv for ${lang}`);

  return {
    lang,
    site: src.site,
    posts: resolvePosts(src.posts, lang).map((p) =>
      strip({
        slug: p.slug,
        title: p.title,
        description: p.description,
        date: isoDate(p.date),
        tags: p.tags,
        url: readUrl(lang, `blog/${p.slug}`),
        body: toPlainText(p.body),
        lang: p.fallback ? p.lang : undefined,
      }),
    ),
    projects: mine(src.projects).map((p) => ({
      slug: p.slug,
      title: p.title,
      summary: p.summary,
      status: p.status,
      stack: p.stack,
      links: p.links,
      url: readUrl(lang, `projects/${p.slug}`),
    })),
    journey: mine(src.journey)
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((j) => strip({ date: j.date, title: j.title, kind: j.kind, text: j.text, url: j.url })),
    cv: strip({
      url: readUrl(lang, 'cv'),
      pdf: cv.pdf,
      sections: cv.sections.map((s) => ({ title: s.title, items: s.items.map((i) => strip({ ...i })) })),
    }),
    pages: { about: page('about'), now: page('now'), imprint: { url: IMPRINT_URL }, privacy: { url: PRIVACY_URL } },
  };
}
