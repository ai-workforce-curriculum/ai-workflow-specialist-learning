# Chapter 07 — The quarterly stakeholder review: the appointment where the business case comes back for honest accounting

The business case the specialist signed in [chapter 04](04-business-case-the-sponsoring-vp-signs.md) was not a one-time claim; it was a contract with a REVISIT date on it. Every well-constructed case the sponsor signs carries the line "we'll re-measure at Q+2" — or whatever payback horizon the chosen currency implied — precisely because the sponsor who signed it knows, from a long career of signing cases that looked identical, that the day the case was signed is the single most optimistic moment in the workflow's life, and that an unverified savings claim ages into a story within two quarters. Without a standing appointment to re-measure against the signed case, every business case decays into a frozen slide from the day it was signed; the organisation loses the ability to course-correct; shiny workflows persist in production because nobody scheduled the honest conversation about them; the sponsor's confidence in the specialist silently erodes between reviews because the sponsor cannot tell whether the earlier claim held up or not. The quarterly review is the APPOINTMENT at which the specialist comes back and actually does the re-measurement — against the baseline card from [chapter 02](02-baseline-manual-time-measurement.md), against the post-automation card and matched-pair discipline from [chapter 03](03-post-automation-time-measurement.md), against the signed case from [chapter 04](04-business-case-the-sponsoring-vp-signs.md), against the backlog-alignment rank from [chapter 05](05-aligning-workflow-backlog-with-okrs-and-kpis.md), with the benchmark-reading discipline from [chapter 06](06-reading-industry-benchmarks-critically.md) applied to any external reference the review cites.

The quarterly review is a ONE-PAGE ARTEFACT with four columns and a THIRTY-MINUTE MEETING. The artefact is what the sponsor reads — in their own time, forwarded to their own leadership on their own cadence, re-read six months later when a budget question surfaces — and the meeting is where the retire decisions are recorded, the follow-up commitments are made, and the next quarter's priorities get a signal from the sponsor the specialist can act on. The specialist OWNS the artefact and runs the meeting. The sponsor OWNS the next-quarter budget signal that comes out of it — the "keep going on these, retire that one, hire against this capacity shift, de-prioritise that candidate workflow" output that the specialist cannot sign for themselves because the specialist does not hold a budget. Neither half works without the other. An artefact without a meeting is a document the sponsor skims and forgets; a meeting without an artefact is a status update that leaves no trail and that the next quarterly cycle will not inherit.

## The four columns of the quarterly review

The review resolves on four columns, which the rest of this chapter walks one at a time. SHIPPED is the forward-looking column — workflows the specialist put into production THIS quarter, which the review will come back to in two quarters. RETIRED is the hardest column for a new specialist to fill and the one that builds the most trust fastest with a seasoned sponsor. MOVED THE NEEDLE is the headline column — the workflows whose re-measurement held up against the business case, aggregated into the one number the sponsor cares about. DID NOT MOVE THE NEEDLE is the column every new specialist wants to bury on page 2 and that every mature specialist puts above the fold on page 1. The order is intentional — SHIPPED and RETIRED first because they describe the specialist's activity for the quarter, then MOVED and DID-NOT-MOVE because those describe the re-measurement against prior commitments.

### Column 1 — SHIPPED

The workflows the specialist put into production THIS quarter. Each entry is a compact row with the following fields:

