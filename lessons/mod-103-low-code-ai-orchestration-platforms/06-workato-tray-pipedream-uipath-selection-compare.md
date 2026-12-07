# Workato, Tray.io, Pipedream, UiPath Agent Builder: selection depth

The AI Workflow Specialist does not need to be able to build on every platform. For the four platforms in this chapter, the bar is deliberately lower than for `n8n` ([chapter 02](02-n8n-end-to-end.md)), Zapier ([chapter 03](03-zapier-ai-actions-tables-interfaces.md)), or Make ([chapter 04](04-make-openai-scenario-templating.md)). The goal here is **selection depth**: recognise which platform earns a build, articulate *why* it earns the build, and then defer the build itself to whichever internal team or vendor is already fluent on that platform. A specialist who tries to be hands-on on all seven or eight iPaaS and RPA tools in a typical enterprise ends up fluent in none of them — and that is a worse outcome than confident deferral.

## Motivation: why selection depth, not build depth, is the right investment

The role sits at level 25 in the AI Workforce family. Level 30 roles (`agentic-ai-engineer`, `applied-ai-engineer`) go deeper on code and model behaviour; level 40 roles (`agent-platform-engineer`) build the platforms themselves. The workflow specialist's leverage comes from *picking correctly* and *shipping on the pick*, not from maintaining four parallel build skills.

Three forces push toward selection depth rather than build depth for this chapter's four platforms:

1. **Procurement cycles are long.** Workato, Tray.io, and UiPath are enterprise purchases with multi-month procurement, security review, and contract negotiation. Most specialists will encounter one of these platforms because the organisation already owns it, not because they chose it from scratch. The deciding skill is "can I recognise when the workflow in front of me belongs on the platform the org already pays for?"
2. **Fluency is team-shaped, not person-shaped.** Workato recipes, Tray workflows, and UiPath automations tend to live with dedicated integration or automation teams. The right collaboration pattern is *co-build*: the specialist owns the workflow design (from `mod-102`) and the AI-reasoning parts, and the integration team owns the connector plumbing.
3. **The AI layer on these platforms is moving fast.** Workato ships an **Agent Studio** (bundled into Workato ONE and surfacing "AI Genies" as the runtime agent primitive); Tray.ai has repositioned around **Merlin** (the Merlin Agent Builder plus an Agent Gateway for MCP); UiPath offers **Agent Builder** inside its agentic automation line. All three brands have changed at least once since launch — treat the specific names as a current-as-of-reading snapshot, not a durable fact. Chasing build-level fluency on a moving target is a poor use of a specialist's time; chasing selection-level fluency is durable.

If a workflow ends up on one of these platforms, the specialist's contribution is the intake, the AS-IS/TO-BE from `mod-102`, the prompt and reasoning design, and the evaluation harness from `mod-108`. The platform-specific keystrokes are someone else's job.

A specialist who confuses selection depth with build depth tends to fail in one of two ways:

- **Over-investment.** They spend weeks learning Workato recipe syntax or UiPath Studio activities, and by the time they are "productive" the organisation has moved on or the platform has re-branded its agent layer. The time would have been better spent on `mod-108` observability or `mod-109` governance, which are durable across platforms.
- **Wrong-tool-anyway.** They learn the one platform they have access to and start forcing every workflow onto it, regardless of fit. A hammer-shaped specialist sees every workflow as a nail. Selection depth is explicitly the counter-practice: the first question is "which platform?" not "how do I build this on *my* platform?"

The rest of this chapter is organised to make selection explicit: a short profile per platform, a comparison matrix, a decision-memo discipline, and one worked example end-to-end.

## Workato

**Shape.** Workato is an enterprise iPaaS. The integration unit is a *recipe* — a trigger-plus-steps definition with versioning, environments (dev / test / prod), workspaces, and audit logging built in. On top of the integration layer, Workato has added an AI agent layer, variously branded as **Workato Copilot** (the build-assistance AI) and **Agent Studio** / **Workato Agents** (the runtime agents that act on behalf of users). <!-- needs-research: as of late 2026, verify which of Copilot, Agent Studio, and "Workato Agents" are current branded surfaces vs. deprecated or merged -->

