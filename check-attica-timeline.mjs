import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createNotebookServer } from './server.mjs';
import { atticaTimeline } from './attica-timeline-data.js';

const { chromium } = await import(pathToFileURL(resolve(import.meta.dirname, '..', 'cinematic-preview', 'node_modules', 'playwright', 'index.mjs')));
const server = createNotebookServer();
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch();
const output = process.env.UX_CAPTURE_DIR;
if (output) await mkdir(output, { recursive: true });
const errors = [];
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  for (const width of [1440, 1024, 768, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(`http://127.0.0.1:${server.address().port}/#historical-evidence`);
    await page.waitForFunction(() => document.querySelector('#reading-content')?.dataset.ready === 'true');
    const chart = page.locator('#historical-evidence .attica-chart');
    assert.equal(await page.locator(`#${await chart.getAttribute('aria-labelledby')}`).textContent(), atticaTimeline.chartTitle);
    assert.equal(await chart.locator('.attica-chart-group').count(), 2);
    assert.equal(await chart.locator('.attica-bar').count(), 7);
    assert.equal(await page.locator('#operational-constraints .attica-map').count(), 9);
    const paragraphs = await page.locator('[data-attica-copy]').evaluateAll(copies => copies.map(copy =>
      [...copy.querySelectorAll('p')].map(paragraph => paragraph.textContent)));
    assert.deepEqual(paragraphs, [atticaTimeline.introduction, atticaTimeline.interpretation].map(section =>
      section.paragraphs.map(paragraph => paragraph.replace(/\*\*/g, ''))));
    const measured = await chart.locator('.attica-chart-row').evaluateAll(rows => rows.map(row => {
      const track = row.querySelector('.attica-track').getBoundingClientRect();
      const plotWidth = track.width - parseFloat(getComputedStyle(row.querySelector('.attica-track')).borderRightWidth);
      const [blue, amber] = [...row.querySelectorAll('.attica-segment')].map(segment => segment.getBoundingClientRect());
      const total = row.querySelector('.attica-total').getBoundingClientRect();
      const button = row.querySelector('button').getBoundingClientRect();
      return {
        fractions: [blue.width / plotWidth, amber.width / plotWidth],
        sameBaseline: blue.left === track.left && Math.abs(blue.right - amber.left) < 1,
        totalAtEnd: Math.abs(total.left - amber.right - 8) < 1,
        inside: total.right <= button.right + 1,
        minimumTarget: button.height >= 44 && button.width >= 44,
      };
    }));
    for (const [index, actual] of measured.entries()) {
      const row = atticaTimeline.rows[index];
      assert.ok(Math.abs(actual.fractions[0] - row.activationToAcquisitionMin / 5760) < .001, `${row.label}: blue proportional at ${width}`);
      assert.ok(Math.abs(actual.fractions[1] - row.acquisitionToProductMin / 5760) < .001, `${row.label}: amber proportional at ${width}`);
      assert.ok(actual.sameBaseline && actual.totalAtEnd && actual.inside && actual.minimumTarget, `${row.label}: layout at ${width}`);
    }
    const first = chart.locator('.attica-bar').first();
    await first.focus();
    const tooltip = chart.locator('.attica-tooltip').first();
    assert.equal(await tooltip.isVisible(), true);
    assert.match(await tooltip.textContent(), /2 h 09.*9 h 56.*12 h 05/);
    await page.keyboard.press('Escape');
    assert.equal(await tooltip.isVisible(), false);
    assert.equal(await first.evaluate(button => button === document.activeElement), true);
    await page.keyboard.press('Tab');
    assert.equal(await chart.locator('.attica-bar').nth(1).evaluate(button => button === document.activeElement), true);
    assert.equal(await chart.locator('.attica-tooltip').nth(1).isVisible(), true);
    await page.locator('#heading-historical-evidence').click();
    await first.hover();
    assert.equal(await tooltip.isVisible(), true);
    await page.mouse.move(0, 0);
    const summary = chart.locator('.attica-data-table>summary');
    await summary.focus();
    await page.keyboard.press('Enter');
    assert.equal(await chart.locator('.attica-data-table').getAttribute('open'), '');
    assert.equal(await chart.locator('tbody tr:visible').count(), 7);
    assert.equal(await chart.locator('th[scope="row"]:visible').count(), 7);
    await summary.click();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, `no page overflow at ${width}`);
    await chart.evaluate(chart => window.scrollTo({ top: scrollY + chart.getBoundingClientRect().top - 125, behavior: 'instant' }));
    await page.mouse.move(0, 0);
    if (output) await page.screenshot({ path: resolve(output, `attica-chart-${width}.png`) });
    const historicalImage = page.locator('.attica-map-grid img').first();
    await page.locator('#operational-constraints .supporting-note>summary').click();
    await historicalImage.scrollIntoViewIfNeeded();
    await historicalImage.evaluate(image => image.decode());
    assert.equal(await historicalImage.evaluate(image => getComputedStyle(image).mixBlendMode), 'normal');
    await historicalImage.click();
    const imageDialog = page.locator('dialog[open]');
    assert.equal(await imageDialog.count(), 1);
    assert.match(await imageDialog.locator('img').getAttribute('src'), /cems-emsr746-del-original\.jpg$/);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#wildfire [data-mission-widget], #wildfire [data-evidence="synthetic"]').count(), 0);
    assert.doesNotMatch(await page.locator('#wildfire').innerText(), /What If Meridian|AR-1842|Assess an alternative/);
    assert.match(await page.locator('[data-mission-widget="operations"]').textContent(), /Application teaching fixture.*not historical evidence/);
    if (output) {
      await page.locator('.attica-history').evaluate(section => window.scrollTo({ top: scrollY + section.getBoundingClientRect().top - 125, behavior: 'instant' }));
      await page.screenshot({ path: resolve(output, `attica-maps-${width}.png`) });
    }
    console.log(`${width}px: exact historical prose, seven proportional bars, keyboard/hover tooltips, tables, original maps and no synthetic mission passed.`);
  }
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.attica-bar:visible').count(), 7, 'print retains the chart bars');
  assert.equal(await page.locator('.attica-data-table tbody tr:visible').count(), 7, 'print exposes all exact data');
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  await page.emulateMedia({ media: 'screen' });
  if (output) {
    await page.setViewportSize({ width: 1440, height: 1600 });
    const chart = page.locator('.attica-chart');
    await page.locator('#historical-evidence').focus();
    await chart.evaluate(chart => window.scrollTo({ top: scrollY + chart.getBoundingClientRect().top - 125, behavior: 'instant' }));
    await page.mouse.move(0, 0);
    await page.screenshot({ path: resolve(output, 'attica-chart-complete-desktop.png') });
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
