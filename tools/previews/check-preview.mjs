#!/usr/bin/env node
// Checks one preview folder against the preview folder contract in
// .claude/docs/plans/2026-12-23-design-previews.md ("Shared contracts").
// Usage: node tools/previews/check-preview.mjs previews/NN-<slug>
// Prints "PASS NN-<slug>" (exit 0) or a list of failures (exit 1).
// Screenshots go to tools/previews/out/NN-<slug>/{page}-{375|1440}-{light|dark}-{en|de}.png.

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PAGES = ['index', 'article', 'projects', 'system'];
const THEMES = ['light', 'dark'];
const LANGS = ['en', 'de'];
const WIDTHS = [375, 1440];
const HEIGHT = 900;
const AXE_TAGS = ['wcag2a', 'wcag2aa'];
const NAME_RE = /^\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const BAD_TEXT_RE = /\bundefined\b|\bnull\b|\bNaN\b|\[object Object\]/;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
};

/** Checks that need no browser. Returns failure messages. */
function checkStructure(dir, name) {
  const failures = [];
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return [`${dir}: folder not found`];
  if (!NAME_RE.test(name)) failures.push(`folder name "${name}" does not match NN-<kebab-slug>`);
  for (const p of PAGES) if (!fs.existsSync(path.join(dir, `${p}.html`))) failures.push(`missing page ${p}.html`);
  const fontDir = path.join(dir, 'fonts');
  const fontFiles = fs.existsSync(fontDir) ? fs.readdirSync(fontDir) : [];
  if (!fs.existsSync(fontDir)) failures.push('missing fonts/ folder');
  else {
    if (!fontFiles.some((f) => f.toLowerCase().endsWith('.woff2'))) failures.push('fonts/ contains no .woff2 file');
    if (!fontFiles.some((f) => /^(LICENSE|OFL)/i.test(f))) failures.push('fonts/ contains no licence file (LICENSE* or OFL*)');
  }
  return failures;
}

