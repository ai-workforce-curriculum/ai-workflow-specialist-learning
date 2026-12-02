# Chapter 04 — The playbook: override, escalate, retire

The SOP from [chapter 02](02-the-sop-users-actually-read.md) tells the end user HOW to invoke the workflow; the runbook from [chapter 03](03-the-runbook-the-operator-opens-when-it-breaks.md) tells the operator HOW to recover when it breaks. The playbook is the third documentation artefact — the one most specialists skip, the one whose absence causes the most silent adoption decay, and the one that distinguishes a workflow that is RUN from a workflow that is GOVERNED. Where the SOP covers the happy path and the runbook covers the failure path, the playbook covers the three decisions nobody else owns on the specialist's behalf: when a user should NOT use the workflow on a particular case, when the case should be handed off to a human reviewer, and when the workflow should be taken out of production permanently. Those three decisions — OVERRIDE, ESCALATE, RETIRE — are the governance surface of change management; a workflow with no published playbook is a workflow whose users invent their own override paths off-platform, whose borderline cases silently get the model's default answer, and whose end-of-life conversation happens only after the sponsor has already moved on. This chapter installs the discipline — the three verbs, their audiences, their recorded actions, and their ties to the governance surface from [`mod-109`](../mod-109-workflow-guardrails-and-data-governance) and the quarterly review from [`mod-111` ch 07](../mod-111-roi-and-productivity-measurement/07-the-quarterly-stakeholder-review.md) — then renders the worked playbook for the vendor-invoice-triage composite from [`mod-111` ch 04](../mod-111-roi-and-productivity-measurement/04-the-business-case-the-sponsoring-vp-signs.md).

## Motivation — three failure modes this chapter prevents

**The off-platform override.** An operations-analyst role on a hypothetical AP team uses the vendor-invoice-triage workflow. The workflow misclassified three invoices in one month — all from the same vendor whose invoice template had quietly changed — and the analyst, under deadline, started processing that vendor's invoices manually in a spreadsheet. The analyst never logged the misclassification; the override was off-platform, invisible to the mod-108 trace surface, invisible to the specialist. Six months later the sponsor's quarterly review reports the workflow as "running smoothly" — because it IS running smoothly on the easy cases it still sees. The hard cases, the ones whose output would actually be interesting as a signal, are not reaching the workflow. The deflection number is intact; the trust has decayed; the specialist does not know. The playbook prevents this by naming OVERRIDE as a FIRST-CLASS action the user takes INSIDE the audit trail, not around it.

**The missing escalation trigger.** A customer-support-first-draft workflow lets any ticket land in the model's output with no rule for which tickets should go to a human reviewer first. A high-stakes case — a regulated-industry escalation from a long-tenured customer — lands in the queue, gets the default drafted reply, and ships before anyone notices the account's VIP flag. The post-mortem reveals there was no written rule for "kick this to a senior reviewer before drafting", only a shared understanding among three long-tenured team members that the newest team member had never been told. The playbook prevents this by pre-declaring the escalation ladder.

**The workflow that lives forever.** A lead-enrichment workflow sponsored by a sales VP who left the organisation ten months into the workflow's life continues running quarter after quarter because nobody pulled the plug. The new sales leader does not sponsor it and does not read the specialist's quarterly review. The workflow is cheap to run and nobody notices the accumulating non-human-identity surface from [`mod-109` ch 04](../mod-109-workflow-guardrails-and-data-governance/04-non-human-identity-and-secrets.md), the policy card from [`mod-109` ch 03](../mod-109-workflow-guardrails-and-data-governance/03-workflow-scope-data-handling.md) that has not been reviewed in a year, and the credential rotation that is overdue. The workflow is not DELIVERING value any more; it is just RUNNING. The playbook prevents this by publishing retirement criteria WHEN THE WORKFLOW SHIPS and re-asserting them at each quarterly review.

## The three verbs

### OVERRIDE — the user decides THIS case does NOT go through the workflow

Audience: the END USER — the operations analyst, the support agent, the SDR — whose desk the workflow lives on. Override is the user's decision, before invocation, that this case should NOT be processed by the workflow. The specialist's job is not to prevent overrides but to ensure every one is RECORDED with enough structure to learn from.

