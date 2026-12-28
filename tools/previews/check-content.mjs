#!/usr/bin/env node
// Checks a shared content.js against the contract in
// .claude/docs/plans/2026-12-23-design-previews.md ("Shared contracts").
// Usage: node tools/previews/check-content.mjs [path/to/content.js]
// Prints "PASS content" (exit 0) or a list of failures (exit 1).

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const DEFAULT_FILE = 'previews/shared/content.js';
const LOCALES = ['en', 'de'];
const BLOCK_TYPES = ['h2', 'p', 'ul', 'quote', 'code', 'image'];
const WORDS_MIN = 600;
const WORDS_MAX = 900;

/** Loads content.js in a sandbox that stands in for `window`. */
export function loadContent(file) {
  const source = fs.readFileSync(file, 'utf8');
  const sandbox = {};
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: file, timeout: 2000 });
  const globals = Object.keys(sandbox).filter((k) => k !== 'window');
  return { content: sandbox.SITE_CONTENT, globals };
}

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Compares the key trees and array lengths of two values. */
function compareShape(a, b, at, fail) {
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b)) return fail(`${at}: array in one locale only`);
    if (a.length !== b.length) return fail(`${at}: length en=${a.length} de=${b.length}`);
    a.forEach((item, i) => compareShape(item, b[i], `${at}[${i}]`, fail));
    return;
  }
  if (isObj(a) || isObj(b)) {
    if (!isObj(a) || !isObj(b)) return fail(`${at}: object in one locale only`);
    for (const k of Object.keys(a)) if (!(k in b)) fail(`${at}.${k}: missing in de`);
    for (const k of Object.keys(b)) if (!(k in a)) fail(`${at}.${k}: missing in en`);
    for (const k of Object.keys(a)) if (k in b) compareShape(a[k], b[k], `${at}.${k}`, fail);
    return;
  }
  if (typeof a !== typeof b) fail(`${at}: type en=${typeof a} de=${typeof b}`);
}

/** Fails on empty strings and on undefined/null values anywhere. */
function checkValues(v, at, fail) {
  if (v === undefined || v === null) return fail(`${at}: is ${v}`);
  if (typeof v === 'string') {
    if (v.trim() === '') fail(`${at}: empty string`);
    return;
  }
  if (Array.isArray(v)) return v.forEach((item, i) => checkValues(item, `${at}[${i}]`, fail));
  if (isObj(v)) for (const [k, item] of Object.entries(v)) checkValues(item, `${at}.${k}`, fail);
}

const words = (s) => (typeof s === 'string' ? s.split(/\s+/).filter(Boolean).length : 0);

/** Words of the article body: h2, p and quote text plus ul items (code, alt and captions excluded). */
export function articleWords(article) {
  let n = 0;
  for (const b of article?.blocks ?? []) {
    if (b.type === 'h2' || b.type === 'p' || b.type === 'quote') n += words(b.text);
    if (b.type === 'ul') for (const item of b.items ?? []) n += words(item);
  }
  return n;
}

