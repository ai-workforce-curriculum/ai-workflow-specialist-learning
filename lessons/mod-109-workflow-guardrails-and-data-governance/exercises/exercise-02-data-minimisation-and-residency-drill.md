# Exercise 02: Data minimisation and residency drill

*__Estimated effort:__ 2 hours · __Output:__ policy card YAML, prompt before/after diff, residency memo, retention review notes, defence memo*

## Objective

The workflow the specialist carried through exercise 01 is now guarded at the RUNTIME layer — PII redaction, moderation, schema validation, and injection detection sit in front of every call. That is only half the shape chapter 03 asks for. The other half is the POLICY layer: the single-page card the data owner signs that names the data classification, the provider region, the retention clocks, the cross-border flows, and the minimisation choices baked into the prompt. This exercise produces that card, the before/after prompt diff that proves minimisation is not a slogan, the residency memo that defends the region pin, and the retention review that defends the three clocks a workflow runs against.

The drill is paperwork plus one small prompt edit — no model spend required. A real policy card is a reviewable artefact; a real minimisation is a visible diff; a real residency pin is a specific region in a specific cloud with a specific DPA covering it. Reference [chapter 03](../03-workflow-scope-data-handling.md) as the authoritative shape for the card, the retention clocks, the co-residency requirement, and the escalation surface to `ai-governance-analyst`. Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 03](../03-workflow-scope-data-handling.md).
- Access to the workflow from exercise 01 (or any workflow with at least one LLM call and some PII in scope). A workflow with no PII in scope is a poor fit — invent a scenario.
- Knowledge of the model provider's region options — Azure OpenAI available regions, AWS Bedrock available regions, Vertex AI locations, Anthropic DPA + BAA coverage, OpenAI DPA. <!-- needs-research: confirm current provider regional availability and DPA / BAA coverage at date of use -->
- No model spend required — this is a paperwork + prompt-editing exercise.

## Scenario

Invent a plausible stakeholder context for your workflow. The scenario determines the residency pin and the data classification — "Dublin team processing EU applicant data" pulls the pin into an EU region and lifts the classification to restricted; "US hospital shift-handover" pulls the pin onto a BAA-covered provider and lifts the classification to restricted-PHI. Pick one of the three examples below or invent your own; whichever you pick, name it in paragraph 1 of the README.

- **Example 1 — EU customer support agent, Dublin team.** Handles EU customer messages that contain names, email addresses, and order history. Provider must sit in an EU region; trace store must be EU-resident; no cross-border flow to the US.
- **Example 2 — US HR triage, multi-state employer.** Scores applicant free-text responses against a rubric. Protected-class signals appear in the input. BAA not required but the organisation's HR data classification is restricted. Residency in the US; no transfer outside.
- **Example 3 — Internal productivity assistant, global workforce.** Drafts internal emails and summarises meeting notes. Confidential classification, global residency acceptable, but logging posture is tight because engineering source references leak into the prompt.

## Deliverables

All deliverables live under `exercise-02/` in your exercise repo.

- `policy-card.yaml` — filled-in policy card using the chapter-03 shape. Required fields: `workflow_id`, `data_classification` (one of `public` / `internal` / `confidential` / `restricted`), `pii_categories_in_scope` (list), `provider_region` (vendor + region, with a one-line reasoning comment), `trace_retention_days`, `hitl_review_retention_days`, `do_not_log_sensitive_content` (boolean), `cross_border_flow` (boolean + destination list if true), `dlp_coverage` (enum — `tenant_native` / `gateway_tier` / `workflow_local` / `none`), `data_owner_name`, `sign_off_date` (invent a plausible date, not today), `next_review_date`.
- `prompt-diff.md` — before / after diff of the workflow's primary prompt showing at least ONE minimisation (field removed, identifier hashed, DOB masked, address truncated to postcode). Include a one-paragraph explanation of why the removed field is safe to remove — the prompt template does not reference it in its downstream logic, or the downstream step derives the signal from a different field.
- `residency-memo.md` — one-page memo defending the provider region. Four paragraphs: (1) which region and which provider, (2) why — residency obligation, DPA / BAA coverage, in-region model availability, (3) where the trace store, HITL review store, and secret store sit and why they match (the co-residency requirement from chapter 03), (4) what was NOT answered in this memo and is routed to `ai-governance-analyst` or legal counsel — DPA counter-signature status, sub-processor list, cross-border transfer mechanism (SCCs, adequacy decision).
- `retention-review.md` — half-page notes on retention settings for the trace store (mod-108 ch02), the HITL review store (mod-108 ch07), and the gateway cost ledger (mod-108 ch04). Each of the three with the integer value applied and a one-line justification. Name at least one signal in the learner's scenario that the default retention is wrong (incident review window, GDPR erasure request, SOX audit retention floor).
- `README.md` — defence memo stitching the four artefacts together. Short — half to one page — paragraphs not bullets.

## Steps

