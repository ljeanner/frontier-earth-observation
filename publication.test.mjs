import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createBook } from './book-content.js';
import { createEditorialContent } from './editorial-content.js';
import { compileManuscript } from './compile-manuscript.mjs';
import { operationalStages } from './manuscript-data.js';
import { missionData } from './mission-data.js';
import { createMissionInteractions } from './mission-interactions.js';
import { inline } from './manuscript-content.js';

const data = JSON.parse(await readFile(new URL('./data/meridian.json', import.meta.url)));

// Exercise the real event controller without opening a browser or adding a DOM dependency.
function teachingHarness() {
  const listeners = {};
  const slots = ['operations', 'agents'].map(name => ({
    dataset: { missionWidget: name }, innerHTML: '',
    querySelectorAll: () => [], querySelector: () => ({ focus() {} }),
  }));
  class Control {
    constructor(dataset, slot = slots[0]) { this.dataset = dataset; this.slot = slot; }
    closest(selector) {
      if (selector === '[data-mission-widget]') return this.slot;
      if (selector === '.operation-selector') return this.dataset.operationStage === undefined ? null : this;
      return this;
    }
    hasAttribute(name) { return name.replace(/^data-/, '').replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()) in this.dataset; }
    click() { listeners.click({ target: this }); }
  }
  class Input extends Control {}
  const previous = { Element: globalThis.Element, HTMLInputElement: globalThis.HTMLInputElement };
  globalThis.Element = Control;
  globalThis.HTMLInputElement = Input;
  const root = {
    addEventListener(name, callback) { listeners[name] = callback; },
    querySelectorAll(selector) { return selector === '[data-mission-widget]' ? slots : []; },
    querySelector(selector) {
      const stage = selector.match(/data-operation-stage="(\d)"/)?.[1];
      return stage === undefined ? null : new Control({ operationStage: stage });
    },
  };
  const controller = createMissionInteractions(root, data);
  controller.renderInto(root);
  return {
    ...controller,
    html: () => slots[0].innerHTML,
    agents: () => slots[1].innerHTML,
    click: dataset => new Control(dataset).click(),
    check(name) { const input = new Input({ intakeCheck: name }); input.checked = true; listeners.input({ target: input }); },
    key(stage, key) { let prevented = false; listeners.keydown({ target: new Control({ operationStage: String(stage) }), key, preventDefault() { prevented = true; }, stopPropagation() {} }); return prevented; },
    dispose() {
      for (const [key, value] of Object.entries(previous)) {
        if (value === undefined) delete globalThis[key];
        else globalThis[key] = value;
      }
    },
  };
}

test('portable publication compiles one source, has four parts and retains every local published asset', async () => {
  const markdown = await readFile(new URL('./content/agentic-earth-observation-manuscript-v3.md', import.meta.url), 'utf8');
  assert.equal(await readFile(new URL('./manuscript-data.js', import.meta.url), 'utf8'), compileManuscript(markdown));
  const editorial = createEditorialContent(data);
  assert.deepEqual(editorial.readingPages.map(part => part.sectionIds.length), [2, 4, 7, 1]);
  const html = createBook(data).pages.map(page => page.left + page.right).join('');
  assert.equal((html.match(/data-mission-widget="operations"/g) ?? []).length, 1);
  assert.equal((html.match(/data-mission-widget="agents"/g) ?? []).length, 1);
  for (const [, path] of html.matchAll(/(?:src|href)="(\.\/[^"#]+)"/g)) await access(new URL(path, import.meta.url));
  assert.equal((html.match(/<figure\b/g) ?? []).length, (html.match(/<\/figure>/g) ?? []).length);
});

test('all seven stage explanations use canonical prose and changing stages or keyboard focus does not change approvals', () => {
  const ui = teachingHarness();
  try {
    const before = ui.snapshot();
    for (let index = 0; index < 7; index++) {
      ui.click({ operationStage: String(index) });
      assert.deepEqual(ui.snapshot(), before);
      assert.match(ui.html(), new RegExp(`id="operation-stage-${index}"[^>]+aria-labelledby="operation-step-${index}" >`));
      for (const field of ['team', 'applications', 'inputs', 'output', 'dependencies']) assert.ok(ui.html().includes(inline(operationalStages[index][field])));
      for (const paragraph of operationalStages[index].paragraphs) assert.ok(ui.html().includes(`<p>${inline(paragraph)}</p>`));
    }
    assert.ok(ui.key(6, 'Home'));
    assert.match(ui.html(), /data-operation-stage="0"[^>]+aria-pressed="true"/);
    assert.ok(ui.key(0, 'ArrowLeft'));
    assert.match(ui.html(), /data-operation-stage="6"[^>]+aria-pressed="true"/);
    assert.ok(ui.key(6, 'ArrowRight'));
    assert.match(ui.html(), /data-operation-stage="0"[^>]+aria-pressed="true"/);
    assert.deepEqual(ui.snapshot(), before);
    assert.match(ui.html(), /not historical evidence/);
    assert.ok(ui.html().includes(missionData.evidence.note));
    assert.equal((ui.agents().match(/class="agent-access-panel"/g) ?? []).length, 5);
    assert.equal((ui.agents().match(/Lifecycle stages/g) ?? []).length, 5);
  } finally { ui.dispose(); }
});

test('the consolidated interfaces preserve qualification, plan-version gates, quality hold and recovery', () => {
  const ui = teachingHarness();
  const id = missionData.attica.legacyRequestId;
  const record = () => ui.snapshot().records.find(record => record.id === id);
  const action = name => {
    assert.ok(ui.html().includes(`data-mission-action="${name}"`), `Existing interface exposes ${name}`);
    ui.click({ missionAction: name, request: id });
  };
  try {
    action('approve-intake');
    assert.equal(record().intake, 'pending');
    assert.match(ui.html(), /role="alert"/);
    for (const check of ['entitlement', 'export', 'product']) ui.check(check);
    action('approve-intake');
    assert.equal(record().intake, 'approved');
    ui.click({ operationStage: '1' }); action('propose');
    ui.click({ operationStage: '2' }); action('review-plan');
    ui.click({ operationStage: '3' }); action('reserve');
    assert.equal(record().authorizedVersion, null);
    ui.click({ operationStage: '2' }); action('validate'); action('authorize');
    assert.equal(record().authorizedVersion, record().planVersion);
    ui.click({ operationStage: '3' }); action('receive');
    ui.click({ operationStage: '4' }); action('process');
    assert.equal(record().processing, 'held');
    ui.click({ operationStage: '5' });
    ui.click({ missionBranch: 'radar' });
    assert.equal(record().processing, 'held');
    ui.click({ operationStage: '6' });
    assert.match(ui.html(), /No interactive delivery operation exists/);
    assert.doesNotMatch(ui.html(), /data-mission-action="(?:deliver|publish|accept)"/);
    assert.match(ui.html(), /Current product state: <strong>Quality hold/);
    ui.click({ operationStage: '5' }); action('replan');
    assert.equal(record().contact, false);
    assert.equal(record().authorizedVersion, null);
    assert.equal(record().validatedVersion, null);
    assert.equal(record().received, false);
    assert.equal(record().processing, 'blocked');
  } finally { ui.dispose(); }
});
