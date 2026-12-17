# Chapter 02 — Baseline manual-time measurement: the number you can never re-collect

[Chapter 01](01-roi-landscape-and-four-measurement-surfaces.md) framed the four measurement surfaces the workflow specialist installs — baseline, post-automation, business case, OKR alignment — and named the baseline as the first and most falsifiable of them. This chapter installs the baseline surface itself. The one hard property of a baseline is that it is collectible exactly once: the moment the workflow is live, the manual process the baseline measures ceases to exist as a system you can observe. The SMEs start routing their effort around the automation; the backlog that used to queue in a human's inbox now queues in a webhook; the "how it used to feel" memory degrades, in the specialist's experience, within weeks. A post-automation number without a baseline to compare it against is unfalsifiable — the specialist can claim any level of improvement and no measurement exists to contradict them. The baseline IS the specialist's falsifiability. Every chapter that follows — the post-automation measurement in [chapter 03](03-post-automation-time-measurement.md), the business case the VP signs in [chapter 04](04-the-business-case-the-vp-signs.md), the quarterly stakeholder review in [chapter 07](07-quarterly-stakeholder-review.md) — depends on the baseline being honest, scoped, and signed before the first prod invocation fires.

The specialist OWNS the workflow-scope baseline — the task boundary, the instrument choice, the sample window, the median and p90 values, the confounders, and the signed baseline card. The specialist DOES NOT own the organisation's canonical measurement standards (which instruments the organisation accepts as evidence, what minimum sample sizes trigger which approvals, which statistical adjustments are expected on cross-workflow rollups); that is `ai-enablement-lead`'s program-scope lane and shows up again in [chapter 08](08-lane-boundaries-level-40-and-level-45.md). The baseline the specialist produces must be LEGIBLE to that standard, not define it. A specialist who leaves this chapter can define the unit of measurement for one workflow, pick the right instrument from the four available, run the right-sized sample across the right calendar window, produce the baseline card as a one-page signed artefact, and defend the number against the obvious objections before the stakeholder raises them.

## The unit of measurement

The one thing the baseline measures is "time to complete one instance of the task the workflow replaces or augments". This is not the same thing as "time at desk", "time between first email and inbox-zero", "time spent in the triage app", or "effort as a proportion of a working day". The baseline unit is instance-level because the workflow itself will invoke instance-by-instance, and the comparison in [chapter 03](03-post-automation-time-measurement.md) will only be legible if the two numbers refer to the same unit. Mixing task-level and desk-level measurements across the before-and-after pair is the single most common way a specialist invalidates their own ROI story before the stakeholder has read it.

### The task boundary is a contract

The clock on an instance has a start and a stop, and the specialist declares both BEFORE collecting data. For an inbound vendor-invoice triage task, the plausible start points are at least three — the moment the invoice arrives in the shared mailbox, the moment the triage operator opens the message, or the moment the first field is read or the first keystroke lands in the triage app. The plausible stop points are at least three — when the operator writes the triage outcome back into the finance system, when the downstream approver acknowledges receipt, or when the vendor is notified of the status. Each pair produces a different number, and all of them are defensible against SOME reading of the business process; what is not defensible is picking the boundary AFTER the fact in a way that flatters the post-automation number.

The specific pair the specialist picks matters less than the discipline of writing it down and binding the post-automation measurement to the same pair. The task boundary IS the contract the baseline and the post-automation number co-sign. Move the boundary after the baseline is collected and the comparison in [chapter 03](03-post-automation-time-measurement.md) is no longer a comparison; it is two unrelated measurements the specialist is inviting the stakeholder to confuse with each other. Specialists who get caught doing this once — even accidentally, even in good faith — spend the next several quarters trying to re-earn the stakeholder's trust in any number they produce. The remedy is cheap: declare the boundary in a sentence on the baseline card, cite the same sentence in the post-automation card, and if the boundary needs to change (sometimes it genuinely does, because the workflow's scope shifted during build), re-measure BOTH sides against the new boundary rather than just the convenient one.

### Task time is not desk time

