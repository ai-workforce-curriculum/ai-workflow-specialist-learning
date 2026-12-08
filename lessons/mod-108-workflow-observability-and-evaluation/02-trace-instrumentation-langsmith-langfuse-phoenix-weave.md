# Trace instrumentation — LangSmith, Langfuse, Arize Phoenix, W&B Weave

[`mod-107`](../mod-107-agent-configuration-in-workflows) left the specialist with a bounded agent-as-step: five levers wired, structured output on the downstream edge, a fallback branch for every failure mode. That agent now ships. The first production incident arrives — a single invocation returned the wrong `category` and the user escalated. The specialist opens the workflow run in the orchestration platform, sees a green checkmark on every node, a 7.3-second duration, and no error. The platform does not know the model called `search_knowledge_base` four times, or that the retriever returned stale chunks for three of them, or that the agent's second model call generated a `category` the structured-output coercion silently rewrote. Without trace instrumentation the incident cannot be diagnosed from the artefacts the workflow left behind. This chapter installs the discipline that fixes that.

The learning goal is unambiguous. Every step of the workflow emits a span. A failure can be diagnosed from the trace alone — no re-running the workflow, no adding logging, no asking the user to resend the ticket. The specialist opens the trace, walks the span tree, and names the root-cause step. This chapter teaches that discipline on the four vendors a specialist will actually encounter: LangSmith, Langfuse, Arize Phoenix, and Weights & Biases Weave.

## Motivation — what "diagnose from the trace alone" means

