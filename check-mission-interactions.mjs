import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createNotebookServer } from './server.mjs';
import { manuscriptSections, operationalStages } from './manuscript-data.js';
import { legacyAnchors } from './manuscript-content.js';
import { missionData } from './mission-data.js';

const { chromium } = await import(pathToFileURL(resolve(import.meta.dirname, '..', 'cinematic-preview', 'node_modules', 'playwright', 'index.mjs')));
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
  await page.goto(`${base}/#existing-architecture`);
  await page.waitForFunction(() => document.querySelector('#reading-content')?.dataset.ready === 'true');
  const navigate = async id => {
    await page.evaluate(id => { location.hash = id; }, id);
    await page.waitForFunction(id => document.querySelector('#reading-content').dataset.location === id, legacyAnchors[id] ?? id);
  };
  const plain = block => block.replace(/^### /, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`]/g, '');
  for (const section of manuscriptSections) {
    const blocks = section.number === 8 ? section.blocks.slice(0, section.blocks.findIndex(block => block.startsWith('### '))) : section.blocks;
    assert.deepEqual(await page.locator(`[data-manuscript="${section.number}"]`).evaluateAll(nodes =>
      nodes.flatMap(node => [...node.children].map(block => block.textContent))), blocks.map(plain), section.title);
  }
  const app = page.locator('[data-mission-widget="operations"]');
  const stage = async index => {
    await app.locator(`.operation-selector [data-operation-stage="${index}"]`).click();
    assert.equal(await app.locator('.operation-stage:visible').getAttribute('id'), `operation-stage-${index}`);
    assert.equal(await app.locator(`#operation-stage-${index} svg[role="img"]`).count(), 1);
  };
  const action = async name => app.locator(`.operation-stage:visible .operation-workspace [data-mission-action="${name}"]`).click();
  const fire = app.locator('.operation-stage:visible .fire-application');
  const value = label => fire.locator('.fire-app-data>div').filter({ has: page.locator('dt', { hasText: new RegExp(`^${label}$`) }) }).locator('dd').innerText();
  assert.equal(await app.locator('.operation-selector>button').count(), 7);
  for (let index = 0; index < 7; index++) {
    await stage(index);
    assert.equal(await app.locator('.operation-stage:visible .operation-explanation>h4').innerText(), operationalStages[index].title);
    assert.equal(await app.locator('.operation-stage:visible .operation-facts>div').count(), 5);
    if ([2, 3, 4, 5].includes(index)) assert.equal(await fire.locator('[data-mission-action]').count(), 0, 'inspection cannot grant approval');
  }
  assert.match(await app.locator('.operation-stage:visible').innerText(), /No interactive delivery operation exists/);
  await stage(0);
  await action('approve-intake');
  assert.match(await app.locator('[role="alert"]').innerText(), /three intake checks/);
  for (const check of ['entitlement', 'export', 'product']) await app.locator(`[data-intake-check="${check}"]`).check();
  await action('approve-intake');
  await stage(1);
  assert.equal(await value('Candidate satellite'), missionData.attica.first.satelliteId);
  assert.equal(await value('Opportunity'), missionData.attica.first.opportunityId);
  assert.equal(await value('Cloud forecast'), `${missionData.attica.first.cloudForecastPct}%`);
  await action('propose');
  await stage(2); await action('review-plan');
  await stage(3); await action('reserve');
  await stage(2);
  assert.equal(await fire.locator('[data-mission-action="authorize"]').count(), 0);
  await action('validate'); await action('authorize');
  assert.match(await value('Command authorisation'), /^Authorised v2$/);
  await stage(3); await action('receive');
  await stage(4); await action('process');
  assert.equal(await value('Processing'), 'Quality hold');
  assert.equal(await value('Observed cloud'), `${missionData.attica.first.measuredCloudPct}%`);
  assert.equal(await value('Usable coverage'), `${missionData.attica.first.usableCoveragePct}%`);
  await stage(5);
  await app.locator('[data-mission-branch="radar"]').click();
  assert.match(await app.locator('.branch-result').innerText(), /customer must accept/);
  await stage(6);
  assert.match(await app.locator('.operation-workspace:visible').innerText(), /Quality hold/);
  assert.equal(await app.locator('[data-mission-action="deliver"]').count(), 0);
  await stage(4);
  await app.locator('.application-workload>summary').click();
  await app.locator('[data-queue="quality"]').click();
  assert.equal(await app.locator(`[data-open-ticket="${missionData.attica.legacyRequestId}"]`).count(), 1);
  await navigate('business-case');
  await navigate('mission-debrief');
  assert.equal(await value('Processing'), 'Quality hold', 'shared state survives article navigation and aliases');
  const selected = app.locator('.operation-selector [aria-pressed="true"]');
  await selected.press('End');
  assert.equal(await selected.getAttribute('data-operation-stage'), '6');
  await selected.press('Home');
  assert.equal(await selected.getAttribute('data-operation-stage'), '0');
  assert.equal(await selected.evaluate(button => button === document.activeElement), true);

  await navigate('agent-responsibilities');
  const agents = page.locator('[data-mission-widget="agents"]');
  assert.equal(await agents.locator('.agent-summary tbody tr').count(), 5);
  await agents.locator('.agent-access-details>summary').click();
  for (let index = 0; index < 5; index++) {
    await agents.locator(`[data-agent-step="${index}"]`).click();
    const panel = agents.locator('.agent-access-panel:visible');
    assert.equal(await panel.count(), 1);
    assert.ok(await panel.locator('.agent-connections li').count() >= 4);
    assert.match(await panel.innerText(), /Lifecycle stages[\s\S]+Output and handoff[\s\S]+Prohibited actions/);
  }
  for (const width of [1440, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await navigate('existing-architecture');
    for (let index = 0; index < 7; index++) {
      await stage(index);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `Stage ${index} at ${width}px`);
    }
    if (output) await page.screenshot({ path: resolve(output, `operations-${width}.png`) });
  }
  await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
  await page.emulateMedia({ media: 'print' });
  assert.equal(await app.locator('.operation-stage:visible').count(), 7);
  assert.equal(await agents.locator('.agent-access-panel:visible').count(), 5);
  await page.emulateMedia({ media: 'screen' });
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  assert.equal(await app.locator('.operation-stage:visible').count(), 1);
  for (const [old, target] of Object.entries(legacyAnchors).filter(([, target]) => target !== 'contents')) {
    await navigate(old);
    assert.equal(new URL(page.url()).hash, `#${target}`);
  }

  await page.goto(`${base}/book.html#existing-architecture`);
  await page.waitForFunction(() => document.querySelector('#book')?.dataset.location === 'existing-architecture');
  const book = page.locator('#book .page-flow');
  const reach = async control => {
    for (let attempt = 0; attempt < 40; attempt++) {
      assert.match(await page.locator('#book').getAttribute('data-location'), /^existing-architecture(?:~\d+)?$/);
      if (await control.isVisible() && await control.getAttribute('tabindex') !== '-1') return;
      await page.locator('#next').click();
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(resolve)));
    }
    assert.fail('The operational control was not reachable in its book section.');
  };
  for (const check of ['entitlement', 'export', 'product']) {
    const input = book.locator(`[data-intake-check="${check}"]`);
    await reach(input); await input.check();
  }
  const approve = book.locator('[data-mission-action="approve-intake"]');
  await reach(approve); await approve.click();
  assert.match(await book.innerText(), /request is qualified/);
  assert.deepEqual(errors, []);
  console.log('Canonical prose, seven-stage controls, preserved application gates, quality hold, recovery inspection, profiles, aliases, mobile/print and book interactions passed.');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
