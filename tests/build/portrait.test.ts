import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { assertBuilt, DIST, html, htmlFiles, read } from './helpers';

beforeAll(assertBuilt);

const MODES = ['light', 'dark'] as const;
const FILES = MODES.flatMap((m) => [480, 896].flatMap((w) => ['avif', 'webp', 'jpg'].map((ext) => `images/thorben-dreier-${m}-${w}.${ext}`)));

/** All CSS the about page uses: built stylesheets plus styles Astro inlined. */
const css = () =>
  [
    ...fs
      .readdirSync(path.join(DIST, '_astro'))
      .filter((f) => f.endsWith('.css'))
      .map((f) => read(`_astro/${f}`)),
    ...html('read/about/index.html').querySelectorAll('style').map((e) => e.textContent),
  ].join('\n');

describe('about portrait (one per colour mode)', () => {
  it.each(['read/about/index.html', 'de/read/about/index.html'])('%s has exactly one labelled portrait and no <img> for it', (file) => {
    const doc = html(file);
    const portraits = doc.querySelectorAll('[data-portrait]');
    expect(portraits).toHaveLength(1);
    expect(portraits[0]!.getAttribute('role')).toBe('img');
    expect(portraits[0]!.getAttribute('aria-label')).toMatch(/Thorben Dreier/);
    // An <img>/<source> would be fetched regardless of the mode.
    const srcs = doc.querySelectorAll('img, source').map((e) => `${e.getAttribute('src') ?? ''} ${e.getAttribute('srcset') ?? ''}`);
    expect(srcs.filter((s) => s.includes('thorben-dreier'))).toEqual([]);
  });

  it('the portrait appears only on the about pages', () => {
    const others = htmlFiles().filter((f) => !/read\/about\//.test(f));
    for (const f of others) expect(html(f).querySelector('[data-portrait]'), f).toBeNull();
  });

  it.each(FILES)('%s is built', (f) => {
    expect(fs.existsSync(path.join(DIST, f)), f).toBe(true);
  });

  it.each(FILES)('%s carries no EXIF, XMP or GPS metadata', (f) => {
    const bytes = fs.readFileSync(path.join(DIST, f));
    const text = bytes.toString('latin1');
    expect(text).not.toMatch(/Exif\0\0|EXIF|<x:xmpmeta|http:\/\/ns\.adobe\.com\/xap|GPS/);
  });

  it('the stylesheet switches the portrait with data-mode and prefers-color-scheme', () => {
    const all = css();
    expect(all).toMatch(/thorben-dreier-light-480\.avif/);
    expect(all).toMatch(/thorben-dreier-dark-480\.avif/);
    expect(all).toMatch(/\[data-mode=["']?dark["']?\][^{]*\[data-portrait\]/);
    expect(all).toMatch(/prefers-color-scheme:\s*dark/);
  });

  it('the old single-mode portrait files are gone', () => {
    expect(fs.existsSync(path.join(DIST, 'images/thorben-dreier-480.jpg'))).toBe(false);
  });
});