Workato's governance surface is one of its strongest selling points: SOC 2 / ISO / HIPAA-aligned controls, SSO + SCIM user provisioning, per-environment access control, and detailed job-level audit. For regulated enterprises, this is the "stop arguing with security" platform.

**When to pick it.** Regulated enterprises with an existing integration team; organisations with deep SAP / Oracle / Workday / NetSuite connector needs where Workato's enterprise connector catalogue is already in production; workflows where SSO, audit, and environment promotion are non-negotiable; sponsors who have budgeted for enterprise iPaaS pricing.

**When NOT to pick it.** Small teams without an integration function. Cost-sensitive workflows — Workato pricing <!-- needs-research: Workato's current pricing shape (per-recipe, per-connection, platform fee + usage) is not publicly posted, so avoid any specific-number claims --> is typically out of reach for workflows with low business value. Workflows where the AI reasoning is the main product and the integration is minor (Workato shines when integration is the hard part). Workflows that want a rich code step as the primary unit of work — Workato has code steps but it is not code-first.

**Specialist's job on Workato.** Design intake, AS-IS/TO-BE, the AI reasoning prompt, the evaluation harness, the rollout plan. Hand the recipe build to the integration team.

**Cross-references.** When collaborating with the integration team, bring the mod-102 AS-IS/TO-BE diagram, the step-by-step process map, and any decision rules extracted from SMEs. Expect the integration team to push back on steps that need a long-running human approval step — Workato supports callbacks and wait steps, but the specialist should confirm the specific pattern with the team rather than assume it.

## Tray.io (often now "Tray AI")

**Shape.** Tray.io is a developer-friendly enterprise iPaaS. It positions itself between the pure business-user tools (Zapier, Make) and the deep-enterprise iPaaS (Workato, Boomi), with a strong API/embed story aimed at SaaS vendors who want to put integration *inside their own product*. Builders use a visual workflow canvas with first-class JavaScript steps. Tray's AI agent layer has been branded as **Merlin AI** / "Tray AI". <!-- needs-research: confirm current Tray product naming — Merlin AI vs. Tray AI vs. "Universal Automation Cloud" branding, which has shifted multiple times -->

Tray's developer ergonomics are stronger than Workato's at the cost of a smaller "deep enterprise connector" catalogue. The embed story — letting a SaaS product offer Tray-powered integrations to *its* customers — is distinctive and rarely a decision factor for internal specialists but is a decision factor when the "customer" is the product org.

**When to pick it.** SaaS vendors embedding integration into their product (the "we need to offer 200 integrations to our customers" problem). Product-led orgs that want developer-ergonomic iPaaS without the self-hosting responsibility of `n8n`. Teams that already have JavaScript fluency and want integration code co-located with workflow steps.

**When NOT to pick it.** Pure business-user teams who need drag-drop first and code second. Pure RPA-shaped workflows (screen automation) — Tray is an API-integration tool, not an RPA tool. Teams that need the deepest enterprise ERP connectors — Workato's catalogue is typically deeper there. <!-- needs-research: compare connector-catalogue depth between Tray and Workato for SAP / Oracle EBS / Workday modules in late 2026 -->

**Specialist's job on Tray.** Same split as Workato: own the design and the AI reasoning, hand the build to whoever is Tray-fluent in the org.

**Cross-references.** If the specialist is partnered with an `applied-ai-engineer`, Tray's JavaScript steps are a natural meeting point — the engineer can own non-trivial transform logic as inline code, while the specialist owns the LLM step prompts and the surrounding evaluation. This split works well; attempting to own both sides as a single specialist typically does not.

## Pipedream

**Shape.** Pipedream is a **code-first workflow platform**. Steps are written in JavaScript, Python, Go, or Bash. There is a large catalogue of pre-built components (HTTP triggers, Slack actions, OpenAI steps, etc.), but the platform's centre of gravity is "write a function, wire it to a trigger, run it on our infrastructure". There is a generous free tier and cheap paid tiers. <!-- needs-research: confirm current Pipedream pricing tiers and whether a dedicated visual agent-builder surface has been added, or whether agent behaviour is still constructed out of LLM-component steps written in code -->

Pipedream's agent capabilities today are built *through* code — an LLM call is a step, memory is a key-value store step, tools are HTTP-call steps. There is no equivalent of Workato's Agent Studio or UiPath's Agent Builder as a dedicated visual surface. For a developer who wants an agent, this is fine; for a business user, it is a wall.