/** Checks one locale against the contract. */
function checkLocale(loc, at, fail) {
  if (!isObj(loc)) return fail(`${at}: missing or not an object`);
  const str = (v, p) => {
    if (typeof v !== 'string') fail(`${p}: expected string, got ${v === undefined ? 'missing' : typeof v}`);
  };
  const obj = (v, p, keys) => {
    if (!isObj(v)) return fail(`${p}: expected object, got ${v === undefined ? 'missing' : typeof v}`);
    for (const k of keys) str(v[k], `${p}.${k}`);
  };
  const arr = (v, p, len) => {
    if (!Array.isArray(v)) {
      fail(`${p}: expected array, got ${v === undefined ? 'missing' : typeof v}`);
      return false;
    }
    if (len !== undefined && v.length !== len) fail(`${p}: expected ${len} items, got ${v.length}`);
    return true;
  };
  const strArr = (v, p) => {
    if (arr(v, p)) v.forEach((s, i) => str(s, `${p}[${i}]`));
  };
  const links = (v, p) => {
    if (arr(v, p)) v.forEach((l, i) => obj(l, `${p}[${i}]`, ['label', 'href']));
  };
  const isoDate = (v, p) => {
    str(v, p);
    if (typeof v === 'string' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) fail(`${p}: not an ISO date (yyyy-mm-dd): "${v}"`);
  };
  const minutes = (v, p) => {
    if (typeof v !== 'number' || !Number.isFinite(v) || v <= 0) fail(`${p}: expected positive number, got ${JSON.stringify(v)}`);
  };

  str(loc.sampleNotice, `${at}.sampleNotice`);
  obj(loc.nav, `${at}.nav`, ['home', 'projects', 'blog', 'about', 'contact']);
  obj(loc.hero, `${at}.hero`, ['name', 'role', 'intro']);
  if (isObj(loc.hero)) {
    links(loc.hero.ctas, `${at}.hero.ctas`);
    if (Array.isArray(loc.hero.ctas) && loc.hero.ctas.length !== 3) fail(`${at}.hero.ctas: expected 3 items, got ${loc.hero.ctas.length}`);
  }
  if (arr(loc.projects, `${at}.projects`, 3)) {
    loc.projects.forEach((p, i) => {
      const pp = `${at}.projects[${i}]`;
      obj(p, pp, ['id', 'title', 'summary', 'status']);
      if (isObj(p)) {
        strArr(p.tags, `${pp}.tags`);
        links(p.links, `${pp}.links`);
      }
    });
  }
  if (arr(loc.posts, `${at}.posts`, 5)) {
    loc.posts.forEach((p, i) => {
      const pp = `${at}.posts[${i}]`;
      obj(p, pp, ['id', 'title', 'excerpt']);
      if (isObj(p)) {
        isoDate(p.date, `${pp}.date`);
        minutes(p.readingMinutes, `${pp}.readingMinutes`);
        strArr(p.tags, `${pp}.tags`);
      }
    });
  }
  const art = loc.article;
  obj(art, `${at}.article`, ['title']);
  if (isObj(art)) {
    isoDate(art.date, `${at}.article.date`);
    minutes(art.readingMinutes, `${at}.article.readingMinutes`);
    strArr(art.tags, `${at}.article.tags`);
    if (arr(art.blocks, `${at}.article.blocks`)) {
      art.blocks.forEach((b, i) => {
        const bp = `${at}.article.blocks[${i}]`;
        if (!isObj(b)) return fail(`${bp}: expected object`);
        if (!BLOCK_TYPES.includes(b.type)) return fail(`${bp}.type: unknown block type "${b.type}"`);
        if (b.type === 'h2' || b.type === 'p' || b.type === 'quote') str(b.text, `${bp}.text`);
        if (b.type === 'ul') strArr(b.items, `${bp}.items`);
        if (b.type === 'code') {
          str(b.code, `${bp}.code`);
          if (b.lang !== undefined) str(b.lang, `${bp}.lang`);
        }
        if (b.type === 'image') {
          str(b.alt, `${bp}.alt`);
          if (b.caption !== undefined) str(b.caption, `${bp}.caption`);
        }
      });
      const present = new Set(art.blocks.map((b) => b?.type));
      for (const t of BLOCK_TYPES) if (!present.has(t)) fail(`${at}.article.blocks: no block of type "${t}"`);
      const n = articleWords(art);
      if (n < WORDS_MIN || n > WORDS_MAX) fail(`${at}.article: ${n} words, expected ${WORDS_MIN}–${WORDS_MAX}`);
    }
  }
  obj(loc.about, `${at}.about`, ['title', 'text']);
  obj(loc.now, `${at}.now`, ['title']);
  if (isObj(loc.now)) strArr(loc.now.items, `${at}.now.items`);
  obj(loc.footer, `${at}.footer`, ['imprint', 'privacy', 'rss', 'copyright']);
}

/** Returns a list of failure messages (empty = pass). */
export function checkContent(file) {
  const failures = [];
  const fail = (m) => failures.push(m);
  if (!fs.existsSync(file)) return [`${file}: file not found`];
  let loaded;
  try {
    loaded = loadContent(file);
  } catch (err) {
    return [`${file}: could not be evaluated: ${err.message}`];
  }
  const { content, globals } = loaded;
  const extra = globals.filter((g) => g !== 'SITE_CONTENT');
  if (extra.length) fail(`globals: expected only SITE_CONTENT, also found ${extra.join(', ')}`);
  if (!isObj(content)) return [...failures, 'SITE_CONTENT: missing or not an object'];
  for (const k of Object.keys(content)) if (!LOCALES.includes(k)) fail(`SITE_CONTENT.${k}: unexpected locale`);
  for (const l of LOCALES) checkLocale(content[l], l, fail);
  if (isObj(content.en) && isObj(content.de)) compareShape(content.en, content.de, 'en/de', fail);
  for (const l of LOCALES) if (isObj(content[l])) checkValues(content[l], l, fail);
  return [...new Set(failures)];
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const file = process.argv[2] ?? DEFAULT_FILE;
  const failures = checkContent(file);
  if (failures.length === 0) {
    console.log('PASS content');
  } else {
    console.log(`FAIL content (${file})`);
    for (const f of failures) console.log(`  - ${f}`);
    process.exitCode = 1;
  }
}
