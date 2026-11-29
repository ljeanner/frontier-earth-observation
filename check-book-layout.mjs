import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createBook } from './book-content.js';
import { createNotebookServer } from './server.mjs';

const { chromium } = await import(pathToFileURL(resolve(import.meta.dirname, '..', 'cinematic-preview', 'node_modules', 'playwright', 'index.mjs')));
const { pages } = createBook(JSON.parse(await readFile(new URL('./data/meridian.json', import.meta.url), 'utf8')));
const server = createNotebookServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}/book.html`;
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  await page.route('https://polite-tree-06ae32c10.3.azurestaticapps.net/intro/', route => route.fulfill({
    contentType: 'text/html', body: '<!doctype html><title>Opening film fixture</title><p>Opening film</p>',
  }));
  const errors = [];
  page.on('pageerror', failure => errors.push(failure.message));
  const viewports = JSON.parse(process.env.BOOK_VIEWPORTS ?? '[[1440,900],[1366,768],[1024,768],[800,1000],[390,844],[320,568],[844,390]]');
  const entries = process.env.BOOK_SECTIONS ? pages.filter(entry => process.env.BOOK_SECTIONS.split(',').includes(entry.id)) : pages;
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    let views = 0;
    for (const entry of entries) {
      await page.goto(`${base}#${entry.id}`);
      await page.waitForFunction(id => document.querySelector('#book')?.dataset.location === id, entry.id);
      await page.evaluate(async () => {
        await Promise.all([...document.images].map(image => image.decode().catch(() => {})));
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      const geometry = await page.evaluate(() => {
        const flow = document.querySelector('.page-flow');
        const book = document.querySelector('#book').getBoundingClientRect();
        const next = document.querySelector('#next').getBoundingClientRect();
        const style = getComputedStyle(flow);
        const gap = parseFloat(style.columnGap);
        const columns = Number(style.columnCount);
        const columnWidth = (flow.getBoundingClientRect().width - gap * (columns - 1)) / columns;
        return {
          overflow: document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1,
          inside: book.top >= 0 && book.bottom <= innerHeight && next.bottom <= innerHeight && next.right <= innerWidth,
          ratio: book.width / book.height,
          columns,
          count: Math.round((flow.scrollWidth + gap) / (columnWidth + gap)),
        };
      });
      assert.equal(geometry.overflow, false, `${entry.id}: ${width}×${height} viewport overflow`);
      assert.equal(geometry.inside, true, `${entry.id}: ${width}×${height} controls/book outside viewport`);
      assert.ok(Math.abs(geometry.ratio - (width <= 800 ? .75 : 1.5)) < .001, entry.id);
      const reached = new Set();
      let words;
      for (let offset = 0; offset < geometry.count; offset += geometry.columns) {
        if (offset > 0) {
          await page.locator('#next').click();
          await page.waitForFunction(id => document.querySelector('#book').dataset.location === id, `${entry.id}~${offset + 1}`);
        }
        words = await page.evaluate(() => {
          const flow = document.querySelector('.page-flow');
          const window = flow.parentElement.getBoundingClientRect();
          const walker = document.createTreeWalker(flow, NodeFilter.SHOW_TEXT);
          const result = [];
          let node;
          let index = 0;
          while ((node = walker.nextNode())) {
            const parent = node.parentElement;
            if (parent.closest('.definition-note,[data-mission-intro-status],[data-mission-intro-start]') || !parent.getClientRects().length || getComputedStyle(parent).visibility === 'hidden') continue;
            for (const match of node.textContent.matchAll(/\S+/g)) {
              const range = document.createRange();
              range.setStart(node, match.index);
              range.setEnd(node, match.index + match[0].length);
              const visible = [...range.getClientRects()].some(rect => rect.width > 0 && rect.left >= window.left - 2 && rect.right <= window.right + 2 && rect.top >= window.top - 2 && rect.bottom <= window.bottom + 2);
              result.push({ index: index++, text: match[0], visible });
            }
          }
          return result;
        });
        for (const word of words.filter(word => word.visible)) reached.add(word.index);
        views++;
      }
      const missing = words.filter(word => !reached.has(word.index));
      assert.deepEqual(missing.slice(0, 10), [], `${entry.id}: ${missing.length} unreadable words at ${width}×${height}`);
    }
    console.log(`${width}×${height}: ${views} reachable views; all rendered words and controls fit.`);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
