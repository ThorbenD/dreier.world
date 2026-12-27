import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import type { Lang } from './content-index/types';
import { buildContentIndex, resolvePosts, type IndexSource, type PostSource } from './content-index/build';

/** "en/keys-policies-patience" -> "keys-policies-patience" */
const slugOf = (id: string) => id.split('/').slice(1).join('/') || id;

export type Post = PostSource & { entry: CollectionEntry<'posts'>; featured: boolean; updated?: Date | undefined };

export async function allPosts(): Promise<Post[]> {
  return (await getCollection('posts')).map((entry) => ({
    entry,
    slug: entry.data.translationKey ?? slugOf(entry.id),
    lang: entry.data.lang,
    title: entry.data.title,
    description: entry.data.description,
    date: entry.data.date,
    updated: entry.data.updated,
    tags: entry.data.tags,
    draft: entry.data.draft,
    featured: entry.data.featured,
    body: entry.body ?? '',
  }));
}

/** Posts shown in `lang`, including one-language posts of the other language (fallback). */
export async function postsFor(lang: Lang) {
  return resolvePosts(await allPosts(), lang);
}

export async function projectsFor(lang: Lang) {
  return (await getCollection('projects', (e) => e.data.lang === lang))
    .map((entry) => ({ entry, slug: slugOf(entry.id) }))
    .sort((a, b) => Number(b.entry.data.featured) - Number(a.entry.data.featured) || a.entry.data.title.localeCompare(b.entry.data.title));
}

export async function journeyFor(lang: Lang) {
  return (await getCollection('journey', (e) => e.data.lang === lang)).map((e) => e.data).sort((a, b) => b.date.localeCompare(a.date));
}

async function required<C extends 'site' | 'cv' | 'pages'>(collection: C, id: string) {
  const entry = await getEntry(collection, id);
  if (!entry) throw new Error(`content: missing ${collection}/${id}`);
  return entry as CollectionEntry<C>;
}

export const siteFor = async (lang: Lang) => (await required('site', lang)).data;
export const cvFor = async (lang: Lang) => (await required('cv', lang)).data;
export const pageFor = (lang: Lang, slug: string) => required('pages', `${lang}/${slug}`);

export async function contentIndex(lang: Lang) {
  const site = await siteFor(lang);
  const source: IndexSource = {
    site: { name: site.name, role: site.role, bio: site.bio, contact: site.contact, social: site.social },
    posts: await allPosts(),
    projects: (await getCollection('projects')).map((e) => ({ slug: slugOf(e.id), ...e.data })),
    journey: (await getCollection('journey')).map((e) => e.data),
    cv: (await getCollection('cv')).map((e) => e.data),
    pages: (await getCollection('pages')).map((e) => ({ slug: slugOf(e.id), lang: e.data.lang, body: e.body ?? '' })),
  };
  return buildContentIndex(lang, source);
}
