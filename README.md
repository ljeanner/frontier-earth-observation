# The Doe Project

*Coordinating Earth Observation with AI Agents*

A personal illustrated white paper by **Lucile Jeanneret**, published as a static editorial reader.
The web-first version starts at `index.html`; `book.html` preserves the paginated
reading and print layout. No backend, API keys or package installation is needed.

## Reading features

Responsive reading, contents, browser navigation, local bookmarks, a searchable
glossary, illustration zoom, seven clickable process drawings, synthetic cloud comparison, architecture highlights,
an embedded orbital Explorer and printing. The existing illustrated film opens
the article in a large embedded panel directly beneath the title and hook. It
loads when visible rather than being offered as an optional link beside a
reading shortcut.

The opening uses the author's selected short animation: a 30.1-second,
640 x 360 original GIF, served byte-for-byte without conversion, recompression,
cropping or upscaling. Leaving the viewport unloads the animation; returning
restarts it. The original is served from `art/doe-opening-original.gif`.

The revised opening introduces Earth observation, Meridian and the wildfire
mission. Under **Explore the wildfire mission**, the hosted Explorer at
`https://polite-tree-06ae32c10.3.azurestaticapps.net/` opens directly when visible,
including on mobile, without a poster or launch click. Fullscreen and a
separate-tab link remain available. Historical CEMS maps, timings and sources
are kept in a closed supporting panel. The later orbital-network section
retains the packaged globe and its explicit mobile/reduced-motion start.

The title refers to the doe in the fictional opening film. Three related
graphite drawings close Parts I, II and III: the doe in a clearing, listening
toward distant smoke and taking a step onward. Complete originals, uncropped
reading copies and reference lineage are retained. They do not illustrate the
historical Varnavas landscape or establish a rescue. The former external film is
no longer embedded.

The five agents are summarised in one table. An optional access panel opens
a selected agent's bordered profile with its role,
responsibilities, project-specific L3/L4 autonomy, connected applications,
data and access rights. Human approval boundaries remain explicit. The
responsibility slider, separate integration diagram and gateway callout
are removed; printing includes all five profiles. These profiles describe
the proposed access model, not live application permissions.

The reading edition contains three narrative parts and 16 subsections:
a short industry introduction, the full-width orbital Explorer and general
physical and instrument constraints in Part I; Meridian's illustrated introduction,
customer and operational challenges in Part II; agents, architecture, Foundry and operations
in Part III. Architecture and Foundry technical notes forms Part IV in the web
reader. Methodology, regulations, glossary, sources and image credits remain
supporting material.

The Explorer is educational: 60x simulated playback, exaggerated spacecraft,
not live telemetry or request-feasibility computation. The four application
views and the mission debrief share a local teaching state, not connections to
operational systems. Meridian is illustrative;
commercial and performance figures are hypotheses rather than measured results.

## Publication

GitHub Pages serves the root of the `main` branch. `.nojekyll` preserves the
static files without a Jekyll transformation. This repository contains only the
publication payload, its approved source/compiler and portable regression tests,
not operational backend services or credentials.

For a local preview, serve this directory over HTTP rather than opening the HTML
as a local file, for example:

```powershell
python -m http.server 5194 --bind 127.0.0.1
```

## Credits and qualifications

Image credits, dates, licensing and limits are retained in the reader and in
`art/provenance.json`. The real optical and SAR scenes have different dates and
extents; they are not a matched scientific comparison. The cloud overlay applies
only to the explicitly synthetic terrain example. Original scientific images
and their attributed, uncropped derivatives are retained.

