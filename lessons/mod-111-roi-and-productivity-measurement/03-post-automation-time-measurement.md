# Chapter 03 — Post-automation time measurement: the matched-pair that turns a dashboard into an ROI story

[Chapter 02](02-baseline-measurement.md) walked out with a baseline card the specialist signed in their own name — a declared task boundary, a declared measurement instrument, a declared sample window, a median and a p90 recorded against N observations over a stated number of days, and a confounder disclosure that named the one or two factors the baseline could not control for. That card is now a CONTRACT. The entire logic of this module — the business case the VP signs in [chapter 04](04-business-case.md), the backlog alignment in [chapter 05](05-backlog-alignment.md), the quarterly review the sponsoring stakeholder consumes in [chapter 07](07-quarterly-review.md) — rests on the specialist's ability to produce a matching POST-automation card under the same discipline, against the same contract, four to six weeks after the workflow is live. Without the matched pair, the orchestration platform's own dashboard is the only evidence anyone has that the workflow produced value, and that dashboard cannot tell the ROI story. It can tell the specialist that the automation ran in 12 seconds. It CANNOT tell the specialist whether the human time around the automation — the preparation before the trigger fires, the review of the drafted output, the correction when the output is wrong, the downstream handoff to the system that consumes the result — actually went down. The claim "we automated it, so humans don't do that work anymore" is almost always partially false in ways that matter to the budget owner. This chapter installs the matched-pair discipline that turns the automation dashboard into an ROI story a stakeholder can defend at quarterly review without the specialist in the room.

## The matched-pair discipline

Matched-pair measurement is the one-sentence rule on which the rest of the chapter hangs: the post-automation measurement uses the SAME task definition as the baseline, the SAME team, the SAME seasonality window, and the SAME instrument. The baseline card from chapter 02 is the contract — the specialist does not move the goalposts to make the automation look better, and the specialist does not shrink the task boundary to exclude the parts of the work that didn't automate well. A delta is only credible when it was measured against something that genuinely could be measured the same way again.

The four "sames" are not interchangeable. Each one closes a specific channel through which an unscrupulous (or merely unobservant) specialist would otherwise inflate the number.

- **Same task definition.** The baseline card from chapter 02 declared where the task started and where it ended — e.g. "vendor invoice triage: from the moment an invoice email lands in the shared mailbox to the moment the vendor-master record, GL code, and approval route are populated in the downstream accounting system". The post-automation measurement runs over the same boundary. A specialist who silently redefines the task to end at "the moment the workflow emits a draft" has not measured post-automation time — they have measured a smaller task.
- **Same team.** Baseline-time on a seasoned accounts-payable clerk is not comparable to post-automation time on a new hire who has never done the task without the workflow. The population of observed humans is held constant where possible, and the deltas against new-hire time are reported SEPARATELY on the card.
- **Same seasonality window.** A workflow measured against a Q4 baseline and a Q2 post-automation reading has swapped out the organisation's natural volume and complexity cycle. For workflows with strong annual rhythm, the matched pair is same-quarter-year-over-year, OR the seasonal delta is declared explicitly and discounted.
- **Same instrument.** Baseline measured via timer-stamped case logs cannot be compared to post-automation measured via the orchestration platform's own execution-duration metric. The instruments do not agree on what they are timing. The specialist uses the SAME instrument that the baseline card declared — the same stopwatch protocol, the same observer-timed sample, the same timestamped-handoff log in the upstream system — and if the original instrument is no longer available, the specialist runs BOTH the new instrument and a bridging measurement under the old one until the two agree.

### When the task legitimately reshapes

Sometimes the automation genuinely changes the shape of the task — the workflow adds a step that didn't exist before (e.g. an automatic compliance check), or removes a step (e.g. a manual enrichment step the workflow does inline), or compresses a multi-hop process into one. The matched-pair discipline does not forbid this; it demands that the shift is NAMED on the post-automation card, the delta is reported against BOTH boundaries, and the stakeholder reads both. The post card has an explicit "task-boundary delta" section, the specialist lands a one-line diff — "post card adds step 7 (compliance pre-check) which was handled by a separate weekly batch job before launch" — and the two deltas (new-boundary saving, old-boundary saving) are reported side by side. The VP who signs the business case in [chapter 04](04-business-case.md) reads both numbers and chooses which one to internalise; the specialist does not choose for them.

