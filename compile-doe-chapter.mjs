import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const identities = [
  ['introducing-doe', 'introducing-doe'], ['what', 'agents-and-workflows'],
  ['team', 'agent-responsibilities'], ['principles', 'design-principles'],
  ['target', 'target-architecture'], ['full-picture', 'full-architecture'],
  ['deep', 'architecture-deep-dive'], ['wildfire', 'agentic-wildfire'],
  ['rollout', 'implementation-rollout'], ['accelerator', 'accelerator'],
  ['refs', 'references'],
];

export function compileDoeChapter(source) {
  const main = source.match(/<main>([\s\S]*?)<\/main>/)?.[1];
  const styles = source.match(/<style>([\s\S]*?)<\/style>/)?.[1];
  const sprites = source.match(/<body[^>]*>([\s\S]*?)<main>/)?.[1];
  const template = source.match(/<script type="text\/html" id="x-full">([\s\S]*?)<\/script>/)?.[1];
  const script = [...source.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)]
    .find(([, attributes]) => !attributes.includes('type='))?.[2];
  if (!main || !styles || !sprites || !template || !script)
    throw new Error('The supplied Doe document must contain its chapter, styles, icons, architecture template and executable interactions.');
  const sections = [];
  let depth = 0;
  let start;
  for (const match of main.matchAll(/<section\b[^>]*>|<\/section\s*>/g)) {
    if (match[0].startsWith('</')) {
      if (--depth === 0) {
        const html = main.slice(start, match.index + match[0].length);
        const sourceId = html.match(/^<section\b[^>]*id="([^"]+)"/)?.[1];
        const identity = identities[sections.length];
        const heading = html.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/);
        if (sourceId !== identity?.[0] || !heading)
          throw new Error(`Unexpected supplied chapter section: ${sourceId}`);
        const title = heading[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
        const body = html.replace(heading[0], '').replace(`id="${sourceId}"`, '');
        sections.push({
          id: identity[1], title, sourceId,
          html: `<div class="doe-document" data-doe-document>${body}${sourceId === 'full-picture' ? `<script type="text/html" id="x-full">${template}</script>` : ''}</div>`,
        });
      }
    } else {
      if (depth++ === 0) start = match.index;
    }
  }
  if (depth !== 0 || sections.length !== identities.length)
    throw new Error('The supplied Doe chapter does not have the expected complete, balanced section structure.');
  const definition = sections.find(section => section.sourceId === 'what');
  const team = sections.find(section => section.sourceId === 'team');
  const anatomy = definition.html.match(/<div class="agx" id="anatomy">[\s\S]*?<p class="acap">[\s\S]*?<\/p>/);
  if (!anatomy || !team) throw new Error('The agent anatomy and team overview must both be present in the supplied chapter.');
  definition.html = definition.html.replace(anatomy[0], '');
  team.html = team.html.replace('</section>', `${anatomy[0]}</section>`);
  for (const section of sections) for (const [oldId, newId] of identities)
    section.html = section.html.replaceAll(`href="#${oldId}"`, `href="#${newId}"`);

  const blocks = script.trim().split(/\n(?=\(function\(\)\{)/);
  if (blocks.length !== 3) throw new Error('Expected the three supplied agent and architecture interaction controllers.');
  const previewShadow = "var sh=host.attachShadow({mode:'open'});";
  if (!blocks[2].includes(previewShadow)) throw new Error('Unexpected full-picture Shadow DOM initialization.');
  // Buttons cannot host a ShadowRoot; keep the native control and mount its picture in a span.
  blocks[2] = blocks[2].replace(previewShadow,
    "var scene=document.createElementNS('http://www.w3.org/1999/xhtml','span'); scene.className='full-scene'; host.appendChild(scene); var sh=scene.attachShadow({mode:'open'});");
  const guards = ['.agx', '.dg', '#fullhost'];
  const runtime = `// Generated from the supplied HTML by compile-doe-chapter.mjs. Do not edit.
export function initializeDoeChapter(root, { onChange = () => {}, state = {} } = {}) {
  if (!root.querySelector('[data-doe-document]')) return () => state;
  const nativeDocument = globalThis.document;
  const cleanups = [];
  const timers = new Set();
  const frames = new Set();
  const listen = (target, type, listener, options) => {
    target.addEventListener(type, listener, options);
    cleanups.push(() => target.removeEventListener(type, listener, options));
  };
  const document = {
    querySelector: selector => root.querySelector(selector),
    querySelectorAll: selector => root.querySelectorAll(selector),
    getElementById: id => root.querySelector('[id="' + id + '"]'),
    createElementNS: nativeDocument.createElementNS.bind(nativeDocument),
    addEventListener: (type, listener, options) => listen(root, type, listener, options),
  };
  const window = {
    matchMedia: globalThis.matchMedia.bind(globalThis),
    addEventListener: (type, listener, options) => listen(globalThis, type, listener, options),
  };
  const setTimeout = (callback, delay) => {
    const id = globalThis.setTimeout(() => { timers.delete(id); callback(); }, delay);
    timers.add(id);
    return id;
  };
  const requestAnimationFrame = callback => {
    const id = globalThis.requestAnimationFrame(time => { frames.delete(id); callback(time); });
    frames.add(id);
    return id;
  };
  const IntersectionObserver = class extends globalThis.IntersectionObserver {
    constructor(callback, options) { super(callback, options); cleanups.push(() => this.disconnect()); }
  };
${blocks.map((block, index) => `  if (root.querySelector('${guards[index]}')) {\n${block}\n  }`).join('\n')}
  if (state.agent) root.querySelector('.tab[data-ag="' + state.agent + '"]')?.click();
  if (state.part) root.querySelector('.part[data-part="' + state.part + '"]')?.click();
  listen(root, 'click', event => {
    if (event.target.closest?.('[data-doe-document]')) requestAnimationFrame(onChange);
  });
  return () => {
    const next = {
      agent: root.querySelector('.tab.on')?.dataset.ag ?? state.agent,
      part: root.querySelector('.part.on')?.dataset.part ?? state.part,
    };
    cleanups.forEach(cleanup => cleanup());
    timers.forEach(id => globalThis.clearTimeout(id));
    frames.forEach(id => globalThis.cancelAnimationFrame(id));
    return next;
  };
}
`;
  const scopedStyles = styles
    .replace(/@media\s*\(prefers-color-scheme:\s*dark\)\s*\{\s*:root\s*\{[^{}]*\}\s*\}/, '')
    .replace(/--serif:"Iowan Old Style","Palatino Linotype",Georgia,"Times New Roman",serif/, '--serif:Georgia,"Times New Roman",serif')
    .replace(/--mono:ui-monospace,"SFMono-Regular",Consolas,"Liberation Mono",monospace/, '--mono:Consolas,"Courier New",monospace')
    .replace(/:root/g, '&').replace(/\bbody\b/g, '&').replace(/main\{[^}]*\}/, '');
  const css = `.doe-document {\n${scopedStyles}\n}
.doe-document { --bg:var(--paper);--fg:var(--ink);--muted:#62695f;--card:#f7f6ef;--line:#c9cbbf;--accent:var(--green);--ex:#8c8b78;--extd:#747b70;--new:var(--green);--warn:#a3502f;--glow:#84937b;color:var(--ink);font:inherit;max-width:1180px;margin-inline:auto }
.doe-document h1,.doe-document h2,.doe-document h3,.doe-document h4 { font-family:var(--serif);color:var(--ink);font-weight:400;letter-spacing:-.3px }
.doe-document>section>p { font:inherit }
.doe-document .full-scene { display:block }
.web-reader .sequence:has([data-doe-document]) .sequence-prose { max-width:none }
body:not(.web-reader) .doe-document .wide { width:100%;left:auto;margin-left:0 }
body:not(.web-reader) .doe-document .ab { display:block }
body:not(.web-reader) .doe-document .core { margin-bottom:16px }
@media print {
  .doe-document .pane[hidden],.doe-document .pp[hidden] { display:block!important }
  .doe-document pre,.doe-document .detail { max-height:none;overflow:visible }
  .doe-document .tabs,.doe-document .parts,.doe-document .bar { display:none!important }
}
`;
  const data = `// Generated from the supplied HTML by compile-doe-chapter.mjs. Do not edit.
export const doeSourceSha256 = ${JSON.stringify(createHash('sha256').update(source).digest('hex'))};
export const doeSprites = ${JSON.stringify(sprites)};
export const doeSections = ${JSON.stringify(sections, null, 2)};
`;
  return { data, runtime, css };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const source = await readFile(new URL('./content/meridian-doe-project-part3.html', import.meta.url), 'utf8');
  const output = compileDoeChapter(source);
  for (const [kind, file] of [['data', 'doe-chapter-data.js'], ['runtime', 'doe-chapter-runtime.js'], ['css', 'doe-chapter.css']]) {
    const path = new URL(`./${file}`, import.meta.url);
    if (process.argv.includes('--check')) {
      if (await readFile(path, 'utf8') !== output[kind]) throw new Error(`The supplied Doe document and ${file} disagree.`);
    } else await writeFile(path, output[kind]);
  }
  console.log('Supplied Doe chapter, scoped styles and original interaction controllers match.');
}
