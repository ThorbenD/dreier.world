import rss from '@astrojs/rss';
import type { Lang } from './content-index/types';
import { postsFor, siteFor } from './content';
import { readUrl, SITE_ORIGIN } from './urls';

/** Feed of the posts written in `lang` (one-language posts of the other language are left out). */
export async function feed(lang: Lang) {
  const site = await siteFor(lang);
  const posts = (await postsFor(lang)).filter((p) => !p.fallback);
  return rss({
    title: `${site.name} · ${lang === 'de' ? 'Artikel' : 'Writing'}`,
    description: site.role,
    site: SITE_ORIGIN,
    customData: `<language>${lang}</language>`,
    items: posts.map((p) => ({
      title: p.title,
      description: p.description,
      pubDate: p.date,
      link: readUrl(lang, `blog/${p.slug}`),
      categories: p.tags,
    })),
  });
}
