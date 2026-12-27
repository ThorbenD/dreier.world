#!/usr/bin/env node
// Adds a 'sha256-…' source to the CSP script-src in <dist>/.htaccess for every
// inline executable <script> in <dist>/**/*.html. Run after `npm run build`.
// Usage: node tools/deploy/csp-hashes.mjs dist
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const htaccessPath = join(dist, '.htaccess');

/** @param {string} dir @returns {string[]} */
function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? htmlFiles(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : [],
  );
}

// Inline scripts only (no src); data blocks (JSON, JSON-LD) are not executed.
const INLINE = /<script(?![^>]*\bsrc=)(?![^>]*type="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/g;
const hashes = new Set();
for (const file of htmlFiles(dist)) {
  for (const m of readFileSync(file, 'utf8').matchAll(INLINE)) {
    if (m[1].trim()) hashes.add(`'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
  }
}

const htaccess = readFileSync(htaccessPath, 'utf8');
const directive = /script-src 'self'[^;"]*/;
if (!directive.test(htaccess)) {
  console.error(`csp-hashes: no "script-src 'self'" directive in ${htaccessPath}`);
  process.exit(1);
}
const updated = htaccess.replace(directive, (d) => [d.replace(/ 'sha256-[^']+'/g, ''), ...[...hashes].sort()].join(' '));
writeFileSync(htaccessPath, updated);
console.log(`csp-hashes: ${hashes.size} inline script hash(es) added to ${htaccessPath}`);
