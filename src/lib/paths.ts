import type { Lang } from './content-index/types';
import { postsFor, projectsFor } from './content';

export async function postPaths(lang: Lang) {
  return (await postsFor(lang)).map((post) => ({ params: { slug: post.slug }, props: { lang, post } }));
}

export async function projectPaths(lang: Lang) {
  return (await projectsFor(lang)).map((project) => ({ params: { slug: project.slug }, props: { lang, project } }));
}

export async function tagPaths(lang: Lang) {
  const { tagSlug } = await import('./read-nav');
  const tags = new Map<string, string>();
  for (const p of await postsFor(lang)) for (const tag of p.tags) tags.set(tagSlug(tag), tag);
  return [...tags].map(([slug, tag]) => ({ params: { tag: slug }, props: { lang, tag } }));
}
