# Chapter 04 — The business case the sponsoring VP signs

The baseline card from [chapter 02](02-baseline-measurement-before-the-workflow-ships.md) and the post-automation card from [chapter 03](03-post-automation-measurement-after-the-workflow-ships.md) are MEASUREMENT artefacts in the specialist's own language. They name the instrument, the sample, the window, the median and p90 of the manual process, the same metrics on the automated process, and the confounders the specialist disclosed while the measurement was in flight. Those two cards are what a peer specialist, an eval engineer, or a careful stakeholder would need to reproduce the specialist's finding — they are internally honest, methodologically defensible, and completely unreadable by a VP who has twenty minutes between a QBR prep and a board offsite. The business case is the TRANSLATION of those two artefacts into language the sponsoring VP can sign and defend upward, and the translation is NOT a bigger font and a prettier chart on top of the same tables. It is a change of altitude: from "median triage time dropped from 7 to 1.5 minutes with p90 shifting from 23 to 9" to "the AP team recovered 3.5 FTE-equivalent hours per week against a signed OKR of ten percent operating-cost reduction, and here is the sensitivity band if volume drops twenty percent next quarter."

The VP who signs is NOT the audience for every number the specialist cares about. The one-page business case is a SIGNING DOCUMENT, not a research report — it has to render on one piece of paper, resolve to one headline number, cite enough methodology that a sceptical CFO cannot dismiss it as marketing, and attach enough rollback and re-measurement discipline that the sponsor can defend it when their peer at finance asks the sharp question in a quarterly review. Most of what the specialist knows about the workflow — the prompt version history, the guardrail trip rates, the cost-per-run tile breakdown by provider, the three failure modes caught in exception path — stays in the appendix. The one-pager carries only what the sponsor needs to defend the decision; the appendix carries everything the sponsor needs to not get surprised by it. This chapter installs the four currencies the business case can pay back in, the fields the one-pager must carry, the three anti-patterns that destroy VP trust on contact, and the sponsor sign-off mechanic that makes the whole artefact enforceable rather than performative.

## The four currencies a workflow pays back in

Every workflow pays back in some combination of four currencies, and the sponsor who signs the business case hears the number differently depending on which currency the headline is denominated in. The specialist's first job on the business case is NOT to compute a number — it is to pick the ONE currency the headline will be denominated in, chosen against the audience and the workflow's actual mechanism of action. A business case that leads with all four currencies is a specialist who has not decided which one the VP cares about; a business case that leads with the wrong currency for the audience lands as noise even when the underlying measurement is sound.

### 1. Cycle-time reduction

The audience for cycle-time is the operations VP, the team lead, the COO, and any function leader whose KPIs include a time-based SLA — first-reply SLA on a support queue, time-to-first-draft on a content team, lead-to-first-contact on a sales desk, time-to-decision on an underwriting lane. Cycle-time is the right currency when the business measurably CARES about speed — when the stakeholder's existing scorecard already carries a p50 or p90 time metric, when the downstream value chain has a declared handoff SLA, when faster is observably better to a customer, an auditor, or a regulator. It is the wrong currency when the sponsor does not measure time-based KPIs: a CFO who runs on operating margin does not change their decision on a median-minute reduction, even a large one, and loading the business case with latency charts for a finance audience reads as the specialist not knowing who they are talking to.

The worked fit is a contact-centre first-draft workflow whose baseline card from [chapter 02](02-baseline-measurement-before-the-workflow-ships.md) measured median first-reply at 4 hours with p90 at 11 hours, and whose post card from [chapter 03](03-post-automation-measurement-after-the-workflow-ships.md) measured median first-reply at 15 minutes with p90 at 45 minutes. The headline the operations VP signs is "median first-reply down from 4 hours to 15 minutes, p90 from 11 hours to 45 minutes, against the published first-reply SLA of 1 hour." The currency is cycle-time because the SLA is a cycle-time SLA; the rest of the workflow's measurement — cost per draft, token spend, guardrail trip rates — rides in the appendix because the operations VP does not sign cost sheets, they sign SLA attainment.

### 2. Deflection rate