Trigger: USER JUDGEMENT. The playbook does not enumerate every situation that warrants override; it names a short controlled vocabulary of reason tags, which is the difference between a grep-able log and a graveyard of free-text comments nobody can aggregate. A reasonable starter set: `ambiguous-input` (trigger condition unclear), `high-stakes-outlier` (technically in scope but downstream consequences too large), `policy-exempt-case` (compliance-mandated human-in-the-loop, independent of accuracy), `known-workflow-gap` (a defect the user is routing around while the specialist works the fix), `other-see-note` (a rising "other" count signals the vocabulary is incomplete).

Recorded action: the OVERRIDE LOG — append-only, in whichever surface the team already uses (a Slack channel the mod-108 trace cross-references, a Linear or Jira queue, a shared sheet). The physical medium matters less than the properties: append-only, timestamped, attributed to the user, tagged with a controlled-vocabulary reason, cross-referenced to the case identifier. The log is the most valuable input to the backlog from [chapter 07](07-adoption-signal-capture-and-churn.md); misclassified-input overrides become prompt-library or workflow-logic updates, policy-exempt overrides become SOP revisions or guardrail additions, and ambient volume is itself a trust signal.

Tie-backs: SOP's "what bad output looks like" (unmet override expectations are a revision trigger); [`mod-108`](../mod-108-workflow-observability-and-evaluation) (the log feeds the adoption signals from [chapter 07](07-adoption-signal-capture-and-churn.md)); [`mod-111` ch 07](../mod-111-roi-and-productivity-measurement/07-the-quarterly-stakeholder-review.md) (override rate is on the quarterly-review dashboard). Who owns the decision: the USER. Who owns log hygiene and pattern response: the SPECIALIST.

### ESCALATE — the workflow or user routes THIS case to a human reviewer

Audience: mixed — user, workflow automation, specialist. Escalation is the handoff from the automated path to a human path. It differs from override on one axis: OVERRIDE is a decision not to invoke the workflow; ESCALATION is a decision that the workflow's output (or the case being processed) needs HUMAN review before it has downstream effect. Overrides happen BEFORE invocation; escalations happen DURING or AFTER.

Trigger: PRE-DECLARED. The specialist authors the ladder when the workflow ships and revises at each quarterly review. The ladder names WHEN escalation fires (confidence below threshold, value above threshold, VIP flag, entity class not approved for automation), WHO receives it (first-line reviewer, senior reviewer, named exception queue), and WHAT happens if the queue backs up (SLA, fail-closed vs fail-open default). Agent-configured escalation from [`mod-107`](../mod-107-agent-configuration-in-workflows) is a CONFIGURATION of this rule, not a REPLACEMENT — the playbook is the source of truth.

Recorded action: the ESCALATION LOG — same shape as the override log. Records which rung received the case, the reviewer's decision, time to decision, and downstream outcome. A rising escalation rate is a workflow whose scope was mis-set or whose input distribution has drifted.

Tie-backs: SOP's "escalation, feedback, and ownership" (SOP quotes the rule; playbook defines it); runbook from [chapter 03](03-the-runbook-the-operator-opens-when-it-breaks.md) ("disable workflow and route everything to the escalation queue" is a legitimate mitigation-ladder rung); [`mod-109` ch 05](../mod-109-workflow-guardrails-and-data-governance/05-governance-gate-recognition-and-routing.md) (policy-mandated escalations originate from the governance surface); [`mod-111` ch 07](../mod-111-roi-and-productivity-measurement/07-the-quarterly-stakeholder-review.md) (escalation rate is on the dashboard). Who owns authorship: the SPECIALIST, co-signed with the sponsor for business-policy rungs and the governance analyst for compliance rungs. Who owns escalation at run-time: whoever the rung names. A ladder whose only rung is the specialist is a bottleneck; the rungs below the specialist must be named roles, not placeholders.

### RETIRE — the workflow stops being run, and the governance surface closes

Audience: SPECIALIST and SPONSOR jointly. Retirement is the workflow-level decision that the workflow should no longer be in production — the most consequential verb and the one specialists most frequently fail to author in advance. A specialist who publishes an override vocabulary and escalation ladder but leaves retirement criteria unwritten has published two-thirds of the playbook.