/** Static file server for the folder that contains the preview (so ../shared and ../index.html resolve). */
function startServer(root) {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.join(root, urlPath);
    if (!file.startsWith(root)) {
      res.writeHead(403).end();
      return;
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) {
      res.writeHead(404).end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

/** Classifies a request URL: null if allowed, otherwise a failure message. */
function requestProblem(rawUrl, transport, ctx) {
  const url = new URL(rawUrl);
  if (['data:', 'blob:', 'about:'].includes(url.protocol)) return null;
  if (transport === 'file') {
    if (url.protocol !== 'file:') return `external request: ${rawUrl}`;
    const p = fileURLToPath(url);
    if (p === ctx.sharedContent || p.startsWith(ctx.dir + path.sep)) return null;
    return `request outside the preview folder: ${p}`;
  }
  if (url.origin !== ctx.origin) return `external request: ${rawUrl}`;
  const p = decodeURIComponent(url.pathname);
  if (p === '/shared/content.js' || p.startsWith(`/${ctx.name}/`)) return null;
  return `request outside the preview folder: ${p}`;
}

/** Returns html[lang] and html[data-theme]. */
const htmlState = (page) =>
  page.evaluate(() => ({ lang: document.documentElement.getAttribute('lang'), theme: document.documentElement.getAttribute('data-theme') }));

async function load(page, url) {
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready.then(() => true));
}

/** Visible text outside pre/code that looks like a rendering bug. */
const badVisibleText = (page, reSource) =>
  page.evaluate((src) => {
    const re = new RegExp(src);
    const hits = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const parent = n.parentElement;
      if (!parent || parent.closest('pre, code, script, style, noscript, template')) continue;
      if (!parent.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const m = n.textContent.match(re);
      if (m) hits.push(`"${m[0]}" in <${parent.tagName.toLowerCase()}>: "${n.textContent.trim().slice(0, 60)}"`);
    }
    return hits.slice(0, 3);
  }, reSource);

const sampleNoticeVisible = (page, lang) =>
  page.evaluate((l) => {
    const notice = window.SITE_CONTENT?.[l]?.sampleNotice;
    if (typeof notice !== 'string') return { notice: null, visible: false };
    const norm = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase();
    return { notice, visible: norm(document.body.innerText).includes(norm(notice)) };
  }, lang);

const horizontalOverflow = (page) =>
  page.evaluate(() => {
    const docEl = document.documentElement;
    const width = docEl.clientWidth;
    if (docEl.scrollWidth <= width) return null;
    const describe = (e) =>
      e.tagName.toLowerCase() + (e.id ? `#${e.id}` : '') + [...e.classList].map((c) => `.${c}`).join('');
    const offenders = [...document.body.querySelectorAll('*')]
      .filter((e) => e.getBoundingClientRect().right > width + 1)
      .filter((e) => ![...e.children].some((c) => c.getBoundingClientRect().right > width + 1))
      .slice(0, 3)
      .map((e) => `${describe(e)} (right edge ${Math.round(e.getBoundingClientRect().right)}px)`);
    return { scrollWidth: docEl.scrollWidth, width, offenders };
  });

/** Clicks the first visible element with the given data-action. Returns false if there is none. */
async function clickAction(page, action) {
  const target = page.locator(`[data-action="${action}"]`).filter({ visible: true }).first();
  if ((await target.count()) === 0) return false;
  await target.click();
  return true;
}

/** Runs all browser checks for one page over one transport. */
async function checkPage(browser, transport, pageName, ctx, fail) {
  const where = `[${transport}] ${pageName}.html`;
  const pageUrl = (p, query = '') => new URL(`${p}.html${query}`, ctx.base).href;
  const url = pageUrl(pageName);
  const nextPage = PAGES[(PAGES.indexOf(pageName) + 1) % PAGES.length];

  const context = await browser.newContext({ viewport: { width: 1440, height: HEIGHT }, colorScheme: 'light' });
  await context.route(/^https?:\/\//, (route) => {
    const problem = requestProblem(route.request().url(), transport, ctx);
    if (problem?.startsWith('external')) return route.abort('blockedbyclient');
    return route.continue();
  });
  const page = await context.newPage();
  page.on('request', (req) => {
    const problem = requestProblem(req.url(), transport, ctx);
    if (problem) fail(`${where}: ${problem}`);
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') fail(`${where}: console error: ${msg.text()}`);
  });
  page.on('pageerror', (err) => fail(`${where}: page error: ${err.message}`));

  try {
    // Defaults: lang en, theme from prefers-color-scheme.
    await load(page, url);
    let s = await htmlState(page);
    if (!LANGS.includes(s.lang)) fail(`${where}: html[lang] is "${s.lang}", expected en or de`);
    if (!THEMES.includes(s.theme)) fail(`${where}: html[data-theme] is "${s.theme}", expected light or dark`);
    if (s.lang !== 'en') fail(`${where}: default lang is "${s.lang}", expected en`);
    if (s.theme !== 'light') fail(`${where}: with prefers-color-scheme: light the theme is "${s.theme}"`);
    await page.emulateMedia({ colorScheme: 'dark' });
    await load(page, url);
    s = await htmlState(page);
    if (s.theme !== 'dark') fail(`${where}: with prefers-color-scheme: dark the theme is "${s.theme}"`);
    await page.emulateMedia({ colorScheme: 'light' });

    // Links to the other three pages and to ../index.html.
    await load(page, url);
    const norm = (u) => {
      const x = new URL(u);
      return x.protocol === 'file:' ? `file://${x.pathname}` : `${x.origin}${x.pathname}`;
    };
    const hrefs = new Set((await page.$$eval('a[href]', (as) => as.map((a) => a.href))).map(norm));
    for (const other of PAGES.filter((p) => p !== pageName)) {
      if (!hrefs.has(norm(pageUrl(other)))) fail(`${where}: no link to ${other}.html`);
    }
    if (!hrefs.has(norm(new URL('../index.html', ctx.base).href))) fail(`${where}: no link to ../index.html`);

    // Toggles flip the attributes, the choice persists across navigation.
    const hasLang = await clickAction(page, 'toggle-lang');
    if (!hasLang) fail(`${where}: no visible element with data-action="toggle-lang"`);
    const hasTheme = await clickAction(page, 'toggle-theme');
    if (!hasTheme) fail(`${where}: no visible element with data-action="toggle-theme"`);
    s = await htmlState(page);
    if (hasLang && s.lang !== 'de') fail(`${where}: toggle-lang did not switch html[lang] to de (is "${s.lang}")`);
    if (hasTheme && s.theme !== 'dark') fail(`${where}: toggle-theme did not switch html[data-theme] to dark (is "${s.theme}")`);
    await load(page, pageUrl(nextPage));
    s = await htmlState(page);
    if (hasLang && s.lang !== 'de') fail(`${where}: lang choice not kept after navigating to ${nextPage}.html (is "${s.lang}")`);
    if (hasTheme && s.theme !== 'dark') fail(`${where}: theme choice not kept after navigating to ${nextPage}.html (is "${s.theme}")`);
    const stored = await page.evaluate(() => ({ lang: localStorage.getItem('preview-lang'), theme: localStorage.getItem('preview-theme') }));
    if (hasLang && stored.lang !== 'de') fail(`${where}: localStorage preview-lang is ${JSON.stringify(stored.lang)}, expected "de"`);
    if (hasTheme && stored.theme !== 'dark') fail(`${where}: localStorage preview-theme is ${JSON.stringify(stored.theme)}, expected "dark"`);

    // Query params override stored state.
    await load(page, pageUrl(pageName, '?lang=en&theme=light'));
    s = await htmlState(page);
    if (s.lang !== 'en' || s.theme !== 'light') fail(`${where}: ?lang=en&theme=light did not override stored state (got ${s.lang}/${s.theme})`);
    await page.evaluate(() => localStorage.clear());
    await load(page, pageUrl(pageName, '?lang=de&theme=dark'));
    s = await htmlState(page);
    if (s.lang !== 'de' || s.theme !== 'dark') fail(`${where}: ?lang=de&theme=dark not honoured (got ${s.lang}/${s.theme})`);

    // Per theme and language: text, overflow, accessibility, screenshots.
    for (const theme of THEMES) {
      for (const lang of LANGS) {
        const variant = `${where} ${lang}/${theme}`;
        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: HEIGHT });
          await load(page, pageUrl(pageName, `?lang=${lang}&theme=${theme}`));
          if (width === 1440) {
            for (const hit of await badVisibleText(page, BAD_TEXT_RE.source)) fail(`${variant}: visible text ${hit}`);
            const n = await sampleNoticeVisible(page, lang);
            if (n.notice === null) fail(`${variant}: window.SITE_CONTENT.${lang}.sampleNotice not available`);
            else if (!n.visible) fail(`${variant}: sample notice "${n.notice}" not visible`);
            if (lang === 'en') {
              // preload: false stops axe from fetching stylesheets via XHR, which Chromium blocks on file://
              // and would surface as a console error of the checker rather than of the preview.
              const axe = await new AxeBuilder({ page }).withTags(AXE_TAGS).options({ preload: false }).analyze();
              for (const v of axe.violations) {
                const targets = v.nodes.slice(0, 3).map((nd) => nd.target.join(' ')).join(', ');
                fail(`${where} ${theme}: axe ${v.id} (${v.impact}): ${v.help} [${v.nodes.length}x: ${targets}]`);
              }
            }
          }
          if (width === 375 && lang === 'de') {
            const o = await horizontalOverflow(page);
            if (o) fail(`${variant}: horizontal scroll at 375px (scrollWidth ${o.scrollWidth}px > ${o.width}px); overflowing: ${o.offenders.join('; ') || 'unknown'}`);
          }
          if (transport === 'http') {
            await page.screenshot({ path: path.join(ctx.outDir, `${pageName}-${width}-${theme}-${lang}.png`), fullPage: true });
          }
        }
      }
    }
  } catch (err) {
    fail(`${where}: check aborted: ${err.message.split('\n')[0]}`);
  } finally {
    await context.close();
  }
}