A related confusion to pre-empt: "time at desk" measurements — hours logged against a task code in a time-tracking system, calendar blocks reserved for a workstream, the gap between the operator's first and last keystroke of the day on that app — systematically overstate task time because they bundle context-switching, interruption, breaks, parallel inboxes, and the ambient "I'm nominally working on this" overhead a human carries across a day. Task time measurements strip the overhead and measure fingers-on-keyboard effort per instance. Both numbers are legitimate for different questions — desk time is what a staffing model consumes, task time is what an automation displaces — but the baseline for ROI purposes is almost always task time per instance. Mixing them is the second most common way a specialist invalidates their own ROI story; a stakeholder who hears "we save four hours of desk time per operator per day" and then discovers that the workflow actually offloads thirty minutes of task time per operator per day will not sign the next business case.

## Why median AND p90, not mean

The time-per-instance distribution in almost every manual workflow the specialist will measure is right-skewed, often heavily so. A small number of instances take many multiples of the typical time — the invoice that needed a phone call to the vendor's accounts team, the support ticket that was escalated three times before resolution, the contract review that discovered a redlining question nobody had seen before. The mean is dragged by that tail and tells the specialist a story that is simultaneously true and misleading: it is literally the average, but it describes no actual day the operator lived.

Consider a right-skewed sample where the specialist collects 40 instances of a task and finds:

- Mean: 15 minutes per instance
- Median (p50): 7 minutes per instance
- p90: 23 minutes per instance

Three different stories live in that triple. The median says the typical instance is small and fast — if you are modelling the base operating load of the team, median is the number that compounds correctly against volume. The p90 says the worst-tenth of instances is more than three times the typical one — if you are modelling why the operator reports the job feels stressful, or why the team misses its SLA on bad days, p90 is the number that explains the lived experience. The mean splits the difference and, in the process, describes neither story accurately. A specialist who reports only the mean has given the stakeholder a number that is defensibly computed and also operationally useless.

The sponsoring VP's question is usually, implicitly, a p90 question. "Why does our worst day feel so bad" is the question that drives the automation budget in the first place; the median only earns them the baseline they already assumed. Report BOTH on the baseline card — median for the compounding story, p90 for the tail story — and let the business case in [chapter 04](04-the-business-case-the-vp-signs.md) pick which one earns its headline. Reporting only one, or reporting the mean as a compromise, is a disservice to both the stakeholder and the next measurement the specialist will attempt.

Mean does have one legitimate use: it is what you multiply by volume to get total hours consumed by the task across the period. If the VP's question is "how many operator-hours a month does this task eat across the department", mean-times-volume is the right arithmetic. But that number is a BUDGETARY aggregate, not a per-instance baseline, and the specialist carries it as a derived number on the business-case artefact, not as the baseline itself.

## Four measurement instruments

The specialist has four plausible instruments for collecting the baseline. The choice depends on what the task boundary makes system-visible, how adversarial the collection environment is, how much time the specialist has to collect, and how much fidelity the stakeholder has asked for. The specialist picks ONE primary instrument and optionally a second as a cross-check; mixing three or four produces an unresolvable baseline whose numbers no longer agree with each other and whose confounders no longer compose.

### 1. Time-and-motion observation

The specialist, or a trained observer, sits with the operator and times each instance with a stopwatch, a form, or a structured observation sheet. The clock starts and stops at the declared task boundary; the observer records the time plus any obvious confounders (interruption, system slowness, escalation).

- **What it measures well.** Fingers-on-keyboard task time, cognitive-load cues (the operator paused, the operator re-read the input, the operator opened a reference tab), and the exact sequence of sub-steps the task decomposes into. Highest fidelity of the four instruments. The specialist also learns the task well enough to design the workflow that replaces it — observation doubles as discovery.
- **What it measures poorly.** Anything the operator does NOT do while being watched. The Hawthorne effect — the behavioural change a human exhibits because they know they are being observed — is well documented across fields and inflates performance in the observation window. Observation also systematically undercounts the "I'll come back to this later" pattern, because an operator who would normally defer a hard instance feels social pressure to complete it in front of the observer.
- **Typical sample size.** 20-40 instances across 5-10 sessions. Fewer sessions than this and the specialist has not seen enough of the tail; more and the Hawthorne-tainted hours multiply without new information.
- **Cost to collect.** High. Observer time plus operator cooperation plus scheduling overhead. The specialist budgets days, not hours.

