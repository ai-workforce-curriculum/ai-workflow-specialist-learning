# Exercise 07: Platform Selection and Build-vs-Buy Matrix

*Effort: ~4 hours. Output: three candidate briefs, one build-vs-buy matrix, three recommendation paragraphs.*

## Objective

Produce a defensible platform selection decision for three plausible workflow candidates at a mid-market organisation. The learning signal is not "pick the coolest platform" — it is to show that for any given workflow, the cheapest, most governable option is frequently "do not build; the copilot the organisation already pays for already solves it." This is the capstone for mod-103 and the artefact you should be able to show a sponsor before any backlog is approved.

## Prerequisites

- mod-103 chapters 01-07 (platform landscape, n8n, Make, Zapier, Copilot Studio + Power Automate, and the chapter-07 enterprise-copilot comparison)
- mod-101 chapter 05 (governance gates: NIST AI RMF, ISO/IEC 42001, EU AI Act risk tiers)
- mod-102 chapter 04 (workflow baseline measurement) and chapter 05 (candidate backlog scoring)
- Access to a scratch doc or spreadsheet for the matrix
- Vendor documentation pages bookmarked for M365 Copilot, Google Gemini for Workspace, Salesforce Agentforce, ServiceNow Now Assist, Copilot Studio, and whichever of n8n / Make / Zapier your org actually licenses

## The organisation

Use this fictional profile (do not substitute a real company name in your write-up):

