# Chapter 05 — Aligning the workflow backlog with OKRs and KPIs

Chapters [02](02-baseline-manual-time-measurement.md), [03](03-post-automation-time-measurement.md), and [04](04-business-case-the-sponsoring-vp-signs.md) installed the measurement discipline for ONE workflow — how to baseline the manual process before it was automated, how to re-measure it after the workflow landed, and how to translate those numbers into a one-page business case that the sponsoring VP will sign and that the sponsor's finance partner will not pull apart on a careful read. The discipline is enough to defend a single workflow at a single review. It is NOT enough to run the role. The specialist's role is not to ship one workflow; it is to run a BACKLOG — to decide, every quarter, which of the candidate workflows the team's people have in their heads actually gets built next, which gets deferred, and which gets killed. A backlog in this role fills up fast — everyone on the team has a "wouldn't it be cool if the AI did X" idea by the time the specialist has shipped their second workflow — and the specialist who ships whatever is loudest, newest, or technically most interesting is the specialist whose first quarterly portfolio review goes very badly. The alignment discipline this chapter installs is what stands between the role and that outcome.

The alignment artefact is the WORKFLOW CHARTER. The charter is authored BEFORE build begins, is signed by the sponsor, and is chartered against exactly ONE OKR Key Result or ONE KPI (and ideally one of each — more on that below). The charter is one page and lives at the top of the backlog entry. It is the backlog's accountability unit — the thing the specialist points at when the team lead asks "why is this one ahead of that one", and the thing the sponsor reads when they are deciding whether their budget should underwrite the build. The charter is the artefact the baseline from chapter 02 is scoped against, the post-automation measurement from chapter 03 reports back into, and the business case from chapter 04 signs. The three measurement surfaces of this module and the charter are a matched set: the charter declares the promise, and chapters 02–04 pay it off (or notice when it has not been paid off). This chapter is about the promise.

## The "shiny workflow" failure mode

A specialist — call her A — spent her first six months in the role at a mid-sized distribution business shipping five workflows: a competitor-pricing summariser that scraped three public sources and wrote a Monday-morning email; a sales-call sentiment rollup that scored last week's customer calls and produced a dashboard; a vendor-onboarding document extractor that pulled key fields out of W-9s and insurance certificates; a shipment-ETA ambiguity flagger that parsed carrier emails and raised exceptions; and an internal-newsletter drafter that turned the company's weekly all-hands into a one-pager. Each workflow was technically correct. Each had a stakeholder who had asked for it. Each passed its goldset, went through pre-promotion checklist, and ran without incident for at least two months. From a mod-110 shippability perspective, A had a clean record.

None of the five had a charter. A had treated each build as a project — scoped, delivered, handed off — rather than as an obligation to a declared Key Result. When the team lead ran the Q3 portfolio review and the sponsoring VP of Operations joined for the first forty-five minutes, the sponsor's second question was: "which of these moved a number you can point me at?" A listed the five workflows, named what each did, cited rough hours-saved estimates the stakeholders had offered when she asked, and summed to "collectively, maybe thirty hours a week across the function". The sponsor's reply was quiet. "That's not what I asked. I asked which of these moved a number ON MY SCORECARD. I'm looking for one of three KRs on the quarter — vendor onboarding cycle time, order-to-cash cycle time, or the operations-NPS lift target. Which workflow was chartered against which?"

A had to answer "none of them individually — collectively we saved time". The sponsor heard a yes/no question answered with a maybe. He didn't push. He thanked A for the work, said the dashboards looked good, and left the review ten minutes early. The team lead continued the meeting. Nothing that followed in the meeting itself was hostile. What A didn't see for another four months was the second-order effect: the sponsor had been A's quiet advocate for a specialist-tier budget increase in the Q4 planning cycle, and that advocacy had gone soft the week after the review. The specialist-tier budget went to a different function. A's roadmap — three ambitious workflows she had been quietly staging — stalled at the "we'll revisit next quarter" line in the planning document, and stayed there for the fiscal year.

