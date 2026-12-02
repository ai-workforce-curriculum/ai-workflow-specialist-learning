# Exercise 02: AI Workflow Landscape Map, 2026-12

**Estimated effort:** 2 hours · **Output:** one Markdown table + one decision tree + three short placement memos

## Objective

Build and defend a complete-enough-to-be-useful map of the AI workflow landscape as of 2026-12, organised the way chapter 03 does it (category first, vendor second). Then exercise the map by placing three real-sounding workflow briefs onto specific platforms and defending each placement on the six trade-off axes.

The deliverable is for your own future reference. The goal is not an encyclopedia — it is a map you can look at six months from now and still trust.

## Prerequisites

- Chapter 03 of this module.
- The [JOB_REQUIREMENTS.md](../../../JOB_REQUIREMENTS.md) authoritative references list, which is the starting set of platforms you should cover.

## Deliverables

1. `landscape-map.md` — the categorised vendor table, with your own notes.
2. `decision-tree.md` — a short decision tree (bulleted is fine, or Mermaid if you prefer) that a stakeholder could use to pick a category.
3. `placements.md` — three placement memos, one per brief in the Scenarios section.

## Steps

1. **Rebuild the three-category table from memory, then verify.** Open a fresh file. From memory, write out the three categories (low-code iPaaS, Microsoft enterprise stack, hyperscaler agent builders), their primary buyers, their canonical unit of work, and their primary governance posture. Then check against chapter 03 and the authoritative references; correct any slips.
2. **Fill the vendor rows.** For each platform listed in chapter 03's tables (and any you want to add — [Salesforce Agentforce](https://www.salesforce.com/agentforce/) and [ServiceNow Now Assist](https://www.servicenow.com/products/platform-now-assist.html) are reasonable additions), record:
   - One sentence on what the platform is notable for.
   - Whether it supports self-host.
   - What kind of AI step it offers (prompt-only, prompt + tool, agent, workflow with AI node).
   - A link to the vendor's official documentation.
   - Date you checked the entry (today).
3. **Add the six-axis trade-off summary to each category.** For each of the three categories, write a one-sentence summary of how it typically scores on: data residency, connector depth, model access, ALM maturity, pricing model, governance surface.
4. **Draft a decision tree.** Produce a short decision tree a stakeholder (not you) could follow to pick a category. It should include at minimum:
   - a question about data residency / tenant posture
   - a question about who the buyer is (operations individual, enterprise IT, cloud platform team)
   - a question about timeline
5. **Place the three scenarios (below).** For each scenario, write a 150–250 word placement memo. Each memo must:
   - name the category you recommend
   - name a specific platform
   - name the axis you are optimising on
   - name one plausible counter-argument and why you dismissed it
6. **Verify the citations.** Every vendor row must link to an *official vendor* documentation source (not a blog, aggregator, or marketing page). If you cannot find an official source for a claim, strike the claim rather than source it from elsewhere.

## Acceptance criteria

- `landscape-map.md` includes every platform named in chapter 03 plus the six-axis summary per category.
- Every vendor row has (a) one sentence of notability, (b) a self-host answer, (c) the AI-step type, (d) an official-documentation link, and (e) a date-checked stamp.
- `decision-tree.md` would reach *one* category for each of the three scenarios below when a stakeholder walks it.
- Each placement memo in `placements.md` is 150–250 words and names the optimised axis + one dismissed counter-argument.
- No fabricated vendor features. If you are unsure whether a vendor supports a feature, flag it `<!-- needs-research -->` rather than guess.

## Scenarios (use for the placement memos)

1. **Rapid-prototype marketing agency.** A twelve-person marketing agency wants, by Friday, a workflow that pulls the overnight Hacker News front page, picks the three stories most relevant to their B2B SaaS clients, drafts a Slack-ready summary of each, and posts to a shared #trends channel. No security review on the agency's side; data is all public.
2. **Insurer claims-note triage.** A U.S. mid-sized insurer wants a workflow that reads inbound claim-note emails, extracts a structured form (claim ID, adjuster, severity, requested action), and files a row into the Guidewire claims system of record. Data cannot leave the M365 tenant; Purview labels must propagate; the SOC requires a tenant-level audit log of every model call.
3. **Biotech grounded assistant.** A biotech research team wants an assistant their scientists can ask questions of, grounded in a ten-terabyte archive of lab-notebook PDFs stored in Google Cloud Storage. Every answer must cite the source page. Audit trail of every query goes to BigQuery. The team's cloud posture is GCP-only.

## Stretch goals

- **Add an emerging-platform watch list.** Pick three platforms *not* in chapter 03 that you think are worth tracking into 2027 (browser-use frameworks, desktop-agent frameworks, vertical-specific tools like Agentforce, etc.). For each, write one sentence on the signal that would promote it into the main map.
- **Price your three scenarios.** Produce a rough cost envelope for each scenario (per-run cost, per-month estimate at expected volume). Cite the pricing-page for each platform and date-stamp it.
- **Three-month refresh ritual.** Write a one-paragraph plan for how you will refresh the map every three months (which blog feeds / changelogs you watch, how long the refresh should take, and when to deprecate a row).