Observation is the right primary instrument when the task boundary is NOT system-visible (the operator reads a paper form, makes a phone call, walks over to another desk), when the discovery value is independently worth the collection cost, or when the stakeholder has asked for the highest-fidelity number available and has agreed to pay for it.

### 2. Diary study / self-report

The operator records their own time on each instance as they work, in a lightweight form — a spreadsheet row per instance, a timer button in a web form, a short note in a shared channel. The specialist supplies the form and the task-boundary instructions; the operator supplies the data.

- **What it measures well.** Task sequence as the operator describes it, cognitive-load self-assessment ("this one was annoying because X"), and a reasonable approximation of task time at low cost. The specialist learns what the operator finds HARD, which is often different from what the specialist would have predicted from the task description. Diary studies are also the right instrument when the task is intermittent across the day — a trickle of instances rather than a continuous queue — because an observer cannot practically wait all day for the next instance but an operator can tick the timer when it arrives.
- **What it measures poorly.** Short-duration instances (the operator does not stop to record a two-minute task), instances the operator considers trivial, and anything the operator feels embarrassed to log honestly ("I spent forty minutes because I got distracted" rarely appears verbatim). Self-report bias skews the distribution — short instances underreport, long instances sometimes over-report as a backward rationalisation of how the day felt.
- **Typical sample size.** 30-60 instances across 2-3 weeks. More instances than observation because the per-instance cost is much lower; more calendar time because the operator fits it around their real work.
- **Cost to collect.** Low to medium. The specialist pays in design time on the instrument and in the operator's goodwill; the operator pays in the running overhead of logging each instance.

Diary studies are the right primary instrument when observation is impractical (remote operators, intermittent tasks, politically sensitive observation), when the specialist wants to estimate cognitive load alongside time, or when the organisation has prior art with diary instruments and the operators already know how to participate without noise.

### 3. System log trace

The specialist extracts the task's start-and-stop timestamps from existing systems — the mailbox-receipt timestamp and the status-change timestamp for the triage task, the ticket-opened and ticket-closed timestamps in a service management system, the pull-request-opened and pull-request-merged timestamps for a code review workflow, the Jira cycle-time telemetry already being collected. The clock runs entirely on timestamps nobody had to generate for the baseline; the specialist's work is defining the boundary and querying the data.

- **What it measures well.** Cycle time — wall-clock from start event to stop event. Large sample sizes — the specialist can usually pull every instance from the last six months rather than a sample of forty. Low collection overhead and no Hawthorne effect because nobody knew they were being measured. Scales across operators without observer-training overhead. The right instrument when the task boundary IS system-visible and the stakeholder cares about cycle time rather than handling time.
- **What it measures poorly.** Handling time — fingers-on-keyboard effort. A ticket that was "open" for two hours but worked on for twelve minutes reports as two hours to a naive system-trace extract; the operator's lunch break is inside the number and the actual task time is not recoverable without additional instrumentation. System-visible boundaries also often miss sub-tasks — a review step that happens in email between the two system timestamps is invisible to the trace.
- **Typical sample size.** Hundreds to thousands of instances if the system has history. The specialist's constraint becomes NOT sample size but sample FILTERING — excluding cancelled tickets, test invocations, obvious anomalies, and instances outside the declared task boundary.
- **Cost to collect.** Lowest of the four for the measurement itself; medium for the query work on an unfamiliar system.

System-log traces are the right primary instrument when the task boundary is cleanly system-visible, when the stakeholder cares about cycle time (SLA, aging, queue depth) rather than handling time, when the organisation already has the timestamps and the specialist is not asking anyone to generate new ones, and when the cross-workflow comparison in future quarters will be easiest if every workflow uses the same timestamp source.

### 4. Manager / SME estimation

The specialist asks the operator's manager, or a senior SME on the task, "how long does an instance of this take on average, and on a bad day". The answer is a number; the number goes on the baseline card.

