import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { after, before, test } from 'node:test';
import { createNotebookServer } from './server.mjs';

let server;
let base;

before(async () => {
  server = createNotebookServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => { await new Promise(resolve => server.close(resolve)); });

test('serves the reader and local code with correct content types', async () => {
  for (const [file, type] of [['/', 'text/html'], ['/book.html', 'text/html'], ['/styles.css', 'text/css'], ['/tokens.css', 'text/css'], ['/editorial.css', 'text/css'], ['/editorial-reader.js', 'text/javascript'], ['/editorial-content.js', 'text/javascript'], ['/editorial-assets.js', 'text/javascript'], ['/reader.js', 'text/javascript'], ['/explorer-preview.js', 'text/javascript'], ['/book-content.js', 'text/javascript'], ['/data/meridian.json', 'application/json']]) {
    const response = await fetch(`${base}${file}`);
    assert.equal(response.status, 200);
    assert.ok(response.headers.get('content-type').startsWith(type));
    assert.ok((await response.text()).length > 100);
  }
});

test('serves the packaged Explorer entry and its relative runtime assets', async () => {
  const response = await fetch(`${base}/operator-explorer/`);
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Meridian constellation/);
  for (const [, path] of html.matchAll(/(?:src|href)="(\.\/assets\/[^"]+)"/g)) {
    const asset = await fetch(new URL(path, `${base}/operator-explorer/`));
    assert.equal(asset.status, 200, path);
    assert.ok(Number(asset.headers.get('content-length')) > 0);
  }
  const texture = await fetch(`${base}/operator-explorer/textures/earth-day.jpg`);
  assert.equal(texture.status, 200);
  assert.equal(texture.headers.get('content-type'), 'image/jpeg');
});

test('serves the replacement chapter and archived citation targets without exposing their compilers', async () => {
  for (const [file, type] of [
    ['doe-chapter-data.js', 'text/javascript'], ['doe-chapter-runtime.js', 'text/javascript'],
    ['doe-chapter.css', 'text/css'], ['supporting-research.html', 'text/html'],
  ]) {
    const response = await fetch(`${base}/${file}`);
    assert.equal(response.status, 200, file);
    assert.ok(response.headers.get('content-type').startsWith(type));
    assert.ok((await response.text()).length > 100);
  }
  for (const file of ['compile-doe-chapter.mjs', 'content/meridian-doe-project-part3.html']) {
    assert.equal((await fetch(`${base}/${file}`)).status, 404, file);
  }
});

test('serves the standalone interactive sections and keeps the combined preview private', async () => {
  for (const [file, title] of [
    ['doe-operational-latency.html', 'The Doe Project — Operational latency'],
    ['doe-business-impact.html', 'The Doe Project — Business impact'],
  ]) {
    const response = await fetch(`${base}/${file}`);
    assert.equal(response.status, 200, file);
    assert.ok(response.headers.get('content-type').startsWith('text/html'));
    const html = await response.text();
    assert.ok(html.includes(`<title>${title}</title>`), file);
    if (file === 'doe-business-impact.html') {
      assert.doesNotMatch(html, /Test the business case|Interactive financial model|id="waterfall"|data-preset/);
      assert.match(html, /What must be demonstrated/);
    }
  }
  assert.equal((await fetch(`${base}/doe-whitepaper-sections.html`)).status, 404);
});

test('serves the illustrated process enhancement', async () => {
  const response = await fetch(`${base}/process-illustrations.js`);
  assert.equal(response.status, 200);
  assert.ok(response.headers.get('content-type').startsWith('text/javascript'));
  assert.match(await response.text(), /export function enhanceProcessIllustrations/);
});

