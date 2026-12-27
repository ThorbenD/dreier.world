import { describe, expect, it } from 'vitest';
import { homeUrl, readUrl, otherLang, absoluteUrl } from '../../src/lib/urls';

describe('url helpers', () => {
  it('builds reading-mode urls per language with trailing slash', () => {
    expect(readUrl('en')).toBe('/read/');
    expect(readUrl('en', 'blog/x')).toBe('/read/blog/x/');
    expect(readUrl('de', 'cv')).toBe('/de/read/cv/');
  });

  it('builds home urls', () => {
    expect(homeUrl('en')).toBe('/');
    expect(homeUrl('de')).toBe('/de/');
  });

  it('flips the language', () => {
    expect(otherLang('en')).toBe('de');
    expect(otherLang('de')).toBe('en');
  });

  it('makes absolute urls on the site origin', () => {
    expect(absoluteUrl('/read/cv/')).toBe('https://dreier.world/read/cv/');
  });
});
