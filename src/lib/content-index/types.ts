/**
 * Shared contract between the build (Task 1) and every client view
 * (terminal, later desktop and game). Served at /index/en.json and
 * /index/de.json and inlined into the home pages as #content-index.
 * URLs are site-relative and end with a slash.
 */
export type Lang = 'en' | 'de';

export type JourneyKind = 'work' | 'education' | 'project' | 'milestone' | 'hobby';

export interface ContentIndex {
  lang: Lang;
  site: { name: string; role: string; bio: string; contact: { label: string; href: string }[]; social: { label: string; href: string }[] };
  posts: {
    slug: string;
    title: string;
    description: string;
    date: string;
    tags: string[];
    url: string;
    body: string /* plain text for terminal */;
    /** Language the post is written in, set only when it differs from `ContentIndex.lang` (no translation exists); `url` then points to the notice page. */
    lang?: Lang;
  }[];
  projects: { slug: string; title: string; summary: string; status: string; stack: string[]; links: { label: string; href: string }[]; url: string }[];
  journey: { date: string; title: string; kind: JourneyKind; text: string; url?: string }[];
  cv: { url: string; pdf?: string; sections: { title: string; items: { title: string; org?: string; period?: string; text?: string }[] }[] };
  pages: { about: { url: string; body: string }; now: { url: string; body: string }; imprint: { url: string }; privacy: { url: string } };
}