A specialist who silently reshapes the task and reports only the favourable boundary has committed the most common post-automation measurement fraud. It is almost never deliberate; it is the natural consequence of forgetting that the baseline card was a contract.

## When to re-measure

The second rule after "matched-pair" is "declared re-measurement date". The specialist does not measure post-automation time whenever it is convenient, and does not measure it from the workflow's own execution log alone. The measurement window is four to six weeks after launch, declared on the baseline card at launch, and kept to within a few business days.

The 4-6 week window is not folklore. It is the span inside which two competing forces land in balance.

- **Earlier than four weeks** the measurement captures ramp-up noise. In the first few weeks after any launch — the period common industry "hypercare" guidance pitches at roughly 2–4 weeks for standard rollouts and 6–8 weeks for complex ones, though the peer-reviewed learning-curve literature from Wright (1936) onward treats ramp-up as a function of cumulative experience rather than calendar time and documents wide variation by workflow kind — the humans who do the task are learning the workflow. They are over-checking its output because they don't trust it yet, they are routing exceptions through longer-than-necessary paths because the exception paths aren't documented, they are periodically re-running the workflow because they got the input format slightly wrong. A measurement taken at week two will show post-automation time that is HIGHER than the baseline, which is a true signal about ramp-up but a false signal about steady-state.
- **Later than six weeks** the organisation's memory of the baseline has decayed. The humans who did the task at baseline have shifted their habits — they have reinvested the saved time in other work, forgotten what the baseline felt like, started treating the new workflow as the normal way the task is done. Confounders start accumulating: new hires joined, policies changed, volume shifted. The longer the specialist waits, the harder it becomes to isolate the workflow's contribution from everything else that changed.

The specialist declares the re-measurement date on the baseline card at launch — "post-automation re-measurement window: 2026-05-20 to 2026-05-26" — and runs the measurement on that window. It is the same discipline as the declared rollback plan from `[mod-110 ch 03](../mod-110-workflow-deployment-and-lifecycle/03-workflow-and-prompt-versioning-rollback-and-release-notes.md)`: a declaration BEFORE the event is cheap, principled, and resistant to the organisational temptation to defer or skip the measurement when the launch is noisy.

### Do not infer post-automation time from the execution log alone

The orchestration platform's own execution-duration metric — the "this workflow ran in 12.4 seconds" number on the dashboard — is NOT a post-automation time measurement. It is a measurement of the AUTOMATED STEP ONLY. The human time around the automation is invisible to it. A workflow that drafts in 12 seconds but is manually reviewed in 5 minutes has 5 minutes 12 seconds of per-instance human-plus-machine time, not 12 seconds. The specialist who reports the 12 seconds as post-automation time is either reporting a measurement artefact (see "Time disappeared" below) or has not understood the task boundary the baseline card declared. The execution log is one input to the measurement — see step 3 of the audit protocol — but it is NEVER the measurement itself.

## The three categories of time change

Here is the central framing the rest of this chapter rotates around: the delta between baseline time and post-automation time is NOT one number. It is three numbers plus a confounder disclosure, and every post-automation measurement decomposes the gross delta into three categories — time saved, time shifted, time disappeared. The decomposition is what distinguishes a credible ROI story from a plausible-sounding one that will fail the quarterly review.

### 1. Time SAVED

Time saved is the work that truly disappeared. The humans who used to do that part of the task do not do it anymore — they spend that time on other work or on recovered margin. Time saved is the category every stakeholder wants to hear about, and it is the category most often overstated because every other category is EASIER to class as "saved" than to class honestly.

The verification is not statistical; it is anthropological. The specialist INTERVIEWS the humans who used to do the task — three to five people, ten minutes each — and asks one question: "what are you doing with the time that used to go to this task?". The acceptable answers are concrete other work ("I'm doing vendor master-data cleanup that was always on the backlog"), concrete recovered margin ("we're finishing the Friday close earlier"), or a declared re-investment path ("my manager reallocated me to the new procurement workflow"). The UNACCEPTABLE answer is "I'm doing the same task, just differently" or "I'm spending the time checking what the workflow did". The former is not time saved — it is time SHIFTED and belongs in category 2. The latter is not time saved — it is review time, which the specialist must explicitly net against the baseline.