- **Workflow name + version.** Named with the co-version from [`mod-110` chapter 03](../mod-110-workflow-deployment-and-lifecycle/03-workflow-and-prompt-versioning-rollback-and-release-notes.md) — a reader six months from now who needs to resolve "which version shipped in Q3" against the Git log or the platform's version history can do so from this entry alone.
- **Date shipped.** The promotion date, not the workflow-intake date and not the first-draft date. Shipped means "running in production, invoking real traffic, with the pre-promotion checklist from [`mod-110` chapter 06](../mod-110-workflow-deployment-and-lifecycle/06-pre-promotion-change-checklist.md) signed".
- **Linked signed business case.** The one-page case from [chapter 04](04-business-case-the-sponsoring-vp-signs.md), by its canonical location — the shared document, the Git path, the ticket link. The signed case is the CONTRACT the specialist is going to be re-measured against two quarters hence; the link exists so the future review can resolve it without a scavenger hunt.
- **Linked baseline card.** The baseline card from [chapter 02](02-baseline-manual-time-measurement.md). The baseline is the denominator the Q+2 re-measurement will compare against; it needs to be fixed, signed, and resolvable before the clock starts. A workflow that shipped without a signed baseline card in this column is a workflow whose Q+2 accounting is already compromised and that the specialist should flag as such on the review.
- **Linked post-card-draft if available.** The post-automation card from [chapter 03](03-post-automation-time-measurement.md) is typically not complete at ship time — [chapter 03](03-post-automation-time-measurement.md) names the four-to-six-week matched-pair window as the earliest honest post-measurement, and the full Q+2 accounting lands at the second quarterly review after ship. A draft post-card may exist by the first post-ship review; the entry links it or marks "pending Q+N" explicitly.
- **Headline predicted-impact number from the business case.** The one-line claim the business case made in the sponsor's chosen currency — "projected 11 hours/week returned to the escalation queue", "projected $42k/year in deflected overtime", "projected 6-point lift in time-to-first-response on P1". This is the number the Q+2 accounting is going to hold the specialist to.

The point of this column is not to list activity. The point is to set up the Q+2 accounting appointment. Every entry in SHIPPED this quarter is an entry that MUST appear in MOVED-THE-NEEDLE or DID-NOT-MOVE-THE-NEEDLE at the quarterly review two quarters hence. A specialist who ships a workflow this quarter and finds, at the Q+2 review, that they have no entry for it in either column has lost track of their own production portfolio. The SHIPPED column is the forward register the two future columns reconcile against; losing an entry from it is the specialist losing track of their own commitments.

A secondary point of this column is honesty about PACE. A quarter with four shipped workflows is not categorically better than a quarter with one shipped workflow; the one-workflow quarter may have been the quarter the specialist landed the hardest integration of the year, whereas the four-workflow quarter may have been four thin wrappers around an existing tool. The review does not reward activity; the activity is simply disclosed. The sponsor will read the SHIPPED column against the backlog-alignment artefact from [chapter 05](05-aligning-workflow-backlog-with-okrs-and-kpis.md) — which told the sponsor what the specialist was going to ship — and the implicit question in the sponsor's head is "did the specialist ship what they said they would, or something else?". A SHIPPED column that drifts far from the prior backlog is not a problem on its own; it is a prompt for a conversation about why the drift happened.

### Column 2 — RETIRED

The workflows the specialist took OUT of production this quarter. For each:

- **Workflow name + version.** The last co-versioned pair that was running in production immediately before retirement. The reader needs to be able to resolve "what was running at the moment of retirement" against the version history.
- **Date retired.** The date production traffic stopped flowing through the workflow — not the date the retirement was decided, and not the date the runbook was archived. The retirement event is the day the triggers were disabled.
- **Retirement reason.** One of three enumerated reasons, named explicitly rather than paraphrased: (a) **did not pay back against the kill threshold** declared on the workflow's charter at sign-off, (b) **use case ended** — the business process the workflow served was itself retired, reorg'd, or supplanted by an upstream change, or (c) **replaced by a better workflow** — a newer workflow in the specialist's portfolio or a vendor-provided capability subsumes this one's scope. The three categories exist because sponsors read them differently; (a) is a measurement outcome, (b) is a world-change the specialist is responding to, and (c) is a lifecycle hygiene decision the specialist is making proactively.
- **Graceful-retire checklist evidence.** A compact bulleted list, not a prose paragraph, naming:
  - Triggers disabled (cron paused, webhook returning 410 Gone, event subscription removed, conversational entry-point un-published), per the trigger-pattern discipline from [`mod-110` chapter 04](../mod-110-workflow-deployment-and-lifecycle/04-scheduling-and-trigger-pattern-selection.md).
  - Scheduled runs cleared from the platform's execution queue so the workflow does not resume on a ghost schedule after a credential refresh or a platform update.
  - Credentials revoked on the non-human identity from [`mod-109` chapter 04](../mod-109-workflow-guardrails-and-data-governance/04-non-human-identity-and-scoped-service-principal.md) — the service principal's grants reduced or the identity itself decommissioned, with the data owner and `ai-infra-security` partner notified per the governance-gate routing from [`mod-109`](../mod-109-workflow-guardrails-and-data-governance).
  - Runbook archived into the "retired workflows" section of the runbook library, per the runbook discipline from [`mod-110` chapter 05](../mod-110-workflow-deployment-and-lifecycle/05-workflow-runbook-authoring.md), with the retirement reason and date added as a terminal block.
  - One-paragraph post-mortem — what the workflow was for, what it actually did, why it was retired, what the specialist would do differently if they shipped something similar again.

