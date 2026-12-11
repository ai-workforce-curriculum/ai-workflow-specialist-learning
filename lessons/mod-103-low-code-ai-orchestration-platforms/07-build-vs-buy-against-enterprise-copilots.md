# Build-vs-buy against enterprise copilots

Every candidate workflow a specialist picks up starts with an awkward question: is the copilot the organisation already licenses going to solve this for free (or at least for sunk cost), or is a bespoke workflow on one of the platforms from [chapter 01](01-the-low-code-ai-orchestration-landscape.md) through [chapter 06](06-workato-tray-pipedream-uipath-selection-compare.md) genuinely worth the build and the maintenance? This chapter is the matrix for answering that honestly, and it closes the module with the lane boundary to the role that builds platforms rather than ships workflows on them.

## Motivation: the specialist's duty to argue against the build

A workflow specialist who always says "build" is a specialist who ignores the sunk-cost half of the portfolio. If the organisation already pays Microsoft, Google, Salesforce, or ServiceNow for a copilot licence that touches the same surface as the candidate workflow, the first move is not to open n8n; it is to turn on the copilot, measure what it already covers (`mod-108`), and only then scope what is left for a bespoke build.

The counterweight matters too. Enterprise copilots have real limits: they live inside their native product surfaces, their roadmaps slip, and their per-seat cost scales linearly even when only a fraction of users benefit. The job here is to argue both sides and leave a defensible decision trail, which is also what makes this work credible to a sponsor and to a peer `applied-ai-engineer` or `agentic-ai-engineer` reviewing the choice.

This also connects to [`mod-111`](../mod-111-roi-and-productivity-measurement/README.md) (how to compare the two paths on real numbers rather than vibes) and [`mod-112`](../mod-112-change-management-and-enablement/README.md) (turning on a Copilot is itself a rollout with change-management cost, not a free switch).

## Microsoft 365 Copilot

Microsoft 365 Copilot lives inside the native Office surfaces: Teams chat and meetings, Outlook, Word, Excel, PowerPoint, Loop, and OneNote. Its grounding substrate is the Microsoft Graph — the user's email, chats, calendar, OneDrive and SharePoint files, and tenant directory — which is what makes it useful without any workflow configuration. If the candidate workflow is "summarise last week's project emails and surface action items", M365 Copilot already covers a large share of that for users who have the licence.

Extensibility, as of late 2026, flows through two channels the specialist should know by name:

- **Declarative agents** — scoped, instruction-plus-knowledge agents that run inside the Copilot chat surface, authored either in **Agent Builder** (a guided UI inside M365 Copilot for simpler agents) or **Copilot Studio** (when workflow, integration, publishing, or lifecycle controls are needed), with the **Microsoft 365 Agents Toolkit** as the code-first VS Code path.
- **Copilot Studio and Power Automate AI Builder** — covered in depth in [chapter 05](05-copilot-studio-and-power-automate-ai-builder.md) — for conversational agents and automation flows that reach outside the Graph through connectors.