A specialist who does not run the interview has not verified time saved; they have ASSUMED it. The assumption is almost always partly wrong, and the parts that are wrong are the parts a quarterly review surfaces first.

### 2. Time SHIFTED

Time shifted is work that moved to a different person, a different step, or a different time of day. It is NOT time saved, no matter how often it is reported that way. The most common shift pattern on an AI workflow is this: the workflow drafts the output, and humans now REVIEW the draft. The task has moved from authoring to reviewing. Whether that is a net win is an empirical question — review may be faster than authoring, or slower, or roughly equivalent. The specialist MUST measure the review time against the baseline's full task time, and report the net delta, not the gross one.

Three sub-patterns under time-shifted, each with its own failure mode:

- **Author-to-reviewer shift.** The dominant pattern on LLM-first workflows. The baseline measured time to draft; the post measurement measures time to review-the-draft. If review is 30% of baseline time, the net saving is 70% — but only if the reviewer is at the same seniority level as the original author. A workflow that shifted the task from a junior author to a senior reviewer may look like a time saving on the clock and feel like a cost INCREASE on the payroll.
- **Peak-to-batch shift.** The workflow runs overnight on a batch of inputs that humans used to process in real time during the day. The clock-time per instance may be lower, but the business impact may be higher if the downstream consumer needed the real-time response. The specialist reports both the per-instance saving and the throughput-latency change.
- **Primary-to-exception shift.** The workflow handles the easy cases and routes the hard ones to a human, when before a human handled every case start-to-finish. The MEDIAN time per case drops dramatically because the median case is now fully automated; the P90 time per case may be unchanged or WORSE because the exception path is longer than the original end-to-end process. A specialist who reports only the median has hidden the p90 story the stakeholder needs to hear.

The honest post-automation card reports the full baseline-to-review-time delta as "shifted" and separately notes the net result. "Draft + review" that nets out positive is a win; "draft + review" that nets negative is a wash dressed up as automation, and the specialist who reports it as a win will not survive the first quarterly review that asks the humans how they actually spend their day.

### 3. Time DISAPPEARED (measurement-wise)

Time disappeared is the category that does not exist on the specialist's clock but exists on the stakeholder's reality: time that fell out of the measurement window because the workflow itself redefined where the measurement starts and ends. It is NOT a saving. It is a measurement artefact. The specialist who reports disappeared time as savings is lying to their stakeholder — not maliciously, usually, but in a way the stakeholder will catch at quarterly review.

The dominant pattern looks like this. The baseline measurement captured end-to-end wall clock from the moment the input landed in the shared mailbox to the moment the downstream system wrote the final record — call it the "mailbox-to-write" window. Post-launch, the workflow dashboard measures from the moment the input is dropped into the workflow's trigger queue to the moment the platform's API call returns a 200 response — call it the "queue-to-200" window. The queue-to-200 window silently EXCLUDES several things:

- The minutes between the email landing and someone (or something) deciding to drop it into the workflow's queue.
- The human review that still happens on the workflow's draft before the specialist considers the instance "complete".
- Any downstream processing between the workflow's 200 response and the actual record appearing in the accounting system.
- Any exception-path handling that routed around the workflow entirely but still counts as a case the business processed.

A workflow that automated the mailbox-to-write task with a true saving of 60% might, under queue-to-200 measurement, look like it saved 97%. The 37-point gap is pure measurement artefact. The specialist who reports 97% is not reporting a saving — they are reporting a shrunken measurement window.

The rule: if the measurement window shrunk because the workflow decided for itself when an instance started and ended, the time that fell out of the window is NOT saved. It is disappeared. It gets disclosed. The post-automation card names the window delta, reports what fell out of the window, and either (a) measures it separately and classes it as shifted, or (b) declares it explicitly as un-measured and refuses to count it as saved. The specialist does both, in that order of preference.

