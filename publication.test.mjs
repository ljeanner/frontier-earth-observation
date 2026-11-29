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
import { compileDoeChapter } from './compile-doe-chapter.mjs';
import { doeSections, doeSprites, doeSourceSha256 } from './doe-chapter-data.js';
import { initializeDoeChapter } from './doe-chapter-runtime.js';

const data = JSON.parse(await readFile(new URL('./data/meridian.json', import.meta.url)));

test('the replacement is reproducible, preserves every supplied paragraph and replaces the whole former ending', async () => {
  const source = await readFile(new URL('./content/meridian-doe-project-part3.html', import.meta.url), 'utf8');
  assert.equal(doeSourceSha256, 'bc90d58759c816c3b8d348abc2bc4eb62216f9fb544d3c603c090d8289ca6bc5');
  const compiled = compileDoeChapter(source);
  for (const [kind, file] of [['data', 'doe-chapter-data.js'], ['css', 'doe-chapter.css'], ['runtime', 'doe-chapter-runtime.js']])
    assert.equal(await readFile(new URL(file, import.meta.url), 'utf8'), compiled[kind], file);
  assert.match(compiled.css, /--bg:var\(--paper\);--fg:var\(--ink\)/);
  assert.match(compiled.css, /--accent:var\(--green\)/);
  assert.match(compiled.css, /font-family:var\(--serif\)/);
  assert.doesNotMatch(compiled.css, /prefers-color-scheme:\s*dark|--accent:#0f6cbd|--extd:#2563eb/);
  const paragraphs = html => [...html
    .replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/g, '')
    .matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)]
    .map(([, paragraph]) => paragraph.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim());
  const main = source.match(/<main>([\s\S]*?)<\/main>/)[1];
  assert.deepEqual(
    paragraphs(doeSections.map(section => section.html).join('')).sort(),
    paragraphs(main.slice(main.indexOf('<section'))).sort(),
    'All supplied chapter paragraphs remain present.',
  );
  const team = doeSections.find(section => section.id === 'agent-responsibilities').html;
  assert.ok(team.indexOf('Meridian&#39;s agent team') < team.indexOf('Five specialist agents share'));
  assert.ok(team.indexOf('Five specialist agents share') < team.indexOf('id="anatomy"'));
  assert.doesNotMatch(doeSections.find(section => section.id === 'agents-and-workflows').html, /id="anatomy"/);
  const book = createBook(data);
  const imported = book.pages.filter(page => page.doe);
  assert.deepEqual(imported.map(page => [page.id, page.title, page.left]), doeSections.map(section => [section.id, section.title, section.html]));
  assert.equal(book.sequenceCount, 16);
  for (const old of ['system-integration', 'building-with-foundry', 'security-governance', 'methodology', 'technical-notes', 'historical-evidence', 'glossary', 'image-credits'])
    assert.ok(!book.pages.some(page => page.id === old), old);
  const activeHtml = (doeSprites + book.pages.map(page => (page.left ?? '') + (page.right ?? '')).join(''))
    .replace(/<(script|style|template)\b([^>]*)>[\s\S]*?<\/\1>/g, '<$1$2></$1>');
  const ids = [...activeHtml.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id);
  assert.equal(new Set(ids).size, ids.length, 'Outer document IDs must be unique; template descendants are inert.');
  assert.throws(() => compileDoeChapter(source.replace('id="rollout"', 'id="missing"')), /Unexpected supplied chapter section/);
  assert.throws(() => compileDoeChapter(source.replace('<main>', '<article>')), /must contain/);
});

