# Chapter 07 — Adoption signal capture and churn

The mod-111 ROI card the sponsor signed is the DEFENSIBILITY surface for a workflow; the adoption signal captured in this chapter is the LIFE surface. A workflow with a clean baseline card from [`mod-111` chapter 02](../mod-111-roi-and-productivity-measurement/02-baseline-manual-time-measurement.md), a matched-pair post-automation measurement from [`mod-111` chapter 03](../mod-111-roi-and-productivity-measurement/03-post-automation-time-measurement.md), a signed business case from [`mod-111` chapter 04](../mod-111-roi-and-productivity-measurement/04-business-case-the-sponsoring-vp-signs.md), and a MOVED-THE-NEEDLE entry on the quarterly review from [`mod-111` chapter 07](../mod-111-roi-and-productivity-measurement/07-the-quarterly-stakeholder-review.md) is a workflow that has done well on the measurement surface. It is not necessarily a workflow anyone is using. The specialist's own [chapter 02](02-the-sop-users-actually-read.md) SOP, [chapter 03](03-the-runbook-the-operator-opens-when-it-breaks.md) runbook, [chapter 04](04-the-playbook-override-escalate-retire.md) playbook, and [chapter 05](05-demo-quick-start-and-office-hours.md) enablement loop are all authored on the assumption that USERS are invoking the workflow, OPERATORS are catching when it breaks, and BOTH are generating the signal that drives the next SOP revision and the next backlog rank. If that assumption is wrong — if invocation is a flat line, if a single power user accounts for the entire weekly volume, if five people tried it once and never came back — then every artefact earlier in this module is doing accounting on a workflow nobody runs. The specialist cannot know that without the adoption signal, and the sponsor who signed the ROI case will eventually ask the question the signal answers. The chapter installs the discipline of capturing the signal cheaply enough that the specialist has it in hand before the question lands.

The signal is cheap if the observability stack from [`mod-108` chapter 03](../mod-108-workflow-observability-and-evaluation/03-structured-traces-and-span-attributes.md) was wired right at build time, and if the non-human and human identity hygiene from [`mod-109` chapter 04](../mod-109-workflow-guardrails-and-data-governance/04-non-human-identity-and-scoped-service-principal.md) is in place so that each invocation carries an honest principal. Without those two substrates the signal is either expensive to reconstruct after the fact or impossible to attribute honestly; the adoption dashboard in this chapter is a RENDER of what mod-108 traces already carry and what mod-109 identity already authenticated, not a new instrumentation project. The specialist's job here is to render the existing signal into a dashboard they will actually read on a cadence, feed into the backlog, and share upward at the [chapter 08](08-hr-people-and-ld-coordination-handoff.md) handoff.

## Motivation: three failure modes this discipline prevents

- **The invocation-volume-as-adoption failure.** A specialist reports "the workflow ran 412 times last week, adoption is healthy" to the sponsor at a quarterly-review precursor conversation. The sponsor accepts it. The sponsor's finance partner, a quarter later, asks who those 412 invocations actually came from; the specialist discovers that 380 of them came from one power user — the person on the specialist's own team who helped pilot the workflow — and that the intended cohort of twelve analysts has invoked a combined total of thirty-two times. The workflow is not adopted; it is used by the specialist's pilot partner. Invocation volume without distinct-user attribution lies by default. The remedy is a dedicated DAU / WAU / MAU panel next to the invocation-volume panel, with the per-user attribution grounded on the mod-109 identity surface so no service account hides inside the user count. The specialist who captures both panels catches this failure mode before the finance partner does.
- **The silent-attrition failure.** The workflow's weekly invocation count has been steady at around 150 for six months. The specialist reads this as healthy adoption and writes the quarterly review accordingly. Underneath the steady number, the user base has been turning over completely every quarter — five analysts try it, four churn within a month, two more try it, three churn, and the count is held constant by the trickle of new attempts rather than by returning users. A workflow with 100% user-base turnover per quarter is not a workflow that has been adopted; it is a workflow that is churning its way through its addressable population. Without a churn metric, the failure is invisible from the volume number alone. The remedy is a dedicated churn section of the dashboard — a list of users active last period who did not return this period — read on the same cadence as the volume panel. The chapter dedicates a full major section to this.
- **The funnel-blind failure.** The workflow has five steps. Step 1 (trigger receipt) completes on 100% of invocations. Step 2 (retrieval) completes on 98%. Step 3 (first-draft generation) completes on 95%. Step 4 (human review) completes on 23%. Step 5 (downstream commit) completes on 22%. The specialist, reading only invocation volume and DAU, sees a workflow that is being invoked. The bottleneck is step 4 — the human-review step is where invocations go to die, because the reviewer surface is hostile or the review queue is buried in a tool the users do not open. Without step-level funnel completion, the specialist cannot see where the stall is; with it, the stall is unmissable, and the backlog item writes itself ("move step-4 review surface into the user's existing tool"). The remedy is a step-funnel panel sourced from the mod-108 trace's span structure.