This is the HARDEST column for a new specialist to fill in and the one that BUILDS TRUST FASTEST with a seasoned sponsor. The specialist's first instinct, especially after a long build and a stakeholder walkthrough that went well, is to defend the workflow's ongoing existence against the measurement that failed it; the kill threshold declared on the charter starts to feel like a bar someone else set, and the specialist finds reasons to re-litigate it. The discipline the RETIRED column installs is that the kill threshold was signed as part of the business case the sponsor approved, and that honouring it is a first-order professional obligation rather than an unfortunate consequence of the measurement coming in low. Retirement is not failure; non-retirement of a workflow that failed its threshold IS failure.

### Column 3 — MOVED THE NEEDLE

Workflows whose Q+N re-measurement held up against the baseline — or improved on it. Each entry carries:

- **Workflow name + version.** The specific version that was in production during the measurement window, not a later version that was promoted after the window closed. If the workflow has been iterated during the quarter, the version pin is the version that served the measurement window.
- **Primary currency from [chapter 04](04-business-case-the-sponsoring-vp-signs.md).** The one currency the business case denominated the claim in — hours-saved-per-week, dollars-of-cost-avoidance-per-month, point-lift-on-a-named-KPI, headcount-equivalent-reclaimed-capacity. The review uses the SAME currency the case used; a re-measurement reported in a different currency is not a re-measurement, it is a different conversation.
- **Baseline number vs latest re-measurement number.** The two numbers side by side, using the SAME instrument (per the matched-pair discipline from [chapter 03](03-post-automation-time-measurement.md)) and the SAME scope boundary from the baseline card. A specialist who measured baseline median cycle-time on the manual process reports latest median cycle-time on the automated process with the human-review step included; they do not pivot to invocation-latency because invocation-latency is more flattering.
- **Delta with sensitivity band.** The point estimate of the improvement and the sensitivity band from the business case's sensitivity analysis — the range the specialist committed to being inside at sign-off. A delta that lands inside the sensitivity band is "on track"; a delta that lands outside it, even if favourably, is a signal that one of the input assumptions was wrong and the model needs re-examining before the next quarter.
- **Confounders surfaced during the quarter.** The list the specialist flagged during the matched-pair re-measurement: new hires in the workflow's user cohort that may have changed baseline behaviour, upstream process changes that shifted the task boundary, volume shifts that stressed the workflow outside its design envelope, parallel initiatives from adjacent teams that may be co-causing the measured improvement. Confounders are DISCLOSED, not argued away; a confounder the sponsor finds after the fact is worth less than one the specialist surfaced themselves.
- **Status.** One of three signals the sponsor reads: **on-track** (continue running, next re-measurement at the following quarterly review), **revise** (the measurement is holding but a specific assumption needs re-examining before the next review), or **retire-at-next-quarter** (the measurement held THIS quarter but on a downward trajectory the specialist is calling preemptively rather than letting it decay into a column-4 entry).
- **Links to evidence.** The baseline card, the current post-automation card, the business case, the release notes from [`mod-110` chapter 03](../mod-110-workflow-deployment-and-lifecycle/03-workflow-and-prompt-versioning-rollback-and-release-notes.md), the runbook from [`mod-110` chapter 05](../mod-110-workflow-deployment-and-lifecycle/05-workflow-runbook-authoring.md). The links are not decoration; a sponsor who gets a budget question from their own leadership follows the links and reconstructs the specialist's defence without the specialist being in the room.

The headline-number aggregate across this column is the specialist's defensible claim for the quarter — the one number the sponsor is likely to carry into their own leadership rollup. The aggregate is computed in the chosen currency across all MOVED-THE-NEEDLE entries, with the DID-NOT-MOVE entries explicitly excluded, and is reported alongside the count of entries and the sensitivity band inherited from the business-case sign-offs. A sponsor who reads "11 hours/week aggregate across three workflows, sensitivity band ±25%, three retired and two did-not-move-the-needle also disclosed" is reading a defensible claim; a sponsor who reads "big savings this quarter, numbers to follow" is reading a story.