export async function checkPreview(dirArg) {
  const dir = path.resolve(dirArg);
  const name = path.basename(dir);
  const failures = checkStructure(dir, name);
  const fail = (m) => {
    if (!failures.includes(m)) failures.push(m);
  };
  if (failures.some((f) => f.includes('folder not found') || f.startsWith('missing page'))) return { name, failures };

  const root = path.dirname(dir);
  const outDir = path.join(HERE, 'out', name);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  const server = await startServer(root);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  try {
    const transports = {
      file: { base: pathToFileURL(dir + path.sep).href },
      http: { base: `${origin}/${encodeURIComponent(name)}/` },
    };
    for (const [transport, t] of Object.entries(transports)) {
      const ctx = { ...t, dir, name, origin, outDir, sharedContent: path.join(root, 'shared', 'content.js') };
      for (const p of PAGES) await checkPage(browser, transport, p, ctx, fail);
    }
  } finally {
    await browser.close();
    server.close();
  }
  return { name, failures, outDir };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const dirArg = process.argv[2];
  if (!dirArg) {
    console.log('Usage: npm run check:preview -- previews/NN-<slug>');
    process.exit(2);
  }
  const { name, failures } = await checkPreview(dirArg);
  if (failures.length === 0) {
    console.log(`PASS ${name}`);
  } else {
    console.log(`FAIL ${name}`);
    for (const f of failures) console.log(`  - ${f}`);
    process.exitCode = 1;
  }
}