## What this chapter calls an adoption signal

The adoption signal for a workflow is a small bundle of observations about WHO is running the workflow, HOW OFTEN, WHERE in the workflow their invocations STALL, and WHO WALKED AWAY. It is workflow-scope by construction — one dashboard per workflow in the specialist's portfolio — and it is read on the office-hours cadence from [chapter 05](05-demo-quick-start-and-office-hours.md) and the quarterly-review cadence from [`mod-111` chapter 07](../mod-111-roi-and-productivity-measurement/07-the-quarterly-stakeholder-review.md). The adoption signal is NOT the ROI number from mod-111; those are two different measurement surfaces that answer two different sponsor questions. The ROI number answers "is this worth the money we put behind it", which is a defensibility question. The adoption signal answers "is anyone actually using this", which is a life question. A workflow can pass one and fail the other, and the specialist who conflates the two surfaces loses the diagnostic power each gives separately.

The signal also is NOT the mod-108 quality or cost telemetry, though it shares the same substrate. Mod-108's traces and evaluations tell the specialist whether the workflow produces the OUTPUT the eval harness scores as acceptable and whether the COST per invocation is within the envelope. The adoption signal is one layer up — it uses the same traces as INPUT, but renders user-and-usage attributes the quality surface does not surface. A trace that the eval harness scored as "pass" is still useless if the human who should have reviewed it did not open the surface where it rendered.

## The five canonical adoption signals

The specialist tracks exactly FIVE adoption signals per workflow. The number is deliberate — more than five and the dashboard becomes unreadable; fewer and the diagnostic misses one of the mechanisms. Each signal has a panel on the dashboard (named below in the worked specification), a source in the mod-108 trace or the chapter-04 override/escalate log, and a cadence on which the specialist reads it.

### (1) Invocation volume

The count of workflow invocations in a time window. Daily, weekly, and monthly series, rendered as a time-series panel. Attribution is to the workflow IDENTITY from [`mod-109` chapter 04](../mod-109-workflow-guardrails-and-data-governance/04-non-human-identity-and-scoped-service-principal.md) — the service principal the workflow runs under, not a shared organisation-wide application identity. Invocation volume is the easiest signal to capture and the most commonly mistaken for adoption. On its own it says nothing about WHO is invoking; it is useful only when read alongside the distinct-user panel below. The specialist reads this panel's trend at the biweekly office-hours cadence; a sudden drop or spike is the trigger for a question in office hours. The quarterly review consumes the smoothed quarter-over-quarter trend, not the weekly spike noise.

Two attribution hazards show up here specifically. Backfill traffic — a scheduled run that processes a queue of yesterday's inputs — inflates invocation volume without representing human adoption at all. The remedy is to separate SCHEDULED invocations from USER-INITIATED invocations on the panel; the trace attribute that distinguishes them is a trigger-type tag the specialist asks mod-108 instrumentation to carry. Retry traffic — a workflow that retried three times after a transient provider error — inflates invocation volume likewise. The remedy is to count DISTINCT LOGICAL INVOCATIONS (grouped by the parent trace id or a request-correlation key), not RAW TRACE COUNTS. <!-- needs-research: confirm that the observability platform in use (Langfuse / LangSmith / Arize Phoenix / W&B Weave / Helicone / Portkey) exposes a "parent invocation id" or equivalent grouping key that distinguishes retries from logical invocations, and the exact span attribute name --> If the specialist cannot get this grouping from the mod-108 instrumentation, they should file a backlog item against the trace schema rather than paper over it in the dashboard.

### (2) Distinct-user attribution — DAU / WAU / MAU

The count of DISTINCT HUMAN PRINCIPALS who invoked the workflow in a window — daily active users, weekly active users, monthly active users. The term is borrowed from the consumer-product analytics tradition; the specialist adopts it as workflow-scope terminology even if the workflow is internal and the "users" are a dozen named analysts rather than a million anonymous accounts. The naming matters because it anchors a sponsor-legible convention: a sponsor who has ever read a consumer-product dashboard recognises DAU / WAU / MAU and does not need the specialist to explain the frame.

Distinct-user attribution depends on two things being true simultaneously. First, the invocation must carry a HUMAN principal id, not a shared service account. If users invoke the workflow via a shared Slack bot that posts under one service account, the dashboard will show one user; the mod-109 identity surface's human-principal propagation is what makes this signal honest. Second, the trace must CARRY the human principal id as a first-class span attribute on the top-level invocation span. If mod-108 instrumentation does not carry a user id at the trace level, the specialist cannot render this panel and must file a backlog item against the trace schema before the dashboard is meaningful. <!-- needs-research: confirm whether the observability platform in use (Langfuse / LangSmith / Arize Phoenix / W&B Weave / Helicone / Portkey) supports a canonical "user id" attribute on a top-level trace and whether its built-in DAU/WAU/MAU rollup uses that attribute by default -->

