# Exercise 02: LangGraph agent configuration in a workflow step

*__Estimated effort:__ 3 hours · __Output:__ bounded agent script, orchestration-platform integration, smoke-test trace set, defence memo*

## Objective

Configure a LangGraph `create_react_agent` at chapter-02 depth against a bounded workflow step you can host on an orchestration platform, and ship it as a reviewable bundle. All four of chapter 02's levers — tool list, state shape, termination, cost cap — have to be set and defended. The agent cannot run away in any direction.

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 02](../02-langgraph-and-langchain-agent-configuration.md).
- Completed `mod-103` — you have standing on at least one workflow platform (n8n, Make, Zapier, Power Automate, or equivalent).
- Completed `mod-105` — you can author an RTCCF prompt.
- Completed `mod-106` exercise 05 — you have a retrieve service of some shape (a Pinecone / Weaviate / Chroma / pgvector / Azure AI Search / Elasticsearch index with a small knowledge base loaded) or an equivalent you can wrap as a tool. If you did not finish `mod-106`, stand up the Chroma-plus-local-markdown shortcut described in `mod-106` exercise 04 before starting this one.
- A model-provider key (OpenAI, Anthropic, Azure OpenAI, Bedrock, Vertex, or local via Ollama — whichever your organisation's policy permits). Budget at most $5 of real spend for the whole exercise.
- Python 3.11+ with the current LangChain / LangGraph releases pinned. Confirm the pinned versions in a `requirements.txt` committed with the exercise.

## Scenario

Pick ONE of three. The scenarios are picked so that the right answer for each is an agent-as-step; if you cannot keep the scope at step altitude, revisit exercise 01.

- **Scenario A — HR triage.** User asks an HR question in a chat surface. The agent decides whether the question is answerable from the HR knowledge base; if yes, answers with citations; if no, opens a ticket. Tools: `search_hr_knowledge_base`, `open_hr_ticket`. Structured output: `{category, answer, citations, escalation_reason}`.
- **Scenario B — Sales enablement lookup.** User asks "find me the latest case study for industry X" in a chat surface. The agent searches, picks the best match, and returns a summary plus the artefact URL. Tools: `search_case_studies`, `get_case_study_detail`. Structured output: `{summary, artefact_url, confidence}`.
- **Scenario C — IT runbook triage.** User describes an error in Slack; the agent looks up matching runbooks and either returns a cited answer or escalates. Tools: `search_runbooks`, `page_oncall`. Structured output: `{answer, citations, paged_oncall_bool}`.

All three have the same shape — two tools, one structured output, one bounded ReAct loop. The scenario you pick commits you to a set of tool bodies you will (lightly) stub.

## Deliverables

All deliverables live under `exercise-02/` in your exercise repo.

- `agent.py` — the LangGraph agent definition. Imports pinned, tools defined (bodies can be stubs that return canned shapes or wrap your `mod-106` retrieve service), `create_react_agent` composed, invocation helper exported.
- `prompts/system.md` — the RTCCF system prompt driving each loop iteration. Follows the `mod-105` skeleton.
- `requirements.txt` — pinned LangChain / LangGraph / provider SDK versions you tested against.
- `bounds.py` — the cost-cap callback and the invocation wrapper that sets `recursion_limit` and catches every documented failure.
- `platform/` — the orchestration platform integration. One of:
  - `n8n-workflow.json` — exported n8n workflow invoking the agent via a Code or Execute Command node.
  - `fastapi-server.py` + a Make / Zapier / Power Automate / Copilot Studio export that calls the server.
  - `azure-function/` — an HTTP-triggered Azure Function wrapping the agent, invoked from Logic Apps.
- `smoke-tests/` — six to ten test inputs (JSONL), the recorded structured outputs, and a short `results.md` describing which inputs hit which branches (answered, escalated, cost cap, recursion limit).
- `README.md` — the defence memo. Shape below.
- `.env.example` — illustrating the required environment variables. NEVER commit real keys; a reviewer will grep.

## The defence memo shape

The memo in `README.md` reads as a design-review handover. Paragraphs, not bullets. Structure:

- **Paragraph 1 — the scenario in one paragraph.** Which of A / B / C you picked, the chat surface, the audience, the data sensitivity.
- **Paragraph 2 — the four levers defended.** One sentence per lever: tool list (what's in, what's out, why), state shape (structured output contract fields), termination (final-response condition + `recursion_limit` + exit tool if used), cost cap (budget value and how it maps to dollars at your chosen provider's current pricing).
- **Paragraph 3 — the platform integration.** Which platform, which node shape, how the structured output routes downstream, which branch the fallback goes to.
- **Paragraph 4 — the smoke-test results.** For each branch (confident-answer, escalation, cost-cap, recursion-limit), name the test input that proves the branch fires.
- **Paragraph 5 — the deferrals.** What is NOT in this exercise and which later exercise or module picks it up (exercise 05 adds MCP, exercise 06 adds the remaining chapter-06 bounds, `mod-108` adds observability, `mod-109` adds guardrails).

## Steps

1. **Pick your scenario** and write the first paragraph of `README.md`.
2. **Write the RTCCF system prompt** before the agent. The prompt names the tools, the structured-output contract, the stop conditions, and the escalation discipline. If you cannot write the prompt without a tool body, you have not internalised the chapter-02 hygiene.
3. **Stub the tools.** Each tool is a short function with a Pydantic input schema (or annotations plus `@tool`) and a docstring the model will read. Tool bodies can return canned data or wrap your `mod-106` retrieve service; the specialist is NOT writing novel business logic in the tool body.
4. **Compose `create_react_agent`** with the system prompt, the tools, and the `response_format` Pydantic model.
5. **Wire the bounds.** `recursion_limit` on the invocation config, cost-cap callback, documented exceptions.
6. **Wrap the agent for the platform.** Either a Code node calling `agent.invoke` directly, or an HTTP wrapper the platform calls. The platform workflow must route on the structured output's discriminator field and send the escalation branch somewhere the reviewer can see.
7. **Run six to ten smoke tests.** At least one input per branch. Capture per-invocation traces (model calls, tool calls, token totals, elapsed time).
8. **Write `results.md`** and the defence memo.
9. **Commit the lot** and tag the commit `mod-107-ex-02` or equivalent.

## Acceptance criteria

- `create_react_agent` is composed from a stock import; there is no custom `StateGraph` in `agent.py`. If you reached for a custom graph, revisit — the drill is at the configuration altitude.
- The tool list has at most three tools. Each has a typed input and a docstring that would survive a `mod-105` prompt review.
- `recursion_limit` is set explicitly and documented. The default of 25 is not acceptable; the memo defends your value.
- The cost cap raises on an over-budget invocation. Prove it by running a smoke test with the budget deliberately set to a low value — the trace shows the raise and the platform workflow shows the escalation branch firing.
- The smoke-test set has at least four distinct input shapes. All four branches of the agent's behaviour (confident-answer, escalation, cost-cap-tripped, recursion-limit-tripped) have at least one proof-of-firing in `smoke-tests/`.
- The platform integration is actually runnable end-to-end with your environment. A reviewer can open the orchestration platform, feed it a sample input, and see the agent respond.
- No plaintext credentials in any committed file. The `.env.example` lists variable names, not values.

## What good looks like

- The system prompt is short and specific. It names the tools, the stop condition, and the structured-output shape in the Format slot. A reviewer should be able to read the prompt without needing `agent.py` to understand what the agent does.
- The bounds are defensible with numbers. "I set `recursion_limit=6` because the task is at most one knowledge lookup plus one ticket-write plus one re-attempt" is the shape.
- The smoke-test set includes at least one deliberately adversarial input (out-of-scope question, mis-formatted ticket, edge-case phrasing). The agent routes to escalation cleanly.
- The defence memo is a stakeholder-facing document. An HR director (or whichever persona your scenario targets) could understand what the agent does and does not do.

## Stretch goals

- Swap the model tier (gpt-4o-mini → gpt-4o, Claude Haiku → Sonnet, Gemini Flash → Pro) and re-run the smoke tests. Note the delta in cost, latency, and quality. This is an inexpensive way to internalise `mod-104`'s model-tier chapter.
- Add a SECOND structured-output variant for scenario stretch coverage (e.g., an "I need clarification from the user" branch with a clarification question field). Watch how the prompt and the downstream workflow have to change together.
- Instrument the invocation with OpenTelemetry (`opentelemetry-instrumentation-langchain` or the LangGraph tracing surface) and hand-view a trace in Jaeger / LangSmith / Arize / Langfuse. You do not have to ship observability yet (`mod-108`), but seeing one trace changes the specialist's intuition for what the agent is doing.