The failure mode has a name — SHIPPING THE SHINY WORKFLOW — and it is the single most common way a level-25 specialist burns a sponsor relationship in their first year. The specialist's instinct is to ship what they can ship, scope what they can scope, and trust that the aggregate of good work will translate into sponsor confidence. The sponsor's instinct is to look for specific numbers moving on their specific scorecard, because that is what their bonus, their budget defence, and their own quarterly review are measured against. The charter is the artefact that collapses the gap between the two instincts, by forcing the specialist to commit — before the build starts — to the specific number the workflow is being underwritten against.

## OKR vs KPI — a crisp definition

The alignment conversation runs on two artefact types that get conflated in casual usage, and the chapter pays off cleanly only if the specialist can separate them. OKRs and KPIs serve different functions, operate on different cadences, and bind the workflow to different kinds of promise. The specialist who treats "OKR" and "KPI" as synonyms will end up with workflows that over-index on change and leave the function's standing commitments silently exposed, or will over-index on defending steady-state metrics and miss the quarter's ambition entirely.

### OKRs

OKRs — Objectives and Key Results — are the quarterly cadence by which a function declares what it is attempting to CHANGE this quarter. An Objective is qualitative and aspirational ("Reduce vendor onboarding friction" / "Ship the fastest order-to-cash cycle in our segment" / "Rebuild operations-NPS with our top 50 wholesale customers"). Each Objective has three to five Key Results, each of which is quantitative, ambitious, and bounded in time ("Cut p90 vendor-to-first-PO time from 14 days to 7 days by end of Q3" / "Reduce vendor-onboarding-related support tickets by 40% by end of Q3" / "Raise operations-NPS from 32 to 48 among top-50 wholesale by end of Q3"). The Key Result is the quantified promise the function is making to the organisation for the quarter.

OKRs drive CHANGE. A Key Result that merely re-states the current operating level — "maintain p90 vendor-to-first-PO time at 14 days" — is not a Key Result; it is a standing commitment and belongs in the KPI set below. The reference material from Google's re:Work OKR guide is the usual canonical starting point for teams encountering the framework for the first time, and remains the source most team leads cite when the team is first installing an OKR cadence <!-- needs-research: confirm Google re:Work OKR guide is still current primary source at date of use and not deprecated in favour of a successor framework -->. A workflow chartered against an OKR Key Result is explicitly saying "we expect this workflow to move THIS specific number by THIS amount by the end of this quarter"; the end-of-quarter review is the moment the workflow is held to that promise.

### KPIs

KPIs — Key Performance Indicators — are the ongoing operational metrics the function is measured against regardless of the quarter. Contact-centre first-reply SLA, invoice-processing cost per invoice, lead-conversion rate, prior-authorisation turnaround time, same-day shipment rate, days sales outstanding — these are the metrics on the function's quarterly scorecard that do not reset at the start of each quarter and that the function's leadership expects to see held steady or improved regardless of which initiatives the team is attempting that quarter. KPIs guard against REGRESSION. A function that posts a brilliant OKR quarter while quietly letting its invoice-processing cost per invoice drift up by 30% has not had a brilliant quarter; it has traded a standing commitment for a quarterly win, and the function's leadership will notice.

A workflow chartered against a KPI is saying "this workflow either MOVES the KPI in the right direction OR, at the very minimum, does NOT move it in the wrong direction". The second half of that sentence matters. A workflow whose primary promise is against an OKR KR often has incidental effects on standing KPIs — a cycle-time-reduction workflow for vendor onboarding may incidentally change the cost per onboarding, the quality of extracted vendor data, or the exception rate downstream — and the KPI binding on the charter is what protects the function against the incidental effects turning into real regression that nobody was watching for.

### The interaction