### Column 4 — DID NOT MOVE THE NEEDLE

The workflows that failed their re-measurement. The baseline card is the CONTRACT — if the post-automation did not beat it inside the sensitivity band from the business case, the specialist SAYS SO, in column 4, by the workflow's name, with the gap quantified. The temptation at this column is severe; the specialist spent weeks building the workflow, the stakeholder walkthrough went well, the production operation has been smooth, and the measurement came in flat. The failure of honest reporting here poisons every future column of this review and every future review on this specialist's portfolio.

Three failure categories live in column 4, and each attracts a different follow-up:

- **Measurement artefact.** The window shrunk (the workflow processes a sub-task now, the matched-pair boundary is inconsistent with the baseline card's boundary), the instrument changed (the post-measurement used the platform's execution-log duration instead of the full task-tool cycle-time the baseline used, per the anti-patterns from [chapter 03](03-post-automation-time-measurement.md)), or the cohort changed (a reorg moved the users whose baseline was taken into a different team, and the post-measurement cohort is not comparable). The remedy is to RE-MEASURE CLEANLY against the original baseline card, inside the matched-pair discipline, with the artefact identified and declared. The follow-up is "re-measure within one quarter and reclassify at the next review".
- **Implementation defect.** The workflow has a real bug, an under-performing prompt, a step that is doing less than it should, a retry loop eating capacity, a tool-call multiplication burning cost. The remedy is to FIX or RE-SCOPE within one quarter, tie the fix to a release note and a pre-promotion checklist run per [`mod-110`](../mod-110-workflow-deployment-and-lifecycle), and reclassify at the following quarterly review. A defect that has survived one quarter of production surveillance is a defect the specialist's observability discipline missed; the remedy includes an honest look at why the goldset or the trace surface did not surface it earlier.
- **Model-fit wrong.** The automation does not actually serve the use case the business case claimed it would. The task is more variable than the baseline sampled, the human-in-the-loop review step grew to absorb everything the workflow was supposed to offload, the deflection rate stabilised below the kill threshold, the stakeholder changed what they actually wanted out of the workflow halfway through, the upstream process the workflow depended on was itself retired. The remedy is to RETIRE — move the entry to column 2 at the following review, with the post-mortem written honestly about why the model-fit was wrong. Model-fit wrong is the hardest reason to concede because it implicates the business case the specialist authored; the specialist who concedes it anyway earns the sponsor's trust for the quarters that follow.

Each named failure gets ONE follow-up at this review, not three. The follow-up is TIME-BOUND — "re-scoped by end of next quarter or retired at the following quarterly review". A workflow sitting in column 4 for three consecutive reviews with increasingly elaborate follow-ups is a workflow the specialist should have retired two reviews ago; the time-bound single-follow-up discipline is what prevents the pile-up.

## Why the RETIRED column builds trust

The sponsor's default expectation, on walking into any quarterly review that reports on AI workflows, is that EVERYONE OVER-CLAIMS SUCCESSES AND HIDES FAILURES. This is not cynicism; it is pattern recognition from a career of sitting through reviews where every workflow is "going well", every number is "trending in the right direction", and every setback is reframed as "a learning". The sponsor has seen the pattern often enough that by default they discount the headline number by whatever factor their own experience has taught them — thirty percent, fifty percent, more — because they do not have the measurement discipline in the room to tell them which claims to believe. A specialist who delivers a review that fits the pattern — four shipped, zero retired, five moved-the-needle, zero did-not-move, aggregate savings up 40% quarter over quarter — walks into the sponsor's default skepticism and gets discounted alongside everyone else.

A specialist who voluntarily surfaces the RETIRED workflow — with its post-mortem, its honest retirement reason, its graceful-retire checklist evidence — is signaling that the entire quarterly report is honestly constructed. The sponsor reads the retired workflow's entry, sees that the specialist killed a workflow against the charter's own threshold, sees the post-mortem written without defensiveness, and silently revises their discount factor on the specialist's other columns DOWNWARD. The MOVED-THE-NEEDLE numbers now read as approximately true rather than approximately inflated; the DID-NOT-MOVE entries read as a specialist running an honest accounting rather than a specialist sandbagging expectations. The signalling value of the RETIRED column is out of all proportion to its size on the artefact, because the sponsor has rarely seen a specialist retire their own work voluntarily.