A specialist who reports disappeared time as saved time will be caught at quarterly review — because a downstream partner will say "but humans still handle the first five minutes and the last ten minutes", because a budget owner will notice headcount didn't shift the way the savings math predicted, because an auditor will look at the trace surface from `[mod-108 ch 02](../mod-108-workflow-observability-and-evaluation)` and see that the workflow only ran on 60% of the cases that counted as "processed" in the baseline. Disclose up front; disclose on the card.

## Confounders to control for

The post-automation measurement runs against a world that did not stand still while the workflow was being built. Several forces conspire to make the four-to-six-week number look better (or worse) than the workflow actually earned, and the specialist's job is to name the confounders on the card so the delta is interpretable.

- **New hires.** New team members are slower than seasoned staff. If the automation launched at the same time as a cohort of new hires joined — or if seasoned staff left during the measurement window — the comparison is corrupted on the staffing side. The specialist pulls the roster at baseline and at post, flags the delta, and either excludes the new hires from the measurement sample or reports two numbers (seasoned-only post-automation vs full-population post-automation).
- **Policy changes mid-window.** The finance team changed what counts as "complete" on an invoice triage — adding a requirement for a two-way match that didn't exist before, or removing a dual-approval step that used to be mandatory. The task shape itself is different at the two endpoints. The specialist names the policy delta on the card and discounts the relevant part of the measurement.
- **Volume shifts.** Automation is often shipped alongside a volume spike that made the manual process break — the department is doing more of this task because the business grew, or because a new product line onboarded, or because a backlog cleared. The workflow may not be the cause of the time-per-instance change; some portion of the delta is just scale economies the organisation would have earned without automation. The specialist reports volume at baseline and at post, and if the ratio has moved sharply, discloses the confounder.
- **Parallel initiatives.** The procurement team renegotiated a contract that shortened the invoice-cycle on 40% of vendor traffic; the IT team upgraded the ERP system and the write-back step is now 30 seconds faster regardless of the workflow. These initiatives have NOTHING to do with the AI workflow but will show up in the delta if the specialist is not careful. The specialist interviews adjacent teams during the measurement window and lands parallel-initiative disclosures on the card.
- **Seasonal effects.** Q4 is slower than Q2 in most knowledge-work processes because volume rises and attention is split; Q3 is slower in others because staff is on holiday. The specialist measures same-quarter-year-over-year where possible, or declares the seasonal delta against a published cycle. The confounder is particularly severe on workflows that touched month-end or quarter-end processes, where a two-week measurement window in the wrong part of the month will tell the specialist nothing.
- **The "fully automated but humans still check every row" anti-pattern.** This is the confounder the specialist most often creates for themselves. The workflow ships; the team declares it fully automated; the humans quietly start spot-checking every single output because trust has not yet built; the human time per instance is still meaningful, just not accounted for anywhere. The review time counts AGAINST the automation, in category 2 (time shifted). The audit protocol below exists in part to surface this pattern.

## The "did we actually save time" audit protocol

A specialist with a declared re-measurement window and a signed baseline card runs the following five-step walk at the four-to-six-week mark. The order is deliberate — cheap verifications fail first, expensive verifications fail against a workflow whose cheap problems are already understood.

1. **Re-run the baseline instrument against the new process.** Same instrument, same sample size, same observer, same window. The output is a post-automation median and p90 plus an N and a window declaration. This step is non-negotiable; it is what makes the measurement matched-pair rather than inferred.
2. **Interview three to five people who used to do the task.** Ten minutes each. One question: what are you doing with the time that used to go to this task? The output is a short qualitative note on the card — three bullets on what the saved time was reinvested in, or an honest disclosure that the humans report "I still do the same task, just differently". This step is what distinguishes time saved from time shifted.
3. **Pull the trace surface from `[mod-108 ch 02](../mod-108-workflow-observability-and-evaluation)`.** The workflow's own telemetry. Did it actually run at the expected volume during the measurement window, or is "time saved per instance" being multiplied against a volume the workflow did not actually process? The audit catches the pattern where the workflow runs on 60% of eligible cases and the other 40% are handled by humans end-to-end as before — a number the specialist's spreadsheet will silently miss if it assumes 100% coverage.
4. **Reconcile the three sources — instrument, interview, trace.** Do they tell the same story? If the instrument says time-per-instance dropped by five minutes, the interviews say humans are still doing the same task differently, and the trace says the workflow only ran on half the eligible volume, then the three sources are disagreeing and the story is NOT "we saved five minutes per instance". It is some combination of shifted time, partial coverage, and ramp-up effects. The reconciliation is the work that separates a defensible card from a plausible one.
5. **If the sources disagree, SAY SO in the post-automation card.** Do not round up. Do not pick the most favourable source. Do not average them. Disclose the disagreement, land the three categories separately, and let the business case in [chapter 04](04-business-case.md) use the honest decomposition as its foundation. The quarterly reviewer who finds a disclosed disagreement respects the specialist; the one who finds an undisclosed one fires them.