OKRs drive change; KPIs guard against regression. A workflow should ideally connect to at least one of each: the OKR KR tells the specialist WHY they are shipping (what number the sponsor is underwriting the build against), and the KPI tells the specialist what they must NOT break (the standing metric the sponsor assumes the workflow will leave intact). A workflow chartered against only an OKR risks collateral damage on an un-named KPI that nobody was watching until the regression had been running for weeks; a workflow chartered only against a KPI risks being conservative when the team's quarterly ambition is actually to CHANGE the KPI rather than defend it, and the specialist ends up shipping a defensive workflow in a quarter that wanted an offensive one.

A rough test: if the specialist cannot name both the OKR KR the workflow is pushing on AND the KPI the workflow must not break, the charter is incomplete. Either the workflow is a pure defensive move (rare, and usually a sign the function has a different problem that a workflow will not fix) or the workflow is a pure offensive move with an unnamed blast radius (the common failure mode — and the one the second-order KPI binding is designed to prevent).

## The alignment conversation

The alignment conversation is a sequence the specialist walks for every candidate workflow BEFORE any build effort is committed. The sequence takes the candidate from "someone mentioned this at a meeting" to "chartered against a KR / KPI with a predicted magnitude, scored on the rubric, and ready to be ranked against other chartered candidates". The sequence is numbered because the order matters: the first two steps are information-gathering the specialist does once per quarter, and the next three are per-candidate steps the specialist runs each time a new idea arrives.

1. **Get the team's active OKRs for the quarter — in writing, not from memory, in the shared document the team's leader maintains.** The specialist does not reconstruct OKRs from "what the lead said at the last all-hands"; the specialist opens the canonical OKR document the lead publishes and reads the current quarter's Objectives and Key Results verbatim. If no canonical document exists, the specialist asks the lead to produce one — and if the lead cannot produce one, that is a signal the alignment conversation needs to happen with the lead first and with workflows second.
2. **Get the team's steady-state KPIs — the ones on the quarterly functional scorecard.** The scorecard the function's leadership reviews each quarter, the standing metrics on the dashboard the VP's team watches, the SLAs the function commits to. These too are in writing. If the function has no explicit scorecard — more common in a young function than a mature one — the specialist asks the sponsor to name the three to five metrics they would most notice regressing, and treats those as the de facto KPI set for this workflow's charter.
3. **For each candidate workflow in the backlog, name ONE OKR Key Result it moves AND the magnitude of movement predicted, OR one KPI it de-risks AND the magnitude of de-risking predicted.** Not "it should help with vendor onboarding"; "it should take the p90 vendor-to-first-PO time from 14 days to 10 days, which is 57% of the KR's declared movement from 14 to 7". The magnitude estimate is a reference-class forecast (see [chapter 06](06-reading-industry-benchmarks-critically.md)) — the specialist is not guessing; the specialist is naming a plausible, defensible number that the quarterly review can hold them to.
4. **Workflows that cannot answer step 3 go to a HOLDING PEN — not killed yet, but not chartered either — OR get killed outright if they cannot be rescued.** The holding pen is a parked list of "ideas that might be charterable with more work" that the specialist re-visits the next quarter when the OKRs change. The kill decision is reserved for ideas that structurally cannot be chartered against any plausible OKR / KPI the team will ever care about — an internal-newsletter drafter is not killable per se, but its charter will never bind to the team's three most load-bearing KRs and it goes to the parked list permanently until the team's priorities change.
5. **Within the surviving set, score for feasibility and time-to-value — prioritise.** The scoring rubric in the next section is the instrument. The ranking is the backlog's output. The specialist then goes into build on the top-ranked workflow and only the top-ranked workflow, with the next two ranked as "on deck".

The key discipline is that the alignment conversation happens BEFORE build. Retrofitting an OKR or KPI binding after the workflow ships is how specialists end up defending the workflow they wanted to build rather than the one the team needed. A retrofitted charter reads differently to a sponsor than a signed-in-advance charter — the magnitude claims look suspiciously well-fitted to the post-automation numbers, the KPI binding looks suspiciously permissive about what the workflow "didn't move", and the sponsor's analyst notices. The pre-build charter commits the specialist to a number; the post-build charter is the specialist shopping for a number that fits what the workflow actually did.

