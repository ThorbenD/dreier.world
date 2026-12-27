/*
 * Local copy of the shared ContentIndex contract (plan: Shared contracts).
 * Task 1 owns the source of truth in src/lib/content-index/types.ts; at merge
 * this file should become `export type * from '../lib/content-index/types';`.
 */
export type Lang = 'en' | 'de';

export interface ContentIndex {
  lang: Lang;
  site: {
    name: string;
    role: string;
    bio: string;
    contact: { label: string; href: string }[];
    social: { label: string; href: string }[];
  };
  posts: {
    slug: string;
    /** Language the post is written in; absent means index.lang. */
    lang?: Lang;
    title: string;
    description: string;
    date: string;
    tags: string[];
    url: string;
    body: string;
  }[];
  projects: {
    slug: string;
    title: string;
    summary: string;
    status: string;
    stack: string[];
    links: { label: string; href: string }[];
    url: string;
  }[];
  journey: {
    date: string;
    title: string;
    kind: 'work' | 'education' | 'project' | 'milestone' | 'hobby';
    text: string;
    url?: string;
  }[];
  cv: {
    url: string;
    pdf?: string;
    sections: { title: string; items: { title: string; org?: string; period?: string; text?: string }[] }[];
  };
  pages: {
    about: { url: string; body: string };
    now: { url: string; body: string };
    imprint: { url: string };
    privacy: { url: string };
  };
}
