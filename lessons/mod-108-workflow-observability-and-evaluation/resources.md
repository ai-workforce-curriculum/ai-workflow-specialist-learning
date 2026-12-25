# Resources for mod-108-workflow-observability-and-evaluation (Workflow Observability, Tracing, Cost Monitoring, and Evaluation)

Primary references for each chapter. Links point to official vendor documentation, standards bodies, or primary research — not to secondary writing (marketing landing pages, blogs, aggregators). The intent is that the specialist can defend any citation from this file by pointing at a vendor docs page, a standards body, or a peer-reviewed paper, without routing through a third-party summary.

Because this module covers observability platforms, API gateway tiers, and evaluation frameworks whose vendors ship, revise, and reorganise features on a near-monthly cadence — product pages are renamed, feature flags move between preview and GA, pricing shifts, SDK APIs move between 0.x and 1.x — every URL cited here should be re-verified against the live documentation before being quoted in a hand-off memo, review comment, or externally visible artefact. Any claim in the chapters that reads as time-sensitive carries a `needs-research` marker. Treat the marker as a required pre-flight check, not an optional one, for anything that will leave the specialist's own workspace.

## Chapter 01 — Observability landscape and the four eval altitudes

The four-altitude framing (trace-level diagnostics / dashboards-plus-cost / lightweight-regression-plus-judge-plus-HITL / deep eval harness) and the lane boundary to `ai-eval-engineer` are curriculum-authored for this role. Supporting references:

- Internal `mod-101` — the role-scope and lane-boundary framing used across the track.
- Internal `mod-103` — the orchestration-platform taxonomy whose runs feed the trace surface this module instruments.
- Internal `mod-104` — the LLM provider API cost primitives (tokens, pricing, usage) the gateway tier meters.
- Internal `mod-105` — the prompt artefact and structured-output contract the golden-set regression tests against.
- Internal `mod-106` — the RAG shape whose retrieval steps become spans with chunk-level attributes.
- Internal `mod-107` — the bounded agent whose per-step spans, tool calls, and bound-trip events this module observes.

## Chapter 02 — Trace instrumentation (LangSmith, Langfuse, Arize Phoenix, W&B Weave)