## The scoring rubric

Once the alignment conversation has produced a charterable candidate, the five-dimension rubric turns the candidate into a score that can be ranked against other candidates. Each dimension is rated 1 to 5. Dimension 1 — strategic fit — is the gating dimension; the other four dimensions discriminate among candidates that have already cleared the strategic-fit bar.

| Dimension | 1 (weak) | 3 (adequate) | 5 (strong) |
| --- | --- | --- | --- |
| **1. Strategic fit** (does it move a declared OKR KR or defend a declared KPI) | no named KR / KPI; the charter is "it'll probably help somehow" | named KR / KPI but modest predicted movement (< 10% of the KR's declared movement, or de-risks a KPI without changing its central tendency) | named KR / KPI with material predicted movement (≥ 25% of the KR's declared movement, or materially shifts a KPI the sponsor watches) |
| **2. Expected impact magnitude** (absolute size of the shift in the sponsor's chosen currency) | marginal — hundreds of dollars or a handful of staff hours per quarter | meaningful at team scale — tens of thousands of dollars or a quarter-FTE of reclaimed capacity per quarter | moves the functional scorecard — six figures per quarter or a full-FTE equivalent |
| **3. Feasibility within lane** (can the specialist ship it without routing out of lane) | needs routing to `ai-eval-engineer`, `agent-platform-engineer`, or `ai-infra-security` to complete; multi-lane coordination is on the critical path | some external lane dependencies but manageable with one touchpoint per lane and the artefact pack from the relevant lane-boundary chapter already prepared | fully within specialist's lane; no external lane handoff needed to ship |
| **4. Time-to-value** (how long from build-start to measurable impact on the KR / KPI) | > 6 months to measurable impact — the quarter will end before the workflow can be held to its charter | 1–3 months to measurable impact — the workflow lands and reports back within one quarterly cycle | < 1 month to measurable impact — the workflow lands this quarter, is measured this quarter, and reports into the same quarterly review the charter was signed at |
| **5. Risk** (data sensitivity, cost envelope, revocation cost) | high — sensitive data categories, hard-to-revoke integration, cross-system writes, or a cost envelope that strains the sponsor's budget before savings land | moderate — contained and reversible; a single system touchpoint, read-dominant access, bounded cost | low — contained, reversible, low-stakes; a workflow that can be retired in a single afternoon with no residual exposure |

Total out of 25. Cutoff is roughly 15 — below that, the candidate is a parked-list entry rather than a buildable charter. The real test is whether dimension 1 scores at least a 3. A high-total workflow that scores a 1 on strategic fit is the definitional SHINY WORKFLOW — it may be feasible, cheap, fast, and safe, but it is not chartered against anything the sponsor is being measured on, and shipping it is the specific trap A fell into with her five-workflow portfolio. Kill the shiny workflow even when the other four dimensions are perfect; the backlog is too scarce a resource to spend on workflows that will not matter at the quarterly review.

A corollary: dimension 3 (feasibility within lane) scoring a 1 is NOT an automatic kill, but it IS a signal that the specialist should prepare the lane-handoff artefact pack from the relevant lane-boundary chapter (`mod-109` [ch 07](../mod-109-workflow-guardrails-and-data-governance/07-lane-boundaries-ai-risk-engineer-and-ai-infra-security.md) for `ai-infra-security`, `mod-110` [ch 07](../mod-110-workflow-deployment-and-lifecycle/07-lane-boundary-ai-eval-engineer.md) for `ai-eval-engineer`, mod-111 [ch 08](08-lane-boundaries-ai-augmented-team-manager-and-ai-enablement-lead.md) for the upward lanes) BEFORE the charter is signed. Routing out of lane is cheap when the specialist arrives with a prepared pack and expensive when they arrive mid-build with no artefacts.

## Kill criteria for a workflow that does not align

A charter without kill criteria is a one-way commitment. The specialist who signs a charter promising to move p90 vendor-to-first-PO time from 14 days to 10 days has implicitly also committed to recognising, at some bounded time, that the workflow did NOT move the number and should be retired or re-scoped. Kill criteria are the explicit second half of that commitment. They are named at charter signing, not retrofitted when the workflow underperforms. There are three disciplines around kill criteria.

- **Named BEFORE build begins — not retrofitted after the workflow underperforms.** The specialist who writes the kill criteria into the charter during the alignment conversation is making a credible pre-commitment to themselves and to the sponsor. The specialist who writes the kill criteria after a bad quarterly review has already lost the sponsor's trust: the sponsor reads the post-hoc criteria as "the specialist is now trying to save face by setting a bar the workflow has just cleared". The timing of the criteria is itself an evidence artefact. A charter dated six weeks before launch with kill criteria legible on the page is a professional's charter; a charter whose kill criteria appear only in the post-review retrospective is a reputation-salvage document.
- **Specific — bounded number, bounded time, bounded condition.** "If the workflow doesn't work well, we'll retire it" is not a kill criterion; "if after 8 weeks of steady-state operation the deflection rate is below 10% AND the p90 cycle time has not reduced by at least 20% from the chapter-02 baseline, we retire the workflow and route the volume back to the manual process" is a kill criterion. The specificity matters because production is messy: a workflow may deflect 40% of its inputs but at a cost higher than the manual equivalent, or may hit its cycle-time target on the median while catastrophically missing it on the p90 tail where the pain actually lives. The criterion names the specific numbers the specialist will check, the specific window, and the specific action if the criterion fires.
- **Graceful — the retire plan lives alongside the launch plan.** The specialist practices the retire BEFORE launch; the retire is not an afterthought. See `mod-110` [chapter 05](../mod-110-workflow-deployment-and-lifecycle/05-workflow-runbook-authoring.md) for the runbook section that pre-stages the retire — the triggers disabled, scheduled runs cleared, non-human identity revoked, policy card archived — and `mod-109` [chapter 04](../mod-109-workflow-guardrails-and-data-governance/04-non-human-identity-and-secrets.md) for the non-human-identity revocation path that is part of a clean retire. A workflow whose retire path has been practiced during staging is a workflow whose kill criterion can be enforced without a crisis; a workflow whose retire path exists only as a paragraph in a charter is a workflow that will keep running past its kill date because nobody wants to figure out how to stop it on a Thursday afternoon.

## The workflow charter

The charter is a one-page artefact that sits at the top of the backlog entry for the workflow. Every ranked backlog item has a charter; every unchartered idea sits in the holding pen (named earlier). The canonical location for the charter is the same canonical location the pre-promotion checklist from `mod-110` [chapter 06](../mod-110-workflow-deployment-and-lifecycle/06-pre-promotion-change-checklist.md) lives — Git-backed repository, platform-native field, or shared-document entry, named at workflow intake and never duplicated.

The markdown skeleton below is the minimum field set. The fields are not ornamental; each one is a commitment the specialist is making at charter signing, and each is auditable at the quarterly review from [chapter 07](07-quarterly-stakeholder-review.md).

```markdown
# Workflow Charter — <workflow name>

## Linked OKR Key Result
<Full text of the KR, the baseline number for the KR as of today, the KR's target number for end of quarter, the magnitude of movement this workflow is predicted to contribute>

## Linked KPI (the metric this workflow must not break)
<Full name of the KPI, current baseline, floor below which the workflow is considered to have regressed the KPI>

## Sponsor
<Name, role>. Signs the charter. Signs the business case from chapter 04. Signs the quarterly review.

## Specialist
<Name, role>. Owns the charter end-to-end — baseline measurement, build, post-automation measurement, retire decision.

## Primary users
<Named team, function, or cohort whose process the workflow replaces or augments>

## Primary business-case currency (from chapter 04)
<Loaded-cost dollars / headcount-equivalent / reclaimed capacity for named higher-value work — one denomination, chosen with the sponsor>

## Success threshold
<The specific number the workflow must post to count as having moved the needle — cited against the KR target AND the KPI floor>

## Kill threshold
<The specific number the workflow must post to trigger retire — cited against the KR target AND the KPI floor, with the measurement window>

## Review cadence
<Default: quarterly, via chapter 07. Named exceptions for workflows on faster or slower cycles>

## Scoring (the five-dimension rubric)
- Strategic fit: <1–5>  — <one-line defence>
- Expected impact magnitude: <1–5> — <one-line defence>
- Feasibility within lane: <1–5> — <one-line defence>
- Time-to-value: <1–5> — <one-line defence>
- Risk: <1–5> — <one-line defence>
Total: <sum>/25

## Charter date and signatures
Charter signed: <YYYY-MM-DD>
Specialist: <signature>
Sponsor: <signature>
```

A filled-in example for a vendor-invoice triage workflow at a composite distribution business:

```markdown
# Workflow Charter — vendor-invoice-triage-workflow

## Linked OKR Key Result
"Reduce AP median cycle time from 7 minutes to 3 minutes by end of Q3" (Objective: "Modernise AP intake"). Baseline today: 7 min median cycle time per invoice. Target: 3 min median by end of Q3. Predicted contribution from this workflow: 4-min reduction on the median, i.e. the full movement — the workflow is the sole intervention sponsored to move this KR.

## Linked KPI (the metric this workflow must not break)
"AP operating cost per invoice". Current baseline: $3.80 per invoice (finance-partner published, Q2 close). Floor: cost per invoice must remain ≤ $3.80 at every quarterly review; a cost-per-invoice reading above $3.80 is treated as a regression and triggers a review of the workflow's envelope.

## Sponsor
VP, Finance Operations — <composite name>. Signs the charter, business case, and quarterly review.

## Specialist
<composite name>, level-25 AI Workflow Specialist. Owns the charter end-to-end.

## Primary users
AP processing team (6 FTE), with escalations to AP supervisor on exception cases.

## Primary business-case currency (from chapter 04)
Cycle-time reduction (hours reclaimed per week) PLUS cost avoidance (operating cost per invoice held at or below baseline despite rising invoice volume). Two-denomination currency chosen with the sponsor because the KR is cycle-time and the KPI is cost-per-invoice; the business case denominates in the union.

## Success threshold
Post-automation median cycle time ≤ 3 min AND operating cost per invoice ≤ $3.80. Measured over 4 weeks of steady-state operation, after a 2-week stabilisation window post-launch. Both conditions must hold.

## Kill threshold
Post-automation median cycle time > 5 min at any quarterly review (i.e. the workflow failed to close more than half the gap between the 7-min baseline and the 3-min target) OR operating cost per invoice > $4.20 at any quarterly review (i.e. the KPI has regressed more than 10% from baseline). Either condition triggers retire; the retire plan (runbook retire path, non-human identity revocation, policy card archival) is in `runbooks/vendor-invoice-triage-workflow.md`.

## Review cadence
Quarterly, via chapter 07.

## Scoring (the five-dimension rubric)
- Strategic fit: 5 — chartered against a sponsor KR with full predicted movement
- Expected impact magnitude: 5 — low-six-figures per quarter in reclaimed capacity across the AP team
- Feasibility within lane: 4 — `ai-infra-security` touchpoint on the AP mailbox credential scope, pack prepared; otherwise fully in lane
- Time-to-value: 5 — build is 4 weeks; measurement window is 6 weeks post-launch; reports back inside the chartering quarter
- Risk: 3 — AP data is business-confidential but not regulated PHI / PCI; cost envelope is bounded; retire is a single-afternoon operation on a documented runbook
Total: 22/25

## Charter date and signatures
Charter signed: 2026-06-14
Specialist: <composite name>
Sponsor: <composite name>, VP Finance Operations
```

The filled-in charter is readable, auditable, and commits the specialist to specific numbers. The sponsor can hold the specialist to the success threshold at the end of Q3 and knows what the kill threshold is; the specialist can defend the charter's build sequence (this one scored 22, these other three scored 18, 14, and 11) without needing to improvise.

## Anti-patterns

The alignment discipline described above is straightforward in theory and routinely corrupted in practice by four named anti-patterns. Each is worth watching for in the specialist's own workflow queue, because each is seductive in the moment and expensive at the quarterly review.

- **"This workflow is infrastructure, it doesn't need an OKR."** A specialist proposes a cross-cutting utility — a shared document-chunking layer, a canonical identity-mapping service, a reusable PII-redaction wrapper — and argues the utility is "infrastructure" and therefore outside the OKR / KPI frame. The problem is that a workflow nobody is watching a number against is a workflow whose budget is first to be cut when the function tightens. Infrastructure workflows need charters too; the charter may bind to a META-KPI (platform reuse count, specialist-hours-saved-per-workflow-built-on-the-utility, incident-rate reduction on the utility's consumers) but it must bind to something. The specialist who accepts the "infrastructure doesn't need a charter" argument is the specialist whose infrastructure gets retired when the sponsor cannot find it on the scorecard.
- **OKRs retrofitted after the workflow ships.** The specialist builds the workflow against a loose intuition, the quarterly review asks what KR it moved, and the specialist retrofits a KR binding at review time. The sponsor sees through this — the magnitude claim looks suspiciously well-calibrated to the post-automation numbers, the KPI binding is permissive about everything the workflow didn't move, and the specialist is now on the back foot defending a charter they clearly authored last week rather than last quarter. The retrofitted charter is one of the two or three artefact signatures the sponsor's finance partner is specifically trained to recognise, and it costs the specialist disproportionately against future proposals.
- **Choosing an OKR that the workflow cannot actually move at the magnitude claimed.** The specialist charters the workflow against an attractive KR to make the charter look strong, without a defensible reference-class forecast (see [chapter 06](06-reading-industry-benchmarks-critically.md)) that the workflow's predicted movement is actually in reach. The Q+1 review surfaces the gap painfully — the KR moved 5% of the way the workflow was chartered to move it, the sponsor reads this as "the specialist over-promised" rather than "the workflow was a noble attempt", and the specialist's FORWARD business cases get discounted against the recorded miss. This anti-pattern is particularly common in a specialist's first year, when the instinct is to charter against the loudest KR on the board rather than against the KR the workflow has a defensible path to move.
- **The "portfolio" of 15 workflows each nominally tied to a different OKR.** The specialist splits attention across fifteen chartered workflows in a quarter rather than three, each with a plausible KR binding and a plausible scoring result. The result is fifteen under-defended workflows — none baselined properly, none measured properly post-automation, none with a clean charter the sponsor can read — and a specialist who is shipping BREADTH to avoid the hard conversation about which three actually move the needle. The hard conversation is the alignment conversation; a specialist running fifteen workflows in a quarter has structurally avoided it. The remedy is the hardest of the four: cull the backlog to three, defend the cull to the sponsor, and accept that the quarterly review will feature three defended workflows rather than fifteen name-dropped ones. The three-defended review goes better in every dimension that matters to the sponsor.

## Lane boundary

The specialist OWNS workflow-level alignment — ONE workflow, ONE chartered KR / KPI, scored on the five-dimension rubric, signed by one sponsor, retired against a pre-committed kill threshold. The charter artefact is the specialist's authority, and the alignment conversation around a single candidate workflow is the specialist's lane end-to-end.

`ai-augmented-team-manager` (higher, level 40, AI Enablement family) owns the TEAM-LEVEL portfolio across workflows and the capacity model that balances workflow candidates against the team's total available specialist-time. When the specialist's team has more candidate charters than the specialist's capacity can build, the team manager is the role that decides which three of five charters make the cut this quarter and which two slip to next quarter or to another specialist. The team manager also owns the capacity-shift narrative at team scale — how many net hours the team is reclaiming across all its workflows, how that reclaimed capacity is being redeployed, and what the team's hiring posture is against the next fiscal year's forecast. The specialist arrives at the team manager's portfolio conversation with their charters and their rubric scores; the specialist does NOT arbitrate between their own charter and a peer specialist's charter at team scale, and does NOT publish the team's quarterly portfolio decision upward.

`ai-enablement-lead` (higher, level 45, AI Enablement family) owns PROGRAM-LEVEL portfolio governance — which functions get enablement budget, which workflows span functions (and therefore cannot be chartered to any single team's OKRs), which platforms the organisation standardises on, and the executive brief that lands on the CEO's desk once a quarter. The enablement lead's portfolio spans every team's charter stack and makes the trade-offs the team manager cannot see — one team's $300K quarterly savings against another team's compliance-regularisation workflow that makes no revenue case but closes an audit finding. The specialist does NOT decide cross-function portfolio allocation; the specialist does NOT publish the team's roadmap to functional leadership; the specialist does NOT defend the program's ROI against the finance organisation's hurdle rate. Those routes to the team manager and the enablement lead respectively, and are named in full in [chapter 08](08-lane-boundaries-ai-augmented-team-manager-and-ai-enablement-lead.md).

The level-25 specialist's charter is the workflow charter. The team manager's charter is the team's portfolio. The enablement lead's charter is the program's portfolio. The three nested altitudes are complementary, not competitive — a specialist's cleanly-aligned workflow charter is what the team manager needs to build the team portfolio from, and clean team portfolios are what the enablement lead needs to build the program view from. The specialist who runs the alignment discipline well is the specialist whose upward conversations with the team manager get sharper every quarter, because the manager is receiving charters they can act on rather than ideas they need to re-shape.

## Chapter summary

- The specialist does not run one workflow; the specialist runs a backlog. Without alignment discipline, the backlog defaults to the loudest sponsor, the shiniest workflow, or the technically most interesting idea — and the quarterly review discovers that none of it moved a number the sponsor was measured against.
- OKRs drive change; KPIs guard against regression. A workflow charter should ideally bind to at least one of each — the OKR Key Result tells the specialist WHY they ship, the KPI tells them what they must NOT break.
- The alignment conversation runs BEFORE build: name the team's current OKRs and KPIs in writing, predict the magnitude of each candidate's contribution, send un-chartered ideas to the holding pen, and rank the survivors on the five-dimension rubric.
- The scoring rubric weights strategic fit as the gating dimension — a high-total workflow with a weak strategic-fit score is a shiny workflow, and shipping it burns backlog attention the specialist cannot afford.
- Kill criteria are named at charter signing, not retrofitted at the review — specific numbers, bounded windows, with a retire path that has been practiced BEFORE launch (runbook retire from `mod-110` ch 05, non-human identity revocation from `mod-109` ch 04).
- The workflow charter is the one-page artefact that sits at the top of the backlog entry — linked KR, linked KPI, sponsor, specialist, primary currency, success threshold, kill threshold, scoring, dated signatures. It is the backlog's accountability unit.
- Four named anti-patterns corrupt alignment: "infrastructure doesn't need an OKR", retrofitted OKRs, over-ambitious KR choices the workflow cannot actually move, and the fifteen-workflow portfolio that ships breadth to avoid the hard cull conversation.
- The specialist OWNS workflow-scope alignment; `ai-augmented-team-manager` owns team-level portfolio balancing; `ai-enablement-lead` owns program-level portfolio governance. The three altitudes are nested, not competitive — a cleanly-aligned charter at the workflow altitude is what makes the manager's portfolio conversation possible.
