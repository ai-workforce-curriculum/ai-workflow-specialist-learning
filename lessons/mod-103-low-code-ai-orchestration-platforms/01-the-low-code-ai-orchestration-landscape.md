# The low-code AI orchestration landscape

By the end of `mod-102` you had a TO-BE process diagram, a measured baseline, and a workflow backlog item scored against the three-pattern vocabulary (AI-assist, AI-automate, AI-agent). This chapter is the first decision after that: *which platform does the TO-BE actually run on?* The answer is rarely "the one I know best" — it is the one whose governance posture, connector catalogue, agent primitives, and pricing shape line up with the workflow you scoped and the organisation you work inside.

## Motivation: failure modes this chapter prevents

Picking an orchestration platform badly is one of the most expensive mistakes an `ai-workflow-specialist` can make, because the choice compounds into every subsequent module. Specific failure modes this chapter is designed to prevent:

- **Picking a flat-automation tool for a branching workflow.** If the TO-BE from `mod-102` has four levels of conditional routing and fan-out, a tool whose happy path is linear "trigger plus a few steps" will force you to shatter the workflow into many sub-flows glued together with webhooks, and you will lose observability (`mod-108`) in the seams.
- **Picking a developer-centric platform for a team with zero developers.** A specialist dropping n8n into a finance team of five analysts will technically ship, but the workflow will be unmaintainable the first time the specialist is on leave.
- **Building a bespoke workflow that duplicates a copilot the organisation already pays for.** If the sponsor already has Microsoft 365 Copilot or Salesforce Agentforce licences covering the candidate workflow, a hand-built flow is pure duplicated spend plus a second thing to govern. Chapter 07 covers this build-vs-buy call in depth.
- **Picking a platform whose governance posture does not match the data class.** A workflow touching regulated data on a platform that stores secrets in plain-text node configuration is a `mod-109` incident waiting to happen.
- **Crossing the lane boundary.** If the real need is a new *platform* rather than a new *workflow*, the specialist should hand off to `agent-platform-engineer`, not improvise one. More on that below.

## Platform taxonomy: four classes worth naming

Every tool a specialist is likely to be asked to use falls into one of four broad classes. The boundaries are fuzzy — most vendors are drifting toward each other — but the classes capture distinct trade-offs around governance, cost, agent maturity, and who can edit a flow without breaking it.

### Class 1 — Developer-friendly iPaaS

Representative tools: **n8n**, **Make**, **Pipedream**.

These are visual flow builders with first-class code steps (JavaScript or Python), generous HTTP and webhook support, and lower per-execution pricing than enterprise iPaaS. Self-hostable options exist (n8n especially). They are the natural fit when:

- The workflow needs non-trivial data transformation between steps.
- A developer or developer-adjacent specialist will own it.
- The organisation is price-sensitive at execution volume.
- You want source-controllable flow definitions (n8n JSON export, for example).

They are the wrong fit when the maintenance population is business users with no scripting background, or when the organisation requires enterprise SSO/audit features that only appear on higher-tier SKUs. Chapter 02 walks n8n end-to-end; chapter 04 covers Make; chapter 06 covers Pipedream alongside Workato and Tray.

### Class 2 — Enterprise iPaaS

Representative tools: **Zapier**, **Workato**, **Tray.io**, **MuleSoft** (with its AI layer).

These prioritise connector catalogue depth (hundreds to thousands of pre-built integrations), governance features (environments, approvals, audit logs), and ease of use for non-developer builders. They typically cost more per execution and lock down code-step power behind higher tiers or disable it entirely. They fit when:

- The workflow touches many SaaS systems the vendor already has certified connectors for.
- Business builders (an `ai-augmented-analyst` or an `ai-augmented-consultant` partnering with the specialist) will co-own the flow.
- The organisation wants vendor-managed governance rather than operating its own control plane.

Chapter 03 walks Zapier (AI Actions, Tables, Interfaces); chapter 06 compares Workato and Tray against each other and against the developer-friendly class.

### Class 3 — Microsoft Copilot Studio + Power Automate

Representative tools: **Microsoft Copilot Studio**, **Power Automate** (with **AI Builder**).

This is a class of its own because of the Microsoft-tenant gravity well. If the organisation is on Microsoft 365, Copilot Studio and Power Automate are usually the path of least resistance for workflows that touch Graph (Outlook, Teams, SharePoint, OneDrive), Dataverse, or Dynamics, and they inherit tenant-level governance through Purview DLP policies, environment boundaries, and Entra ID. Copilot Studio has first-class **Topics**, **Actions**, and **Agents** primitives (deeper agent configuration is covered in `mod-107`). Chapter 05 is the dedicated walkthrough.

### Class 4 — Enterprise copilots (in-product AI)

Representative products: **Microsoft 365 Copilot**, **Google Workspace** Gemini-based assistants, **Salesforce Agentforce**, **ServiceNow Now Assist**.

