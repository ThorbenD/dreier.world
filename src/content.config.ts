import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lang = z.enum(['en', 'de']);
const link = z.object({ label: z.string(), href: z.string() });

/** Entries live in <collection>/<lang>/<slug>.md; the id is "<lang>/<slug>". */
const perLang = (base: string, pattern = '**/*.md') => glob({ base: `./src/content/${base}`, pattern });

const posts = defineCollection({
  loader: perLang('posts'),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    lang,
    /** Shared slug of the EN and DE versions; defaults to the file name. */
    translationKey: z.string().optional(),
  }),
});

const projects = defineCollection({
  loader: perLang('projects'),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    status: z.string(),
    period: z.string().optional(),
    stack: z.array(z.string()).default([]),
    links: z.array(link).default([]),
    image: z.string().optional(),
    featured: z.boolean().default(false),
    lang,
  }),
});

const journey = defineCollection({
  loader: file('./src/content/journey/journey.yaml'),
  schema: z.object({
    lang,
    date: z.string(),
    title: z.string(),
    kind: z.enum(['work', 'education', 'project', 'milestone', 'hobby']),
    text: z.string(),
    url: z.string().optional(),
  }),
});

const cv = defineCollection({
  loader: perLang('cv', '*.yaml'),
  schema: z.object({
    lang,
    pdf: z.string().optional(),
    sections: z.array(
      z.object({
        title: z.string(),
        items: z.array(z.object({ title: z.string(), org: z.string().optional(), period: z.string().optional(), text: z.string().optional() })),
      }),
    ),
  }),
});

const pages = defineCollection({
  loader: perLang('pages'),
  schema: z.object({ title: z.string(), description: z.string().optional(), lang }),
});

const site = defineCollection({
  loader: perLang('site', '*.yaml'),
  schema: z.object({
    lang,
    name: z.string(),
    role: z.string(),
    bio: z.string(),
    sampleNotice: z.string().optional(),
    contact: z.array(link),
    social: z.array(link).default([]),
  }),
});

export const collections = { posts, projects, journey, cv, pages, site };
