import { describe, expect, it } from 'vitest';
import { pageProblems } from '../../tools/content/release-gate.mjs';

const page = (body: string) => `<html><head><style>.a{}</style></head><body><main>${body}</main></body></html>`;

describe('release gate', () => {
  it('blocks an imprint with the address placeholder', () => {
    const html = page('<p>Thorben Dreier<br>[ZUSTELLADRESSE FEHLT: c/o-Adresse eintragen]</p><p>E-Mail: contact@dreier.world</p>');
    expect(pageProblems('read/imprint/index.html', html)).not.toEqual([]);
  });

  it('blocks a page marked as placeholder', () => {
    expect(pageProblems('read/privacy/index.html', page('<p><em>Platzhalter: folgt</em></p>'))).not.toEqual([]);
  });

  it('blocks an imprint without an e-mail address', () => {
    expect(pageProblems('read/imprint/index.html', page('<p>Thorben Dreier, Musterstraße 1, 12345 Musterstadt</p>'))).not.toEqual([]);
  });

  it('passes an imprint with name and e-mail but no postal address by default', () => {
    const html = page('<p>Thorben Dreier</p><p>E-Mail: contact@dreier.world</p>');
    expect(pageProblems('read/imprint/index.html', html)).toEqual([]);
  });

  it('with requireAddress, blocks an imprint without a postal address', () => {
    const html = page('<p>Thorben Dreier</p><p>E-Mail: contact@dreier.world</p>');
    expect(pageProblems('read/imprint/index.html', html, { requireAddress: true })).not.toEqual([]);
  });

  it('with requireAddress, passes an imprint with a postal address', () => {
    const html = page('<p>Thorben Dreier<br>c/o Service GmbH, Musterstraße 1, 12345 Musterstadt</p><p>E-Mail: contact@dreier.world</p>');
    expect(pageProblems('read/imprint/index.html', html, { requireAddress: true })).toEqual([]);
  });

  it('passes a complete imprint', () => {
    const html = page('<p>Thorben Dreier<br>c/o Service GmbH, Musterstraße 1, 12345 Musterstadt</p><p>E-Mail: contact@dreier.world</p>');
    expect(pageProblems('read/imprint/index.html', html)).toEqual([]);
  });
});
