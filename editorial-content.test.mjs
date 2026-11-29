import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createBook } from './book-content.js';
import { createEditorialContent, editorialParts } from './editorial-content.js';
import { assetBriefs, pendingAssetBriefs } from './editorial-assets.js';

const data = JSON.parse(await readFile(new URL('./data/meridian.json', import.meta.url), 'utf8'));

test('editorial presentation preserves every authored body and the original reading order', () => {
  const source = createBook(data);
  const editorial = createEditorialContent(data);
  const original = source.pages.filter(page => !page.contents);
  assert.deepEqual(editorial.sections.map(section => section.id), original.map(page => page.id));
  for (const [index, page] of original.entries()) {
    assert.equal(editorial.sections[index].left, page.left, page.id);
    assert.equal(editorial.sections[index].right, page.right, page.id);
  }
  const sequences = editorial.sections.filter(section => section.sequenceNumber);
  assert.equal(editorial.sequenceCount, sequences.length);
  assert.deepEqual(sequences.map(section => section.sequenceNumber), Array.from({ length: 18 }, (_, index) => index + 1));
  assert.deepEqual(sequences.slice(0, 8).map(section => section.id), ['industry', 'meet-meridian', 'wildfire', 'operational-latency', 'existing-architecture', 'operational-constraints', 'business-impact', 'business-case']);
  assert.deepEqual(editorialParts.flatMap(part => part.chapters), source.chapters.map(chapter => chapter.number));
  assert.ok(new Set(sequences.map(section => section.template)).size >= 5);
  assert.equal(sequences.find(section => section.id === 'existing-architecture').template, 'operations-explorer');
  assert.equal(sequences.find(section => section.id === 'operational-constraints').template, 'visual-comparison');
});

test('all displayed artwork has an inspected selection brief and retained provenance', async () => {
  const editorial = createEditorialContent(data);
  const used = new Set(editorial.sections.flatMap(section =>
    [...(section.left + section.right).matchAll(/<img[^>]+src="\.\/art\/([^"]+)"/g)].map(match => match[1])));
  const provenance = JSON.parse(await readFile(new URL('./art/provenance.json', import.meta.url), 'utf8'));
  for (const file of used) {
    const brief = assetBriefs.find(entry => entry.file === file);
    assert.ok(brief, file);
    for (const field of ['learningObjective', 'subject', 'composition', 'mandatoryVisibleElements', 'style', 'aspectRatio', 'caption', 'provenance', 'alt', 'limit', 'inspected']) assert.ok(brief[field], `${file}: ${field}`);
    assert.ok(provenance.assets.some(asset => asset.file === file || asset.readingDerivative === file), file);
  }
  assert.equal(assetBriefs.filter(brief => brief.kind === 'real-satellite-imagery').length, 4);
  assert.ok(pendingAssetBriefs.every(brief => brief.decision === 'missing-approved-asset' && brief.provenance && brief.limit));
});

test('three reading parts preserve the opening and replace the ending including its annexes', () => {
  const editorial = createEditorialContent(data);
  assert.deepEqual(editorial.readingPages.map(page => [page.id, page.sectionIds.length]), [
    ['part-1', 2], ['part-2', 6], ['part-3', 10],
  ]);
  const ids = editorial.readingPages.flatMap(page => page.sectionIds);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(ids, editorial.sections.filter(section => section.sequenceNumber).map(section => section.id));
  assert.equal(editorial.readingPages[2].title, 'The Doe Project');
  assert.equal(editorial.sections.find(section => section.id === 'technical-notes'), undefined);
  assert.deepEqual(editorial.readingPages.map(page => page.sectionIds[0]), ['industry', 'wildfire', 'introducing-doe']);
  assert.ok(!ids.includes('glossary') && !ids.includes('references') && !ids.includes('cover'));
});
