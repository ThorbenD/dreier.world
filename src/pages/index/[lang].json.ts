import type { APIRoute, GetStaticPaths } from 'astro';
import type { Lang } from '../../lib/content-index/types';
import { contentIndex } from '../../lib/content';
import { LANGS } from '../../lib/urls';

export const getStaticPaths = (() => LANGS.map((lang) => ({ params: { lang } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params }) =>
  new Response(JSON.stringify(await contentIndex(params.lang as Lang)), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
