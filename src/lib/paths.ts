import type { Lang } from './content-index/types';
import { postsFor, projectsFor } from './content';

export async function postPaths(lang: Lang) {
  return (await postsFor(lang)).map((post) => ({ params: { slug: post.slug }, props: { lang, post } }));
}

export async function projectPaths(lang: Lang) {
  return (await projectsFor(lang)).map((project) => ({ params: { slug: project.slug }, props: { lang, project } }));
}