Key reach limits to flag in a build-vs-buy conversation: M365 Copilot does not natively orchestrate across non-Microsoft SaaS systems without a connector or extension, and licence tiers and included SKUs change frequently (Microsoft's July 2026 restructuring introduced new bundles alongside the existing enterprise Copilot SKU and a lower-cost Copilot Business tier, so always check the current price list before quoting numbers).

**When M365 Copilot is likely the right answer:** the candidate workflow is "read my mail / my chats / my files, summarise, draft". **When it is likely the wrong answer:** the workflow needs to fire on an external event (a Stripe webhook, a non-Microsoft SaaS record change), or the system of record for the data lives outside Graph and there is no first-class connector.

## Google Workspace Gemini

Google Workspace Gemini — the current branding that absorbed the earlier Duet AI product — lives inside Gmail, Docs, Sheets, Slides, Meet, and Drive. Its grounding substrate is the user's Workspace corpus: mail, documents, sheets, meeting transcripts, and calendar. For organisations standardised on Workspace, it covers the same "summarise my mail, draft a doc, generate a slide" ground that M365 Copilot covers on the Microsoft side.

Extensibility, as a workflow specialist would think about it:

- **Gems** — custom chat personalities with their own instructions and (depending on tier) knowledge, authored by end users or admins; useful for role-shaped prompts but not for orchestration. (Google began rolling out **Skills** — reusable prompts — in November 2026 as the eventual successor to Gems.) External tools can now be reached from Gemini in Workspace through Model Context Protocol (MCP) connectors to a growing list of third-party apps (Asana, Atlassian Rovo, HubSpot, Intuit Mailchimp, Intuit QuickBooks, Monday, Salesforce, among others), with admin controls at the domain, OU, or group level.
- **AppSheet** — the no-code app and workflow builder inside Workspace, which is the closest Google-native analogue to the orchestration platforms in [chapter 02](02-n8n-end-to-end.md) through [chapter 06](06-workato-tray-pipedream-uipath-selection-compare.md). AppSheet automations now include a Gemini-powered **AI Task** step (GA for Enterprise Plus) that can extract fields from images or PDFs and categorise or route incoming requests against Workspace data.

Reach limits: like M365 Copilot, Workspace Gemini is strongest inside its native surfaces and weaker as a generic cross-SaaS orchestrator. If the candidate workflow is "pull from Salesforce, enrich with Workspace data, push to Jira", the Gemini-plus-AppSheet path is possible but no longer a clear win against a bespoke build on n8n or Workato.

**When Workspace Gemini is likely the right answer:** the workflow is "help me draft, summarise, or analyse something inside Gmail / Docs / Sheets / Meet". **When it is likely the wrong answer:** the workflow needs reliable scheduled execution, a non-Workspace trigger, or an output surface outside Workspace that end users will not open.

## Salesforce Agentforce

Salesforce Agentforce — the current branding that replaced the earlier **Einstein Copilot** positioning — is the agent framework operating inside Salesforce objects. Agents are triggered by record events (new lead, case update), by user requests from the Salesforce UI, or by external invocation, and they act on Salesforce data using topics and actions.

What a workflow specialist needs to know:

- **Agent Builder** — the configuration surface where **subagents** (renamed from "topics" in April 2026 — a subagent is a job area the agent handles) and **actions** (the units of work it can run) are declared.
- **Grounding** — native Salesforce objects plus **Data Cloud** for unified customer data and **MuleSoft** for external system access. If the organisation has invested in Data Cloud, Agentforce's practical reach is much larger than it looks from the Agent Builder UI alone.
- **Governance** — flows through the standard Salesforce permission, sharing, and audit model, which is a meaningful advantage over a bespoke workflow that has to reinvent that control plane.

Reach limits: Agentforce is strongest when the candidate workflow lives inside or next to the customer object graph. If the business outcome surfaces mostly outside Salesforce (e.g., a brief shown in an email client, a Slack message to a non-Salesforce user), the Agentforce path forces users back into Salesforce to get value and the UX gap widens.

**When Agentforce is likely the right answer:** the workflow reads and writes Salesforce objects, the users are Salesforce-licenced, and the output naturally surfaces on a record page or in a Salesforce notification. **When it is likely the wrong answer:** the users are not in Salesforce day-to-day, or the system of record for the workflow's inputs lives in a system Salesforce does not already integrate with.

## ServiceNow Now Assist

Now Assist is the AI assistive and agentic surface inside the Now Platform's ITSM, HR Service Delivery, Customer Service Management, and related workflow products. It summarises tickets, drafts responses, suggests next steps, and — increasingly — runs agentic steps inside Now workflows. Its grounding substrate is the CMDB, the knowledge base, and the live service data in the platform.

Extensibility:

- **Now Assist Skill Kit (NASK)** — the authoring product (its UI is the Skill Builder) for custom skills, which combine input definitions, prompts, grounding, and tools into units that plug into Now Assist experiences via Virtual Agent, UI Actions, or Flow Actions.
- **Flow Designer and Integration Hub** — the native workflow and integration layer, which can call Now Assist steps as part of a broader flow.

Reach limits: Now Assist is strongest on workflows that already live inside Now records (incidents, cases, HR requests). For a workflow that spans systems where Now is not the system of record, the Now Assist path depends heavily on the quality of Integration Hub spokes and may not beat a bespoke build on Workato or MuleSoft (see [chapter 06](06-workato-tray-pipedream-uipath-selection-compare.md)).

**When Now Assist is likely the right answer:** the workflow is "summarise a ticket, draft a response, suggest next steps, or run agentic resolution inside an ITSM / HR / CSM record". **When it is likely the wrong answer:** the workflow's primary users are not ITSM / HR / service agents, or the system of record is upstream of Now and the Now record is a shadow.

## The build-vs-buy matrix

Before the matrix is useful, two pre-checks save weeks:

1. **Inventory existing licences.** Pull the actual, per-user Copilot entitlements from IT finance — not the brochure. A workflow whose target users do not already have the Copilot licence is a workflow whose "buy" column needs a procurement line, not just a toggle.
2. **Try the Copilot on two or three representative inputs.** Even thirty minutes of hands-on with real-looking prompts beats an afternoon of speculation. Capture the outputs and attach them to the decision doc as evidence.

The specialist's job is then to force a comparison, in writing, across the plausible paths. A decision-table template looks like this, one row per candidate workflow and one column per option:

| Axis | M365 Copilot | Workspace Gemini | Agentforce | Now Assist | Bespoke on n8n / Zapier / Make / Workato | Hand off to `agent-platform-engineer` |
|------|--------------|------------------|------------|------------|-------------------------------------------|---------------------------------------|
| Does it already cover the outcome today? | | | | | | |
| Marginal gain of a bespoke build | | | | | | |
| Cost of buy (licence + enablement) | | | | | | |
| Cost of build (platform + maintenance) | | | | | | |
| Governance fit (data residency, DLP, audit) | | | | | | |
| Latency (user-perceived response time) | | | | | | |
| Who owns it after launch | | | | | | |

A few rules for using it honestly:

- **Fill in evidence, not opinion.** "Does it cover it today?" should be answered by actually trying the Copilot against two or three representative inputs and recording the result, not by reading the marketing page.
- **Cost of buy is per-seat multiplied by the real user count.** If only 40 of 2,000 users need the capability, the per-seat Copilot licence may be more expensive than a bespoke workflow serving the 40, even if the Copilot is "already approved" at some tier.
- **Cost of build is build plus one year of maintenance at minimum**, including the observability from [`mod-108`](../mod-108-workflow-observability-and-evaluation/README.md) and the guardrails from [`mod-109`](../mod-109-workflow-guardrails-and-data-governance/README.md).
- **Governance fit is binary before it is quantitative.** If a path fails a hard DLP or residency constraint, it is out, regardless of the other axes.
- **Who owns it after launch** should name an actual team or person. "The AI team" is not an answer.

The output is not a score; it is a defensible recommendation that a sponsor and a peer `ai-augmented-consultant` can both read and challenge.

A worked example of one row, partially filled, for a "weekly account health digest" workflow:

| Axis | M365 Copilot | Agentforce | Bespoke on n8n |
|------|--------------|------------|----------------|
| Already covers it? | No — needs Salesforce data outside Graph | Partially — if users work from Salesforce lists | No — but all pieces are available |
| Marginal gain of bespoke | High — custom digest format, cross-system | Medium — Salesforce-native surface | — |
| Cost of buy | Licence already paid, no extension built | Licence per seller, Data Cloud likely required | — |
| Cost of build | Copilot Studio extension (medium) | Agent Builder config (low–medium) | n8n build (medium) plus maintenance |
| Governance fit | Graph-native, DLP in place | Salesforce-native, sharing model in place | Specialist owns from scratch |
| Latency | Interactive, in Teams | Interactive, in Salesforce | Scheduled push, pre-computed |
| Owner | M365 admin team + specialist | Salesforce admin team + specialist | Specialist's team |

The matrix does not pick for you. It makes the trade-offs legible.

### Signals the matrix is leaning one way

- **Copilot is leaning in** when: the target user cohort is already licensed, the data lives in the copilot's native substrate, the output surface is one the users already visit daily, and there is no hard governance blocker.
- **Bespoke is leaning in** when: the workflow needs a non-copilot trigger (webhook, schedule, external event), the data spans two or more systems the copilot does not natively reach, the output needs to surface in a place the copilot cannot push to, or the per-active-user cost of the copilot licence is higher than a year of specialist time to build and run the workflow.
- **Hand-off is leaning in** when: the request is really about *many* workflows at once, a shared runtime, a routing layer, or a self-service building experience — see the closing section of this chapter.

## Common failure modes

**Building a bespoke workflow that duplicates a Copilot capability already paid for.** The organisation licenses M365 Copilot at the tier that includes meeting summaries, and the specialist ships a bespoke "meeting notes" workflow on n8n anyway. The build is thrown away six months later when someone notices the duplication.

**Waiting a quarter for a Copilot feature on a vendor roadmap that never ships.** The sponsor was told at a conference that Now Assist "will have" a specific capability "soon". The specialist pauses the bespoke path to wait. The capability slips twice, the business outcome does not land, and the specialist owns the slip even though the roadmap was not theirs.

**Underestimating the cost of buy.** The Copilot licence is approved "for everyone" because procurement hit volume pricing, but only a fraction of users actually use it. The per-seat cost is now spread across non-users, and the real cost per active user is much higher than the sticker price. A bespoke build for the active cohort would have been cheaper.

**Overestimating the Copilot's reach beyond its native surface.** The specialist assumes M365 Copilot can "just talk to" a non-Microsoft SaaS system because a demo showed a connector. In production, the connector needs admin consent, the data does not land in Graph, and the Copilot path collapses into a Copilot Studio build (see [chapter 05](05-copilot-studio-and-power-automate-ai-builder.md)) that is no longer clearly cheaper than n8n.

**Picking a Copilot because of the logo.** The organisation is "a Microsoft shop", so M365 Copilot wins by default — even though the candidate workflow lives mostly inside Salesforce records, where Agentforce would have been the cleaner fit. Platform standardisation is a real force, but it is not a substitute for the matrix.

**Treating "turn on the Copilot" as free.** Enabling a Copilot for a user cohort has real change-management cost: training, acceptable-use guidance, prompt libraries, and measurement of whether users are actually getting value ([`mod-112`](../mod-112-change-management-and-enablement/README.md)). A sponsor who assumes the Copilot "just works" the day the licence is assigned is going to be disappointed by the adoption numbers six months later, and that disappointment will be laid at the specialist's feet even when the specialist did not recommend the Copilot path.

**Letting the matrix rot.** The matrix is a snapshot in time. Copilots ship new capabilities quarterly, and a workflow that scored "bespoke wins" in Q1 may score "Copilot wins" in Q3. The specialist should re-score high-value workflows at least once a year and whenever a copilot vendor announces a materially relevant capability — tied to the re-evaluation cadence in [`mod-110`](../mod-110-workflow-deployment-and-lifecycle/README.md).

## Worked example: sales-briefing workflow

The sponsor wants a sales-briefing workflow: for each upcoming customer meeting, generate a one-page brief that pulls the latest emails with that account, the current pipeline position, recent support cases, and any relevant news. The specialist considers two paths.

**Path A — bespoke on n8n.** A scheduled workflow queries the calendar, pulls emails from Gmail or Outlook, hits the Salesforce REST API for pipeline and cases, calls a news API, composes a prompt, calls an LLM, and renders the brief to a shared doc and to a Slack DM. Build cost is a few specialist-weeks. Maintenance is ongoing: connector drift, prompt evaluation ([`mod-108`](../mod-108-workflow-observability-and-evaluation/README.md)), governance review ([`mod-109`](../mod-109-workflow-guardrails-and-data-governance/README.md)), and change-management as the brief format evolves.

**Path B — Agentforce.** Configure an Agentforce agent with topics for "prep for meeting" and actions that query pipeline, cases, and (via a connector) recent emails. The brief surfaces inside Salesforce, optionally pushed out via a Salesforce notification. Build cost is lower — much of the plumbing is configuration. The licence is the question: is Agentforce already paid for the sellers who need the brief?

Scoring across the matrix:

- **Already covers it:** A — no; B — partially, if sellers already use the Salesforce meeting view.
- **Marginal gain of bespoke:** A — full control of the brief surface (Slack, doc, email); B — limited to Salesforce-native surfaces unless extended.
- **Cost of buy:** A — n8n hosting plus LLM tokens; B — Agentforce licence times the seller count, plus Data Cloud if not already in place.
- **Cost of build:** A — meaningful specialist-weeks plus a year of maintenance; B — lower initial build but more Salesforce-admin-shaped maintenance.
- **Governance fit:** A — specialist owns DLP, audit, PII handling from scratch; B — inherits Salesforce's sharing and audit model.
- **Latency:** A — scheduled job, brief is ready before the meeting; B — on-demand from inside Salesforce, acceptable for interactive use.
- **Who owns it:** A — the workflow specialist's team; B — Salesforce admin team plus the specialist on the prompt side.

**The honest "which wins" conclusion:** if most of the data already lives in Salesforce, Agentforce is licenced for the seller cohort, and sellers are willing to prep inside the Salesforce UI, Path B wins on cost of build and governance fit. If the sellers want the brief in Slack or email, Agentforce is not licenced broadly, and a lot of the enriching data lives outside Salesforce, Path A wins on reach and total cost.

**The honest "it depends" conclusion:** this decision is driven by three variables — where the data lives, whether the licence is already paid, and where the brief needs to surface. The specialist's job is not to pick for the sponsor; it is to put those three variables on the table with real numbers and let the sponsor decide.

A third path worth naming even when it is not chosen: a **hybrid**, where Agentforce owns the in-Salesforce experience and a bespoke n8n workflow owns the out-of-Salesforce push (Slack DM, email digest). Hybrids are more expensive to maintain — two systems, two sets of prompts, two sets of observability wiring — so they should only win the matrix when neither pure path covers the required surfaces and the business value justifies the extra maintenance.

## The boundary to `agent-platform-engineer`

This module has been about *using* platforms to ship workflows. The role that *builds* platforms is `agent-platform-engineer` (level 40, AI Engineering family), and part of the specialist's job at level 25 is recognising when a sponsor's ask has crossed that line and handing it off cleanly rather than trying to build a platform on the side.

Signals that the ask is a platform build, not a workflow build:

- **"We need a central place for all the agents."** The sponsor wants a registry, a routing layer, shared observability, and shared guardrails across many workflows. That is a platform.
- **"We want a self-service builder our business users can use."** The sponsor wants to productise agent-building for non-specialists. That is a platform product.
- **"We're building our own AI gateway / routing layer."** The sponsor wants a model-router, rate-limiter, cost-attribution, and policy-enforcement layer in front of multiple LLM providers. That is a platform component.
- **"We're deciding between hosting Bedrock agents ourselves or going with Copilot Studio as-a-tenant."** That is a platform architecture decision, not a workflow decision.

For each signal, the hand-off to `agent-platform-engineer` is a short written note covering four things:

- **Business outcome** — what the sponsor is trying to achieve, in the sponsor's own words.
- **Scale** — expected number of workflows, users, and requests, with the current numbers from existing specialist-built workflows as a baseline.
- **Integration points** — which systems the platform will have to reach (M365, Workspace, Salesforce, Now, internal APIs, LLM providers), and which of those the specialist's existing workflows already use.
- **Governance constraints** — data residency, DLP, audit, and any sector-specific rules already in play from [`mod-109`](../mod-109-workflow-guardrails-and-data-governance/README.md).

Peer roles that may also be in the conversation at this point: `agentic-ai-engineer` (for the agent runtime shape), `applied-ai-engineer` (for model and prompt engineering at platform scale), and `ai-augmented-consultant` (for the sponsor-facing framing). The specialist's contribution is the inventory of real workflows and the operational data behind them — which is exactly what the earlier chapters of this module and the rest of the track ([`mod-101`](../mod-101-ai-workflow-specialist-position-and-foundations/README.md), [`mod-102`](../mod-102-workflow-design-and-process-discovery/README.md), [`mod-107`](../mod-107-agent-configuration-in-workflows/README.md), [`mod-108`](../mod-108-workflow-observability-and-evaluation/README.md), [`mod-110`](../mod-110-workflow-deployment-and-lifecycle/README.md)) equip the specialist to produce.

What the hand-off is *not*: it is not "throw it over the wall". The specialist stays in the conversation as a stakeholder — they will be the person shipping workflows on the platform once it exists, and their input on developer experience, observability shape, and governance ergonomics is first-order. The lane boundary is about who owns the design and operation of the platform itself, not about who gets excluded from the room.

And on the other side of the same boundary: an `ai-augmented-analyst` or `ai-augmented-consultant` asking the specialist to help them automate their own analytical workflow is squarely in-lane — that is the specialist's bread and butter — but a request to build "the analytical AI platform for the whole org" is not. Both directions of the boundary deserve the same honesty.

### Writing up the hand-off

A one-page hand-off memo to `agent-platform-engineer` is usually enough to start the conversation. A workable outline:

- **Context (2–3 sentences):** what the sponsor said, what they actually seem to want, and why this looks like a platform ask rather than a workflow ask.
- **Current state:** the existing specialist-built workflows that will need to live on the platform (name them), the orchestration platforms currently in use (from chapters 02–06), and the enterprise copilots currently in play (from this chapter).
- **Scale targets:** workflows, users, requests per day, and expected growth over 12 months. Pull numbers from [`mod-108`](../mod-108-workflow-observability-and-evaluation/README.md) observability data where possible.
- **Integrations:** the top five systems the platform will have to reach, with the current access pattern noted for each (REST, event bus, direct SaaS connector).
- **Governance:** the non-negotiables from [`mod-109`](../mod-109-workflow-guardrails-and-data-governance/README.md) — data residency, DLP, audit, sector-specific rules.
- **Open questions:** what the specialist does not know and would like the platform engineer to decide.

The memo is short on purpose: its job is to start a conversation between peers, not to pre-commit the platform engineer to an architecture.

## Chapter summary

- Enterprise copilots (M365 Copilot, Workspace Gemini, Agentforce, Now Assist) often already cover a candidate workflow inside their native product surfaces — the first duty of a specialist is to check that before opening a platform.
- Each copilot has a specific grounding substrate (Graph, Workspace data, Salesforce objects + Data Cloud, Now Platform data) and a specific extensibility surface; know both before scoring.
- The build-vs-buy matrix forces a row-by-column comparison across copilots, bespoke platforms, and hand-off to `agent-platform-engineer`, scored on coverage, marginal gain, cost of buy, cost of build, governance fit, latency, and ownership.
- Cost of buy is per-seat multiplied by *actually active* users, not approved users; cost of build is build-plus-first-year-maintenance, not just build.
- Common failure modes are duplication of licenced capability, waiting on vendor roadmaps, mis-costing per-seat licences, and over-estimating a copilot's reach beyond its native surface.
- The worked example makes the honest "it depends" point: three variables (where the data lives, whether the licence is already paid, where the output surfaces) drive the decision.
- Platform builds — central agent registries, self-service builders, AI gateways, cross-copilot architecture choices — belong to `agent-platform-engineer`, and the specialist's job at that point is a clean hand-off with business outcome, scale, integrations, and governance constraints on one page.
- Across this module, the AI Workflow Specialist's lane has been: pick the right platform for the candidate workflow, configure it well, integrate it with the enterprise copilots already in play, and know exactly where the lane ends — the specialist ships workflows on platforms; peers build the platforms, the agent runtimes, and the applied-AI systems beneath them.