**When to pick it.** Developer-led teams. Workflows where the AI reasoning is a small part of a larger code-driven pipeline (scraping, enrichment, transformation, with an LLM step somewhere in the middle). Cost-sensitive teams and prototypes. Workflows that need language-level flexibility (e.g., a Python-only library in the middle of the flow).

**When NOT to pick it.** Business-user teams. Workflows that need out-of-the-box governance — environments, promotion, audit logs, SSO + SCIM — because those are either absent or thinner than the enterprise iPaaS alternatives. <!-- needs-research: check Pipedream's current enterprise-tier governance features (SSO, audit, environments) --> Enterprises with rigorous DLP, data-residency, or audit demands typically push back on Pipedream.

**Specialist's job on Pipedream.** On this platform the specialist role blurs with the `applied-ai-engineer` role. If the specialist is also comfortable writing JavaScript or Python, Pipedream is one of the few selection-depth platforms where they *can* build directly rather than defer. If they are not comfortable with code, they defer to an engineer.

**Cross-references.** Pipedream is where the boundary between workflow specialist and engineer is thinnest. A healthy pattern is for a specialist to prototype on Pipedream and then, if the workflow graduates to production with governance requirements, migrate it to the org's enterprise iPaaS. Treat Pipedream prototypes as "spec-with-a-runtime" artefacts for the eventual build, not as the final home.

## UiPath Agent Builder

**Shape.** UiPath is the incumbent in **RPA** (robotic process automation) — the discipline of driving legacy software *through its user interface* when no API is available. UiPath has extended its platform with **Agent Builder** (or related "agentic automation" surfaces) that embeds AI-reasoning steps inside RPA flows. <!-- needs-research: confirm whether UiPath's agent surface is still branded "Agent Builder" in late 2026 or has been rolled into "Autopilot" / "Agentic Automation" / other naming --> This lets a workflow combine "click through the mainframe terminal" with "ask an LLM to classify this exception".

UiPath is the only platform in this list that can drive a Windows desktop app, a mainframe terminal emulator, or a web UI with no API. That is its superpower and the only reason to pick it over a pure iPaaS.

**When to pick it.** The workflow *must* drive a legacy system with no API — a mainframe, a desktop ERP, a vendor web portal with no integration surface. This is the discriminator: when "the system cannot be integrated, only automated through its UI" is true, UiPath + Agent Builder beats every iPaaS in this module. Also pick it when the org already runs a UiPath Center of Excellence and has RPA bots in production — the marginal cost of adding an AI-reasoning step is low.

**When NOT to pick it.** Every target system has an API — then paying RPA tooling cost for API-shaped work is wasteful. The team has no RPA experience and would be learning UiPath *and* Agent Builder from scratch for a small benefit. The workflow is clearly API-shaped; forcing it through UI automation adds brittleness (screen scrapes break on UI changes) without upside.

**Specialist's job on UiPath.** Design the intake and the AI reasoning. Scope the UI-automation path with the RPA Centre of Excellence or UiPath partner. The specialist almost never builds the RPA bot themselves; they contribute the AI layer design and the evaluation harness.

**Cross-references.** UiPath workflows are the strongest case for pairing with an `agent-platform-engineer` rather than only an integration team — the agent runtime, the credential vault, and the UI-automation infrastructure live together in UiPath's platform, and the engineer is the one who understands how to operate it under load. The specialist's input is intake, process map, prompt, evaluation, and change-management plan.

## Comparison matrix

The axes below are the ones a specialist actually reaches for when writing a selection memo. Read a row as "which platform wins on this axis when everything else is equal".

