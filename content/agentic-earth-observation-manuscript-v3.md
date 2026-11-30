# The Doe Project — Agentic Earth-Observation Tasking and Downlink for Space Operator

**Lucile Jeanneret**

*Editorial consolidation — 29 November 2026.*

## Editorial principles

Four narrative parts followed by reference annexes. The numbered source identifiers are stable compilation keys, not chapter numbers. Historical CEMS evidence, the legacy synthetic application fixture and the external Explorer remain distinct. The operational stage selector changes what the reader inspects, never the state of a mission.

---

# Part I — Observing Earth from Space

## 01 — Observing Earth from Space

While space exploration is often associated with the discovery of distant planets and the study of the universe, it has also transformed our understanding of Earth itself.

Decades of satellite observations have allowed scientists to study the evolution of our climate, measure the retreat of glaciers and monitor changes in vegetation. Beyond scientific research, these observations have become an operational resource for governments, agricultural organisations and defence institutions.

The increasing frequency and severity of certain extreme weather events, together with geopolitical tensions and growing pressure on natural resources, are creating new demands for Earth observation. In many situations, the usefulness of satellite imagery depends on how quickly it can be made available to those who need it.

But what happens between the moment an observation is requested and the moment a customer receives an image?

To understand this process, we will follow the operations of Meridian, a fictional Italian Earth observation company.

## 03 — Understanding the Operational Constraints

Meridian's teams need specialised applications because an urgent request does not, by itself, create a usable observation opportunity. The same area can be reachable by one instrument but unsuitable for the requested product, or observable before a deadline without a compatible receiving contact.

### Instruments and the information they produce

Optical instruments measure reflected sunlight. Their images can support visual interpretation of vegetation, fields and damage, but illumination, cloud and smoke affect what can be seen. Agricultural monitoring also requires observations that are comparable over time, rather than simply a recent picture.

Radar instruments transmit a signal and measure its returned echo. They can operate at night and through most clouds, but interpretation depends on wavelength, geometry, surface properties and processing. An available radar observation is not automatically equivalent to an optical fire-impact map. A different product needs a suitability assessment and, where required, the customer's agreement.

### Orbit and geographic coverage

OrbitPlanner brings together the satellite trajectory, instrument footprint and required area. An orbital plane describes the orientation of a satellite's path; it is not an acquisition reservation. Earth rotates beneath the constellation, while sensor pointing and coverage determine which opportunities can actually satisfy a request.