Trigger: PUBLISHED. Retirement criteria are written as if-then rules at workflow-charter time (see the retire-criteria field on the business case in [`mod-111` ch 04](../mod-111-roi-and-productivity-measurement/04-the-business-case-the-sponsoring-vp-signs.md)) and re-asserted at each quarterly review. A criterion that only exists AFTER the sponsor asks "should we kill this?" is not a criterion, it is a REACTION; publishing up front is what gives the question a defensible answer. Three families recur: **value decay** (impact below threshold from business-case retire line); **sponsor transfer** (primary sponsor leaves without a named successor re-affirming the key result in writing within one quarter — catches orphaned workflows; the rule makes the political argument so the specialist does not have to); **replacement** (successor workflow subsumes scope — prevents portfolio accumulation of dead weight).

Recorded action: the retirement DECISION, logged in the workflow charter and quarterly-review notes, PLUS a cascade of governance and operational closures. Retirement is a GOVERNANCE EVENT, not a software change. The cascade's two load-bearing steps are both anchored in mod-109: REVOKE the non-human identity per [`mod-109` ch 04](../mod-109-workflow-guardrails-and-data-governance/04-non-human-identity-and-secrets.md) (service account, API key, OAuth client — all disabled, not left dormant; a dormant credential is a credential waiting to be mis-used), and ARCHIVE the policy card per [`mod-109` ch 03](../mod-109-workflow-guardrails-and-data-governance/03-workflow-scope-data-handling.md) (archived, not deleted; the record outlives the workflow). The cascade also removes the workflow from the mod-109 data-flow surface, closes outstanding risk-register entries, decommissions mod-108 dashboards and alerts, marks SOP / runbook / playbook RETIRED (with pointer; not deleted), appends the workflow to the RETIRED column of the next quarterly review, and notifies users via the enablement loop from [chapter 05](05-demo-quick-start-and-office-hours.md). The cascade is the LITMUS test: "I retired the workflow" is only true if the specialist can point at the revocation record and the archived policy card. Who owns the DECISION: SPECIALIST and SPONSOR jointly, with sponsor sign-off in the review notes. Who owns the CASCADE: the SPECIALIST, with the governance analyst as partner for the mod-109 steps.

## The DECLARE / REVISE / OBEY rule and the mod-108 tie

The published-retirement-criteria rule has three tenses. The specialist DECLARES the criteria WHEN THE WORKFLOW SHIPS, REVISES them WHEN A QUARTERLY REVIEW UPDATES THE WORKFLOW CHARTER, and OBEYS them when they trigger. The declaration is a one-time cost — twenty minutes with the sponsor, three lines on the business case, three matching lines in the playbook. The alternative is writing criteria the first time the sponsor asks "should we kill this?", which forces the specialist to invent the rule and apply it in the same conversation; the sponsor who watches loses confidence for the duration of the review. OBEY is the hardest tense: a specialist who writes "retire if net impact falls below $50k" and then, when it fires, negotiates to keep the workflow running anyway has not published a criterion — they have published a conversation-opener. The exception — specialist and sponsor agree at a review that the triggered criterion was wrong and should be revised — is a REVISE event, not an OBEY event, and gets recorded as such.

The playbook's trigger rules REFERENCE adoption signals from [chapter 07](07-adoption-signal-capture-and-churn.md); the [`mod-108`](../mod-108-workflow-observability-and-evaluation) surface renders them. Three signals load-bear: override rate (the primary TRUST signal), escalation rate (a scope-revision signal; sustained above threshold means scope was wrong enough to re-author or retire), and invocation volume (collapsing volume is a retirement signal — a workflow nobody invokes is already de facto retired). The playbook does NOT re-derive these numbers; it REFERENCES the dashboard panel by name ("per the override-rate panel on the vendor-invoice-triage dashboard, 90-day rolling"), inheriting the dashboard's authority rather than embedding thresholds that drift.

The playbook is ONE document, three sections, one to three pages total. Brevity is deliberate: a playbook longer than three pages is a playbook nobody reads when they need it. The SOP is the right home for user-facing examples and the runbook for operator-facing examples; the playbook carries the RULES.

## A worked playbook — vendor-invoice-triage

The worked playbook below carries the vendor-invoice-triage composite from [`mod-111` ch 04](../mod-111-roi-and-productivity-measurement/04-the-business-case-the-sponsoring-vp-signs.md), where the retire threshold was already published as "net annualised impact below $50k". The playbook renders the three verbs at one page each. All named roles and systems are anonymised composites or placeholders; specialists copying this template will replace the `{{placeholders}}`.

