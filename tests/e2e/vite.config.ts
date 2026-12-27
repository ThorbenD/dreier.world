/*
 * Fixture server for terminal e2e tests until Task 1's Astro pages exist:
 * serves tests/e2e/fixture/{index,de/index}.html with the fixture content
 * index inlined exactly like the home pages will do it.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const repo = fileURLToPath(new URL('../..', import.meta.url));

function inlineIndex(lang: string): string {
  const json = readFileSync(resolve(repo, `src/terminal/fixtures/index.${lang}.json`), 'utf8');
  return `<script type="application/json" id="content-index">${json.replace(/</g, '\\u003c')}</script>`;
}

export default defineConfig({
  root: resolve(repo, 'tests/e2e/fixture'),
  resolve: { alias: [{ find: /^\/src\//, replacement: resolve(repo, 'src') + '/' }] },
  server: { fs: { allow: [repo] } },
  plugins: [
    {
      name: 'inline-content-index',
      transformIndexHtml: (html) => html.replace(/<!--CONTENT_INDEX:(en|de)-->/, (_m, lang: string) => inlineIndex(lang)),
    },
  ],
  build: {
    outDir: resolve(repo, 'tests/e2e/.out'),
    emptyOutDir: true,
    rollupOptions: { input: { en: resolve(repo, 'tests/e2e/fixture/index.html'), de: resolve(repo, 'tests/e2e/fixture/de/index.html') } },
  },
});
