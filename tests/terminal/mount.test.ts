// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { mountTerminal } from '../../src/terminal/mount';
import { fixtures } from './fixtures';

function page(lang: string, json: string) {
  document.body.innerHTML = `
    <main><div id="terminal-root" data-lang="${lang}"><h1>Thorben Dreier</h1><a href="/read/cv/">CV</a></div></main>
    <script type="application/json" id="content-index">${json}</script>`;
}

describe('mount', () => {
  it('mounts over the server-rendered content using the inline index', () => {
    page('de', JSON.stringify(fixtures.de));
    const term = mountTerminal(document, { reducedMotion: true });
    expect(term).not.toBeNull();
    const root = document.getElementById('terminal-root')!;
    expect(root.querySelector('input.term-input')).not.toBeNull();
    expect(root.querySelector('a.term-readmode')?.textContent).toContain('Lesemodus');
    expect(root.querySelector('.term-ssr')?.hasAttribute('hidden')).toBe(true);
  });

  it('leaves the server-rendered page alone when the index is broken', () => {
    page('en', '{not json');
    expect(mountTerminal(document, { reducedMotion: true })).toBeNull();
    expect(document.querySelector('input.term-input')).toBeNull();
    expect(document.querySelector('#terminal-root h1')?.textContent).toBe('Thorben Dreier');
  });

  it('does nothing without a root element', () => {
    document.body.innerHTML = '';
    expect(mountTerminal(document)).toBeNull();
  });
});