```markdown
# Playbook — vendor-invoice-triage v2.4.1

Owner: {{specialist-name}}       Sponsor: {{sponsor-name}}, VP Finance Operations
Date: 2026-11-18                 Next review: 2027-02-18
Linked: sop-vendor-invoice-triage.md, runbook-vendor-invoice-triage.md,
        business-case-vendor-invoice-triage-v2.4.1.md

---

## OVERRIDE — the AP analyst decides THIS invoice is NOT for the workflow

Audience: AP analysts on the {{ap-team}}.

When: BEFORE routing the invoice into the workflow. Never required; the
decision is the analyst's.

Controlled vocabulary (pick one per override):
- `ambiguous-input`     — invoice format or vendor identity unclear
- `high-stakes-outlier` — value above {{high-value-threshold}} or vendor
                          flagged as new / unaudited
- `policy-exempt-case`  — vendor on manual-approval list per
                          {{finance-policy-doc-link}}
- `known-workflow-gap`  — vendor / template on SOP "bad output" list
- `other-see-note`      — one-line note; triggers vocabulary review

Recorded action: append to `#ap-workflow-overrides` Slack (append-only) or
the override-log Linear queue. Required: timestamp, analyst, invoice ID,
reason tag, one-line note.

Tie-backs:
- SOP ch 06 "what bad output looks like" keeps pace with `known-workflow-gap`.
- mod-108 — override-rate panel on the vendor-invoice-triage dashboard, 90-day.
- mod-111 ch 07 — override rate on the quarterly-review one-pager.

Review: specialist reads the log weekly for the first two quarters, monthly
after. Patterns feed the mod-112 ch 07 backlog.

---

## ESCALATE — the workflow or the analyst routes THIS case to a human reviewer

Audience: workflow automation (via agent-configured escalation) and the
AP analyst (via manual "send to review").

Pre-declared ladder:

Rung 1 — `first-line-reviewer` ({{ap-senior-analyst-role}})
  Triggers: confidence < {{confidence-threshold}}; value > {{value-threshold}};
            manual "send to review".
  SLA: {{rung-1-sla-hours}}h. Fail-closed: queue; do NOT auto-approve.

Rung 2 — `senior-reviewer` ({{ap-manager-role}})
  Triggers: rung-1 manual escalate; value > {{high-value-threshold}};
            vendor on manual-approval list.
  SLA: {{rung-2-sla-hours}}h. Fail-closed: queue; email manager at breach.

Rung 3 — `exception-queue` ({{exception-queue-name}})
  Triggers: non-routine finance-policy issue; compliance-flagged case
            (e.g. sanctioned-party match from mod-109 ch 02 output guardrail).
  SLA: per finance-policy exception-SLA. Ownership transfers.

Recorded action: escalation log in the same Linear queue, tagged
`escalation-rung-N`. Fields: timestamp, invoice ID, rung, reviewer, outcome,
time-to-decision.

Tie-backs:
- SOP ch 07 "escalation, feedback, and ownership" quotes rung-1 by name.
- Runbook — "disable workflow and route everything to rung-1 queue" is a
  legitimate mitigation-ladder rung.
- mod-107 — the confidence-threshold escalation is wired in the agent
  configuration; THIS playbook is the source of truth.
- mod-109 ch 05 — compliance-flagged escalations inherit from the governance
  gate; policy card: {{policy-card-link}}.
- mod-108 — escalation-rate panel with rung-level breakdown.
- mod-111 ch 07 — escalation rate on the quarterly-review one-pager.

Review: ladder revisited at each quarterly review; rungs revised if backlog
consistently breaches SLA.

---

## RETIRE — the workflow stops running and the governance surface closes

Audience: specialist and sponsor, jointly, at a quarterly review.

Published retirement criteria (declared at ship, re-asserted each review):
- VALUE DECAY — if net annualised impact < $50,000 at any quarterly review
  per mod-111 ch 04 business case, retire.
- SPONSOR TRANSFER — if {{sponsor-name}} leaves without a named successor
  re-affirming the Q4 operating-cost OKR in writing within one quarter,
  retire at the next quarterly review.
