# Workflow observability and evaluation — the landscape and the four eval altitudes

By the end of [`mod-107`](../mod-107-agent-configuration-in-workflows) the specialist could ship a bounded agent step as a node inside a larger workflow — a defended tool list, a structured output contract, MCP client wiring filtered through an allowlist, and the five production bounds (max steps, max cost, max tool-call depth, timeout, deterministic retry) that keep the loop from running away. That is the shipping surface. This module is the discipline that makes the shipped surface legible to everyone else in the room. An agent that nobody can trace is an agent nobody can debug; a workflow whose cost nobody can attribute is a workflow Finance will defund; a prompt change nobody evaluated is a prompt change that will regress quality in a way a smoke test cannot catch; a high-stakes decision with no audit trail is a compliance incident waiting to be filed. The module turns the agent from "works on my laptop" into "legible to an operator, a business owner, a cost owner, and an auditor, all on the same traces".

The purpose of this chapter is to name the altitudes clearly before any SDK, trace backend, or eval framework lands in the next seven chapters. Workflow observability and evaluation is a surface that collapses at least four distinct jobs into one word — "evals" — and routinely assigns the deepest of them to the wrong role. Without the altitude framing, every chapter that follows becomes a shopping list of tracing SDKs and eval libraries rather than a defended lane the specialist can ship inside of. The prior modules supply the inputs: [`mod-103`](../mod-103-low-code-ai-orchestration-platforms) is the graph each span ultimately roots in; [`mod-104`](../mod-104-llm-provider-apis-in-workflows) names the provider calls the gateway tier will meter; [`mod-105`](../mod-105-workflow-prompt-engineering) is the prompt artefact a golden-set eval regresses against; [`mod-106`](../mod-106-rag-as-a-workflow-step) is the retrieval surface that ships its own retrieval-quality metrics into the dashboard; [`mod-107`](../mod-107-agent-configuration-in-workflows) is the agent whose every step, tool call, and bound trip this module now wires into a trace.

## Motivation: failure modes this framing prevents

A level-25 workflow specialist who skips the eval-altitude framing tends to land in one of four failure modes within the first quarter of operating a workflow in production.

- **"The workflow silently degraded and we only found out from a customer."** The specialist shipped the workflow with a smoke test, declared victory, and moved on. Six weeks later the upstream provider shifted a default behaviour, a tool started returning an extra wrapper object, or the retrieval index drifted — and the structured-output contract from `mod-105` silently started failing on ten percent of invocations. There is no dashboard; there is no trace store with a success-rate chart; there is nothing to alert on. The first signal is a stakeholder forwarding a screenshot. Chapter 02's trace instrumentation and chapter 03's health dashboard are the discipline that prevents this. A level-25 workflow without a dashboard is a workflow whose owner has outsourced quality signal to the customer.
- **"Finance asked for the ROI and we had no cost number."** The specialist can describe the workflow, can describe the agent, can describe the stakeholders. The one thing they cannot produce is a defended per-invocation cost — "roughly a cent, maybe two" is not an answer the Finance partner will accept into a ROI model. The provider invoices are a single line at the account level, the gateway (if there is one) is not tagged with workflow identity, and reconstructing cost after the fact means scraping trace exports and guessing. Chapter 04's cost attribution through a gateway tier — Portkey, Helicone, LiteLLM, OpenAI's platform metering, whichever one the organisation runs — is the lever that makes this answerable without a scrape job. [`mod-111`](../mod-111-roi-and-productivity-measurement) consumes the output; this module installs the plumbing.
- **"We changed the prompt and quality regressed in a way smoke tests didn't catch."** The specialist improved the prompt — tightened a constraint, added a few-shot, reshaped the Format slot — and the eight hand-picked smoke cases all still passed. Two weeks later the stakeholder flags a new failure mode on a case that was never in the smoke set. There was no golden set of twenty-to-fifty representative cases, there was no LLM-judge spot check on the broader set, there was no diff between the previous prompt's score and the new prompt's score. Chapters 05 and 06 — a lightweight golden-set regression run and an LLM-as-judge spot-check calibrated against a small human-labelled sample — are the discipline that catches this regression before it ships. The deep eval harness that defends statistical significance at scale is NOT in this module; the twenty-to-fifty-case regression that catches obvious prompt-induced drift IS.
- **"High-stakes workflow produced a bad output and we have no audit trail to review."** The workflow writes to a system of record, or drafts customer-visible correspondence, or files a regulatory artefact. A specific invocation produces a wrong output and the stakeholder asks "what did it see, what did it do, who signed off?". Without HITL (human-in-the-loop) sampling, there is no record of who reviewed what; without trace attributes carrying input, retrieval chunks, tool calls, and output, there is no audit stream to reconstruct the decision from. Chapter 07 installs HITL sampling for the high-stakes tier of workflows; chapter 02's span attributes supply the audit material.

