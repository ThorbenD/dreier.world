import { describe, expect, it } from 'vitest';
import { toPlainText } from '../../src/lib/content-index/plaintext';

describe('toPlainText', () => {
  it('drops heading markers but keeps heading text', () => {
    expect(toPlainText('## Custody is a policy problem')).toBe('Custody is a policy problem');
  });

  it('removes emphasis and inline code markers', () => {
    expect(toPlainText('This is **bold**, _italic_ and `code`.')).toBe('This is bold, italic and code.');
  });

  it('keeps link labels and drops link targets', () => {
    expect(toPlainText('See [the whitepaper](https://bitcoin.org/bitcoin.pdf).')).toBe('See the whitepaper.');
  });

  it('keeps images as their alt text', () => {
    expect(toPlainText('![A diagram](/img/a.png)')).toBe('A diagram');
  });

  it('keeps fenced code content without the fences', () => {
    expect(toPlainText('```ts\nconst a = 1;\n```')).toBe('const a = 1;');
  });

  it('normalises list markers and blockquotes', () => {
    expect(toPlainText('* one\n+ two\n1. three\n> quoted')).toBe('- one\n- two\n- three\nquoted');
  });

  it('keeps paragraphs separated by one blank line', () => {
    expect(toPlainText('First.\n\n\n\nSecond.')).toBe('First.\n\nSecond.');
  });

  it('strips raw HTML tags', () => {
    expect(toPlainText('<aside>Note</aside>')).toBe('Note');
  });
});