- REPLACEMENT — if a successor workflow subsumes tier-1 vendor invoice
  triage, retire within 30 days of the successor's stable release.
- VOLUME COLLAPSE — if weekly volume < {{volume-floor}} for two consecutive
  quarters AND the AP team confirms the workflow is no longer in their
  process, retire.
- COMPLIANCE EVENT — if a mod-109 compliance event classifies the current
  scope as non-compliant and remediation cost > {{remediation-ceiling}},
  retire and rebuild.

Retirement cascade (specialist executes; platform-ops and governance
analyst partner on specific steps):
1. Record decision in quarterly-review notes with sponsor co-sign. Append
   to the mod-111 ch 07 RETIRED column.
2. Disable scheduled triggers and webhook endpoints (platform-ops).
3. REVOKE non-human identity per mod-109 ch 04:
   - service account {{service-account-name}} disabled in IdP
   - API key {{api-key-name}} revoked in secrets manager
   - OAuth client {{oauth-client-id}} removed from authorisation server
4. ARCHIVE policy card per mod-109 ch 03:
   - mark policy card {{policy-card-id}} RETIRED with date
   - link to review retirement entry and identity-revocation record
5. Update mod-109 data-flow surface / data-processing register; mark retired.
6. Close or update outstanding risk-register entries referencing the workflow.
7. Decommission mod-108 surfaces: archive dashboard (do NOT delete); disable
   alert rules; stop cost-per-run tile ingestion.
8. Mark SOP, runbook, playbook as RETIRED with pointer; do NOT delete.
9. Notify end users via the mod-112 ch 05 enablement loop; the last
   office-hours session is the retirement session.
10. Confirm nine steps in retirement-notes; specialist and sponsor co-sign.

Owners:
- DECISION — specialist + sponsor jointly.
- CASCADE — specialist, with platform-ops (steps 2-3) and governance
  analyst (steps 3-5).
- Policy-card archival approval — policy-card original author per mod-109 ch 03.