These are not orchestration platforms in the iPaaS sense — they are AI capabilities embedded directly in the systems of record employees already use. They matter to this module because the specialist's **first question** on any new backlog item should be: "is this workflow already covered, partially or wholly, by a copilot the organisation already licenses?" If it is, the build-vs-buy answer frequently tilts toward configuration of the existing copilot rather than a net-new orchestration build. Chapter 07 covers this call.

### Taxonomy at a glance

| Class | Representative tools | Primary strength | Primary risk | Maintenance population |
|---|---|---|---|---|
| Developer-friendly iPaaS | n8n, Make, Pipedream | Flexibility, cost, code steps | Governance ceiling, dev skill required | Developers, technical specialists |
| Enterprise iPaaS | Zapier, Workato, Tray.io, MuleSoft | Connector depth, governance, business-user UX | Cost, code-step limitations | Business builders + specialists |
| Microsoft orchestration | Copilot Studio, Power Automate + AI Builder | Tenant integration, Purview DLP, Graph access | Lock-in to Microsoft stack | Mixed; Power Platform makers |
| Enterprise copilots | M365 Copilot, Workspace Gemini, Agentforce, Now Assist | Zero-build coverage of common tasks | Narrow extensibility, duplicated spend risk if ignored | End users directly |

## Selection criteria the specialist actually uses

Platform selection is a small number of criteria applied in order. Most workflows resolve in the first two or three.

1. **Governance posture vs. data class.** What is the sensitivity of the data the workflow touches, and does the platform's secret handling, audit logging, environment separation, and DLP story meet the organisation's bar for that class? If the workflow touches regulated data and the platform stores API keys in plain-text node parameters, stop here. Depth on this lives in `mod-109`.
2. **Coverage by an existing enterprise copilot.** Before building anything, check whether the workflow is already (or nearly) covered by a copilot the organisation already pays for. If yes, chapter 07's build-vs-buy call applies.
3. **Connector catalogue depth for the systems in scope.** Does the platform have first-party connectors for the systems the TO-BE touches, or will you be building custom HTTP calls for half the steps? Custom HTTP is not a dealbreaker on developer-friendly iPaaS; it is a smell on enterprise iPaaS.
4. **Agent primitive maturity.** If the pattern from `mod-102` is **AI-agent** (the workflow needs a tool-calling loop rather than a scripted flow), the platform needs a credible agent primitive — not just "an LLM node". `mod-107` goes deep on configuring agents; this chapter only cares whether the platform *has* them.
5. **Pricing shape vs. expected volume.** The units differ by platform — n8n meters whole-workflow executions, Zapier meters per-task (each action step), Make meters per-operation (each module call), Workato uses custom enterprise contracts with no public list price, and Power Automate blends per-user seats with premium-connector gating. Model expected volume from the `mod-102` baseline and check that the platform's pricing curve stays sane at 10x volume. Pricing changes frequently and the specialist should always confirm against current vendor documentation.
6. **Where secrets live.** Vault integration, per-connection credentials, OAuth broker, secret-rotation story. Links forward to `mod-109`.
7. **Version-control and promotion story.** Can the flow definition be exported, diffed, and promoted dev -> test -> prod? This becomes critical in `mod-110`.
8. **Team skill fit.** Who will maintain this after the specialist rolls off? If the maintenance population cannot read the flow, no amount of platform capability saves you.
9. **TO-BE shape fit.** Depth of branching, data transformation complexity, long-running steps (human-in-the-loop waits of hours or days), scheduled batches, high-concurrency event streams. Some platforms handle one or two of these well and buckle on the rest.

A useful mental model: criteria 1 and 2 are **disqualifiers** (they can eliminate a platform outright); criteria 3-9 are **weight contributions** on the shortlist that survives.

## The lane boundary: using platforms vs. building them

This module is explicit about a boundary that is easy to blur in practice.

- **`ai-workflow-specialist` (level 25, this role) *uses* existing platforms.** You pick one from the taxonomy above, configure it, and ship workflows on top of it. Your deliverables are flows, agents, prompts, evals, and rollouts — not new runtime engines or new connector SDKs.
- **`agent-platform-engineer` (level 40) *builds* platforms.** They own the control plane, the runtime, the connector framework, the identity model, the observability pipeline the specialist's workflows emit into.
- Peer roles that also sit near this boundary: `agentic-ai-engineer` (level 30) builds agent frameworks and tool-calling systems that specialists might deploy; `applied-ai-engineer` (level 30) builds bespoke AI applications that are not orchestration-platform-shaped at all. `ai-augmented-analyst` and `ai-augmented-consultant` are the business-side partners who often co-own the workflow once it is live.

**Hand-off trigger.** If, while scoping a workflow, the real ask you hear is "we need a platform our whole org can build AI workflows on" or "none of these platforms do X and we need X at the runtime level", that is a request for `agent-platform-engineer`, not a workflow build. Raise the hand-off explicitly. Chapter 07 restates this when discussing build-vs-buy against enterprise copilots. `mod-101` set up the deferral contract and governance-gate routing that makes this hand-off clean.

## Worked example: the vendor-invoice workflow from `mod-102`

