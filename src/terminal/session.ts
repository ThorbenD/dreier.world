/*
 * The terminal session as data: MOTD plus the output of `whoami` and `ls`.
 * Home.astro renders it server-side (crawlers, no JS); the engine adopts that
 * markup as its first screen, or renders the same lines itself (tests, fallback).
 */
import type { ContentIndex, Lang } from './content-index';
import { buildFS, type VNode } from './vfs';

/** A piece of a line: plain text, or a link (href) and/or a command to run (cmd). */
export type Part = string | { text: string; href?: string; cmd?: string; cls?: string; lang?: string };

export interface Line {
  /** Extra style, rendered as class `term-<style>`. */
  style?: string;
  tag?: 'div' | 'h1';
  parts: Part[];
  /** Grid of names (ls in columns) instead of running text. */
  columns?: Part[];
  /** Clickable intent rows (label + the command they run) instead of running text. */
  intents?: Intent[];
}

/** One "what brings you here" row: runs `cmd` in the terminal, `href` without JavaScript. */
export interface Intent {
  label: string;
  cmd: string;
  href: string;
  /** "runs" / "tippt". */
  runs: string;
}

export const PROMPT_ARROW = '❯';
export const echoText = (cwd: string, line: string) => `${cwd} ${PROMPT_ARROW} ${line}`;

const T = {
  en: {
    lastLogin: 'Last login: just now on ttys001',
    welcome: 'Welcome to dreier.world (zsh 5.9, dreierOS)',
    cv: 'CV',
    projects: 'Projects',
    writing: 'Writing',
    contact: 'Contact',
    website: 'Website',
    websiteNote: '(the normal website)',
    legal: 'Legal',
    tip: ['Tip: type ', ', ', ', or ', ' for the normal website.'],
    ask: 'What brings you here?',
    runs: 'runs',
    intents: { cv: 'I’m hiring: show me the CV', projects: 'What have you built?', blog: 'Latest writing', contact: 'How do I reach you?' },
  },
  de: {
    lastLogin: 'Letzte Anmeldung: gerade eben auf ttys001',
    welcome: 'Willkommen auf dreier.world (zsh 5.9, dreierOS)',
    cv: 'Lebenslauf',
    projects: 'Projekte',
    writing: 'Artikel',
    contact: 'Kontakt',
    website: 'Website',
    websiteNote: '(die normale Website)',
    legal: 'Rechtliches',
    tip: ['Tipp: ', ', ', ', oder ', ' für die normale Website.'],
    ask: 'Was führt dich her?',
    runs: 'tippt',
    intents: { cv: 'Ich stelle ein: zeig mir den Lebenslauf', projects: 'Was hast du gebaut?', blog: 'Neueste Artikel', contact: 'Wie erreiche ich dich?' },
  },
} as const;

const readBase = (lang: Lang) => (lang === 'de' ? '/de/read/' : '/read/');

export function motdLines(index: ContentIndex, lang: Lang, notice?: string): Line[] {
  const t = T[lang];
  const read = readBase(lang);
  const email = index.site.contact.find((c) => c.href.startsWith('mailto:'));
  const contact = email
    ? { text: email.href.replace(/^mailto:/, ''), href: email.href }
    : { text: `${read}about/#contact`, href: `${read}about/#contact`, cmd: 'contact' };
  const label = (s: string) => ` * ${(s + ':').padEnd(lang === 'de' ? 13 : 10)}`;
  const tipCmd = (c: string) => ({ text: c, href: c === 'web' ? read : c === 'cv' ? index.cv.url : undefined, cmd: c, cls: 'term-kbd' });
  const lines: Line[] = [
    { style: 'dim', parts: [t.lastLogin] },
    { parts: [''] },
    { style: 'strong', parts: [t.welcome] },
    { parts: [''] },
    { parts: [label(t.cv), { text: index.cv.url, href: index.cv.url, cmd: 'cv' }] },
    { parts: [label(t.projects), { text: `${read}projects/`, href: `${read}projects/`, cmd: 'projects' }] },
    { parts: [label(t.writing), { text: `${read}blog/`, href: `${read}blog/`, cmd: 'blog' }] },
    { parts: [label(t.contact), contact] },
    { parts: [label(t.website), { text: read, href: read }, ` ${t.websiteNote}`] },
    {
      style: 'dim',
      parts: [label(t.legal), { text: 'Impressum', href: index.pages.imprint.url, lang: 'de' }, ' · ', { text: 'Datenschutz', href: index.pages.privacy.url, lang: 'de' }],
    },
    { parts: [''] },
  ];
  if (notice) lines.push({ style: 'notice', parts: [notice] }, { parts: [''] });
  lines.push({ style: 'tip', parts: [t.tip[0], tipCmd('help'), t.tip[1], tipCmd('cv'), t.tip[2], tipCmd('web'), t.tip[3]] });
  return lines;
}

export function whoamiLines(index: ContentIndex): Line[] {
  return [
    { style: 'name', tag: 'h1', parts: [index.site.name] },
    { style: 'accent', parts: [index.site.role] },
    { parts: [index.site.bio] },
  ];
}

export function sortNodes(nodes: VNode[]): VNode[] {
  return nodes.slice().sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

/** One ls entry: directories open with ls, files with cat; href is the reading-mode page. */
export function lsPart(n: VNode, base: string): Part {
  const path = `${base}/${n.name}`;
  return { text: n.name, href: n.url, cmd: n.type === 'dir' ? `ls ${path}` : `cat ${path}`, cls: n.type === 'dir' ? 'term-ls-dir' : 'term-ls-file' };
}

/** The greeting's intent rows (concept B): label plus the command they type. */
export function intentLines(index: ContentIndex, lang: Lang): Line[] {
  const t = T[lang];
  const read = readBase(lang);
  const href = { cv: index.cv.url, projects: `${read}projects/`, blog: `${read}blog/`, contact: `${read}about/#contact` };
  const cmds = ['cv', 'projects', 'blog', 'contact'] as const;
  return [
    { style: 'ask', parts: [t.ask] },
    { parts: [], intents: cmds.map((cmd) => ({ label: t.intents[cmd], cmd, href: href[cmd], runs: t.runs })) },
  ];
}

/** The pre-rendered session: MOTD, then `whoami` and `ls` as if just typed. */
export function sessionLines(index: ContentIndex, lang: Lang, notice?: string): Line[] {
  const fs = buildFS(index);
  return [
    ...motdLines(index, lang, notice),
    { style: 'echo', parts: [echoText('~', 'whoami')] },
    ...whoamiLines(index),
    ...intentLines(index, lang),
    { style: 'echo', parts: [echoText('~', 'ls')] },
    { parts: [], columns: sortNodes(fs.root.children ?? []).map((n) => lsPart(n, '~')) },
  ];
}

/** Class list of a line element, shared by Home.astro and the engine. */
export function lineClass(line: Pick<Line, 'style' | 'columns' | 'intents'>): string {
  return ['term-out', line.style ? `term-${line.style}` : '', line.columns ? 'term-ls' : '', line.intents ? 'term-intents' : ''].filter(Boolean).join(' ');
}