Review: criteria re-asserted each quarterly review; revisions require
sponsor co-sign and are recorded as REVISE events, distinct from OBEY events.
```

A specialist copying this to a new workflow will spend most of their authoring time on the OVERRIDE vocabulary (which must match the workflow's specific failure modes) and the ESCALATE ladder's rung-1 trigger rules (which must match the actual risk surface). The RETIRE section's criteria are mechanical to adapt — swap the business case's retire threshold, swap the sponsor's name, pick the right volume floor — but the cascade is structurally the same across workflows and can be reused verbatim.

## Anti-patterns that kill the playbook

- **No playbook at all.** The three decisions live only in the specialist's head; the override vocabulary is improvised in Slack threads; the escalation ladder is "whoever the analyst remembers to copy on the ticket"; the retirement criteria do not exist. An imperfect published playbook is infinitely better than a perfect unpublished one.
- **Retirement criteria that live only in the sponsor's head.** "I'll know it when I see it" is not a criterion; the workflow can only be retired when the sponsor spontaneously decides to, which is almost never. Published criteria are leverage; unpublished criteria are not.
- **Override log in an un-grep-able mailbox.** "Email me when you override" produces forty-seven emails across three inboxes with no shared vocabulary, schema, or timestamps. The log must be APPEND-ONLY, STRUCTURED, and ATTRIBUTABLE.
- **Escalation ladder that points only to the specialist.** The ladder has one rung and the specialist is a single point of failure; the first time the specialist is on vacation, escalations stall (fail-closed) or auto-approve (fail-open, which is worse). The specialist is a RUNG, not THE ladder.
- **Retirement that forgets mod-109 revocation.** The scheduled trigger is disabled but the service account is still enabled in the IdP and the policy card still reads active. Three months later incident response discovers an unused but still-valid credential. The mod-109 cascade is REQUIRED, not optional.
- **Playbook as a ship-time artefact, never revisited.** The quarterly review from [`mod-111` ch 07](../mod-111-roi-and-productivity-measurement/07-the-quarterly-stakeholder-review.md) is where the three sections are checked and revisions recorded.

## Vocabulary primer

- **OVERRIDE** — a user's case-level decision not to invoke the workflow; logged with a reason tag; produces the primary trust signal.
- **ESCALATE** — the case-level decision to route to a named human reviewer or exception queue; produces the primary scope signal.
- **RETIRE** — the workflow-level decision to take the workflow out of production; triggers the governance cascade.
- **Controlled vocabulary** — the fixed set of reason tags the user picks from; makes the override log aggregatable.
- **Escalation ladder** — the pre-declared sequence of named reviewers or queues; co-signed by the sponsor on policy-flavored rungs.
- **Published retirement criteria** — if-then rules declared at ship time and re-asserted at each quarterly review.
- **Retirement cascade** — the ordered checklist of closures that makes "not running" into "retired"; anchored on mod-109 identity revocation and policy-card archival.
- **DECLARE / REVISE / OBEY** — the three tenses of the retirement-criteria rule.

## How this chapter connects

- Back to [chapter 02](02-the-sop-users-actually-read.md) — the SOP's "what bad output looks like" and "escalation, feedback, and ownership" sections cross-reference the playbook's OVERRIDE vocabulary and ESCALATE ladder.
- Back to [chapter 03](03-the-runbook-the-operator-opens-when-it-breaks.md) — the runbook's mitigation ladder includes "disable the workflow and route everything to the escalation queue" as a legitimate rung.
- Lateral to [`mod-107`](../mod-107-agent-configuration-in-workflows), [`mod-108`](../mod-108-workflow-observability-and-evaluation), [`mod-109` ch 03](../mod-109-workflow-guardrails-and-data-governance/03-workflow-scope-data-handling.md), [`mod-109` ch 04](../mod-109-workflow-guardrails-and-data-governance/04-non-human-identity-and-secrets.md), [`mod-109` ch 05](../mod-109-workflow-guardrails-and-data-governance/05-governance-gate-recognition-and-routing.md), [`mod-111` ch 04](../mod-111-roi-and-productivity-measurement/04-the-business-case-the-sponsoring-vp-signs.md), and [`mod-111` ch 07](../mod-111-roi-and-productivity-measurement/07-the-quarterly-stakeholder-review.md) — agent configuration implements the ESCALATE rule, mod-108 renders the trigger signals, mod-109 anchors the retirement cascade's identity revocation and policy-card archival, the business case is the source of the retire line, and the quarterly review is where criteria are re-asserted and retirements are appended to the RETIRED column.
- Forward to [chapter 05](05-demo-quick-start-and-office-hours.md) — the demo covers the override and escalate paths; office hours is where override-log patterns get surfaced.
- Forward to [chapter 07](07-adoption-signal-capture-and-churn.md) — override rate and escalation rate are two of the five canonical adoption signals; the playbook's triggers REFERENCE the dashboard, the dashboard AGGREGATES the playbook's logs.

## Chapter summary

- The playbook is the third documentation artefact — after the SOP and runbook — and carries the three governance decisions nobody else owns on the specialist's behalf: OVERRIDE, ESCALATE, RETIRE.
- OVERRIDE is the user's case-level decision not to invoke the workflow; recorded in an append-only log with a controlled vocabulary; the primary trust signal.
- ESCALATE is the pre-declared ladder of named reviewers; no rung should point only at the specialist.
- RETIRE is the workflow-level decision to take the workflow out of production; criteria are PUBLISHED at ship time, RE-ASSERTED at each quarterly review, and OBEYED when triggered (or recorded as REVISE events when they are not).
- The retirement cascade — identity revocation from [`mod-109` ch 04](../mod-109-workflow-guardrails-and-data-governance/04-non-human-identity-and-secrets.md), policy-card archival from [`mod-109` ch 03](../mod-109-workflow-guardrails-and-data-governance/03-workflow-scope-data-handling.md), dashboard decommissioning, SOP/runbook/playbook retirement, user notification via the chapter 05 enablement loop — is REQUIRED; a retirement without the cascade is dormancy, not retirement.
- The playbook is one to three pages total, three sections, one per verb; brevity is a design constraint.
- The playbook's triggers REFERENCE the mod-108 observability panels rather than embedding thresholds.
- The playbook is reviewed at every quarterly review per [`mod-111` ch 07](../mod-111-roi-and-productivity-measurement/07-the-quarterly-stakeholder-review.md); REVISE events are distinct from OBEY events.
- The specialist OWNS the playbook; co-signs with the sponsor on retirement criteria and policy-flavored escalation rungs; partners with the governance analyst on the mod-109 cascade and with platform-ops on the runtime disabling steps.
