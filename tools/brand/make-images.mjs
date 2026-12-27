#!/usr/bin/env node
// Renders the favicon set and the default share image (look B, Fjord) into
// public/: favicon.svg, favicon.ico (32 px), apple-touch-icon.png (180 px)
// and og.png (1200x630, name and role from src/content/site/en.yaml).
// Uses only the self-hosted fonts. Re-run after the name or role changes:
//   node tools/brand/make-images.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const repo = fileURLToPath(new URL('../..', import.meta.url));
const pub = (f) => `${repo}public/${f}`;

// Fjord tokens (concepts/phase1/CHOICE.md).
const C = { bg: '#edf1f4', surface: '#f9fbfc', line: '#c9d3dc', fg: '#16212b', muted: '#4f5e6c', primary: '#0f5280', accent: '#a8401f', darkBg: '#131b22', darkFg: '#e3eaf0', darkAccent: '#ff9c7a' };

// A prompt chevron and caret on a dark tile: readable on light and dark tabs.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="7" fill="${C.darkBg}"/>
  <path d="M8.5 9.5 15 16l-6.5 6.5" fill="none" stroke="${C.darkAccent}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="17" y="20" width="7.5" height="3" rx="1.5" fill="${C.darkFg}"/>
</svg>
`;

const site = readFileSync(`${repo}src/content/site/en.yaml`, 'utf8');
const field = (k) => JSON.parse(new RegExp(`^${k}:\\s*(".*")\\s*$`, 'm').exec(site)?.[1] ?? '""');
const name = field('name');
const role = field('role');
// setContent pages cannot load file:// fonts; inline them.
const font = (f) => `url(data:font/woff2;base64,${readFileSync(pub(`fonts/${f}`)).toString('base64')})`;
const esc = (s) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

const og = `<!doctype html><html><head><style>
@font-face { font-family: Mono; src: ${font('atkynsonmono-nf-400.woff2')}; }
@font-face { font-family: Body; src: ${font('atkinson-hyperlegible-next-latin-700-normal.woff2')}; font-weight: 700; }
@font-face { font-family: Body; src: ${font('atkinson-hyperlegible-next-latin-400-normal.woff2')}; font-weight: 400; }
html, body { margin: 0; width: 1200px; height: 630px; background: ${C.bg}; }
.card { position: absolute; inset: 44px; padding: 64px 72px; box-sizing: border-box; background: ${C.surface}; border: 2px solid ${C.line}; border-radius: 28px; display: flex; flex-direction: column; }
.prompt { font: 32px Mono; color: ${C.muted}; }
.prompt b { font-weight: 400; color: ${C.primary}; } .prompt i { font-style: normal; color: ${C.accent}; }
h1 { margin: 52px 0 16px; font: 700 108px/1 Body; letter-spacing: -0.025em; color: ${C.fg}; }
p { margin: 0; max-width: 900px; font: 400 40px/1.3 Body; color: ${C.primary}; }
.foot { margin-top: auto; display: flex; align-items: center; gap: 18px; font: 30px Mono; color: ${C.muted}; }
.foot span { width: 56px; height: 8px; border-radius: 4px; background: ${C.accent}; }
</style></head><body><div class="card">
<div class="prompt"><b>~</b> <i>❯</i> whoami</div>
<h1>${esc(name)}</h1><p>${esc(role)}</p>
<div class="foot"><span></span>dreier.world</div>
</div></body></html>`;

function ico(png) {
  const head = Buffer.alloc(22);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2); // type: icon
  head.writeUInt16LE(1, 4); // one image
  head.writeUInt8(32, 6);
  head.writeUInt8(32, 7);
  head.writeUInt16LE(1, 10); // planes
  head.writeUInt16LE(32, 12); // bits per pixel
  head.writeUInt32LE(png.length, 14);
  head.writeUInt32LE(22, 18);
  return Buffer.concat([head, png]);
}

const browser = await chromium.launch();
const shot = async (html, width, height) => {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ omitBackground: true });
  await page.close();
  return png;
};
const icon = (size) => `<html><body style="margin:0">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`;

writeFileSync(pub('favicon.svg'), svg);
writeFileSync(pub('favicon.ico'), ico(await shot(icon(32), 32, 32)));
// Apple draws its own rounded corners and needs an opaque square.
writeFileSync(pub('apple-touch-icon.png'), await shot(icon(180).replace('rx="7"', 'rx="0"'), 180, 180));
writeFileSync(pub('og.png'), await shot(og, 1200, 630));
await browser.close();
console.log('wrote public/favicon.svg, favicon.ico, apple-touch-icon.png, og.png');