Trust compounds across quarters. A sponsor who has seen the specialist retire one workflow last quarter and two more this quarter reads the specialist's forward-looking business cases with less skepticism than the same sponsor read the specialist's first case. The sign-off conversation on the next batch of workflows gets faster because the sponsor is no longer applying a discount factor to the projected numbers; they trust that the specialist will be back in two quarters with an honest re-measurement either way. The compounding is the most under-appreciated return on the discipline — a specialist who retires freely in year one has a budget conversation in year two that moves twice as fast as the specialist who defended every workflow against evidence.

## The one-pager the stakeholder actually reads

The artefact is ONE PAGE. A sponsor reading quarterly reviews from several specialists in a single week will not read a two-page review with the same care they read a one-page review; the one-page constraint is not an aesthetic preference but a design constraint derived from the reader's actual workload. The four columns live on the same page. The headline-number aggregate for MOVED-THE-NEEDLE sits above the columns, in the chosen currency, so a sponsor who stops reading after the first six lines has still consumed the specialist's defensible claim for the quarter. The evidence links live in a compact appendix at the foot of the page or on a second page that the reader opens only if they are drilling in.

```markdown
# Quarterly Review — [Workflow Portfolio] — Q[N] [FY]

Specialist: [name]       Sponsor: [name, role]       Date: [YYYY-MM-DD]       Quarter: Q[N] [FY]

## Headline (aggregated from MOVED THE NEEDLE)
[Number in sponsor currency] across [count] workflows, sensitivity band [±X%].
[One-sentence narrative tying to the sponsor's budget or OKR.]

## SHIPPED this quarter
| Workflow + version | Date shipped | Signed case | Baseline card | Post-card | Predicted impact |
|---|---|---|---|---|---|
| … | … | [link] | [link] | [link or "pending Q+N"] | [number in currency] |

## RETIRED this quarter
| Workflow + version | Date retired | Reason | Graceful-retire evidence | Post-mortem |
|---|---|---|---|---|
| … | … | [did-not-pay-back / use-case-ended / replaced] | [link to checklist] | [one-paragraph link] |

## MOVED THE NEEDLE this quarter
| Workflow + version | Currency | Baseline | Latest | Delta (sensitivity) | Confounders | Status |
|---|---|---|---|---|---|---|
| … | … | … | … | [point ± band] | [list] | [on-track / revise / retire-at-next] |

## DID NOT MOVE THE NEEDLE this quarter
| Workflow + version | Currency | Baseline | Latest | Gap | Category | Follow-up (one, time-bound) |
|---|---|---|---|---|---|---|
| … | … | … | … | … | [artefact / defect / model-fit] | [re-measure / fix / retire by Q+N] |

## Evidence appendix
- Baseline cards: [links]
- Post-automation cards: [links]
- Signed business cases: [links]
- Release notes (mod-110 ch 03): [links]
- Runbooks (mod-110 ch 05): [links]

Signed: [specialist name], [date]
```

A worked example on an anonymised composite portfolio — three workflows the specialist has carried for several quarters plus two shipped this quarter:

```markdown
# Quarterly Review — Finance Operations Workflows — Q3 FY26

Specialist: J. Doe       Sponsor: M. Alvarez, VP Finance Operations       Date: 2026-10-14       Quarter: Q3 FY26

## Headline
~9.5 hours/week returned to AP team across 2 workflows, sensitivity band ±25%.
Against the FY26 Q1 case that forecast 11 hours/week across 3 workflows, one workflow retired for missing kill threshold and one reduced in scope; net is inside the FY26 Q1 lower-bound band.

## SHIPPED this quarter
| Workflow + version | Date shipped | Signed case | Baseline card | Post-card | Predicted impact |
|---|---|---|---|---|---|
| vendor-contract-renewal-triage v1.0 | 2026-08-22 | cases/vcrt-v1.md | baselines/vcrt-2026-07.md | pending Q+1 | ~3 hours/week |
| expense-exception-summariser v1.0 | 2026-09-30 | cases/ees-v1.md | baselines/ees-2026-08.md | pending Q+2 | ~1.5 hours/week |

## RETIRED this quarter
| Workflow + version | Date retired | Reason | Graceful-retire evidence | Post-mortem |
|---|---|---|---|---|
| sales-lead-enrichment v1.2 | 2026-09-12 | did-not-pay-back (deflection rate 6%, below 10% kill threshold set at charter) | retire-checklists/sle-2026-09.md | postmortems/sle.md |

## MOVED THE NEEDLE this quarter
| Workflow + version | Currency | Baseline | Latest | Delta (sensitivity) | Confounders | Status |
|---|---|---|---|---|---|---|
| vendor-invoice-triage v2.4 | hrs/wk saved on AP | 14.2h/wk | 6.8h/wk | 7.4h/wk saved (±1.5h) | one new AP hire in cohort (disclosed) | on-track |
| payment-run-reconciliation v1.3 | hrs/wk saved on AP | 4.0h/wk | 1.9h/wk | 2.1h/wk saved (±0.4h) | Q3 lower invoice volume (disclosed) | on-track |

## DID NOT MOVE THE NEEDLE this quarter
| Workflow + version | Currency | Baseline | Latest | Gap | Category | Follow-up |
|---|---|---|---|---|---|---|
| support-ticket-summary v1.1 | hrs/wk saved on support | 3.5h/wk | 3.3h/wk | ~0.2h/wk (not significant) | implementation-defect (review step absorbing drafts) | re-scope summary prompt and matched-pair re-measure by Q4; if still flat, retire at Q1 FY27 review |

## Evidence appendix
- Baseline cards: [vcrt, ees, vit, prr, sts]
- Post-automation cards: [vit-2026-09, prr-2026-09, sts-2026-09]
- Signed business cases: [vcrt-v1, ees-v1, vit-v1, prr-v1, sts-v1]
- Release notes: [mod-110-rel/*]
- Runbooks: [runbooks/*.md; sle archived under runbooks/retired/]

Signed: J. Doe, 2026-10-14
```

The specialist reading this example notices several things. The headline is reported against the FY26 Q1 band, not against zero; the RETIRED column gives the kill-threshold number explicitly, so the sponsor does not have to open the charter to see that the retirement call was principled; the confounders in MOVED-THE-NEEDLE are disclosed by the specialist rather than asked about by the sponsor; the DID-NOT-MOVE column gives a time-bound follow-up with a retirement clause attached. Each of these is a small act of honest accounting; collectively they turn the review from a status update into a decision-forcing artefact.

## The review meeting mechanics

The one-pager is prerequisite; the thirty-minute meeting is where the decisions actually land. The meeting is run on the following mechanics.

- **Who attends.** The sponsor and the specialist. Sometimes the sponsor brings a peer — a finance partner who audits the cost figures, an analyst from the sponsor's own staff, a function-leadership peer the sponsor wants to brief alongside. The specialist does NOT bring their own lead unless the lead is the sponsor. The meeting is scoped to the specialist's workflow portfolio and the sponsor's budget relationship with it; wider attendance tends to collapse the meeting into a status update.
- **Who presents.** THE SPECIALIST. Not a deck prepared by a central comms team; not a slide pre-written by the specialist's lead "on the specialist's behalf"; not a dashboard the specialist clicks through live from a BI tool the sponsor cannot interrogate afterwards. The specialist presents the one-pager and speaks to each column in their own voice. This matters because the sponsor's questions are going to probe the measurements, and a specialist presenting someone else's artefact cannot answer them with the confidence the measurements need to be defended with.
- **Duration.** Thirty minutes. The first five are the headline and SHIPPED; the next five are MOVED-THE-NEEDLE; the next ten to fifteen are RETIRED and DID-NOT-MOVE-THE-NEEDLE, which is the inversion of the order most specialists instinctively reach for (they want to lead with the wins and bury the losses). The ten-to-fifteen minutes on the hard columns exists because that is where the decisions are, and because thirty minutes is enough time to make them if the pace is right.
- **What survives the meeting.** A new sign-off on the next quarter's budget, priorities, and retirement decisions, RECORDED IN WRITING. The specialist leaves the meeting with the sponsor's email reply confirming the retire calls, or an edit on the shared document capturing the decisions, or a ticket update linking to the one-pager with the sponsor's approval attached. A meeting whose decisions survive only in the specialist's memory is a meeting that did not happen; the next quarterly cycle cannot inherit a verbal "okay, retire that one, keep going on the others" that was never written down.
- **What NEVER survives.** Vendor case studies pasted into the review — the benchmark-reading discipline from [chapter 06](06-reading-industry-benchmarks-critically.md) is for triangulating against external numbers, not for substituting them for this workflow's own re-measurement. Benchmark-only slides without this-workflow evidence — the sponsor is looking for the specialist's measurement, not an industry aggregate. "Annualized savings" projections presented without a re-measurement — the annualised-savings anti-pattern from [chapter 04](04-business-case-the-sponsoring-vp-signs.md) has no place in a review whose whole purpose is to reconcile the earlier case's annualised claim against the quarter's actuals. Retroactive OKR alignment, in which a workflow that shipped against one OKR is quietly re-aligned at review time to a different OKR it accidentally helped with — the backlog-alignment discipline from [chapter 05](05-aligning-workflow-backlog-with-okrs-and-kpis.md) is a prospective commitment, and retroactively re-aligning a workflow to a more flattering OKR is a tell that the measurement was not clean.