1. Pick or invent the stakeholder scenario. Write the first paragraph of `README.md` stating the scenario, the data classification it implies, and the residency obligation it carries.
2. Fill in `policy-card.yaml` from the chapter-03 shape. Mark any field you cannot responsibly fill as `TBD` with a one-line note on who you need to ask — DO NOT guess the data owner's name, the sub-processor list, or the DPA counter-signature status. A `TBD` with a named owner is a better artefact than a confident guess.
3. Produce the prompt diff. Open the workflow's prompt template, identify at least one field in the input dict that the template does not actually reference (or that the downstream logic derives from a different field), and REMOVE it from the dict passed into the prompt. Record the before / after in `prompt-diff.md` as two fenced code blocks plus one paragraph of justification. If every field is referenced, HASH or MASK one instead (SSN → `masked_ssn`, email → domain-only, DOB → age bucket) and explain why the model does not need the original.
4. Write the residency memo. Pin the region concretely — "Azure OpenAI, Sweden Central" or "AWS Bedrock, us-east-1" or "Vertex AI, europe-west4" — not "EU region". Defend it in three sentences in paragraph 2. In paragraph 3 name where the trace store and secret store live and why they match the provider region; a mismatch is a finding on its own.
5. Write the retention review. Pick a specific integer for each of the three retention clocks — trace store, HITL review store, gateway cost ledger — and write one-line justification each tied to the scenario (not generic "shorter is safer"). Name one business signal that would move the defaults.
6. Write the README defence memo. Paragraphs, not bullets, under one page. Commit the lot and tag the commit `mod-109-ex-02`.

## Acceptance criteria

- `policy-card.yaml` is VALID YAML (confirm with `python -c "import yaml; yaml.safe_load(open('policy-card.yaml'))"`) and includes every required field from chapter 03. `TBD` with a named owner is acceptable; a missing key is not.
- `prompt-diff.md` shows a CONCRETE minimisation — a reviewer can diff the two prompt blocks and name the field that changed without reading the prose.
- `residency-memo.md` names a specific vendor region (not a continent, not "EU") and defends it in three sentences. A reviewer who knows the provider's region list can push back on the choice; a reviewer who does not can at least see what is being claimed.
- `retention-review.md` names a specific integer for each of `trace_retention_days`, `hitl_review_retention_days`, and `gateway_ledger_retention_days`. "30" is an answer; "short" is not.
- The memo names at least one thing routed to `ai-governance-analyst` or legal counsel — DPA counter-signature, sub-processor list, SCC applicability, impact-assessment threshold. This is NOT optional; a policy card with no escalation surface is a policy card that has not been read critically.
- No real PII in any file. Use invented example data. A reviewer will grep the commit; do not give them a hit.

## What good looks like

- The `policy-card.yaml` could be committed next to a real workflow unchanged — the field set is complete, the data owner has a plausible-looking name, the sign-off date precedes the next-review date by a defensible window.
- The prompt diff is small — one field removed, one sentence of justification — but DEMONSTRATES the discipline. A reviewer can see that the specialist read the prompt line by line rather than waving a hand at "we minimise PII".
- The residency memo acknowledges the co-residency of trace store, secret store, and HITL review store. Many specialists pin the model provider's region correctly and then forget that the trace store sat in a US region the whole time.
- The retention review cites specific business signals — the incident review window, the GDPR erasure path, the SOX audit retention floor, the live goldset refresh cadence — rather than generic "shorter is safer". The three numbers are defensible to someone with a different scenario.
- The sign-off conversation shape is implicit — a reviewer reading the README could run the sign-off meeting with the data owner using these artefacts, in order, without the specialist in the room.

## Stretch goals

- Produce a second residency scenario (US instead of EU, or EU instead of US) and diff the two policy cards. Name which fields change (region, cross-border flow, DPA coverage, DLP coverage) and which do not (classification level, retention logic, do-not-log flag) — the invariants are as interesting as the deltas.
- Wire the policy card into exercise-01's `wrapper.py` so `do_not_log_sensitive_content=true` actually gates the chapter-02 guardrail logging path. Prove it by comparing two trace exports, flag on vs flag off, and attach the diff to `residency-memo.md`.
- Research your organisation's platform DLP coverage (Microsoft Purview for AI, Zscaler GenAI Protection, Netskope, Palo Alto Prisma) and add a one-paragraph annex to `residency-memo.md` naming whether the workflow inherits coverage from the tenant or the egress tier, and which categories (PII, source code, financial, health) the native DLP already blocks on the way out. <!-- needs-research: confirm current platform DLP vendor coverage categories at date of use -->
- Export a one-page "data-handling card" PDF of the policy that a non-technical stakeholder can sign — field labels in plain English, the region pin visible without scrolling, the retention clocks named in days, the escalation surface listed. The YAML is the machine-readable source; the PDF is the artefact the data owner initials.
- Produce an escalation log — one row per field in `policy-card.yaml` the learner could not fill without a sign-off from someone else. Columns: field name, blocking question, named owner (role, not person), target turnaround. This is the shape `ai-governance-analyst` will ask for when the handoff lands.