- [LangSmith documentation](https://docs.smith.langchain.com/) — the LangSmith host, environment variables (`LANGSMITH_TRACING`, `LANGSMITH_API_KEY`, `LANGSMITH_PROJECT`), and `@traceable` decorator. The canonical docs host has migrated to `docs.langchain.com/langsmith`; the legacy host redirects.
- [Langfuse documentation](https://langfuse.com/docs) — the `@observe` decorator, OpenTelemetry-compatible ingest, and self-hosting model.
- [Arize Phoenix documentation](https://arize.com/docs/phoenix) — open-source Phoenix, OpenInference conventions, and the local-first OTLP trace store (Elastic License 2.0; SQLite or PostgreSQL as the trace store).
- [OpenInference semantic conventions](https://github.com/Arize-ai/openinference) — the attribute conventions Phoenix and sibling tools emit; the practitioner implementation of the Gen AI semconv surface.
- [Weights & Biases Weave documentation](https://docs.coreweave.com/products/wandb/weave/) — the `@weave.op` decorator, projects, and the Weave UI; the docs now live on the CoreWeave documentation site following the W&B acquisition, and CoreWeave Agent Lens is positioned as Weave's successor surface.
- [OpenTelemetry Gen AI semantic conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/) — the attribute standard the four platforms converge on (`gen_ai.request.model`, `gen_ai.usage.input_tokens`, `gen_ai.response.finish_reasons`, and so on); as of late 2026 the gen_ai namespace lives in a dedicated [semantic-conventions-genai repository](https://github.com/open-telemetry/semantic-conventions-genai) and every gen_ai attribute, span, event and metric is still marked Development stability — treat the surface as unstable.
- [OpenTelemetry Collector documentation](https://opentelemetry.io/docs/collector/) — the OTLP ingest layer for self-hosted observability stacks that fan traces out to multiple backends.
- [Python asyncio documentation](https://docs.python.org/3/library/asyncio.html) — the async primitives most tracing SDKs use under the hood; necessary context for understanding context-propagation inside async workflows.

## Chapter 03 — Workflow-health dashboard

- [LangSmith documentation](https://docs.smith.langchain.com/) — the LangSmith dashboards and monitoring views the chapter reaches for when the trace backend is already LangSmith.
- [Langfuse documentation](https://langfuse.com/docs) — Langfuse dashboards, metrics views, and the shape of the Langfuse metrics API for custom tiles.
- [Arize Phoenix documentation](https://arize.com/docs/phoenix) — Phoenix dashboards and the exportable DataFrame surface the chapter uses for BI-on-traces.
- [Weights & Biases Weave documentation](https://docs.coreweave.com/products/wandb/weave/) — Weave dashboards and the W&B charts surface (docs now on the CoreWeave site post-acquisition; legacy `weave-docs.wandb.ai` redirects).
- [Grafana documentation](https://grafana.com/docs/grafana/latest/) — the visualisation layer the chapter cites when the organisation already runs Grafana over Prometheus / ClickHouse / a trace export.
- [Microsoft Power BI documentation](https://learn.microsoft.com/en-us/power-bi/) — the common enterprise visualisation surface the business stakeholder is most likely to already have open; the chapter uses it as the "stakeholder-native" pane when the specialist is inside a Microsoft shop.
- Google SRE Book, [Monitoring Distributed Systems — The Four Golden Signals](https://sre.google/sre-book/monitoring-distributed-systems/) — the dashboard-design anchor the chapter leans on (latency, traffic, errors, saturation) when picking the five stakeholder-facing tiles.
- Google SRE Workbook, [Alerting on SLOs](https://sre.google/workbook/alerting-on-slos/) — the SLO primer behind the chapter's target-band discipline (define a target, define an alert threshold, alert on multi-window burn rate rather than single-sample dips).

## Chapter 04 — Cost attribution through the gateway tier

- [Portkey documentation](https://portkey.ai/docs) — the Portkey gateway; virtual keys, metadata attachment, workspaces, and the per-request tagging surface the chapter uses for `workflow_id` / `team_id` / `user_id` breakdowns (Python SDK currently distributed as `portkey-ai`, importable as `from portkey_ai import Portkey`).
- [Helicone documentation](https://docs.helicone.ai/) — the Helicone gateway; custom properties (`Helicone-Property-[Name]` headers), user tracking, and the Helicone cost-breakdown UI.
- [OpenAI Agents API tracing documentation](https://developers.openai.com/api/docs/guides/agents-api/tracing) — OpenAI's native traces surface for organisations routing predominantly through OpenAI; inspects agent activity in the OpenAI dashboard and exports session traces as OTLP JSON. The OpenAI developer docs host is `developers.openai.com`; the legacy `platform.openai.com/docs/` origin redirects.
- [OpenAI Admin APIs documentation](https://developers.openai.com/api/docs/guides/admin-apis) — the Admin APIs and admin-key surface used for programmatic cost / usage roll-ups into a finance pipeline (requires an organisation admin key; the legacy `platform.openai.com` API-reference path for usage redirects into this surface).
- [Vercel AI Gateway documentation](https://vercel.com/docs/ai-gateway) — the Vercel-native gateway for Vercel-hosted stacks; routing, caching, provider failover, budgets, and observability (per-request logs, cost tracking) on top of a hosted `https://ai-gateway.vercel.sh` API that can be called from any host.
- [OpenAI pricing](https://openai.com/api/pricing/) — authoritative per-token pricing for OpenAI models. Re-verify against the live page before quoting any dollar figure; the top-of-file disclaimer applies most strongly here.
- [Anthropic pricing](https://www.anthropic.com/pricing) — authoritative per-token pricing for Claude models (the legacy `anthropic.com/pricing` URL now redirects to `claude.com/pricing`; for the Platform-docs pricing surface, see `platform.claude.com/docs/en/about-claude/pricing`). Re-verify before quoting a dollar figure.
- [Google Cloud Vertex AI pricing](https://cloud.google.com/vertex-ai/generative-ai/pricing) — authoritative per-token pricing for Gemini models on Vertex AI (Google has rebranded the broader surface toward "Gemini Enterprise Agent Platform" and pricing may be surfaced under that banner; Vertex and the AI Studio surface have diverged on pricing for the same model family in the past). Re-verify before quoting a dollar figure.

## Chapter 05 — Lightweight golden-set evals (Promptfoo / DeepEval)

- [Promptfoo documentation](https://www.promptfoo.dev/docs/) — the Promptfoo YAML config shape, assert types (`contains`, `equals`, `is-json`, `javascript`, `llm-rubric`), and the `promptfoo eval` CLI.
- [Promptfoo llm-rubric assert reference](https://www.promptfoo.dev/docs/configuration/expected-outputs/model-graded/llm-rubric/) — the model-graded assert the chapter uses for rubric-scored outputs; sends the criteria and model output to the configured grader.
- [DeepEval documentation](https://deepeval.com/) — the DeepEval test shape, `LLMTestCase`, `assert_test`, and the metrics catalogue. The canonical docs host is now `deepeval.com`; the legacy `docs.confident-ai.com` host redirects here.
- [DeepEval G-Eval metric reference](https://deepeval.com/docs/metrics-llm-evals) — the G-Eval rubric metric the chapter cites for criterion-driven scoring; mandatory parameters are `name`, `criteria`, and `evaluation_params`, with `criteria` and `evaluation_steps` mutually exclusive.
- [OpenAI Evals repository](https://github.com/openai/evals) — reference vocabulary for eval authoring (eval, spec, registry); not the recommended tool for lightweight work at the specialist's altitude, but a useful vocabulary anchor when the organisation already uses it.
- [EleutherAI lm-evaluation-harness](https://github.com/EleutherAI/lm-evaluation-harness) — the open-source benchmark harness used for public-benchmark reproduction; reference only, well above the specialist's scope but worth recognising by name.
- Liang et al. 2022, [HELM: Holistic Evaluation of Language Models](https://arxiv.org/abs/2211.09110) — the methodology anchor for how eval sets are constructed, what dimensions are reported, and why "a single accuracy number" is rarely a defensible quality claim.

## Chapter 06 — LLM-judge spot checks and calibration

- Zheng et al. 2023, [Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/abs/2306.05685) — the primary anchor for LLM-as-judge methodology, the catalogue of failure modes (position bias, verbosity bias, self-enhancement bias), and the reference numbers the chapter cites when motivating calibration.
- Chiang & Lee 2023, [Can Large Language Models Be an Alternative to Human Evaluations?](https://arxiv.org/abs/2305.01937) — companion anchor on when LLM judges are an acceptable proxy for human judgment and when they systematically are not.
- Wang et al. 2023, [Large Language Models are not Fair Evaluators](https://arxiv.org/abs/2305.17926) — the fairness / position-bias paper; the empirical result the chapter uses when arguing for randomising candidate order inside a pairwise judge.
- Liu et al. 2023, [G-Eval: NLG Evaluation using GPT-4 with Better Human Alignment](https://arxiv.org/abs/2303.16634) — the G-Eval paper the DeepEval metric is built on; the chain-of-thought-prompting-for-evaluation methodology the chapter's rubric templates descend from.
- Chan et al. 2023, [ChatEval: Towards Better LLM-based Evaluators through Multi-Agent Debate](https://arxiv.org/abs/2308.07201) — multi-agent judge methodology; cited as `ai-eval-engineer` scope when the specialist's single-judge rubric is not enough.
- Cohen 1960, [A Coefficient of Agreement for Nominal Scales](https://journals.sagepub.com/doi/10.1177/001316446002000104) — the primary reference for Cohen's kappa, the inter-annotator agreement statistic the chapter uses to quote a defensible agreement rate between the LLM judge and the human-labelled baseline. The SAGE copy is paywalled for non-subscribers; the [Wikipedia page on Cohen's kappa](https://en.wikipedia.org/wiki/Cohen%27s_kappa) is the working-grade fallback when SAGE access is unavailable.
- [scikit-learn Cohen's kappa reference](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html) — the practical compute surface (`sklearn.metrics.cohen_kappa_score`) the chapter reaches for when the specialist needs to quote a kappa number from a labelled spreadsheet.

## Chapter 07 — Human-in-the-loop sampling

- [LangGraph human-in-the-loop documentation](https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/) — the `interrupt(payload)` primitive, which pauses the graph at a node and sends a value out, and the `Command(resume=value)` pattern used to resume the same thread with the reviewer's decision (the value becomes the return value of the paused `interrupt()` call); a checkpointer and a stable `thread_id` are required.
- [LangGraph interrupt reference](https://langchain-ai.github.io/langgraph/reference/types/#langgraph.types.interrupt) — the API-level reference for the interrupt primitive. <!-- needs-research: confirm current URL and type signatures at date of use. -->
- [Power Automate approvals documentation](https://learn.microsoft.com/en-us/power-automate/get-started-approvals) — the "Start and wait for an approval" action; the low-code HITL surface a specialist inside a Microsoft shop will most often reach for. <!-- needs-research: confirm current documentation path, connector surface, and approval-type roster at date of use. -->
- [Copilot Studio actions and approvals](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-actions) — Copilot Studio's approval-shaped surfaces for workflows authored inside the Copilot Studio canvas. <!-- needs-research: the actions / plugins surface has been reorganised across multiple releases; confirm current path and action-type roster at date of use. -->
- [Argilla documentation](https://argilla.io/) — reviewer-grade labelling UI for the HITL review form when the review is more structured than a one-click approve/reject (e.g., rubric-scored or free-text annotation). <!-- needs-research: confirm current documentation path and installation options (managed vs self-hosted) at date of use. -->
- [Label Studio documentation](https://labelstud.io/) — open-source labelling platform; the common alternative to Argilla when the organisation already runs Label Studio for ML labelling. <!-- needs-research: confirm current documentation path and current OSS vs enterprise feature split at date of use. -->
- [NIST AI RMF 1.0 Playbook — Govern function](https://airc.nist.gov/AI_RMF_Knowledge_Base/Playbook) — the governance frame HITL discipline lives inside; the chapter anchors "which workflows require mandatory human review" to Govern 1.3 and Manage 4.1. <!-- needs-research: confirm current path and function numbering at date of use; the Playbook has been reorganised between Playbook v1 and subsequent revisions. -->

## Chapter 08 — Lane boundary: `ai-eval-engineer`

The handoff to `ai-eval-engineer` is curriculum-authored for this role. Supporting references:

- Internal role definitions — `ai-eval-engineer` (level 30, AI Engineering family).
- Internal `mod-110-workflow-deployment-and-lifecycle` — the module eval-gated CI/CD lives inside at the specialist's altitude; `ai-eval-engineer` owns the research-grade version of the same gate.
- Internal `mod-111-roi-and-productivity-measurement` — the module the cost side of the ROI story lives inside; chapter 04's cost attribution is the plumbing that feeds it.
- [Eugene Yan — Patterns for Building LLM-based Systems](https://eugeneyan.com/writing/llm-patterns/) — a well-maintained practitioner reference on evaluation patterns, referenced as `ai-eval-engineer`-adjacent further reading. Called out honestly as one of the two narrow exceptions in this file to the "no secondary writing" rule, admitted because it is maintained in the open, cites its own primary sources, and is the single most widely referenced practitioner summary of the eval pattern space.
- [Hugging Face Open LLM Leaderboard methodology](https://huggingface.co/spaces/open-llm-leaderboard/open_llm_leaderboard) — reference for how public-benchmark methodologies are constructed, scored, and revised; cited when the specialist is asked "how does our eval score compare to the leaderboard?" and needs to say what the leaderboard is actually measuring. <!-- needs-research: the leaderboard has been revised multiple times (v1 → v2 → Arena-Hard-adjacent variants); confirm current methodology version at date of use. -->
- [Arize AI documentation — LLM evaluation](https://arize.com/docs/) — a primary-vendor technical surface on LLM evaluation methodology (not the marketing surface); useful for the vocabulary `ai-eval-engineer` will use in the handoff conversation. <!-- needs-research: confirm current documentation path and whether the page sits under Arize AX or Phoenix at date of use. -->

## Standards and specifications

Governance and interoperability references reused across the module:

- [OpenTelemetry Gen AI semantic conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/) — the canonical attribute schema for LLM-call spans; the convergence point for every trace backend in chapter 02.
- [OpenInference semantic conventions](https://github.com/Arize-ai/openinference) — the practitioner implementation of Gen AI semconv the Phoenix / Arize ecosystem emits.
- [NIST AI Risk Management Framework 1.0 (AI 100-1)](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf) — the baseline AI RMF; Govern, Map, Measure, Manage functions.
- [NIST AI RMF Generative AI Profile (AI 600-1)](https://airc.nist.gov/AI_RMF_Knowledge_Base/AI_RMF/Uses/GenAI-Profile) — GenAI-specific profile; the frame used for observability and evaluation controls at this altitude.
- [ISO/IEC 42001:2023 — AI management systems](https://www.iso.org/standard/81230.html) — AIMS standard; evaluation methodology, trace retention, and documentation requirements map to this.
- [Regulation (EU) 2024/1689 (EU AI Act)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) — transparency, documentation, and ongoing-monitoring obligations for high-risk AI systems; the regulatory anchor for the dashboard and HITL audit-trail surfaces.
- [OWASP Top 10 for LLMs (2025)](https://genai.owasp.org/llm-top-10/) — authoritative taxonomy; the dashboard, cost, and HITL sections intersect LLM02 (Sensitive Information Disclosure, because trace attributes may carry PII), LLM05 (Improper Output Handling, which the structured-output success-rate tile catches), and LLM09 (Overreliance, which HITL sampling defends against).
- [JSON Schema specification](https://json-schema.org/specification.html) — the schema language used for `expected_contract` in goldset cases and for strict-JSON judge outputs in chapter 06.

## Companion repositories in this curriculum

- [`ai-workflow-specialist-solutions`](https://github.com/ai-workforce-curriculum/ai-workflow-specialist-solutions) — reference solutions for exercises and labs across the track.
- Adjacent modules in this track, in order:
    - [`mod-101-ai-workflow-specialist-position-and-foundations`](../mod-101-ai-workflow-specialist-position-and-foundations)
    - [`mod-102-workflow-design-and-process-discovery`](../mod-102-workflow-design-and-process-discovery)
    - [`mod-103-low-code-ai-orchestration-platforms`](../mod-103-low-code-ai-orchestration-platforms)
    - [`mod-104-llm-provider-apis-in-workflows`](../mod-104-llm-provider-apis-in-workflows)
    - [`mod-105-workflow-prompt-engineering`](../mod-105-workflow-prompt-engineering)
    - [`mod-106-rag-as-a-workflow-step`](../mod-106-rag-as-a-workflow-step)
    - [`mod-107-agent-configuration-in-workflows`](../mod-107-agent-configuration-in-workflows)
    - [`mod-108-workflow-observability-and-evaluation`](./README.md)
    - [`mod-109-workflow-guardrails-and-data-governance`](../mod-109-workflow-guardrails-and-data-governance)
    - [`mod-110-workflow-deployment-and-lifecycle`](../mod-110-workflow-deployment-and-lifecycle)
    - [`mod-111-roi-and-productivity-measurement`](../mod-111-roi-and-productivity-measurement)
    - [`mod-112-change-management-and-enablement`](../mod-112-change-management-and-enablement)

## Lane-boundary roles referenced across the module

- `ai-eval-engineer` (level 30, AI Engineering family) — the module's primary lane boundary. Deep eval harnesses with labelled production-representative sets, judge calibration research with Cohen's kappa against multiple human annotators, eval-gated CI/CD where a regression blocks deployment at statistical power, cross-model benchmarks, drift detection on production distributions. Chapter 08 is the full handoff shape; the specialist stops at twenty-to-fifty-case golden-set regressions, a short judge rubric with a declared agreement rate against ten-to-twenty human labels, and HITL sampling with a review form.
- `agent-platform-engineer` (level 40, AI Infrastructure family) — the shared observability fleet, cross-workflow dashboards, FinOps-grade cost attribution across the organisation, shared goldset / judge infrastructure, and the shared gateway tier itself. Inherited via `mod-107` chapter 07; this module's per-workflow signals route to the same shared pane the role operates.
- `ai-risk-engineer` (level 25, peer) — high-stakes workflow safety review for regulated surfaces; HITL discipline overlap on which workflows require mandatory human review and which HITL review forms must capture a reviewer signature. Co-owned via `mod-109`.
- `prompt-engineer` (level 30, AI Workforce family) — enterprise prompt library and evaluation framework at organisation scale; inherited via `mod-105`. The specialist's per-workflow golden set is a leaf in that organisation-scale evaluation catalogue; the handoff is upward when the eval surface needs to defend multiple workflows at once.
- `agentic-ai-engineer` (level 30, AI Engineering family) — bespoke agent evaluation harness research, agent-step-level trajectory evaluation, and the research-grade version of "did this agent's reasoning path regress?"; inherited via `mod-107` chapter 07. Where the specialist's goldset cannot answer an agent-trajectory question, the handoff is here.
- `rag-engineer` (level 30, AI Engineering family) — deep retrieval-quality evaluation (context precision, context recall, faithfulness at statistical scale with labelled retrieval sets); inherited via `mod-106`. Where the retrieval-quality signal in the dashboard is pointing at a retrieval problem rather than a generation problem, the handoff is here.
