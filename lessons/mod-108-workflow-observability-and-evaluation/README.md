# mod-108-workflow-observability-and-evaluation: Workflow Observability, Tracing, Cost Monitoring, and Evaluation

By the end of [mod-107](../mod-107-agent-configuration-in-workflows) the specialist could ship a bounded agent step — tool list, state shape, termination, five production bounds, MCP wiring. That shipped workflow is now a production surface the business depends on, and a production surface without observability-and-evaluation discipline is one bad release away from losing its stakeholder. This module installs the discipline that makes the shipped workflow LEGIBLE: diagnosable from the trace alone, readable by a non-technical stakeholder on a dashboard, defensible to Finance on cost, testable on a goldset, calibrated with a short LLM-judge rubric, and safe for high-stakes surfaces via a sampled human-review loop.

Everything downstream in the track inherits from the primitives this module makes concrete. [mod-109](../mod-109-workflow-guardrails-and-data-governance) layers the guardrails runtime onto the trace and sampling surfaces; [mod-110](../mod-110-workflow-deployment-and-lifecycle) consumes the goldset as a deploy gate and the dashboard as the release readiness signal; [mod-111](../mod-111-roi-and-productivity-measurement) rolls the cost attribution into the ROI story; [mod-112](../mod-112-change-management-and-enablement) uses the stakeholder-readable dashboard as the primary artefact for enablement conversations.

**Estimated effort:** 14 hours

## Learning objectives

- Instrument a workflow with trace capture — LangSmith, Langfuse, Arize Phoenix, or W&B Weave — mapping every step of the workflow to a span so a failure can be diagnosed from the trace alone
- Publish a workflow-health dashboard a non-technical stakeholder can read — runs per day, success rate, latency p50/p95, cost per run, fallback-path share
- Attribute cost per workflow / per team / per user through the gateway tier (Portkey, Helicone, OpenAI Traces) — enough to answer 'did this workflow pay back this month'
- Author a lightweight golden-set eval for a workflow — 20-50 cases with expected outputs — and run it with Promptfoo or DeepEval on every prompt change
- Add an LLM-judge spot check for open-ended outputs with a short rubric; calibrate against a small human-labelled sample
- Wire a human-in-the-loop sampling step for high-stakes workflows (legal, HR, clinical adjacency) and feed the sample results back into the golden set
- Cite the boundary to `ai-eval-engineer` (peer, level 30, AI Engineering family) on judge calibration depth, eval-harness research, eval-gated CI/CD for production LLM applications — this curriculum stops at workflow-scope lightweight evals and links out

## Lecture chapters

| # | Chapter | Objective covered |
|---|---|---|
| 01 | [Observability landscape and the four eval altitudes](01-observability-landscape-and-the-four-eval-altitudes.md) | Framing; failure modes; three stakeholder audiences; four eval altitudes; lane-boundary preview. |
| 02 | [Trace instrumentation — LangSmith, Langfuse, Arize Phoenix, W&B Weave](02-trace-instrumentation-langsmith-langfuse-phoenix-weave.md) | Every workflow step as a named span; OTel Gen AI semconv; per-platform surfaces. |
| 03 | [Workflow-health dashboard for non-technical stakeholders](03-workflow-health-dashboard-for-stakeholders.md) | Runs per day, success rate, latency p50/p95, cost per run, fallback-path share — stakeholder-readable. |
| 04 | [Cost attribution through the gateway tier](04-cost-attribution-through-the-gateway-tier.md) | Portkey / Helicone / OpenAI Traces / Vercel AI Gateway; per-workflow / per-team / per-user attribution. |
| 05 | [Lightweight golden-set evals with Promptfoo or DeepEval](05-golden-set-evals-with-promptfoo-or-deepeval.md) | 20-50 case goldsets on every prompt change; deterministic asserts; eval workflow. |
| 06 | [LLM-judge spot checks and calibration](06-llm-judge-spot-checks-and-calibration.md) | Short rubrics; strict-JSON judge prompt; calibration against a 20-30 case human sample. |
| 07 | [Human-in-the-loop sampling for high-stakes workflows](07-human-in-the-loop-sampling-for-high-stakes.md) | Pre-action / post-action / shadow patterns; reviewer surface; feedback into the goldset. |
| 08 | [Lane boundary: `ai-eval-engineer`](08-lane-boundary-ai-eval-engineer.md) | Where lightweight workflow-scope eval stops and deep harness + eval-gated CI/CD begin. |

Chapters are designed to be read in order. Chapter 01 names the four altitudes and the lane boundary; chapter 02 wires the trace primitive every later chapter observes; chapter 03 lifts the trace into a stakeholder-readable dashboard; chapter 04 adds cost attribution via the gateway tier so the same traces answer "did this workflow pay back"; chapter 05 is the lightweight goldset test on every prompt change; chapter 06 adds the LLM-judge spot check for open-ended outputs with honest calibration; chapter 07 wires the human-in-the-loop sampling loop that feeds the goldset for high-stakes surfaces; chapter 08 names the `ai-eval-engineer` lane the specialist hands off to.

## Exercises

| # | Exercise | Pairs with chapter |
|---|---|---|
| 01 | [Trace instrumentation on LangSmith or Langfuse](exercises/exercise-01-trace-instrumentation-on-langsmith-or-langfuse.md) | 02 |
| 02 | [Workflow health dashboard drill](exercises/exercise-02-workflow-health-dashboard-drill.md) | 03 |
| 03 | [Cost attribution dashboard drill](exercises/exercise-03-cost-attribution-dashboard-drill.md) | 04 |
| 04 | [Golden-set eval with Promptfoo drill](exercises/exercise-04-golden-set-eval-with-promptfoo-drill.md) | 05 |
| 05 | [LLM-judge spot check with short rubric](exercises/exercise-05-llm-judge-spot-check-with-short-rubric.md) | 06 |
| 06 | [Human-in-the-loop sampling drill](exercises/exercise-06-human-in-the-loop-sampling-drill.md) | 07 |