- **What it measures well.** Essentially nothing, at the fidelity the other three instruments produce. SME estimation is useful as a FLOOR — a sanity check against the other instruments and a coarse first estimate before real measurement begins — because experienced SMEs usually know the rough order of magnitude for a task they manage daily.
- **What it measures poorly.** Everything else. SME estimates are systematically inflated on tasks the SME has not personally done recently; systematically deflated on tasks the SME remembers being easy when THEY did them; and anchored on the most memorable instance rather than the modal instance, which skews toward tail examples.
- **Typical sample size.** Two or three estimates, triangulated. More estimates do not meaningfully improve the number because the SMEs tend to pattern-match on each other.
- **Cost to collect.** Minimal.

SME estimation is NEVER the specialist's primary instrument except in the one scenario named later in this chapter — the workflow where no manual baseline exists because the task was never done manually. In every other case the specialist uses SME estimation as a floor to sanity-check one of the other three; if the SME says "about ten minutes" and the system-log trace says "about four hours", the specialist has either chosen the wrong boundary (cycle time where handling time was expected) or found a real measurement defect worth understanding. Declaring SME estimation as the primary instrument when a better one was available is a tell that the specialist did not want to do the work; stakeholders who have been around a few quarters recognise it immediately.

### Choosing between instruments

| Instrument | Fidelity | Sample scale | Cost | Primary use |
|---|---|---|---|---|
| Observation | Highest | Small | High | Non-system-visible boundary; discovery value |
| Diary | Medium | Medium | Low-medium | Remote / intermittent; cognitive-load signal |
| System trace | High on cycle time, low on handling | Large | Low | System-visible boundary; cycle-time story |
| SME estimation | Lowest | Tiny | Minimal | Floor and sanity check; never primary if another is viable |

The specialist names the chosen instrument AND the reason on the baseline card; a reader who disagrees with the choice can see what was weighed against what and can offer an alternative without having to re-litigate the whole measurement.

## Sample size and seasonality

Thirty instances is the specialist's floor; two calendar weeks is their other floor. Both apply at the same time, and the LARGER of the two drives the actual window. Thirty instances collected inside twelve hours is NOT a baseline — it describes a single day, which may or may not be representative. Two weeks that happened to yield six instances is NOT a baseline — the sample is too small to characterise the tail, which is the whole point of reporting p90.

The two-week minimum exists because task distributions vary across the week in ways the specialist cannot predict in advance. Tuesday afternoons usually look different from Friday afternoons for human-driven tasks; Monday mornings look different from both because they carry the weekend's backlog; the first working day after a holiday looks different from the fourth. The baseline window covers at least one Tuesday AND at least one Friday, and ideally a full working week twice, so that the weekday effect is at least seen even if it is not fully disentangled.

### Confounders to exclude from the window

The window the specialist runs the baseline across also AVOIDS a predictable list of distortions. None of these are unobservable; the specialist usually knows about them before collection starts and declares the exclusion on the baseline card.

- **Month-end and quarter-end crunch.** Volume and task-mix shift materially in the last three to five days of a financial period for anything touching finance, revenue, or compliance workflows; a baseline collected across quarter-end will overreport p90 because the tail is seasonal, not structural. Collect in mid-month or add a declared "crunch window not included" exclusion.
- **Holiday adjacency.** The week before and the week after a significant holiday carry a different mix of instances — fewer new ones, more backlog ones, operators out on leave covering with reduced throughput. Not a bad window per se, but not a representative one either.
- **Training cohorts.** If a new cohort of operators is in their first six weeks, their per-instance times run considerably slower than steady-state; a baseline that samples them is measuring onboarding overhead, not the steady-state task.
- **System-outage windows.** The downstream system was slow or down for three hours on Wednesday; those instances are tainted by the outage, not by the task.
- **Major process change during collection.** A new policy, a new template, a new approver was introduced mid-window; the before-change and after-change instances are not comparable and the specialist either shrinks the window to exclude the change or runs two baselines and reports both.

The exclusion rule is declared on the baseline card, not buried in the specialist's notebook. A reader who learns three months later that the baseline excluded the month-end crunch deserves to learn it from the baseline card, not from a footnote in an exception conversation.

## Failure modes

