# Exercise 02: Workflow health dashboard drill

*__Estimated effort:__ 2 hours · __Output:__ stakeholder-readable dashboard, target-band table, decision log, defence memo*

## Objective

Build a stakeholder-readable dashboard surface for the instrumented workflow from exercise 01 (or a synthetic trace set if exercise 01 is skipped). Deliver a dashboard a non-technical stakeholder can read without the specialist in the room, plus a target-band table, a 3-action decision log, and a defence memo. The five canonical metrics from [chapter 03](../03-workflow-health-dashboard-for-stakeholders.md) are present: runs per day, success rate, latency p50/p95, cost per run, fallback-path share.

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 03](../03-workflow-health-dashboard-for-stakeholders.md).
- Completed exercise 01 OR the ability to generate 100+ synthetic trace rows (timestamp, success_bool, latency_ms, cost_usd, fallback_bool, prompt_version). The exercise ships a small Python script that generates the synthetic set if your trace store is sparse.
- A dashboard surface of the specialist's choice — LangSmith dashboards, Langfuse dashboards, Arize Phoenix UI, a Grafana / Looker / Power BI page on exported CSV, or an orchestration-platform-native view (n8n executions page, Power Automate analytics). ANY of these satisfies the drill.

## Scenario

Pick ONE. The dashboard surface you pick commits you to a host the stakeholder can actually open on a Monday morning.

- **Scenario A — ship the dashboard on the native tracing platform** chosen in exercise 01 (LangSmith / Langfuse / Phoenix / Weave dashboards). Lowest effort; the trace data is already there.
- **Scenario B — ship the dashboard on a BI tool** (Grafana / Looker / Power BI / Metabase) on top of exported trace data. Requires an export job (daily CSV or a direct query) but gives more design control and lands on the surface the stakeholder already reads.
- **Scenario C — ship the dashboard on the orchestration platform** (n8n executions, Power Automate run history + Power BI) if the workflow runs on a platform and the stakeholder already uses that platform's reporting.

## Deliverables

All deliverables live under `exercise-02/` in your exercise repo.

- `dashboard/` — the dashboard export. One of:
  - `langsmith-dashboard-config.json` (or the Langfuse / Phoenix / Weave equivalent — the exact export format is vendor-specific and may be JSON, YAML, or a shareable saved-view URL; use whatever the pinned vendor UI exposes).
  - `grafana-dashboard.json` plus the data-source config and the SQL queries powering each panel.
  - A screenshot bundle (`dashboard-screenshots/`) with each of the five panels captioned.
- `target-bands.md` — a table with ONE row per metric: metric, caption (stakeholder-friendly), GOOD band, WARNING band, BAD band, data window, rationale (one sentence). The target bands must be defensible NUMBERS, not placeholders.
- `stakeholder-walkthrough.md` — a one-page document a non-technical stakeholder can read on their own: what each panel means in one sentence, how to interpret colours, what to do if a band turns red (links to the decision log).
- `decision-log.md` — three concrete decisions the dashboard would trigger. Each: the signal (specific panel / specific threshold), the action (who does what), the follow-up (how we check it worked). Example shape: "If success rate falls below 85% for 2 consecutive days, open a prompt-version investigation (specialist + stakeholder); revisit after 1 week of post-fix data."
- `README.md` — the defence memo. Shape below.
- `generate_synthetic_traces.py` — IF using a synthetic set; the script should produce 200+ rows with a realistic distribution and a planted regression on `prompt_version = v3` so the dashboard shows the regression visibly.

## The defence memo shape

The memo in `README.md` reads as a design-review handover. Paragraphs, not bullets. Structure:

- **Paragraph 1 — the workflow and the dashboard surface.** Which workflow, which surface (A / B / C), and why that surface is the one the stakeholder will actually open.
- **Paragraph 2 — the five canonical metrics.** One sentence each on how it is computed and why the band is set where it is. Numbers, not adjectives.
- **Paragraph 3 — the three decisions the dashboard triggers.** One sentence each on the signal, the owner, and the follow-up window.
- **Paragraph 4 — what a non-technical stakeholder CANNOT do with this dashboard.** The deferrals to secondary metrics on the specialist's own view — token distribution, bound trips, per-tool call counts, per-prompt-version splits — and why those stay off the stakeholder page.
- **Paragraph 5 — the deferrals.** Cost-attribution plumbing (exercise 03), goldset-based quality (exercise 04), guardrails view (`mod-109`), cross-workflow dashboards (`agent-platform-engineer`).

## Steps

1. **Collect or generate the trace data.** Minimum 100 rows, ideally 200+ spread across 14 days. If using the synthetic script, plant a visible regression on `prompt_version = v3`.
2. **Author the five panels** on your chosen surface. Caption each panel in a sentence a 12-year-old could parse. "Slowest 5% of runs", not "p95 latency".
3. **Set the target bands.** Defend each band with one sentence in `target-bands.md`. The band is a number; the rationale is why that number for this workflow.
4. **Author the decision log.** Three decisions; each one concrete. A signal, an owner, a follow-up.
5. **Pilot the dashboard with a non-technical reader.** An actual non-engineer if available; a colleague simulating a stakeholder otherwise. Note where they stumble; edit captions.
6. **Write the defence memo.** Commit the lot and tag the commit `mod-108-ex-02` or equivalent.

## Acceptance criteria

- All five canonical metrics are present as panels: runs per day, success rate, p50/p95 latency, cost per run, fallback-path share.
- Every panel has a stakeholder-friendly caption. No jargon — "Slowest 5% of runs", not "p95 latency". "Dollars per run", not "token cost".
- Every metric has a visible target band (green / amber / red) with specific numeric thresholds. No "feels right" bands.
- `target-bands.md` has a defensible rationale per band — one sentence that names the risk tier, the user-wait experience, or the value-per-run the band is set against.
- `decision-log.md` has three concrete decisions, each with a signal (panel + numeric threshold + duration), an action (named role, specific next step), and a follow-up (how long until we re-check).
- The non-technical pilot can describe what the dashboard shows without the specialist narrating. If they cannot, the captions need another pass.
- A visible "last updated" timestamp is on the dashboard. A dashboard the reader cannot date is a dashboard the reader cannot trust.

## What good looks like

- The dashboard loads on ONE screen. No scrolling to find a core metric.
- The green / amber / red bands line up with each panel's numeric shading; a stakeholder can tell health in under 5 seconds.
- The decision log reads like a runbook, not a wishlist. Each decision has a real person's role attached — not "the team", but "the specialist" or "the HR process owner".
- The memo acknowledges the limits of the surface. The specialist's own view carries secondary metrics (token distribution, bound trips, prompt-version splits) the stakeholder dashboard deliberately omits, and the memo names which ones.
- If the synthetic set is used, the planted regression on `prompt_version = v3` is visible on the dashboard without the specialist pointing at it. If a reader has to be told where to look, the dashboard is not doing the work.

## Stretch goals

- Add a prompt-version overlay: a sixth panel showing success / cost per `prompt_version` so the regression on v3 (if using the planted synthetic set) is visible at a glance. Bridges to [`mod-110`](../../mod-110-workflow-deployment-and-lifecycle) on deployment.
- Add a per-user segment view (power users vs first-time users) on success rate. Bridges to exercise 03's `user_id` attribution — the same tag that makes cost attributable makes cohort analysis cheap.
- Author a Loom-style 2-minute walkthrough recording where the specialist reads each panel aloud. The script of the walkthrough IS the final stakeholder brief; if the script does not read naturally, the dashboard is still too complex.
- Set up an alert or webhook for a red band (Grafana alerting, LangSmith webhooks, Power Automate flow on a Power BI alert) so the review ritual is driven by signal, not by calendar. The weekly review becomes "confirm the alerts fired correctly" instead of "check the panels one by one".