The audience for deflection is the customer-success VP, the chief customer officer, the support leader whose scorecard tracks containment, self-service resolution, or tier-one no-touch. Deflection is the right currency when the business already measures what fraction of inbound requests resolve WITHOUT a human handoff — when there is a numerator (the deflected requests) and a denominator (total requests) the organisation already instruments. It is the wrong currency when there is no human baseline to deflect FROM: a workflow that generates NEW output the organisation was not previously producing (a weekly market-summary digest, a fresh account-planning draft, an onboarding email that did not exist as a manual step) cannot have a deflection rate because there is nothing being deflected. Reporting a deflection rate against a baseline the organisation never measured is a measurement sleight-of-hand a skeptical peer will catch inside one quarter.

The worked fit is a customer-support triage workflow whose baseline card measured the human-touch rate on tier-one tickets at 94%, and whose post card measured it at 58% — a 38% deflection rate against an OKR key result of "tier-one deflection rate at or above 35% by end of Q3." The headline the customer-success VP signs is "the workflow resolved 38% of inbound tier-one tickets without human touch during the measurement window, meeting the OKR with a 3-point margin; the breakdown by ticket category and the escalation path on the 42% that did go to a human is in the appendix." The appendix carries the category-level analysis; the headline carries the single number the OKR is denominated in.

### 3. Cost avoidance

The audience for cost avoidance is the CFO, FP&A, procurement leadership, the budget owner who has to defend a line on a plan. Cost avoidance is the right currency when the hours saved map to a CONCRETE cost decision the organisation can point at — not hiring the contractor the backlog would have required, not extending the license on the overflow vendor, not opening the second shift to clear the seasonal backlog, not approving the headcount requisition the growth plan assumed. It is the wrong currency when the "saved" hours never would have been spent anyway — when the baseline work was absorbed into existing team slack, when the hours came out of discretionary time no one was billing, when the manager who gained the capacity simply has more time for meetings. That failure mode has a name — "the savings never hit the P&L" — and a CFO will spot it inside the first quarterly review by asking which budget line moved.

The worked fit is the vendor-invoice triage workflow that lets the AP team absorb 25% more vendor onboardings per quarter inside the same headcount, against a growth plan that assumed hiring a $120k contractor to clear the overflow. The headline the CFO signs is "the workflow allowed the AP team to absorb the Q4 onboarding growth without the planned $120k contractor hire; the hiring requisition has been withdrawn; the fully-loaded cost of the workflow at expected volume is $27k/year." The avoided cost is NAMED by the budget line it would have hit; the specialist did not compute a notional $ figure from hours-saved times loaded rate — they named the specific hiring decision the sponsor can point at on the plan. A cost-avoidance number that cannot be pointed at on a budget is a nominal saving, not a real one, and the second anti-pattern below returns to this.

### 4. Revenue uplift

The audience for revenue uplift is the CRO, the VP of sales, growth leadership, any P&L owner whose scorecard is top-line. Revenue uplift is the right currency when the workflow directly accelerates a revenue event the organisation already instruments — faster lead response that measurably increases conversion, higher cross-sell take on the account-planning workflow, higher renewal rate on a retention-nudge workflow, higher ACV on a proposal-drafting workflow whose output can be attributed to a specific deal cohort. It is the wrong currency when the causal chain from the workflow to the revenue event is three steps long — when the workflow improves a lead score that improves a rep's targeting that correlates with a conversion lift that happened in the same quarter that marketing also launched a new campaign. The three-step causal chain is where revenue-uplift claims collapse under scrutiny, because the CRO already knows how many confounders live in that chain and will discount the specialist's claim to zero on contact.

The worked fit is a lead-enrichment workflow whose adoption by the SDR team correlated with a 3% conversion lift during the measurement window. The honest headline is "SDRs using the enriched lead profile converted at 3% above the control cohort across a 6-week window; this is correlation, not proven causation, and the production A/B split from [chapter 03](03-post-automation-measurement-after-the-workflow-ships.md) is the instrument that will confirm or retire the claim at Q+2." The specialist discloses the correlation/causation gap EXPLICITLY on the business case, warns the sponsor that a sceptical CRO will probe it, and names the A/B test as the next instrument. A revenue-uplift claim without that disclosure is a business case the CRO's own analytics team will tear apart inside a month, and the specialist's credibility is harder to rebuild than the claim was to make.