The baseline is a failure-mode-rich artefact; each of the failures below has an associated correction. The specialist who names them in advance is less likely to produce them.

### "We measured one afternoon, it was unusually slow, the baseline is now too generous"

A specialist collects twelve instances across a single Thursday afternoon because the task did not seem complex and the stakeholder was in a hurry. The median comes in at fourteen minutes per instance, the p90 at thirty-eight. The workflow ships; post-automation measurement reports a median of six minutes; the specialist celebrates a fifty-seven percent reduction. Six months later a cross-team analyst pulls the system trace for the baseline window and discovers that Thursday was a known slow day because the upstream system had a cache refresh running; the honest median on a normal day is actually eight minutes, not fourteen, and the real reduction is twenty-five percent. The specialist's business case was built on inflated baseline; the stakeholder is embarrassed; the next workflow's baseline is viewed with suspicion. The fix is the two-week-and-thirty-instance floor and the declared exclusion of the cache-refresh day as a confounder.

### Hawthorne effect inflating diary or observation numbers

A specialist runs an observation study for two days; the operators know the observer is in the room; per-instance time runs noticeably faster than it does when the observer is absent. The specialist's baseline is now biased in the direction that flatters the manual process and makes the automation look worse than it is. The direction of this effect is reasonably documented in the research-participation literature — McCambridge, Witton & Elbourne's 2014 systematic review in the *Journal of Clinical Epidemiology* found a modest positive effect of observation across studies, though with extremely high heterogeneity ("no single Hawthorne effect"), and Levitt & List's 2011 reanalysis in *AEJ: Applied Economics* showed the original Western Electric magnitudes were overstated — so the specialist should expect observation to speed operators up by an amount that varies widely by task and context rather than by a predictable headline percentage; the specialist cannot remove the effect but can soften it by observing across more days so the novelty wears off, by cross-checking against a system trace where one exists, and by NOT scheduling the observation days to be the same days the operators are told they are being measured. If observation is the only viable instrument, the specialist declares the Hawthorne risk on the baseline card and names the softening steps taken.

### Self-report bias: "I remember it taking an hour — the trace says 14 minutes"

A specialist asks an operator in a hallway conversation how long the task takes; the operator says "oh, about an hour, maybe an hour and a half on a bad day". The specialist writes sixty minutes on a draft baseline card. A week later the specialist pulls the system trace out of curiosity and finds the median wall-clock is actually fourteen minutes, with a handling-time estimate of perhaps nine minutes. The operator was not lying; the memory was anchored on the instance that happened to be stuck in short-term memory, which happened to be a tail case, and the ambient feeling of "this task eats my morning" produced the one-hour estimate. SME estimation as a primary instrument produces this failure at scale; the fix is to use estimation as a floor and a sanity check and to measure with one of the other three instruments.

### "Time at desk" conflated with "time on task"

A specialist measures the window from when the operator opens their triage inbox in the morning to when they close it at the end of the day, divides by the number of instances processed, and reports that as the per-instance baseline. The number is wildly inflated because the inbox was open through lunch, through two meetings, and through an hour of a different kind of work the operator was doing in parallel. The post-automation measurement, done against instance-level task time, shows an impossibly dramatic reduction, and the stakeholder loses confidence in the whole measurement. The fix is the task-boundary contract declared at the top of this chapter — the clock is on one instance of the task, not on the operator's working day.

### Cycle time vs handling time confusion

A specialist uses the system trace for a triage task — ticket-opened and ticket-closed timestamps — and reports a median cycle time of ninety minutes. The automation reduces cycle time to four minutes because the workflow runs end-to-end without human queueing between steps. The reported ROI is dramatic. A finance analyst points out that the baseline measurement is cycle time (wall clock) while the operator's actual handling time per instance was closer to eight minutes; the real labour-hours displaced per instance is a fraction of what the specialist claimed, and the business-case dollar figure is overstated. Cycle time and handling time measure different things and have different ROI implications — cycle time reductions improve SLA and customer experience, handling time reductions displace labour-hours. The specialist names which one the baseline captured and matches the business-case narrative to the measurement; do not let the reader assume the other one.