Each failure mode has a concrete remedy in the chapters that follow. All of the remedies depend on the specialist being able to say, before any backend choice, which eval altitude the request lives at and therefore whose signal they are producing.

## Three stakeholder audiences for the same traces

A trace captured once serves three different readers, and the module keeps the three audiences separate on purpose. The same span data gets reshaped into three surfaces because the questions do not overlap.

- **The specialist as operator, diagnosing a failure.** The question is "which step broke on invocation `wf_01HX…`, what was its input, what did the model return, which tool call failed, and at what cost?". The surface is a trace view with per-step spans, the full prompt and output as attributes, tool-call arguments and returns, latency breakdown, and error status. The reader is one person with technical depth, drilling into a single invocation. LangSmith, Langfuse, Arize Phoenix, and Weights & Biases Weave all shape this view; chapter 02 picks a stack and ships it. <!-- needs-research: confirm current product naming for Phoenix (Arize AX) and Weave in Dec 2026 docs -->
- **The non-technical business stakeholder, reading a health dashboard.** The question is "is the workflow working this week?". The surface is five tiles — invocations per day, success rate against the structured-output contract, P95 latency, cost per successful run, fallback share — refreshed on a schedule the stakeholder can live inside of. No span drill-down, no prompt text, no trace IDs. The dashboard rolls up the same traces into stakeholder-legible numbers. Chapter 03 is this surface.
- **The finance or platform owner, attributing cost.** The question is "which workflow, which team, which end user spent what on model tokens this month?". The surface is a gateway-tier cost report broken down by tag — `workflow_id`, `team_id`, `user_id`, `model`, `tier`. The gateway (Portkey, Helicone, LiteLLM Proxy, or a provider's own usage API) is the single meter the organisation reconciles from; the workflow attaches its tags on every call so the breakdown is possible without a reconstruction job. Chapter 04 wires this. <!-- needs-research: confirm Portkey/Helicone/LiteLLM Proxy as the dominant gateway options and their current tagging/metadata parameter names -->

The three audiences read different slices of the same trace store. The specialist's job is to instrument once (chapter 02), roll up for the business reader (chapter 03), and tag for the cost owner (chapter 04) — the same data, three legible shapes.

## The four eval altitudes

The word "eval" covers at least four different jobs in the industry, and the role that owns each is different. Call them trace-level diagnostics, dashboards-plus-cost, lightweight-regression-plus-judge-plus-HITL, and deep eval harness. Every "we need to evaluate this" conversation the specialist walks into resolves to one of the four, and the altitude dictates the deliverable, the tool choice, the owner, and the handoff.

### Altitude 1 — Trace-level diagnostics (chapter 02)

A span-per-step record of every workflow invocation, captured as it runs, queryable after the fact. The upstream edge is the workflow graph from `mod-103` and the agent step from `mod-107`; the downstream edge is a trace view a human operator reads one invocation at a time. The instrumentation is framework-native (LangSmith for LangGraph / LangChain, Langfuse as a self-hostable alternative, Arize Phoenix for OpenTelemetry-rooted Python stacks, Weights & Biases Weave for the W&B ecosystem) or OpenTelemetry Gen AI-semconv-compliant for stacks that do not sit on one of those frameworks. <!-- needs-research: confirm OpenTelemetry Gen AI semantic conventions stability status in Dec 2026 — still experimental or GA? --> The attributes the specialist captures on each span are the ones that make a failure diagnosable from the trace alone: the full prompt, the full model output, tool-call arguments and returns, retrieval chunks, latencies, token counts, cost, and the bound-trip status when any of `mod-107`'s five bounds fired.

The deliverable is a trace store with retention that outlives a stakeholder's "did you see what happened yesterday?" cycle, a per-workflow attribute schema the specialist can defend, and a one-page runbook that says "when a user reports a bad output, open the trace by `invocation_id`, look at these four spans in this order". The owner is the specialist. Chapter 02 is the depth.

### Altitude 2 — Dashboards and cost (chapters 03–04)

A rollup of the trace data from altitude 1 into two surfaces: a stakeholder-legible health dashboard (chapter 03) and a cost-attribution breakdown through a gateway tier (chapter 04). The dashboard surface answers "is the workflow healthy?" with runs per day, success rate, P95 latency, cost per successful run, and fallback share. The cost surface answers "who spent what?" with `workflow_id`, `team_id`, `user_id`, `model`, and `tier` tags attached to every provider call so the gateway can break the invoice down without a reconstruction job.

The deliverable is a dashboard the business stakeholder bookmarks and a monthly cost report Finance accepts. The owner is the specialist. Framework choice is driven by what the organisation already runs — if the trace backend is LangSmith, its dashboards are the first thing to reach for; if the organisation runs Grafana over a Prometheus or ClickHouse backend, export the metrics there; if neither, chapter 03 names a minimum-viable default.

### Altitude 3 — Lightweight golden set, LLM judge, HITL sampling (chapters 05–07)

The quality-regression surface the specialist runs on every prompt change. Twenty to fifty representative inputs — the golden set — exercised against the workflow on each candidate prompt or configuration change; a short rubric (two to five criteria) scored by an LLM-as-judge; a small human-labelled baseline (ten to twenty cases the specialist labels themselves) that calibrates the judge against human judgment so the specialist can quote a defensible agreement rate; and a HITL sampling policy for high-stakes workflows that routes a configured fraction of production invocations to a human reviewer with a short review form. Promptfoo and DeepEval are the dominant open-source harnesses at this altitude <!-- needs-research: confirm Promptfoo and DeepEval as the dominant OSS eval harnesses in Dec 2026 and their relative positioning -->; LangSmith, Langfuse, and Braintrust ship built-in eval runners at this altitude that bind directly to their trace stores.

The deliverable is a fifty-case regression that runs in minutes on a prompt change, a judge rubric with a declared agreement rate against the human-labelled baseline, and a HITL review surface the specialist can point to in an audit. The owner is the specialist. Chapters 05, 06, and 07 are the depth. This altitude explicitly stops at "catches obvious regression on a lightweight set, calibrated well enough to defend in a weekly review" — it is not the research-grade eval harness that defends a quality claim in a regulated audit at scale.

### Altitude 4 — Deep eval harness, judge calibration research, eval-gated CI/CD (chapter 08, OUT of scope)

The research-grade eval surface that defends statistical significance at scale: a labelled set that is a true representative sample of production distribution (not twenty hand-picked cases), judge calibration that quotes Cohen's kappa against multiple human annotators with inter-annotator agreement measured, eval-gated CI/CD where a prompt change that regresses the eval harness blocks the deployment pipeline, model-vs-model A/B testing at statistical power, drift detection with distribution-shift metrics. The owner is `ai-eval-engineer` (peer at level 30, AI Engineering family). Chapter 08 names the handoff; the altitude is out of this module's lane. When the request is "we need the eval methodology for the auditor", the answer is `ai-eval-engineer`, not another chapter in this module.

## Vocabulary primer

Two vocabularies the rest of the module uses without re-defining. Learn both now.

### Observability vocabulary

- **Trace.** The full record of one workflow invocation, from the HTTP or event entry point through every step, tool call, model call, and return. Identified by a single `trace_id` the specialist can grep across logs.
- **Span.** A single unit of work inside a trace — one step, one tool call, one model call, one retrieval. Spans nest; a workflow trace has a root span, step-level child spans, and tool-level grandchild spans.
- **Attribute.** A key-value pair attached to a span — the prompt text, the model name, the token count, the cost, the `workflow_id`. The attributes the specialist attaches on each span determine whether the trace is diagnosable or opaque.
- **Event.** A timestamped record attached to a span for a thing that happened inside it but did not have its own span — a retry attempt, a bound trip, a cache hit.
- **OpenTelemetry Gen AI semantic conventions.** The industry-standard attribute schema for LLM calls — `gen_ai.request.model`, `gen_ai.usage.input_tokens`, `gen_ai.response.finish_reasons`, and so on. <!-- needs-research: confirm Gen AI semconv attribute names and current stability in Dec 2026 --> Using the conventions means a trace from one vendor's SDK reads cleanly in another vendor's viewer.
- **Gateway tier.** The HTTP proxy the workflow routes provider calls through — Portkey, Helicone, LiteLLM Proxy, or a provider's own metering endpoint. The gateway is the single meter for cost, latency, retries, and fallback; chapter 04 is the depth.
- **Framework-native tracing.** LangSmith for LangGraph and LangChain, Langfuse as a self-hostable alternative that supports many frameworks, Arize Phoenix as an OpenTelemetry-rooted option, Weights & Biases Weave as the W&B-ecosystem option. <!-- needs-research: confirm these four as the dominant framework-native tracing options in Dec 2026 and their current product positioning -->

### Eval vocabulary

- **Golden set.** Twenty to fifty representative inputs with expected outputs or rubric scores. The lightweight regression harness runs every candidate change against the golden set; a score regression blocks the change.
- **Regression.** A measurable drop in quality on the golden set between two versions of the workflow. The specialist's smoke test checks a handful of cases; a regression harness checks the whole golden set and reports a delta.
- **LLM-as-judge.** A model-driven scorer that reads a workflow output and a rubric and emits a score. Cheap and fast; needs calibration to be trusted.
- **Judge calibration.** The discipline of comparing the LLM judge's scores against a small human-labelled baseline (ten to twenty cases) and quoting an agreement rate. Chapter 06 is the specialist's version of this; the research-grade version (Cohen's kappa against multiple human annotators) is `ai-eval-engineer`'s.
- **Human-labelled baseline.** The small set of cases the specialist labels themselves so the judge's scores can be compared against a human signal. Ten to twenty cases is the lightweight minimum.
- **HITL sampling.** A production-time policy that routes a configured fraction of invocations (one in ten, one in fifty, every invocation on the high-stakes tier) to a human reviewer with a short review form. Chapter 07 installs this.

## What this module does NOT cover

The negatives are as important as the positives. The specialist does NOT own research-grade eval methodology, does NOT own judge calibration beyond "ten-to-twenty-case agreement rate", does NOT build eval harnesses that run as deployment gates in CI with statistical power analysis, does NOT run model-vs-model A/B experiments at scale, does NOT design the drift-detection pipeline on production distributions, does NOT publish the eval methodology that defends a regulatory claim. All of those belong to `ai-eval-engineer` (peer at level 30, AI Engineering family). Chapter 08 names the signals that trigger the handoff and the artefacts that compress the ramp.

Similarly, the cross-workflow observability plane — "across every workflow in the organisation, what is the P99 latency, the cost burn, the error rate, the top-failing step?" — belongs with `agent-platform-engineer` (higher at level 40, AI Infrastructure family), named back in [`mod-107`](../mod-107-agent-configuration-in-workflows) chapter 07. The specialist instruments per-workflow and ships to whatever shared pane the platform runs; the pane itself is not the specialist's lane.

## Chapter preview

The remaining chapters go to depth inside the first three eval altitudes this chapter framed; the fourth is named and handed off.

| # | Chapter | Objective covered |
|---|---|---|
| 02 | [Trace instrumentation — LangSmith, Langfuse, Phoenix, Weave](02-trace-instrumentation-langsmith-langfuse-phoenix-weave.md) | Span-per-step trace capture, attribute schema, OpenTelemetry Gen AI semconv |
| 03 | [Workflow-health dashboard for stakeholders](03-workflow-health-dashboard-for-stakeholders.md) | Runs per day, success rate, P95 latency, fallback share — stakeholder-legible rollup |
| 04 | [Cost attribution through the gateway tier](04-cost-attribution-through-the-gateway-tier.md) | Portkey / Helicone / LiteLLM tags, per-workflow / team / user breakdown |
| 05 | [Golden-set evals with Promptfoo or DeepEval](05-golden-set-evals-with-promptfoo-or-deepeval.md) | 20–50-case regression on every prompt change |
| 06 | [LLM-judge spot checks and calibration](06-llm-judge-spot-checks-and-calibration.md) | Short rubric, human-labelled baseline, agreement rate |
| 07 | [Human-in-the-loop sampling for high-stakes workflows](07-human-in-the-loop-sampling-for-high-stakes.md) | Sampling policy, review form, audit artefact |
| 08 | [Lane boundary: `ai-eval-engineer`](08-lane-boundary-ai-eval-engineer.md) | Where the specialist stops; the peer role that picks up |

Read in order. Chapter 02 is the primitive — without span-per-step traces, the three downstream surfaces (dashboard, cost, eval) have no substrate. Chapter 03 reshapes the traces for a non-technical reader. Chapter 04 attaches the tags that make cost attributable. Chapters 05–07 are the three lightweight-eval surfaces the specialist runs. Chapter 08 is the handoff that closes the module.

## Lane boundary preview

One peer role bounds the specialist's lane on the eval surface. Chapter 08 is the deep dive; naming it here so every intermediate chapter can point at the right lane.

**`ai-eval-engineer` — peer at level 30, AI Engineering family.** Deep eval harnesses with labelled production-representative sets, judge calibration with Cohen's kappa against multiple annotators, eval-gated CI/CD where a regression blocks deployment, model-vs-model A/B at statistical power, drift detection pipelines, published eval methodology that defends a regulatory claim. The moment the request requires defensible statistical significance, a methodology the auditor will read, or an eval that gates the deployment pipeline on a production-scale set, the work is `ai-eval-engineer`'s.

The specialist's lane is sharp. Twenty-to-fifty-case golden-set regressions, a short judge rubric with a declared agreement rate against ten-to-twenty human labels, and HITL sampling with a review form are IN. Anything that requires a claim about statistical power on the production distribution is OUT. Chapter 08 is the artefact handoff.

## How this chapter connects

- **Builds on [`mod-107`](../mod-107-agent-configuration-in-workflows).** The agent step from `mod-107` is the richest span this module traces — tool calls, bound trips, step counts, cost per iteration. The five production bounds from chapter 06 of `mod-107` surface here as trace events.
- **Builds on [`mod-105`](../mod-105-workflow-prompt-engineering) and [`mod-106`](../mod-106-rag-as-a-workflow-step).** The prompts and the retrieval configurations are the artefacts the golden-set regression regresses against; the retrieval chunks are the span attributes the diagnostic trace captures.
- **Builds on [`mod-104`](../mod-104-llm-provider-apis-in-workflows).** Every provider call the workflow makes is the thing the gateway tier meters; the structured-output contract is what the golden-set regression asserts against.
- **Builds on [`mod-103`](../mod-103-low-code-ai-orchestration-platforms).** The orchestration platform's graph is the trace tree. Each node becomes a span.
- **Feeds [`mod-109`](../mod-109-workflow-guardrails-and-data-governance).** The health dashboard and the HITL audit trail are the surfaces the governance plane consumes to defend "the workflow is operating within policy". Guardrail-trip events are span events.
- **Feeds [`mod-110`](../mod-110-workflow-deployment-and-lifecycle).** The lightweight golden-set regression from chapter 05 is the gate the specialist's deployment pipeline runs on every candidate change. "Did the eval score drop against the previous version?" is the deployment decision.
- **Feeds [`mod-111`](../mod-111-roi-and-productivity-measurement).** The per-invocation cost number from chapter 04 is the input to the ROI model. Without the cost attribution this module installs, the ROI story is a guess.
- **Hands off to `ai-eval-engineer` (chapter 08).** The signals that trigger the handoff — a regulatory audit asking for methodology, a statistical-significance question, a request to gate CI/CD at production scale — are named in the final chapter.

## Chapter summary

- The word "eval" covers four altitudes. Trace-level diagnostics, dashboards-plus-cost, and lightweight-regression-plus-judge-plus-HITL are this role's lane; the deep eval harness with statistical significance is `ai-eval-engineer`'s (peer at level 30).
- Four dominant failure modes this module prevents: silent degradation surfaced by a customer, missing cost number when Finance asks, prompt-induced regression the smoke test missed, high-stakes bad output with no audit trail.
- The same trace store serves three readers with three different questions: the operator diagnosing a failure, the business stakeholder reading a health dashboard, and the finance / platform owner attributing cost. The specialist instruments once and reshapes three ways.
- The seven remaining chapters go to depth inside the first three altitudes: trace instrumentation (chapter 02), health dashboard (chapter 03), cost attribution (chapter 04), golden-set regression (chapter 05), LLM-judge calibration (chapter 06), HITL sampling (chapter 07), and the lane boundary to `ai-eval-engineer` (chapter 08).
- The specialist does NOT own research-grade eval methodology, Cohen's-kappa judge calibration, eval-gated CI/CD on production distributions, or regulatory-audit eval methodology. Those are `ai-eval-engineer`'s lane; chapter 08 is the handoff.