## Pick ONE primary currency per workflow

The rule is explicit: the headline number on the business case is denominated in ONE currency, and the specialist picks that currency against the SPONSOR'S scorecard, not the specialist's measurement convenience. A workflow may genuinely move all four currencies — faster triage, higher deflection, avoided contractor hire, correlated revenue lift — but only ONE of them is the headline. The others, if the specialist wants to claim them, each need their own independently-defended measurement baseline from [chapter 02](02-baseline-measurement-before-the-workflow-ships.md) and their own post measurement from [chapter 03](03-post-automation-measurement-after-the-workflow-ships.md); a claim that rides into the business case without its own baseline is a claim the quarterly review from [chapter 07](07-quarterly-review-of-the-business-case.md) cannot defend.

Secondary currencies belong in the APPENDIX, not loaded onto the headline. A one-page business case that leads with cycle-time, deflection, cost avoidance, AND revenue uplift is not a specialist showing their work; it is a specialist who has not decided which currency the VP cares about, hoping that one of the four will land. A sponsor reading four headlines reads none of them; a sponsor reading one headline and a cited appendix reads the headline AND knows where to look for the rest. The discipline of picking one is the specialist's first act of translation, and it is the one most frequently skipped on inherited workflows whose business case was drafted by committee.

## What a VP will actually SIGN — the one-page business case

The one-page business case has eleven fields and they fit on one page. The page constraint is a design constraint, not a formatting preference: anything that does not fit is in the appendix, and the specialist who cannot compress the case to one page has not finished the translation from measurement to decision. The fields, in order:

1. Workflow identity — name, owner (specialist name, not just email), the SPONSORING VP by name, the trigger pattern from [`mod-110` ch 04](../mod-110-workflow-deployment-and-lifecycle/04-scheduling-and-trigger-pattern-selection.md), and the scope statement in one sentence.
2. Problem statement in the VP's terms — two to three sentences, no platform jargon, no mention of the orchestration tool, no reference to the LLM provider. The sentence that would land in the VP's own all-hands update if they repeated it verbatim.
3. Baseline measurement — a link to the baseline card from [chapter 02](02-baseline-measurement-before-the-workflow-ships.md) with the two or three headline numbers quoted inline.
4. Post-automation measurement — a link to the post card from [chapter 03](03-post-automation-measurement-after-the-workflow-ships.md) with the equivalent two or three headline numbers quoted inline.
5. Delta in the chosen primary currency — the single headline number, with a confidence interval or sensitivity band around it. Not a point estimate; a point estimate without a band is a hostage to the first quarterly review.
6. Fully-loaded cost of the workflow — the provider-API line from [`mod-104`](../mod-104-llm-provider-apis-in-workflows), the specialist build time amortized over expected lifespan, the specialist maintenance time, the platform license amortization, the human review labor that still lives in the automated path, and the trace/observability cost from [`mod-108` ch 02](../mod-108-workflow-observability-and-evaluation). The fully-loaded discipline gets its own section below because it is the line specialists most frequently under-report.
7. Net payback period OR annualized net impact — one or the other, with a CLEARLY stated assumption about volume and persistence. "At expected volume of X/week and assuming the workflow is still in use at Q+4, net annualized impact is $Y with a sensitivity band of $Z."
8. Risks and disclosed confounders — the list of confounders surfaced in the [chapter 03](03-post-automation-measurement-after-the-workflow-ships.md) measurement, named explicitly rather than buried.
9. Rollback / retire criteria — the rollback plan from [`mod-110` ch 03](../mod-110-workflow-deployment-and-lifecycle/03-workflow-and-prompt-versioning-rollback-and-release-notes.md) applies to the workflow version; the retire criteria name the business threshold below which the workflow comes OUT of production. "If net annualized impact falls below $X at any quarterly review, the workflow is retired."
10. Re-measurement cadence — the quarterly schedule the specialist will re-run the baseline/post instrument against, routed through [chapter 07](07-quarterly-review-of-the-business-case.md).
11. Specialist signature + sponsor signature line — both parties signing, dated, before the workflow enters production.

The one-page skeleton the specialist starts every business case from:

