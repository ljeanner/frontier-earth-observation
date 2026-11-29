import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { compileAtticaTimeline, parseAtticaTimeline } from './compile-manuscript.mjs';
import { atticaTimeline, atticaTimelineSha256 } from './attica-timeline-data.js';
import { atticaChart, formatMinutes, atticaMaps, atticaReferences } from './attica-timeline.js';
import { createBook } from './book-content.js';

const markdown = await readFile(new URL('./content/attica-timeline-chapter.md', import.meta.url), 'utf8');
const data = JSON.parse(await readFile(new URL('./data/meridian.json', import.meta.url), 'utf8'));
const book = createBook(data);
const wildfire = book.pages.find(page => page.id === 'wildfire');
const archive = await readFile(new URL('./supporting-research.html', import.meta.url), 'utf8');
const html = archive.match(/<section class="sequence" id="historical-evidence">([\s\S]*?)(?=<section class="sequence"|<\/main>)/)?.[1];
assert.ok(html, 'Earlier historical research remains available for retained opening citations.');
assert.equal(book.pages.find(page => page.id === 'historical-evidence'), undefined);
const products = book.pages.find(page => page.id === 'operational-constraints');
const productHtml = products.left + products.right;
const plain = html => html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

test('preserves the approved Attica source and its narrative paragraphs in order', async () => {
  assert.equal(atticaTimelineSha256, createHash('sha256').update(markdown).digest('hex'));
  assert.equal(await readFile(new URL('./attica-timeline-data.js', import.meta.url), 'utf8'), compileAtticaTimeline(markdown));
  const narrative = [atticaTimeline.introduction, atticaTimeline.interpretation];
  assert.deepEqual(narrative.map(section => section.paragraphs.length), [3, 2]);
  const rendered = [...html.matchAll(/data-attica-copy="[^"]+">([\s\S]*?)<\/div>/g)]
    .map(([, copy]) => [...copy.matchAll(/<p>([\s\S]*?)<\/p>/g)].map(([, paragraph]) => plain(paragraph)));
  assert.deepEqual(rendered, narrative.map(section => section.paragraphs.map(paragraph => paragraph.replace(/\*\*/g, ''))));
  const positions = ['class="attica-history"', atticaTimeline.title, atticaTimeline.interpretation.title].map(value => html.indexOf(value));
  assert.ok(positions.every((position, index) => position >= 0 && (!index || position > positions[index - 1])));
  assert.doesNotMatch(html, /What If Meridian|AR-1842|data-evidence="synthetic"|data-mission-widget|supporting-landscape|The Attica request makes these constraints tangible/);
});

test('integer-minute intervals agree with the seven published timestamp pairs and requested totals', () => {
  // UTC timestamps checked against the four official CEMS situational reports.
  const timestamps = [
    ['2024-08-12T06:56Z', '2024-08-12T09:05Z', '2024-08-12T19:01Z'],
    ['2024-08-12T06:56Z', '2024-08-13T09:33Z', '2024-08-13T18:44Z'],
    ['2024-08-12T06:56Z', '2024-08-14T08:56Z', '2024-08-14T15:11Z'],
    ['2024-08-12T06:56Z', '2024-08-15T08:41Z', '2024-08-15T20:52Z'],
    ['2024-01-03T16:10Z', '2024-01-04T17:24Z', '2024-01-04T23:44Z'],
    ['2023-11-03T03:21Z', '2023-11-04T05:04Z', '2023-11-04T16:31Z'],
    ['2023-11-07T14:48Z', '2023-11-09T05:30Z', '2023-11-09T17:18Z'],
  ];
  const totals = ['12 h 05', '35 h 48', '56 h 15', '85 h 56', '31 h 34', '37 h 10', '50 h 30'];
  for (const [index, row] of atticaTimeline.rows.entries()) {
    const [activation, acquisition, publication] = timestamps[index].map(Date.parse);
    assert.equal(row.activationToAcquisitionMin, (acquisition - activation) / 60000);
    assert.equal(row.acquisitionToProductMin, (publication - acquisition) / 60000);
    const total = row.activationToAcquisitionMin + row.acquisitionToProductMin;
    assert.equal(formatMinutes(total), totals[index]);
    assert.equal(atticaTimeline.tableRows[index][3], totals[index]);
  }
  assert.throws(() => formatMinutes(1.5), /integer/);
  assert.throws(() => parseAtticaTimeline(markdown.replace('"activationToAcquisitionMin":129', '"activationToAcquisitionMin":129.5')), /integer-minute/);
});

test('keeps the earlier chronology in the research archive and product gallery beside instrument explanations', () => {
  const positions = [
    'look at a real emergency',
    'Why Copernicus Was Activated',
    'Driven by strong winds',
    'was asked to map the burned area',
    'CEMS activation record',
    'From the Request to the Published Maps',
    '12 August at 06:56 UTC',
  ].map(text => html.indexOf(text));
  assert.ok(positions.every((position, index) => position >= 0 && (!index || position > positions[index - 1])));
  assert.match(html, /Real case: Copernicus EMSR746/);
  assert.doesNotMatch(html, /class="attica-map-grid"/);
  assert.match(productHtml, /class="attica-map-grid"/);
  assert.doesNotMatch(wildfire.left + wildfire.right, /attica-chart|attica-map-grid/);
  assert.doesNotMatch(html, /before turning to a fictional Meridian mission/);
});

test('keeps optical and unrelated SAR groups, full caveats, accessible table and separate ICEYE source', () => {
  const chart = atticaChart();
  assert.equal((chart.match(/class="attica-chart-group"/g) ?? []).length, 2);
  assert.equal((chart.match(/class="attica-bar"/g) ?? []).length, 7);
  assert.equal((chart.match(/role="tooltip"/g) ?? []).length, 7);
  assert.equal((chart.match(/<th scope="row">/g) ?? []).length, 7);
  assert.ok(chart.includes(atticaTimeline.figureNote));
  assert.doesNotMatch(chart, /ICEYE|<img/);
  const references = archive.match(/<section class="sequence" id="references">([\s\S]*?)(?=<section class="sequence"|<\/main>)/)?.[1];
  assert.match(references, /not one of the four CEMS products/);
  assert.doesNotMatch(html, /Original map credits retained|supplied report/);
  assert.match(html, /ICEYE[\s\S]+not one of the four CEMS products; its tasking and delivery times are not public/);
  assert.equal(atticaMaps.length, 4);
  assert.equal(new Set(atticaReferences.map(([number]) => number)).size, atticaReferences.length);
});

test('retains the original historical maps and their credits, without modifying the imposed dataset', async () => {
  const provenance = JSON.parse(await readFile(new URL('./art/provenance.json', import.meta.url), 'utf8'));
  const maps = provenance.assets.filter(asset => asset.kind === 'historical-map');
  assert.equal(maps.length, 9);
  for (const asset of maps) {
    const original = await readFile(new URL(`./art/${asset.file}`, import.meta.url));
    assert.equal(createHash('sha256').update(original).digest('hex'), asset.originalSha256);
    assert.ok(asset.credit && asset.licence && asset.limit);
    assert.ok(productHtml.includes(asset.readingDerivative));
    assert.equal(book.pages.filter(page => `${page.left ?? ''}${page.right ?? ''}`.includes(`src="./art/${asset.readingDerivative}"`)).length, 1);
  }
  assert.equal(await readFile(new URL('./data/meridian.json', import.meta.url), 'utf8'), await readFile(new URL('../meridian-dataset.json', import.meta.url), 'utf8'));
});