The exercises chain into a single, cumulative artefact. Exercise 01 instruments a workflow carried forward from mod-106 or mod-107 so every step emits a named span; exercise 02 builds the stakeholder dashboard on top of exercise 01's traces so the same run data answers the "is it working this week?" question; exercise 03 adds gateway cost attribution to the same workflow with a four-to-six-tag taxonomy so Finance gets a defensible per-run number; exercise 04 authors a 20-50 case goldset for the workflow's primary prompt and plants a regression the Promptfoo run has to catch; exercise 05 adds an LLM-judge to exercise 04's goldset with a short rubric calibrated against a human-labelled sample; exercise 06 wires HITL sampling for a high-stakes variant of the same workflow and feeds the reviewer labels back into exercise 04's goldset. A specialist who works them in order leaves the module with ONE workflow that is fully traced, dashboard-covered, cost-attributed, goldset-tested, judge-calibrated, and HITL-sampled.

## Structure

- `01-…md` … `08-…md`: lecture chapters.
- `exercises/`: per-exercise prompts. Solutions live in the paired `ai-workflow-specialist-solutions` repository, not here.
- `labs/`: long-form hands-on labs (populated later in the track).
- `quizzes/`: knowledge checks (populated later in the track).
- `resources.md`: primary-source external references cited across the chapters.

## When you have finished

You should be able to:

1. Instrument a workflow on LangSmith, Langfuse, Arize Phoenix, or Weights & Biases Weave so every step — orchestration node, model call, tool invocation, retrieval, agent bound trip — emits a named span with the OpenTelemetry Gen AI semantic-convention attributes a diagnostic reader needs (prompt, output, model, token counts, cost, latency, tool arguments and returns, retrieval chunks); diagnose a failed invocation from the trace alone in under sixty seconds using a one-page runbook you authored; and defend the platform choice against one alternative on framework fit, retention, self-hosting posture, and OTel compliance.
2. Publish a workflow-health dashboard a non-technical stakeholder can read without translation — five canonical tiles (runs per day, success rate against the structured-output contract, latency p50/p95, cost per successful run, fallback-path share), stakeholder-friendly captions in business language, and defensible target bands negotiated with the stakeholder up front; and defend a three-decision runbook the dashboard triggers (healthy, watch, escalate) so the stakeholder knows what action each coloured tile demands.
3. Attribute cost per workflow, per team, and per user through a gateway tier (Portkey, Helicone, OpenAI Traces, LiteLLM Proxy, or Vercel AI Gateway) with a four-to-six-tag taxonomy — `workflow_id`, `team_id`, `user_id`, `model`, `tier`, environment — attached on every provider call; and produce a payback-multiple memo with specific USD numbers (cost per run, runs per month, time saved per run, loaded cost of the human alternative) that cost-partners the [mod-111](../mod-111-roi-and-productivity-measurement) ROI story without a reconstruction job.
4. Author a lightweight 20-50 case golden set for a workflow prompt — representative inputs, expected outputs or deterministic asserts, failure-mode coverage declared on the record — run it with Promptfoo or DeepEval on every prompt change as a pre-merge or pre-deploy gate, prove the eval catches a planted regression you authored against the previous prompt, and name honestly what the goldset does NOT cover (long-tail inputs, emerging failure modes, statistical-significance claims) so the stakeholder knows where the lightweight regression stops.
5. Add an LLM-judge spot check for open-ended outputs with a short three-to-five-criterion rubric and a strict-JSON judge prompt the parser can defend; calibrate the judge against a 20-30 case human-labelled sample using Cohen's kappa for 0/1 criteria and mean absolute error for scaled criteria, and revise the rubric (not the judge model) when agreement falls below the floor you declared up front — recognising that the fix for a disagreeing judge is almost always rubric sharpening, not a bigger model.
6. Wire a human-in-the-loop sampling step for a high-stakes workflow — pre-action gate for irreversible writes, post-action review for reversible outputs, or shadow-mode comparison for a candidate change — with a defended sampling rate (every invocation, one-in-ten, one-in-fifty), a reviewer surface that captures the fields an auditor will ask for, and three concrete re-raise signals that bump the sampling rate; feed the CORRECTED and REJECTED reviewer labels back into the exercise-04 goldset so the loop closes and the next prompt change regresses against the failure modes real reviewers caught.
7. Name the lane boundary to `ai-eval-engineer` (peer, level 30, AI Engineering family) precisely — statistical-significance asks, 100+ case goldsets on production-representative distributions, eval-gated CI/CD, audit-grade eval methodology, cross-model benchmark design, Cohen's-kappa calibration against multiple annotators, drift-detection pipelines — recognise the concrete signals that trigger the handoff, and deliver the handoff artefacts (altitude memo, current goldset, judge rubric with calibration numbers, HITL label store, representative trace samples, dashboard snapshot, cost envelope, the unanswered question that forced the escalation, acceptable-ceiling budget) that compress the peer's ramp-up time from weeks to days.

The next module, [mod-109-workflow-guardrails-and-data-governance](../mod-109-workflow-guardrails-and-data-governance), picks up the traces, dashboards, and sampling surface this module installed and layers the guardrails and governance discipline on top. Where this module built the observability and evaluation that lets a stakeholder TRUST the workflow, mod-109 builds the controls that make the workflow DEFENSIBLE under audit.