### Convenience sampling — only the SMEs, not the new-hires

A specialist arranges the baseline observation with the two most senior operators on the team because they are the most generous with their time and the easiest to schedule. The baseline median comes in at six minutes per instance. Post-automation measurement runs against the whole team, including four operators in their first eight weeks; the median was going to be nine minutes without the automation because the new-hires run slower. The specialist's reported reduction is partly workflow improvement and partly the compositional shift that would have happened anyway. The fix is to sample ACROSS the operator population the automation will serve — senior, mid, and new-hire — in proportion to how the team actually looks, and to declare the sample composition on the baseline card.

## The baseline card

The baseline is a one-page artefact. It is a card, not a research report, because it needs to be LEGIBLE to the stakeholder in two minutes and CITABLE in the business case in [chapter 04](04-the-business-case-the-vp-signs.md) and in the post-automation comparison in [chapter 03](03-post-automation-time-measurement.md). The fields are fixed; the specialist does not improvise the structure, because consistency across baselines compresses the stakeholder's reading effort.

The canonical skeleton:

```markdown
# Baseline manual-time card — <workflow name>

Specialist: <name>   Date collected: <YYYY-MM-DD → YYYY-MM-DD>   Signed: <date>

## Workflow name
<short identifier matching the workflow backlog entry>

## Task boundary definition
Start: <event that starts the clock, in one sentence>
Stop:  <event that stops the clock, in one sentence>
Unit:  <"task time per instance" or "cycle time per instance">

## Instrument used
<observation | diary | system-log trace | SME estimation>
Reason: <one sentence on why this instrument against the alternatives>

## Sample size & window
Instances: <n>   Window: <start date → end date>   Weekdays covered: <list>
Operator composition: <seniority / tenure mix if relevant>

## Headline values
Median (p50): <value with unit>
p90:          <value with unit>
Mean:         <value with unit, used for volume aggregation only>

## Confounders disclosed
- <each exclusion or distortion the specialist knows about>

## Known limitations
<what this baseline cannot support, in plain language>

## Intended usage
Feeds: business case (ch 04), post-automation comparison (ch 03)
Bind the task boundary above into both downstream artefacts without modification.

## Signature
<specialist name>   <date>
```

### Worked example — vendor-invoice triage

A specialist on a mid-sized finance operations team is scoping the automation of a vendor-invoice triage workflow. The task is: an invoice arrives in a shared mailbox, an operator categorises it (standard goods, standard services, capex, reimbursement, escalation), checks the vendor record, flags any ambiguity, and routes the invoice into one of four downstream queues. The specialist collects a baseline over ten working days using a diary study because the task is intermittent and remote operators are involved; the system trace is incomplete because the inbound email timestamp is not reliably forwarded into the downstream system.

A filled baseline card:

```markdown
# Baseline manual-time card — vendor-invoice-triage

Specialist: J. Doe   Date collected: 2026-03-02 → 2026-03-13   Signed: 2026-03-16

## Workflow name
vendor-invoice-triage (backlog entry FIN-OPS-2026-07)

## Task boundary definition
Start: Operator opens the invoice email in the shared triage mailbox.
Stop:  Operator writes the triage outcome (category + routing) into the finance system.
Unit:  Task time per instance (fingers-on-keyboard handling time, not wall-clock cycle time).

## Instrument used
Diary study.
Reason: Task is intermittent (not a continuous queue); remote operators across two offices;
system-trace boundary is incomplete because inbound-email timestamp is not reliably forwarded
to the finance system. Observation was ruled out for logistical cost and Hawthorne risk given
the small operator pool.

## Sample size & window
Instances: 42   Window: 2026-03-02 → 2026-03-13 (10 working days)   Weekdays covered: Mon-Fri, two of each
Operator composition: 3 operators (2 senior ≥18 months, 1 mid ~6 months). No new-hire operators in window.

## Headline values
Median (p50): 7 minutes per instance
p90:          23 minutes per instance
Mean:         11 minutes per instance (used for volume aggregation only; not the ROI headline)

## Confounders disclosed
- p90 is driven by 3 of 42 instances that required a phone call to clarify invoice currency on
  international vendor invoices. These instances are ironically the LEAST automatable in the
  workflow design — the workflow will route them to a human — so the p90 improvement will be
  smaller than the median improvement; do not model them away.
- Window excludes the last three business days of the month (month-end crunch) by design.
- One operator was on leave for two of the ten days; the sample weights the remaining two
  operators disproportionately for that week.
- No new-hire operators observed; the baseline may underreport the team-level median once
  a new cohort is onboarded (hiring plan for Q2 2026 adds two).

## Known limitations
- Diary self-report; short instances (under 3 minutes) likely under-recorded.
- Handling time only; cycle-time improvement (which drives SLA) is NOT characterised here
  and would need a separate system-trace measurement.
- Sample window is before the new vendor-record system rolled out on 2026-04-01; a re-baseline
  after that rollout is recommended before shipping the automation.

## Intended usage
Feeds: business case (ch 04) and post-automation comparison (ch 03).
Bind task boundary above into both downstream artefacts without modification.

## Signature
J. Doe   2026-03-16
```

