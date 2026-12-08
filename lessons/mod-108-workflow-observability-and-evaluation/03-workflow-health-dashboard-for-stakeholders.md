# Workflow-health dashboard for non-technical stakeholders

The previous two chapters instrumented the workflow — every step is a span, every bound trip is a trace event, every tool call carries latency and cost. That instrumentation is necessary and invisible. A stakeholder who approved the workflow last quarter does not read spans. They read a page. This chapter turns the instrumentation into the page.

## Motivation — the dashboard is how the workflow stops being the specialist's pet project

A stakeholder who can read the dashboard without the specialist in the room is a stakeholder who keeps funding the workflow. The anti-pattern is familiar: every month the stakeholder pings the specialist for a status update, the specialist pastes screenshots from LangSmith into Slack, the stakeholder asks follow-up questions the specialist answers from memory, and the workflow continues to feel — correctly — like a thing the specialist privately operates. When the specialist is on leave, the workflow looks dark. When the quarterly budget review hits, nobody on the business side can defend the line item on their own.

The dashboard is the artefact that converts the workflow from "the specialist's pet project" into "a production surface the business owns". It is the handoff of operational literacy. The specialist still runs the workflow; the stakeholder now runs the review of the workflow. The two roles stop being the same person. That is the measurable outcome of this chapter, and nothing else in the module matters as much to the workflow's survival after month six.

## The five canonical metrics

Five metrics, no more. More metrics on a stakeholder page is noise; fewer leaves blind spots. Each metric has a numeric target band so the stakeholder can read green / amber / red without interpretation, and a plain-English caption that does not require the specialist to translate.

### Runs per day — volume

**What it is.** The count of workflow invocations per day over a trailing 30-day window.

**How computed.** A `COUNT(*)` over the trace table (or the equivalent LangSmith / Langfuse / Phoenix aggregation) grouped by day, filtered to successful starts — not successful completions; "did someone try to use this" is the signal.

**How shown.** A line chart, trailing 30 days, with yesterday's number called out as the headline integer.

**GOOD / WARNING / BAD.** GOOD = growing or stable within ±20% week-over-week against the prior 7-day median. WARNING = a sudden drop greater than 30% that persists more than two days. BAD = a zero day on a workflow that is supposed to see traffic every weekday. A zero day usually means a broken upstream (the Teams channel that triggers the workflow went quiet; the connector credential expired) and the dashboard is often how the specialist finds out first.

**Caption.** "How many times the workflow ran yesterday."

### Success rate — percent of runs that produced a usable answer

**What it is.** The fraction of runs that are "success" by the workflow's own definition. Success is three ANDs: the structured output validated against its schema, the downstream consumer accepted the result (a ticket was opened, a draft was approved, a reply was sent), and no guardrail trip fired on the way through. All three. A run that produced valid JSON but was rejected by the reviewer is not a success — it is a quality miss.

**How computed.** A `COUNT(success=true) / COUNT(*)` over a trailing 7-day window. 7 days smooths day-of-week effects without laundering a week-long regression.

**How shown.** A big percentage with a 7-day sparkline underneath and target-band shading on the sparkline's y-axis.

**GOOD / WARNING / BAD.** For a medium-risk workflow (HR triage, procurement classification): GOOD ≥ 95%, WARNING 85-95%, BAD < 85%. For a higher-risk workflow (anything that touches a customer or a regulated system) the bands tighten — GOOD ≥ 98%, WARNING 95-98%, BAD < 95%. For a low-risk drafting workflow where a human reviews every output anyway, GOOD ≥ 90% is defensible. The specialist picks the band against the workflow's risk tier and writes the choice down in the dashboard's caption so the stakeholder sees the reasoning, not just the number.

**Caption.** "How often the workflow produced a usable answer."

### Latency p50 / p95 — typical and slow-tail response time

**What it is.** The 50th-percentile and 95th-percentile end-to-end wall-clock time per invocation, in seconds.

**How computed.** Percentiles over the trace table's root-span duration, trailing 7 days, weekday hours only if the workflow is a business-hours tool.

**How shown.** Two numbers side by side, with the target band shaded. Show p50 and p95 — nothing more. P99 is not on the stakeholder page. P99 is noise for a non-technical reader: it is dominated by rare pathological inputs, it is where the alarms belong, and showing it next to p50 makes the stakeholder worry about outliers they cannot act on. P99 lives on the specialist's own view.