test('serves the replacement opening video and poster', async () => {
  for (const [file, type] of [['doe-opening-short.mp4', 'video/mp4'], ['doe-opening-short-poster.jpg', 'image/jpeg']]) {
    const response = await fetch(`${base}/art/${file}`, { method: 'HEAD' });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), type);
    assert.ok(Number(response.headers.get('content-length')) > 1000);
  }
  const range = await fetch(`${base}/art/doe-opening-short.mp4`, { headers: { Range: 'bytes=100-199' } });
  assert.equal(range.status, 206);
  assert.match(range.headers.get('content-range'), /^bytes 100-199\//);
  assert.equal((await range.arrayBuffer()).byteLength, 100);
  const invalid = await fetch(`${base}/art/doe-opening-short.mp4`, { headers: { Range: 'bytes=999999999-' } });
  assert.equal(invalid.status, 416);
});

test('serves the original opening GIF without modifying its bytes', async () => {
  const response = await fetch(`${base}/art/doe-opening-original.gif`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'image/gif');
  assert.equal(createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex'),
    '2c9b72eaf4024d0842bb4d5e80ef00c5b625b79503e4c385ef39df98048669e7');
});

test('all reused illustrations and their provenance are present', async () => {
  for (const file of ['earth-sketch.png', 'mission-control.webp', 'ground-station.webp', 'forest.webp', 'provenance.json']) {
    const response = await fetch(`${base}/art/${file}`);
    assert.equal(response.status, 200, file);
    assert.ok(Number(response.headers.get('content-length')) > 100);
  }
});

test('all generated drawings have accessible originals, reading derivatives and provenance', async () => {
  const provenance = await (await fetch(`${base}/art/provenance.json`)).json();
  const generated = provenance.assets.filter(asset => asset.assetId && asset.kind !== 'conceptual-animation');
  assert.equal(generated.length, 15);
  for (const asset of generated) {
    assert.match(asset.assetId, /^sha256:[a-f0-9]{64}$/);
    assert.ok(asset.limit);
    for (const file of [asset.file, asset.readingDerivative]) {
      const response = await fetch(`${base}/art/${file}`);
      assert.equal(response.status, 200, file);
      assert.ok(response.headers.get('content-type').startsWith('image/'), file);
      assert.ok(Number(response.headers.get('content-length')) > 10000, file);
    }
  }
});

test('does not expose server code, manifests or paths outside the app', async () => {
  for (const file of ['/server.mjs', '/sync-dataset.mjs', '/prepare-explorer.mjs', '/package.json', '/missing', '/art/%2e%2e%5cserver.mjs', '/art/%2e%2e%5c%2e%2e%5cmeridian-dataset.json', '/operator-explorer/%2e%2e%5cserver.mjs', '/operator-explorer/%2e%2e%5c%2e%2e%5cmeridian-dataset.json']) {
    assert.equal((await fetch(`${base}${file}`)).status, 404, file);
  }
});

test('real satellite images have accessible originals, derivatives and source rights', async () => {
  const provenance = await (await fetch(`${base}/art/provenance.json`)).json();
  const images = provenance.assets.filter(asset => asset.kind === 'real-satellite-imagery');
  assert.equal(images.length, 4);
  for (const asset of images) {
    assert.ok(asset.credit);
    assert.ok(asset.licence);
    assert.match(asset.source, /^https:\/\//);
    assert.match(asset.rightsSource, /^https:\/\/commons\.wikimedia\.org\//);
    const original = await fetch(`${base}/art/${asset.file}`);
    assert.equal(original.status, 200);
    assert.equal(original.headers.get('content-type'), asset.file.endsWith('.jpg') ? 'image/jpeg' : 'image/webp');
    assert.equal(createHash('sha256').update(Buffer.from(await original.arrayBuffer())).digest('hex'), asset.originalSha256);
    const derivative = await fetch(`${base}/art/${asset.readingDerivative}`);
    assert.equal(derivative.status, 200);
    assert.equal(derivative.headers.get('content-type'), 'image/webp');
    assert.ok(Number(derivative.headers.get('content-length')) > 10000);
  }
});

test('supports HEAD and rejects writes and malformed paths', async () => {
  const head = await fetch(base, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  const post = await fetch(base, { method: 'POST' });
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('allow'), 'GET, HEAD');
  assert.equal((await fetch(`${base}/%E0%A4%A`)).status, 400);
});