```markdown
# Business Case — <workflow name> v<version>

Owner: <specialist name>          Sponsor: <VP name, title>
Trigger: <cron | webhook | event | conversational>   Scope: <one sentence>
Date: <YYYY-MM-DD>                Next review: <YYYY-MM-DD>

## Problem
<2-3 sentences in the sponsor's language. No platform jargon.>

## Measurement

Baseline (link: baseline-card-v1.md):
- <metric 1>: <value>
- <metric 2>: <value>

Post-automation (link: post-card-v1.md):
- <metric 1>: <value>
- <metric 2>: <value>

## Delta (primary currency: <cycle-time | deflection | cost-avoidance | revenue-uplift>)

Headline: <single number with sensitivity band>
  e.g. "Net annualized cost avoidance: $145k (sensitivity $80k-$190k)"

## Fully-loaded cost

| Line item | Monthly | Annualized |
|-----------|---------|------------|
| Provider API                          | $X | $Y |
| Specialist build (amortized over 12mo) | $X | $Y |
| Specialist maintenance                 | $X | $Y |
| Platform license (prorated)            | $X | $Y |
| Human review labor (still in loop)     | $X | $Y |
| Observability / trace cost             | $X | $Y |
| **Total**                              | **$X** | **$Y** |

## Net impact

At expected volume of <N/week> and assuming persistence through Q+4:
  Gross: $<A>/yr    Costs: $<B>/yr    Net: $<C>/yr
Sensitivity:
  At 80% volume, no persistence past Q+2: $<low>/yr
  At 120% volume, persistence through Q+4: $<high>/yr

## Risks and disclosed confounders
- <confounder 1, from ch 03 confounder list>
- <confounder 2>
- <confounder 3>

## Rollback and retire criteria
- Rollback: <mod-110 ch 03 rollback plan, cited by last-known-good tag>
- Retire: if net annualized impact < $<threshold> at any quarterly review, workflow is retired

## Re-measurement cadence
Next instrument run: <YYYY-MM-DD>, same baseline/post methodology, same instrument.
Owner: <specialist name>

## Signatures

Specialist: ______________________  Date: __________
Sponsor:    ______________________  Date: __________
```

The skeleton is deliberately spare. The absence of a "strategic alignment" or "executive summary" section is on purpose — the problem statement already carries the alignment, and an executive summary of a one-page document is a tell that the one-page document is not yet one page.

## The three anti-patterns that destroy VP trust

Three anti-patterns kill the business case on first read. Each has a named mechanism, each is predictable, and each burns the specialist's credibility for a full fiscal year once it fires. The checklist is simple: inspect every draft business case against all three before the sponsor sees it.

### Anti-pattern 1 — "Hours saved times fully-loaded rate equals annualized savings"

The specialist multiplies 10 hours saved per week by $120/hr fully-loaded rate by 50 weeks and lands at a $2.4M annualized savings headline. The number is mathematically consistent and economically fictional: the "savings" never show up on any P&L because the hours came out of existing team slack that was never being billed, no headcount was reduced, no contractor hire was deferred, no vendor contract was cancelled. The CFO finds out in month three when they audit the business case against the actual cost line and the line has not moved; the specialist's credibility is gone for the fiscal year and the next three business cases they bring are discounted on arrival. The test the specialist runs BEFORE shipping the business case is simple: can the CFO point at a specific line item on the budget that moved — a withdrawn hiring requisition, a cancelled vendor contract, a deferred license renewal, a closed shift? If the answer is no, the saving is NOMINAL and the headline currency is wrong — the specialist should either demote the cost-avoidance line to the appendix and lead with a different currency (cycle-time, deflection, revenue-correlation), or hold the business case until the real P&L line is identified.

### Anti-pattern 2 — The vendor case study pasted into the business case

The specialist quotes a vendor whitepaper — "Make.com customers see 70% efficiency gains across automated workflows" or "Copilot Studio reduces agent handling time by 40% in enterprise deployments" — alongside the specialist's own measurement, as if the two numbers were doing the same work. The VP reads the vendor number first, recognises it as marketing-not-engineering, and discounts the entire business case by association because the vendor quote signals that the specialist either does not trust their own measurement or does not know the difference between a vendor's case study and their own data. The fix is to delete the vendor quote from the business case entirely. Vendor benchmarks have a legitimate place in [chapter 06](06-benchmark-reading.md) on reading industry research, but they do NOT ride as supporting evidence on THIS workflow's business case; the only measurement that defends this workflow is the measurement on this workflow.