**GOOD / WARNING / BAD.** The bands depend on the user experience. An inline chat workflow where a human is staring at a spinner: GOOD p50 ≤ 3s / p95 ≤ 15s. An email-shaped workflow where the response arrives in the next-minute window: GOOD p50 ≤ 20s / p95 ≤ 60s. An overnight batch workflow: the band is minutes, not seconds, and p95 is the only useful number. The specialist picks against the user's wait experience, not against an engineering default.

**Caption.** "Typical and slowest-5% response time."

### Cost per run — dollars, not tokens

**What it is.** The average cost in US dollars per invocation of the workflow, rolling 7-day average.

**How computed.** Total provider spend attributable to the workflow over the last 7 days, divided by the number of runs over the same window. Chapter 4 covers the attribution plumbing — the gateway tier (Portkey, Helicone, OpenAI's native traces) tags every model call with a workflow identifier, the trace export aggregates by that tag. For now the stakeholder dashboard consumes the output of that plumbing.

**How shown.** A dollar amount with two decimal places, a 30-day line chart beneath, and target-band shading. Denominate in dollars. Not tokens, not credits, not "Copilot Studio Messages". Tokens are jargon to the stakeholder. "$0.04 per run" is a number the stakeholder can multiply against runs-per-day and defend to finance; "6,400 tokens per run" is a number the stakeholder nods at and ignores.

**GOOD / WARNING / BAD.** The bands depend on what the workflow is worth. A triage workflow that saves 10 minutes of analyst time is worth roughly $5 per avoided ticket; a cost of $0.05 per run is fine, $0.15 is a conversation, $0.50 is a problem. The specialist picks the band against the value-per-run the workflow was approved against in [`mod-111`](../mod-111-roi-and-productivity-measurement) and writes the ratio down.

**Caption.** "Average cost per workflow run this week."

### Fallback-path share — how often the workflow needed a human

**What it is.** The percentage of runs that hit an escalation, human-review, or explicit fallback branch instead of the happy path.

**How computed.** `COUNT(terminal_node IN fallback_set) / COUNT(*)` over a trailing 7-day window, where `fallback_set` is the explicit list of terminal nodes the workflow designates as "not the primary outcome" — human escalation, confidence-threshold deflection, bound-trip handler from [`mod-107`](../mod-107-agent-configuration-in-workflows) ch 06, guardrail refusal from [`mod-109`](../mod-109-workflow-guardrails-and-data-governance).

**How shown.** A percentage with a 30-day line chart. This metric moves slowly and it is useful to see the shape of the trend.

**GOOD / WARNING / BAD.** Workflow-dependent, but typically GOOD ≤ 10%, WARNING 10-25%, BAD > 25%. Track this separately from success rate — it carries two signals at once. It is a quality signal (the workflow is uncertain and is doing the right thing by deflecting), AND it is a design signal (if 40% of runs are falling back, the workflow is wrong for the input distribution; the scope needs re-cutting, not a prompt tweak). When this number stays high, the right next action is a scope review, not a retraining.

**Caption.** "How often this needed a human."

## Secondary metrics — the specialist's view, not the stakeholder's

A longer list of metrics the specialist absolutely tracks but does not publish on the stakeholder page. These live on the specialist's own observability view in LangSmith / Langfuse / Phoenix; they are how the specialist diagnoses movement in the big five, not how the stakeholder reads the workflow's health.

- **Token distribution per invocation.** Input tokens, output tokens, per-model-call distribution. Spikes here are the first indicator of a context-stuffing regression.
- **Tool-call distribution per invocation.** Which tools, how often, in what sequence. Reveals a tool-list mismatch — the agent reaching for a tool that should not be in scope, or ignoring a tool that should be the obvious choice.
- **Bound trips.** The five production bounds from [`mod-107`](../mod-107-agent-configuration-in-workflows) ch 06 — max steps, max cost, max tool-call depth, timeout, deterministic retry — each emit a trip counter. A rising max-steps trip rate usually precedes a visible success-rate dip by days.
- **Guardrail trips.** The guardrail surface from [`mod-109`](../mod-109-workflow-guardrails-and-data-governance). Which guardrail, how often, on what input shape. Belongs on the governance view, not the stakeholder page, but the aggregate "any guardrail tripped" count is already folded into success rate above.
- **Individual prompt-version performance.** When [`mod-110`](../mod-110-workflow-deployment-and-lifecycle) ships a new prompt version, the specialist watches per-version success and latency for a week. The stakeholder sees the aggregate; the specialist sees the per-version split so a regression is attributable.

The invariant: anything that requires knowledge of the workflow's internals to interpret stays on the specialist's view. Only metrics whose definitions can be written in one plain-English sentence make the stakeholder page.

## Dashboard surface options

Any of these works. The metrics are the invariant; the host is taste. Pick the one the stakeholder already uses.

- **LangSmith dashboards.** First-class if the trace capture is already there. Custom dashboards that combine metric charts for token usage, latency percentiles, error rate, cost, and feedback scores, with filter-by-tag and webhook / PagerDuty alerting on thresholds; see https://docs.langchain.com/langsmith/dashboards.
- **Langfuse dashboards.** Open-source host, self-hostable, same metric shape; drag-and-drop custom dashboards over the Metrics API with line / bar / time-series widgets, JSON export for versioning the layout in git. See https://langfuse.com/docs/metrics.
- **Phoenix (Arize) dashboards.** Strong on evaluation-driven metrics; good fit when the eval harness from chapter 05 is also on Phoenix. Project metrics pages chart latency, token usage, and annotation scores over time; dashboard widgets include pivot tables for grouping by categorical fields. See https://arize.com/docs/phoenix/tracing/llm-traces/metrics.
- **A Grafana, Looker, or Power BI page on exported trace tables.** The specialist sets up a nightly export from LangSmith / Langfuse to BigQuery or Snowflake and builds the page on the enterprise BI tool the stakeholder already reads. Highest fit when the stakeholder lives in Looker or Power BI daily.
- **An orchestration-platform-native view.** n8n executions, Power Automate run history, Make scenario history. Lowest effort, lowest flexibility. Fine for a single-workflow pilot; brittle when the stakeholder covers three workflows and wants them side by side.

Pick the surface the stakeholder will actually open. A beautiful Phoenix dashboard that requires a new SSO integration the stakeholder does not have is a dashboard the stakeholder will not read. A plain Power BI page on the enterprise tenant is a dashboard the stakeholder opens on Monday morning out of habit.

## Design rules for a stakeholder-facing dashboard

Hard rules. Every one of them has been violated in an enterprise deployment that then lost its funding.

- **One screen, no scrolling to see the big five.** If the stakeholder has to scroll, the big five are not big enough.
- **One glance — a stakeholder should know if everything is green in under 5 seconds.** Target-band shading does this work. Numbers alone do not.
- **No jargon in captions.** "P95 latency" becomes "Slowest 5% of runs". "Fallback-path share" becomes "How often this needed a human". "Token cost" becomes "Dollars". If the stakeholder has to look a term up, the caption is wrong.
- **Every metric has a visible target band.** Green, amber, red shading on the chart or behind the number. The stakeholder must not have to remember whether 92% success is good or bad for this workflow — the shading tells them.
- **Every panel has a one-sentence caption a 12-year-old could parse.** The caption is not optional and it is not the metric name repeated — it is the sentence that tells the reader what the number means.
- **Every panel names the data window.** "Trailing 30 days." "Last 7 days, weekdays only." "Yesterday." The window is on the panel, not in the dashboard's small-print footer.
- **A visible "last updated" timestamp.** A dashboard the reader cannot date is a dashboard the reader cannot trust. The specialist's broken pipeline that stops updating the page silently is the single most common failure mode and it is prevented by this one timestamp.

## A mock dashboard outline

A plausible first version. Numbers are examples, not prescriptions — the specialist picks the bands per workflow against the risk tier and the value-per-run.

| Panel | Caption | Target band | Placement |
|---|---|---|---|
| Daily runs (30d) | "How many times the workflow ran yesterday" | green: within ±20% of prior 7-day median; amber: drop 20-30%; red: drop >30% or zero day | top-left |
| Success rate (7d) | "How often the workflow produced a usable answer" | green ≥ 95%, amber 85-95%, red < 85% | top-centre |
| Response time p50/p95 (7d) | "Typical and slowest-5% response time" | green ≤ 3s / ≤ 15s, amber 3-8s / 15-30s, red > 8s / > 30s | top-right |
| Cost per run (7d avg) | "Average cost per workflow run this week" | green ≤ $0.05, amber $0.05-$0.15, red > $0.15 | bottom-left |
| Human review rate (7d) | "How often this needed a human" | green ≤ 10%, amber 10-25%, red > 25% | bottom-right |

Five panels, one screen. A "last updated" timestamp in the top-right corner. A workflow name and owner in the top-left. Nothing else above the fold.

## The weekly 5-minute dashboard review ritual

The dashboard is an artefact. The ritual is how the artefact stays alive.

**Who joins.** The specialist and the workflow's primary stakeholder. A finance partner once a month to check cost trending is reasonable; weekly is overkill. The stakeholder's manager does not need to attend — the stakeholder will escalate on their own when the panel goes red.

**How long.** 5 to 10 minutes. If it takes an hour, the dashboard is the wrong dashboard or the ritual has drifted into design-review territory. Protect the duration — a short recurring meeting is attended; a long one is skipped.

**What signals trigger an action.**

- Any panel sitting in the red band for more than two days running.
- Any sudden step-change — a volume drop, a success-rate cliff, a cost spike — regardless of which band it lands in.
- Cost trending upward outside the band over three consecutive weeks even if the current week is still green.
- Human review rate climbing above the amber threshold for more than one week — this is almost always a scope signal.

**The decision log.** The weekly review produces a short decision, written down, one of four shapes:

- **Prompt revision** — a quality or cost miss has a narrow prompt cause; the specialist ships a new prompt version via [`mod-110`](../mod-110-workflow-deployment-and-lifecycle).
- **Bounds tightening** — bound trips are climbing; the specialist narrows the max-cost or max-steps cap from [`mod-107`](../mod-107-agent-configuration-in-workflows) ch 06.
- **Human-review rate adjustment** — the fallback threshold is wrong for the current input distribution; the specialist re-tunes the confidence gate.
- **Escalation to a rollback** — the workflow has regressed in a way the above three cannot fix cheaply; the specialist triggers a [`mod-110`](../mod-110-workflow-deployment-and-lifecycle) rollback to the last-known-green version.

Every week ends with either "no action" or one of those four. Both are valid; silence is not.

## Lane note — where the specialist stops and platform engineering begins

The specialist builds the stakeholder-readable surface per workflow. That is the scope of this chapter and the scope of the specialist role. The following live in platform-engineering lanes — `agent-platform-engineer` and the broader platform observability team — not here.

- **Deep latency-distribution analysis.** Flame graphs, span-level trace exploration, p99 and beyond, distribution skew diagnosis across thousands of invocations.
- **SLO budgeting.** Formal error-budget math, burn-rate alerting, multi-window burn-rate policies. The specialist uses target bands; the platform operates SLOs.
- **Anomaly detection across workflows.** Correlating a cost spike on workflow A with a provider incident affecting workflows B through F. Fleet-level signal.
- **Dashboard fleet operation.** Thirty dashboards for thirty workflows, shared templates, dashboard version control, automated per-tenant rollups. The specialist authors one; the platform operates the fleet.

The handoff signal: when a second workflow needs a dashboard that looks substantially the same as the first, the specialist stops copy-pasting and files a platform signal for a shared template. When the stakeholder wants to compare three workflows side by side on a single page, the specialist stops authoring and routes to `agent-platform-engineer`.

## Chapter summary

- The dashboard converts a workflow from "the specialist's pet project" into "a production surface the business owns". Stakeholder literacy, measured by whether the stakeholder can read the page without the specialist in the room, is the outcome.
- Five canonical metrics, no more: runs per day, success rate, latency p50/p95, cost per run in dollars, fallback-path share. Each has a numeric target band and a plain-English caption.
- p99, token counts, per-tool call counts, bound trips, and prompt-version splits are specialist-view metrics. They are not on the stakeholder page.
- Pick the surface the stakeholder already uses. LangSmith, Langfuse, Phoenix, Grafana / Looker / Power BI on exported traces, or the orchestration platform's native view — the metrics are the invariant, the host is taste.
- Hard design rules: one screen, five-second glance, no jargon, target-band shading, 12-year-old captions, named data window, visible last-updated timestamp.
- A 5-to-10-minute weekly review with the stakeholder, producing one of four decisions — prompt revision, bounds tightening, human-review adjustment, or rollback — keeps the dashboard alive and the workflow funded.
- Deep latency analysis, SLO budgeting, cross-workflow anomaly detection, and dashboard-fleet operation belong to `agent-platform-engineer`. The specialist authors one stakeholder-readable surface per workflow and files the platform signal when the organisation outgrows per-workflow authorship.
