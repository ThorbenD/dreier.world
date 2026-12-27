import { describe, expect, it } from 'vitest';
import { levenshtein, nearest } from '../../src/terminal/levenshtein';
import { buildFS } from '../../src/terminal/vfs';
import { tokenize } from '../../src/terminal/parse';
import { fixtures } from './fixtures';

describe('levenshtein', () => {
  it('computes edit distance', () => {
    expect(levenshtein('help', 'hlep')).toBe(2);
    expect(levenshtein('', 'abc')).toBe(3);
    expect(levenshtein('cv', 'cv')).toBe(0);
  });
  it('nearest returns the closest candidate within the limit', () => {
    expect(nearest('lss', ['ls', 'cat', 'help'], 2)).toBe('ls');
    expect(nearest('qqqqqq', ['ls', 'cat'], 2)).toBeUndefined();
  });
});

describe('tokenize', () => {
  it('splits on whitespace and respects quotes', () => {
    expect(tokenize('cat  "my file.md" x')).toEqual(['cat', 'my file.md', 'x']);
    expect(tokenize("echo 'a b")).toEqual(['echo', 'a b']);
    expect(tokenize('   ')).toEqual([]);
  });
});

describe('virtual fs', () => {
  const fs = buildFS(fixtures.en);
  it('has the home layout from the contract', () => {
    const names = fs.list('~')!.map((n) => n.name);
    expect(names).toEqual(expect.arrayContaining(['blog', 'projects', 'journey', 'cv', 'about.md', 'now.md', 'contact']));
  });
  it('resolves relative and absolute paths', () => {
    expect(fs.resolve('~/blog/../projects', '~')?.name).toBe('projects');
    expect(fs.resolve('projects/ledger-replay.md', '~')?.type).toBe('file');
    expect(fs.resolve('/home/guest/about.md', '~/blog')?.name).toBe('about.md');
    expect(fs.resolve('nope', '~')).toBeNull();
  });
  it('normalizes paths for display', () => {
    expect(fs.normalize('~/blog/..', '~')).toBe('~');
    expect(fs.normalize('blog', '~')).toBe('~/blog');
  });
});
