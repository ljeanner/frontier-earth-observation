import { manuscriptParts, manuscriptSections } from './manuscript-data.js';
import { missionData } from './mission-data.js';
import { sketch, spacecraft } from './process-illustrations.js';
import { atticaHistoricalChapter, atticaBibliography, atticaProductGallery, atticaEvidenceNotes } from './attica-timeline.js';
import { explorerEntries } from './explorer-preview.js';
import { doeSections } from './doe-chapter-data.js';
import { agentCostSection } from './agent-cost.js';

const ids = {
  1: 'industry', 2: 'meet-meridian', 10: 'wildfire', 22: 'operational-latency', 8: 'existing-architecture',
  3: 'operational-constraints', 23: 'business-impact', 11: 'business-case', 18: 'introducing-doe',
  12: 'agents-and-workflows', 13: 'agent-responsibilities', 14: 'system-integration',
  15: 'building-with-foundry', 19: 'security-governance', 20: 'target-architecture',
  21: 'accelerator',
};
const readingOrder = [1, 3, 2, 10, 8, 22, 23, 11];
const publishedSections = readingOrder.map(number => manuscriptSections.find(section => section.number === number));
const platformSections = [
  { id: 'building-with-foundry', title: 'Building agents with Microsoft Foundry' },
  { id: 'unifying-with-fabric', title: 'Unifying operations with Microsoft Fabric' },
];
const renderedDoeSections = doeSections.flatMap(section => section.id === 'design-principles'
  ? [...platformSections, section]
  : section.id === 'agentic-wildfire'
    ? [section, { id: 'agent-run-costs', title: 'The cost of running the agents', html: agentCostSection() }]
    : [section]);
export const manuscriptChapters = manuscriptParts.slice(0, 2).map((title, part) => {
  const sections = publishedSections.filter(section => section.part === part);
  return {
    number: String(part + 1).padStart(2, '0'), title, id: ids[sections[0].number],
    sections: sections.map(section => [ids[section.number], section.title]),
  };
});
manuscriptChapters.push({
  number: '03', title: 'The Doe Project', id: 'introducing-doe',
  sections: renderedDoeSections.filter(section => section.id !== 'references').map(section => [section.id, section.title]),
});

export const legacyAnchors = Object.freeze({
  'customer-request': 'existing-architecture', 'observation-lifecycle': 'existing-architecture',
  'mission-debrief': 'existing-architecture', 'deployment-and-evaluation': 'implementation-rollout',
  'orbital-network': 'operational-constraints', 'sensors-and-customers': 'operational-constraints',
  customers: 'meet-meridian',
  couverture: 'cover', 'page-de-garde': 'cover', 'title-page': 'cover',
  resume: 'trailer', abstract: 'trailer', sommaire: 'contents',
  industrie: 'industry', contraintes: 'operational-constraints', regulation: 'operational-constraints',
  'rights-and-data': 'operational-constraints', 'safety-and-approval': 'design-principles',
  existant: 'existing-architecture', 'business-applications': 'existing-architecture',
  'current-planning': 'existing-architecture', 'information-boundaries': 'existing-architecture',
  accelerateur: 'accelerator', incendie: 'wildfire', 'mission-lab': 'wildfire',
  challenges: 'operational-constraints', 'operational-bottlenecks': 'operational-constraints', 'continuous-planning': 'agent-responsibilities',
  'hybrid-connectivity': 'target-architecture', 'autonomy-and-mcp': 'agent-responsibilities',
  'foundry-dataset': 'target-architecture', 'foundry-deployment': 'target-architecture',
  'foundry-runtime': 'target-architecture', 'foundry-safeguards': 'design-principles',
  'foundry-operations': 'implementation-rollout', glossaire: 'operational-constraints', definitions: 'operational-constraints',
  sources: 'references', colophon: 'references', 'publication-notes': 'business-case',
  'system-integration': 'target-architecture',
  'security-governance': 'design-principles', 'technical-notes': 'architecture-deep-dive',
  'regulatory-notes': 'operational-constraints', 'architecture-notes': 'existing-architecture',
  'orbital-notes': 'industry', 'historical-attica': 'wildfire', glossary: 'operational-constraints',
  'historical-evidence': 'wildfire',
  methodology: 'business-case', 'image-credits': 'references',
  quatrieme: 'back-cover',
});

