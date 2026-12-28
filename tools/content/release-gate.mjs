#!/usr/bin/env node
// Release gate: refuses to ship while the legal pages still contain placeholders
// or the imprint has no contact e-mail (§ 5 DDG / § 18 MStV).
// The postal address is opt-in for now: REQUIRE_IMPRINT_ADDRESS=1 also demands
// a German postal code and town in the imprint (see docs/deploy.md).
// Runs on the built site: node tools/content/release-gate.mjs [distDir]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const LEGAL_PAGES = ['read/imprint/index.html', 'read/privacy/index.html'];

const PATTERNS = [
  /\[[^\]]*(FEHLT|folgt|Platzhalter|placeholder|TODO)[^\]]*\]/i,
  /Platzhalter|placeholder/i,
];
const EMAIL = /[\w.+-]+@[\w-]+(\.[\w-]+)*\.[a-z]{2,}/i;
/** A German postal address line: five-digit postal code followed by a town. */
const POSTAL = /\b\d{5}\s+\p{Lu}[\p{L}.\- ]+/u;

/** Visible text of an HTML document, roughly: scripts, styles and tags removed. */
export function htmlText(html) {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ');
}

/**
 * Problems that block a release for one legal page; empty when it is ready.
 * @param {{ requireAddress?: boolean }} [opts]
 */
export function pageProblems(file, html, opts = {}) {
  const text = htmlText(html);
  const problems = [];
  for (const re of PATTERNS) {
    const m = text.match(re);
    if (m) problems.push(`${file}: placeholder "${m[0]}"`);
  }
  if (file.includes('imprint') && !EMAIL.test(text)) problems.push(`${file}: no contact e-mail address`);
  if (file.includes('imprint') && opts.requireAddress && !POSTAL.test(text)) problems.push(`${file}: no postal address (REQUIRE_IMPRINT_ADDRESS=1)`);
  return problems;
}

/** @param {{ requireAddress?: boolean }} [opts] */
export function releaseProblems(dist, opts = {}) {
  return LEGAL_PAGES.flatMap((file) => {
    const p = path.join(dist, file);
    if (!fs.existsSync(p)) return [`${file}: missing from the build`];
    return pageProblems(file, fs.readFileSync(p, 'utf8'), opts);
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dist = path.resolve(process.argv[2] ?? 'dist');
  const problems = releaseProblems(dist, { requireAddress: process.env.REQUIRE_IMPRINT_ADDRESS === '1' });
  if (problems.length) {
    console.error('Release gate failed: the legal pages are not ready for go-live.');
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log('Release gate passed: legal pages contain no placeholders.');
}