## Anti-patterns

Four anti-patterns show up on nearly every mis-run quarterly review, each with a predictable consequence.

- **The "every workflow shipped" quarterly** — a review with a long SHIPPED column, a long MOVED-THE-NEEDLE column, and a RETIRED column that is empty quarter after quarter. This reads as unreal to a seasoned sponsor; they have seen the pattern often enough to know that a portfolio with no retirements is a portfolio whose measurement discipline has stopped functioning. The sponsor's skepticism follows and silently discounts every other claim in the report. The remedy is not to invent a retirement; it is to look seriously at the column-4 workflows and ask whether the follow-ups are stalling because the workflow should have been retired.
- **The one-liner update** — "good quarter, 23% time saved". Evidence not attached, no baseline referenced, no matched-pair measurement cited, no sensitivity band disclosed. This erodes next quarter's credibility because the sponsor cannot carry the claim into their own leadership without exposing themselves to questions they cannot answer from the one-liner. A one-liner update is the specialist externalising their own measurement laziness onto the sponsor's political capital.
- **Reusing last quarter's numbers without re-measuring** — the review reports the same MOVED-THE-NEEDLE delta it reported last quarter, on the grounds that "the workflow has not changed". The re-measurement cadence IS the whole point of the appointment; a review that recycles numbers is a review that did not run. The remedy is to actually re-measure, even if the specialist expects the number to be unchanged — sometimes it is, and the confirmation is useful; sometimes it is not, and the drift is exactly what the appointment exists to catch.
- **Burying DID-NOT-MOVE-THE-NEEDLE at the bottom of page 2** — a two-page review whose first page is the headline and the wins, and whose second page carries the failures in smaller type under a subhead the sponsor is less likely to open. The sponsor eventually notices the layout and reads the whole next review from the bottom up; the specialist's narrative control is worse for the attempt. The remedy is a one-page layout where DID-NOT-MOVE is visually equal to MOVED-THE-NEEDLE and above the evidence appendix.
- **Presenting the quarterly review as a status update rather than a decision-forcing meeting** — the specialist walks the sponsor through the one-pager, the sponsor says "sounds good", and the meeting ends without a recorded decision on any of the retire-at-next-quarter calls, the re-measure follow-ups, or the next-quarter priorities. The follow-up quarter inherits no written signal. The remedy is for the specialist to arrive with specific decision asks on the agenda — "I'm proposing to retire support-ticket-summary at Q1 FY27 if the re-scope doesn't land, confirm?" — and to leave with those decisions in writing.

## Reporting to the sponsor vs reporting up

The specialist's quarterly review is SPONSOR-SCOPE. The one-pager is addressed to the sponsor who signed the business cases — typically a VP or director whose budget the workflows draw from and whose OKR the backlog aligns to. It is NOT the function-leadership roll-up, which is the team manager's artefact and operates at TEAM scope across every specialist's portfolio. It is NOT the exec dashboard, which is the enablement lead's artefact and operates at PROGRAM scope across every team. The specialist sends the one-pager to the sponsor; the sponsor decides what, if anything, to roll up to their own leadership on their own cadence; the specialist does not FRONT-DOOR function leadership on the specialist's own evidence.