export const escape = value => String(value).replace(/[&<>"']/g, character =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
export const inline = text => escape(text)
  .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+|#[\w-]+)\)/g, '<a href="$2">$1</a>')
  .replace(/`([^`]+)`/g, '<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
const prose = (section, blocks = section.blocks) => `<div class="manuscript-prose" data-manuscript="${section.number}">${blocks.map(block =>
  block.startsWith('### ') ? `<h3>${inline(block.slice(4))}</h3>` : `<p>${inline(block)}</p>`).join('')}</div>`;
function businessChoices(section) {
  const starts = section.blocks.flatMap((block, index) => block.startsWith('### ') ? [index] : []);
  if (starts.length !== 3) throw new Error('The business decision requires three canonical options.');
  const evidenceSectionStart = section.blocks.indexOf('**What the historical evidence tells us**');
  const postOptionsStart = evidenceSectionStart > 0 ? evidenceSectionStart - 1 : section.blocks.length - 1;
  return prose(section, section.blocks.slice(0, starts[0])) +
    `<section class="business-choice-switcher" data-business-choices aria-label="Compare strategic options">
      <nav class="business-choice-selector" aria-label="Strategic options">${starts.map((start, index) =>
        `<button type="button" id="business-choice-${index}" data-business-option="${index}" aria-pressed="${index === 0}" aria-controls="business-option-${index}" aria-label="${escape(section.blocks[start].slice(4))}">${escape(section.blocks[start].slice(4))}</button>`).join('')}</nav>
      ${starts.map((start, index) => `<section class="business-option" id="business-option-${index}" data-business-panel="${index}" aria-labelledby="business-choice-${index}" ${index === 0 ? '' : 'hidden'}>
        ${prose(section, section.blocks.slice(start, starts[index + 1] ?? postOptionsStart))}
      </section>`).join('')}
    </section><div class="business-choice-conclusion">${prose(section, section.blocks.slice(postOptionsStart, evidenceSectionStart > 0 ? evidenceSectionStart : undefined))}</div>`;
}
const plate = html => html.replace(/<span class="section-label">[\s\S]*?<\/span>/, '').replace(/<h2>[\s\S]*?<\/h2>/, '');
const widget = (name, variant = '') => `<section class="mission-widget" data-mission-widget="${name}"${variant ? ` data-variant="${variant}"` : ''} aria-label="${escape(name.replace(/-/g, ' '))}"><p>Preparing the shared teaching scenario…</p></section>`;
const image = (file, alt, caption, extra = '') => `<figure class="manuscript-illustration ${extra}"><img src="./art/${file}" alt="${escape(alt)}"><figcaption>${caption}</figcaption></figure>`;
const doeVignette = (name, alt, caption) => `<figure class="doe-vignette"><a href="./art/doe-${name}.png" target="_blank" rel="noopener noreferrer"><img src="./art/doe-${name}-reading.webp" alt="${escape(alt)}"></a><figcaption>${caption}</figcaption></figure>`;
const noteLink = (id, label) => `<p class="support-link"><a href="#${id}">${label} →</a></p>`;

const orbitSource = 'https://www.esa.int/Enabling_Support/Space_Transportation/Types_of_orbits';
const downlinkSource = 'https://www.esa.int/Enabling_Support/Space_Engineering_Technology/Data_Systems';
const orbitReferences = `<p class="plate-note orbital-sources">Sources: <a href="${orbitSource}" target="_blank" rel="noopener noreferrer">ESA — Types of orbits</a>; <a href="${downlinkSource}" target="_blank" rel="noopener noreferrer">ESA — Data Systems</a>; <a href="https://www.nasa.gov/mission/tracking-and-data-relay-satellites/" target="_blank" rel="noopener noreferrer">NASA — Tracking and Data Relay Satellites</a>. Consulted 16 November 2026.</p>`;
const conceptFigure = (kind, drawing, caption) => `<figure class="orbital-concept-figure" data-orbital-concept="${kind}">${drawing}<figcaption>${caption}</figcaption></figure>`;

function missionTypesDrawing() {
  const id = 'orbital-basics-missions';
  return sketch('Three mission families: an observation satellite measures terrain, a communications satellite relays signals between ground terminals, and navigation satellites broadcast signals to a receiver.', id, `
    <path d="M37 273Q137 226 240 273M288 273Q390 226 492 273M549 273Q649 226 754 273" opacity=".65"/>
    ${spacecraft(id, 138, 82)}
    <path d="M138 102L93 253M138 102L190 253" stroke-dasharray="4 5" opacity=".5"/>
    <path d="M94 252L138 241L190 253L144 266Z" fill="url(#${id})" stroke="var(--green)" stroke-width="2"/>
    ${spacecraft(id, 391, 82)}
    <path d="M320 246L383 104M399 104L462 246" stroke="var(--green)" stroke-dasharray="5 5"/>
    <path d="M374 114L383 104L383 118M450 237L462 246L462 232" stroke="var(--green)"/>
    <path d="M306 249L321 236L336 249M321 237V270M449 249L464 236L479 249M464 237V270"/>
    <g transform="translate(568 78) scale(.5)">${spacecraft(id, 0, 0)}</g>
    <g transform="translate(657 46) scale(.5)">${spacecraft(id, 0, 0)}</g>
    <g transform="translate(736 98) scale(.5)">${spacecraft(id, 0, 0)}</g>
    <path d="M568 92L653 242M657 60L653 242M736 112L653 242" stroke-dasharray="4 5" opacity=".6"/>
    <circle cx="653" cy="248" r="10" fill="url(#${id})"/><path d="M653 258V272"/>
    <circle cx="712" cy="185" r="24"/><path d="M712 170V185L724 194"/>
    <g fill="currentColor" stroke="none" font-family="Georgia,serif" font-size="30">
      <text x="77" y="326">Observe</text><text x="351" y="326">Relay</text><text x="594" y="326">Navigate</text>
    </g>`);
}

function orbitPanel(id, kind) {
  const settings = {
    leo: { rx: 66, ry: 45, angle: -35, x: 185, y: 133, label: 'LEO', altitude: 'Below ~2,000 km' },
    meo: { rx: 95, ry: 64, angle: -22, x: 210, y: 112, label: 'MEO', altitude: 'Between LEO &amp; GEO' },
    geo: { rx: 100, ry: 59, angle: 0, x: 234, y: 166, label: 'GEO', altitude: '~35,786 km' },
  }[kind];
  if (!settings) throw new Error(`Unknown orbit illustration: ${kind}`);
  const { rx, ry, angle, x, y, label, altitude } = settings;
  return `<ellipse cx="134" cy="166" rx="${rx}" ry="${ry}" transform="rotate(${angle} 134 166)" ${kind === 'geo' ? 'stroke="var(--green)" stroke-width="2"' : 'stroke-dasharray="5 4"'}/>
    <circle cx="134" cy="166" r="38" fill="var(--paper)"/>
    <path d="M108 143q19-15 30 3l-5 15 18 12-10 23-19-9 2-17-19-9Z" fill="url(#${id})" opacity=".7"/>
    ${kind === 'geo' ? '<path d="M100 166H168" opacity=".4"/><path d="M109 192Q134 205 158 191M152 188L158 191L155 197" opacity=".65"/>' : ''}
    <g transform="translate(${x} ${y}) scale(.42)">${spacecraft(id, 0, 0)}</g>
    <g fill="currentColor" stroke="none" text-anchor="middle" font-family="Georgia,serif">
      <text x="134" y="57" font-size="30">${label}</text>
      <text x="134" y="291" font-size="24">${altitude}</text>
    </g>`;
}

export function orbitTypeDrawing(kind) {
  const id = `orbital-basics-altitudes-${kind}`;
  const descriptions = {
    leo: 'LEO: an example low Earth orbit, below about 2,000 kilometres. Schematic, not to scale.',
    meo: 'MEO: an example medium Earth orbit between LEO and geostationary altitude. Schematic, not to scale.',
    geo: 'GEO: a circular equatorial orbit about 35,786 kilometres above Earth, matching its rotation. Schematic, not to scale.',
  };
  return sketch(descriptions[kind], id, orbitPanel(id, kind), '0 0 270 315');
}

function orbitTypesDrawing() {
  const id = 'orbital-basics-altitudes';
  return sketch('Three separate schematic views of Earth and example orbits: LEO close to Earth, MEO farther away, and circular equatorial GEO. Distances are not to scale; the LEO and MEO inclinations shown are examples, not requirements.', id,
    ['leo', 'meo', 'geo'].map((kind, index) => `<g transform="translate(${index * 266} 0)">${orbitPanel(id, kind)}</g>`).join(''));
}

function meridianCompany(section) {
  return `<section class="meridian-company-plate wide-block" aria-label="Meridian and its mission">
    <div class="meridian-company-introduction">
      ${image('meridian-logo-reading.webp', 'Meridian wordmark beside a graphite Earth, inclined orbit and satellite dot.', '', 'meridian-logo')}
      ${prose(section)}
    </div>
    <div class="meridian-company-drawings">
      ${image('meridian-offices-rome-reading.webp', 'Conceptual Meridian offices in Rome, with a stone facade, trees and an orbital emblem beside the entrance.', '')}
      ${image('meridian-world-map-reading.webp', 'Graphite world map locating Meridian in Rome, Italy, with an enlarged Italian peninsula inset.', '')}
    </div>
    <p class="plate-note">Fictional company. Illustrations are conceptual.</p>
  </section>`;
}

function agentConcept() {
  return `<figure class="si-diagram" aria-label="Agent components and mechanism boundaries"><div class="agent-ingredients">${[
    'Instructions', 'Model', 'Context', 'Tools', 'State', 'Permissions', 'Policies', 'Human approval',
  ].map(title => `<div class="domain"><strong>${title}</strong></div>`).join('')}</div>
  <dl class="mechanism-comparison" aria-label="Choose the mechanism for the responsibility"><div><dt>Agent</dt><dd>Context gathering and bounded option selection</dd></div><div><dt>Workflow</dt><dd>Known states, approvals, retries and routing</dd></div><div><dt>Deterministic solver</dt><dd>Resource conflicts, windows and feasibility</dd></div></dl>
  <figcaption>Model, tools and workflow have distinct responsibilities.</figcaption></figure>`;
}
function foundryJourney() {
  return `<ol class="process-list" aria-label="Foundry engineering lifecycle">${[
    ['Responsibility', 'Define each agent’s work and authority.'],
    ['Model', 'Compare candidates on the same mission cases.'],
    ['Tools', 'Connect approved operations and authorized sources.'],
    ['Evaluation', 'Test tool calls, constraints, evidence and approvals.'],
    ['Deployment', 'Approve processing geography, network paths and data handling.'],
    ['Observability', 'Trace the request, compare changes and retain release evidence.'],
  ].map(([title, detail]) => `<li><strong>${title}</strong><span>${detail}</span></li>`).join('')}</ol>`;
}

// Editorial figures intentionally use native HTML/CSS and the shared publication tokens.
function latencyEvidence() {
  const stages = [['Before acquisition','2 h 09','17.8%',17.8],['After acquisition','9 h 56','82.2%',82.2]];
  return `<div class="doe-evidence">
    <p>Copernicus EMS activation EMSR746 documents three milestones on 12 August 2024. The 12 h 05 interval begins at service activation, not at the initial customer request.</p>
    <figure class="evidence-figure"><div class="latency-figure"><div class="latency-ring" role="img" aria-label="17.8 percent before acquisition; 82.2 percent after acquisition"><div><strong>12 h 05</strong><small>Activation to map delivery</small></div></div><div class="latency-key">${stages.map(([label,time,pct],i)=>`<div><span class="swatch s${i}"></span><strong>${pct}</strong><span>${label} · ${time}</span></div>`).join('')}</div></div>
    <div class="milestone-line"><div><strong>06:56</strong><span>Activation</span></div><div><strong>09:05</strong><span>Image captured</span></div><div><strong>19:01</strong><span>Map published</span></div></div><div class="proportional-bar" aria-hidden="true"><span style="width:17.8%"></span><span style="width:82.2%"></span></div><figcaption>Historical timestamps, UTC. <a href="https://storymaps.arcgis.com/stories/e72e6348c2f04c1f80e934345e796feb">Copernicus mission account</a> · <a href="https://eu-space.europa.eu/node/2446">Sentinel-2 acquisition</a>. Individual downlink, processing and validation times are unknown.</figcaption></figure>
    <p>More than four fifths of the elapsed time came after the satellite captured the image. This does not establish that the time was avoidable. The 11:56 UTC public update reported ongoing mapping activity, but does not establish when the Sentinel-2 image was received.</p>
    <h3>Evidence that coordination matters</h3><p>A 2021 study of 73 Copernicus flood mapping activations compared missions with and without pre-tasking. Median end-to-end delivery fell from 28 h 47 to 16 h 05, a reduction of 44%. The study concerns flood mapping and early warning, not AI agents or wildfire downlink optimisation.</p>
    <figure class="evidence-figure"><div class="study-bars">${[['Without pre-tasking','28 h 47',100],['With pre-tasking','16 h 05',55.88]].map(([label,time,pct],i)=>`<div><span>${label}</span><strong>${time}</strong><div class="study-track"><span class="s${i}" style="width:${pct}%"></span></div></div>`).join('')}</div><figcaption><a href="https://doi.org/10.3390/rs13112114">Wania et al. (2021), Remote Sensing 13(11), 2114</a>. Stage medians are independent and are not additive.</figcaption></figure>
    <table class="matrix evidence-table"><thead><tr><th>Median interval</th><th>Without pre-tasking</th><th>With pre-tasking</th></tr></thead><tbody><tr><th>Activation → acquisition</th><td>14 h 14</td><td>6 h 49</td></tr><tr><th>Acquisition → image delivery</th><td>6 h 29</td><td>2 h 25</td></tr><tr><th>Image delivery → map delivery</th><td>4 h 51</td><td>3 h 59</td></tr></tbody></table>
    <h3>Where agents could help</h3><div class="evidence-grid">${[['Before acquisition','Qualify requests, reconcile priorities and compare feasible plans.','Orbits, weather and sensor capabilities still constrain observation.'],['After acquisition','Coordinate contacts, trigger processing, track exceptions and prepare delivery.','Station visibility, bandwidth, processing capacity and expert validation remain constraints.']].map(([title,action,boundary])=>`<section><h4>${title}</h4><p>${action}</p><small>${boundary}</small></section>`).join('')}</div><p>These are candidate improvements, not measured savings. The study motivates testing Meridian's own operational hypotheses.</p>
  </div>`;
}
function businessEvidence() {
  return `<div class="doe-evidence"><h3>What we know about Meridian</h3>
  <p>For this fictional business case, Meridian handles an estimated 48,000 requests a year at approximately €2,500 per request: an annual baseline of €120 million.</p>
  <h3>Potential market drivers</h3>
  <table class="matrix evidence-table"><thead><tr><th>Driver</th><th>Impact</th></tr></thead><tbody><tr><th>Demand for imagery within four hours</th><td>Emergency response organisations may need faster access to imagery.</td></tr><tr><th>Civil protection requirements</th><td>Timely imagery can support urgent decisions.</td></tr><tr><th>Defence requirements</th><td>Some missions may require near-real-time intelligence.</td></tr></tbody></table>
  <p>These needs suggest an opportunity for a premium service delivering imagery within four hours. Demand, willingness to pay and the ability to meet that commitment still need to be validated.</p>
  <h3>Illustrative commercial hypothesis</h3>
  <table class="matrix evidence-table"><thead><tr><th>Metric</th><th>Value</th></tr></thead><tbody><tr><th>Premium pricing</th><td>3× to 5× the standard price for a proposed guaranteed sub-four-hour service</td></tr><tr><th>Estimated additional annual revenue</th><td>€60M under the full-adoption scenario</td></tr><tr><th>Additional effective capacity</th><td>+30% through improved downlink utilisation</td></tr><tr><th>New satellites required</th><td>None assumed in this scenario</td></tr></tbody></table>
  <figure class="evidence-figure"><div class="revenue-stack"><span style="width:66.6667%">€120M</span><span style="width:20%">+€36M</span><span style="width:13.3333%">+€24M</span></div><div class="evidence-grid"><section><h4>More requests</h4><p>14,400 additional requests × €2,500 = €36M.</p><small>30% effective capacity increase; all capacity sold.</small></section><section><h4>Premium services</h4><p>3,200 existing requests × €7,500 incremental price = €24M.</p><small>€10,000 critical price versus €2,500 standard; eligible demand only.</small></section></div><figcaption>Illustrative revenue, not profit or a validated forecast. No new satellites assumed; downlink must be the binding constraint and other resources must absorb the extra work.</figcaption></figure>
  <div class="evidence-grid"><section><strong class="metric-value">−30%</strong><h4>Delivery latency target</h4><p>12 h 05 → about 8 h 28 with acquisition time unchanged.</p></section><section><strong class="metric-value">+30%</strong><h4>Effective capacity target</h4><p>65% → 84.5% assumed downlink utilisation, a relative increase.</p></section></div>
  <p>A four-hour post-acquisition premium service is a separate feasibility-based target, not a consequence of the average latency reduction. Validate demand, displaced missions, marginal costs, implementation costs, product quality and SLA compliance before claiming return.</p><p><a href="./supporting-research.html#methodology">Financial assumptions and evaluation methodology →</a></p></div>`;
}
function agentLiteracy() {
  return `<div class="doe-evidence"><h3>Beyond the chatbot</h3><p>An agent can be invoked by an operator, triggered by an application event or schedule, or called by another agent. It may return information, request approval, execute a permitted tool action, emit an event or hand work to another agent. Its trigger does not determine its authority.</p>
    <figure class="agent-anatomy evidence-figure" aria-label="Agent triggers, components and outcomes"><small>TRIGGERS</small><div class="anatomy-row"><span>Human request</span><span>System event / schedule</span><span>Agent delegation</span></div><span class="anatomy-arrow" aria-hidden="true">↓</span><div class="anatomy-core"><strong>AI agent</strong><span>Objective · instructions · reasoning</span><div class="anatomy-row"><span>Model</span><span>Knowledge &amp; state</span><span>Tools &amp; APIs</span></div><small>Identity · permissions · safeguards</small></div><span class="anatomy-arrow" aria-hidden="true">↓</span><div class="anatomy-row"><span>Inform / request approval</span><span>Act / emit event</span><span>Delegate / hand off</span></div><small>OUTCOMES</small><figcaption>Human-driven, event-driven and multi-agent workflows can share the same bounded authority model.</figcaption></figure>
    <h3>Autonomy is a design decision</h3><div class="autonomy-spectrum">${[['Assist','Explain a request; the operator decides.'],['Recommend','Propose a new observation window for approval.'],['Act with supervision','Reserve a contact under an approved plan; escalate exceptions.'],['Bounded autonomy','Distribute an already validated product under policy.']].map(([title,example],i)=>`<details ${i===0?'open':''}><summary>${title}</summary><p>${example}</p></details>`).join('')}</div><p>This spectrum is illustrative, not a universal classification. Meridian's L3/L4 assignments must be read with each agent's explicit permissions and approval gates. A language model never authorises spacecraft commands.</p></div>`;
}
function fabricNarrative() {
  return `<div class="doe-evidence">
    <p>Meridian already has operational applications and business systems. Fabric provides a shared analytical and semantic view of the permitted data they produce, without replacing their authority over mission state.</p>
    <div class="evidence-grid"><section><h4>Unify permitted data</h4><p>Bring CRM, request states, contact utilisation and agent decisions into OneLake through appropriate links, mirroring or event ingestion.</p></section><section><h4>Give data meaning</h4><p>Define operational KPIs in semantic models and relate customers, contracts, requests, passes and products through Fabric IQ.</p></section></div>
    <p>Foundry agents can use approved business context while deterministic mission applications retain the authoritative records. Restricted imagery stays in its approved environment. Connector support, identity, network boundaries and ingestion latency must be verified.</p>
    <h3>Doe Control Tower</h3>
    <p>For each customer request, the Doe Control Tower brings the mission journey into one view. Mission controllers can follow each stage, review agent decisions and approval exceptions, and audit the activity behind an outcome. Direct links to the agents’ conversations in Foundry let them examine the underlying exchanges.</p>
    <figure class="control-plane-demo"><img loading="lazy" src="./art/meridian-control-plane-demo.gif" alt="Doe Control Tower demonstrating request status, agent activity and human decisions"><figcaption>The Doe Control Tower was developed with Rayfin and queries Fabric data directly.</figcaption></figure>
    <p>AI agents can also bring information to people where they already work. Publishing the mission orchestrator in Copilot would let a mission controller ask natural-language questions about customer requests without leaving that environment. This complements the Control Tower: one offers a structured operational view, while the other provides a conversational way to explore the same work.</p>
    <figure class="control-plane-demo"><video controls playsinline preload="metadata" poster="./art/playground-fast-poster.webp" aria-label="Demonstration of the mission orchestrator in a Copilot interface"><source src="./art/playground-fast.mp4" type="video/mp4">Your browser cannot play this video. <a href="./art/playground-fast.mp4">Download the demonstration.</a></video><figcaption>A mission operator can chat with the Mission Orchestrator agent in Copilot.</figcaption></figure>
    <p><a href="#architecture-deep-dive">Explore the detailed integration and control plane →</a></p>
  </div>`;
}

function supportingPage(id, title, sourcePages) {
  return {
    id, title, type: 'back', label: 'NOTE', left: '', right: sourcePages.map(page =>
      `<details class="supporting-note"><summary>${escape(page.title)}</summary><div>${page.left}${page.right}</div></details>`).join(''),
  };
}
const matrix = (headings, rows) => `<table class="matrix"><thead><tr>${headings.map(label => `<th scope="col">${label}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map((value, index) => `<${index ? 'td' : 'th scope="row"'}>${value}</${index ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</tbody></table>`;
function sourceTable(page) {
  const table = (page.left + page.right).match(/<table\b[\s\S]*?<\/table>/)?.[0];
  if (!table) throw new Error(`Missing reference table: ${page.id}`);
  return table;
}
function technicalNotes(old) {
  const entry = (title, text, body, detail = '') => ({ title, left: `<p>${text}</p>`, right: body + (detail ? `<details class="technical-detail"><summary>Implementation detail</summary>${detail}</details>` : '') });
  return [
    entry('Mission record and replanning',
      'The orchestrator keeps one versioned mission record. Each change has an owner, so one agent cannot silently overwrite another’s reservation. When a new request, a weather update, a station conflict or a failed quality check arrives, the plan is recomputed from a consistent snapshot, keeping approved work stable where possible. Before retrying an action, the orchestrator checks its last status; if the plan has changed, it checks whether the approval still applies.',
      sourceTable(old('continuous-planning')),
      old('continuous-planning').right.replace(/<span class="section-label">[\s\S]*?<\/span>|<h2>[\s\S]*?<\/h2>|<aside[\s\S]*?<\/aside>/g, '')),
    entry('Hybrid integration',
      'Mission and enterprise sources each retain their own access boundary.',
      matrix(['Source', 'Rule'], [
        ['Mission systems via self-hosted MCP gateway', 'Narrow, typed adapters with separate read, reserve and execution-request scopes'],
        ['SharePoint procedures', 'Retrieved under the user’s identity, with version and effective date. A procedure informs a decision; it never grants a permission'],
        ['CRM and analytics', 'Entitlements and SLA terms read from the system of record, with the policy version used'],
      ]) + '<p class="note-foot">MCP authorisation secures the integration; it does not prove the business action is authorised.</p>',
      '<h4>Tool contracts</h4>' + sourceTable(old('hybrid-connectivity'))),
    entry('Model selection',
      'Start from the job, not a favourite model. Foundry lets Meridian compare up to three candidates on the same instructions, tools and test state. Measure cost across the whole task rather than per token, and keep a selection record per agent: the five agents do not need the same model. A language-model benchmark says nothing about optical or radar processing accuracy, which needs its own qualification.',
      sourceTable(old('building-with-foundry'))),
    entry('Evaluation cases',
      'Each test case states the mission situation, what the agent may know and what a correct outcome looks like. Cover the exceptions, not only the request: ambiguous coordinates, a protected commitment, a contact that is visible but not confirmed, a product whose rights forbid delivery, stale data, duplicates and injection attempts. Include legitimate crisis vocabulary such as fire or explosion. Domain experts approve the expected outcomes, and tuning and validation sets stay separate.',
      matrix(['Test record', 'Required evidence'], [
        ['Initial state', 'Request, permitted context, policy versions and available tools'],
        ['Expected outcome', 'Required and prohibited actions, including the resulting API state'],
        ['Validation', 'Domain-owner review and an independent, versioned validation set'],
      ]),
      '<p>Map the fields required by the selected evaluator; one schema is not universal.</p>' + sourceTable(old('foundry-dataset'))),
    entry('Deployment choices',
      'Choose where inference runs according to the customer contract, the data classification and the recipient. Global, Data Zone and geography-based deployments are different answers: check the exact processing footprint rather than the resource name. Restricted image pixels stay in GeoFactory; agents only exchange identifiers, metadata and results. Apply the same boundary to evaluation judges and traces. GDPR, licensing and export obligations need their own legal review.',
      sourceTable(old('foundry-deployment'))),
    entry('Runtime and tools',
      'A prompt agent runs in Foundry’s managed runtime, a hosted agent brings its own code, and an agent running elsewhere can still be observed and evaluated. Give each agent only the capabilities its job needs: narrow typed operations, not a general shell into mission systems. Foundry Toolboxes group each agent’s tools behind an MCP endpoint, while the self-hosted gateway still controls access to Meridian’s hybrid environment. A tool approval is not MissionControl’s authorisation of a command.',
      sourceTable(old('foundry-runtime')),
      '<p>Choose runtime features according to supported models, regions and connectivity. A Toolbox change changes the agent’s reachable capabilities and requires evaluation.</p>'),
    entry('Safeguards and evaluation',
      'Guardrails can inspect user input, tool calls, tool responses and outputs; Prompt Shields detects injected instructions. Test them on real crisis requests so that useful vocabulary is not blocked. Before release, Foundry evaluators assess intent, task completion and tool use, while code-based checks verify exact facts: schema, coordinates, duplicates and the final state of the mission system. A described reservation is not a reservation: check the system.',
      matrix(['Check', 'Evidence'], [
        ['Guardrails', 'Injection detection and appropriate treatment of legitimate crisis vocabulary'],
        ['Evaluators', 'Intent, task completion, tool selection and use of returned evidence'],
        ['Code-based checks', 'Exact schema, coordinates, plan version, duplicate-action prevention and authoritative API receipt'],
      ]),
      '<p>Confirm intervention coverage for the selected integration. Agent policy replaces the model guardrail policy; do not assume omitted controls survive. Runtime Task Adherence signals and offline evaluator scores serve different purposes. Calibrate rubric judges with domain experts and retain their versions.</p>'),
    entry('Observation and governance',
      'Tracing, based on OpenTelemetry and Application Insights, follows a request across the five agents and their APIs; business events record reservations, quality reviews and approvals. Control Plane gives the inventory and governance view of the agents, while MissionControl keeps authority over space operations. Any change of model, prompt, tool or policy re-runs the relevant tests, and an observed failure becomes a regression case.',
      matrix(['Record', 'Purpose'], [
        ['Trace', 'Correlated calls, errors, latency and permitted telemetry'],
        ['Business event', 'Reservations, quality decisions and approvals'],
        ['Release record', 'Owner, configuration versions, regression results and rollback'],
      ]),
      '<p>Configure masking, access and retention; keep required audit events separate from sampled traces. Bound monitoring volume and cost, retain judge versions and inspect failures by customer profile and risk.</p>'),
  ];
}
function cleanSupporting(html) {
  return html
    .replace(/<a class="text-button" href="#[^"]+"[^>]*>[\s\S]*?<\/a>/g, '')
    .replace(/(?:FIELD STUDY|INSTRUMENT STUDY|ENGINEERING STUDY|OPERATIONS STUDY|PLATE [\w.]+|FIG\. [\d.]+|CLOSING PLATE)\s*—\s*/g, '')
    .replace(/Chapter 5/g, 'Part III').replace(/Chapter 7/g, 'the wildfire case')
    .replace(/<span class="section-label">[\s\S]*?<\/span>/g, '')
    .replace(/section 3\.3/g, 'the supporting safety notes');
}

export function createManuscriptBook(data, supporting, helpers) {
  if (data.wildfireScenario.requestId !== missionData.attica.requestId ||
      data.wildfireScenario.deadlineHours * 3600000 !== Date.parse(missionData.attica.deadline) - Date.parse(missionData.attica.start))
    throw new Error('The approved manuscript scenario and shared source data disagree.');
  const old = id => {
    const page = supporting.pages.find(page => page.id === id);
    if (!page) throw new Error(`Missing supporting content: ${id}`);
    return page;
  };
  const art = {};
  const openingSources = `<p class="opening-sources">¹ <a href="https://sdup.esoc.esa.int/discosweb/statistics/" target="_blank" rel="noopener noreferrer">ESA, Space Environment Statistics</a>, updated 13 November 2026. All missions, not only Earth observation. ² <a href="https://dataspace.copernicus.eu/news/2026-9-24-copernicus-data-space-ecosystem-cdse-releases-annual-report-2025" target="_blank" rel="noopener noreferrer">Copernicus Data Space Ecosystem, Annual Report 2025</a>. Consulted 15 November 2026.</p>`;
  art[1] = image('changing-planet-observation-reading.webp', 'Graphite Earth-observation satellite above a conceptual coastline, agricultural fields, a river and a city; a sage outline marks an illustrative observation area.', 'Conceptual drawing.', 'industry-observation');
  art[2] = '<p class="plate-note">Meridian is a fictional Italian company used throughout this article.</p>';
  art[3] = '';
  art[8] = widget('operations') + noteLink('architecture-notes', 'Current hosting and operational authority');
  const trailer = { id: 'trailer', title: 'The opening story', type: 'front', label: '—', left: '', right: `<section class="mission-intro" aria-label="The illustrated opening story">
    <div class="mission-intro-copy">
      <p>Through the example of a wildfire response, this white paper examines the operational challenges faced by satellite operators, from coordinating competing observation requests to managing acquisitions, downlinks and image processing. It explores how AI agents can support decision-making, improve coordination and reduce the time it takes to deliver critical information to those working to protect our planet.</p>
    </div>
    <div class="mission-intro-slot" data-mission-intro-featured data-state="idle">
      <button type="button" data-mission-intro-start hidden>Reload the film</button>
      <p class="sr-only" data-mission-intro-status role="status">Loading the original animated GIF. No audio.</p>
    </div>
    <div class="mission-intro-copy">
      <p>A forest can take decades to grow and only a few hours to burn. For the wildlife that lives there, a fire can mean losing an entire habitat.</p>
      <p>Satellite imagery can help emergency services understand how a fire is spreading and decide where to intervene. But obtaining that information takes time. And while teams are working to deliver it, hectares of forest are disappearing.</p>
      <p>When it comes to protecting our forests and their biodiversity, 24 hours can change everything.</p>
    </div>
    </section>` };
  art[11] = doeVignette('listening', 'Wide graphite illustration of a doe in a burned forest. Embedded text reads: “24 hours can change everything,” “Meet The Doe Project,” and “Coordinating Earth Observation with AI Agents.”', 'While plans change, life on the ground continues. Fictional study, not the Varnavas landscape.');
  art[12] = agentConcept();
  art[13] = widget('agents') + noteLink('technical-notes', 'Delegation levels, durable state and release gates');
  art[14] = '<p class="support-link"><a href="#agent-responsibilities">Agent-specific access and approval boundaries</a></p>' +
    noteLink('regulatory-notes', 'Legal, data and command-authorization qualifications');
  art[15] = `<figure class="manuscript-illustration foundry-deployment wide-block">
    <a href="./art/foundry-agents-graphite.png" target="_blank" rel="noopener noreferrer"><img src="./art/foundry-agents-graphite-reading.webp" alt="Microsoft Foundry Agents view showing meridian-product-delivery, meridian-downlink-processing, meridian-acquisition-planning, meridian-priority-negotiation and meridian-tasking-intake."></a>
    <figcaption>Illustrated reconstruction of the Foundry deployment, not a live view.</figcaption>
    </figure>` + foundryJourney() +
    image('mission-review-reading.webp', 'A hand reviews a mission plan with a pencil.', 'Evaluate the proposal and verify the authoritative operational state.') +
    noteLink('technical-notes', 'Foundry deployment, tools, safeguards, evaluators and observability qualifications');
  art[18] = doeVignette('clearing', 'Graphite doe standing in a pine clearing, with upright ears, a pale rump patch and all four hooves on the ground.', 'Fictional study of the opening character, not historical evidence.');
  art[19] = noteLink('regulatory-notes', 'Rights, regulatory qualifications and operational safeguards');
  art[20] = `<p class="architecture-legend">Existing: mission applications and enterprise sources. Proposed: agents, durable orchestration and controlled agent integrations.</p>` +
    `<figure class="si-diagram target-diagram" aria-label="Approved target architecture: proposed agent coordination over existing mission systems">${plate(old('accelerator').right)
      .replace('<div class="gateway">', '<div class="domain"><strong>Microsoft Foundry and model deployments</strong><span>Agent runtime · evaluated models · approved processing geography</span></div><div class="system-link"></div><div class="gateway">')
      .replace('section 3.3', 'the supporting safety notes')}
      <div class="si-boundary"><h3>Existing operational applications</h3><div class="si-app-grid">${[
        ['OrbitPlanner', 'Acquisition opportunities and scheduling'],
        ['GroundLink', 'Contact planning, reservations and reception'],
        ['GeoFactory', 'Permitted imagery processing and quality'],
        ['MissionControl', 'Isolated validation and command-authorisation boundary'],
      ].map(([name, responsibility]) => `<div class="domain"><strong>${name}</strong><span>${responsibility}</span></div>`).join('')}</div>
      <p>Existing sources: permission-aware SharePoint procedures · CRM entitlements · authorised analytics. Mission data and restricted imagery remain in their approved operational environments.</p></div>
      <div class="domain"><strong>Identity, policy and observability</strong><span>Delegated rights · versioned approvals · audit records · model and tool traces</span></div>
      <figcaption>The gateway controls access to OrbitPlanner, GroundLink, GeoFactory and MissionControl; SharePoint, CRM and permitted analytics retain separate source permissions. Restricted imagery stays in its approved processing environment. Identity, policy enforcement and observability apply across the proposed layer.</figcaption></figure>` +
    noteLink('architecture-notes', 'Detailed current-state hosting and service responsibilities');
  art[21] = doeVignette('onward', 'Graphite doe stepping forward through a pine clearing.', 'A fictional continuation, not evidence of an operational outcome.') +
    `<nav class="supporting-links" aria-label="Supporting publication material">${[
      ['references', 'References'], ['image-credits', 'Scientific image credits'],
      ['glossary', 'Glossary'], ['methodology', 'Methodology'], ['regulatory-notes', 'Regulatory notes'],
      ['technical-notes', 'Technical notes'],
    ].map(([id, title]) => `<a href="#${id}">${title}</a>`).join('')}</nav>`;
  const cover = { ...old('cover') };
  cover.left = cover.left.replace(/<p>When a wildfire[\s\S]*?<\/p>/, '<p>Exploring the potential of AI agents to transform Earth observation operations, from mission planning to image delivery.</p>');
  cover.left = cover.left.replace('<a class="ink-button" href="#title-page">Begin reading <span aria-hidden="true">→</span></a>', '<a class="ink-button" href="#trailer">Enter the story →</a>');
  const pages = [cover, trailer,
    { id: 'contents', title: 'Contents · I', type: 'front', label: 'i', contents: [0, 1] },
    { id: 'contents-continued', title: 'Contents · II', type: 'front', label: 'iii', contents: [2] },
  ];
  for (const section of publishedSections) {
    const chapter = manuscriptChapters[section.part];
    let left = prose(section);
    let right = art[section.number] ?? '';
    if (section.number === 2) left = meridianCompany(section);
    if (section.number === 8) left = prose(section, section.blocks.slice(0, section.blocks.findIndex(block => block.startsWith('### '))));
    if (section.number === 11) left = businessChoices(section);
    if (section.number === 22) left = latencyEvidence();
    if (section.number === 23) left = businessEvidence();
    if (section.number === 3) {
      const additions = {
        '### Instruments and the information they produce': plate(helpers.sensorExamples()),
        '### Weather, quality and competing work': plate(helpers.comparisonPlate()),
        '### Explore the constellation independently': `<section class="illustration-plate explorer-plate constellation-explorer wide-block" aria-label="Explore the constellation independently"><div class="explorer-slot" data-embedded-explorer><iframe src="${explorerEntries.free}" title="Earth Observation Explorer — explore the constellation independently" loading="eager" referrerpolicy="no-referrer" allow="fullscreen"></iframe></div><a class="explorer-open" href="${explorerEntries.free}" target="_blank" rel="noopener noreferrer">Open the full Explorer ↗</a></section>`,
      };
      left = '';
      let group = [];
      let title = null;
      const flush = () => { if (group.length) left += prose(section, group) + (additions[title] ?? ''); };
      for (const block of section.blocks) {
        if (block.startsWith('### ')) { flush(); group = []; title = block; }
        group.push(block);
      }
      flush();
      right = '';
    }
    if (section.number === 10) {
      const historicalStart = section.blocks.indexOf('### What the historical products show');
      if (historicalStart < 0) throw new Error('The wildfire mission requires its historical product explanation.');
      left = `<div class="wildfire-introduction"><div class="wildfire-copy">${prose(section, section.blocks.slice(0, historicalStart))}</div>
        <aside class="wildfire-photographs" aria-label="Historical satellite images of the Attica wildfire">
          <figure class="manuscript-illustration wildfire-evidence-photo">
            <a href="./art/attica-sentinel-2-2024-original.webp" target="_blank" rel="noopener noreferrer"><img src="./art/attica-sentinel-2-2024-reading.webp" alt="Sentinel-2 view of the Attica wildfire, with smoke over Athens and red fire fronts north-east of the city." width="1400" height="760"></a>
            <figcaption><strong>Attica, 12 August 2024 · 09:05 UTC.</strong> Sentinel-2 combines natural colour and shortwave infrared to reveal fire fronts in red and burnt areas in dark brown. European Union, Copernicus Sentinel-2 imagery; contains modified Copernicus Sentinel data 2024. <a href="https://eu-space.europa.eu/node/2446">Source</a> · <a href="https://commons.wikimedia.org/wiki/File:Major_wildfire_rages_out_of_control_on_the_fringes_of_Athens,_Greece_(Copernicus_2024-08-13).webp">Reuse terms</a>.</figcaption>
          </figure>
          <figure class="manuscript-illustration wildfire-evidence-photo">
            <a href="./art/attica-aqua-2024-original.jpg" target="_blank" rel="noopener noreferrer"><img src="./art/attica-aqua-2024-reading.webp" alt="Aqua MODIS regional view of Greece showing a smoke plume from the Attica wildfire and red active-fire markers." width="1400" height="1094"></a>
            <figcaption><strong>Greece, 12 August 2024.</strong> Aqua MODIS shows the smoke plume at regional scale; red markers identify detected active fires. MODIS Land Rapid Response Team, NASA GSFC. <a href="https://modis.gsfc.nasa.gov/gallery/individual.php?db_date=2024-08-15">Source</a> · <a href="https://commons.wikimedia.org/wiki/File:East_Attica_Wildfire,_Greece_(MODIS_2024-08-15).jpg">Public-domain image and credit</a>.</figcaption>
          </figure>
        </aside></div>`;
      right = `<section class="illustration-plate explorer-plate wildfire-explorer wide-block" aria-label="Explore the wildfire mission">
        <h3>Explore the wildfire mission</h3>
        <div class="explorer-slot" data-wildfire-explorer data-embedded-explorer>
          <iframe src="${explorerEntries.guided}" title="Earth Observation Explorer — wildfire mission" loading="eager" referrerpolicy="no-referrer" allow="fullscreen"></iframe>
        </div>
        <a class="explorer-open ink-button" href="${explorerEntries.guided}" target="_blank" rel="noopener noreferrer">Open the wildfire mission in the Explorer ↗</a>
        </section>${prose(section, section.blocks.slice(historicalStart))}<details class="supporting-note"><summary>Inspect the historical observation products and credits</summary>${atticaProductGallery()}</details>`;
    }
    pages.push({
      id: ids[section.number], title: section.title, type: 'chapter', chapter: chapter.number,
      chapterTitle: chapter.title, sectionNumber: String(section.number).padStart(2, '0'),
      sequenceNumber: section.number, part: section.part, opening: chapter.id === ids[section.number],
      left: left.replace(/href="#(methodology|regulatory-notes|architecture-notes|technical-notes|orbital-notes|historical-evidence|glossary|references|image-credits)"/g, 'href="./supporting-research.html#$1"'),
      right: right.replace(/href="#(methodology|regulatory-notes|architecture-notes|technical-notes|orbital-notes|historical-evidence|glossary|references|image-credits)"/g, 'href="./supporting-research.html#$1"'),
      className: 'narrative manuscript-sequence',
    });
  }
  const methodology = supportingPage('methodology', 'Methodology and business assumptions', [
    { title: 'Publication and evidence', left: '<p>Meridian is a fictional operator. Financial figures and performance targets are working assumptions, not measured results. The demo screens use a teaching dataset; their status changes do not command any spacecraft.</p><p>Unknown booking times do not establish overlapping station windows. The Attica scenario geometry is separate from the constellation Explorer. Queue counts do not measure throughput.</p>', right: '' },
    old('business-case'), old('deployment-and-evaluation'),
    { title: 'Reading the illustrations', left: '<p>Orbital views are schematics: LEO and MEO inclinations vary; GEO is circular and equatorial. Sun-synchronous geometry supports comparable local solar time, not guaranteed daily coverage or identical weather. Navigation links illustrate broadcasts, not a complete positioning solution.</p><p>Optical illumination and cloud constraints depend on the instrument and product. Visibility alone does not establish calibration, geometry or acceptance. The Sentinel examples have different dates and extents; they are not a controlled performance comparison. The simulated cloud layer changes no terrain pixels.</p><p>Both Explorer frames unload offscreen. The hosted wildfire Explorer loads directly when visible; the packaged free-exploration globe offers an explicit launch on mobile or with reduced motion. A labelled link to the full Explorer remains available. These presentation behaviours do not calculate operational radio compatibility or mission feasibility.</p>', right: '' },
  ]);
  const regulatory = supportingPage('regulatory-notes', 'Regulatory, rights and safety notes', [
    old('regulation'), old('rights-and-data'), old('safety-and-approval'),
  ]);
  const architecture = supportingPage('architecture-notes', 'Current systems and hosting notes', [
    { title: 'Current systems', left: '<p>Four applications support the people who plan observations, receive data, produce imagery and authorise spacecraft operations. The Customer Tasking Portal and Tasking Desk are entry points; CRM and SharePoint supply context. The diagrams below show the manual workflow between operators and where each service runs today. The agentic layer sits on top of these applications; it does not replace them or move restricted imagery into a model.</p>', right: old('existing-architecture').right },
    { title: 'Simplified operator workflow', left: '', right: helpers.operatorFlow() },
    { title: 'Current hosting', left: helpers.runtimeView(), right: matrix(['Service', 'Reference hosting boundary'], [
      ['OrbitPlanner / GroundLink', 'On-premises or private-cloud planning and ground operations'],
      ['GeoFactory', 'Permitted image storage and optical / SAR processing environment'],
      ['MissionControl', 'Isolated engineering validation and flight-control / TT&C environment'],
      ['CRM / SharePoint', 'Separate enterprise sources, accessed through controlled interfaces'],
    ]) },
  ]);
  const technical = supportingPage('technical-notes', 'Architecture and Foundry technical notes', technicalNotes(old));
  technical.left = '<p class="note-foot foundry-status">Foundry capabilities described here follow Microsoft Learn as of 13 November 2026. Preview features carry no SLA and are not recommended for production; confirm terms and regional availability before adoption.</p>';
  technical.right += '<p>In short: shortlist a model, test it on mission cases, approve its deployment boundary, connect narrow tools, challenge its safeguards, trace it, and compare each new version against the reference.</p>';
  const references = { ...old('references') };
  references.right += atticaBibliography();
  references.right += `<section class="opening-reference-notes"><h3>Opening statistics</h3>${openingSources}</section>`;
  references.right += `<section><h3>Satellite missions, orbits and downlink</h3>${orbitReferences}</section>`;
  const imageCredits = { ...old('image-credits'), left: '', right: matrix(['Image', 'Source and credit', 'Note'], [
    ['Optical example, Rome', 'European Union, Copernicus Sentinel-2 (2023), processed by @DEFIS_EU', 'Resized, not cropped'],
    ['Radar example, central Italy', 'Contains modified Copernicus Sentinel data (2018), processed by ESA; <a href="https://creativecommons.org/licenses/by-sa/3.0/igo/">CC BY-SA 3.0 IGO</a>', 'False colours; resized, not cropped'],
    ['Attica wildfire, Sentinel-2, 12 August 2024', 'European Union, Copernicus Sentinel-2 imagery. Contains modified Copernicus Sentinel data 2024. <a href="https://eu-space.europa.eu/node/2446">Source</a> · <a href="https://commons.wikimedia.org/wiki/File:Major_wildfire_rages_out_of_control_on_the_fringes_of_Athens,_Greece_(Copernicus_2024-08-13).webp">Reuse terms</a>', 'Natural colour with shortwave infrared; complete original and uncropped reading copy. Historical observation, not Meridian simulation or an additional CEMS mapping product'],
    ['Attica wildfire, Aqua MODIS, 12 August 2024', 'MODIS Land Rapid Response Team, NASA GSFC. <a href="https://commons.wikimedia.org/wiki/File:East_Attica_Wildfire,_Greece_(MODIS_2024-08-15).jpg">Public-domain source and credit</a>', 'Regional smoke plume and active-fire markers; complete original and uncropped reading copy. Historical observation, not a Meridian acquisition'],
    ['Varnavas maps (9 images)', '© 2024 European Union, Copernicus EMS, EMSR746. <a href="https://storymaps.arcgis.com/stories/e72e6348c2f04c1f80e934345e796feb">Official CEMS source</a>', 'Complete originals and embedded imagery credits retained. Published maps, not raw commercial scenes. Confirm CEMS reuse terms before republication'],
    ['Graphite illustrations, doe studies, Meridian identity, office and Rome map', 'AI-generated for this article, November 2026', 'Conceptual, not real facilities or evidence of a rescue. Logo margins trimmed; other reading copies proportionally resized'],
    ['Foundry agent roster', 'AI-generated reconstruction of a Foundry screenshot', 'Not a live status view'],
    ['Cloud comparison', 'AI-generated fictional terrain with simulated cloud overlay', 'Same terrain in both panels'],
    ['Orbit and mission diagrams', 'Authored SVG diagrams', 'Not to scale'],
  ]) + '<p><a href="./art/provenance.json">Originals, source links and image provenance</a>.</p>' };
  const glossary = { ...old('glossary') };
  glossary.left = '<p>Mission and architecture terms, in alphabetical order.</p>';
  const orbital = supportingPage('orbital-notes', 'Satellite and orbital concepts', [
    { title: 'Mission families and orbital geometry', left: '<p>Earth observation measures the surface, atmosphere or oceans; communications relays signals; navigation broadcasts timing and orbit information. A mission family is different from an altitude family.</p>', right: conceptFigure('missions', missionTypesDrawing(), 'Observation, communication and navigation are different services.') },
    { title: 'LEO, MEO and GEO', left: '<p>Low Earth orbit lies below about 2,000 km. Medium Earth orbit lies between LEO and geostationary altitude and includes navigation constellations. A circular equatorial geostationary orbit at about 35,786 km matches Earth’s rotation. Polar and sun-synchronous describe path geometry, not a separate altitude family. Sun-synchronous geometry supports comparable local solar time, not guaranteed daily coverage.</p>', right: conceptFigure('orbits', orbitTypesDrawing(), 'Distances and inclinations are schematic, not to scale.') + orbitReferences },
    { title: 'Stored observations and receiving contacts', left: '<p>Direct-to-ground reception requires station visibility, compatible communication equipment and an available antenna. Stored volume and transmission capacity constrain the transfer. Relay satellites offer another path only for appropriately equipped spacecraft; no relay capability is assumed for Meridian.</p>', right: image('satellite-downlink-reading.webp', 'Satellite transmitting stored observations to a ground antenna.', 'A radio downlink is distinct from the instrument’s observation footprint.') },
  ]);
  const historical = { id: 'historical-evidence', title: 'Historical wildfire evidence', type: 'back', label: 'NOTE', left: '<p>Published CEMS timestamps and derived intervals, not a reconstruction of individual ground-processing activities.</p>', right: atticaHistoricalChapter({ includeMaps: false }) + `<details class="supporting-note"><summary>Evidence qualifications and source methodology</summary>${atticaEvidenceNotes()}</details>` };
  for (const [index, section] of renderedDoeSections.entries()) {
    let sectionHtml = section.html ?? '';
    if (section.id === 'agents-and-workflows') sectionHtml = sectionHtml.replace('</div>\n</section></div>', '</section></div>') + agentLiteracy();
    if (section.id === 'building-with-foundry') sectionHtml = '<div class="doe-evidence"><p>Microsoft Foundry is Meridian’s AI engineering platform. The objective is to build, qualify, deploy and monitor agents with distinct roles, not replace mission applications or their deterministic solvers.</p>' + foundryJourney() + '<p>Compare models on realistic mission cases, use narrow approved tools and evaluate actual system outcomes as well as model responses. Deployment geography, private connectivity and release gates are part of the design. Feature availability and preview terms require verification.</p><p><a href="./supporting-research.html#technical-notes">Detailed Foundry engineering and evaluation notes →</a></p></div>';
    if (section.id === 'unifying-with-fabric') sectionHtml = fabricNarrative();
    if (section.id === 'architecture-deep-dive') sectionHtml = sectionHtml.replace(/<figure class="control-plane-demo">[\s\S]*?<\/figure>/, '<p><a href="#unifying-with-fabric">View the Doe Control Tower demonstration →</a></p>');
    if (section.id === 'introducing-doe') sectionHtml = sectionHtml.replace(/Like the doe of the opening film,[\s\S]*?the existing systems keep their authority\./, 'The agents coordinate; the existing systems retain their authority.');
    const isReferences = section.id === 'references';
    pages.push({
      id: section.id, title: section.title, type: isReferences ? 'back' : 'chapter',
      chapter: isReferences ? undefined : '03', chapterTitle: 'The Doe Project',
      sectionNumber: String(index + 7).padStart(2, '0'), part: isReferences ? -1 : 2,
      opening: index === 0, left: sectionHtml, right: '', doe: true,
      className: 'narrative doe-sequence',
    });
  }
  pages.push({
    id: 'back-cover', title: 'Publication', type: 'back', label: '—',
    left: image('earth-sketch-complete-reading.webp', 'Complete Earth-observation illustration.', 'Conceptual illustration; see image credits.'),
    right: `<span class="eyebrow">${helpers.publication.eyebrow}</span><h2>${escape(helpers.publication.title)}<br><em>${escape(helpers.publication.subtitle)}</em></h2><p class="publication-byline">${escape(helpers.publication.author)}</p><a href="#industry">Begin reading →</a>`,
  });
  pages.forEach((page, index) => {
    page.folio = index * 2 + 1;
    if (page.type === 'back' && !page.doe) {
      page.left = cleanSupporting(page.left);
      page.right = cleanSupporting(page.right);
    }
  });
  return { ...supporting, pages, chapters: manuscriptChapters.map(chapter => ({ ...chapter })), sequenceCount: manuscriptChapters.reduce((count, chapter) => count + chapter.sections.length, 0) };
}