The three high-p90 instances in this example deserve a note of their own. The specialist DOES NOT hide them, model them away, or apply an outlier filter to produce a prettier p90; the specialist DISCLOSES that they are the ones the workflow will not help, calls out the implication for the ROI story (bigger median gain than p90 gain), and lets the business case reason about it. This is the posture the post-automation measurement in [chapter 03](03-post-automation-time-measurement.md) will mirror: the specialist's credibility compounds across disclosures, not across convenient omissions.

## When the baseline cannot be measured directly

A realistic scenario the specialist encounters: the workflow is new. The task the automation addresses was never done at the organisation — nobody was triaging incoming competitive-intelligence emails because nobody had the budget for a person to do it, and the workflow is being proposed precisely to make the task economically feasible. Or the task WAS done manually but the SMEs who did it left the team eighteen months ago, the artefacts of their work were not retained in a form the specialist can time, and nobody current has lived the task.

In this scenario the specialist does NOT fabricate a baseline. The temptation is strong — the business case in [chapter 04](04-the-business-case-the-vp-signs.md) wants a before-number, the stakeholder wants a cost-saving headline, and SME estimation produces a number quickly. The specialist resists. The discipline is:

- **Name explicitly that no manual baseline exists.** On the baseline card, in the business case, in every downstream artefact. The absence is the information.
- **Use SME estimation as an EXPLICIT FLOOR, not a measurement.** Ask two or three domain experts "if we did have to do this manually, what would it cost per instance in time", triangulate their answers, and record the number as a FLOOR estimate labelled as such. "SME-floor estimate: 15-30 minutes per instance, triangulated from three domain experts; not a measured baseline" is a defensible card entry. "Baseline: 22 minutes per instance" is not, because no baseline was measured.
- **Commit to a re-measurement after the automation ships.** The first quarterly review in [chapter 07](07-quarterly-stakeholder-review.md) revisits the number with a MEASURED post-automation time per instance plus the admission that the pre-automation number was an SME-floor estimate. The ROI narrative for the first quarter is softer than it would be with a real baseline; subsequent quarters compound against the measured post-automation number rather than the estimate.
- **Do not let the SME-floor estimate silently become "the baseline" in later artefacts.** The specialist watches for the drift — a downstream reader cites the SME-floor number as if it were measured; a slide-deck rewrite drops the "estimate" qualifier; the quarterly summary compresses the detail — and corrects it each time. The qualifier earns its keep across quarters, not just on the first card.

This posture is less flattering to the first business case than the alternative, which is to invent a plausible number. It is also the only posture that preserves the specialist's credibility across the next several workflows in the backlog. A specialist who shipped one impressive ROI story built on an invented baseline, and then failed to ship a comparable ROI story on the next workflow, loses the stakeholder's trust for the entire programme; a specialist who was honest about the uncertain first baseline and compounded three solid quarterly measurements on top keeps the trust across the programme.

## Lane boundary

The workflow-scope baseline is the specialist's lane. The specialist defines the task boundary for one workflow, picks the instrument for one workflow, runs the sample window for one workflow, and signs the baseline card for one workflow. Everything inside those scopes is the specialist's call, defended by the baseline card artefact.