test('retained citations resolve in the separate archive, and both readers load the scoped original interactions', async () => {
  const archive = await readFile(new URL('./supporting-research.html', import.meta.url), 'utf8');
  const firstParts = createBook(data).pages.filter(page => page.type === 'chapter' && !page.doe);
  for (const page of firstParts) for (const [, id] of (page.left + page.right).matchAll(/href="\.\/supporting-research.html#([^"]+)"/g))
    assert.ok(archive.includes(`id="${id}"`), `${page.id} → archived ${id}`);
  for (const reader of ['reader.js', 'editorial-reader.js'])
    assert.match(await readFile(new URL(reader, import.meta.url), 'utf8'), /initializeDoeChapter/);
  const editorialReader = await readFile(new URL('./editorial-reader.js', import.meta.url), 'utf8');
  assert.match(editorialReader, /hero\.className = 'hero hero-cover'/);
  assert.match(editorialReader, /<div class="hero-art"><\/div><div class="hero-copy">/);
  assert.match(editorialReader, /\.hero-art'\)\.append\(image\)/);
  for (const shell of ['index.html', 'book.html'])
    assert.match(await readFile(new URL(shell, import.meta.url), 'utf8'), /href="\.\/doe-chapter.css"/);
  const runtime = await readFile(new URL('./doe-chapter-runtime.js', import.meta.url), 'utf8');
  for (const selector of ['.agx', '.dg', '#fullhost']) assert.ok(runtime.includes(`if (root.querySelector('${selector}'))`));
  assert.match(runtime, /this\.disconnect\(\)/);
  assert.match(runtime, /removeEventListener/);
  assert.match(runtime, /clearTimeout/);
  assert.match(runtime, /cancelAnimationFrame/);
});

test('the full picture mounts on a compatible child without losing its native button, sizing or dialog controls', () => {
  const keys = ['document', 'matchMedia', 'addEventListener', 'removeEventListener', 'IntersectionObserver'];
  const previous = Object.fromEntries(keys.map(key => [key, globalThis[key]]));
  const windowListeners = new Map();
  class Node {
    constructor(tag = 'DIV') {
      this.tagName = tag;
      this.listeners = new Map();
      this.children = [];
      this.style = {};
      this.classes = new Set();
      this.classList = { add: name => this.classes.add(name) };
    }
    appendChild(child) { this.children.push(child); return child; }
    addEventListener(type, listener) { this.listeners.set(type, listener); }
    removeEventListener(type) { this.listeners.delete(type); }
    attachShadow() {
      assert.ok(['DIV', 'SPAN'].includes(this.tagName), `Unsupported ShadowRoot host: ${this.tagName}`);
      assert.ok(!this.shadowRoot, 'A host receives only one ShadowRoot');
      this.shadowRoot = new Node();
      this.shadowRoot.scene = new Node();
      this.shadowRoot.scene.offsetHeight = 1200;
      this.shadowRoot.querySelector = selector => selector === '.scf' ? this.shadowRoot.scene : null;
      return this.shadowRoot;
    }
  }
  const host = new Node('BUTTON');
  host.clientWidth = 750;
  const dialog = new Node('DIALOG');
  dialog.showModal = () => { dialog.open = true; };
  dialog.close = () => { dialog.open = false; };
  const body = new Node();
  const close = new Node('BUTTON');
  const template = { textContent: doeSections.find(section => section.id === 'full-architecture').html.match(/<script type="text\/html" id="x-full">([\s\S]*?)<\/script>/)[1] };
  const elements = { fullhost: host, fullpic: dialog, fpbody: body, fpinfo: new Node(), fpclose: close, 'x-full': template };
  const root = new Node();
  root.querySelector = selector => selector === '[data-doe-document]' ? root :
    selector === '#fullhost' ? host : elements[selector.match(/^\[id="([^"]+)"\]$/)?.[1]] ?? null;
  globalThis.document = {
    createElementNS(namespace, tag) {
      assert.equal(namespace, 'http://www.w3.org/1999/xhtml');
      return new Node(tag.toUpperCase());
    },
  };
  globalThis.matchMedia = () => ({ matches: true });
  globalThis.addEventListener = (type, listener) => windowListeners.set(type, listener);
  globalThis.removeEventListener = type => windowListeners.delete(type);
  globalThis.IntersectionObserver = class {};
  let dispose;
  try {
    dispose = initializeDoeChapter(root);
    assert.equal(host.tagName, 'BUTTON');
    assert.equal(host.shadowRoot, undefined);
    assert.equal(host.children.length, 1);
    const scene = host.children[0];
    assert.equal(scene.tagName, 'SPAN');
    assert.equal(scene.shadowRoot.innerHTML, template.textContent);
    assert.ok(scene.shadowRoot.scene.classes.has('mini'));
    assert.equal(host.style.height, '600px');
    host.listeners.get('click')();
    assert.equal(dialog.open, true);
    assert.equal(body.shadowRoot.innerHTML, template.textContent);
    close.listeners.get('click')();
    assert.equal(dialog.open, false);
    dispose();
    dispose = undefined;
    assert.equal(windowListeners.size, 0);
    assert.equal(root.listeners.size, 0);
  } finally {
    dispose?.();
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});

test('the supplied agent anatomy switches real panels and restores selection without retained lifecycle callbacks', () => {
  const previous = Object.fromEntries(['document', 'matchMedia', 'requestAnimationFrame', 'cancelAnimationFrame', 'IntersectionObserver'].map(key => [key, globalThis[key]]));
  const frames = new Map();
  let nextFrame = 0;
  let changed = 0;
  class Control {
    constructor(dataset = {}) {
      this.dataset = dataset;
      this.attributes = {};
      this.listeners = new Map();
      this.classes = new Set();
      this.classList = { toggle: (name, on) => on ? this.classes.add(name) : this.classes.delete(name) };
    }
    getAttribute(name) { return name.startsWith('data-') ? this.dataset[name.slice(5)] : this.attributes[name]; }
    setAttribute(name, value) { this.attributes[name] = value; }
    addEventListener(type, listener) { this.listeners.set(type, listener); }
    removeEventListener(type) { this.listeners.delete(type); }
    closest() { return this; }
    click() { this.listeners.get('click')?.(); root.listeners.get('click')?.({ target: this }); }
  }
  const tabs = ['intake', 'prio', 'acq', 'dl', 'del'].map(ag => new Control({ ag }));
  const parts = ['prompt', 'model', 'knowledge', 'tools', 'orchestration', 'identity'].map(part => new Control({ part }));
  const panes = tabs.map(tab => {
    const pane = new Control(tab.dataset);
    pane.children = parts.map(part => new Control(part.dataset));
    pane.querySelectorAll = () => pane.children;
    return pane;
  });
  const labels = Object.fromEntries(['agname', 'aglvl'].map(id => [id, new Control()]));
  const root = new Control();
  const scope = new Control();
  root.querySelectorAll = selector => ({ '.tab': tabs, '.part': parts, '.pane': panes })[selector] ?? [];
  root.querySelector = selector => {
    if (selector === '[data-doe-document]' || selector === '.agx' || selector === '.agx .acap') return scope;
    if (selector === '.tab.on') return tabs.find(tab => tab.classes.has('on'));
    if (selector === '.part.on') return parts.find(part => part.classes.has('on'));
    const id = selector.match(/^\[id="([^"]+)"\]$/)?.[1];
    if (id) return labels[id];
    const selected = selector.match(/^\.(tab|part)\[data-(ag|part)="([^"]+)"\]$/);
    return selected ? (selected[1] === 'tab' ? tabs : parts).find(control => control.dataset[selected[2]] === selected[3]) : null;
  };
  globalThis.document = { createElementNS() {} };
  globalThis.matchMedia = () => ({ matches: true });
  globalThis.requestAnimationFrame = callback => { const id = ++nextFrame; frames.set(id, callback); return id; };
  globalThis.cancelAnimationFrame = id => frames.delete(id);
  globalThis.IntersectionObserver = class {};
  let dispose;
  try {
    dispose = initializeDoeChapter(root, { onChange: () => changed++, state: { agent: 'acq', part: 'tools' } });
    assert.equal(labels.agname.textContent, 'Acquisition Planning Agent');
    assert.match(labels.aglvl.textContent, /mission control reviews/);
    assert.equal(panes.filter(pane => !pane.hidden).length, 1);
    assert.equal(panes[2].children.filter(part => !part.hidden)[0].dataset.part, 'tools');
    tabs[4].click();
    assert.equal(labels.agname.textContent, 'Product Delivery Agent');
    assert.equal(tabs[4].attributes['aria-selected'], 'true');
    assert.equal(panes[2].hidden, true);
    assert.equal(frames.size, 1);
    assert.deepEqual(dispose(), { agent: 'del', part: 'tools' });
    dispose = undefined;
    assert.equal(frames.size, 0);
    assert.equal(root.listeners.size, 0);
    assert.equal(changed, 0);
  } finally {
    dispose?.();
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});

// Exercise the real event controller without opening a browser or adding a DOM dependency.
function teachingHarness() {
  const listeners = {};
  const slots = ['operations', 'agents'].map(name => ({
    dataset: { missionWidget: name }, innerHTML: '',
    querySelectorAll: () => [], querySelector: () => ({ focus() {} }),
  }));
  let businessGroup;
  class Control {
    constructor(dataset, slot = slots[0]) { this.dataset = dataset; this.slot = slot; }
    closest(selector) {
      if (selector === '[data-business-option]') return this.dataset.businessOption === undefined ? null : this;
      if (selector === '[data-business-choices]' || selector === '.business-choice-selector')
        return this.dataset.businessOption === undefined ? null : businessGroup;
      if (selector === '[data-mission-widget]') return this.slot;
      if (selector === '.operation-selector') return this.dataset.operationStage === undefined ? null : this;
      return this;
    }
    hasAttribute(name) { return name.replace(/^data-/, '').replace(/-([a-z])/g, (_, letter) => letter.toUpperCase()) in this.dataset; }
    setAttribute(name, value) { (this.attributes ??= {})[name] = value; }
    focus() { this.focused = true; }
    click() { listeners.click({ target: this }); }
  }
  class Input extends Control {}
  const optionButtons = Array.from({ length: 3 }, (_, index) => new Control({ businessOption: String(index) }));
  const optionPanels = Array.from({ length: 3 }, (_, index) => ({ dataset: { businessPanel: String(index) }, hidden: false }));
  businessGroup = {
    querySelectorAll: selector => selector === '[data-business-option]' ? optionButtons : optionPanels,
    querySelector: selector => optionButtons[Number(selector.match(/"(\d)"/)[1])],
  };
  const previous = { Element: globalThis.Element, HTMLInputElement: globalThis.HTMLInputElement };
  globalThis.Element = Control;
  globalThis.HTMLInputElement = Input;
  const root = {
    addEventListener(name, callback) { listeners[name] = callback; },
    querySelectorAll(selector) { return selector === '[data-mission-widget]' ? slots : selector === '[data-business-choices]' ? [businessGroup] : []; },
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
    options: () => ({ buttons: optionButtons, panels: optionPanels, group: businessGroup }),
    click: dataset => new Control(dataset).click(),
    check(name) { const input = new Input({ intakeCheck: name }); input.checked = true; listeners.input({ target: input }); },
    key(stage, key) { let prevented = false; listeners.keydown({ target: new Control({ operationStage: String(stage) }), key, preventDefault() { prevented = true; }, stopPropagation() {} }); return prevented; },
    optionKey(index, key) { let prevented = false; listeners.keydown({ target: optionButtons[index], key, preventDefault() { prevented = true; }, stopPropagation() {} }); return prevented; },
    dispose() {
      for (const [key, value] of Object.entries(previous)) {
        if (value === undefined) delete globalThis[key];
        else globalThis[key] = value;
      }
    },
  };
}

test('portable publication has the retained opening, supplied ending and every displayed local asset', async () => {
  const markdown = await readFile(new URL('./content/agentic-earth-observation-manuscript-v3.md', import.meta.url), 'utf8');
  assert.equal(await readFile(new URL('./manuscript-data.js', import.meta.url), 'utf8'), compileManuscript(markdown));
  const editorial = createEditorialContent(data);
  assert.deepEqual(editorial.readingPages.map(part => part.sectionIds.length), [2, 4, 10]);
  const html = createBook(data).pages.map(page => page.left + page.right).join('');
  assert.equal((html.match(/data-mission-widget="operations"/g) ?? []).length, 1);
  assert.equal((html.match(/data-mission-widget="agents"/g) ?? []).length, 0);
  for (const [, path] of html.matchAll(/(?:src|href)="(\.\/[^"#]+)"/g)) await access(new URL(path, import.meta.url));
  assert.equal((html.match(/<figure\b/g) ?? []).length, (html.match(/<\/figure>/g) ?? []).length);
});

test('the wildfire introduction pairs its unchanged prose with two credited historical images before the Explorer', () => {
  const { pages } = createBook(data);
  const page = pages.find(page => page.id === 'wildfire');
  assert.match(page.left, /class="wildfire-introduction"><div class="wildfire-copy">/);
  const photographs = page.left.match(/<aside class="wildfire-photographs"[\s\S]*?<\/aside>/)?.[0];
  assert.ok(photographs);
  assert.equal((photographs.match(/<img /g) ?? []).length, 2);
  for (const stem of ['attica-sentinel-2-2024', 'attica-aqua-2024']) {
    assert.ok(photographs.includes(`${stem}-reading.webp`));
    assert.match(photographs, new RegExp(`href="\\./art/${stem}-original\\.(?:webp|jpg)"`));
    for (const other of pages.filter(entry => entry.id !== 'wildfire'))
      assert.ok(!((other.left ?? '') + (other.right ?? '')).includes(`src="./art/${stem}-reading.webp"`));
  }
  assert.match(photographs, /12 August 2024 · 09:05 UTC/);
  assert.match(photographs, /shortwave infrared/);
  assert.match(photographs, /Contains modified Copernicus Sentinel data 2024/i);
  assert.match(photographs, /MODIS Land Rapid Response Team, NASA GSFC/);
  assert.match(page.right, /data-wildfire-explorer/);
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

test('three business buttons reveal only their canonical description without advancing the mission', () => {
  const page = createBook(data).pages.find(page => page.id === 'business-case');
  assert.equal((page.left.match(/data-business-option="/g) ?? []).length, 3);
  assert.equal((page.left.match(/class="business-option"/g) ?? []).length, 3);
  for (let index = 0; index < 3; index++) {
    assert.match(page.left, new RegExp(`aria-controls="business-option-${index}"[^>]+>Option ${index + 1}</button>`));
    assert.equal((page.left.match(new RegExp(`id="business-option-${index}"`, 'g')) ?? []).length, 1);
  }
  const ui = teachingHarness();
  const selected = index => {
    assert.deepEqual(ui.options().panels.map(panel => panel.hidden), [0, 1, 2].map(value => value !== index));
    assert.deepEqual(ui.options().buttons.map(button => button.attributes['aria-pressed']), [0, 1, 2].map(value => String(value === index)));
  };
  try {
    const before = ui.snapshot();
    selected(0);
    for (const index of [1, 2, 0]) {
      ui.click({ businessOption: String(index) });
      selected(index);
      assert.deepEqual(ui.snapshot(), before);
    }
    assert.ok(ui.optionKey(0, 'ArrowLeft')); selected(2);
    assert.ok(ui.options().buttons[2].focused);
    assert.ok(ui.optionKey(2, 'ArrowRight')); selected(0);
    assert.ok(ui.optionKey(0, 'End')); selected(2);
    assert.ok(ui.optionKey(2, 'Home')); selected(0);
    ui.click({ businessOption: '1' });
    ui.renderInto({ querySelectorAll: selector => selector === '[data-business-choices]' ? [ui.options().group] : [] });
    selected(1);
    assert.deepEqual(ui.snapshot(), before);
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