### Anti-pattern 3 — The 500% ROI slide with no sensitivity band

The business case headlines "500% ROI" or "6x payback" or "annualized savings of $3M against a $100k investment" with no sensitivity analysis, no confidence interval, no assumption statement on volume persistence. Headline ROI numbers presented without a sensitivity band — especially implausibly round, high figures — read as naive to any VP who has signed more than a handful of business cases in their career; they have seen the slide a hundred times, they know that the uncertainty around the inputs is wider than the specialist is representing, and they discount the headline before the specialist finishes the sentence. The pattern is the one Lovallo & Kahneman name as "the delusion of success" in their 2003 *Harvard Business Review* article on the planning fallacy in internal forecasts, and the one Flyvbjerg's reference-class-forecasting work documents across large project classes. The fix is to always carry a sensitivity band — "net annualized impact $145k with a sensitivity range of $80k to $190k against ±20% volume and against the workflow being retired at Q+2 vs persisting through Q+4" — and to lead with the midpoint, not the ceiling. A $145k number with a cited band lands as professional; a $500k number with no band lands as marketing.

## What survives quarterly review

The business case the sponsor signs today has to survive the quarterly review ninety days from now, when a skeptical peer in finance or a new leader in the sponsor's chain probes the number for weakness. Five properties distinguish a case that survives from a case that collapses:

- **Evidence attached, not asserted.** The baseline card and the post card are LINKED from the business case, not screenshotted, not paraphrased. A reviewer who wants to inspect the methodology opens the link; a reviewer who sees only the headline gets to ask "where is the measurement" and the specialist does not have an answer in the room.
- **Methodology named.** The business case names WHICH instrument produced the baseline number, WHAT sample was measured, WHAT window the measurement covered. "Median triage time across 200 invoices sampled over two weeks in September, measured via the workflow-platform execution log and reconciled against the manual timesheet from the AP team" is defensible; "we measured triage time before and after" is not.
- **Confounders disclosed.** The confounder list from [chapter 03](03-post-automation-measurement-after-the-workflow-ships.md) rides on the business case, not in an internal-only note. The sponsor would rather hear "we cannot fully attribute this to the workflow because the team also hired two contractors during the measurement window, and here is how we controlled for it" than discover the confounder from a skeptical peer in a quarterly review. Pre-disclosed confounders strengthen the case; post-discovered confounders destroy it.
- **A re-measurement plan.** The business case names the quarterly schedule on which the specialist will re-run the baseline/post instrument. The plan is specific — "we will re-run the matched-pair instrument at Q+2 against the same 200-invoice sample size and report the delta" — and the plan is OWNED by the specialist, not by an abstract "the team".
- **A retire plan.** If the number does not hold, the business case names when and how the workflow comes out of production. A case without a retire criterion is a case that no one can gracefully end; the sponsor has to either keep funding a workflow whose impact has decayed or burn political capital to cancel it. The retire criterion saves the sponsor from both outcomes.

## Fully-loaded cost — the discipline the specialist OWNS

The specialist's job on the cost side is to make sure the FULLY loaded cost appears on the business case, not just the provider-API line that the orchestration platform surfaces most visibly. A business case that reports $0.019 per invocation as "the cost" is a business case whose fully-loaded cost is about to be excavated by a sceptical FP&A analyst in month two, at which point the net impact number changes materially. The six components the specialist enumerates on every workflow:

- **Provider-API cost.** From the cost-per-run tile in [`mod-108` ch 04](../mod-108-workflow-observability-and-evaluation), projected against expected production volume. The tile already breaks down input/output tokens and model choice from [`mod-104`](../mod-104-llm-provider-apis-in-workflows); the business case carries the rolled-up per-month and per-year figure, not the per-token breakdown.
- **Specialist build time.** Hours spent authoring the workflow, the prompts, the evals, the runbook, the policy card — multiplied by the specialist's fully-loaded rate and amortized over the expected workflow lifespan. A workflow that took 60 hours to build and is expected to run for 12 months carries a monthly build amortization of 5 hours × loaded rate.
- **Specialist maintenance time.** Hours per month spent on prompt tuning, trace triage, exception-path adjustments, guardrail re-review, trigger-config verification — multiplied by twelve for the annualized figure. A workflow whose maintenance line is $0/month is a workflow whose specialist is hiding the labor; four hours a month is a realistic floor for a workflow in active production.
- **Platform license amortization.** The prorated share of the orchestration-platform license (the n8n seat, the Make Ops plan, the Copilot Studio capacity pack) allocated to this workflow. The allocation does not have to be exact; a defensible method is total license cost divided by the number of workflows actively running on the platform.
- **Human review labor.** If humans still review the automated output — spot-checking the invoice-triage result before it posts to the ERP, approving the drafted reply before it sends, confirming the enrichment before it writes to the CRM — their time counts AGAINST the saving, not toward it. This is the chain from [chapter 03's](03-post-automation-measurement-after-the-workflow-ships.md) "time shifted rather than saved" category: an hour of specialist time saved that becomes 20 minutes of reviewer time is a 40-minute saving, not an hour. The business case names the review-labor line explicitly rather than hoping the reviewer-time is below the measurement threshold.
- **Observability / trace cost.** The trace-platform spend from [`mod-108` ch 02](../mod-108-workflow-observability-and-evaluation), prorated per workflow. Trace spend is routinely under-reported because the platform bills the organisation in aggregate; a workflow whose trace ingestion is a meaningful fraction of the per-month platform bill needs its share allocated on the business case.

The discipline is simple: a workflow whose business case hides the maintenance labor line is a workflow whose ROI story collapses the first quarter the specialist takes a two-week vacation and the maintenance backlog becomes visible. The quarterly review from [chapter 07](07-quarterly-review-of-the-business-case.md) will surface the gap; it is cheaper to disclose it now than to be corrected on it then.

## The sponsor sign-off mechanic

Who signs — the sponsoring VP themselves, in person or via the organisation's named sign-off mechanism (a signed PDF, an approval ticket with the VP's identity on the approver line, a DocuSign envelope). A delegate signing on the VP's behalf is NOT a sponsor sign-off; it is a specialist on the record as having been unable to reach the sponsor, which is itself a signal that the business case is not important enough to the sponsor to warrant their attention. A workflow whose sponsor cannot find twenty minutes to sign is a workflow the specialist should hold rather than ship — the sign-off is not a formality to be worked around, it is the mechanism by which accountability becomes mutual.

What they sign — the one-page business case with the eleven fields filled in, not a presentation deck that summarises the one-pager. The deck is a communication artefact for a meeting; the one-pager is the signing artefact for the file. When — BEFORE the workflow enters production, not after it has been running for two weeks. A business case signed after the workflow ships is a business case retrofitted to justify the specialist's own ship decision, which inverts the control relationship the sign-off was meant to install. The business case is re-signed at the first quarterly review from [chapter 07](07-quarterly-review-of-the-business-case.md), with any revisions to the net-impact number, the sensitivity band, or the retire criteria called out explicitly.

Why the sign-off matters — accountability flows both ways. The specialist takes responsibility for the measurement standing up to scrutiny; the sponsor takes responsibility for the business case holding up in their OWN leadership chain. A VP who signs the business case is a VP who has agreed to defend the number to their peer in finance, to their boss at the next leadership review, and to their team when the workflow's output is discussed in a staff meeting. Without the signature, the specialist is carrying the political weight of the workflow alone; with the signature, the sponsor carries their share.

A quick vignette on what to do when the sponsor refuses to sign: that refusal is a SIGNAL, not an obstacle. Either the business case is not yet defensible — the sponsor read it, probed it, found a weakness the specialist did not surface, and is asking for the weakness to be addressed before they put their name on it — OR the sponsor's expectations have not been surfaced and the business case is answering a question the sponsor did not ask. Either case, the response is the same: stop the promotion, iterate the business case against the sponsor's actual concern, and bring it back for sign-off. The response is NEVER to ship the workflow anyway and ask forgiveness; a workflow shipped without sponsor sign-off is a workflow whose first quarterly review becomes an interrogation rather than a review. The sponsor's willingness to sign IS the gate; working around the gate defeats its purpose.

