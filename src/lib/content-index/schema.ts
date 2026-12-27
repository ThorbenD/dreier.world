import { z } from 'zod';
import type { ContentIndex } from './types';

const lang = z.enum(['en', 'de']);
const link = z.object({ label: z.string().min(1), href: z.string().min(1) }).strict();
const url = z.string().regex(/^\/.*\/$/, 'site-relative url ending with /');

/** Runtime validator for {@link ContentIndex}; used by the build tests. */
export const contentIndexSchema = z
  .object({
    lang,
    site: z.object({ name: z.string().min(1), role: z.string().min(1), bio: z.string().min(1), contact: z.array(link), social: z.array(link) }).strict(),
    posts: z.array(
      z
        .object({
          slug: z.string().min(1),
          title: z.string().min(1),
          description: z.string(),
          date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          tags: z.array(z.string()),
          url,
          body: z.string(),
          lang: lang.optional(),
        })
        .strict(),
    ),
    projects: z.array(
      z.object({ slug: z.string().min(1), title: z.string().min(1), summary: z.string(), status: z.string(), stack: z.array(z.string()), links: z.array(link), url }).strict(),
    ),
    journey: z.array(
      z
        .object({ date: z.string().min(1), title: z.string().min(1), kind: z.enum(['work', 'education', 'project', 'milestone', 'hobby']), text: z.string(), url: url.optional() })
        .strict(),
    ),
    cv: z
      .object({
        url,
        pdf: z.string().optional(),
        sections: z.array(
          z
            .object({
              title: z.string().min(1),
              items: z.array(z.object({ title: z.string().min(1), org: z.string().optional(), period: z.string().optional(), text: z.string().optional() }).strict()),
            })
            .strict(),
        ),
      })
      .strict(),
    pages: z
      .object({
        about: z.object({ url, body: z.string() }).strict(),
        now: z.object({ url, body: z.string() }).strict(),
        imprint: z.object({ url }).strict(),
        privacy: z.object({ url }).strict(),
      })
      .strict(),
  })
  .strict() satisfies z.ZodType<ContentIndex>;
