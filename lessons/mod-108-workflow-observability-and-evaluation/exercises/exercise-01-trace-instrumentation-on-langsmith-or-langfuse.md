# Exercise 01: Trace instrumentation on LangSmith or Langfuse

*__Estimated effort:__ 2.5 hours · __Output:__ instrumented workflow bundle, trace samples, diagnosis walk-through, defence memo*

## Objective

Wire LangSmith OR Langfuse into an existing workflow — the bounded agent from `mod-107` exercise 02, or the RAG chain from `mod-106` exercise 05 — so every step of the workflow emits a named span and a failure can be diagnosed from the trace alone. The chapter-02 claim is that print statements inside orchestration nodes are the anti-pattern; this exercise is where the specialist proves they have replaced that anti-pattern with a span tree. Produce three trace samples (happy path, escalation, deliberately broken input) and a one-page diagnosis walk-through a reviewer can follow in under 60 seconds.

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 02](../02-trace-instrumentation-langsmith-langfuse-phoenix-weave.md).
- Completed `mod-107` exercise 02 (the bounded LangGraph agent) OR `mod-106` exercise 05 (the RAG workflow). The exercise uses one of them as the instrumentation target; pick the scenario below that matches what you already have.
- An account on LangSmith (`https://smith.langchain.com/`) OR a running Langfuse instance (self-hosted via Docker Compose, or the Langfuse Cloud free tier at `https://cloud.langfuse.com/`). Both free tiers carry this exercise comfortably.
- A model-provider key (OpenAI, Anthropic, Azure OpenAI, Bedrock — whichever your organisation permits). Budget at most $3 of real spend; three trace runs do not add up to much.
- Python 3.11+ with LangChain / LangGraph plus the LangSmith OR Langfuse SDK pinned in a `requirements.txt` committed with the exercise.

## Scenario

Pick ONE of three. The first two reuse prior work; the third stands up a fresh minimal workflow for anyone who skipped the earlier exercises.

- **Scenario A — the HR triage agent from `mod-107` exercise 02.** Instrument the existing LangGraph agent so every tool call and every LLM call emits a named span under one root workflow span.
- **Scenario B — the RAG chain from `mod-106` exercise 05.** Instrument the Retrieve → Prompt-build → Answer chain; retrieval results appear as a `RETRIEVER`-kind span with the chunks, scores, and source IDs visible.
- **Scenario C — a fresh three-step workflow** if neither prior exercise is available. Minimum shape: `classify_input` → `retrieve_from_small_corpus` → `draft_reply`. Two LLM calls, one tool call, three named stages. A ten-document local markdown corpus is sufficient; this is not a retrieval-quality exercise.

Whichever scenario you pick, the drill is identical — the target is the span tree, not the workflow's business logic.

## Deliverables

All deliverables live under `exercise-01/` in your exercise repo.

- `workflow.py` (or the existing entry-point from `mod-106` / `mod-107`) with trace instrumentation added. Framework-native decorators for LangChain / LangGraph flows; explicit `@traceable` (LangSmith) or `@observe` (Langfuse) decorators on any custom glue — retriever wrappers, tool bodies, the top-level workflow function. Imports pinned.
- `.env.example` — required environment variables documented (names only; `LANGSMITH_API_KEY`, `LANGSMITH_PROJECT`, `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_HOST`, provider keys). NO real values.
- `span-map.md` — a table mapping each workflow step to its span name, span kind (`LLM` / `TOOL` / `RETRIEVER` / `CHAIN` / `AGENT`), and three to five key attributes you expect on the span (model id, truncated input, truncated output, input / output token counts, latency, tool name, retriever `k`, finish reason).
- `traces/` — exports (screenshots or trace-JSON) of three recorded runs: one happy-path, one escalation (or equivalent alternate-branch), one deliberately broken input (malformed JSON argument, missing retrieval hit, forced tool exception — your pick).
- `diagnosis-walkthrough.md` — for the broken-input trace: open the trace, identify the failing step in under 60 seconds of reading, cite the EXACT span attribute (`gen_ai.response.finish_reasons`, the tool exception text, a retriever `results_count=0`, a coercion error on the structured output) that exposes the failure. One page.
- `README.md` — the defence memo. Shape below.
- `requirements.txt` with pinned SDK versions you tested against.

## The defence memo shape

The memo in `README.md` reads as a stakeholder-facing handover. Paragraphs, not bullets. Structure:

- **Paragraph 1 — the workflow and the platform choice.** Which scenario (A / B / C), which vendor (LangSmith or Langfuse), why — stack fit, hosting constraints, data residency.
- **Paragraph 2 — the span map in one paragraph.** Which spans the workflow emits, what span kinds they carry, which attributes you expect on each. The `span-map.md` table is the full version; this paragraph is the narrative version.
- **Paragraph 3 — the three trace samples.** What each one proves: the happy-path trace proves the tree is complete; the escalation trace proves the branch attributes are legible; the broken-input trace proves diagnosability without re-running.
- **Paragraph 4 — PII handling.** What is in a committed payload, what you scrubbed, what you tested. If the scenario used only synthetic data, say so and justify it as sufficient for this exercise; if real data, name the scrubbing step.
- **Paragraph 5 — deferrals.** What is NOT in this exercise: the dashboard (exercise 02), per-call cost attribution (exercise 03), the regression goldset (exercise 04), the runtime guardrails that gate the trace plane itself (`mod-109`).