## Worked example — a one-page business case

The worked example below carries the vendor-invoice triage workflow from [chapters 02](02-baseline-measurement-before-the-workflow-ships.md) and [03](03-post-automation-measurement-after-the-workflow-ships.md). The primary currency is cost avoidance (the AP team's deferred contractor hire), with cycle-time named in the appendix as a secondary currency the specialist does NOT headline. The baseline measured median triage at 7 minutes with p90 at 23 minutes across a two-week sample of 500 invoices; the post-automation measurement at Q+1 showed median at 1.5 minutes with p90 at 9 minutes against a weekly volume of about 250 invoices. All names are anonymised composites.

```markdown
# Business Case — vendor-invoice-triage v2.4.1

Owner: J. Doe, AI Workflow Specialist
Sponsor: M. Alvarez, VP Finance Operations
Trigger: webhook (ERP invoice-posted event)   Scope: tier-1 vendor invoices, AP team
Date: 2026-11-18    Next review: 2027-02-18

## Problem
The AP team processes approximately 250 tier-1 vendor invoices per week, and the Q4
growth plan assumed hiring a $120k contractor to absorb the 25% volume increase from
the three new vendor integrations landing in Q1. The team's capacity ceiling during
peak weeks has been a recurring source of month-end close delays.

## Measurement

Baseline (link: baseline-card-vendor-invoice-triage-v1.md):
- Median manual triage time: 7 minutes
- p90 manual triage time: 23 minutes
- Weekly volume: ~250 invoices

Post-automation at Q+1 (link: post-card-vendor-invoice-triage-v1.md):
- Median automated triage time: 1.5 minutes (78% reduction)
- p90 automated triage time: 9 minutes (61% reduction)
- Weekly volume: ~250 invoices, stable
- Exception-path rate: 12% (invoices routed to human review)

## Delta (primary currency: cost avoidance)

Headline: avoided the planned $120k Q1 contractor hire; the requisition has been
withdrawn (HR ticket HR-4421). The AP team is absorbing the 25% volume increase
within existing headcount.

Secondary (appendix only): cycle-time reduction of 78% median, 61% p90.

## Fully-loaded cost

| Line item                               | Monthly | Annualized |
|-----------------------------------------|---------|------------|
| Provider API ($18/day × 30)             |   $540  |   $6,480   |
| Platform license (prorated)             |   $600  |   $7,200   |
| Specialist build (60h/12mo × $120/h)    |   $600  |   $7,200   |
| Specialist maintenance (4h/mo × $120/h) |   $480  |   $5,760   |
| Human review labor (12% × 250 × 2min × $85/h) |   $225  |   $2,700   |
| Observability / trace cost (prorated)   |   $100  |   $1,200   |
| **Total**                               | **$2,545** | **$30,540** |

## Net impact

At expected volume of 250 invoices/week and assuming persistence through Q+4:
  Gross avoided cost: $120,000/yr contractor + $55,000/yr residual capacity = $175,000/yr
  Fully-loaded costs:  $30,540/yr
  Net:                 ~$145,000/yr

Sensitivity:
  At 80% of expected volume and no persistence past Q+2: ~$80,000/yr
  At 120% of expected volume and persistence through Q+4: ~$190,000/yr

## Risks and disclosed confounders
- p90 cycle-time remains high on the 12% exception path; this is disclosed on the
  post card and is NOT a cost-avoidance confounder but a cycle-time ceiling.
- The AP team hired one FTE during the measurement window for an unrelated
  reconciliation role; the saving is NOT attributed to that hire.
- The three new vendor integrations landing in Q1 are assumed to resemble existing
  tier-1 vendors; if their invoice shapes differ materially, the exception-path
  rate may rise and the cost-avoidance number will need re-measurement.

## Rollback and retire criteria
- Rollback plan: last-known-good tag v2.3.2 (sha c4e9088), per the mod-110 ch 03
  rollback discipline on this workflow.
- Retire trigger: if net annualized impact falls below $50,000 at any quarterly
  review, the workflow is retired and the AP team's capacity plan is re-evaluated.

## Re-measurement cadence
Next instrument run: 2027-02-15, same matched-pair methodology as the baseline
and post cards, same 200-invoice sample size. Owner: J. Doe.

## Signatures

Specialist: J. Doe              Date: 2026-11-18
Sponsor:    M. Alvarez          Date: __________
```

The example deliberately carries one honest weakness — p90 on the exception path is unchanged — on the business case rather than hiding it in the appendix. The sponsor who reads it knows the workflow has a ceiling and has agreed to live with it; the sponsor who DOES NOT know about the ceiling is the sponsor who will be surprised by it in a quarterly review, and the specialist's credibility is harder to rebuild than the ceiling was to disclose.

## Lane boundary

The specialist OWNS the per-workflow business case the sponsoring VP signs — one workflow, one sponsor, one eleven-field one-pager, one quarterly re-measurement cadence. That is the altitude this role operates at and it is a genuinely demanding altitude: the specialist is on the record for the measurement, on the record for the fully-loaded cost, on the record for the retire criteria, and on the record for the quarterly re-measurement that will either validate or retire the claim.

Two higher-level roles pick up where this role ends. `ai-augmented-team-manager` (higher, level 40, same AI Operations family) aggregates many of these per-workflow business cases into a team-level roll-up for a function-leadership scorecard — twenty workflows across the AP team and the customer-success team, aggregated into a function-scorecard the VP's boss consults. The aggregation discipline, the apples-to-apples normalization across workflows with different primary currencies, the reconciliation of fully-loaded cost across shared licenses and shared observability spend, and the function-scorecard presentation to the VP's own leader — those are the team-manager's lane, not the specialist's.

`ai-enablement-lead` (higher, level 45, same family) owns the ORGANISATION-wide ROI methodology that all these per-workflow business cases are expected to conform to — the standard fields on the one-pager, the standard confidence-band conventions, the standard retire-threshold policy, the standard quarterly-review cadence, the standard sponsor-sign-off mechanism. When the specialist looks at the eleven fields on the one-pager and wonders "why these eleven and not twelve or ten", the answer is that the enablement lead set the standard; the specialist's job is to CONFORM to the standard on this workflow, not to redesign the standard across the organisation.

The specialist does NOT author the organisation's ROI methodology, does NOT present the team-level roll-up to function leadership, and does NOT defend cross-function portfolio decisions ("should we invest in the next ten AP workflows or the next ten customer-success workflows"). A specialist who finds themselves asked to do any of those three things is being asked to operate above their altitude, and the correct response is to route the ask to the team manager (for team-level roll-up) or the enablement lead (for methodology), not to attempt the work at the wrong altitude.

## Chapter summary

- The baseline card from chapter 02 and the post card from chapter 03 are measurement artefacts; the business case is the translation into the sponsoring VP's language on a one-page signing document.
- A workflow pays back in one of four currencies — cycle-time, deflection, cost avoidance, revenue uplift — and the specialist picks ONE as the headline, chosen against the sponsor's scorecard rather than the specialist's measurement convenience.
- The one-page business case carries eleven fields: workflow identity, problem statement in the VP's language, baseline link, post link, delta in the primary currency with a sensitivity band, fully-loaded cost, net impact, risks and confounders, rollback and retire criteria, re-measurement cadence, and two signatures.
- Three anti-patterns kill the business case on contact: hours-times-rate "savings" that never hit the P&L, vendor case studies pasted in as supporting evidence, and ROI headlines above 200% without a sensitivity band.
- A business case survives quarterly review when the evidence is attached (not asserted), the methodology is named, the confounders are pre-disclosed, the re-measurement plan is concrete, and the retire criterion is specified before the workflow ships.
- The fully-loaded cost line carries six components — provider API, specialist build amortization, specialist maintenance, platform license, human review labor still in the loop, and observability / trace cost — and hiding any of them is a credibility hazard the first quarterly review will surface.
- The sponsoring VP signs in person; a delegate signature is not a sponsor sign-off; sign-off happens BEFORE production, not after; a sponsor refusal is a signal to iterate the business case, never to ship anyway.
- The specialist OWNS the per-workflow business case; `ai-augmented-team-manager` aggregates many of these into a team-level roll-up; `ai-enablement-lead` owns the organisation-wide ROI methodology the one-pager conforms to.
