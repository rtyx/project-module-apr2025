/* eslint-env jest */
/* global expect */
/**
 * Shared test helpers to reduce duplication across script tests
 */

type Doc = {
  id: string;
  type: string;
  sourceId: number | string;
  lang: 'en' | 'de';
  chunk: string;
  section?: string;
  priority: number;
};
type BuildDocsFn = (input: unknown, lang: 'en' | 'de') => Promise<Array<Doc>>;

export async function assertArtworkDocsBothLanguages(
  buildArtworkDoc: BuildDocsFn,
  artwork: unknown
) {
  const enDocs = await buildArtworkDoc(artwork, 'en');
  const deDocs = await buildArtworkDoc(artwork, 'de');

  expect(enDocs.length).toBeGreaterThan(0);
  expect(deDocs.length).toBeGreaterThan(0);

  enDocs.forEach(doc => {
    expect(doc.lang).toBe('en');
    expect(doc.type).toBe('artwork');
    expect(typeof doc.sourceId).toBe('number');
  });

  deDocs.forEach(doc => {
    expect(doc.lang).toBe('de');
    expect(doc.type).toBe('artwork');
    expect(typeof doc.sourceId).toBe('number');
  });

  // Content should differ across languages in aggregate
  const enContent = enDocs.map(d => d.chunk).join(' ');
  const deContent = deDocs.map(d => d.chunk).join(' ');
  expect(enContent).not.toBe(deContent);

  return { enDocs, deDocs };
}

export async function assertPersonDocsBothLanguages(
  buildPersonDoc: BuildDocsFn,
  person: unknown
) {
  const enDocs = await buildPersonDoc(person, 'en');
  const deDocs = await buildPersonDoc(person, 'de');

  expect(enDocs.length).toBeGreaterThan(0);
  expect(deDocs.length).toBeGreaterThan(0);

  enDocs.forEach(doc => {
    expect(doc.lang).toBe('en');
    expect(doc.type).toBe('person');
    expect(typeof doc.sourceId).toBe('number');
  });

  deDocs.forEach(doc => {
    expect(doc.lang).toBe('de');
    expect(doc.type).toBe('person');
    expect(typeof doc.sourceId).toBe('number');
  });

  // Content should differ across languages in aggregate where possible
  const enContent = enDocs.map(d => d.chunk).join(' ');
  const deContent = deDocs.map(d => d.chunk).join(' ');
  expect(enContent).not.toBe(deContent);

  return { enDocs, deDocs };
}

export function assertUniqueIdsContainLang(
  enDocs: Array<{ id: string }>,
  deDocs: Array<{ id: string }>
) {
  const enIds = enDocs.map(d => d.id);
  const deIds = deDocs.map(d => d.id);

  expect(new Set(enIds).size).toBe(enIds.length);
  expect(new Set(deIds).size).toBe(deIds.length);

  enIds.forEach(id => {
    expect(deIds).not.toContain(id);
    expect(id).toContain('-en-');
  });
  deIds.forEach(id => {
    expect(enIds).not.toContain(id);
    expect(id).toContain('-de-');
  });
}