| Axis | Workato | Tray.io | Pipedream | UiPath Agent Builder |
|---|---|---|---|---|
| **Governance posture (audit, environments, SSO)** | Strong — enterprise-grade controls, environments, workspaces, audit | Strong on enterprise tiers; developer-first flavour | Thinner out of the box; <!-- needs-research: enterprise-tier governance features in late 2026 --> | Enterprise-grade (RPA heritage in regulated industries) |
| **Pricing shape** | Enterprise iPaaS; typically platform fee + recipe / task metering <!-- needs-research: exact pricing model and whether "per-recipe" is still the primary unit --> | Enterprise iPaaS; usage-based <!-- needs-research: current Tray pricing axis --> | Per-invocation / per-compute; free tier available | Per-robot / per-unattended-bot + agent-feature add-on <!-- needs-research: how Agent Builder is priced on top of base UiPath licensing --> |
| **Developer vs business-user ergonomics** | Mostly business-user with power-user escapes | Developer-leaning; strong JS steps | Developer-only in practice | Business-user builder (Studio) + developer (StudioX, code activities) |
| **Agent primitive maturity** | Agent Studio / Workato Agents — moving fast <!-- needs-research: GA vs. preview status late 2026 --> | Merlin AI / Tray AI — moving fast <!-- needs-research: current agent surface GA status --> | No dedicated visual agent surface; agents built from code steps | Agent Builder tightly coupled to RPA runtime <!-- needs-research: current naming and GA status --> |
| **Connector catalogue depth** | Very deep in enterprise ERP/HRIS (SAP, Oracle, Workday, NetSuite) | Deep in SaaS; shallower in legacy ERP | Broad catalogue but shallower per-connector than enterprise iPaaS | RPA connectors + UI activities; API connectors via integrations |
| **When to pick it (short phrase)** | Regulated enterprise with integration team | SaaS vendor embedding integrations, or dev-ergonomic iPaaS | Developer-led team, code-first workflow | Must drive a legacy UI with no API |

Where a cell carries `<!-- needs-research: ... -->`, treat it as a research debt for the specialist to resolve before quoting the comparison matrix to a sponsor. Do not guess around the marker.

A few additional axes are worth considering on a case-by-case basis but are not always decisive:

- **Self-hosting or BYO-cloud posture.** Pipedream is SaaS-only; Workato and Tray.io offer deployment options for regulated customers; UiPath has a long on-prem heritage. <!-- needs-research: current cloud / on-prem posture and data-residency options for all four platforms -->
- **Observability integration.** Can the platform ship structured events to the org's SIEM, APM, or data warehouse? All four support this to varying degrees; details matter for `mod-108`.
- **Marketplace and templates.** The platform's community template library can shorten build time dramatically, but templates are not a selection criterion — they are a build accelerator *after* the pick.
- **Vendor-support responsiveness.** Enterprise-tier Workato and Tray contracts include named customer-success contacts; Pipedream's support surface is lighter. For mission-critical workflows this can matter more than feature parity.

When a sponsor asks "but what about platform X?" during the selection review, respond by naming the discriminator that ruled X out. Vague answers ("we didn't look at it") invite re-litigation; specific answers ("X was ruled out because it requires self-managed infrastructure and the Security team's intake prohibits that for this data classification") close the question.

## Defending the choice

A platform pick is not just a pick — it is a **written artefact**. The specialist writes a short decision memo (one paragraph per candidate platform considered, then a final selection paragraph) that will be read by the sponsor who signs off the spend, the auditor who later asks "why does this workflow live here?", and the successor specialist who inherits the workflow two years from now.

The decision memo cites three things explicitly:

1. **The AS-IS and TO-BE from `mod-102`.** Not the full process map, just the steps and constraints that pushed the pick.
2. **The constraints from the intake.** Data classification, regulatory scope, SSO and audit requirements, latency expectations, budget envelope.
3. **The specific platform property that drives the decision.** Not "Workato is better" — rather, "the workflow touches Workday payroll data, SSO + SCIM is mandatory per the Security team's intake, and Workato's Workday connector and audit surface are the org's existing standard for Workday integrations."

When the specialist cannot name the platform property that drives the decision, the decision has not been made yet — it has been *felt*. Go back to the intake. A pick that reads as "we chose X because the team likes X" survives neither audit nor turnover.

A useful test: hand the one-page decision memo to a colleague who was *not* in the room. If they can summarise the pick back to you in one sentence — "You picked UiPath because the badge-printing app has no API" — the memo works. If they summarise it as "You picked UiPath because it is the most capable" or "because the team is familiar with it", the memo is not tight enough. Rewrite until a discriminator is visible.

See `mod-109` for how this decision memo chains into the data-governance review and `mod-110` for how it chains into the deployment and lifecycle plan. The same memo is also the raw material for the executive-readout artefact in `mod-111` (ROI framing) and `mod-112` (change management).