A ~3,000-employee B2B software vendor headquartered in one jurisdiction with a second engineering hub in another. Core SaaS footprint: Microsoft 365 E5 org-wide, Salesforce Sales Cloud + Service Cloud, ServiceNow ITSM, Workday for HR. No Google Workspace. One business unit has a departmental Zapier Team license; IT has stood up a small Power Automate footprint attached to the E5 tenant. Agentforce is currently a paid add-on to Sales Cloud and Service Cloud ([Agentforce pricing](https://www.salesforce.com/agentforce/pricing/)); Now Assist is no longer a standalone add-on — since ServiceNow's April 2026 ITSM repackaging it is bundled into every Foundation / Advanced / Prime tier with a per-seat "Assists" allocation and metered overage ([ServiceNow ITSM Apr-2026 licensing](https://www.servicenow.com/community/itsm-articles/itsm-licensing-in-april-2026-foundation-advanced-and-prime-in/ta-p/3544380)). Assume this organisation sits on the Foundation tier (base Now Assist allowance only, no custom-agent authoring rights). Data residency requirement: customer data from the EU must remain in-region. A central AI governance council exists and has adopted NIST AI RMF as its reference framework; ISO/IEC 42001 adoption is on the roadmap.

## The three candidate workflows

Pick three candidates. You may use the canned set below or substitute your own (one per domain). Each candidate must be a workflow (a scoped, repeatable process) and not a platform build.

- **Sales-adjacent:** *Account brief before every outbound sales call.* Pull the account record, last 90 days of activity, recent support tickets, and public news; produce a one-page brief in the rep's inbox 30 minutes before a scheduled meeting.
- **HR-adjacent:** *New-hire first-week checklist assistant.* On day one, generate a personalised week-one plan from the role template, book the standard intro meetings, and answer policy questions during the first five business days.
- **Support-adjacent:** *Inbound ticket triage and draft reply.* For every new Tier-1 ticket, classify, tag, suggest a knowledge-base article, and draft a reply for the agent to review.

## Deliverables

1. Three 1-paragraph candidate briefs — who the user is, what the trigger is, what "done" looks like, and the governance-gate risk tier you would assign under mod-101 chapter 05.
2. A single build-vs-buy matrix (see template below) with columns = the three candidates and rows = the seven options. Each cell should be a short verdict (e.g., "plausible", "blocked by X connector", "requires add-on licence not owned", "out of scope — this is a platform build") plus a one-line reason. Leave the cells empty until you have evidence for each — do not guess.
3. One recommendation paragraph per candidate (three total). Each must name a **primary driver** (cost, data residency, connector availability, licence already owned, time-to-first-value, governance posture, etc.) and call out any governance gate it would trip.

### Matrix template

| Option | Sales: account brief | HR: week-one assistant | Support: ticket triage |
|---|---|---|---|
| M365 Copilot already solves it | | | |
| Google Gemini for Workspace already solves it | | | |
| Salesforce Agentforce already solves it | | | |
| ServiceNow Now Assist already solves it | | | |
| Bespoke workflow on n8n / Make / Zapier | | | |
| Bespoke workflow on Copilot Studio + Power Automate | | | |
| Hand off to `agent-platform-engineer` (platform build, not workflow) | | | |

## Steps

1. Re-read the chapter-07 enterprise-copilot comparison and list, per copilot, which systems-of-record it has first-party grounding into today — verify each entry against the vendor's current documentation at the moment you run the exercise, because grounding and connector lists shift at least once per quarter (e.g., Gemini for Workspace added MCP-based third-party connectors in Sep 2026; Salesforce retired Unified Knowledge in favour of Data Cloud grounding earlier in 2026).
2. For each candidate, write the 1-paragraph brief. Fix the trigger, the user, the "done" definition, and the risk tier before evaluating platforms.
3. For each candidate, walk the matrix top-to-bottom. For the four "already solves it" rows, the test is: does the copilot's shipped, documented feature set cover this workflow end-to-end with licences the org already owns? If yes, mark it; if no, record why.
4. For the two bespoke-workflow rows, score connector availability against the candidate's required systems-of-record and note whether the org already has a licence at the tier required.
5. For the "hand off to `agent-platform-engineer`" row, apply the mod-101 chapter 04 workflow-vs-application test. If the candidate requires a custom UI, a novel data plane, or a persistent multi-user service, this is not your scope.
6. Cross-check each candidate against the data-residency requirement and against the governance council's NIST AI RMF posture; mark any cell that cannot clear the gate.
7. Write the three recommendation paragraphs. Each must name a primary driver and call the governance-gate implication explicitly.
8. Sanity-check: at least one recommendation should be "do not build — the in-product copilot already solves it." If none of your three recommendations landed there, re-examine step 3 — most mid-market workflow backlogs have at least one such candidate.
9. Flag every cell where your evidence is "vendor marketing page" rather than "vendor documentation" with a `<!-- needs-research: ... -->` note.
10. Package the briefs, matrix, and recommendations into a single document a sponsor could read in ten minutes.

## Acceptance criteria

- The matrix covers all three candidates and all seven options with no blank cells (empty cells are not a verdict; "not applicable" is).
- Each of the three recommendations cites its primary driver explicitly.
- At least one of the three recommendations is "do not build — the in-product copilot already solves it," with the licence already in the org's footprint named.
- At least one recommendation names a specific governance gate it would trigger (NIST AI RMF function, ISO/IEC 42001 control, or EU AI Act risk tier) and how the chosen option clears or fails it.
- Every claim about a copilot's capability is linked to vendor documentation or annotated `<!-- needs-research: ... -->`; no invented features, SKUs, or prices.
- The candidate briefs each name the trigger, the user, the "done" definition, and the assigned risk tier.
- No cell says "we would build a new platform for this" without also routing it to `agent-platform-engineer` with a one-line hand-off note.

## Stretch goals

- Add a 1-paragraph note on how the recommendations would change if the organisation acquired a Salesforce competitor or dropped Microsoft 365 — i.e. demonstrate that the matrix is a decision tool, not a one-shot artefact.
- Identify any candidate that is actually an application (per mod-101 chapter 04) rather than a workflow, and write a two-sentence hand-off brief to `applied-ai-engineer` instead of forcing it into the matrix.
- Add a cost-of-ownership column estimating annual run cost under the chosen option (licence delta, per-run token cost, maintenance hours) — keep the numbers as ranges, not points.
- Re-run the matrix with the assumption that the Zapier Team licence is not renewed next quarter; note which recommendations change.

## What good looks like

- A reviewer can read the three recommendation paragraphs alone and understand why each candidate is going where it is going, without needing to re-derive the matrix.
- At least one recommendation visibly saves the organisation from building something it already owns, and the primary driver for that recommendation is the licence it already pays for.
- The document is honest about uncertainty: every capability claim is either sourced or flagged `<!-- needs-research: ... -->`, and no vendor name is attached to a feature it does not ship today.
