import { describe, expect, it } from 'vitest';
import { build } from 'vite';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

const BUDGET = 120 * 1024; // plan: total JS for / ≤ 120 KB gzip

describe('terminal bundle', () => {
  it('stays within the JS budget (minified + gzip)', async () => {
    const result = await build({
      configFile: false,
      logLevel: 'silent',
      build: {
        write: false,
        minify: true,
        lib: { entry: fileURLToPath(new URL('../../src/terminal/mount.ts', import.meta.url)), formats: ['es'], fileName: 'mount' },
      },
    });
    const outputs = (Array.isArray(result) ? result : [result]).flatMap((r) => ('output' in r ? r.output : []));
    const js = outputs.filter((o) => o.type === 'chunk').map((o) => (o.type === 'chunk' ? o.code : ''));
    const gz = js.reduce((n, code) => n + gzipSync(code).length, 0);
    const raw = js.reduce((n, code) => n + code.length, 0);
    console.info(`terminal bundle: ${raw} B minified, ${gz} B gzip`);
    expect(gz).toBeGreaterThan(0);
    expect(gz).toBeLessThanOrEqual(BUDGET);
  }, 60_000);
});
