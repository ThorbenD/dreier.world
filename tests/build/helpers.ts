import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { parse, type HTMLElement } from 'node-html-parser';

export const DIST = path.resolve('dist');
export const ORIGIN = 'https://dreier.world';

export function assertBuilt(): void {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) {
    throw new Error('dist/ is missing: run `npm run build` before `npm test`.');
  }
}

export function read(rel: string): string {
  return fs.readFileSync(path.join(DIST, rel), 'utf8');
}

export function html(rel: string): HTMLElement {
  return parse(read(rel));
}

export function exists(rel: string): boolean {
  return fs.existsSync(path.join(DIST, rel));
}

/** All built HTML files, as paths relative to dist/. */
export function htmlFiles(dir = ''): string[] {
  const out: string[] = [];
  const walk = (rel: string) => {
    for (const entry of fs.readdirSync(path.join(DIST, rel), { withFileTypes: true })) {
      const child = path.posix.join(rel, entry.name);
      if (entry.isDirectory()) walk(child);
      else if (entry.name.endsWith('.html')) out.push(child);
    }
  };
  walk(dir);
  return out.sort();
}

/** URL path of a built directory-format page: read/cv/index.html -> /read/cv/ */
export function urlOf(file: string): string {
  return '/' + file.replace(/index\.html$/, '');
}

export function hrefs(doc: HTMLElement): string[] {
  return doc.querySelectorAll('a[href]').map((a) => a.getAttribute('href') ?? '');
}

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.wasm': 'application/wasm', '.xml': 'application/xml',
};

export interface DistServer {
  base: string;
  close(): Promise<void>;
}

/** Minimal static server for dist/ (directory-format pages, 404 otherwise). */
export async function serveDist(): Promise<DistServer> {
  const server = http.createServer((req, res) => {
    let rel = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.join(DIST, rel);
    if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  return {
    base: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () => new Promise<void>((r) => server.close(() => r())),
  };
}