The panel is rendered as three series on the same time-series chart — DAU, WAU, MAU — with WAU as the primary line because the weekly rollup is the cadence most specialists read against. The ratio of DAU to MAU is a secondary indicator sometimes called "stickiness" in consumer-product writing; a high ratio means the same users are coming back often, a low ratio means the MAU population shows up sporadically. The specialist does not need to compute a formal stickiness ratio for the dashboard; eyeballing the DAU/WAU/MAU curves in parallel is enough to catch the pattern a formal ratio would surface.

The addressable-population panel accompanies this one. If the sponsor's intent at launch was that twelve analysts would invoke the workflow, the dashboard says "WAU 7 / 12 addressable" rather than "WAU 7". The denominator makes the panel legible without the specialist being in the room; a sponsor reading the dashboard at the quarterly-review precursor can tell at a glance that WAU 7 against an addressable population of 12 is healthy coverage, and WAU 7 against an addressable population of 400 is nearly-no-coverage. The specialist asserts the addressable population at launch (co-authored with the sponsor during the mod-111 chapter 04 case sign-off), writes it on the dashboard, and revises it only when the sponsor approves a scope expansion.

### (3) Override rate

The number of OVERRIDE events, as defined in [chapter 04](04-the-playbook-override-escalate-retire.md), expressed both as an absolute count per week and as a percentage of invocations. The override event is the user DECIDING that this particular case should not go through the workflow, logged with a reason tag from the controlled vocabulary chapter 04 installed — "ambiguous input", "high-stakes outlier", "policy-exempt case", "known workflow gap", "other, see note". The source is the override log from chapter 04 — a lightweight append-only table the mod-108 trace cross-references, or a dedicated Slack channel wired as the log of record, or a ticket queue, depending on the specialist's org conventions. The source matters because the override rate is only honest if the log is actually written to; a chapter-04 playbook that names the override mechanism but has no log is a playbook the specialist cannot measure against.

Override rate is the primary TRUST signal from the perspective of the chapter-06 objection-handling discipline. A rising override rate tells the specialist either that the workflow's output quality has declined (the model got worse on the input distribution, the prompt library regressed on a release, the retrieval corpus drifted), that the input distribution shifted (the users are now feeding the workflow cases outside the design envelope), or that the users have lost trust and are pre-emptively overriding even on cases the workflow would have handled correctly. The specialist cannot tell which of the three is happening from the rate alone — the reason-tag distribution on the override log is the diagnostic — but any one of them is worth catching early, before the override rate becomes a quarterly-review question.

The panel is rendered as a time-series on override count and override rate, with a stacked breakdown by reason tag. The reason-tag breakdown is the panel's load-bearing feature; without it, the specialist sees that overrides are rising and cannot say why. The specialist reads this panel at the biweekly office-hours cadence; a rising "known workflow gap" tag is a backlog input, a rising "ambiguous input" tag is an SOP-revision input, a rising "policy-exempt case" tag is a chapter-04 playbook-revision input.

### (4) Escalation rate

The number of ESCALATION events, as defined in [chapter 04](04-the-playbook-override-escalate-retire.md), expressed as an absolute count and as a percentage of invocations. An escalation is the workflow (or the user) deciding the case needs a human reviewer, a sibling workflow, or an exception path to a named queue. The source is the escalation log, which is typically the mod-108 trace's own span structure plus the chapter-04 playbook's escalation-event tag — the escalate action is almost always a visible span in the trace, which is why the escalation rate is cheaper to capture than the override rate.

A rising escalation rate means one of three things: the workflow's scope was mis-set at launch (too much of the input distribution falls outside the model's comfort zone and the playbook correctly pushes those cases to humans), the input distribution has shifted (the organisation started feeding harder cases through this surface), or the workflow's quality threshold has degraded (the mod-108 eval harness is now pushing more cases to the escalation path because the self-confidence score stopped clearing the bar). Again the specialist cannot tell which from the rate alone; the diagnostic is the breakdown — what path cases escalated to, and what the receiving queue did with them.

The panel is rendered as a time-series on escalation count and rate, with a stacked breakdown by escalation target (first-line reviewer, senior reviewer, exception queue, named sibling workflow). The sister panel to this is a secondary "escalation resolution time" panel — how long escalated cases sit at the escalation target before resolution — which the specialist reads to catch bottlenecks in the receiving queue rather than in the workflow itself. A workflow with a 20% escalation rate and a 2-hour resolution time at the reviewer queue is healthy escalation; a workflow with a 20% escalation rate and a 5-day resolution time at the reviewer queue has a bottleneck DOWNSTREAM of the workflow that is masquerading as a workflow problem.