## The post-automation card

The post-automation card has the same shape as the baseline card, filled in with the three categories (saved / shifted / disappeared) clearly separated and the confounders declared. The DELTA between baseline and post is NOT one number — it is three numbers plus a confounder disclosure, and every downstream artefact uses the decomposition, not the gross number.

### Markdown skeleton

```markdown
# Post-automation Time Card — <workflow-name> v<version>
Specialist: <name>   Measurement window: <start>–<end>   Re-measurement date declared: <date-from-baseline>

## Matched-pair contract
Baseline card cited: <path/to/baseline-card>
Task boundary: <copy of baseline boundary, or diff if reshaped — reshape must be named below>
Boundary reshape: <none> OR <description of boundary shift + why>

## Instrument
Same as baseline: <yes/no — if no, bridging measurement and why>
Sample: N=<n> over <m> business days
Population: <team roster at baseline vs at post, any deltas flagged>

## Headline numbers
Baseline:  median=<x> min   p90=<y> min   N=<n>
Post:      median=<x'> min  p90=<y'> min  N=<n'>

## Decomposition (per-instance, at median unless noted)
Time SAVED:       <min>   — verified via interview, reinvested in <concrete reinvestment>
Time SHIFTED:     <min>   — from <old step/owner> to <new step/owner>; net effect <positive/negative/neutral>
Time DISAPPEARED: <min>   — measurement-window delta: <what fell out of window>; classed as <measured separately as shifted / un-measured / disclosed as artefact>

## P90 decomposition
<same three categories, reported against p90 — especially the exception-path story>

## Confounders disclosed
- Staffing delta: <...>
- Policy changes: <...>
- Volume shift: <...>
- Parallel initiatives: <...>
- Seasonality: <...>
- Review-time pattern: <none / humans still spot-checking X% of outputs>

## Interview notes (abbreviated)
- Interviewee 1: "<one-line quote on what the saved time is going toward>"
- Interviewee 2: "<...>"
- Interviewee 3: "<...>"

## Trace reconciliation
Expected volume in window: <n>
Observed workflow invocations: <m>
Coverage: <m/n>%
Discrepancy explanation: <...>

## Honest story (one paragraph)
<two to four sentences the stakeholder reads — what saved, what shifted, what disappeared, what the specialist stands behind>
```

### Worked example — vendor-invoice triage, continued from chapter 02

The anonymised composite from [chapter 02](02-baseline-measurement.md) was a vendor-invoice triage workflow at a mid-size manufacturer. The baseline card declared: task boundary mailbox-to-write (email receipt to downstream accounting-system record), instrument = timer-stamped case logs on the AP team's existing case tool, median 7 min, p90 23 min, N=42 over 10 business days, confounders disclosed = Q3 holiday window (flagged), one new hire on the team (excluded from sample).

Six weeks after launch, the post-automation measurement runs the same instrument against the same team against the same task boundary, declared in advance for the window 2026-05-20 to 2026-06-02. The specialist also runs the three audit steps (re-run, interviews, trace reconciliation).