This separation matters for two reasons. First, the sponsor owns the political relationship with their own leadership and knows the shape and timing of the conversation they want to have. A specialist who bypasses the sponsor and takes a review directly to the sponsor's leader has stepped out of lane and usually damages the sponsor relationship on the next cycle. Second, the specialist's measurement is workflow-scope by construction — baselines, matched-pair post-automations, business cases denominated in one sponsor's currency — and does not aggregate cleanly across sponsors, teams, or functions without the team manager's or enablement lead's additional work. A specialist who forwards their own one-pager to function leadership is implicitly claiming the aggregation is valid when they have not performed the aggregation.

## Lane boundary

The specialist OWNS the workflow-scope quarterly review one-pager and the thirty-minute meeting with the sponsor. The specialist does not own anything that aggregates above that scope. Two upward lanes consume this artefact as an input and do their own aggregation on top of it, named in full in [chapter 08](08-lane-boundaries-ai-augmented-team-manager-and-ai-enablement-lead.md).

- **`ai-augmented-team-manager`** — higher, level 40, AI Enablement family — rolls up across the team's specialists into a TEAM-scope quarterly review for function leadership. The team manager reads several specialists' one-pagers, aggregates MOVED-THE-NEEDLE across the team's portfolio, reconciles cross-workflow confounders the individual specialists may not have seen, and presents the team-scope review to the function leader. The specialist's one-pager is one UPWARD INPUT to that rollup, not the rollup itself.
- **`ai-enablement-lead`** — higher, level 45, AI Enablement family — rolls up further into a PROGRAM-scope review for exec leadership. The enablement lead reads multiple teams' rolled-up reviews, aggregates across the program, triangulates against external benchmarks at program scope, and presents to the executive team on the program-level cadence. The specialist's one-pager is TWO lanes down from this rollup and is not something the specialist carries into exec reporting themselves.

The specialist does NOT present the team-scope review, does NOT negotiate cross-team priority trades at the function-leadership table, and does NOT roll their own review up past the sponsor. If function leadership asks the specialist for a direct briefing, the specialist's correct move is to loop the team manager in and let the team manager decide whether to absorb the ask into the team-scope rollup or to attend alongside.

## Chapter summary

- The quarterly stakeholder review is the APPOINTMENT at which the specialist re-measures a workflow against the signed business case from [chapter 04](04-business-case-the-sponsoring-vp-signs.md); without the appointment, every case decays into a frozen slide and shiny workflows persist unexamined.
- The review is a ONE-PAGE ARTEFACT with four columns — SHIPPED, RETIRED, MOVED THE NEEDLE, DID NOT MOVE THE NEEDLE — and a THIRTY-MINUTE MEETING in which retire decisions and follow-ups are recorded in writing.
- The specialist OWNS the one-pager and runs the meeting; the SPONSOR OWNS the next-quarter budget signal that comes out of it.
- The RETIRED column is the hardest for a new specialist to fill and the one that compounds the most trust with a seasoned sponsor; non-retirement of a workflow that failed its charter kill threshold is the failure mode, not retirement itself.
- Every SHIPPED entry this quarter must appear in MOVED-THE-NEEDLE or DID-NOT-MOVE-THE-NEEDLE two quarters hence; the forward register reconciles against the future columns.
- Each DID-NOT-MOVE entry gets ONE time-bound follow-up — re-measure / fix-or-re-scope / retire — not three; a workflow sitting in column 4 across three consecutive reviews was retireable two reviews ago.
- The meeting NEVER survives on vendor case studies pasted in, benchmark-only slides without this-workflow evidence, "annualized savings" projections without re-measurement, or retroactive OKR alignment.
- The quarterly review is SPONSOR-SCOPE; the TEAM-scope rollup is `ai-augmented-team-manager`'s artefact and the PROGRAM-scope rollup is `ai-enablement-lead`'s, with the specialist's one-pager flowing upward as an INPUT rather than as the rollup itself.
- Trust compounds across quarters — a sponsor who has seen the specialist retire freely in year one reads the specialist's forward-looking business cases with less skepticism in year two, and the sign-off conversations move faster.
