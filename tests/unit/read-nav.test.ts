import { describe, expect, it } from 'vitest';
import { currentState, neighbours, tagSlug } from '../../src/lib/read-nav';

describe('tagSlug', () => {
  it('lowercases and hyphenates', () => expect(tagSlug('Software Engineering')).toBe('software-engineering'));
  it('transliterates German umlauts and ß', () => expect(tagSlug('Über Größe')).toBe('ueber-groesse'));
  it('drops punctuation at the ends', () => expect(tagSlug(' AI/ML! ')).toBe('ai-ml'));
});

describe('neighbours', () => {
  const list = ['a', 'b', 'c'];
  it('returns the newer (previous in list) and older (next in list) item', () => expect(neighbours(list, 'b', (x) => x)).toEqual({ newer: 'a', older: 'c' }));
  it('has no newer item at the start', () => expect(neighbours(list, 'a', (x) => x)).toEqual({ newer: undefined, older: 'b' }));
  it('has no older item at the end', () => expect(neighbours(list, 'c', (x) => x)).toEqual({ newer: 'b', older: undefined }));
  it('returns nothing for an unknown key', () => expect(neighbours(list, 'z', (x) => x)).toEqual({ newer: undefined, older: undefined }));
});

describe('currentState', () => {
  it('is "page" on an exact match', () => expect(currentState('/read/blog/', '/read/blog/')).toBe('page'));
  it('is "true" below the section', () => expect(currentState('/read/blog/x/', '/read/blog/')).toBe('true'));
  it('is undefined elsewhere', () => expect(currentState('/read/cv/', '/read/blog/')).toBeUndefined());
  it('ignores a fragment in the href', () => expect(currentState('/read/about/', '/read/about/#contact')).toBeUndefined());
});