A trace is a tree of spans. Each span has a name, a start time, a duration, a set of attributes (input, output, model, tokens), and a parent. A workflow that is properly instrumented emits one root span per invocation and one child span per meaningful step. When the specialist opens the trace for the broken invocation, they see the input to the retrieve span (the user's question), the output (the three stale chunks and their similarity scores), the prompt handed to the model, the model's raw response, the finish reason, the tool-call arguments, the tool results, the structured-output coercion's input and output. One of those six surfaces is the root cause. The specialist names it in a sentence and files the fix.

Contrast this with the anti-pattern the specialist is replacing: `print` statements scattered inside orchestration nodes, log lines in the model-call wrapper, a text file the ops team greps when something breaks. That anti-pattern has four fatal problems. Logs are per-invocation but the workflow is per-span; the operator has to mentally reconstruct the tree from timestamps. Logs lose structure — the model's finish reason is a string buried in a JSON blob buried in a log line. Logs do not scale — the operator cannot filter "show me the ten slowest retrieves last week". And logs do not survive re-platforming — moving from n8n to Power Automate loses every log line. Spans survive all of these.

The practical test for whether the workflow is properly instrumented is a one-liner. Ask: can a teammate who did not write the workflow open a failing invocation, click through the span tree, and tell me which step broke, within five minutes, without running anything? If the answer is yes, instrumentation is sufficient. If the answer requires "let me add a print statement and rerun", it is not.

## The OpenTelemetry Gen AI semantic conventions

All four vendors in this chapter emit (or ingest) trace data, but they are not interchangeable at the attribute level. The common denominator is the OpenTelemetry Gen AI semantic conventions — a specification under active development that names the attributes a GenAI-aware trace should carry (the spec graduated to a standalone repository in mid-2026; see https://github.com/open-telemetry/semantic-conventions-genai, with the overview page at https://opentelemetry.io/docs/specs/semconv/gen-ai/). Every GenAI attribute, span, event, and metric is still marked Development status as of late 2026.

The attributes the specialist should recognise on any span emitted by a GenAI-aware instrumentation:

- **`gen_ai.system`.** The LLM provider (`openai`, `anthropic`, `vertex_ai`, `bedrock`, `azure.ai.openai`).
- **`gen_ai.request.model`.** The model identifier passed to the request (`gpt-4o-mini`, `claude-sonnet-4-5`).
- **`gen_ai.usage.input_tokens` / `gen_ai.usage.output_tokens`.** Token counts for billing and bound-against-budget checks.
- **`gen_ai.response.finish_reasons`.** Why the model stopped (`stop`, `length`, `tool_calls`, `content_filter`). The single most-diagnostic attribute on a failing call.
- **Span kind.** One of `LLM`, `TOOL`, `CHAIN`, `RETRIEVER`, `EMBEDDING`, `AGENT`, `RERANKER`. The kind drives how the UI renders the span.

A note on stability: the core chat-call attributes above have held across recent semconv releases, but the Gen AI SIG continues to iterate on attribute shape for prompt payload capture, tool-call attribute shape, and agent vs chain disambiguation. Re-verify each attribute name against the semconv version pinned in the organisation's OTel collector at date of use.

LangSmith is the odd one out — it uses its own attribute conventions (keyed on `run_type`, `inputs`, `outputs`, `extra`) because it predates the Gen AI semconv and because LangChain's own run model is opinionated. The other three layer on OpenTelemetry. Arize Phoenix emits spans conforming to **OpenInference** (https://github.com/Arize-ai/openinference), an OTel-compatible superset that adds LLM-specific attributes. The two specs use different attribute names (OpenInference uses `openinference.span.kind`, `llm.input_messages`, `llm.token_count`; the OTel Gen AI semconv uses `gen_ai.*`), and Arize AX normalises between them through an internal mapping. Langfuse accepts OTLP ingest directly and its own SDK emits OTel-compatible spans. W&B Weave accepts OTLP ingest and emits its own enriched spans from its SDK. For the specialist the practical consequence is that a workflow instrumented once through OTel can be pointed at Langfuse, Phoenix, or Weave by changing an exporter config — but not at LangSmith without re-instrumenting through the LangChain callback path.

## The span map

Take the RAG-plus-agent workflow the specialist built in [`mod-106`](../mod-106-rag-as-a-workflow-step) and [`mod-107`](../mod-107-agent-configuration-in-workflows). It has five online stages: retrieve, prompt-build, agent-step (which internally runs a ReAct loop with tool calls), response-format, and persist. The ingest stage runs offline against the vector index and is out of this trace's scope. Properly instrumented, one invocation emits the following span tree.

```
workflow:hr_triage (root, CHAIN, 7.3s)
  retrieve:search_hr_kb (RETRIEVER, 220ms)
    embedding:openai-text-embedding-3-small (EMBEDDING, 90ms)
    vector_search:pgvector (120ms)
  prompt_build:render_rtccf_prompt (CHAIN, 4ms)
  agent:create_react_agent (AGENT, 6.5s)
    llm_call:gpt-4o-mini (LLM, 2.1s)
    tool_call:lookup_employee_record (TOOL, 180ms)
    llm_call:gpt-4o-mini (LLM, 1.9s)
    tool_call:search_knowledge_base (TOOL, 240ms)
    llm_call:gpt-4o-mini (LLM, 1.8s)
  response_format:coerce_triage_decision (CHAIN, 12ms)
  persist:write_audit_record (TOOL, 180ms)
```

Three disciplines in that tree. First, the root span is the workflow invocation, not any single node — the top-level trace ID is the thing the orchestration platform logs and the user-facing support interface references. Second, each stage is a child of the root; stages are the units the specialist reasons about and the units `mod-109`'s guardrails hook onto. Third, grandchildren live inside the stage that spawned them — the retrieve stage owns its embedding and vector_search spans; the agent stage owns its three LLM calls and two tool calls. When the specialist walks the tree looking for the root cause, they descend only into the stage whose output looks wrong.

## Per-platform coverage

### LangSmith

LangSmith is LangChain's tracing product and the default when the workflow already runs on LangChain / LangGraph. Instrumentation is one environment-variable flip plus one decorator. The env vars:

- **`LANGSMITH_TRACING=true`** enables the tracer.
- **`LANGSMITH_API_KEY=<key>`** authenticates against LangSmith.
- **`LANGSMITH_PROJECT=hr-triage-prod`** names the project runs land in.

LangSmith has shipped under two env-var prefixes across releases; `LANGSMITH_TRACING` and its paired `LANGSMITH_API_KEY` / `LANGSMITH_PROJECT` are the current canonical names, and the older `LANGCHAIN_TRACING_V2` / `LANGCHAIN_*` variants still work. Verify at https://docs.langchain.com/langsmith/ at date of use.

Any LangChain / LangGraph object called inside a traced context (a `ChatOpenAI` invocation, an `AgentExecutor.invoke`, a `create_react_agent` graph) auto-emits spans — the specialist does not instrument those. For custom functions that live outside the LangChain callback path, the `@traceable` decorator wraps a plain Python function into a traced span: `@traceable(name="search_knowledge_base", run_type="retriever")`. The decorator captures the function's arguments as `inputs`, its return value as `outputs`, and the elapsed time as the span duration. LangSmith's UI renders the tree, offers per-span filters, and exposes a feedback-collection surface the specialist uses in chapter 5. See https://docs.smith.langchain.com/ for the SDK reference.

### Langfuse

Langfuse is self-hostable, open-source-core, and OpenTelemetry-compatible. The key differentiator for enterprise specialists is data residency — a Langfuse instance runs in the organisation's own cloud (EU, US, air-gapped, on-prem) and no trace data leaves that boundary. Instrumentation looks like LangSmith but through a different SDK: `@observe()` wraps a function, `langfuse_context.update_current_observation(...)` enriches the current span, and the Langfuse Python SDK ships OpenAI / Anthropic / LangChain / LlamaIndex integrations that auto-instrument those stacks.

For a non-LangChain workflow — a Python Semantic Kernel skill, a plain FastAPI step, an n8n Code node calling a vendor SDK directly — Langfuse exposes an OTLP endpoint at `/api/public/otel/v1/traces`. Point an OpenTelemetry collector at it, configure the Gen AI semconv instrumentor for the SDK in question, and spans flow in without SDK-specific code. The Python SDK v3 is now built on OpenTelemetry under the hood; `@observe()` remains the decorator surface. See https://langfuse.com/docs.

### Arize Phoenix

Phoenix is open-source, OpenInference-conforming, and designed as an OTel-first local-or-hosted option. The typical install is `pip install arize-phoenix`, start a local server (`phoenix.launch_app()`), and point the OTel collector at the Phoenix endpoint. For a specialist the two reasons to pick Phoenix are (a) the workflow already emits OTel and the organisation prefers an open-source backend, and (b) notebook-driven offline analysis — Phoenix was built for iterative development and its UI leans into trace comparison, embedding visualisation, and dataset-driven evaluation (chapter 6 covers the eval side).

Instrumentation is OpenInference-shaped: the specialist installs an auto-instrumentor for their SDK (`openinference-instrumentation-openai`, `openinference-instrumentation-anthropic`, `openinference-instrumentation-langchain`, `openinference-instrumentation-llama-index`, `openinference-instrumentation-crewai`, `openinference-instrumentation-litellm`, and similar packages for Groq, MistralAI, DSPy, Haystack, Instructor, and Portkey), registers it with the OTel tracer provider, and spans flow. For custom functions the OpenInference library exposes a span-decorator and a manual-span API. Phoenix (the open-source product on PyPI as `arize-phoenix`) and Arize AX (the commercial platform) consume the same OpenInference instrumentation. See https://arize.com/docs/phoenix/ and https://github.com/Arize-ai/openinference.

### Weights & Biases Weave

Weave is W&B's GenAI tracing surface, suited to organisations already running W&B for ML experiment tracking. The project-first UX means every trace lands in a W&B project, alongside datasets, runs, and evals; the specialist who is already using W&B for model-quality tracking gets a unified home for workflow observability. Instrumentation is a decorator: `@weave.op()` on any function captures its inputs, outputs, and nested calls. Weave auto-patches the OpenAI, Anthropic, Cohere, MistralAI, and LangChain SDKs as soon as `weave.init("project-name")` is called. For cross-SDK portability, Weave is built on OpenTelemetry under the hood and accepts OTLP ingest the same way Langfuse does. See https://docs.wandb.ai/weave/.

## Instrumentation decision matrix

All four platforms do the core job — tree of spans, inputs, outputs, tokens, timings, UI, filtering. The tie-breakers are stack fit, hosting, and data residency.

| When the shop is... | Pick | Why |
| --- | --- | --- |
| LangChain / LangGraph primary stack | LangSmith | Auto-instrumentation is free with no SDK work; LangChain primitives emit richer attributes to LangSmith than to any OTel backend |
| Self-host first, EU data residency, open-source preference | Langfuse | Runs in your own cloud; OTel-compatible; most permissive license of the four |
| OTel-first, open-source-first, notebook-heavy, offline analysis | Arize Phoenix | OpenInference is the most OTel-native spec; Phoenix excels at dataset-grounded eval loops |
| Already a W&B shop for model-quality tracking | W&B Weave | Unifies workflow traces with the organisation's existing experiment-tracking surface |

The matrix is intentionally crisp. The specialist's rollout decision is rarely a 40-page vendor bake-off; it is "what does the organisation already run, where does the data have to live, and does the workflow stack auto-instrument into this vendor". Two of those three answers usually pick the vendor.

## Low-code platform coverage

When the workflow runs on n8n, Make, Zapier, or Power Automate, native tracing is sparse — the platforms log step inputs and outputs for the operator but do not emit GenAI-shaped spans, and the LLM nodes they ship through their vendor marketplaces vary wildly in what they expose. The specialist has three levers.

- **Propagate a `workflow_trace_id` through every node.** At the workflow's entry (a webhook trigger, a scheduled kick-off, a form submission), generate a UUID and attach it to every downstream HTTP call as a header (`x-workflow-trace-id: <uuid>`) or as a context field. If the orchestration platform already exposes a workflow-scoped execution ID natively — n8n's `$execution.id` expression, Power Automate's `workflow().run.name` — reuse that instead of minting a UUID; the ID still has to be passed explicitly into sub-workflows and downstream HTTP calls, since most platforms do not propagate it automatically. Every custom code node, every HTTP-backed model call, every tool call emits a span (into LangSmith / Langfuse / Phoenix / Weave) with that trace ID as the root — so the cross-node tree reassembles in the vendor UI even though the orchestration platform itself is not emitting OTel.
- **Log model calls through the gateway tier.** Chapter 4 of this module is dedicated to the model-call gateway — a thin proxy every LLM call routes through that emits spans regardless of which workflow node issued the call. For low-code platforms this is often the only practical surface, because the specialist cannot modify the vendor-shipped LLM node but they can point its endpoint at the gateway.
- **Wrap framework-native nodes.** When the orchestration platform allows custom code (n8n Code node, Power Automate Azure Function action, Make custom app), the specialist wraps the model call in a `@traceable` / `@observe` / `@weave.op` decorator from the chosen vendor's SDK. The same span tree surfaces that the Python-first workflows get.

The honest frame: native tracing in low-code is a weak surface today. The gateway tier (chapter 4) is where the specialist invests the observability effort for low-code workflows; the per-node spans are a bonus.

## A worked example

The HR triage workflow from `mod-107` chapter 02, instrumented end-to-end with LangSmith. The agent itself auto-instruments through LangChain's callback path; the retrieve and tool wrappers get explicit `@traceable` decorators; the top-level workflow is a `@traceable` `chain`.

```python
# Illustrative — re-verify every parameter against the pinned SDK version.
import os, uuid
from langsmith import traceable
from langchain.chat_models import init_chat_model
from langgraph.prebuilt import create_react_agent

os.environ["LANGSMITH_TRACING"] = "true"
os.environ["LANGSMITH_PROJECT"] = "hr-triage-prod"

@traceable(name="search_knowledge_base", run_type="retriever")
def search_knowledge_base(query: str) -> list[dict]:
    # Wraps the mod-106 retrieve stage. Return top-k chunks with metadata.
    return hr_kb_client.search(query, k=3)

@traceable(name="open_hr_ticket", run_type="tool")
def open_hr_ticket(category: str, summary: str) -> dict:
    idem_key = str(uuid.uuid4())
    return hr_system_client.create_ticket(category, summary, idempotency_key=idem_key)

llm = init_chat_model("openai:gpt-4o-mini", temperature=0)
agent = create_react_agent(llm, tools=[search_knowledge_base, open_hr_ticket])

@traceable(name="hr_triage_workflow", run_type="chain")
def run_hr_triage(question: str) -> dict:
    return agent.invoke(
        {"messages": [("human", question)]},
        config={"recursion_limit": 8},
    )
```

A note on the SDK surface: `traceable` imports from `langsmith` (`from langsmith import traceable`), and the documented `run_type` values are `llm`, `tool`, `chain` (the default), `retriever`, `embedding`, `prompt`, and `parser`. LangGraph agents created inside a `@traceable` context auto-nest their internal LLM and tool spans under the outer span on current releases; see https://docs.langchain.com/langsmith/annotate-code.

When `run_hr_triage("What's our parental leave policy?")` runs, LangSmith records one root span (`hr_triage_workflow`), a child span for the retriever when the agent's internal ReAct loop calls `search_knowledge_base`, an LLM span for each model call the LangGraph agent makes, and a tool span when the agent calls `open_hr_ticket`. The specialist opens the trace, sees the full tree, reads the inputs and outputs of every span, and the "what did the model actually see" surface is one click away from the workflow run.

## What to put in a span, and what not to

The default of most SDKs is to capture inputs and outputs verbatim. That is the right default for development and wrong for production in regulated environments. The specialist tunes what every span carries.

- **Yes, capture — scrubbed.** Inputs and outputs (the question, the response, the retrieved chunks), the model name and version (`gen_ai.request.model`), the prompt body (truncated if > a few KB), input / output token counts, tool names and tool arguments and tool results (when non-sensitive), finish reasons, retry attempts, bound-triggered aborts. These are the surface a diagnosis walks.
- **No, do not capture — or hash / redact first.** End-user PII (names, addresses, employee IDs) unless the organisation's `mod-109` policy explicitly allows it; the SDK's redaction hooks or a pre-span middleware does the scrubbing. API credentials, OAuth tokens, signed URLs, database connection strings — the SDK should scrub these from tool arguments by default but do NOT trust the default; add an explicit allowlist / denylist on sensitive tools.

[`mod-109`](../mod-109-workflow-guardrails-and-data-governance) is the full data-handling discipline — the trace plane is one of the primary surfaces where PII and credentials leak if not actively defended. The specialist's rule of thumb: assume the trace backend is a long-term retention store that adjacent teams can read, and design accordingly.

## Sampling and retention

Traces cost money to store. Full fidelity on every invocation is fine during a pilot — the volume is small, the signal is irreplaceable, and the vendor's free tier typically covers it. At production scale (say, 50k workflow invocations per day) the economics change. The production default that works across most specialist contexts:

- **100% sampling on pilot workloads and on any workflow with < 10k invocations per day.** Keep everything; the storage is cheap, the diagnostic value is high.
- **10% head sampling plus 100% on errors plus 100% on flagged cases in steady-state production.** Sample one in ten invocations on the happy path; always keep traces for invocations that threw, hit a bound, triggered a guardrail, or were flagged by the user. The error-and-flag override means the diagnostic cases are always available.
- **30- to 90-day retention is the typical sweet spot.** Longer retention is needed only when the eval harness (chapter 6) replays traces for regression testing.

Honest caveats: head sampling (deciding before the span is created) loses the ability to capture rare slow traces; tail sampling (deciding after) is more expensive, is usually implemented at the OpenTelemetry collector tier rather than inside the vendor SDK, and vendor-native support varies — LangSmith exposes head sampling through `LANGSMITH_TRACING_SAMPLING_RATE`, and Langfuse's own SDK does not tail-sample and points users at the OTel collector for that. The specialist picks head sampling as the default and revisits only if a diagnostic question keeps running into "we didn't trace that one".

## Lane boundary callouts

Three concerns that look like trace instrumentation but belong to adjacent lanes.

- **Deep OTel exporter customisation and custom attribute schemas.** Authoring new OpenInference-like conventions, standing up an OTel collector with per-attribute transforms and PII scrubbing filters, building a span-processing pipeline — `agent-platform-engineer` work. The specialist consumes the provided collector.
- **Cross-workflow trace stitching.** When workflow A kicks off workflow B via an event bus and the organisation needs the two trace trees to join at the hand-off, that is a distributed-tracing / trace-context propagation problem solved at the platform layer (W3C traceparent header, OTel context propagators). The specialist propagates the `workflow_trace_id` through their own nodes; the cross-workflow plumbing is platform-engineering.
- **Performance profiling of the trace pipeline itself.** When the trace SDK adds significant latency or the OTel collector is dropping spans under load, that is an operations concern not an instrumentation concern. The specialist installs the SDK and names the spans.

The rule of thumb: the specialist picks the vendor, flips the env vars, decorates the custom functions, and tunes what spans capture. Everything "underneath" the SDK is somebody else's lane.

## Chapter summary

- Every workflow step emits a span; a failing invocation is diagnosable from the trace tree alone, without re-running the workflow. Print statements in orchestration nodes are the anti-pattern this chapter replaces.
- The OpenTelemetry Gen AI semantic conventions (`gen_ai.system`, `gen_ai.request.model`, `gen_ai.usage.*_tokens`, `gen_ai.response.finish_reasons`, span kinds) are the common denominator. LangSmith uses its own conventions; Phoenix uses OpenInference; Langfuse and Weave accept OTLP.
- The span map for a RAG + agent workflow is a root workflow span, child spans per stage (retrieve, prompt-build, agent, response-format, persist), and grandchild LLM and tool spans inside the agent stage.
- Pick LangSmith for LangChain shops, Langfuse for self-host / EU residency, Phoenix for OTel-first / open-source-first, Weave for W&B shops. All four cover the core job; stack fit, hosting, and data residency are the tie-breakers.
- In low-code platforms, propagate a `workflow_trace_id` through every node and rely on the chapter-4 gateway tier for the LLM-call spans; native low-code tracing is thin.
- Spans carry inputs, outputs, model, tokens, prompts (truncated), tool arguments and results — scrubbed of PII and credentials per [`mod-109`](../mod-109-workflow-guardrails-and-data-governance). Sampling in production is typically 10% head + 100% on errors + 100% on flagged cases, 30-90 day retention.
- Lane boundary: the specialist installs the SDK and names the spans. Custom exporter pipelines, cross-workflow stitching, and SDK performance profiling are `agent-platform-engineer` lanes.