## Steps

1. **Pick the scenario and the platform** and write paragraph 1 of `README.md` before touching any code. If you cannot defend the vendor choice in three sentences, re-read the chapter-02 decision matrix.
2. **Install the SDK and flip the env vars.** For LangSmith: `LANGSMITH_TRACING=true`, `LANGSMITH_API_KEY`, `LANGSMITH_PROJECT` (LangSmith's current docs use these names; the older `LANGCHAIN_TRACING_V2` family is still accepted for back-compat — see <https://docs.langchain.com/langsmith/trace-with-langchain>). For Langfuse: `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_HOST`, plus the LangChain callback handler at invocation time (`from langfuse.langchain import CallbackHandler` on Langfuse SDK v3.x; earlier releases used `from langfuse.callback import CallbackHandler` — see <https://langfuse.com/docs/integrations/langchain/tracing>).
3. **Decorate the custom glue.** Framework-native calls (`ChatOpenAI.invoke`, `create_react_agent`, a `RetrievalQA` chain) auto-emit spans; your retriever wrapper, your tool bodies, and your top-level workflow function need explicit decorators with named `name=` and the right `run_type` / span kind so the UI renders the tree with human-readable names, not `langchain.runnable_1`.
4. **Run the workflow against the three inputs.** One input hits the confident / happy-path branch. One hits the escalation / alternate branch. One is deliberately broken — a question that forces a tool error, a query the retriever has no hits for, a payload the structured-output coercion rejects. Capture each trace URL or JSON export into `traces/`.
5. **Diagnose the broken run from the trace alone.** Open the trace, find the span where the failure localises, name the exact attribute that told you. Write that up as `diagnosis-walkthrough.md`. One page, two citations maximum, no handwaving.
6. **Populate `span-map.md`.** Five to eight rows is the right length; more than ten and you are documenting the SDK rather than the workflow.
7. **Write the memo. Commit the lot** and tag the commit `mod-108-ex-01` or equivalent.

## Acceptance criteria

- Every workflow step emits a NAMED span. Opening a trace shows a tree with human-readable step names (`retrieve_hr_kb`, `agent_react_loop`, `format_triage_decision`), not `langchain.runnable_1` or anonymous UUIDs.
- Token usage (input and output) and latency are visible on every `LLM`-kind span. If either is missing, the instrumentation is incomplete and the chapter-03 cost exercise cannot build on it.
- A reviewer can read `diagnosis-walkthrough.md` and identify the failing step from the trace alone in under 60 seconds. Pilot this with a colleague or re-read with fresh eyes; the one-liner test from chapter 02 is the bar.
- No real PII appears in any committed payload. If the scenario used real data, the memo cites the scrubbing step; if synthetic, the memo says so.
- The platform choice (LangSmith vs Langfuse) is defended in paragraph 1 of the memo with reasons grounded in the chapter-02 decision matrix, not vendor preference.
- `.env.example` lists variable NAMES only. A reviewer will grep the commit for leaked secrets; do not give them anything to find.

## What good looks like

- The `span-map.md` table is short — five to eight rows — and legible to someone who has never seen the code. A platform engineer glancing at it should be able to tell which span to look at for a given failure mode without opening `workflow.py`.
- The three trace samples genuinely cover different branches. The happy-path proves the tree is complete; the escalation proves the branch-specific attributes (why the model escalated, which tool was called instead) are legible; the broken-input trace proves the specialist can diagnose without re-running.
- The diagnosis walk-through is one page, not three. It cites one or two specific attributes (`gen_ai.response.finish_reasons=content_filter`, `search_hr_kb.results_count=0`, a tool exception's `error.type`), not a general narrative about what felt wrong.
- The specialist can show the happy-path trace to the stakeholder from paragraph 1 of the memo and the stakeholder will understand the shape of the workflow in under a minute. The trace tree is the specialist's best stakeholder diagram.

## Stretch goals

- **Emit OpenInference / OTel Gen AI semconv attributes explicitly** on every span even if the SDK writes them automatically — `gen_ai.system`, `gen_ai.request.model`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`, `gen_ai.response.finish_reasons`. Doing this by hand opens the door to multi-platform tracing later (the same workflow can be pointed at Phoenix or Weave with an exporter swap).
- **Instrument a low-code platform wrapper** (n8n Code node, Make custom app, Power Automate Azure Function action) so the orchestration step shows up as a span alongside the Python agent. Propagate a `workflow_trace_id` as described in chapter 02's low-code section; the cross-node tree should reassemble in the vendor UI.
- **Capture an approximate cost on each `LLM` span** by looking up the model's pricing in a small `pricing.yaml` and attaching a `gen_ai.usage.cost_usd` attribute. This is a bridge to exercise 03's cost-attribution drill; doing it here gives you a feel for how the numbers add up.
- **Add trace-based alerting** for a sentinel attribute — LangSmith's alerts surface or a Langfuse scoring rule plus webhook — on `gen_ai.response.finish_reasons = content_filter` or on a tool exception. The alert does not need to be production-grade; firing it once from a test input is the goal. This is a sneak preview of `mod-109`.