Aggregation ACROSS workflows is NOT the specialist's lane. When a team-level ROI story is being assembled — "the four workflows the team shipped this quarter saved roughly X operator-hours across Y categories" — the aggregation, the weighting across different baseline instruments, the handling of incomparable task boundaries across workflows, and the statistical treatment of mixed samples all belong to `ai-augmented-team-manager` (level 40). [Chapter 08](08-lane-boundaries-level-40-and-level-45.md) names the handoff explicitly. The specialist produces baseline cards that are legible to the aggregator; the specialist does NOT produce the aggregate.

The ORGANISATION's canonical measurement standards — which instruments are accepted as primary, which minimum sample sizes trigger which review levels, which statistical adjustments are expected when comparing across teams, which baseline-card template is the one of record — are `ai-enablement-lead`'s lane (level 45). The specialist's baseline card must fit the organisation's standard; the specialist does not WRITE the organisation's standard. If the standard does not yet exist (common in organisations early in their AI-workflow programme), the specialist uses the template in this chapter as a reasonable default and expects that `ai-enablement-lead` will converge on a canonical one over the next several quarters; when that convergence happens, the specialist migrates their cards to the new template rather than arguing for the old one.

The specialist DOES retain the right — in fact, the obligation — to push back when an aggregation decision at the team or programme level would misrepresent the specialist's workflow-scope baseline. If `ai-augmented-team-manager` is about to roll up the specialist's measured handling-time baseline with another specialist's cycle-time baseline as though they were the same unit, the specialist raises the mismatch. If `ai-enablement-lead` is about to canonicalise an instrument that the specialist thinks is inadequate for the task, the specialist writes a short case for the alternative. Pushback within the lane boundary is professional; defining the aggregation or the standard unilaterally is not.

## Chapter summary

- The baseline can be collected exactly once; the moment the workflow is live, the manual process stops existing as a system the specialist can observe. Memory degrades within weeks. The baseline IS the specialist's falsifiability.
- The unit of measurement is time to complete ONE instance of the task the workflow replaces or augments; it is NOT time at desk, time between inboxes, or proportional-day effort. The task boundary — start and stop — is a contract declared before collection and binding on the post-automation measurement.
- Report median AND p90, not mean. Task distributions are right-skewed; mean is dragged by the tail; median compounds against volume; p90 explains why the worst days hurt. Mean is a derived aggregate for volume arithmetic, not the baseline headline.
- Four instruments, each with its own fidelity-cost-sample tradeoff: time-and-motion observation (highest fidelity, Hawthorne-tainted, expensive), diary study (cheap, self-report bias, good for cognitive-load), system-log trace (cheapest at scale, best when boundaries are system-visible, misses handling time), and SME estimation (last resort, floor only, NEVER primary when another is viable).
- Floor on sample size: ~30 instances AND ~2 calendar weeks, whichever is larger. The window covers at least a Tuesday and a Friday; it excludes month-end crunch, quarter-end, holiday adjacency, training cohorts, and system-outage windows. Exclusions are disclosed on the baseline card, not buried.
- Six named failure modes to pre-empt: unrepresentative single-afternoon sampling, Hawthorne inflation, self-report bias, desk-time-vs-task-time conflation, cycle-time-vs-handling-time confusion, and convenience sampling of SMEs only.
- The baseline card is a one-page signed artefact with fixed fields: workflow name, task boundary, instrument and reason, sample size and window, median and p90, confounders disclosed, known limitations, intended usage, specialist signature. Consistency across cards compresses the stakeholder's reading effort and makes rollups possible.
- When no manual baseline exists (new task; SMEs departed), the specialist declares the absence explicitly, uses SME estimation as an EXPLICIT FLOOR not a measurement, and commits to a re-measurement at the first quarterly review. The qualifier must survive downstream artefacts; the floor must not silently become "the baseline".
- The specialist OWNS the workflow-scope baseline. Aggregation across workflows belongs to `ai-augmented-team-manager` (level 40); canonical measurement standards belong to `ai-enablement-lead` (level 45). Push back WITHIN the lane; do not define the aggregation or the standard unilaterally.
