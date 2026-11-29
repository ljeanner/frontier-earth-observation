import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { bookTitle, publication, chapters, createBook, createSupportingBook, definitions, renderContents } from './book-content.js';
import { compileManuscript, parseManuscript } from './compile-manuscript.mjs';
import { manuscriptSha256, manuscriptSections, operationalStages } from './manuscript-data.js';
import { inline, legacyAnchors } from './manuscript-content.js';

const source = await readFile(new URL('../meridian-dataset.json', import.meta.url), 'utf8');
const local = await readFile(new URL('./data/meridian.json', import.meta.url), 'utf8');
const data = JSON.parse(local);
const { pages } = createBook(data);
const page = id => pages.find(page => page.id === id);
const text = id => page(id).left + page(id).right;
const narrative = pages.filter(page => page.type === 'chapter');
const all = pages.map(page => page.left + page.right).join('');
const archive = await readFile(new URL('./supporting-research.html', import.meta.url), 'utf8');
const archived = id => archive.match(new RegExp(`<section class="sequence" id="${id}">([\\s\\S]*?)(?=<section class="sequence"|</main>)`))?.[1] ?? '';

test('preserves archived sources and the complete first-two-part canonical prose', async () => {
  for (const [version, hash] of [
    [1, '5e038122149b0b3d330fa93e9a7d28b76b03e5753e6181674ca1d3df70be52f1'],
    [2, 'f53b1191a239ff77e7d9642e9a1411ac5ba883e5e0cc79f7415bb91fe62f5517'],
  ]) assert.equal(createHash('sha256').update(await readFile(new URL(`./content/agentic-earth-observation-manuscript-v${version}.md`, import.meta.url))).digest('hex'), hash);
  const markdown = await readFile(new URL('./content/agentic-earth-observation-manuscript-v3.md', import.meta.url), 'utf8');
  assert.equal(manuscriptSha256, createHash('sha256').update(markdown).digest('hex'));
  assert.equal(await readFile(new URL('./manuscript-data.js', import.meta.url), 'utf8'), compileManuscript(markdown));
  assert.deepEqual(manuscriptSections, parseManuscript(markdown));
  for (const section of manuscriptSections.filter(section => section.part < 2)) {
    const published = narrative.find(page => page.sequenceNumber === section.number);
    assert.equal(published.title, section.title);
    const expected = section.number === 8 ? section.blocks.slice(0, section.blocks.findIndex(block => block.startsWith('### '))) : section.blocks;
    const actual = [...(published.left + published.right).matchAll(/data-manuscript="\d+">([\s\S]*?)<\/div>/g)]
      .flatMap(([, html]) => [...html.matchAll(/<(?:p|h3)>([\s\S]*?)<\/(?:p|h3)>/g)].map(([, block]) => block.replaceAll('href="./supporting-research.html#', 'href="#')));
    assert.deepEqual(actual, expected.map(block => inline(block.replace(/^### /, ''))), section.title);
  }
  assert.deepEqual(operationalStages.map(stage => stage.title), ['Request', 'Plan', 'Acquire', 'Downlink', 'Process', 'Quality check', 'Deliver']);
  assert.throws(() => compileManuscript(markdown.replace('**Output:** Qualified observation request', 'Missing output')), /seven operational stages/);
  assert.throws(() => parseManuscript(markdown.replace('## 02 — Meet Meridian', '## 03 — Meet Meridian')), /unique stable sequence IDs/);
  assert.throws(() => parseManuscript(markdown.replace(/^# Part (II|III) —/gm, (_, part) => `# Part ${part === 'II' ? 'III' : 'II'} —`)), /reading-part order/);
});

test('introduces Earth observation and Meridian before the historical mission and consolidated operations', () => {
  assert.equal(chapters.length, 3);
  assert.equal(narrative.length, 18);
  assert.deepEqual(narrative.slice(0, 8).map(page => page.sequenceNumber), [1, 2, 10, 22, 8, 3, 23, 11]);
  assert.deepEqual(narrative.slice(0, 7).map(page => page.id), ['industry', 'meet-meridian', 'wildfire', 'operational-latency', 'existing-architecture', 'operational-constraints', 'business-impact']);
  assert.match(page('industry').left, /While space exploration is often associated with the discovery of distant planets/);
  assert.equal((page('industry').left.match(/<p>/g) ?? []).length, 5);
  assert.match(text('meet-meridian'), /Based in Rome, Meridian/);
  assert.match(text('meet-meridian'), /fictional Italian company/);
  for (const file of ['meridian-logo-reading.webp', 'meridian-offices-rome-reading.webp', 'meridian-world-map-reading.webp']) {
    assert.ok(text('meet-meridian').includes(file));
    assert.ok(!text('cover').includes(file));
  }
  assert.match(archived('references'), /Annual Report 2025|Space Environment Statistics/);
  assert.match(archived('references'), /All missions, not only Earth observation/);
  assert.match(text('industry'), /changing-planet-observation-reading\.webp/);
  assert.match(text('cover'), /earth-sketch-complete-reading\.webp/);
  assert.match(text('wildfire'), /2 h 09/);
  assert.match(text('wildfire'), /12 h 05/);
  assert.match(page('wildfire').right, /data-wildfire-explorer/);
  assert.match(page('wildfire').right, /\?demo=1/);
  assert.doesNotMatch(page('wildfire').right, /explorer-poster|attica-chart|attica-map-grid/);
  assert.match(page('wildfire').right, /validated direct guided-mission route.*pending/);
  assert.doesNotMatch(text('operational-latency'), /<iframe|doe-operational-latency\.html/);
  assert.match(text('operational-latency'), /8,594\.2 hectares/);
  assert.match(text('operational-latency'), /not a reconstruction of Copernicus activities/);
  assert.doesNotMatch(text('operational-latency'), /<h[3-6]\b/);
  assert.doesNotMatch(text('business-impact'), /<iframe|doe-business-impact\.html/);
  assert.match(text('business-impact'), /48,000 annual requests/);
  assert.match(text('business-impact'), /36\.5%/);
  assert.match(text('business-impact'), /€36 million/);
  assert.match(text('business-impact'), /€24 million/);
  assert.match(text('business-impact'), /€60 million/);
  assert.doesNotMatch(text('business-impact'), /<h[3-6]\b/);
  assert.equal(narrative.findIndex(entry => entry.id === 'business-impact') + 1, narrative.findIndex(entry => entry.id === 'business-case'));
  const businessDecision = text('business-case');
  const postOptions = businessDecision.slice(businessDecision.indexOf('</section><div class="manuscript-prose" data-manuscript="11">'));
  assert.match(postOptions, /The Doe Project explores this third option[\s\S]*?<p><strong>What the historical evidence tells us<\/strong><\/p>/);
  assert.match(postOptions, /28 hours and 47 minutes to 16 hours and 5 minutes — a 44% reduction/);
  assert.match(postOptions, /6 hours and 29 minutes to 2 hours and 25 minutes/);
  assert.match(postOptions, /This raises the question at the heart of The Doe Project/);
  assert.doesNotMatch(text('business-case'), /doe-business-impact\.html/);
  assert.doesNotMatch(text('architecture-deep-dive'), /doe-business-impact\.html/);
  assert.equal((all.match(/data-mission-widget="operations"/g) ?? []).length, 1);
  assert.doesNotMatch(all, /data-mission-widget="(?:intake|applications|timeline|wildfire|decisions|revisit)"|mission-journey|process-map/);
  for (const id of ['customer-request', 'observation-lifecycle', 'mission-debrief']) {
    assert.equal(page(id), undefined);
    assert.equal(legacyAnchors[id], 'existing-architecture');
  }
  assert.equal(legacyAnchors.challenges, 'operational-constraints');
  const contents = renderContents(chapters.map((_, index) => index), pages);
  for (const entry of narrative) assert.ok(contents.includes(`data-toc-section="${entry.id}"`));
});

test('retains the source dataset and all legacy links through real targets or aliases', () => {
  assert.equal(local, source);
  const ids = new Set(pages.map(page => page.id));
  const componentIds = new Set([...all.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id));
  assert.equal(ids.size, pages.length);
  for (const old of createSupportingBook(data).pages) assert.ok(ids.has(old.id) || ids.has(legacyAnchors[old.id]), old.id);
  for (const entry of pages) for (const [, target] of `${entry.left ?? ''}${entry.right ?? ''}`.matchAll(/<a\b[^>]*href="#([^"]+)"/g))
    assert.ok(ids.has(target) || ids.has(legacyAnchors[target]) || componentIds.has(target), `${entry.id} → ${target}`);
  assert.equal(definitions.length, 25);
  assert.deepEqual(definitions.map(([name]) => name), definitions.map(([name]) => name).sort((a, b) => a.localeCompare(b, 'en')));
});

test('both editions preserve the author identity, original opening GIF and fictional doe studies', async () => {
  assert.equal(bookTitle, 'The Doe Project — Agentic Earth-Observation Tasking and Downlink for Space Operator');
  assert.equal(publication.author, 'Lucile Jeanneret');
  assert.ok(text('cover').includes(publication.description));
  assert.doesNotMatch(text('cover'), /Through the example of a wildfire response/);
  assert.doesNotMatch(text('cover'), /Follow an urgent Earth observation mission/);
  for (const id of ['cover', 'back-cover']) assert.match(text(id), /Lucile Jeanneret/);
  assert.doesNotMatch(all.replace(/href="[^"]*"/g, ''), /\bFrontier\b|MISSION ARCHITECTURE|\bAMA\b/i);
  for (const file of ['index.html', 'book.html']) {
    const shell = await readFile(new URL(file, import.meta.url), 'utf8');
    assert.match(shell, /name="author" content="Lucile Jeanneret"/);
    assert.ok(shell.includes(publication.description));
  }
  const trailerText = text('trailer');
  const context = 'Through the example of a wildfire response, this white paper examines the operational challenges faced by satellite operators, from coordinating competing observation requests to managing acquisitions, downlinks and image processing. It explores how AI agents can support decision-making, improve coordination and reduce the time it takes to deliver critical information to those working to protect our planet.';
  assert.ok(trailerText.indexOf(context) >= 0 && trailerText.indexOf(context) < trailerText.indexOf('data-mission-intro-featured'));
  assert.ok(trailerText.indexOf('data-mission-intro-featured') < trailerText.indexOf('A forest can take decades to grow'));
  assert.match(trailerText, /For the wildlife that lives there, a fire can mean losing an entire habitat/);
  assert.match(trailerText, /hectares of forest are disappearing/);
  assert.match(trailerText, /24 hours can change everything/);
  assert.doesNotMatch(trailerText, /A forest is burning|Open the original GIF|Discover Meridian’s world|This is where The Doe Project begins/i);
  assert.equal(createHash('sha256').update(await readFile(new URL('./art/doe-opening-original.gif', import.meta.url))).digest('hex'), '2c9b72eaf4024d0842bb4d5e80ef00c5b625b79503e4c385ef39df98048669e7');
  const provenance = JSON.parse(await readFile(new URL('./art/provenance.json', import.meta.url)));
  for (const name of ['clearing', 'listening', 'onward']) {
    if (name === 'listening') {
      assert.ok(text('business-case').includes(`src="./art/doe-${name}-reading.webp"`));
      assert.match(text('business-case'), /alt="Wide graphite illustration of a doe in a burned forest\./);
    }
    const asset = provenance.assets.find(asset => asset.file === `doe-${name}.png`);
    assert.equal(asset.assetId, `sha256:${createHash('sha256').update(await readFile(new URL(`./art/${asset.file}`, import.meta.url))).digest('hex')}`);
    assert.match(asset.limit, /[Ff]ictional|[Ss]ymbolic/);
  }
  assert.equal((all.match(/class="doe-vignette"/g) ?? []).length, 1);
  assert.doesNotMatch(text('wildfire'), /doe-vignette/);
});

test('contextual sensor plates, cloud overlay and optional orbital research preserve scientific limits', () => {
  const constraints = text('operational-constraints');
  for (const stem of ['sentinel-2-rome-2023', 'sentinel-1-central-italy-2018']) {
    assert.ok(constraints.includes(`${stem}-reading.webp`));
    assert.ok(constraints.includes(`${stem}-original.`));
  }
  for (const value of ['16 March 2023', '6 July 2018', 'not a sensor comparison', 'false colours']) assert.ok(constraints.includes(value), value);
  assert.match(constraints, /class="explorer-open"[^>]+>Open the full Explorer/);
  assert.doesNotMatch(constraints, /explorer-slot|explorer-poster|data-explorer-start|60× speed with exaggerated spacecraft sizes/);
  assert.doesNotMatch(constraints, /Use the full Explorer|The Earth Observation Explorer also allows/);
  assert.equal((constraints.match(/src="[^"]*synthetic-optical-terrain-reading\.webp"/g) ?? []).length, 2);
  assert.match(constraints, /same terrain, only the simulated cloud layer changes/);
  assert.ok(constraints.indexOf('sensor-plate') < constraints.indexOf('Weather, quality and competing work'));
  const orbits = archived('orbital-notes');
  for (const value of ['LEO', 'MEO', 'GEO', 'sun-synchronous', 'Types_of_orbits', 'tracking-and-data-relay-satellites']) assert.ok(orbits.includes(value), value);
  assert.match(archived('image-credits'), /CC BY-SA 3.0 IGO/);
});

test('business options and accelerator status do not turn hypotheses or unavailable assets into outcomes', () => {
  assert.match(text('business-case'), /Expand the operational workforce/);
  assert.match(text('business-case'), /Expand the satellite constellation/);
  assert.match(text('business-case'), /Invest in agentic AI/);
  assert.match(text('business-case'), /hypothesis/);
  for (const value of ['€60M', '3–5×', '+30%', '24 hours', 'Less than 4 hours']) assert.ok(archived('methodology').includes(value), value);
  assert.match(archived('methodology'), /not measured results/);
  assert.equal(page('accelerator').title, 'Build it yourself');
  assert.ok(page('accelerator').doe);
  assert.match(page('accelerator').left, /<a class="btn big" href="https:\/\/github\.com\/ljeanner\/ama-the-doe-project"/);
  assert.doesNotMatch(page('accelerator').left, /Add the GitHub repository link/);
});

test('retains earlier research and artwork outside the replacement architecture', async () => {
  for (const id of ['references', 'image-credits']) {
    const previous = createSupportingBook(data).pages.find(page => page.id === id);
    for (const [, url] of (previous.left + previous.right).matchAll(/href="(https:[^"]+)"/g)) assert.ok(archived(id).includes(url), url);
  }
  for (const value of ['13 November 2026', 'ground_truth', 'tool_definitions', 'Global', 'Data Zone', 'Foundry Toolboxes', 'Prompt Shields', 'Task Adherence', 'OpenTelemetry', 'Application Insights', 'Control Plane', 'rollback', 'Idempotency key']) assert.ok(archived('technical-notes').includes(value), value);
  for (const value of ['proposal', '2030', 'NIS2', 'GDPR', 'Dual-use', 'Copernicus', 'deterministic checks', 'exact plan version']) assert.ok(archived('regulatory-notes').includes(value), value);
  assert.match(archived('architecture-notes'), /On-premises \/ private-cloud operations/);
  assert.match(archived('architecture-notes'), /Isolated control environment/);
  assert.ok(page('target-architecture').doe);
  assert.equal(page('building-with-foundry'), undefined);
  assert.equal(createHash('sha256').update(await readFile(new URL('./art/foundry-agents-graphite.png', import.meta.url))).digest('hex'), 'e5363861c181a4d8bb51226a4e61bf96c1f7dc61152e63966e638a392da0d727');
  assert.doesNotMatch(all, /supplied (?:report|DOCX|case|deployment)|HTTP 40[36]|Researcher report|reference 15 was not present/);
});
