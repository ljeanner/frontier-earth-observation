import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createNotebookServer } from './server.mjs';
import { createBook } from './book-content.js';

const { chromium } = await import(pathToFileURL(resolve(import.meta.dirname, '..', 'cinematic-preview', 'node_modules', 'playwright', 'index.mjs')));
const source = createBook(JSON.parse(await readFile(new URL('./data/meridian.json', import.meta.url), 'utf8')));
const server = createNotebookServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const output = process.env.UX_CAPTURE_DIR;
if (output) await mkdir(output, { recursive: true });
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  page.on('pageerror', failure => errors.push(failure.message));
  const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const navigate = async id => {
    await page.goto(`${base}/#${id}`);
    await page.waitForFunction(() => document.querySelector('#reading-content')?.dataset.ready === 'true');
    await settle();
  };
  const jump = async id => {
    await page.locator('#contents-button').click();
    await page.locator(`#navigation [data-page="${id}"]`).click();
    await page.waitForFunction(id => document.querySelector('#reading-content').dataset.location === id, id);
    assert.equal(await page.locator('#contents-button').getAttribute('aria-expanded'), 'false');
  };
  const range = (locator, value) => locator.evaluate((input, value) => {
    input.value = String(value); input.dispatchEvent(new Event('input', { bubbles: true }));
  }, value);
  const capture = async name => {
    if (output) await page.screenshot({ path: resolve(output, `${name}.png`) });
  };
  await navigate('industry');
  assert.equal(await page.title(), 'The Doe Project — Agentic Earth-Observation Tasking and Downlink for Space Operator');
  assert.equal(await page.locator('meta[name="author"]').getAttribute('content'), 'Lucile Jeanneret');
  assert.equal(await page.locator('.part-page').count(), 4);
  assert.deepEqual(await page.locator('.part-page').evaluateAll(parts => parts.map(part => part.querySelectorAll('.sequence').length)), [2, 4, 7, 1]);
  assert.deepEqual(await page.locator('.part-page .sequence-heading').allTextContents(), source.pages.filter(page => page.type === 'chapter').map(page => page.title));
  assert.equal(await page.locator('#reading-content h1').count(), 1);
  assert.equal(await page.locator('#part-navigation').count(), 1);
  assert.equal(await page.locator('.sequence-next,.process-map,.mission-journey,#customer-request,#mission-debrief').count(), 0);
  assert.deepEqual(await page.locator('.doe-vignette').evaluateAll(figures => figures.map(figure => figure.closest('.sequence').id)), ['business-case', 'introducing-doe', 'accelerator']);
  const missing = await page.evaluate(pages => {
    const parser = new DOMParser();
    const normalize = value => value.replace(/\s+/g, '');
    const missing = [];
    for (const original of pages.filter(page => !page.contents)) {
      const live = document.getElementById(original.id);
      const doc = parser.parseFromString(original.left + original.right, 'text/html');
      for (const block of doc.querySelectorAll('p,td,dd,figcaption')) {
        if (block.closest('.mission-widget') || block.matches('#definition-count,[data-mission-intro-status]')) continue;
        if (!normalize(live.textContent).includes(normalize(block.textContent))) missing.push(`${original.id}: ${block.textContent}`);
      }
      for (const image of doc.querySelectorAll('img'))
        if (![...live.querySelectorAll('img')].some(candidate => candidate.getAttribute('src') === image.getAttribute('src') && candidate.alt === image.alt)) missing.push(`${original.id}: ${image.alt}`);
    }
    return missing;
  }, source.pages);
  assert.deepEqual(missing, [], 'all source prose, tables, captions and image alternatives survive composition');
  await page.locator('#contents-button').click();
  for (let count = 0; count < 5; count++) await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => Boolean(document.activeElement.closest('#contents-drawer'))), true);
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'contents-button');
  await page.locator('#industry').focus();
  await page.keyboard.press('ArrowRight');
  await settle();
  assert.equal(await page.locator('#reading-content').getAttribute('data-location'), 'meet-meridian');
  await page.goBack(); await settle();
  assert.equal(await page.locator('#reading-content').getAttribute('data-location'), 'industry');
  await page.goForward(); await settle();
  assert.equal(await page.locator('#reading-content').getAttribute('data-location'), 'meet-meridian');
  for (const [part, first] of [['part-1', 'industry'], ['part-2', 'wildfire'], ['part-3', 'introducing-doe'], ['part-4', 'accelerator']]) {
    await page.locator(`#part-navigation [href="#${part}"]`).click();
    await settle();
    assert.equal(await page.locator('#reading-content').getAttribute('data-page'), part);
    assert.equal(await page.locator(`#${first}`).isVisible(), true);
    assert.equal(await page.locator('.part-page:visible').count(), 4);
  }
  await navigate('industry');
  await page.locator('#bookmark').click();
  assert.equal(await page.locator('#bookmark').getAttribute('aria-pressed'), 'true');
  await jump('business-case');
  await page.locator('#saved-page').click(); await settle();
  assert.equal(await page.locator('#reading-content').getAttribute('data-location'), 'industry');
  await page.locator('#bookmark').click();

  await jump('operational-constraints');
  const cloud = page.locator('[data-cloud-control]');
  await range(cloud, 0);
  assert.equal(await page.locator('.cloud-control output').textContent(), '0%');
  const comparison = await page.locator('.comparison-plate').evaluate(plate => ({
    images: [...plate.querySelectorAll('img')].map(image => image.src),
    opacity: getComputedStyle(plate.querySelector('.simulated-cloud')).opacity,
  }));
  assert.equal(comparison.images[0], comparison.images[1]);
  assert.equal(comparison.opacity, '0');
  assert.equal(await page.locator('.sensor-plate .simulated-cloud').count(), 0);
  await page.locator('.sensor-plate [data-inspect]').first().click();
  assert.match(await page.locator('#inspected-image').getAttribute('src'), /sentinel-2-rome-2023-original\.webp$/);
  await range(page.locator('[data-image-scale]'), 200);
  assert.equal(await page.locator('#inspected-image').evaluate(image => image.style.width), '200%');
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.activeElement.hasAttribute('data-inspect')), true);
  await jump('target-architecture');
  await range(page.locator('#target-architecture [data-diagram-scale]'), 150);
  assert.equal(await page.locator('#target-architecture .diagram-board').evaluate(board => getComputedStyle(board).zoom), '1.5');
  await page.locator('#target-architecture [data-system="1"]').click();
  assert.match(await page.locator('#system-detail').innerText(), /SharePoint|procedures/);
  await page.locator('#target-architecture [data-diagram-reset]').click();

  await jump('trailer');
  await page.waitForFunction(() => document.querySelector('.mission-intro-slot').dataset.state === 'ready');
  assert.match(await page.locator('.mission-intro-slot>img').getAttribute('src'), /doe-opening-original\.gif$/);
  assert.equal(await page.locator('.mission-intro-slot>img').evaluate(image => image.naturalWidth), 640);
  await jump('industry');
  await page.waitForFunction(() => !document.querySelector('.mission-intro-slot>img'));
  await jump('wildfire');
  const hosted = page.locator('#wildfire .explorer-slot');
  await hosted.scrollIntoViewIfNeeded();
  await hosted.locator('iframe').waitFor();
  assert.match(await hosted.locator('iframe').getAttribute('src'), /\?demo=1$/);
  assert.equal(await hosted.locator('.explorer-poster').count(), 0);
  await jump('operational-constraints');
  const fullExplorer = page.locator('#operational-constraints .explorer-open');
  assert.equal(await page.locator('#operational-constraints .explorer-slot').count(), 0);
  assert.equal(await fullExplorer.isVisible(), true);
  assert.match(await fullExplorer.getAttribute('href'), /^https:\/\//);
  await jump('industry');
  await page.waitForFunction(() => document.querySelectorAll('.explorer-slot iframe').length === 0);

  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const id of ['industry', 'meet-meridian', 'wildfire', 'existing-architecture', 'operational-constraints', 'agent-responsibilities', 'building-with-foundry', 'target-architecture', 'accelerator']) {
      await jump(id);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${id} at ${width}px`);
    }
    await capture(`editorial-${width}`);
  }
  await navigate('definitions~3');
  assert.equal(await page.locator('#reading-content').getAttribute('data-location'), 'glossary');
  await page.locator('#definition-search').fill('latency');
  assert.match(await page.locator('#definition-results').innerText(), /Latency/);
  const before = await page.evaluate(() => ({ hash: location.hash, top: scrollY }));
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.part-page:visible').count(), 4);
  assert.equal(await page.locator('.operation-stage:visible').count(), 7);
  assert.equal(await page.locator('.agent-access-panel:visible').count(), 5);
  assert.equal(await page.locator('#historical-evidence .attica-bar:visible').count(), 7);
  assert.equal(await page.locator('#definition-results dt').count(), 25);
  assert.equal(await page.locator('iframe').count(), 0);
  await page.emulateMedia({ media: 'screen' });
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  await settle();
  assert.equal(new URL(page.url()).hash, before.hash);
  assert.ok(Math.abs(await page.evaluate(() => scrollY) - before.top) <= 1);
  assert.ok(await page.locator('#definition-results dt').count() < 25);
  assert.equal(await page.locator('.operation-stage:visible').count(), 1);
  if (output) await page.pdf({ path: resolve(output, 'editorial-complete-paper.pdf'), preferCSSPageSize: true, printBackground: true });
  await page.goto(`${base}/?view=book#industry`);
  await page.waitForURL('**/book.html#industry');
  await page.waitForFunction(() => document.querySelector('#book')?.dataset.location === 'industry');
  assert.deepEqual(errors, []);
  console.log('Four-part composition, source preservation, navigation, media, diagrams, glossary, responsive geometry, print and book entry passed.');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