Recall the illustrative vendor-invoice intake workflow from `mod-102` chapter 01: an email arrives with a PDF invoice; the TO-BE extracts header fields and line items, matches the vendor against the ERP master, routes exceptions to a shared mailbox, and posts cleanly matched invoices into a drafts queue in the ERP. Pattern classification was **AI-automate** with a human-in-the-loop exception branch.

Walking the selection criteria:

1. **Governance posture vs. data class.** Invoice data is financially sensitive but not regulated in the strictest sense. Any of the four classes can clear this bar if configured correctly; nothing is eliminated.
2. **Existing copilot coverage.** Microsoft 365 Copilot does not natively close the loop into the ERP's drafts queue, and the organisation does not have an ERP-vendor-provided invoice-processing agent licensed. No disqualification; build is on the table.
3. **Connector catalogue depth.** The workflow needs: Outlook/Exchange (inbound mail), an ERP connector (vendor master read, invoice draft write), a document AI service for extraction, and a shared mailbox for exceptions. All four of the enterprise iPaaS tools have Outlook connectors; ERP coverage varies by vendor.
4. **Agent primitive maturity.** The pattern is AI-automate, not AI-agent. A credible document-AI step plus a scripted flow is enough; agent primitives are not the deciding factor.
5. **Pricing shape.** Expected volume is roughly a few hundred invoices per day. Per-execution pricing is fine; per-task pricing could get expensive if each invoice fans out into many internal steps.
6. **Secrets.** Needs vault-backed storage of the ERP service-account credential.
7. **Version control and promotion.** Finance will want a non-production environment to test vendor-master changes.
8. **Team skill fit.** The sponsor is Finance; day-two maintainers are a finance-ops analyst and the specialist. Not developers.
9. **TO-BE shape fit.** Moderate branching (exception vs. clean path), moderate transformation (invoice JSON -> ERP posting schema), no long-running waits, steady-state low-concurrency volume.

The shortlist narrows to **Power Automate + AI Builder** (if the organisation is on Microsoft 365, which fits the Outlook trigger and gives Purview DLP for free) and **Zapier or Workato** (if it is not, or if the ERP has a richer first-party connector there). n8n is technically capable but the maintenance population pushes it off the list. Make is in a similar position. Chapter 05 shows the Power Automate build end-to-end; chapter 03 shows how the same workflow looks in Zapier.

The decision is documented, not improvised. The specialist records which criterion eliminated each candidate so that a future revisit of the workflow has a trail.

## Chapter preview

The rest of this module walks the platform classes in depth so that you can defend a selection like the one above with hands-on understanding rather than brochure-level familiarity.

| Chapter | Topic | Platform class |
|---|---|---|
| [chapter 02](02-n8n-end-to-end.md) | n8n end-to-end: nodes, Code steps, credentials, deployment | Developer-friendly iPaaS |
| [chapter 03](03-zapier-ai-actions-tables-interfaces.md) | Zapier AI Actions, Tables, and Interfaces | Enterprise iPaaS |
| [chapter 04](04-make-openai-scenario-templating.md) | Make scenario templating with OpenAI modules | Developer-friendly iPaaS |
| [chapter 05](05-copilot-studio-and-power-automate-ai-builder.md) | Copilot Studio + Power Automate with AI Builder | Microsoft orchestration |
| [chapter 06](06-workato-tray-pipedream-uipath-selection-compare.md) | Workato / Tray / Pipedream / UiPath: selection depth | Mixed enterprise |
| [chapter 07](07-build-vs-buy-against-enterprise-copilots.md) | Build-vs-buy against enterprise copilots | Enterprise copilots + lane boundary |

Subsequent modules take the platform choice as input: `mod-107` configures agents inside it, `mod-108` instruments it, `mod-109` governs it, `mod-110` deploys and versions it, `mod-111` measures ROI, and `mod-112` handles the human change-management side of rollout.

## Chapter summary

- The decision to make after `mod-102`'s TO-BE is *which platform*, and that decision compounds into every later module.
- Four platform classes are worth naming: developer-friendly iPaaS, enterprise iPaaS, Microsoft Copilot Studio + Power Automate, and enterprise copilots. They optimise for different maintenance populations, governance postures, and cost shapes.
- Selection runs through disqualifier criteria (data-class fit, existing copilot coverage) first, then weighted criteria (connectors, agent primitives, pricing, secrets, version control, team skills, TO-BE shape fit).
- Always check whether an enterprise copilot the organisation already licenses covers the workflow before authorising a build.
- The lane boundary matters: this role *uses* platforms; `agent-platform-engineer` *builds* them. A request for a new platform is a hand-off, not a workflow.
- The worked vendor-invoice example shows how criteria eliminate candidates and leave a defensible shortlist rather than a single "winner".
- The rest of the module (chapters 02-07) gives hands-on depth on the platforms in the taxonomy so your selection is informed.
- Platform pricing, connector catalogues, and agent primitives change frequently — always validate specifics against the current vendor documentation at selection time.