### (5) Step-level funnel completion

For a workflow with N steps (as named in the mod-108 trace's span hierarchy), the fraction of invocations that COMPLETES each step. Rendered as a sankey diagram or a step-table — the choice depends on what the observability platform renders natively. <!-- needs-research: confirm which of Langfuse / LangSmith / Arize Phoenix / W&B Weave / Helicone / Portkey renders a built-in sankey from span hierarchies and which require a custom panel in the host BI tool --> The sankey is more legible; the table is more copy-paste-able into a quarterly-review precursor.

The step-funnel is the single panel most likely to reveal a mechanism the other four cannot see. Invocation volume, DAU, override rate, and escalation rate are all AGGREGATE signals — they tell the specialist how many invocations there were and what happened to them in total. The funnel is a STRUCTURAL signal — it tells the specialist where in the workflow invocations are STALLING. The three most common stall patterns the funnel surfaces are: the human-review-step stall (most invocations never reach a human reviewer who should sign off, because the reviewer's surface is hostile), the retrieval-step failure (retrieval consistently returns empty and the workflow cannot proceed, because the mod-106 retrieval corpus drifted or an upstream index broke), and the final-commit stall (the workflow runs end-to-end but the downstream system never receives the result, because of an intermittent webhook failure that mod-108 surfaces as a transient but that the specialist has been ignoring).

The specialist reads the funnel at the biweekly office-hours cadence and files the stall point directly as a backlog item. The dashboard carries the funnel for the LATEST WEEK and the LATEST QUARTER on two side-by-side renderings; the week-over-week drift at a specific step is often the most useful diagnostic, revealing a regression that aggregating across the quarter would smooth away.

## Churn

Churn is a separate major section because specialists most often skip it. Of the five adoption signals above, the first four are AGGREGATE signals that the specialist reads from a single panel's current state. Churn is a COMPARATIVE signal — it requires comparing the user set in one period against the user set in a prior period — and the specialist who does not explicitly carve out a workflow routine for it ends up not capturing it at all.

### A concrete churn definition

A user has CHURNED from the workflow if they invoked it in month M-2 OR month M-1 AND did NOT invoke it in month M. The window is deliberately short and specific. A four-week-lookback with a one-week-no-activity threshold is too noisy — users take vacations, cycle through quarterly priorities, and come back. A six-month-lookback is too slow to be actionable — by the time the specialist notices the churn, the user is six months out and the SOP revision that would have retained them is a historical artefact. The two-month-lookback with a one-month-no-activity trigger is the sweet spot the specialist starts with and adjusts if the workflow's usage cadence is unusually fast or slow (a workflow invoked only on a quarterly-close cadence, for example, needs a longer window; a daily-triage workflow can use a tighter one).

The definition must be written on the dashboard and not left implicit; the specialist who revises their churn definition quietly between quarters loses the ability to compare churn across quarters. If the window changes, the comparison resets.

### Why churn matters more than the volume numbers

A workflow with a flat invocation volume and a flat DAU can still be churning its entire user base every quarter. The specialist reading the volume panel alone sees a steady number and feels reassured; the churn panel exposes the mechanism that produced the steady number. A workflow retaining its users compounds adoption — each new user adds to the invoking base rather than replacing someone who walked away. A workflow churning its users runs in place — every new user offsets an exit, and the addressable population erodes as each churned user tells one or two peers the workflow was not for them.

The churn number also surfaces USERS who should be interviewed. A user who tried the workflow twice in month M-2, did not come back in M-1, is on the churn list now. That user is the single most informative person the specialist can talk to; they have direct experience of the workflow's failure to retain them, and they almost always have a specific reason — the output was wrong on their case, the surface was confusing, the review step was too slow, the SOP did not match the shape of their actual work. The churn interview from the next subsection is the mechanism that turns the list into backlog items.

### The churn interview

Short, ten minutes, three questions:

1. **What were you expecting?** The expectation gap — what the user thought the workflow would do, as against what it actually did — is the primary diagnostic. Users who churn after the first invocation typically had a mismatch between the SOP's framing and the actual output shape; users who churn after several invocations typically had a repeated failure on a specific case type they expected the workflow to handle.
2. **What did you get?** The user's own description of what happened. The specialist listens for whether they can correctly identify what the workflow did (an SOP-clarity problem if they cannot) and whether the output was wrong on their cases (a prompt / retrieval / scope problem if so).
3. **What would it take for you to use it again?** The lightest-weight signal of what revision would retain them. "If it handled the case where the invoice is in a foreign currency" is a specific backlog item. "If I could preview the output before it committed" is a specific surface-design backlog item. "I don't think it will ever fit my work" is a scope signal — the user should be removed from the addressable-population denominator, which immediately improves the DAU / addressable ratio and surfaces the scope mis-set.

The interview is not an incident post-mortem; it is deliberately unstructured enough that the user feels invited to say the thing the SOP did not anticipate. The specialist writes up each interview as a single paragraph in the office-hours log from [chapter 05](05-demo-quick-start-and-office-hours.md) and tags the corresponding backlog item.

### The no-silent-attrition rule

Name it as a rule: the specialist does NOT report an adoption number without checking churn. A workflow with 50 weekly users could be fully turning over its user base every quarter — same volume, zero compounding adoption. A sponsor reading the adoption number without the churn number is reading half the story, and a specialist who gives them half the story is either sloppy or hiding. The quarterly review from mod-111 chapter 07 has a built-in slot for the adoption signal in the MOVED-THE-NEEDLE and DID-NOT-MOVE-THE-NEEDLE columns' "confounders" field; the specialist's churn number lives there as one of the surfaced confounders when adoption is otherwise flat or growing.

## The adoption dashboard

One dashboard per workflow. The dashboard lives in the same observability tool that carries the mod-108 traces — Langfuse, LangSmith, Arize Phoenix, W&B Weave, Helicone, and Portkey are the common platform names the reader will have seen, each with different strengths on this surface. <!-- needs-research: confirm which of these platforms offer built-in dashboarding panels for user-level adoption vs. requiring export to a host BI tool like Grafana, Looker, or Metabase, and which support a sankey rendering of span hierarchies natively --> If the observability platform does not render the required panels natively, the specialist routes the trace data to the organisation's host BI tool and renders the dashboard there, keeping the trace drill-down as a click-through from each panel.

The dashboard discipline mirrors the mod-108 cost-tile discipline. One owner (the specialist), one review cadence (biweekly on office-hours day, quarterly on the review-precursor day), one termination criterion for panels (if a panel has not driven a backlog item or a conversation in two consecutive quarters, retire it — the dashboard should SHRINK over the workflow's life, not grow). The specialist does NOT add a panel because the observability platform offers one; the specialist adds a panel because a specific question needs a specific answer at a specific cadence.

The dashboard is READ against the chapter-05 office-hours cadence and the mod-111 quarterly-review cadence. It is not read as a continuous surveillance tool — a dashboard the specialist glances at daily and reacts to on a one-day signal is a dashboard that produces noise-driven backlog items. Reading on the biweekly and quarterly cadences gives the panels enough smoothing to surface actual patterns.

### A worked dashboard specification

The specification below is a one-page artefact — the specialist writes this down once per workflow, saves it alongside the dashboard, and revises it when a panel changes. It lists each panel, its data source, the mod-108 event the panel depends on, and the refresh cadence. A fenced markdown block so the specialist can copy, fill in, and check into a docs-as-code repo next to the SOP.

```markdown
# Adoption dashboard spec — {{workflow-name}} v{{version}}

Owner: {{specialist-name}}       Sponsor: {{sponsor-name}}       Addressable population: {{N}} users
Last revised: {{YYYY-MM-DD}}     Next review: {{YYYY-MM-DD}}     Platform: {{observability-platform}}
Churn definition: active in M-2 OR M-1, not active in M (adjust window if usage cadence is < weekly or > monthly)

## Panel 1 — Invocation volume (time series)
Source: mod-108 trace count, grouped by trigger-type (user-initiated vs scheduled) and by distinct-logical-invocation-id (retries collapsed).
Depends on: top-level trace span with trigger-type attribute; parent-invocation-id or equivalent grouping key.
Refresh: hourly rollup, dashboard reads weekly.
Read cadence: biweekly (office hours), quarterly (review precursor).
Backlog trigger: sudden drop (>30% w/w sustained for 2 weeks) → office-hours question; sudden spike with no release → investigate retry loop or runaway caller.

## Panel 2 — Distinct-user attribution (DAU / WAU / MAU)
Source: mod-108 trace, grouped by human-principal-id from mod-109 identity surface.
Depends on: top-level trace span carrying user_id attribute; mod-109 human-principal propagation through the invocation surface.
Companion: addressable-population denominator (asserted at launch, revised only on sponsor-approved scope change).
Refresh: daily rollup, dashboard reads weekly.
Read cadence: biweekly, quarterly.
Backlog trigger: WAU/addressable < 0.5 for 2 consecutive quarters → surface in quarterly review as adoption concern; DAU/MAU ratio < 0.1 → stickiness problem, investigate value-per-invocation.

## Panel 3 — Override rate (time series + reason-tag breakdown)
Source: chapter-04 override log cross-referenced with mod-108 trace id.
Depends on: override log being WRITTEN to on every override event; reason-tag enumerated vocabulary applied consistently.
Refresh: real-time to log, dashboard reads weekly.
Read cadence: biweekly, quarterly.
Backlog trigger: rising "known workflow gap" tag → backlog item on the gap; rising "ambiguous input" tag → SOP-revision input; rising "policy-exempt case" tag → chapter-04 playbook revision.

## Panel 4 — Escalation rate (time series + target breakdown + resolution-time)
Source: mod-108 trace span for the escalate action; receiving-queue log for resolution time.
Depends on: chapter-04 escalation ladder being named with concrete targets; receiving queues' timestamps being captured.
Refresh: daily rollup, dashboard reads weekly.
Read cadence: biweekly, quarterly.
Backlog trigger: rising rate → scope-mis-set hypothesis to test at next quarterly review; resolution-time > SLA → downstream bottleneck ticket, not a workflow ticket.

## Panel 5 — Step-level funnel completion (sankey or step-table)
Source: mod-108 trace span hierarchy for the workflow's N steps.
Depends on: trace instrumentation naming each step as a distinct span with a stable span-name attribute; mod-108 chapter-03 structured-trace discipline.
Refresh: hourly rollup, dashboard reads weekly (week view) and quarterly (quarter view).
Read cadence: biweekly, quarterly.
Backlog trigger: any step whose completion drops below 70% is a stall-point → backlog item; step-over-step drop of more than 20 percentage points (completion delta between step N and step N+1) → surface-design or upstream-dependency review.

## Grounding list 1 — Active users this quarter
Source: mod-108 trace, distinct-user over quarter window, with user_id and last-invocation timestamp.
Use: the specialist calls out the top invokers in the quarterly-review precursor; cross-checks the addressable-population denominator against the actually-active set.
Refresh: weekly, dashboard reads quarterly.

## Grounding list 2 — Churned users this period
Source: mod-108 trace, users who matched the churn definition this month.
Use: the specialist's churn-interview queue; one row per user with last-invocation date and the specialist's interview-scheduled status.
Refresh: monthly, dashboard reads monthly on a dedicated routine.
Backlog trigger: every churned user is a candidate for a 10-minute interview; interview output lands in the chapter-05 office-hours log.
```

The specification should be checked in next to the SOP. The dashboard rendering sits in the observability tool; the specification is the human-readable contract for what the dashboard shows and why. A specialist who inherits a dashboard with no specification cannot revise it responsibly; a specification with no dashboard is aspirational. Both artefacts live as a pair.

A worked specification for a composite — vendor-invoice triage, the workflow used as the running example across this track — fills in the placeholders and reads as follows: addressable population is twelve AP analysts and three AP leads; churn definition is active in the last two months but not this month because invoice volume is weekly-at-worst; the override reason tags that matter most are "ambiguous input" (invoice format the retrieval corpus does not handle), "high-stakes outlier" (invoice amount above the analyst's comfort threshold), and "known workflow gap" (foreign-currency invoices the workflow does not yet handle); the escalation targets are the first-line AP lead, the senior AP lead, and the finance-ops exceptions queue for truly off-template cases; the five workflow steps whose funnel the panel renders are intake / retrieval / line-item extraction / human-review / commit-to-ERP. The specialist checks this spec into the docs-as-code repo at `dashboards/vendor-invoice-triage-adoption.md` next to the SOP at `sops/vendor-invoice-triage.md`.

## Attribution hygiene

Adoption signals are only honest when identity attribution is honest. Three attribution hazards show up regularly, and each has a mod-109 remedy the specialist should name before the dashboard is trusted.

- **Shared service accounts.** The workflow is invoked by users through a shared bot or a shared automation surface, and the trace attributes the invocation to the bot's service account rather than to the underlying human. DAU reads as 1. The remedy is to propagate the human principal through the invocation surface per [`mod-109` chapter 04](../mod-109-workflow-guardrails-and-data-governance/04-non-human-identity-and-scoped-service-principal.md) — the service account continues to AUTHENTICATE (its credentials are what the bot holds) but the invoking user's identity is CARRIED on the trace as a secondary attribute the dashboard groups by. If the mod-109 identity surface does not support this today, fix it at mod-109 scope before trusting the DAU panel.
- **Masked principals.** The workflow runs under a shared automation framework that masks the principal for convenience ("automation-user" for everything). The DAU looks healthy because it counts something, but what it counts is the framework's identity, not the user's. The remedy is likewise in mod-109 — unmask the principals, carry the human identity on the trace. A specialist who sees "automation-user" as a top DAU contributor in the active-users grounding list has caught a mod-109 identity hygiene problem that the adoption panel surfaced before it would have been noticed elsewhere.
- **Group-level invocation that credits one principal for a whole team.** The workflow is invoked by one principal on behalf of a shared intake queue — a team-inbox pattern where one analyst drains the inbox and triggers the workflow for each item. DAU reads as 1, but the actual USE is team-wide. The remedy here is NOT purely mod-109; the mod-109 identity surface cannot tell the specialist that the principal is acting on behalf of a group. The fix is a trace attribute (team-id or queue-id) that the invocation carries alongside the user id, and a secondary distinct-TEAM panel on the dashboard that renders the team-wide usage pattern the DAU panel cannot see. The chapter 08 shape-of-job memo picks this pattern up explicitly, because a team-inbox workflow is the kind of workflow whose shape-of-job implications are team-scope rather than person-scope.

The specialist writes the attribution hygiene section of the dashboard specification BEFORE trusting any of the panels, and revises it when the mod-109 identity surface changes. A dashboard that renders DAU without an attribution-hygiene section attached is a dashboard that lies by default.

## Feeding into the backlog

The dashboard does not exist for its own sake; it exists to feed the backlog. Three primary backlog inputs flow out of the adoption-signal discipline:

- **Playbook triggers from chapter 04.** A rising override rate on a specific reason tag flows directly into the chapter-04 playbook's override log, and into the backlog as a fix-this-case-class item. A rising escalation rate at a specific target flows into the backlog as a scope-or-quality investigation. A dashboard whose panels do not route to backlog items is a dashboard that is not being read in the way this chapter installs.
- **SOP revision triggers from chapter 05.** The office-hours log from chapter 05 names the question-asked-twice rule — a question raised at office hours twice triggers an SOP revision draft. The adoption dashboard supplies the complementary signal: if WAU is flat but DAU/MAU ratio is low, the stickiness problem is an SOP-clarity or value-per-invocation problem, and the SOP revision cycle picks it up.
- **Churn interview output.** Each churn interview produces, at minimum, one write-up paragraph in the chapter-05 office-hours log and zero or one backlog items depending on the user's "what would it take" answer. Over a quarter the churn interviews are the single richest source of backlog items the specialist has, and the specialist who skips them is skipping the cheapest path to the next quarter's most impactful fixes.

The specialist maintains a simple ranked backlog (the ranking rubric comes from [`mod-111` chapter 05](../mod-111-roi-and-productivity-measurement/05-aligning-workflow-backlog-with-okrs-and-kpis.md)). The adoption dashboard is one of three input streams into the ranking — the other two are the ROI gap from mod-111 chapters 03/07 and the quality/eval regressions from mod-108. The specialist does not re-rank the backlog every week; they re-rank it at the biweekly office-hours review and at the quarterly review, using the smoothed signal rather than the weekly noise.

## Anti-patterns

- **Invocation volume as the only adoption signal.** The specialist reads the volume panel, feels good about the number, and does not look at DAU. Over-claims adoption to the sponsor; is caught by the finance partner's attribution question a quarter later.
- **No distinct-user attribution.** The DAU panel renders a constant 1 because the trace attributes everything to a service account, and the specialist has not surfaced the mod-109 identity hygiene problem that is causing it. The dashboard reads as broken rather than being READ as broken, and the specialist stops looking at it.
- **No churn metric.** The specialist tracks volume and DAU but not the users-who-did-not-come-back list. A workflow that churns its entire user base quarterly is indistinguishable in the specialist's reporting from a workflow that compounds its base. The specialist discovers the churn at the quarterly review when the sponsor's cohort analysis exposes it.
- **Dashboard that is never read.** The specialist stood up the dashboard in the launch week, has not opened it since, cannot speak to the current state of any of the five panels, and does not notice the panel that broke two months ago when a mod-108 instrumentation change silently stopped writing a span attribute. A dashboard not on the biweekly and quarterly reading cadence is an artefact that does not exist.
- **Signals that do not feed the backlog.** The specialist reads the dashboard, notices a rising override rate, does not file a backlog item, continues to the next meeting. The signal does the work when it CHANGES THE SPECIALIST'S NEXT ACTION; a signal that does not is decorative.
- **A dashboard with no termination criterion for panels.** The specialist adds a panel for every new question but never retires one, and the dashboard grows into a 14-panel surface the specialist no longer scans completely. The termination rule — any panel that has not driven a backlog item or a conversation in two consecutive quarters, retire it — keeps the dashboard small enough to actually be read.

## Vocabulary primer

- **Invocation volume** — raw count of workflow executions in a window, before distinct-user grouping or retry collapsing.
- **DAU / WAU / MAU** — daily / weekly / monthly active users, borrowed from consumer-product analytics; the count of DISTINCT HUMAN PRINCIPALS invoking the workflow in the window.
- **Addressable population** — the asserted set of humans who are INTENDED to invoke this workflow, used as the denominator for WAU to make coverage legible at a glance.
- **Stickiness** — informal name for the DAU/MAU ratio; high stickiness means the same users come back often, low stickiness means the user set shows up sporadically.
- **Override rate** — the fraction of invocations on which the user invoked the chapter-04 override mechanism; primary trust signal.
- **Escalation rate** — the fraction of invocations on which the workflow or the user routed the case to a human reviewer or a sibling workflow via the chapter-04 escalation ladder.
- **Step-level funnel completion** — the fraction of invocations that reach each named step in the workflow's span hierarchy; the structural signal that reveals stall points.
- **Churn** — a user who invoked the workflow in a prior period and did not invoke it in the current period, under a specific window definition the dashboard spec names.
- **Churn interview** — a short structured conversation with a churned user, three questions, ten minutes, feeding the office-hours log and the backlog.
- **Attribution hygiene** — the discipline of ensuring the trace's user-id attribute names an honest human principal rather than a shared service account, a masked framework identity, or a group-level proxy.

## How this chapter connects

- Back to [chapter 02](02-the-sop-users-actually-read.md) — the SOP revisions this chapter's signal drives land as PRs against the chapter-02 template.
- Back to [chapter 04](04-the-playbook-override-escalate-retire.md) — the override and escalation logs this chapter reads from are AUTHORED there.
- Back to [chapter 05](05-demo-quick-start-and-office-hours.md) — the office-hours log is where churn interviews are written up and where the dashboard is reviewed at biweekly cadence.
- Back to [chapter 06](06-objection-handling-at-specialist-altitude.md) — the override rate is the primary trust signal the objection-handling measurement commitment references.
- Lateral to [`mod-108` chapter 03 — structured traces and span attributes](../mod-108-workflow-observability-and-evaluation/03-structured-traces-and-span-attributes.md) — the dashboard is a RENDER of what mod-108 traces already carry; every panel in this chapter depends on a specific span attribute.
- Lateral to [`mod-109` chapter 04 — non-human identity and scoped service principal](../mod-109-workflow-guardrails-and-data-governance/04-non-human-identity-and-scoped-service-principal.md) — per-user attribution depends on mod-109 identity hygiene; the service-account hazard is a mod-109 problem that shows up on this chapter's dashboard.
- Lateral to [`mod-111` chapter 07 — the quarterly stakeholder review](../mod-111-roi-and-productivity-measurement/07-the-quarterly-stakeholder-review.md) — the adoption dashboard supplies the confounders field for the ROI-review columns; adoption and ROI are two different measurement surfaces on the same quarterly appointment.
- Forward to [chapter 08](08-hr-people-and-ld-coordination-handoff.md) — the shape-of-job memo is partly evidenced by this dashboard, particularly the team-level patterns the group-level attribution hazard surfaces.
- Forward to [chapter 10](10-lane-boundary-to-ai-enablement-lead.md) — the program-scope aggregation across multiple specialists' adoption dashboards is the enablement lead's lane, not the specialist's.

## Chapter summary

- The ROI number from mod-111 is the DEFENSIBILITY surface for a workflow; the adoption signal captured in this chapter is the LIFE surface, and a workflow can pass one while failing the other.
- The specialist tracks exactly FIVE adoption signals per workflow: invocation volume, distinct-user attribution (DAU / WAU / MAU against an addressable-population denominator), override rate, escalation rate, and step-level funnel completion.
- Invocation volume without distinct-user attribution lies by default; the DAU/WAU/MAU panel exists specifically so a power-user-of-one does not read as team-wide adoption.
- Churn is a SEPARATE discipline — defined as active in M-2 or M-1 and inactive in M — and the specialist runs a ten-minute three-question interview with each churned user, feeding the output into the office-hours log and the backlog.
- The no-silent-attrition rule: the specialist never reports an adoption number without checking churn; a steady volume with full user-base turnover is not adoption, it is motion.
- The adoption dashboard is one dashboard per workflow with five signal panels and two grounding lists (active users, churned users); it is read at the biweekly office-hours cadence and the quarterly-review cadence, not continuously.
- Attribution hygiene depends on mod-109 — shared service accounts, masked framework principals, and group-level invocation patterns all corrupt the DAU panel unless the human principal is carried on every trace.
- The dashboard feeds the backlog via three channels — chapter-04 playbook triggers from rising override and escalation rates, chapter-05 SOP-revision triggers from stickiness problems and office-hours questions, and churn-interview output — and a panel that does not change the specialist's next action is a panel to retire.
- Every panel depends on a specific mod-108 trace attribute or log; if the instrumentation does not carry it, the specialist files a backlog item at mod-108 scope rather than papering over it in the dashboard.
- The adoption dashboard is workflow-scope by construction; the program-scope aggregation across many specialists' dashboards is the enablement-lead lane picked up in chapter 10, and the team-shape patterns the dashboard surfaces feed the shape-of-job memo in chapter 08.