- **Post numbers.** Median 1.5 min (90 seconds of human confirmation of the workflow's draft), p90 9 min (exception path: the same hard cases that drove the baseline p90 still need the phone call to the vendor).
- **Decomposition at median.** SAVED: 5.5 min per instance. Verified by interview — the AP team reinvested the time into a vendor master-data cleanup project that had been on the backlog for two quarters; the team's task board shows the cleanup work was logged during the measurement window and the AP manager confirms the reinvestment. SHIFTED: 0 min — the 90-second human confirmation is accounted for within the post-time; the task has not moved to a different person or a different step. DISAPPEARED: 0 min — the measurement window did not shrink; same mailbox-to-write boundary, same instrument.
- **Decomposition at p90.** SAVED: ~14 min on the median exception (p90 fell from 23 min to 9 min for most of the exception distribution), BUT the hardest 3 cases in the post-window still required the full phone call and manual enrichment — the p90-of-p90 is unchanged from baseline. The exception-path shape did not change, only the volume of cases that landed in it.
- **Confounders disclosed.** No staffing delta in the sample. One policy change (a new required approval for invoices over $25k) landed in week 4 of the window; the specialist excluded the affected sample and re-ran — median held at 1.5 min, p90 held at 9 min. Volume up 12% YoY in the window, flagged but not corrected (small enough to live inside the confidence interval the specialist declared). No parallel initiatives flagged by adjacent teams. Same-quarter seasonality (Q2 to Q2 if the baseline is also Q2; the specialist cites whichever is correct for this workflow).
- **Trace reconciliation.** Expected volume 1,140 invoices in the 10-day window; observed workflow invocations 1,097; coverage 96.2%. Discrepancy: 43 invoices fell to manual processing because the workflow's email parser could not handle the format of a specific EDI vendor (this is a known exception path routed deliberately to humans; the exception rate is stable and tracked). The 96.2% coverage is cited on the card; the time-saved multiplication uses 1,097, not 1,140.
- **Honest story.** "Median strong: 7 min to 1.5 min per instance, 5.5 min saved, reinvested in master-data cleanup. P90 modest: 23 min to 9 min at median exception. Exception path unchanged: the hardest three cases per hundred still take the phone call, roughly 20 minutes each. Coverage is 96% of eligible invoices; the 4% gap is a known EDI parsing edge case."

That paragraph is the ROI story the specialist defends. Note what it does NOT say. It does not say "97% reduction". It does not say "we eliminated the task". It does not take the median saving and multiply it by the largest plausible volume. It gives the business case author in [chapter 04](04-business-case.md) three numbers plus a confounder disclosure and lets the business case be built on an honest foundation.

## Anti-patterns

The named anti-patterns below are the ways post-automation measurement most often goes wrong. Each one has a specific countermove on the card.

- **"The workflow runs in 12 seconds, so we saved 7 minutes per instance."** The classic. The specialist read the orchestration platform's execution-duration metric and subtracted it from the baseline median. The result ignores the human review minutes, any upstream preparation time, and any downstream handoff time. The countermove is to run the full matched-pair instrument on the post-automation window; the execution log is one input, not the measurement itself.
- **"We don't have the baseline, so we'll use team members' recall."** The specialist did not run baseline measurement before launch (see [chapter 02](02-baseline-measurement.md) for why this is a failure mode in itself) and is now trying to retroactively establish the "before" number by asking the team what it used to take. Human recall drifts by factors of two to five over a few months, and drifts in the direction of making the current state look better. If the specialist genuinely has no baseline, the right move is to declare the recall estimate as a FLOOR with a wide uncertainty band on the card, flag it as a limitation, and run matched-pair measurement on the NEXT workflow from the start.
- **Reporting saved-time BEFORE the 4-6 week matched-pair window closes.** The specialist ships the workflow, runs the measurement at week two because the stakeholder asked, and reports the ramp-up-contaminated number as the steady-state saving. The countermove is to defer the number, not the conversation — a week-two update says "re-measurement window is 2026-05-20 to 2026-06-02; interim observation is X but is contaminated by ramp-up; headline numbers land on the following Friday". The stakeholder who hears that will respect the discipline; the one who insists on a week-two headline is pulling for a number that will not survive quarterly review.
- **Taking the median saving and multiplying by the LARGEST plausible volume.** The workflow's trace shows 1,097 invocations in the measurement window; the specialist's business-case spreadsheet projects "we project $2.1M annualized" by multiplying the per-instance saving by every possible invoice the department MIGHT process at peak. The countermove is to use the OBSERVED coverage from the audit protocol's step 3 — 96.2% in the vendor-triage example — against the actual historical volume, and to report a RANGE rather than a single projection. The business case in [chapter 04](04-business-case.md) accepts a range; the business case does not accept a cherry-picked maximum.

## Lane boundary

The specialist OWNS the per-workflow post-automation card — the matched-pair measurement, the three-category decomposition, the audit protocol, the confounder disclosures, the signed card itself. The specialist DOES NOT own aggregation across workflows into team-level ROI (that routes to `ai-augmented-team-manager`, higher, level 40, who takes multiple specialists' cards and rolls them into a team-wide view), and DOES NOT own the organisation's post-automation measurement standards themselves — the question of which instruments are acceptable, what the window conventions are, how confounders are reported in a cross-organisation evidence pack (that routes to `ai-enablement-lead`, higher, level 45, who sets the discipline the specialists execute against). The specialist's lane is to produce the per-workflow card at matched-pair discipline so the team-level aggregation and organisation-level standardisation have something trustworthy to roll up. The lane-boundary chapter at [chapter 08](08-lane-boundaries.md) names the signals that route a post-automation measurement request up to those two lanes.

## Forward reference

The three numbers (saved, shifted, disappeared) plus the confounder disclosure feed directly into the business case the VP signs in [chapter 04](04-business-case.md). The business case is NOT built on the gross delta; it is built on the decomposition. Without the three-number breakdown, the business case either OVER-CLAIMS (counting shifted time as saved, counting disappeared time as saved) or UNDER-CLAIMS (counting disappeared time as nothing when it should have been measured separately as shifted). Either failure mode is expensive — the first costs credibility at the quarterly review; the second costs the budget the stakeholder was willing to authorise if only the specialist had reported the full saving honestly.

The post-automation card is also the artefact [chapter 06](06-benchmark-reading.md) will cross-reference when the specialist reads industry benchmark reports with a critical eye — the specialist who has walked matched-pair measurement on their own workflow has the measurement vocabulary to spot when a vendor report is quoting disappeared time as saved, or counting ramp-up windows that biased the result. And the quarterly review in [chapter 07](07-quarterly-review.md) reads the post-automation card alongside the baseline card as the evidence pack the sponsoring stakeholder consults when deciding whether to extend, scale, or retire the workflow.

## Chapter summary

- The post-automation measurement is a matched pair against the baseline card from [chapter 02](02-baseline-measurement.md): same task definition, same team, same seasonality window, same instrument. The baseline card is a CONTRACT the specialist does not retroactively rewrite.
- Re-measurement happens four to six weeks after launch, on a declared date, with the same instrument. The orchestration platform's own execution-duration metric is NOT a post-automation time measurement.
- The delta decomposes into three categories: time SAVED (the work truly disappeared and was reinvested elsewhere, verified by interview), time SHIFTED (the work moved to a different step or owner, measured net), and time DISAPPEARED (the measurement window shrunk — a measurement artefact, disclosed, never counted as saving).
- Confounders are declared on the card: staffing deltas, mid-window policy changes, volume shifts, parallel initiatives, seasonality, and the "fully automated but humans still check every row" review pattern.
- The audit protocol is five steps: re-run the baseline instrument on the new process; interview three to five humans about what they do with the saved time; pull the trace surface to check actual volume and coverage; reconcile the three sources; if they disagree, disclose the disagreement on the card and do not round up.
- The post-automation card follows a fixed skeleton — matched-pair contract, instrument, headline numbers, three-category decomposition at median and p90, confounders, interview notes, trace reconciliation, honest story — and is signed by the specialist in their own name.
- Named anti-patterns: equating execution-log duration with post-automation time, retrofitting a baseline from human recall without declaring it as a floor, reporting headline numbers before the matched-pair window closes, multiplying median savings by the largest plausible volume.
- The specialist OWNS the per-workflow card; `ai-augmented-team-manager` (level 40) owns cross-workflow aggregation; `ai-enablement-lead` (level 45) owns the organisation's measurement standards.
- The three numbers plus confounder disclosure feed directly into the business case in [chapter 04](04-business-case.md); without the decomposition, the business case either over-claims by counting shifted time as saved or under-claims by writing off disappeared time instead of measuring it.