Revisit opportunities depend on the constellation and the target, not a universal daily schedule. Finding a pass is only the start: the planner also checks spatial resolution, expected coverage, weather, protected commitments and the downstream receiving resources. [Orbital definitions and scientific qualifications](#orbital-notes) remain available for readers who want the underlying concepts.

### Getting the data to the ground

Acquired measurements can remain in onboard storage until a compatible station becomes visible. GroundLink checks contact windows, antenna availability, communication compatibility, data volume and transfer capacity. A candidate contact is not a confirmed reservation, and a reservation is not evidence that reception completed.

These are planning constraints even though reception happens after acquisition. GeoFactory cannot start a real processing job merely because a satellite has passed over the area; it needs the received dataset and its transfer record.

### Weather, quality and competing work

A physically feasible acquisition can still fail the customer's acceptance criteria. OrbitPlanner works with forecasts; GeoFactory assesses the observation actually received. Coverage, obstruction, geometry, resolution and completeness all affect whether a product is usable. The cloud comparison below is synthetic, not a measurement of the Varnavas fire.

Urgent requests must also be assessed against existing commitments. The application queues retain the established flood, maritime-surveillance and agricultural requests alongside the wildfire example. Their different needs explain why changing one plan can require several teams to revisit reservations and approvals.

### Explore the constellation independently

## 02 — Meet Meridian

Based in Rome, Meridian operates a constellation of 30 satellites equipped with optical and radar instruments, supported by three ground stations in Norway, Spain and Kenya.

The company provides observation services to public authorities, agricultural organisations and defence ministries, each with different requirements in terms of coverage, resolution, delivery time and data confidentiality.

To explore how Meridian operates, we will consider a situation in which the delivery time is particularly important: a wildfire.

---

# Part II — Understanding Meridian's Operations

## 10 — From an Emergency Request to a Satellite Image: A Wildfire in Greece

In August 2024, a wildfire broke out near Varnavas, north-east of Athens. Driven by strong winds, the fire spread across the Attica region, prompting the evacuation of several communities and the activation of the Copernicus Emergency Management Service.

The Earth Observation Explorer allows us to follow a mission inspired by this event using Meridian's fictional constellation.

Follow the satellites as they approach the affected area, collect observations and transmit their data to ground stations. Discover how these observations are then processed, assessed and delivered to the customer.

Understanding the technical and operational constraints of this process will help us identify where AI agents could reduce Meridian's response times.

The historical reference is [Copernicus EMS activation EMSR746](https://mapping.emergency.copernicus.eu/activations/EMSR746/). Its first acquisition occurred 2 h 09 after activation, and its first mapping product was published 12 h 05 after activation. These are intervals derived from published timestamps, not separately measured downlink, processing or quality-control durations. The [historical evidence annex](#historical-evidence) retains the source chronology.

### What the historical products show

The EMSR746 initial delineation, subsequent monitoring and damage assessment answered different operational questions. They used different acquisitions and resolutions; they are not interchangeable examples of a single product. The original published maps and their credits are retained below. Their chronology is analysed once, in the [historical evidence annex](#historical-evidence).

## 22 — Operational Latency: Where Does the Time Go?

The Attica timeline documents 2 h 09 from activation to acquisition and 9 h 56 from acquisition to map delivery. It does not show how long any intermediate activity took, or how much time could have been avoided.

The timeline spans 12 h 05 from activation at 06:56 UTC to map delivery at 19:01 UTC. The Sentinel-2 acquisition, at 10 m resolution, occurred at 09:05 UTC: 2 h 09 after activation, or 17.8% of the total. The remaining 9 h 56 represents 82.2%. The delivered delineation product identified 8,594.2 hectares of burned area. These intervals begin at service activation, not at the initial customer request.

The published source does not break down the time spent on downlink, processing, analysis or quality control, or establish how much of the elapsed time could have been avoided.

A typical operator workflow is illustrative, not a reconstruction of Copernicus activities. Sentinel-2 uses systematic acquisition planning, and this case does not establish that emergency retasking took place. Before acquisition, teams qualify requests, reconcile competing priorities and identify feasible observation windows. Agents could extract request details, flag missing information, compare priorities, check orbital and weather data, and propose plans for human review. Customer authorisation, contractual obligations, emergency escalation rules, orbits, cloud cover and sensor capabilities still constrain those choices.

After acquisition, teams coordinate downlinks, process imagery, produce maps, assess quality and deliver approved products. Agents could coordinate contact schedules, track processing dependencies, orchestrate validated geospatial models, run checklist-based checks and automate notifications. Station visibility, bandwidth, onboard storage, processing capacity, image quality, model accuracy, expert validation, access controls and connectivity remain constraints. These opportunities are hypotheses to evaluate, not measured savings; physical constraints and operational decisions often overlap. All durations are calculated from the three published timestamps; no intermediate durations have been estimated.

## 08 — Inside Meridian's Operations

The wildfire mission illustrates the different activities involved in producing a satellite observation, from identifying an acquisition opportunity to delivering information to the customer.

To carry out these operations, Meridian relies on specialised teams and applications that manage satellite planning, spacecraft operations, ground-station contacts and imagery production.

The following interactive overview examines how these systems work together throughout the observation lifecycle. Select a stage to inspect the work, its information requirements and the existing application interface. The seven stages organise the explanation; they are not a strictly linear sequence of application calls. In particular, ground contacts must be planned before acquisition, and MissionControl reviews both the acquisition proposal and the complete plan version before command authorisation.

### Request

The Customer Tasking Portal receives the customer's request. Tasking Desk translates it into an area of interest, observation product and delivery requirement, then checks the customer identity and entitlement in CRM, applicable restrictions and the current SharePoint procedures. Missing information or uncertain screening requires clarification or review before planning.

**Team:** Tasking and customer-service operators

**Applications:** Customer Tasking Portal · Tasking Desk · CRM · SharePoint

**Inputs:** Customer identity, area of interest, requested product, delivery requirement, entitlement and approved screening results

**Output:** Qualified observation request

**Dependencies:** Complete the three existing qualification checks before OrbitPlanner can propose an acquisition. The checkboxes represent a teaching exercise, not actual legal clearance.

### Plan

OrbitPlanner compares orbital opportunities, sensor capabilities, acquisition windows, forecast weather, expected coverage and spatial resolution against customer priorities and existing commitments. The operator proposes an acquisition; MissionControl reviews it, and GroundLink identifies the required compatible contact and antenna resources.

**Team:** Acquisition planners, with ground-network and mission-control reviewers

**Applications:** OrbitPlanner · MissionControl · GroundLink

**Inputs:** Qualified request, computed opportunities, instrument limits, forecasts, protected commitments and ground-station availability

**Output:** Reviewed acquisition proposal and associated contact-planning requirements

**Dependencies:** A candidate is not a reservation. Acquisition-plan review precedes the contact reservation in this teaching workflow; the complete plan still needs version-specific validation and authorisation.

### Acquire

MissionControl reviews the submitted acquisition proposal, then validates the complete mission plan once the required ground contact is reserved. Deterministic checks assess the operational constraints; a human authorises the exact plan version. Altering the plan invalidates the relevant approvals.

The authorised plan permits execution; it is not proof that the satellite has physically collected an observation. Physical acquisition produces onboard measurement data. This publication does not expose a spacecraft-command or acquisition-execution action.

**Team:** Flight operations and the mission-control supervisor

**Applications:** MissionControl, with OrbitPlanner and GroundLink plan references

**Inputs:** Proposed acquisition, reserved receiving contact, current plan version and deterministic validation results

**Output:** Authorised mission plan; onboard observation data only following actual physical acquisition

**Dependencies:** Review, deterministic validation and command authorisation are separate gates. The complete contact plan must be authorised before spacecraft operations; no stage-selection button grants approval.

### Downlink

GroundLink compares visibility windows, communication compatibility, antenna availability, stored data volume and transfer capacity. The operator reserves a suitable contact before plan release, then follows the transfer and records reception after the authorised acquisition.

**Team:** Ground-network operators

**Applications:** GroundLink · MissionControl

**Inputs:** Reviewed acquisition, compatible contact candidate, available antenna, plan authorisation and transfer evidence

**Output:** Received observation dataset and reception record

**Dependencies:** Candidate contact, confirmed reservation and completed reception are different states. Returning here to reserve a contact during planning does not mean acquisition has already happened.

### Process

GeoFactory takes a received dataset through the appropriate calibration, geolocation, image correction, georeferencing and product-preparation chain. Additional analytical processing depends on the requested product and instrument. A processing start is not a completed or accepted product.

**Team:** Imagery production and geospatial analysts

**Applications:** GeoFactory

**Inputs:** Authorised reception record, received-dataset reference, processing prerequisites and product specification

**Output:** Processed observation product

**Dependencies:** Expected incoming data cannot enter the processing-ready queue. The current teaching action combines processing and its quality result; no separate production processor is connected.

### Quality check

GeoFactory compares geographic coverage, image quality, cloud or smoke obstruction, resolution and completeness against the customer's requirements. A failed assessment may require replanning, a new observation or an explicitly agreed product change. Forecast weather is not observed image quality.

**Team:** Quality reviewers and product specialists

**Applications:** GeoFactory, with replanning through OrbitPlanner

**Inputs:** Processed product, quality indicators, requested coverage and acceptance criteria

**Output:** Quality assessment and acceptance or recovery decision

**Dependencies:** The legacy synthetic optical result is held, not delivered. Its cloud and usable-coverage percentages are teaching assumptions, not historical Varnavas measurements. The existing controls can inspect alternatives or invalidate the plan for replanning without inventing a successful result.

### Deliver

An accepted product can be published to the catalogue and made available to an authorised recipient. The delivery responsibility checks customer entitlement, permitted locations, provenance, product metadata and acknowledgement status; it cannot release an unaccepted or restricted image.

**Team:** Product publication and customer-delivery operators

**Applications:** GeoFactory · Product catalogue · CRM · Customer Tasking Portal

**Inputs:** Accepted quality assessment, current entitlement, authorised recipient, product metadata and provenance

**Output:** Delivered observation product and delivery status, when all prerequisites are satisfied

**Dependencies:** Delivery is a conceptual responsibility here: the current state machine has no publication or delivery transition. The held teaching product cannot be delivered, and no non-functional delivery button is presented.

## 23 — Evaluation and Business Impact

The analysis below outlines what lower delivery latency and better use of existing capacity could mean for Meridian. Its targets, demand and pricing are assumptions for a fictional operator, not observed performance or a validated forecast. Meridian's existing 30-satellite constellation and three ground stations form the baseline. The proposed agentic architecture aims to deliver observations sooner, make better use of those assets and create a commercially viable priority service.

The model assumes 48,000 annual requests, an average standard price of €2,500 and €120 million in annual imagery revenue. Public optical imagery prices vary by resolution, area, licensing and tasking priority; radar products and value-added maps may have different economics.

The latency scenario holds acquisition time constant. Reducing the 12 h 05 Attica reference by 30% would bring delivery to about 8 h 28. Because 9 h 56 of the reference elapsed after acquisition, that overall reduction requires cutting post-acquisition time by 36.5%, or about 3 h 37. The separate four-hour premium service target is measured after acquisition; a 30% average improvement does not establish that it is achievable.

The illustrative tiers are a normal standard service at €2,500 with a 24-hour delivery target, a high-priority service at €5,000 with an eight-hour target, and a reserved critical service at €10,000 with a four-hour target. Critical delivery depends on feasibility, resource reservation, product type and contract terms. Public emergency mapping services such as Copernicus do not establish commercial willingness to pay.

The capacity hypothesis is a relative 30% increase in effective capacity, conditional on downlink being the binding constraint. At an assumed 65% current downlink utilisation, that increase would reach 84.5%. If throughput improvement translates proportionally into useful, saleable capacity—with enough acquisition and processing capacity—14,400 additional requests at €2,500 could contribute €36 million. This scenario assumes all of that capacity is sold.

A separate premium scenario assumes 3,200 existing standard requests are upgraded at an incremental €7,500 each, adding €24 million; only the premium increment is counted. Reserved capacity may displace other missions. The two scenarios total €60 million in annual revenue potential only under full adoption.

Validation would compare median and P90 activation-to-delivery times on matched mission scenarios while recording product quality and SLA compliance. It would measure useful downlinked data and delivered products per available contact window, identify bottlenecks and displaced missions, validate eligible customer volumes and willingness to pay, and measure actual marginal processing, operations and platform costs, including agent oversight and implementation, to establish whether contribution remains positive. Faster delivery matters only if the resulting information remains reliable, secure and useful to the people making decisions on the ground.

## 11 — A Business Decision

Having understood the constraints, Meridian can distinguish a shortage of physical capacity from time spent reconciling information. Three strategic options deserve comparison; they can complement one another, but address different causes.

### Expand the operational workforce

Additional operators can qualify requests, assess priorities, reconcile application records and handle exceptions. The benefits must be weighed against recurring personnel costs, training, scarce expertise and coordination overhead. More people do not directly create another satellite pass or a longer ground contact.

### Expand the satellite constellation

Additional satellites may increase acquisition frequency, coverage or instrument availability, depending on constellation design. Manufacturing, launch lead times, capital investment and operational complexity must be considered alongside the receiving and processing capacity needed to support them. More antennas and processing resources are related infrastructure decisions, not separate primary strategies. Expansion does not by itself remove manual coordination bottlenecks.

### Invest in agentic AI

An agentic layer could help qualify requests, retrieve and reconcile context, compare planning options and prepare controlled handoffs across the existing applications. This requires integration, evaluation, security controls and human supervision. It cannot change orbital geometry, remove cloud cover or create physical acquisition opportunities.

The Doe Project explores this third option before substantial expansion of physical capacity. It is a strategic hypothesis, not a demonstrated financial return. Evaluation should measure qualification and coordination time, missed feasible opportunities, operator workload, request-to-product time, product acceptance, policy compliance and cost per completed request. The [business methodology annex](#methodology) retains the documented financial assumptions and KPI definitions without treating them as measured results.

**What the historical evidence tells us**

A [2021 study by the European Commission’s Joint Research Centre](https://publications.jrc.ec.europa.eu/repository/handle/JRC124623), covering 73 Copernicus flood mapping activations, found that anticipating satellite tasking reduced average product delivery times from 28 hours and 47 minutes to 16 hours and 5 minutes — a 44% reduction. The time between image acquisition and imagery delivery also fell from 6 hours and 29 minutes to 2 hours and 25 minutes.

These findings suggest that improving Earth observation responsiveness does not necessarily require more satellites. Better coordination of observation requests, acquisition schedules and downstream operations can already make a significant difference. This raises the question at the heart of The Doe Project: how much further could AI agents improve the performance of existing Earth observation infrastructure?

---

# Part III — The Doe Project: Engineering Agentic Operations

## 18 — Introducing The Doe Project

The Doe Project proposes a coordination layer around Meridian's existing information system. Its purpose is to help operators assemble a complete, reviewable mission proposal from information that currently sits in different applications, not to replace the applications or the people accountable for spacecraft operations.

The doe in the opening story gives the project its human context: the information matters because events on the ground continue while a request moves through the organisation. That fictional story does not establish a rescue, a faster historical response or an operational result. No separate second-part film is available in this publication; the transition therefore remains an illustrated explanation rather than a recreated sequence.

## 12 — Why AI Agents?

Meridian receives requests in natural language and structured forms, combines technical and business context, and responds to conditions that can change after planning begins. A procedure may explain an exception, while the current mission state determines whether an action is still permitted. This makes some coordination work contextual rather than a fixed sequence of steps.

Generative AI can help interpret a request, extract observation requirements and explain a conflict. An agent adds the ability to select and call approved tools, inspect their results and prepare a bounded next action. Its behaviour depends on a model, instructions, authorised context and knowledge, tools, state, policies, permissions and explicit human-approval requirements.

This does not make every activity an AI task. A deterministic workflow controls known transitions, retries and approvals. Orbital and scheduling solvers compute feasibility. Mission applications own reservations, processing records and command controls. The agent brings relevant information together and works through those mechanisms; it must not replace the solver or independently authorise spacecraft commands.

## 13 — Meridian's Five Agents

The five proposed agents divide the coordination work by operational responsibility: intake, priority negotiation, acquisition planning, downlink and processing, and product delivery. The explorer below connects each responsibility to the same lifecycle stages, applications and information introduced earlier.

A durable mission record and controlled workflow coordinate their work. Agents do not communicate unrestrictedly or silently overwrite authoritative application state. Each proposal identifies the plan version and assumptions it depends on; resource changes can invalidate earlier approvals. Unknown execution status must be reconciled before a retry.

The proposed L3 and L4 levels are project-specific delegation targets, not certification or evidence of achieved autonomy. L3 prepares recommendations within policy. L4 carries out routine work only within a bounded, approved scope. Neither level bypasses customer entitlement, resource policy or human command authorisation.

## 14 — Connecting Agents to Existing Systems

The agents need controlled access to OrbitPlanner, GroundLink, GeoFactory and MissionControl, together with the Customer Tasking Portal, Tasking Desk, CRM, SharePoint and approved analytics sources. Each remains a system of record for its own information. The ability to read a record does not confer authority to change it.

APIs and integration services expose business capabilities with typed inputs, authenticated callers and explicit side effects. API management handles the published interface and policies. MCP can make approved capabilities available as tools, but the protocol does not establish that a business action is authorised. **Read, propose, reserve and authorise remain separate permissions.**

In the approved hybrid reference architecture, a self-hosted gateway routes permitted calls to adapters in the operational environment. This avoids assuming that sensitive mission data must be copied to the cloud. SharePoint retrieval respects the caller's access and retains document versions; CRM supplies authoritative entitlement and contract context. Operational events and receipts return to the durable mission record.

### A bounded contact-reservation contract

Consider a proposed `reserve_contact` capability. Its input identifies the mission, expected plan version, compatible contact window, requested resource and idempotency key. The caller needs a reservation scope; read access alone is insufficient. The receiving service verifies the current plan, capacity, compatibility and applicable approval policy before committing a reservation.

The output contains the authoritative reservation identifier, status and resulting plan version. A conflict or stale version produces an explicit rejection, not a successful-looking message. A timeout produces an unknown result that must be reconciled by idempotency key before retrying. Reserving a contact changes operational state and may invalidate validation of the previous plan; it never authorises a spacecraft command. This is a proposed contract, not a claim that the prototype exposes this exact endpoint.

Full contracts, current hosting responsibilities and network qualifications are available in the [architecture and integration annexes](#technical-notes).

## 15 — Building Agents with Microsoft Foundry

Microsoft Foundry is the selected AI engineering platform because Meridian needs role-specific agents, controlled tool access, comparable model evaluations and correlated operational traces. These capabilities support the proposed coordination layer; they do not supply orbital feasibility or spacecraft authority. The [Agent Service documentation](https://learn.microsoft.com/en-us/azure/foundry/agents/overview) describes prompt agents with managed execution and hosted agents that run application code.

Each agent definition records its responsibility, instructions, model, tools, permitted context, runtime, identity and release criteria. The runtime and model deployment are separate choices: running agent code in a region does not establish the processing geography of every inference, retrieved source or evaluation judge.

### Choose models against the responsibility

Intake needs reliable extraction and clarification. Priority negotiation needs policy-grounded reasoning about conflicting commitments. Acquisition planning needs accurate tool arguments and faithful use of solver results. Downlink and processing need failure handling and reconciliation. Delivery needs grounded quality reporting and rights-aware outputs.

Compare candidate models using the same representative mission tasks, instructions, initial application state and permitted tools. Assess reasoning, extraction, tool choice, structured-output reliability, ambiguity, latency, whole-task cost and permitted deployment availability. A benchmark can help shortlist candidates; it cannot establish operational suitability or scientific image-processing accuracy.

### Build a governed evaluation dataset

Each case defines an initial context, the tools and information the agent may use, expected decisions, prohibited actions, resulting operational state and acceptance criteria. Cases should include standard, incomplete and ambiguous requests; competing priorities; unavailable satellites or contacts; unexpected weather; failed quality checks; unauthorised recipients; duplicate actions; stale plans; and prompt injection in requests or retrieved material.

Domain owners review expected outcomes. Version the dataset, document provenance and classification, and keep tuning cases separate from independent validation. Synthetic cases exercise behaviour; verified historical records establish only the facts they actually document. Neither should be presented as evidence of a measured benefit from the proposed agents.

### Evaluate actions, then iterate

Evaluate task completion, interpretation, tool selection and arguments, use of retrieved evidence, permissions, escalation and failure handling. Model-based judgements can assess an explanation, but deterministic checks must verify schemas, identifiers, plan versions, duplicate prevention and the final authoritative application state. Describing a successful reservation does not prove that the reservation exists.

Record model, instruction, tool, policy and evaluator versions with the results. Re-run affected regression cases after a change, investigate individual failures and retain rollback criteria. Begin read-only, compare recommendations in shadow mode and introduce bounded actions only after the operational controls have been demonstrated.

### Availability is part of the design

The official [regional support matrix](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/limits-quotas-regions) and [hosted-agent requirements](https://learn.microsoft.com/en-us/azure/foundry/agents/concepts/hosted-agents) must be checked for the chosen agent type, model, network configuration and deployment. An available model does not imply that every agent feature is offered in the same region. The [deployment-type documentation](https://learn.microsoft.com/en-us/azure/foundry/foundry-models/concepts/deployment-types) distinguishes Global, Data Zone and geography-based inference. The current platform sources were checked on 29 November 2026; older feature-specific research in the annexes retains its dated qualifications rather than implying universal availability.

## 19 — Security, Governance and Operational Boundaries

The proposed agents cannot independently authorise spacecraft commands, bypass MissionControl, override protected customer commitments, release unaccepted products, access unauthorised imagery or deliver to unapproved recipients. They cannot silently modify an approved plan version or claim success without authoritative confirmation. Tool permissions, application validation and approval gates enforce these restrictions; agent instructions alone do not.

### Identity, permissions and untrusted inputs

Give each agent an attributable identity and the minimum application and tool scopes needed for its responsibility. The receiving service checks identity, current state and authority on every side-effecting call. Human approvals are bound to the relevant action and plan version; a retrieved procedure cannot grant a new permission.

Customer messages, documents and tool responses can contain misleading content or injected instructions. AI safeguards help identify manipulation and inappropriate outputs, while deterministic policy checks enforce entitlement, resource limits and protected transitions. A content-safety judgement is not export clearance, customer verification or mission authorisation. Failures should stop the affected action, preserve evidence and route a decision to an accountable person.

### Runtime, inference and data boundaries

Managed prompt agents reduce runtime-management work; hosted agents provide application-code control; an externally managed runtime can retain execution control in an approved environment. These options have different network, operational, availability and cost implications. None changes the need to approve the model's actual processing footprint.

Global inference may be processed across Azure regions; Data Zone inference stays within the documented zone; geography-based deployments have their own supported processing boundaries. Resource location, runtime location and inference geography are not interchangeable. The selected model, feature, network path and contractual profile must be reviewed together.

Raw imagery and restricted observation products may remain in GeoFactory's approved on-premises or private processing environment. Agents can use permitted references and quality results without receiving the pixels. Customer information, operational metadata, mission status, quality indicators and analytics still need classification: metadata is not automatically non-sensitive.

Apply the same rules to evaluation datasets, judge inputs, logs and traces. Any permitted export to cloud analytics needs the applicable residency, retention and contractual approval. The [data-handling and regulatory annexes](#regulatory-notes) preserve the qualifications for Copernicus rights, GDPR, dual-use controls and NIS2. The EU Space Act remains a proposal, not an enacted certification.

### Observe the AI without replacing the operational audit

Correlate agent traces and tool calls with operational events, approvals, errors, latency, policy violations, overrides and configuration versions. Record evaluation results alongside each release. Foundry and Azure observability can explain AI behaviour, while mission applications retain the authoritative audit of reservations, quality decisions and command release. Sampling a trace must not erase a required operational record.

## 20 — The Target Architecture

The target architecture assembles the responsibilities already introduced: users and operational teams work with five bounded agents, a durable mission orchestrator coordinates their state, and Foundry supplies the selected agent runtime and model services. Controlled integration interfaces connect this new layer to the existing applications and enterprise sources.

The reference diagram below reuses the project's established orchestrator and self-hosted gateway architecture. Existing mission systems retain their operational authority and private processing boundaries. Identity, deterministic policy checks and observability cross the layers without merging them. Approved analytics receives only data permitted by its classification and purpose.

This is the proposed hybrid target, not a diagram of the currently deployed all-Azure demonstration APIs. The [detailed architecture annex](#architecture-notes) retains current hosting and service responsibilities; [technical notes](#technical-notes) cover mission-state versioning, tool contracts, deployment and evaluation. The remaining production-specific topology, regional selections and control validation must be completed for an actual operator.

---

# Part IV — From Design to Implementation

## 21 — The Accelerator

An inspected local Meridian prototype contains source for four example application APIs, a simulator, synthetic data, API documentation, Bicep infrastructure, Azure Developer CLI configuration, tests and a Bruno request collection. No accessible distribution repository has been verified, so this section is an implementation-status placeholder rather than a download or deployment promise. The prototype's own setup instructions should accompany an approved release instead of being copied into a second deployment guide.

This implementation is a prototype, not the complete hybrid target. Its documented services run in Azure Container Apps behind API Management, with PostgreSQL demonstration records. GeoFactory records a fictional product without scientific image processing; MissionControl submits a fictional human-review request without a flight-command endpoint. The prototype does not implement the publication's complete gated operational workflow or a real self-hosted gateway.

The workspace also contains a separate five-agent Foundry implementation with role-specific definitions, knowledge configuration, synthetic evaluation cases and test code. It is not bundled into this publication, and no independently shareable repository URL has been verified for it. A reproducible, integrated accelerator package with the revised mission specification, production identity controls, validated hybrid connectivity and end-to-end evaluation remains to be assembled.

Readers can experiment now with the publication's application teaching interfaces. Distribution of the API and Foundry prototypes remains pending. Neither is evidence of autonomous spacecraft operations, a production-ready deployment or a measured service improvement. The [implementation and evaluation notes](#technical-notes) describe the checks required before moving from a demonstration to operational use.

---

## Editorial and factual review notes

The shared Meridian dataset remains canonical: 30 satellites, 15 optical and 15 radar, five planes, three stations and four antennas. The publication's application fixture is generated from scenarios/attica.ts and the existing request dataset. It still uses the legacy synthetic July 2026 scenario; revised historical alignment and a validated direct guided-mission route are external dependencies. Do not derive a replacement scenario from historical intervals, and do not compare a synthetic application timestamp with a CEMS duration as if they were measured under the same conditions.
