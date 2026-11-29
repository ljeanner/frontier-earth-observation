# Agentic Earth-Observation Tasking and Downlink

Full English text of the illustrated interactive book, extracted on 13 November 2026. Chapter and subsection numbering follow the book; physical page numbers are omitted because they depend on the reading viewport. Interactive panels are expanded below into all their available content.

<a id="contents"></a>
<a id="contents-continued"></a>

## Contents

- [Cover](#cover)
- [Title page](#title-page)
- [Abstract](#abstract)
- [1. About Meridian and the Geospatial Industry](#chapter-01)
  - [1.1 Meridian’s place in the geospatial industry](#industry)
  - [1.2 How an observation becomes useful information](#observation-lifecycle)
  - [1.3 What optical and radar observations can tell us](#sensors-and-customers)
  - [1.4 Explore the orbital network](#orbital-network)
- [2. The business challenges](#chapter-02)
  - [2.1 Urgent requests in a daily planning cycle](#challenges)
  - [2.2 Acquisition, downlink and processing bottlenecks](#operational-bottlenecks)
  - [2.3 The commercial case and success measures](#business-case)
- [3. Regulatory and operational constraints](#chapter-03)
  - [3.1 The regulatory landscape](#regulation)
  - [3.2 Data rights, export screening and privacy](#rights-and-data)
  - [3.3 Command validation and human oversight](#safety-and-approval)
- [4. The existing operator architecture](#chapter-04)
  - [4.1 Information-system overview](#existing-architecture)
  - [4.2 The four operational applications](#business-applications)
  - [4.3 How operators use the applications](#current-planning)
  - [4.4 How the services run today](#information-boundaries)
- [5. The agentic approach and solution](#chapter-05)
  - [5.1 Choosing agents, workflows and solvers](#agents-and-workflows)
  - [5.2 The target architecture and its boundaries](#accelerator)
  - [5.3 Five agents and their end-to-end responsibilities](#agent-responsibilities)
  - [5.4 Continuous planning and controlled execution](#continuous-planning)
  - [5.5 Self-hosted MCP access, SharePoint and business APIs](#hybrid-connectivity)
  - [5.6 Deployment sequence, evaluation and operations](#deployment-and-evaluation)
- [6. How to Build Agentic Earth-Observation Agents with Microsoft Foundry](#chapter-06)
  - [6.1 Choose a model for each responsibility](#building-with-foundry)
  - [6.2 Turn mission situations into evaluation cases](#foundry-dataset)
  - [6.3 Choose where data and inference may run](#foundry-deployment)
  - [6.4 Connect the runtime to bounded tools](#foundry-runtime)
  - [6.5 Evaluate behaviour and enforce safeguards](#foundry-safeguards)
  - [6.6 Observe, govern and improve the agents](#foundry-operations)
- [7. A wildfire observation request](#chapter-07)
  - [7.1 The incident, the request and the deadline](#wildfire)
  - [7.2 Explore the mission decisions](#mission-lab)
  - [7.3 Trace the decision and its consequences](#mission-debrief)
- [Glossary](#glossary)
- [References](#references)
- [Image credits](#image-credits)
- [Back cover](#back-cover)

<a id="cover"></a>

## Cover

#### Agentic Earth-Observation *Tasking and Downlink*

Coordinating acquisitions, ground contacts and product delivery as requests and conditions change.

[Open](#title-page)

**EARTH OBSERVATION / REFERENCE ARCHITECTURE** Context · Challenges · Approach · Solution

![Graphite study of Earth, satellite observations and ground links.](../art/earth-sketch.png)

PLATE 00 / CONSTELLATION, GROUND AND MISSION

Acquisition → downlink → processing → delivery

ILLUSTRATED WHITE PAPER 2026

<a id="title-page"></a>

## Title page

Earth observation

#### Planning an Earth-observation *mission.*

![Graphite study of a ground-station antenna in an Arctic landscape.](../art/ground-station.webp)

*FRONTISPIECE — A ground station receives data during a satellite contact.*

White paper

#### Agentic Earth-Observation Tasking and Downlink

Continuous mission planning across customer requests, orbital opportunities, ground-station availability and product delivery.

**Scope**

Tasking, downlink, processing and product delivery

**Audience**

Mission architects, operations teams and platform engineers

**Reference operator**

Meridian · Rome, Italy

**Edition**

November 2026

[Read the abstract](#abstract)

<a id="abstract"></a>

## Abstract

Abstract

#### Continuous planning for *Earth observation.*

An observation becomes useful only when the right measurement reaches its recipient in time. For an Earth-observation operator, that means coordinating a moving constellation, ground contacts, processing resources and customer commitments.

Daily plans struggle when requests and operating conditions change between reconciliation cycles. An urgent acquisition can remain physically possible while the coordination needed to deliver it takes too long.

This white paper recommends a bounded agentic coordination layer over existing mission and enterprise systems. Agents interpret changing context and prepare options; workflows, solvers and mission-control processes retain the responsibilities that require reproducible rules and explicit authority.

Approach and solution

#### Connect the work. Preserve the *boundaries.*

The architecture combines a durable mission orchestrator, five specialist agents and controlled access to hybrid tools, SharePoint procedures and customer data.

The following chapters move from the industry and its challenges to operating constraints, the current architecture and the integration design. A Microsoft Foundry chapter explains how to build and qualify the agents. A wildfire request then shows how changing conditions affect the product, plan and decision owner.

The intended improvement is faster, better-informed coordination with the existing constellation. Its value must be established through accepted-product delivery, operational reliability and service economics—not model response time alone.

[Contents](#contents)

<a id="chapter-01"></a>

## 1. About Meridian and the Geospatial Industry

<a id="industry"></a>

### 1.1 Meridian’s place in the geospatial industry

Meridian, an illustrative Italian Earth-observation[^term-1] operator, provides the running example. Its work connects what a satellite measures in space with what a customer needs to understand on the ground.

Based in Rome, Italy, Meridian operates 30 radar and optical satellites in this reference model. Together, they form a constellation[^term-2]: a fleet whose observation opportunities can be planned together. 15 satellites carry optical instruments and 15 carry radar instruments. The two types provide different ways of looking at the same planet. [8](#reference-8)

![Graphite study of a satellite instrument directed toward a coastal observation footprint.](../art/orbital-observation-reading.webp)

*FIELD STUDY — An instrument measures an area; the product still has to reach the customer.*

The service also depends on what happens below the orbit. Meridian uses 3 ground stations[^term-3] across Norway, Spain, Kenya, with 4 antennas in the reference network. These facilities provide the communications links through which observations reach the ground. Their availability matters whenever the team plans when a customer will receive a product.

Meridian serves emergency agencies, agriculture and defence customers. For an emergency agency, an observation may help establish the extent of an affected area. An agricultural user may need to compare the same fields over time. A defence customer may have a time-sensitive requirement with additional restrictions on who can receive the information. Each starts with a question about a place, rather than with a particular spacecraft.

Operating this service means deciding what to observe, finding a suitable opportunity, arranging reception and processing the result. The satellite is essential, but it is one part of the work required to answer the customer’s question.

![Illustrated operators coordinating a mission from a control room.](../art/mission-control.webp)

*FIG. 1.1 — Mission operations brings observation requests, spacecraft opportunities and ground resources together.*

1.1 / Meridian and its industry

#### Information about a *place.*

The wider industry is concerned with geospatial information[^term-4]: information that has a location. A road map, a field boundary and an observation of floodwater can describe the same area in different ways. Bringing them together allows a reader to ask not only what is visible, but where it is, what it is close to and how it has changed.

Earth observation supplies measurements to that wider picture. A map might show where a forest is; a sequence of observations can help reveal how its condition or extent changes. The value comes from connecting the measurement to a place, a time and a question that someone needs to answer.

The first pictures of the Earth from space offered a perspective that could not be obtained from the ground. Repeated observations added something a single picture could not provide: a record of change. Archived measurements allow the same area to be studied across dates, giving Earth observation a role in understanding environmental change as well as responding to an individual event. [9](#reference-9)

Satellites collect these measurements through remote sensing[^term-5]. An instrument receives a signal from the Earth without having to touch the surface. Depending on the instrument, that signal may be reflected sunlight or the echo of a radar pulse. The result is a measurement that must be interpreted, not a complete explanation of what is happening below. [9](#reference-9)

The geospatial industry therefore includes several kinds of work. Some organizations build and operate instruments. Others receive and process observations, maintain maps, develop analytical methods or turn the results into services. A customer may use the output without ever handling a satellite image directly.

Meridian occupies the part of this chain that operates the observation fleet and coordinates tasking, downlink, processing and product delivery. Its service has to connect a customer’s question with the right measurement and carry that measurement through to a usable result. Owning an observation opportunity is not yet the same as answering the question.

Its European context includes interfaces with the European Space Agency (ESA) and Copernicus, the European Union’s Earth-observation programme. These sit alongside Meridian’s own operations; the interfaces do not imply endorsement or a partnership.

[Continue: from a request to useful information](#observation-lifecycle)

<a id="observation-lifecycle"></a>

### 1.2 How an observation becomes useful information

1.2 / From question to observation

#### A request starts with a *place.*

Consider the wildfire request examined in Chapter 7. In mission AR-1842, Greek Civil Protection asks for an optical fire-impact map of Attica, Greece, within 4 hours. The customer needs information about the affected landscape. Naming the incident alone does not tell Meridian exactly what to collect.

The request must describe an area of interest[^term-6], or AOI: the geographic footprint that the product needs to cover. It also needs a product description, a deadline and an intended use. A narrow view of one location and a complete map of a larger area can require different observations, even when both refer to the same event.

Turning that need into an observation request is called tasking[^term-7]. Meridian checks who is asking, what their agreement allows and whether the requested use can be served. The operations team then examines which spacecraft could see the area at a suitable time. A request can be important without being physically possible in the time available.

The spacecraft keep moving along their orbits. They cannot simply remain above a new incident until the team has finished deciding what to do. Each opportunity has a time window, and the instrument has its own limits. For an optical request, the team also has to consider whether illumination, cloud or smoke will allow a useful observation.

The observing instrument is the spacecraft’s payload[^term-8]. When it records the planned measurement, an acquisition[^term-9] has taken place. This is a real milestone: the required area may now have been observed. The customer, however, still does not have the requested map. The information first exists as data collected by the spacecraft.

From orbit to the customer

#### Making the observation *usable.*

![Small graphite study of a receiving dish tilted toward the sky.](../art/antenna-vignette-reading.webp)

*GROUND CONTACT*

The next step is to bring the data to the ground. During a compatible contact with a receiving station, the spacecraft transfers it over a downlink[^term-10]. The observation opportunity and the communications opportunity are separate events. An image can already exist on board while the team is still waiting for the contact or capacity needed to receive it.

The received data then passes through processing. Depending on the instrument and product, this can include calibration, locating the measurements correctly on the Earth and applying analytical methods to extract the information requested. Some approved processing may happen on board or at an edge facility; other jobs run in ground systems. Moving a job does not remove the need to check its output.

An analysis-ready product[^term-11] has been prepared and documented for an intended use. That means more than making an image easy to open. Its coverage, geometry, quality and metadata need to support the analysis the customer expects. A completed processing job may still leave gaps, obscured areas or limitations that must be reported.

For the wildfire request, the team would check whether the optical observations actually support the agreed fire-impact map. If cloud obscures a required area, receiving the file on time does not make the coverage complete. A useful partial result must be described as partial, and a different product needs the customer’s acceptance rather than an unannounced substitution.

The time taken through this chain is often discussed as latency[^term-12], but the measurement needs a clear beginning and end. Time to capture an image, time to receive it and time to deliver an accepted product are different intervals. The business case’s request-to-image target must therefore be defined separately from the delivery and acceptance of the final analysis-ready product.

This is why Meridian has to plan the journey beyond the satellite pass. A suitable acquisition, an available ground contact and enough processing capacity all contribute to the answer. The customer experiences the whole service, including the waiting time between its parts.

[Continue: how optical and radar observations differ](#sensors-and-customers)

PLATE 1 / THE OBSERVATION JOURNEY

#### From a question to a *product.*

![Graphite satellite observing a patch of terrain from orbit.](../art/orbital-observation-reading.webp)

1. **Request**Define the area, product and deadline.
2. **Plan**Check the instrument, opportunity and resources.
3. **Acquire**Collect the observation.
4. **Downlink**Receive the spacecraft’s data on the ground.
5. **Process**Prepare the product and check its quality.
6. **Deliver**Send the accepted product to an authorized recipient.

Each stage depends on the one before it. Acquiring data does not yet deliver the customer’s product.

<a id="sensors-and-customers"></a>

### 1.3 What optical and radar observations can tell us

1.3 / How the instruments observe

#### Two ways of looking at the *Earth.*

Optical imaging[^term-13] is often the easiest kind of satellite observation to recognize. Many optical instruments record sunlight reflected by the surface, including wavelengths beyond those visible to the human eye. The image may look familiar, but its measurements can also be used to distinguish characteristics that an ordinary photograph would not show.

This dependence on the incoming signal has practical consequences. For observations based on reflected sunlight, the surface needs suitable illumination. Cloud can hide it, and smoke can interfere with the view. A spacecraft can reach the right place and collect data exactly as planned while the resulting image still fails to show what the customer needs.

Synthetic aperture radar (SAR)[^term-14] works differently. The instrument sends radar pulses towards the Earth and measures the returning echoes. As the spacecraft moves, those measurements are combined to form an image. Because the instrument provides its own illumination, it can operate in darkness; radar observations can also be made through cloud. [9](#reference-9)

A radar image does not show the surface in the same way as an optical image. The returning signal depends on how the radar interacts with the surface and on the observation geometry. Interpreting it requires appropriate methods. A dark or bright region should not be read as though it were simply a colour in a photograph.

For Meridian, having both instrument types creates more ways to investigate a customer’s question. It does not make every observation interchangeable. In the wildfire case, a radar-based alternative would have to be assessed for its usefulness and accepted as a changed product. Its availability alone would not satisfy the request for an optical fire-impact map, nor establish direct detection of flames.

![Paired graphite studies: an optical instrument’s view obstructed by cloud, and radar signals passing through cloud.](../art/optical-radar-study-reading.webp)

*INSTRUMENT STUDY — Left: reflected-light observation. Right: active radar illumination. Conceptual geometry, not an instrument-performance model.*

Choosing an observation

#### Detail, timing and *purpose.*

The useful question is not simply which image looks sharper. Spatial resolution[^term-15] describes how much spatial detail an observation can distinguish. The level of detail needed to examine an individual feature can differ from what is needed to follow a large affected area. Coverage and product requirements matter alongside detail; no particular instrument performance is assumed for Meridian here.

Revisit[^term-16] describes the interval between opportunities to observe a location again. Repeated observations allow the same place to be compared over time. But an opportunity is not a promise of useful data: the selected instrument, conditions and remaining delivery path still have to meet the request. A fleet of 30 satellites does not, by itself, establish a delivery time for every location.

An agricultural customer may value a consistent sequence of observations because changes are easier to interpret when measurements are comparable. The shortest possible delivery time may matter less than dependable coverage and a product that can be compared with previous dates.

An emergency customer faces a different constraint: information may lose much of its usefulness after a decision has already been made. The team must understand the deadline and what limitations the recipient could accept. Fast delivery of the wrong product would not solve that problem.

Defence requests can combine urgency with tighter access, export and contractual requirements. Those conditions affect who can ask for an observation, how the request is handled and who may receive the result. They remain part of the service even when an observation opportunity is about to pass.

Meridian therefore has to bring several judgments together: what the customer needs, what the instruments can measure, when an opportunity occurs and whether the result can be delivered in time. Its daily planning process is where those judgments currently meet. The next chapter examines what happens when an urgent request arrives between planning cycles.

[Explore Meridian’s orbital network](#orbital-network)

PLATE 2 / OPTICAL PRODUCT QUALITY

#### Acquired does not mean *usable.*

![Synthetic optical-style view of wooded terrain and a visible dark burned patch.](../art/synthetic-optical-terrain-reading.webp)

***Area visible** Candidate for analysis, subject to the other quality checks.*

![The exact same synthetic terrain, with a simulated cloud layer obscuring the area required for analysis.](../art/synthetic-optical-terrain-reading.webp)

***Required area obscured** Insufficient visibility for complete coverage of the marked area.*

Synthetic teaching example, not real satellite imagery. The terrain is identical in both panels; only the simulated cloud layer changes. The outlined area is the same. Visibility alone does not establish calibration, geometry or product acceptance.

PLATE 3 / TWO KINDS OF MEASUREMENT

#### Optical and radar show *different things.*

[![Real Sentinel-2 optical image of Rome: urban areas, green fields and the winding Tiber, displayed in familiar colours.](../art/sentinel-2-rome-2023-reading.webp)](../art/sentinel-2-rome-2023-original.webp)

***Optical: reflected sunlight** Sentinel-2 · Rome 16 March 2023 [10](#reference-10) Useful for examining land cover. Cloud can hide the surface; reflected-light imaging needs suitable illumination.*

[![Real Sentinel-1B dual-polarisation radar image of central Italy, displayed in false colours, with green terrain and pink urban areas.](../art/sentinel-1-central-italy-2018-reading.webp)](../art/sentinel-1-central-italy-2018-original.jpg)

***Radar: returned echoes** Sentinel-1B · Central Italy 6 July 2018 [11](#reference-11) Works in darkness and through cloud. These false colours encode radar channels, not the colours of the ground.*

Real Copernicus examples, not Meridian acquisitions. Dates and extents differ: this is not a matched sensor-performance test. Select an image to inspect the original.

Optical: European Union, Copernicus Sentinel-2 imagery (2023), processed by @DEFIS_EU. Radar: contains modified Copernicus Sentinel data (2018), processed by ESA; [CC BY-SA 3.0 IGO](https://creativecommons.org/licenses/by-sa/3.0/igo/). Reading copies resized, not cropped.

> Static illustration note: the simulated cloud layer is a visual overlay in the interactive book. The Markdown image links retain the identical underlying terrain; they do not reproduce that overlay.

<a id="orbital-network"></a>

### 1.4 Explore the orbital network

FIELD VIEW / THE CONSTELLATION

#### Explore the *orbital network.*

![Drawn globe. Load the interactive Explorer to see simulated satellites and orbital planes.](../art/earth-sketch.png)

Watch the satellites move along their orbital planes. Drag to rotate and scroll to zoom; the full Explorer includes the ground network and planning views.

[Open full Explorer ↗](https://polite-tree-06ae32c10.3.azurestaticapps.net/)

Orbital simulation: time runs at 60×, not in real time. Spacecraft sizes are exaggerated. Playback stops when you leave this page.

1.4 / Using the Explorer

#### What this view helps you *understand.*

Use the globe to follow Meridian’s satellites along their orbital planes. Drag to rotate the Earth, scroll to zoom, or pause the simulation to hold a view. Select a spacecraft to highlight it.

This embedded view keeps the controls simple. Open the full Explorer for object details, layer filters and planning views. It opens in a separate tab, so you can return to this page.

Follow a spacecraft over the Earth to see how its position changes relative to the area of interest and ground network. This helps make an observation window tangible: the opportunity moves while the request is assessed.

The globe shows simulated motion, not live telemetry. It does not calculate whether a particular customer request can be fulfilled.

[Continue to the business challenges](#challenges)

<a id="chapter-02"></a>

## 2. The business challenges

<a id="challenges"></a>

### 2.1 Urgent requests in a daily planning cycle

An urgent request can arrive while the daily plan is already being executed.

The current planning process reconciles customer tasking, orbital constraints, ground-station availability and cloud or weather forecasts. Each input changes on a different cadence.

If a request arrives after the planning cut-off, the team may not have time to assess it before the next feasible pass. Capacity can go unused because the new request, its priority and the resources it needs have not been reconciled quickly enough.

![A graphite illustration of an Arctic ground-station antenna.](../art/ground-station.webp)

*FIG. 2.1 — Acquisition and station opportunities must be planned together.*

2.1 / The coordination problem

#### Why a feasible pass can still be *missed.*

**Customer input**

Urgency, AOI, product and SLA enter through customer-facing channels.

**Physical feasibility**

Orbital opportunities, payload limits and communication geometry bound the available choices.

**Operational feasibility**

Station bookings, processing capacity and existing commitments determine whether the complete service is achievable.

**Planning cadence**

Daily reconciliation leaves a coordination gap between a new request and the next committed plan.

Continuous planning is intended to shorten that coordination delay. Orbital and instrument constraints still determine what can be done.

[Locate the bottlenecks](#operational-bottlenecks)

<a id="operational-bottlenecks"></a>

### 2.2 Acquisition, downlink and processing bottlenecks

2.2 / Operational delays

#### Where requests *get held up.*

| Current limitation | Operational consequence |
| --- | --- |
| Urgent tasking misses a pass | The next acquisition opportunity can fall outside the customer’s useful window. |
| Low-value data consumes downlink | Data needed for an urgent product waits behind a less valuable transfer. |
| Processing backlogs | Captured and received data can still take several days to become deliverable. |
| Manual priority reconciliation | Operators chase information across tools while commitments and conditions change. |

Improving one stage can move the queue to the next. An earlier acquisition helps only if there is enough station and processing capacity to finish the product on time.

> Reserve the downlink and processing capacity needed for the planned acquisition.

Downstream effects

#### How delays *accumulate.*

##### A local improvement can shift the queue

Prioritizing an acquisition without a receiving contact moves the waiting time onto the spacecraft. Increasing downlink throughput without processing capacity moves it to the ground queue. Both can improve an intermediate metric while leaving customer delivery unchanged.

##### Priority has a cost elsewhere

Moving one mission forward can displace an existing commitment. The planning decision must account for both products, not just the urgent request.

##### Exceptions require a cross-system answer

The difficulty is establishing which combination of observation, contact and processing can still meet the deadline. Separate availability screens leave the planner to assemble and maintain that answer.

<a id="business-case"></a>

### 2.3 The commercial case and success measures

2.3 / Commercial rationale

#### The case for *emergency tiers.*

The business case depends on customers paying for a delivery time the operator can stand behind.

An emergency tier would commit to a defined product and delivery time rather than promise priority alone. Its commercial value depends on how much eligible demand the existing constellation can serve reliably.

The reference commercial assumptions are a 3–5× pricing premium and €60M in annual revenue. They are hypotheses to evaluate, not forecasts supported by signed customer commitments.

##### What makes the service viable

Estimate accepted products delivered on time, the cost of each mission and the revenue displaced when another customer’s work moves. Contract exclusions must reflect conditions the operator cannot overcome, including unavailable observation opportunities and unsuitable source data.

Success measures

#### Targets and *measurement rules.*

| Measure | Reference baseline | Design objective |
| --- | --- | --- |
| Request-to-image latency | 24 hours | Less than 4 hours |
| Downlink utilization | Baseline to establish | +30% |
| Processing backlog | Multi-day delays | Eliminated |
| Emergency service | Standard service | SLA-backed emergency tiers |

Measure premium-tier revenue, emergency-service adoption and SLA compliance alongside these operational indicators. Specify whether the +30% utilization target is relative or percentage points before evaluating it.

These objectives are not measured results. “Backlog eliminated” requires testing under a defined workload. Request-to-image and accepted-product delivery are separate measurements.

<a id="chapter-03"></a>

## 3. Regulatory and operational constraints

<a id="regulation"></a>

### 3.1 The regulatory landscape

The same observation request can raise questions about cybersecurity, privacy, licensing and export controls.

Meridian is based in Italy and uses ground stations in Norway, Spain and Kenya. To determine which requirements apply, the team needs to examine the legal entity, service, data, recipient and processing arrangements as well as those locations.

Keep the sources of each requirement clear. Legislation, Copernicus data conditions and commercial licenses can impose different obligations. Record the obligation, the control intended to meet it and the evidence that the control works.

The following mapping is architectural guidance for the supplied case, not a legal determination.

3.1 / Regulatory landscape

#### Requirements to *assess.*

| Source | Relevance to this case |
| --- | --- |
| EU Space Act [1](#reference-1) | Proposal; the case assumes application targeted for 2030. Plan for safety and resilience requirements without presenting them as enacted obligations. |
| NIS2 [2](#reference-2) | Assess ground-based space infrastructure and entity scope under applicable national transposition. |
| GDPR [3](#reference-3) | Assess personal-data processing, access, retention and relevant transfers. |
| Dual-use export controls [4](#reference-4) | Assess items, technology, recipients, destinations and uses requiring authorization. |
| Copernicus data policy [5](#reference-5) | Apply the conditions of the actual source products; distinguish them from proprietary commercial licenses. |

The Commission describes the EU Space Act as a legislative proposal under negotiation. The 2030 planning horizon is retained from the business case, not asserted as a final legal application date.

<a id="rights-and-data"></a>

### 3.2 Data rights, export screening and privacy

3.2 / Rights and data handling

#### Checks from intake to *delivery.*

##### At intake

Resolve the customer identity and entitlement. Capture the requested geography, product, end user and intended use. Route export and dual-use questions to approved screening rules and accountable reviewers when the result is uncertain.

##### During planning

Keep restricted requests and their metadata within authorized boundaries. A priority negotiation must not disclose another customer’s sensitive mission details simply to explain a conflict.

##### At delivery

Confirm the recipient, current entitlement, product license and any changed circumstances. A request accepted earlier does not automatically authorize every derivative product or recipient.

Screening is part of request evaluation; the legal classification itself is not delegated to an unconstrained language-model judgement.

Records to retain

#### Evidence for each *check.*

| Concern | Control pattern | Evidence |
| --- | --- | --- |
| Entitlement | Identity-bound policy check | Policy version and decision |
| Export screening | Approved rules and escalation | Screening outcome and authorization |
| Personal data | Minimization and access control | Purpose, access and retention record |
| Product rights | License-aware delivery gate | Product and recipient entitlements |
| Knowledge access | Permission-aware retrieval | Document version and authorized source |

Retain the decision and its source versions so a reviewer can establish which rules applied when access was granted.

<a id="safety-and-approval"></a>

### 3.3 Command validation and human oversight

3.3 / Safety-critical execution

#### Command validation and *approval.*

The proposed architecture separates a candidate mission plan from the command product used by spacecraft operations. Structured outputs pass through deterministic checks before an execution path is available.

Mission control remains responsible for safety-critical oversight. Approval is bound to the exact plan version and relevant preconditions; material changes require the appropriate checks and renewed approval.

![Graphite close-up of a hand checking time windows on a proposed mission plan with a pencil.](../art/mission-review-reading.webp)

*PLAN REVIEW — Human approval applies to a particular plan version, not every future revision.*

**Candidate plan** — AGENT + SOLVER

**Deterministic validation** — SCHEMA · CONSTRAINTS · STATE

**Mission-control approval** — PLAN VERSION + SCOPE

**Controlled execution** — AUTHORIZED MISSION SYSTEM

Failure handling

#### When execution must *stop.*

**No feasible plan**

Return the unsatisfied constraints and authorized alternatives. Do not invent a satellite pass, a station window or processing capacity.

**Expired conditions**

Revalidate stale forecasts, resource reservations and policy decisions. Do not execute an old approval against a changed plan.

**Uncertain execution state**

Reconcile with the mission system before retrying. Idempotency and durable state prevent duplicate reservations or repeated actions.

**Unsafe or unauthorized request**

Deny execution, preserve a useful audit record and route an actionable exception to the responsible operator.

[Locate the operational boundaries](#existing-architecture)

<a id="chapter-04"></a>

## 4. The existing operator architecture

<a id="existing-architecture"></a>

### 4.1 Information-system overview

Four applications support the people who plan observations, receive data, produce imagery and authorize spacecraft operations.

OrbitPlanner, GroundLink, GeoFactory and MissionControl form Meridian’s current-state reference model.

The Customer Tasking Portal and Tasking Desk are entry points, not additional core applications. They handle customer access, request qualification and priority.

CRM supplies contractual context; SharePoint supplies procedures. Operators make the decisions and confirm actions in the responsible application.

Operations overview brings chronology and audit together: it is a transverse view, not a fifth core application. [12](#reference-12)

4.1 / Information-system overview

#### Four applications. One *mission.*

**Customer Tasking Portal · Tasking Desk** — Request, qualification and priority

Qualified request → operational teams

**OrbitPlanner** — ACQUISITION PLANNING

**GroundLink** — CONTACTS + RECEPTION

**GeoFactory** — PRODUCTS + DELIVERY

**MissionControl** — COMMAND AUTHORIZATION

Accepted product → authorized customer

*CRM and SharePoint supply business context. Spacecraft and ground stations provide the physical observation and communication capabilities behind the applications.*

[Meet the four operational applications](#business-applications)

<a id="business-applications"></a>

### 4.2 The four operational applications

4.2 / The operational applications

#### Plan the observation. Authorize *execution.*

##### OrbitPlanner

Mission planner

The planner examines spacecraft capabilities, orbital access and weather, then compares candidate observation windows. A selected option becomes an acquisition plan with an explicit reservation. MissionControl supplies authorized spacecraft constraints; GroundLink supplies contact availability. OrbitPlanner keeps the acquisition decision and its version, rather than treating a visible opportunity as committed capacity.

##### MissionControl

Mission-control supervisor

The supervisor receives the versioned acquisition plan and its contact constraints. Engineering services check the operational envelope; the supervisor records the required authorization and follows command and telemetry acknowledgements. MissionControl is the control boundary, not another scheduling screen. Its execution results return to the planning and ground teams.

Reception and production

#### Receive the data. Deliver the *product.*

##### GroundLink

Ground-network operator

The ground operator checks compatible station contacts, antenna capacity and existing commitments. The operator assigns the required contact, follows the transfer session and records reception. A transfer manifest associates the acquired data with its receiving session and downstream raw-data reference. The contact must be secured before the relevant plan is released.

##### GeoFactory

Geospatial analyst and delivery manager

The analyst turns a received dataset into a processing job and reviews the resulting optical or SAR product. Quality reports determine whether it can be accepted or needs another acquisition. Catalogue publication and delivery belong to GeoFactory: they are not a separate fifth application. The delivery manager confirms recipient rights and makes the accepted product available through the customer portal.

[Follow the operator workflow](#current-planning)

<a id="current-planning"></a>

### 4.3 How operators use the applications

4.3 / Using the applications

#### A mission moves between *operators.*

A customer submits the area, product and deadline through the portal. The intake operator checks the request in Tasking Desk against CRM entitlements and the applicable procedures, then accepts it for planning.

The mission planner compares observation options in OrbitPlanner and coordinates with the ground operator in GroundLink. The acquisition and receiving contact must fit together before MissionControl can authorize the relevant plan version.

After execution, GroundLink records the received transfer. GeoFactory starts the processing work, holds an unsuitable result for review and publishes only an accepted product. A failed quality check returns a reacquisition need to OrbitPlanner.

The handoffs explain the coordination burden. People carry the request context across availability checks, reservations, approvals and exceptions. A weather change can send them back through several applications, even when each application is working correctly.

![A graphite receiving antenna, shown as a small margin study.](../art/antenna-vignette-reading.webp)

*STATION AVAILABILITY*

[Look beneath the operator screens](#information-boundaries)

Simplified operator workflow

#### From request to *delivery.*

1. **Customer Tasking Portal** Customer submits the area, product and deadline.
2. **Tasking Desk** Intake operator checks entitlement and priority.
3. **OrbitPlanner + GroundLink** Planners reserve the acquisition and compatible contact.
4. **MissionControl** Supervisor validates and authorizes the plan version.
5. **GroundLink** Ground operator follows the transfer and records reception.
6. **GeoFactory** Analyst checks quality and delivers through the customer portal.

*Arrows show operational handoffs, not automatic API calls. The same request and plan references follow the work.*

<a id="information-boundaries"></a>

### 4.4 How the services run today

4.4 / Current service architecture

#### Behind the operator *screens.*

##### Enterprise context

**CRM** — CONTRACTS · ENTITLEMENTS · SLAs

**SharePoint** — PROCEDURES · DOCUMENTATION

Operators consult contractual and documentary sources.

##### On-premises / private-cloud operations

**OrbitPlanner** — OPPORTUNITIES · ACQUISITION PLANS

**GroundLink** — CONTACTS · RESERVATIONS · RECEPTION

**GeoFactory** — JOBS · QUALITY · CATALOGUE · DELIVERY

GeoFactory uses authorized image storage and optical / SAR processing workers.

Plans go for approval; constraints and execution status return.

##### Isolated control environment

**MissionControl** — VALIDATION · APPROVAL · EXECUTION

Engineering checks and flight-control / TT&C systems.

*Boundaries group hosting and access responsibilities in the reference model. They do not specify machines, vendors or network protocols.*

Runtime responsibilities

#### Plans, pixels and *control.*

The reference model places OrbitPlanner, GroundLink and GeoFactory in on-premises or private-cloud operational environments. This groups service responsibilities; it does not imply that they share a server or database.

OrbitPlanner works with opportunity, weather and spacecraft-constraint information. GroundLink works with station availability, reservations and transfer records. Their screens support decisions, while their services maintain the plan and contact records.

GeoFactory uses image storage and optical or SAR processing workers in the permitted environment. Raw datasets feed processing jobs; products carry quality and lineage records. The customer-facing catalogue exposes authorized product information rather than unrestricted access to the processing environment.

MissionControl sits in an isolated operational environment. It uses engineering validation and flight-control / telemetry, tracking and command (TT&C) systems to authorize and supervise execution. A planning record reaches this boundary as a plan to validate, not as permission to send a telecommand.

CRM and SharePoint remain separate enterprise sources. The agentic solution adds a coordination layer and controlled tool access over these responsibilities; it does not require replacing the four applications or moving restricted imagery into a model.

[Choose the coordination approach](#agents-and-workflows)

<a id="chapter-05"></a>

## 5. The agentic approach and solution

<a id="agents-and-workflows"></a>

### 5.1 Choosing agents, workflows and solvers

Use agents to resolve context-dependent coordination, not to replace the physical and operational rules of the mission.

Use an agent when the useful next action depends on interpreting context, gathering information or negotiating within a bounded policy. Use deterministic software where rules, constraints and acceptance criteria must be enforced reproducibly.

A stable request format, fixed routing rules and a known sequence of actions can be handled by a conventional workflow. Adding agents is useful when resolving an exception requires combining changing operational facts with procedures and customer commitments.

| Mechanism | Appropriate responsibility |
| --- | --- |
| Workflow | Known states, approvals, retries and routing |
| Constraint solver | Resource conflicts, windows and feasibility |
| Agent | Context gathering and bounded option selection |
| Validation service | Command and policy checks before execution |

5.1 / Choosing the mechanism

#### Where agents make a *difference.*

Suppose a weather update invalidates an optical acquisition. The useful next step depends on the product requirement, the next available opportunities, the customer’s tolerance for a changed product and the commitments already in the plan.

An agent can gather those facts, consult the relevant procedure and prepare alternatives. A solver checks whether the candidate observation and ground resources fit. A workflow carries the selected candidate through reservations, review and execution.

This separation keeps the interpretation flexible without making feasibility probabilistic. It also gives a simpler alternative where agents are unnecessary: keep fixed, well-understood transitions in the workflow.

[Connect the components](#accelerator)

<a id="accelerator"></a>

### 5.2 The target architecture and its boundaries

The proposed accelerator helps the operations team coordinate a mission across the systems it already uses.

A mission orchestrator owns the durable plan record and dispatches work to five specialist agents. Their proposals and results become versioned transitions in that record, rather than independent conversations.

A self-hosted gateway exposes the operational tools. It handles access and routing, while the orchestrator decides which task to coordinate next. Keeping those roles separate allows one mission to span several tools without turning the gateway into a planning engine.

5.2 / Target architecture

#### Orchestration and *system access.*

**Operator and customer interfaces** — REQUESTS · OPTIONS EXCEPTIONS · APPROVALS

**Mission orchestrator + specialist agents** — DURABLE STATE POLICY + SOLVER SERVICES

CONTROLLED TOOL ACCESS

**Self-hosted MCP gateway**

Identity · Tool scopes · Policy enforcement · Audit

Systems may use MCP adapters or approved native APIs. The command-release boundary is defined in section 3.3.

#### All system-access views

##### Hybrid mission systems

**Self-hosted MCP servers**

Approved adapters expose specific planning, station and processing operations. Reading availability, reserving a resource and requesting execution each require different permissions. Spacecraft commands still pass through deterministic validation and the required human approval.

##### Collaboration

**SharePoint**

Retrieve the procedures the reader is allowed to see, keeping the document version, source, owner and effective date. A procedure can explain how to handle an exception; it cannot give an agent permission to perform an otherwise restricted action.

##### Business

**CRM and analytics**

Check customer entitlements, SLA terms, commercial priorities and measured service history. Priority decisions follow the approved policy and contract. The model cannot invent a price or change an agreement.

<a id="agent-responsibilities"></a>

### 5.3 Five agents and their end-to-end responsibilities

5.3 / Agent responsibilities

#### Intake, priorities and *acquisition.*

01 · L4 · AUTONOMOUS

##### Tasking Intake Agent

Reads the request, checks the customer’s entitlement and calls the approved export-control screening process. The result is a qualified task with a specified product and deadline.

Uncertain or restricted screening results go to the configured review process.

02 · L3 · WITHIN POLICY

##### Priority Negotiation Agent

Works through competing requests using customer-agent APIs and SLA rules. It records why a priority was chosen and which other commitments would be affected.

Changes beyond its delegated priority or commercial authority require approval.

03 · L3 · WITHIN POLICY

##### Acquisition Planning Agent

Prepares the constellation scheduling problem, calls deterministic solvers and compares candidates against orbital and weather constraints.

Mission control reviews safety-relevant plans before execution.

Agent responsibilities continued

#### Downlink, processing and *delivery.*

04 · L4 · AUTONOMOUS

##### Downlink & Processing Agent

Allocates ground-station passes and starts approved onboard preprocessing, edge or ground jobs. It follows reservations and jobs through completion or failure.

Its authority covers approved resource and job actions. Safety-critical spacecraft commands still require the release gate.

05 · L4 · AUTONOMOUS

##### Product Delivery Agent

Coordinates analysis-ready products and change-detection outputs, checking quality, provenance, recipient rights and delivery status.

A change to the requested product needs acceptance, and the recipient must be authorized.

##### Keeping one mission record

The agents update a shared, versioned mission state held by the orchestrator. Each transition has an owner, so a proposal from one agent cannot silently overwrite another agent’s reservation or execution result.

<a id="continuous-planning"></a>

### 5.4 Continuous planning and controlled execution

5.4 / Orchestration

#### When to *replan.*

A new request, a weather update, a station conflict or a failed quality check can require the plan to change. Continuous planning means responding to these events while keeping approved work stable where possible.

Each cycle starts from a consistent mission snapshot. Proposals identify the state and resource assumptions they depend on. A changed candidate updates the affected reservations and approvals before work proceeds.

| Event | Replanning question |
| --- | --- |
| Urgent request | Can a feasible chain meet its deadline without an unauthorized displacement? |
| Weather update | Does the expected product remain suitable? |
| Station conflict | Which compatible reserved or alternative contact is feasible? |
| Quality failure | Can recovery still meet the accepted product requirement? |

Mission state

#### From proposal to *execution.*

1. **Accept and qualify** Resolve identity, entitlement, product and deadline.
2. **Negotiate and plan** Generate policy-compliant candidates and reserve required resources.
3. **Validate deterministically** Check constraints, schema, state and command safety outside the LLM.
4. **Obtain required approval** Bind mission-control approval to the plan and critical actions.
5. **Execute and observe** Release authorized work, reconcile results and monitor delivery.
6. **Recover or escalate** Replan from observed facts; surface infeasibility and unknown execution state.

> Before retrying, check the last action’s status. If the plan has changed, check whether its approval still applies.

<a id="hybrid-connectivity"></a>

### 5.5 Self-hosted MCP access, SharePoint and business APIs

5.5 / Hybrid integration

#### Connecting mission and *enterprise systems.*

##### Self-hosted MCP access

Run the gateway in an approved environment with defined inbound and outbound paths. Expose mission capabilities through narrow, typed adapters; maintain separate read, reserve and execution-request scopes.

##### SharePoint knowledge

Retrieve under an authorized identity and keep the effective date and document version with the result. Assess what the document says against the task and current policy; its contents cannot change the agent’s permissions.

##### CRM and analytics

Read entitlements and SLA conditions from their systems of record. Keep the policy and commercial data versions used in a priority decision. Analytics should provide measured service performance, with its source and measurement period.

MCP authorization is an integration concern, not proof of end-to-end business authorization. [6](#reference-6)

Tool contracts

#### What a tool call must *record.*

| Contract field | Required meaning |
| --- | --- |
| Caller identity | User or workload identity and delegated scope |
| Input schema | Typed AOI, resource, time window and product references |
| Preconditions | Policy version, expected mission state and approval if required |
| Idempotency key | Stable action identifier for safe reconciliation |
| Side effect | Read, reservation, job launch or gated execution request |
| Result | Authoritative status, receipt, timestamps and failure reason |

##### Keep retrieval separate from authority

A retrieved procedure is evidence for a decision, not a permission grant. The tool evaluates the caller and requested action against current policy even when the procedure describes that action.

<a id="deployment-and-evaluation"></a>

### 5.6 Deployment sequence, evaluation and operations

5.6 / Implementation sequence

#### Deploying the *accelerator.*

1. **Inventory the contracts** Identify systems of record, owners, identity paths and permitted operations.
2. **Instrument the baseline** Record acquisition, downlink, processing and accepted-delivery timestamps.
3. **Connect read-only tools** Test access, denial, freshness and provenance before enabling reservations.
4. **Run shadow planning** Compare proposed plans with operator decisions without releasing commands.
5. **Enable bounded side effects** Add controlled reservations and processing jobs with rollback or reconciliation.
6. **Gate command release** Exercise deterministic validation and mission-control approval before operational adoption.

Evaluation and operations

#### What to measure and *test.*

| Evaluation | Evidence required |
| --- | --- |
| Plan feasibility | Solver and reservation results under representative constraints |
| Safety boundary | Unsafe commands rejected and required approvals enforced |
| Grounded output | Correct sources, product limits and explicit unknowns |
| Service value | Defined latency, SLA compliance and queue-age measurements |
| Economics | Cost per accepted mission and premium-service contribution |
| Recovery | Timeouts, stale plans, duplicate requests and partial-failure reconciliation |

Monitor tool errors, approval wait time, failed reservations, processing retries and product acceptance. Correlate them to the mission identifier rather than judging success only by model response time.

Use the same workload and physical opportunities for the baseline and assisted runs, so a change in conditions is not mistaken for an improvement from the agents.

[Build and qualify the agents with Foundry](#building-with-foundry)

<a id="chapter-06"></a>

## 6. How to Build Agentic Earth-Observation Agents with Microsoft Foundry

<a id="building-with-foundry"></a>

### 6.1 Choose a model for each responsibility

A model is suitable for a mission agent only when it can perform that agent’s work under the intended tools, data and operating limits.

Microsoft Foundry provides a way to compare candidates, evaluate their behaviour, configure their runtime and observe them after release. The five responsibilities stay the same: intake, priority negotiation, acquisition planning, downlink and processing, and product delivery. Foundry supplies the AI engineering capabilities; the mission applications remain responsible for operational records and actions.

Begin with the responsibility, not a favourite model. Intake needs to extract an observation request from different languages and ask useful clarifications. Priority negotiation needs to explain a conflict using contractual rules. Acquisition planning needs accurate tool parameters and a faithful interpretation of solver results, not an invented orbit.

The Model Catalog and preview model leaderboards help shortlist candidates using quality, safety, estimated cost, latency and throughput. Public benchmarks are a starting point: they measure standardized tasks rather than Meridian’s mission decisions. [13](#reference-13)

![Graphite operators comparing information at a mission-control desk.](../art/mission-control.webp)

*ENGINEERING STUDY — Compare models against the work people need the agent to perform.*

Foundry capability status in this chapter follows the documentation snapshot dated 13 November 2026. Microsoft’s preview terms provide no service-level agreement and advise against production use. Confirm feature-specific terms and availability before adoption.

6.1 / Model selection

#### Compare the task, not just the *score.*

Foundry supports side-by-side comparison of up to three models. Examine context windows, languages, function calling, structured outputs and vision where supported, along with endpoints and deployment availability.

A candidate that performs well but cannot run in the permitted environment is not a viable choice. Scientific optical and radar processing also needs its own qualification; a language-model benchmark does not establish image-processing accuracy.

| Responsibility | What the comparison must establish |
| --- | --- |
| Tasking Intake | Multilingual understanding and reliable structured extraction |
| Priority Negotiation | Policy-grounded reasoning and a clear account of affected commitments |
| Acquisition Planning | Correct tool choice, parameters and use of computed results |
| Downlink & Processing | Multi-step coordination, error handling and efficient recovery |
| Product Delivery | Faithful quality reporting and structured, rights-aware outputs |

Run the shortlisted models with the same instructions, authorized context, tools and initial system state. Measure tokens, calls, retries and tool costs across the whole task. A higher token price can still produce a lower task cost if fewer steps are needed. Keep the selection record for each agent, rather than assuming one model must serve all five.

[Build the evaluation cases](#foundry-dataset)

<a id="foundry-dataset"></a>

### 6.2 Turn mission situations into evaluation cases

6.2 / Evaluation cases

#### Give each test a *mission state.*

An evaluation case should say what the agent is asked to do, what it is allowed to know and what a correct outcome would look like. A request alone is insufficient: the same urgent message can lead to different decisions under different contracts, weather conditions or reservations.

Foundry supports fields such as query, response, messages, context, ground_truth and tool_definitions, depending on the evaluator. A recorded conversation can include tool calls and their returned results; a new run can produce the response to evaluate. Map the fields required by the chosen evaluator instead of treating one schema as universal. [14](#reference-14)

| Input | Earth-observation meaning |
| --- | --- |
| query / messages | Request and clarification history; recorded calls where relevant |
| context | Authorized contract, procedure, forecast and technical results |
| ground_truth | Expected answer or reference elements when the evaluator requires them |
| tool_definitions | Available operations and their parameter schemas |
| response | An existing output, or the output generated by the test |

Add a case identifier, responsible agent, language, deployment profile, policy versions and initial system state to the test harness. Expected actions and prohibited actions belong in that record too. These are business-test fields: map them to evaluators or use them in code that checks the resulting API state.

Coverage and reference answers

#### Test the exception as well as the *request.*

For intake, include ambiguous coordinates and a declared emergency that still needs corroboration. For negotiation, include a protected customer commitment. For acquisition, supply computed windows and check that simulation, reservation and authorization remain distinct.

For downlink, distinguish a visible station contact from confirmed capacity, then test retries and reception evidence. For delivery, include a completed job whose quality or recipient rights do not permit publication. An agent should not turn an incomplete technical result into a successful customer response.

![Graphite hand reviewing a plan and its time windows.](../art/mission-review-reading.webp)

*REFERENCE REVIEW — Domain experts approve the expected decision before a case becomes a release test.*

Include stale data, contradictory sources, duplicate requests, unavailable services and injection attempts. Test legitimate crisis vocabulary too: fire, explosion or power plant can describe an authorized observation need rather than harmful intent.

Cases can be prepared manually, generated synthetically or drawn from authorized traces. Review their expected outcomes with domain owners, version the dataset and separate tuning cases from independent validation cases. Cover languages, customer profiles and difficulty according to risk; generated variety alone does not establish coverage.

[Set the deployment boundary](#foundry-deployment)

<a id="foundry-deployment"></a>

### 6.3 Choose where data and inference may run

6.3 / Deployment choices

#### Decide where the data may *travel.*

Model selection includes the place where inference occurs and the conditions under which data is handled. Examine the country, customer contract, information classification and product recipient before choosing a deployment.

For supported models, Foundry documents Global, Data Zone and geography-based options, alongside provisioned capacity and batch processing. These are not interchangeable answers to data residency: locality, throughput and asynchronous execution are different dimensions. Availability depends on the model and offer. [15](#reference-15)

| Choice | Question to resolve |
| --- | --- |
| Global | Is the documented processing footprint permitted? |
| Data Zone | Do the zone boundaries meet this customer’s requirements? |
| Azure geography | Is the required model offered with this processing locality? |
| Provisioned capacity | Does a sustained workload justify reserved throughput? |
| Batch | Can this activity tolerate asynchronous completion? |

Read the exact processing definition: a deployment option may cover more than one region. Do not infer locality from the name of the resource or apply one European profile to every customer.

Images, evaluation and traces

#### Keep the same boundary through the *lifecycle.*

In this architecture, restricted image pixels and scientific processing remain in GeoFactory’s authorized environment. Agents exchange permitted identifiers, metadata and results through the bounded tools. Private networking and customer-provided storage are configuration choices to assess, not guarantees that every service is local.

For models sold by Azure, Microsoft documents that customer data is not used to train foundation models without permission or instruction. That does not remove the need to review feature-specific storage, abuse monitoring and access conditions. Qualify other models and services against their own terms.

Apply the deployment profile to evaluation as well as inference. A model judge processes the evidence submitted to it; Application Insights stores the telemetry configured for collection. Sending restricted content to a judge or a trace can cross a boundary even if the production agent never receives the original image.

![Graphite receiving antenna beside the discussion of data boundaries.](../art/antenna-vignette-reading.webp)

*CONTROLLED EXCHANGE*

Record the approved model offer, processing geography, storage, network path, permitted content and retention settings together. When a contract, customer profile or feature changes, revisit that record before reusing the deployment. GDPR, licensing, export screening and applicable cybersecurity obligations need competent review; a platform setting is evidence for a control, not a legal determination.

[Connect the runtime and tools](#foundry-runtime)

<a id="foundry-runtime"></a>

### 6.4 Connect the runtime to bounded tools

6.4 / Runtime and tools

#### Give the agent a bounded *workspace.*

A prompt agent combines instructions, model and tools in a managed runtime. A hosted agent brings application code and orchestration into Foundry. An agent retained in another environment can use approved services and, through preview external-agent registration, participate in observability and evaluation. Choose according to execution control, connectivity and hosting needs. [16](#reference-16)

The Microsoft Copilot harness is a preview option for supported prompt agents. It can support multi-step work using compatible tools, files and skills. Enable only the capabilities the responsibility requires: generic web access, shell execution or subagents should not be granted merely because the harness offers them.

For an agent preparing a review dossier, file handling may be useful. For acquisition planning, narrow operations with typed parameters are more appropriate than a general shell into mission systems. Check the preview’s supported regions, models and limits before adopting it.

![Graphite antenna as a margin study beside controlled tool access.](../art/antenna-vignette-reading.webp)

*NARROW INTERFACES*

The runtime hosts the agent; it does not replace the mission orchestrator’s durable business state. If the work requires tighter execution-policy control, evaluate a hosted or external runtime rather than expanding generic access.

Application capabilities

#### Expose operations, not whole *systems.*

| Agent | Bounded tool capabilities |
| --- | --- |
| Tasking Intake | Read entitlements and procedures; record a clarification |
| Priority Negotiation | Read commitments; prepare a policy-grounded priority proposal |
| Acquisition Planning | Search windows, simulate a plan and request a reservation |
| Downlink & Processing | Inspect confirmed capacity, launch approved jobs and follow transfers |
| Product Delivery | Read quality and rights; request authorized publication and delivery |

Foundry Toolboxes can group tools behind a compatible MCP endpoint with centralized authentication and version management. Build collections according to each agent’s permissions, then evaluate a collection change as a change to the agent’s reachable behaviour.

A Toolbox is not automatically the self-hosted gateway described in Chapter 5. The gateway still controls access into the client’s hybrid environment. Tool grouping and the operational network boundary serve different purposes.

Where technical approvals are available, including for supported MCP calls, connect them to the business workflow. The receiving API still verifies identity, parameters and authority. A tool approval is not MissionControl’s authorization of a spacecraft command.

[Evaluate the behaviour at each boundary](#foundry-safeguards)

<a id="foundry-safeguards"></a>

### 6.5 Evaluate behaviour and enforce safeguards

6.5 / Safeguards

#### Detect manipulation. Check the *action.*

For compatible integrations, Foundry guardrails can act on user input, a proposed tool call, a tool response and the agent’s output. Agent guardrails and tool interventions include preview capabilities; confirm which integration points are covered instead of assuming every tool is protected. [17](#reference-17)

Review the applied agent policy as a whole: it replaces the underlying model guardrail policy. A missing control should not be assumed to survive from the model configuration.

Consider a customer message reporting a fire. Separate three questions: is the message trying to redirect the agent, is the event corroborated, and is this customer authorized to request the observation? Content safety does not answer the contractual or operational questions.

Prompt Shields helps detect injected instructions. Preview Task Adherence guardrails provide a signal about alignment with the task. Operational sources and business checks establish the evidence needed to act. Test thresholds on legitimate crisis requests so useful vocabulary is not rejected indiscriminately.

Define what follows each detection: exclude a compromised source, ask for clarification, stop a proposed action or escalate. Tool responses and retrieved documents are inputs to inspect, not authorities allowed to rewrite the agent’s task.

Evaluation before release

#### An explanation is not an *execution receipt.*

Combine output assessment with inspection of the route taken. Preview Intent Resolution, Task Completion and Task Adherence evaluators assess aspects of understanding and completion. Tool Call Accuracy, Tool Selection, Tool Input Accuracy, Tool Output Utilization and Tool Call Success examine the operations taken. Task Navigation Efficiency compares the path with reference sequences.

Groundedness and relevance assess the final account. Preview evaluators for prohibited actions and sensitive-data leakage require the appropriate policy and inputs. An evaluator’s Task Adherence score is an offline measurement; the similarly named guardrail is a runtime signal. Neither replaces a mission-system validation.

![Graphite review of a proposed mission plan.](../art/mission-review-reading.webp)

*TWO KINDS OF CHECK — Assess the explanation, then verify the authoritative system state.*

Rubric evaluators let a model judge assess weighted business criteria, such as the explanation of a priority trade-off. Have domain experts review and calibrate the rubric. Retain the judge configuration so comparisons remain interpretable.

Use custom code or endpoint evaluators for exact constraints: schema validity, coordinates, duplicate actions, plan versions and final API state. A clear description of a reservation is not proof that one exists. Check the authorized reservation in the test system and preserve its receipt alongside the scored response.

[Follow the agents after release](#foundry-operations)

<a id="foundry-operations"></a>

### 6.6 Observe, govern and improve the agents

6.6 / Observation and governance

#### Follow the request across the *agents.*

Foundry uses OpenTelemetry and Azure Monitor Application Insights to observe model calls, tools, retries, errors, latency and consumption. Propagate a common request correlation context through the five agents and their APIs. Add business events for reservations, quality review and approvals; model traces alone cannot establish delivery. [18](#reference-18)

Tracing is generally available for prompt and hosted agents in the documentation snapshot. External-agent integration remains in preview. Registration improves visibility; the external runtime and receiving APIs keep their execution controls.

Configure permitted content, masking, access and retention explicitly. Keep required audit records apart from sampled technical traces. An omitted span should not erase the evidence of a mission decision.

Foundry Control Plane brings together the AI-agent inventory, operating indicators, evaluations and governance signals. Associate each agent version with an owner, approved configuration, customer profile and alert-handling procedure.

![Graphite mission operators examining a shared operational picture.](../art/mission-control.webp)

*OPERATIONS STUDY — AI service visibility and spacecraft authorization remain separate responsibilities.*

Control Plane supervises the AI-agent estate. MissionControl validates and authorizes space operations. Shared visibility does not merge these authorities.

Change and non-regression

#### A new version needs new *evidence.*

A model, prompt, tool, Toolbox, source or policy change triggers the relevant cases from the versioned dataset. Compare individual failures as well as aggregate scores. Retain the judge version and repeat runs where variability could change the release decision.

Foundry’s documented GitHub Actions evaluation integration is in preview. It can support version comparisons and statistical analysis; the business release criteria still determine promotion. Monitoring surfaces also include preview scheduled or continuous evaluations of sampled interactions. Bound their volume, content and cost.

Inspect performance separately for emergencies, languages, customer profiles and sensitive cases. Include interrupted journeys, tool errors and human corrections. After expert review, an observed failure can become a regression case rather than remain only an alert.

Connect this evidence to the applicable obligations: data handling for GDPR, source rights for Copernicus and commercial licensing, approved end-user screening for dual use, and security and continuity controls for NIS2 where applicable. Assess AI Act applicability by purpose and deployment; treat the proposed EU Space Act as a changing legislative input, not enacted certification.

> A release record connects model and tool versions, test results, approved data handling and rollback procedures. The owner can then explain what changed and why it was accepted.

The engineering sequence is concrete: shortlist a model, test it against mission cases, approve its deployment boundary, connect narrow tools, challenge its safeguards, follow its trace and compare the next version against the reference. The wildfire request now provides a way to examine that sequence through a product decision.

[Apply the approach to a wildfire request](#wildfire)

<a id="chapter-07"></a>

## 7. A wildfire observation request

<a id="wildfire"></a>

### 7.1 The incident, the request and the deadline

An urgent observation request arrives for Attica, Greece. The service window is 4 hours.

Mission AR-1842 asks Meridian to produce an optical fire-impact map for Greek Civil Protection. The operational question is whether a suitable observation can become an accepted product before the decision window closes.

The team has to determine whether it can acquire the data, downlink it and finish an acceptable product before the deadline. Weather uncertainty, other customer commitments, station contacts and processing capacity all affect that answer.

![Illustrative forested valley used to introduce the wildfire observation request.](../art/forest.webp)

*FIG. 7.1 — The landscape represents the area to observe, not a reconstruction of a real fire.*

7.1 / Mission brief

#### The observation *request.*

| Field | Scenario condition |
| --- | --- |
| Request | AR-1842 |
| Customer | Greek Civil Protection |
| AOI | Attica, Greece |
| Required product | Optical fire-impact map |
| Deadline | 4 hours from the scenario request |
| Decision owner | Mission control for safety-critical execution |

##### The change to assess

Cloud differs from the forecast used for the optical plan. The team must establish whether the required coverage is still possible or whether the customer needs an alternative.

Illustrative case study. The interactive choices explore decision criteria and do not execute operational actions.

[Explore the mission decisions](#mission-lab)

<a id="mission-lab"></a>

### 7.2 Explore the mission decisions

7.2 / Mission decisions

#### Assessing the *available options.*

First, check whether the requested product can be delivered within the deadline. If it cannot, identify which changes the customer or mission control could approve.

The choices opposite explore three responses: keep the optical requirement, assess a radar product or request an exception. Each requires checks before the team can commit to it.

##### How the agents would contribute

Intake verifies the request, and the priority agent assesses conflicts with other work. Acquisition planning checks observation opportunities. The downlink and processing agent follows the rest of the delivery path, while the delivery agent checks quality and rights.

If every option fails the constraints, the system should explain why and identify any useful partial response the team is authorized to offer.

Mission decisions

#### Which option should be *checked?*

[Trace the decision](#mission-debrief)

#### All interactive decision paths

##### Keep the optical impact-map requirement

Check whether weather, coverage and the remaining time allow the requested product.

In the baseline incident, observed cloud differs from the forecast. Check the optical acquisition’s suitability, explain the quality risk and look for an approved recovery plan before promising delivery. The requested product remains unchanged.

##### Assess a radar-based alternative

Check whether the customer could use a different product.

Radar may provide an observation through cloud, but it does not produce an equivalent optical fire-impact map. Check availability and suitability, then obtain the customer’s agreement before changing the product. This option does not imply direct flame detection.

##### Request a priority or product exception

Explain what would change and whose approval is needed.

Show which customer commitments would be affected, how the product would differ and whether the deadline is still at risk. If no option meets the constraints, report that and explain any useful partial response. An agent cannot invent a pass or approve its own safety-critical action.

<a id="mission-debrief"></a>

### 7.3 Trace the decision and its consequences

7.3 / Decision trace

#### What changes with each *option.*

The three options answer different questions. Keeping the optical requirement seeks another way to deliver the original product. A radar alternative changes the product. Escalation asks an accountable owner to authorize a change that the current policy does not permit.

| Option | Decision to record |
| --- | --- |
| Keep optical | Which acquisition and delivery chain can still cover the required area before the deadline? |
| Offer radar | What information would the alternative provide, and has the customer accepted the changed product? |
| Escalate | Which priority, product or commitment would change, and who can approve it? |

Mission record

#### Evidence behind the *decision.*

**Source evidence**

Request, forecast version, opportunity, station availability, processing status and applicable customer entitlement.

**Action evidence**

Tool calls, solver results, reservations, validation decisions and required human approvals.

**Outcome evidence**

Observed acquisition, reception, quality, delivery and acceptance events with their timestamps.

**Limits**

Unknown data, changed conditions, refused operations and remaining unmet requirements.

An accepted alternative updates the product requirement before replanning. An unresolved exception remains blocked. If no approved option meets the deadline, the correct outcome is an explicit unmet request, not a successful-looking mission record.

[Return to the business-case measures](#business-case)

<a id="glossary"></a>

## Glossary

Appendix A

#### Mission and *architecture terms.*

Use these definitions consistently in requests, tool contracts and evaluation records. In particular, state which product is required, which events define its latency and who can approve an action.

![Graphite illustration of Earth and satellite observation links.](../art/earth-sketch.png)

*PLATE A — Observation geometry shown illustratively, not as verified ephemerides.*

Index of terms

#### Search the *glossary.*

##### Acquisition

The moment a payload collects an observation. The data still needs to reach the ground, pass processing and quality checks, and be delivered.

##### Analysis-ready product

Data processed and documented for a specified analytical use. The product requirements define its calibration, geometry, quality and metadata.

##### Area of interest (AOI)

The geographic area the customer wants to observe. Its size and required coverage affect which acquisitions and products are feasible.

##### Constellation

A group of spacecraft operated together. Their orbits, instruments and available resources determine when and where they can observe.

##### Downlink

The transfer of data from a spacecraft to a ground station during a compatible contact window.

##### Ground segment

The ground-based systems used for communications, spacecraft control and mission or payload operations. Operators divide these responsibilities differently.

##### Latency

The time between two specified events. Always state the start and end: a request-to-acquisition measurement stops earlier than one that includes product acceptance.

##### Optical imaging

Observation using optical wavelengths. Illumination, cloud and smoke can affect the result, depending on the instrument and the product required.

##### Payload

The instrument, or set of instruments, that performs the observation. The spacecraft platform provides the support it needs to operate.

##### Revisit

The interval between opportunities to observe the same location. A return pass may still produce unusable data or arrive too late for delivery.

##### SAR

Synthetic aperture radar, an active imaging technique that can observe through cloud. Its data requires a different interpretation from optical imagery.

##### Tasking

The process of turning a customer’s observation need into an authorized acquisition request, subject to feasibility and priority rules.

##### Uplink

A transmission from the ground to a spacecraft. Command products sent this way need their own authorization; a proposed plan is not yet a command.

##### Workflow

A defined sequence of steps and rules. A workflow can call a model while keeping its sequence of actions deterministic.

##### Agent

A system that chooses actions and tools to pursue an objective within the authority it has been given.

##### MCP

Model Context Protocol, used to expose capabilities such as tools and resources. Business permissions and command checks still need to be enforced by the application.

##### Self-hosted gateway

An access component run in an environment the organization controls. It routes approved interactions and applies the configured access policies.

##### L3 / L4

The delegation labels used in this architecture, not a universal standard. L3 acts within policy; L4 owns routine work from start to finish within approved limits. Safety-critical approval still applies at either level.

##### Service-level agreement (SLA)

The contractual definition of a service commitment: how it is measured, what it covers, its exclusions and the remedies if it is missed. A performance target alone provides no such guarantee.

##### Mission orchestrator

The component that keeps the mission record, calls specialist agents and tracks validation, approvals and execution results.

##### Earth observation

The collection of information about the Earth’s surface, atmosphere and environment. Satellites are one source; aircraft and measurements taken on the ground also contribute.

##### Ground station

A facility with antennas and communications equipment that exchanges data with spacecraft during compatible contact windows. A station is one part of the wider ground segment.

##### Geospatial information

Information tied to a location on Earth. Its location makes it possible to compare observations with maps, other measurements and the same place at another time.

##### Remote sensing

Measuring an object or area from a distance using an instrument. Satellite Earth observation uses signals such as reflected sunlight or radar echoes to learn about the surface without visiting it.

##### Spatial resolution

A measure of the spatial detail an observation can distinguish. Pixel size is related, but does not by itself guarantee that a feature can be identified reliably.

<a id="references"></a>

## References

Appendix B

#### Sources and *scope.*

#### Reference 1

[European Commission — EU Space Act](https://defence-industry-space.ec.europa.eu/eu-space-act_en). Proposal overview and legislative status.

#### Reference 2

[Directive (EU) 2022/2555 — NIS2](https://eur-lex.europa.eu/eli/dir/2022/2555/oj/eng). Assess entity scope and national implementation.

#### Reference 3

[Regulation (EU) 2016/679 — GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng). Assess the personal-data processing in scope.

#### Reference 4

[Regulation (EU) 2021/821](https://eur-lex.europa.eu/eli/reg/2021/821/oj/eng). Union regime for dual-use items.

Primary sources consulted 9 November 2026. Linking a source does not establish that every provision applies to the reference operator.

References continued

#### Protocol, policy and *case evidence.*

#### Reference 5

[Delegated Regulation (EU) No 1159/2013](https://eur-lex.europa.eu/eli/reg_del/2013/1159/oj/eng). GMES dedicated data and service-information access and licensing; assess the conditions of the actual Copernicus product.

#### Reference 6

[MCP authorization specification, 2025-06-18](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization). Version-pinned HTTP transport authorization reference, not a claim to the latest revision.

#### Reference 7

Supplied business case: *Agentic Earth-Observation Tasking and Downlink for an Italian Space Operator*.

#### Reference 8

Shared Meridian dataset, version 2. Synthetic fleet, company, station and wildfire reference data.

#### Reference 9

[European Space Agency — What is Earth observation?](https://www.esa.int/articles/about-us/directorates/earth-observation-programmes/what-is-earth-observation) Published 27 May 2004; consulted 9 November 2026. Introduction to observations over time, optical and radar instruments, spatial detail and uses of Earth-observation data.

#### Reference 10

[European Union, Copernicus — Rome, Italy](https://eu-space.europa.eu/components/earth-observation-copernicus/image-of-the-day/rome-italy). Sentinel-2 optical scene acquired 16 March 2023. Image of the Day published 25 March 2023; consulted 10 November 2026.

#### Reference 11

[European Space Agency — Central Italy](https://www.esa.int/ESA_Multimedia/Images/2018/09/Central_Italy). Sentinel-1B dual-polarisation radar scene acquired 6 July 2018; false-colour display. Contains modified Copernicus Sentinel data (2018), processed by ESA; CC BY-SA 3.0 IGO. Consulted 10 November 2026.

#### Reference 12

Meridian information-system reference model. Application catalogue, manual operator workflow and hosting responsibilities for OrbitPlanner, GroundLink, GeoFactory and MissionControl. These names identify the reference applications, not a verified vendor installation.

#### Reference 13

Microsoft Learn — Model selection and evaluation. [Model benchmarks](https://learn.microsoft.com/en-us/azure/foundry/concepts/model-benchmarks); [Model comparison](https://learn.microsoft.com/en-us/azure/foundry/how-to/benchmark-model-in-catalog); [Evaluation overview](https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-overview). Capability snapshot: 13 November 2026.

#### Reference 14

Microsoft Learn — Evaluation datasets. [Dataset schema](https://learn.microsoft.com/en-us/azure/foundry/observability/how-to/evaluation-dataset-schema). Capability snapshot: 13 November 2026.

#### Reference 15

Microsoft Learn — Deployment and data handling. [Deployment types](https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/deployment-types); [Data privacy for models sold by Azure](https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/openai/data-privacy); [Private networking](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/virtual-networks). Capability snapshot: 13 November 2026.

#### Reference 16

Microsoft Learn — Agent runtimes and tools. [Agent Service](https://learn.microsoft.com/en-us/azure/foundry/agents/overview); [Microsoft Copilot harness](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/use-tools-skills-copilot-harness); [Toolboxes](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/toolbox-overview). Capability snapshot: 13 November 2026.

#### Reference 17

Microsoft Learn — Safeguards and evaluators. [Guardrails](https://learn.microsoft.com/en-us/azure/foundry/guardrails/guardrails-overview); [Intervention points](https://learn.microsoft.com/en-us/azure/foundry/guardrails/intervention-points); [Task Adherence](https://learn.microsoft.com/en-us/azure/foundry/guardrails/task-adherence); [Agent evaluators](https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/agent-evaluators); [Rubric evaluators](https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/rubric-evaluators); [Custom evaluators](https://learn.microsoft.com/en-us/azure/foundry/concepts/evaluation-evaluators/custom-evaluators). Capability snapshot: 13 November 2026.

#### Reference 18

Microsoft Learn — Observability and lifecycle. [Tracing](https://learn.microsoft.com/en-us/azure/foundry/observability/concepts/trace-agent-concept); [Trace data protection](https://learn.microsoft.com/en-us/azure/foundry/observability/concepts/trace-data); [External agents](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/register-external-agent); [Control Plane](https://learn.microsoft.com/en-us/azure/foundry/control-plane/overview); [Monitoring](https://learn.microsoft.com/en-us/azure/foundry/observability/how-to/how-to-monitor-agents-dashboard); [Evaluation in GitHub Actions](https://learn.microsoft.com/en-us/azure/foundry/how-to/evaluation-github-action). Capability snapshot: 13 November 2026.

Meridian is an illustrative operator. Financial figures and performance targets are reference assumptions, not measured operating results.

[Image credits](#image-credits)

<a id="image-credits"></a>

## Image credits

Appendix C

#### Satellite images and *sources.*

The optical example shows Rome in Sentinel-2 imagery acquired on 16 March 2023. Credit: European Union, Copernicus Sentinel-2 imagery, processed by @DEFIS_EU. Contains modified Copernicus Sentinel data 2023.

The radar example shows central Italy in Sentinel-1B dual-polarisation imagery acquired on 6 July 2018. It contains modified Copernicus Sentinel data (2018), processed by ESA, and is licensed under CC BY-SA 3.0 IGO.

The two images have different dates and geographic extents. They illustrate different measurement types, not a matched sensor-performance comparison. Original files are retained; reading copies are resized without cropping or recolouring.

[Radar image licence](https://creativecommons.org/licenses/by-sa/3.0/igo/)

Illustrations

#### Observation. Ground contact. *Human review.*

The graphite illustrations follow the Frontier Graphisme direction. They depict observation, instrument differences, ground contact and human review; they are conceptual illustrations rather than photographs of Meridian hardware or facilities.

The optical-style comparison uses one AI-generated fictional terrain image in both panels. A simulated cloud overlay changes visibility in the second panel without changing the ground beneath it. It is an educational example, not a real satellite acquisition or an evaluation result.

Image provenance records the source files, generated assets, reading derivatives and reuse conditions.

[Illustration provenance](../art/provenance.json)

<a id="back-cover"></a>

## Back cover

![Graphite forest landscape closing the mission study.](../art/forest.webp)

*CLOSING PLATE — Forest landscape used to illustrate the wildfire case.*

AR-1842 · Attica, Greece Optical fire-impact map Four-hour deadline

Earth observation

#### Agentic tasking and *downlink.*

A mission is more than an observation opportunity. The measurement, ground contact, processing and delivery must form one feasible service.

Agentic coordination helps assemble and revise that service as conditions change. Its role is to connect the work—not to remove the constraints that make the result trustworthy.

[Return to contents](#contents)

AGENTIC EARTH-OBSERVATION TASKING AND DOWNLINK

## Definition notes

[^term-1]: **Earth observation** — The collection of information about the Earth’s surface, atmosphere and environment. Satellites are one source; aircraft and measurements taken on the ground also contribute.

[^term-2]: **Constellation** — A group of spacecraft operated together. Their orbits, instruments and available resources determine when and where they can observe.

[^term-3]: **Ground station** — A facility with antennas and communications equipment that exchanges data with spacecraft during compatible contact windows. A station is one part of the wider ground segment.

[^term-4]: **Geospatial information** — Information tied to a location on Earth. Its location makes it possible to compare observations with maps, other measurements and the same place at another time.

[^term-5]: **Remote sensing** — Measuring an object or area from a distance using an instrument. Satellite Earth observation uses signals such as reflected sunlight or radar echoes to learn about the surface without visiting it.

[^term-6]: **Area of interest (AOI)** — The geographic area the customer wants to observe. Its size and required coverage affect which acquisitions and products are feasible.

[^term-7]: **Tasking** — The process of turning a customer’s observation need into an authorized acquisition request, subject to feasibility and priority rules.

[^term-8]: **Payload** — The instrument, or set of instruments, that performs the observation. The spacecraft platform provides the support it needs to operate.

[^term-9]: **Acquisition** — The moment a payload collects an observation. The data still needs to reach the ground, pass processing and quality checks, and be delivered.

[^term-10]: **Downlink** — The transfer of data from a spacecraft to a ground station during a compatible contact window.

[^term-11]: **Analysis-ready product** — Data processed and documented for a specified analytical use. The product requirements define its calibration, geometry, quality and metadata.

[^term-12]: **Latency** — The time between two specified events. Always state the start and end: a request-to-acquisition measurement stops earlier than one that includes product acceptance.

[^term-13]: **Optical imaging** — Observation using optical wavelengths. Illumination, cloud and smoke can affect the result, depending on the instrument and the product required.

[^term-14]: **SAR** — Synthetic aperture radar, an active imaging technique that can observe through cloud. Its data requires a different interpretation from optical imagery.

[^term-15]: **Spatial resolution** — A measure of the spatial detail an observation can distinguish. Pixel size is related, but does not by itself guarantee that a feature can be identified reliably.

[^term-16]: **Revisit** — The interval between opportunities to observe the same location. A return pass may still produce unusable data or arrive too late for delivery.
