# Exercise 06: Workato and Tray.io Selection and Compare

*Effort: ~2.5 hours of focused research. Output: one markdown file (`platform-selection.md`) with a four-platform comparison matrix and two defended selections.*

## Objective

Produce a defensible platform selection for two very different candidate workflows by running a structured comparison across Workato, Tray.io, Pipedream, and UiPath Agent Builder. The goal is not to find the "best" platform in the abstract — it is to practice the specialist skill of mapping a workflow's constraints (governance, integrations, team shape, cost shape) onto the opinionated strengths of each platform, and being explicit about what you could not verify from primary docs.

## Prerequisites

- Chapter 06 of this module (Workato, Tray.io, Pipedream, UiPath Agent Builder — selection depth).
- Chapters 01-05 of this module for the shared platform taxonomy (triggers, connectors, agent primitive, governance posture).
- mod-102 chapter 04 (baseline capture) — you will reuse the baseline shape to describe each candidate.
- mod-102 chapter 05 (backlog scoring) — you will reuse the scoring vocabulary (feasibility, risk, ROI) when defending each selection.
- Access to the current public documentation sites for all four platforms. Do not rely on third-party blog posts for feature claims.

## The two candidate profiles

### Profile A — regulated enterprise HR onboarding

A 10,000-employee financial-services company wants to automate new-hire onboarding. The workflow must create a Workday record, open and track a ServiceNow onboarding ticket, provision the user in Active Directory, and — for one specific site — drive a legacy badge-printing desktop application that has no API. The company operates under SOX-adjacent controls; onboarding evidence must be retained for five years and must be reproducible on audit request. Volume is roughly 200 onboardings per month with spikes around quarterly hiring cohorts. The company already has an existing integration team standardized on one iPaaS and a small RPA practice embedded in IT operations.

### Profile B — embedded AI inside a SaaS product

A B2B SaaS vendor sells a vertical CRM for residential property managers. They want to embed AI-driven workflows inside their product so that each of their customers can automate tenant workflows (lease renewals, maintenance triage, rent-reminder drafting). Each customer has a different downstream stack — some use QuickBooks, some use Xero, some use industry-specific maintenance dispatchers — so the platform choice must gracefully handle per-tenant integration variability. The team is developer-led, owns its own product roadmap, and is highly cost-sensitive on a per-end-customer basis because margin is thin.

## Deliverables

Produce a single markdown file named `platform-selection.md` containing:

1. A comparison matrix (roughly two printed pages) with the four platforms as columns and **at least five** of these axes as rows, drawn from chapter 06:
   - governance posture (audit trail, RBAC, data residency, environments)
   - pricing shape (seat vs task vs execution vs workflow bundle)
   - developer-vs-business-user ergonomics (recipe editor, code steps, CI/CD story)
   - agent primitive (what the platform calls its AI/agent step, how it is configured, which models are reachable)
   - connector catalogue (breadth, long-tail coverage, custom connector story)
   - "when to pick it" one-liner synthesized from the first five rows
2. A single-paragraph selection for **Profile A**, citing at least two specific rows of your matrix as justification.
3. A single-paragraph selection for **Profile B**, citing at least two specific rows of your matrix as justification.
4. A "What I could not verify" section listing every `<!-- needs-research: ... -->` cell in your matrix, grouped by platform, with a one-line note on where you looked and why the answer was not conclusive. This section is graded — leaving it empty is not evidence of thoroughness, it is evidence of unjustified confidence.

## Steps

1. Skim chapter 06 again and write down, in your own words, the one-line thesis each platform publicly leans into. This is your bias check.
2. Open the current official documentation for all four platforms in separate tabs. Record the URL and the access date for each.
3. Draft the empty matrix with four columns and your chosen axes as rows. Lock the axis list before you start filling cells — resist the urge to add axes that happen to flatter a favorite platform.
4. Fill each cell with a short, concrete claim sourced from primary docs. Where a claim cannot be sourced in roughly five minutes of searching the vendor's own docs, insert `<!-- needs-research: <specific question> -->` rather than guessing or quoting a secondary source.
5. For agent-primitive naming specifically, date your sources — these product surfaces have been renamed multiple times across all four vendors.
6. Write the Profile A selection paragraph. It must name the platform, cite at least two matrix rows by axis name, and state one explicit tie-breaker that would flip your choice.
7. Write the Profile B selection paragraph under the same rules.
8. Collect every `<!-- needs-research: ... -->` cell into the "What I could not verify" section with the context required to resume the research later.
9. Re-read both selection paragraphs and remove any claim that is not supported by a filled matrix cell. If a sentence relies on a `needs-research` cell, rewrite it as a conditional.
10. Save the file as `platform-selection.md` in your notes directory and record the total time spent so you can calibrate your next research exercise.

## Acceptance criteria

- The matrix covers **all four** platforms (Workato, Tray.io, Pipedream, UiPath Agent Builder) across **at least five** axes drawn from chapter 06.
- Each of the five+ axes has a cell for every platform; empty cells are expressed as `<!-- needs-research: ... -->`, never blank.
- The Profile A selection names one platform and cites at least two matrix rows by axis name as justification.
- The Profile B selection names one platform and cites at least two matrix rows by axis name as justification.
- Neither selection is "it depends" without a stated tie-breaker condition that would change the answer.
- Every unverified claim uses the `<!-- needs-research: ... -->` marker and is echoed in the "What I could not verify" section.
- Every primary-doc citation includes the URL and the access date.
- The deliverable fits in a single markdown file and is readable end-to-end in under ten minutes.

## Stretch goals

- Add a fifth candidate — a retail chain automating store-operations tasks that still run through legacy terminal screens — and defend why UiPath Agent Builder is the right call for it using the same matrix.
- Propose a hybrid architecture for Profile A (for example Workato as the system-of-record orchestrator with UiPath driving the badge-printing desktop app) and defend the handoff boundary between the two platforms.
- Add a sixth row to the matrix for "exit cost" — how hard it is to migrate off each platform — and rewrite each selection paragraph to acknowledge that row.
- Interview a practitioner (internal or external) who has shipped on one of these platforms in the last 12 months and record one factual correction they made to your matrix.

## What good looks like

- A reviewer can read the matrix once and predict both selections before reading the paragraphs.
- The "What I could not verify" section is non-trivially long and honest — it shows the learner understands that these product surfaces move faster than the public docs track.
- The tie-breakers in each selection paragraph are specific enough that a changed fact (for example, a published price change or a new connector) would mechanically flip the recommendation without further argument.