### Template: the one-page decision memo

Use this skeleton when writing the memo. Keep it to one page; if it is longer than a page it is almost certainly too long for the sponsor to read.

1. **Workflow name and one-line business outcome.** "New-hire onboarding — 2-day cycle time reduced to same-day."
2. **AS-IS and TO-BE references.** Link to the `mod-102` artefacts. Do not restate the whole process map; link and cite step numbers.
3. **Intake constraints.** Data classification, regulatory scope, SSO/audit requirements, latency, budget envelope. One bullet each.
4. **Platforms considered.** One paragraph per platform considered, including the platforms *not* picked. Explicitly name why each is ruled out — this is the most valuable section for auditors and for successors.
5. **Selection and discriminator.** The platform (or hybrid) picked, and the single property that drove the pick. Prefer "property X was required, and only platform Y offers it" over multi-factor justifications.
6. **Risks and mitigations.** Known risks of the pick, and the mitigation plan (typically: `mod-108` monitoring, `mod-109` governance review, `mod-110` rollback plan).
7. **Owners.** Named individuals or teams, not roles. "Integration team on Workato recipes" is thinner than "Jamie on Workato recipes".

## Worked example: new-hire onboarding at a 5,000-employee enterprise

**Candidate workflow.** A new-hire onboarding workflow at a 5,000-employee company. Triggered when HR marks a candidate as "accepted offer" in Workday. The workflow must: (1) create the ServiceNow user record and open provisioning tickets, (2) kick off downstream SaaS account creation via SCIM, (3) print a physical employee badge on the facilities team's legacy desktop badge-printing application (no API, Windows desktop app), (4) send a Slack welcome message with onboarding links, (5) use an LLM step to draft a personalised first-week schedule email based on the new hire's role.

**Intake constraints.** SSO + SCIM mandatory. PII data classification — audit logging required. Sponsor: the CHRO. Budget envelope: enterprise tier, already pays for Workato and UiPath.

**Platform analysis.**

- **Pipedream.** Ruled out at the governance step. SSO + SCIM + audit requirements and the PII classification are stronger than Pipedream's out-of-box governance surface. The sponsor's Security counterpart would not sign off. Not worth a trial.
- **Tray.io.** Technically plausible — the API-shaped work (Workday, ServiceNow, Slack, LLM step) is a good fit. But the org does not own Tray and procurement cycle would push the rollout past the sponsor's quarter. Rule out on procurement, not on technical fit.
- **Workato.** Strong fit for steps (1), (2), (4), and (5). Workato's Workday and ServiceNow connectors are already in production in this org, the governance surface satisfies Security, and Agent Studio <!-- needs-research: confirm Agent Studio handles "draft a personalised email" as a managed agent step vs. a plain LLM-connector step --> can host the LLM step for step (5). But Workato cannot drive the legacy badge-printing desktop app in step (3) — that step has no API.
- **UiPath + Agent Builder.** Strong fit for step (3) — the badge-printing app is exactly the "Windows desktop app, no API" case where UiPath wins. Could technically handle the API-shaped steps too, but adding a UiPath bot for a Workday API call is forcing an RPA tool to do iPaaS work when Workato already exists in the org.