The historical Varnavas chapter includes nine official EMSR746 maps with their
original credits, complete originals and uncropped reading copies. The
[CEMS On-Demand Mapping terms](https://mapping.emergency.copernicus.eu/terms-and-conditions/)
permit reproduction, distribution and communication to the public with source
attribution. These are published mapping products, not a licence to redistribute
raw commercial satellite scenes. The chronology uses exact integer-minute
intervals; acquisition-to-product is an aggregate, not a measured downlink or
processing duration. The opening film is fictional, not a reconstruction of the
2024 event. The Foundry roster drawing is an AI-assisted reconstruction, not
proof of live agent status.

The packaged Explorer retains its bundled third-party notices. Foundry
capability and preview qualifications retain the 13 November 2026 snapshot.
No scientific citations or image credits were removed when integrating the manuscript.

## Manuscript integration

The author-led identity is shared by the two readers. The masthead links to the
cover; the byline is an attribution, not an organizational logo. The graphite
Earth remains intact in the book and print cover; the film takes its place in
the web opening, before Part I.
The neutral orbit favicon is interface geometry, not a corporate mark.
Historical art-direction names are retained only in provenance records.

The contents drawer derives its counts and items from the current manuscript.
The four parts form one continuous illustrated article. Navigation scrolls to
anchors without hiding content or resetting the teaching state. One navigation
strip follows the opening film, rather than being repeated between parts.
The masthead, cover and headings share one responsive width and gutter; text keeps
a readable measure while illustrations, scientific plates, diagrams and interactive
applications use the wider composition. The first three parts retain
the revised manuscript (4, 6 and 6 subsections); Part IV is
**Architecture and Foundry technical notes**, promoted from the supporting
material before the remaining appendices. Its content and existing deep link
are preserved, with no duplicate part/subsection title. Eight compact technical
subsections show a short introduction and table; implementation detail remains
available in closed disclosures. One Foundry capability note covers the part.
Existing subsection and supporting-note anchors
remain addressable in the same document.
Subsections have smaller, italic, unnumbered titles with no section-counter labels;
the status bar identifies only the current part. Contents retains their
individual links beneath the main part titles.
Stable section anchors, browser
history, persistent bookmarks and keyboard navigation are preserved. Returning
without a fragment restores the last section when local storage is available;
an explicit `#cover` or other fragment always takes priority. Bookmarks still
use the previous storage key for compatibility. Storage failure is visible.
There are no previous/next subsection footers. Printing opens remaining auxiliary
disclosures, then restores their state, the scroll position and glossary filter.
The paginated book remains available separately.

The industry introduction uses a dedicated conceptual satellite-and-landscape
drawing. Its prose remains beside the illustration on desktop and before it on
mobile. Foundry includes the readable drawing of the five deployed demo agents.
The opening retains the dated ESA/Copernicus figures, with sources after the prose.
The full-width Explorer has one italic instruction and one closed
“About this simulation” panel before the general
observation and ground-contact explanation. The optical/radar explanation,
scientific images and cloud demonstration remain in Part I without company references.
Meridian's introduction, logo, conceptual offices and Rome locator open Part II.
The company and map limitations remain in the captions and image credits.
The current approved source is `content/agentic-earth-observation-manuscript-v3.md`;
v1 and v2 remain archived unchanged. `#meet-meridian` now links directly to Part II.
Stable source sequence 02 follows 05 in reading order, without visible numbering.

Architecture viewports support native keyboard panning plus left/right controls.
Diagram arrow keys no longer turn reader sections. The globe retains wide and
fullscreen modes, trusted iframe messages, explicit mobile/reduced-motion start,
offscreen disposal, failure/retry and its educational limitations.

### Teaching components

| Educational component | Current reusable material / boundary |
| --- | --- |
| Optical/radar and clouds | Original image pairs, provenance, image zoom and synthetic-only opacity control |
| Delivery process fresco | Seven keyboard-accessible stages with matching hatched drawings; original acquisition/downlink images retained for print |
| Customer request | AR-1842 qualification form inside OrbitPlanner, with entitlement, export and product checks before planning |
| Historical Varnavas chronology | Official CEMS products and timestamp intervals, distinct from the fictional mission |
| Current systems | One selected application shows AR-1842 data and permitted actions; the full five-request workload is optional |
| Agent anatomy / five agents | Model/tools/state boundaries and keyboard-accessible profiles covering role, responsibilities, autonomy, applications, data and rights |
| Secure architecture / Foundry | Per-agent access and human-approval boundaries, retained technical notes and Foundry engineering guidance |
| Wildfire replay | Same-state revisit and coordination trace, with optional timeline/history and no claimed savings |

OrbitPlanner accepts approved intake; GroundLink accepts scheduled acquisitions.
GeoFactory separates expected incoming data from data actually received and
eligible for processing. MissionControl owns independent plan-review, deterministic-
check and command-authorization queues, not a final delivery stage.
Attica processing enters a quality hold; radar is not an equivalent optical
product without customer acceptance. State resets on reload or edition switch.
Moving between article parts preserves the shared teaching state.
Selecting an application keeps the fictional wildfire request in view. Candidate
windows remain distinct from reservations and command authorisation. GeoFactory
reveals observed cloud and usable coverage only after its simulated quality check.
The separate real CEMS record is never presented as Meridian telemetry.
Agent summaries, technical tables and image credits retain readable mobile column
widths with bounded horizontal scrolling. Full credits and methodology are grouped
in the appendices. Book subsections no longer display source-sequence counters.
Other bookings and processing capacity are contextual, not a numerical solver.
The old Planning Under Constraints sequence is omitted from the reading
edition. Legacy `#challenges` links resolve to the historical wildfire chapter;
the film is not duplicated in Part II. Manuscripts v1 and v2 remain archived
unchanged, including the omitted source passages.

No scientific imagery was replaced, recoloured or cropped. The Earth illustration
was completed on 15 November after the author identified its clipped spacecraft
and ground dish: `earth-sketch-complete.png` retains the generated master and
`earth-sketch-complete-reading.webp` is its uncropped reading copy. The previous
`earth-sketch.png` remains unchanged. This is a conceptual AI-assisted edit,
not satellite evidence or a pixel-identical restoration. The existing manifest
briefs govern all other unchanged artwork. Two asset briefs remain explicitly
incomplete: a licensed Attica basemap and suitable agriculture/emergency/defence
portraits. Source AOI coordinates and customer-use cards are shown instead.
The forest illustration remains conceptual, not geographic evidence of Attica.

### Source and changed files

| Files | Integration |
| --- | --- |
| Approved Markdown, `compile-manuscript.mjs`, `manuscript-data.js` | Byte-preserved source and deterministic exact-prose extraction |
| `manuscript-content.js`, `book-content.js`, `editorial-content.js` | 17-sequence composition, shared legacy aliases and retained supporting material |
| `mission-workflow.js`, `mission-data.js`, `mission-interactions.js`, `mission-widgets.css` | Source-derived workload, approval gates, shared interactive views and print alternatives |
| `editorial-reader.js`, `reader.js`, both HTML shells | One continuous four-part article, stable anchors, illustrations, interactions and retained book pagination |
| `editorial-assets.js` | Inspected reuse decisions and explicit missing assets |
| `publication.test.mjs` | Portable identity, manuscript and static-dependency checks |

The canonical source is `content\agentic-earth-observation-manuscript-v3.md`,
SHA-256 `9f7b3cc92e8ffdfda766e6e31d236386513c85318497d499ce5c966aba1c745a`.
The original v1 and preceding v2 are preserved byte-for-byte. The current revision
moves the company introduction and general explanations without shortening them,
and changes only the authorized opening and generic Part I transitions.
Prose from source sequence 06 onward is unchanged. Visual directions and
editorial review notes are not reader prose; UI labels, captions and safety
qualifications are separate.

After an explicitly approved source revision, regenerate and verify:

```powershell
node compile-manuscript.mjs
node compile-manuscript.mjs --check
node --test publication.test.mjs
```

The full working source also has native workflow/prose tests and browser checks:
`check-editorial.mjs`, `check-mission-interactions.mjs` and `check-book-layout.mjs`.
They verify responsive reading, exact live-DOM paragraphs, all prior anchors,
the complete request-to-quality-hold path, incoming-data gates, keyboard focus,
book interactions and every rendered book word at seven viewports.
Those working checks use the existing sibling Playwright/scenario sources and
are not required to host this static package.

Pushing `main` updates the public GitHub Pages site and requires an explicit
publication decision.
