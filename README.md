# The Doe Project

*Agentic Earth-Observation Tasking and Downlink for Space Operator*

An illustrated, interactive architecture publication by **Lucile Jeanneret**.
Meridian is a fictional Italian Earth-observation operator. The architecture is a
proposal, the application interfaces are local teaching simulations, and financial
figures and service improvements are hypotheses, not measured outcomes.

The [published site](https://ljeanner.github.io/frontier-earth-observation/)
and [publication repository](https://github.com/ljeanner/frontier-earth-observation)
are updated only by a separate release action. No Azure deployment is required.

## Run and regenerate

Use Node.js 26: the working-source synchroniser directly imports the sibling
TypeScript scenario. No package installation is required.

```powershell
Set-Location '.\frontier-notebook'
npm run dev
```

Open `http://127.0.0.1:5194/` for the continuous article, or
`http://127.0.0.1:5194/book.html` for the paginated edition. The operation component
is at `#existing-architecture`. `?view=book` preserves the section anchor when
switching editions. Set `$env:PORT = '5195'` before startup for another local port.

```powershell
npm run prepare:data
npm run prepare:manuscript
npm run prepare:doe
node compile-manuscript.mjs --check
node compile-doe-chapter.mjs --check
npm test
```

`content\agentic-earth-observation-manuscript-v3.md` remains canonical for Parts
I–II and the operational teaching component.
The compiler emits exact paragraphs, part titles and the seven operational stage
descriptions, teams, applications, inputs, outputs and dependencies. Composition
must not introduce competing prose overrides. Edit the Markdown, not
`manuscript-data.js`. Earlier v1/v2 manuscripts remain archived byte-for-byte.

`content\meridian-doe-project-part3.html` is the unchanged supplied source for
the entire replacement ending, including its technology references.
`compile-doe-chapter.mjs` emits `doe-chapter-data.js`, `doe-chapter.css` and
`doe-chapter-runtime.js`. The compiler retains the original agent-anatomy,
animated architecture walkthrough, component dialogs and full-picture template.
Styles and DOM queries are scoped; book replacements dispose observers, window
listeners, timers and animation frames, and restore agent-anatomy selection.
The full-picture preview mounts its ShadowRoot on a child span, not the native
button; the button retains keyboard activation and opens the detailed dialog.
The imported chapter inherits the publication's light-paper, graphite, sage and
Georgia/Consolas visual system; source-level dark mode and duplicate type tokens
are removed, while embedded provider pictograms remain unchanged.
The architecture walkthrough retains the supplied flood example; the wildfire
revisit is a separate section. Proposed resources and capabilities in the supplied
chapter are not independently verified deployments.
The run-cost section immediately after the wildfire revisit is composed from
`agent-cost.js`; it uses supplied single-run token counts and editable GPT-5 mini
Global Standard USD prices, not a live pricing feed.

`sync-dataset.mjs` copies `..\meridian-dataset.json` unchanged to
`data\meridian.json` and derives `mission-data.js` from the shared scenario and
request sources. Do not edit generated data or alter another application's source
to make a publication screenshot succeed. Missing or inconsistent sources fail
explicitly.

## Reading structure

| Part | Canonical sections |
| --- | --- |
| I — Observing Earth from Space | Observing Earth from Space; Operational Constraints; Meet Meridian |
| II — Understanding Meridian's Operations | Wildfire and Explorer; Operational Latency; Inside Meridian's Operations; Evaluation & Business Impact; A Business Decision |
| III — The Doe Project | Introducing Doe; What is an AI agent?; Meridian's agent team; Design principles; Target architecture; Full picture; Deep dive; Wildfire revisit; Agent run costs; Rollout; Build it yourself |

The supplied technology references replace the former annexes in the reading
journey. Earlier methodology, regulatory notes, hosting, technical research,
orbital concepts, historical evidence, glossary and image credits remain in
`supporting-research.html` only to support citations in the unchanged opening.
The operational-latency and business-impact sections now incorporate the text from their standalone
HTML sources directly into the article; they are not embedded as separate
interactive pages. The combined `doe-whitepaper-sections.html` remains a
preview and is not part of the reading journey.
The second wildfire section
uses `#agentic-wildfire`, distinct from the retained historical `#wildfire`.
The business decision uses three aligned option buttons with the selected
description below. Both editions support keyboard selection; print retains all
three descriptions.

## Earlier consolidation audit

The revision inspected the HTML shells; editorial and book renderers; current
Markdown and compiler; operational data, state machine and interfaces; process
illustrations; Attica chronology/maps; Explorer lifecycle; shared dataset;
provenance; tests; and the actual local API and Foundry prototypes.

| Previous representation | Canonical destination |
| --- | --- |
| Anatomy of a request, intake qualification | Request stage, actual Tasking Desk interface |
| Follow mission AR-1842 static cards | Removed; operational facts now come from the shared fixture |
| Observation lifecycle, seven-stage fresco | One stage selector with the seven existing SVG drawings |
| Separate acquisition/downlink demonstration | Acquire/Downlink stages; orbital definitions in the annex |
| Four-application explorer and mission debrief | Same operational component; queues, records, history and recovery remain expandable |
| Separate customer segment section | Integrated Meridian introduction |
| Optical/SAR examples, clouds, orbital and station constraints | Contextual explanations after operations; optional free Explorer |
| Repeated wildfire retelling and maps | One historical product gallery beside instrument/product explanations; chronology and exact timing chart in the evidence annex |
| Repeated agent descriptions and access diagram | Existing five-agent summary and profile explorer |
| Financial assumptions, detailed platform/legal research | Supporting annexes, with qualifications retained |
| Existing target architecture | Reused and explicitly separated from current application hosting and actual prototype availability |

Old anchors and bookmarks resolve through `legacyAnchors` in both editions.
`#customer-request`, `#observation-lifecycle` and `#mission-debrief` resolve to
`#existing-architecture`; `#orbital-network` and `#sensors-and-customers` resolve
to `#operational-constraints`. Definitions remain searchable and linked.

## Operational component and authority

The primary navigation is Request → Plan → Acquire → Downlink → Process →
Quality check → Deliver. Stage selection is inspection, not a workflow transition.
Arrow keys, Home and End work on the stage selector without advancing approvals.
The same applications can intervene at multiple stages.

One in-memory controller per reader preserves all five source requests, the
existing application interfaces and gates:

- Qualification precedes an OrbitPlanner proposal.
- MissionControl reviews the acquisition proposal.
- GroundLink reserves the compatible contact before complete-plan validation.
- MissionControl validates and authorises the exact plan version.
- GroundLink records authorised reception before GeoFactory processing.
- Processing retains the fixture's quality hold; replanning clears dependent
  reservations, receipt, validation and authorisation.

An authorised plan is not physical acquisition evidence. Candidate contacts,
reservations and completed reception are distinct. GeoFactory's teaching action
combines processing and quality; no real raster processor is connected. Quality
recovery can inspect alternatives or invalidate the plan, not fabricate success.
Delivery is a conceptual responsibility with no fake interactive release action.
The state resets on reload or edition switch; there is no operational backend.

## Scenario and external Explorer dependencies

The historical reference is August 2024 Varnavas, CEMS EMSR746. Exact
activation-to-first-acquisition and activation-to-first-product intervals are
2 h 09 and 12 h 05. Public sources do not separately time downlink, processing
and quality control. The seven integer-minute comparison records, original
maps, source credits and distinctions between optical and unrelated SAR cases
remain intact.

The local application fixture is still the shared synthetic July 2026 AR-1842
scenario, not a historical reconstruction or a validated copy of the external
Explorer. Its satellites, times, contacts and cloud/coverage values are
source-derived, not manually reintroduced into narrative cards.
`mission-data.js.evidence` makes the pending alignment explicit.

Future scenario synchronisation requires the approved change in
`..\scenarios\attica.ts`, corresponding shared dataset/request updates, then
`npm run prepare:data`. An optional source `evidence` object may specify its
`type`, `historicalAlignment` and reader-facing `note`; without it, the generator
explicitly labels the legacy fixture and pending alignment. Do not relabel
synthetic intermediate timestamps as historical or invent an acquisition to
make the story work. Run `node ..\scripts\check-meridian-dataset.mjs`.

The hosted wildfire entry remains
`https://polite-tree-06ae32c10.3.azurestaticapps.net/?demo=1`.
Inspection of the current Explorer source confirmed that `demo=1` enables
presenter details; it does **not** auto-start the guided mission. The reader
currently still needs “Simulate a wildfire”. A validated direct guided route and
the revised canonical scenario are external dependencies. Do not invent query
parameters or another wildfire simulator in this publication.

The later full free-Explorer link uses `?demo=0`, not the guided entry. Its inline
preview reuses the packaged globe; launch the full Explorer to access the complete
satellite, request, station and weather views. Only one visible frame is active.
The hosted wildfire preview loads directly on all screen sizes without a poster;
the packaged globe retains explicit mobile/reduced-motion launch. Both unload
offscreen, on document hiding and before printing; failure retains a retry/link.

Rebuild the optional packaged globe only when its source is intentionally changed:

```powershell
npm run prepare:explorer
```

This uses the sibling Explorer's existing dependencies and separate embed output;
it does not replace its normal build or deploy anything.

## Architecture and implementation availability

The existing target diagram distinguishes proposed agent coordination, durable
mission orchestration, Foundry/model deployments and controlled tool access from
existing OrbitPlanner, GroundLink, GeoFactory and isolated MissionControl.
SharePoint, CRM and permitted analytics retain source permissions. Identity,
policy, approvals, audit and observability cross these boundaries. Restricted
imagery remains in the approved processing environment. The current hosting
annex is a reference responsibility model, not an asserted client deployment.

Local source inspection found:

- `..\agentic-earth-observation`: four API demonstrations, simulator, synthetic
  data, six MCP endpoints, Bicep, azd, API documentation, tests and a Bruno
  collection. Its demonstration is Azure-hosted, not the proposed hybrid
  self-hosted-gateway deployment. Imagery production and mission control are
  prototypes, not physical processing or spacecraft command release.
- `..\meridian-foundry`: five prompt-agent definitions, per-role knowledge,
  SharePoint/AI Search grounding, read-only MCP, approval-required review
  submission and evaluation work. These are not verified L3/L4 operational autonomy.

No accessible distribution repository or complete integrated accelerator release
has been verified. The earlier edition therefore contained an explicit status
placeholder. The supplied replacement is retained as authored; its resource
references do not establish an available, tested distribution package.
No separate second-part Doe film or additional approved production topology was
found. Reuse the complete original opening; do not invent URLs, recreate the
film or silently promote a prototype to production.

Supplied Foundry guidance includes task-specific model comparison, tool/result
evaluation, regression datasets, human approval, prompt-injection boundaries,
traceability and processing geography. The current official regional/model
references are linked inline; older technical research retains its dated
13 November 2026 qualifications. Global inference, Data Zone and
geography-based deployments are not interchangeable sovereignty guarantees.

## Artwork, editions and access

The user-provided `art\doe-opening-original.gif` is retained byte-identically:
SHA-256 `2c9b72eaf4024d0842bb4d5e80ef00c5b625b79503e4c385ef39df98048669e7`,
640 × 360, 280 frames over 30.1 seconds; no recompression, transcoding,
upscaling or invented audio.
The supplied, text-bearing burned-forest illustration accompanies the business
decision. The other existing studies remain on disk, but do not supplement the
supplied replacement chapter.
Their originals, reading copies and provenance are retained. Meridian's logo,
Rome offices and location map remain unchanged.

The wildfire introduction pairs its text with two actual satellite views from
12 August 2024: Copernicus Sentinel-2 fire fronts and NASA Aqua MODIS smoke.
Their source dates, spectral interpretation, reuse terms and credits are retained;
they are not ground photographs, Meridian acquisitions or extra CEMS products.
Nine historical maps and all four real satellite images retain originals,
uncropped derivatives, dates, credits, hashes and scientific caveats.
The cloud slider changes only the overlay on two copies of the same synthetic
terrain. No scientific replacement image was generated.

The continuous article supports contents, anchors, bookmarks, glossary,
image inspection, diagram zoom, cloud comparison, full Explorer links and
responsive layouts. The paginated book uses the same content and mission
controller. Print opens supporting disclosures and includes all seven stage
explanations and all five agent profiles; inactive WebGL content is not printed.
Reader state is restored after printing.

## Files and validation

Canonical source/compiler: `content\agentic-earth-observation-manuscript-v3.md`,
`compile-manuscript.mjs`, generated `manuscript-data.js`.
Composition/navigation: `manuscript-content.js`, `editorial-content.js`,
`editorial-reader.js`, `reader.js`.
Operations: `mission-interactions.js`, `process-illustrations.js`,
`mission-widgets.css`; state-machine authority remains in `mission-workflow.js`.
Evidence/media: `attica-timeline.js`, `explorer-preview.js`,
`sync-dataset.mjs`, generated `mission-data.js`, unchanged `art\provenance.json`.

`npm test` covers canonical source parity, reading order, portable resource
availability, original asset hashes, historical durations and attribution,
aliases, stage-navigation non-mutation, the full teaching flow, version-specific
gates, quality hold, recovery and local-server boundaries.
`publication.test.mjs` is portable to the static publication checkout and uses
the actual event controller without adding a DOM package.

Earlier-edition browser-regression helpers are `check-editorial.mjs`,
`check-mission-interactions.mjs`, `check-attica-timeline.mjs` and
`check-book-layout.mjs`. Their old annex and agent-profile selectors require
migration before use against the supplied ending; their earlier success reports
do not validate this revision. Native tests are not evidence
of a completed visual, mobile, print/PDF or book-pagination review. Browser
opening was not authorised during this revision, so those checks remain pending.

For static hosting, retain both HTML shells, local module/CSS imports, original
GIF, `art`, packaged `operator-explorer` and prepared `data` together. Include
both canonical sources and their compilers for reproducibility. The local server binds
only `127.0.0.1` and uses an explicit public-resource allowlist.