**Selection.** Hybrid. Workato owns the orchestration — it is the "spine" of the workflow and runs steps (1), (2), (4), (5). For step (3) the Workato recipe triggers a UiPath job (via UiPath's Orchestrator API), the UiPath bot drives the badge-printing app, and returns success / failure back to the Workato recipe for the rest of the flow.

**Trade-off made visible.** The hybrid adds operational surface area — two platforms, two teams, two sets of credentials, two monitoring dashboards. The alternative — doing everything in UiPath — would avoid the two-platform cost but would force the Workday / ServiceNow integration to run on an RPA tool, which is slower to build, more brittle, and under-uses the org's existing Workato investment. The hybrid is worth the operational cost *because* the badge-printing step is the only screen-automation step in the workflow; it is cheaper to isolate that step than to drag the whole workflow into UiPath.

**Decision memo one-liner.** "We picked Workato as the spine (AS-IS/TO-BE from `mod-102`; SSO + SCIM + audit required by Security; existing Workday and ServiceNow connectors in production), and UiPath + Agent Builder for the badge-printing step (no API on the vendor app; step is isolable). The handoff is a UiPath job trigger from the Workato recipe. Risks: two-platform ops cost (accepted), UI brittleness on the badge-printing app (mitigated by `mod-108` monitoring). Owners: integration team on Workato, RPA CoE on UiPath, workflow specialist on intake, prompt design, and evaluation."

**What the memo deliberately does not say.** It does not quote pricing, does not name specific feature SKUs, and does not claim a specific launch-date SLA. Those are details the integration team and the vendor will confirm during build. A specialist who commits the sponsor to numbers that have not been verified against primary docs is making a credibility error that no later-stage work can undo.

## Common anti-patterns in this selection decision

These are the mistakes a specialist is most likely to make in the first dozen selection decisions. Each is corrected by returning to the intake and the AS-IS/TO-BE.

- **"We have Workato, so we'll do it in Workato."** Sunk-cost thinking. Having a platform does not mean every workflow belongs on it. Check the discriminators — screen automation is the strongest "no, use something else" signal.
- **"The AI step is the whole point, so pick the platform with the best agent surface."** Only true if the AI reasoning *is* the hard part. For most enterprise workflows the hard part is the integration, the governance, and the change management. The AI step is one block among many. Pick for the hard part.
- **"UiPath is RPA, which is legacy; use an iPaaS instead."** Prejudice. UiPath's screen-automation capability is a genuine superpower when the target system has no API, and there is no iPaaS substitute. Judge on the discriminator, not the vibe.
- **"Pipedream is cheap, so we'll start there and move later."** Possible, but only if "move later" is a planned milestone with a date and an owner. Unplanned migrations cost more than picking the final platform on day one. If the workflow will clearly need enterprise governance within 12 months, prototype on Pipedream with the migration explicitly scoped.
- **"The specialist will learn all four platforms."** This is the failure mode this chapter exists to prevent. Selection depth beats partial build depth across four platforms.

## Chapter summary

- The AI Workflow Specialist's bar on Workato, Tray.io, Pipedream, and UiPath Agent Builder is **selection depth**, not build depth — recognise which platform earns a build, defend the pick, defer the build to the fluent team.
- **Workato** wins when the org is a regulated enterprise with an integration team, deep ERP/HRIS connector needs, and hard governance requirements.
- **Tray.io** wins when the builder is a SaaS vendor embedding integration into its own product, or a developer-led org that wants iPaaS ergonomics without self-hosting.
- **Pipedream** wins when the team is developer-led, the workflow is code-first, and governance demands are modest.
- **UiPath + Agent Builder** is the *only* pick when the workflow must drive a legacy UI with no API — that is its discriminator, and no iPaaS beats it on that axis.
- Hybrid architectures are legitimate and often optimal when one step has a screen-automation requirement and the rest are API-shaped — isolate the RPA step rather than dragging the whole flow onto an RPA platform.
- Every pick is a written artefact: AS-IS/TO-BE, constraints, the specific platform property that drives the choice. If the specialist cannot name the property, the pick has not been made yet.
- Use `<!-- needs-research: ... -->` markers aggressively in this space — product naming and agent-surface maturity for all four platforms shifts quarterly, and claims about pricing, GA status, or feature availability must be re-verified against primary docs before quoting them to a sponsor.

## Where this chapter sits in the module

[Chapter 01](01-the-low-code-ai-orchestration-landscape.md) laid out the landscape. Chapters [02](02-n8n-end-to-end.md), [03](03-zapier-ai-actions-tables-interfaces.md), and [04](04-make-openai-scenario-templating.md) went deep on build-depth for three platforms where the specialist is expected to be hands-on. This chapter deliberately narrows the bar to selection depth for four more platforms — because the time to reach build depth on all seven would come at the expense of the governance, observability, and change-management work that the specialist uniquely owns.

[Chapter 07](07-build-vs-buy-against-enterprise-copilots.md) then widens the selection question one more level — when should the workflow run on *any* of these platforms versus being absorbed by Microsoft 365 Copilot, Google Workspace agents, or Salesforce Agentforce? The decision discipline from this chapter — intake, discriminators, decision memo — transfers directly.

Next: [chapter 07](07-build-vs-buy-against-enterprise-copilots.md).
