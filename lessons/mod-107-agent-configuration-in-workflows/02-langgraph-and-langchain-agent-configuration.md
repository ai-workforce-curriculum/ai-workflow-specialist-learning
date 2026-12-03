# Configuring a LangGraph / LangChain agent inside a workflow step

Chapter 01 named the altitude: agent-as-step is a bounded loop configured inside a node of a graph the specialist already owns. This chapter makes that concrete on the open-source reference stack — LangChain plus LangGraph — because the configuration surface those two libraries expose is the surface the proprietary stacks in chapter 03 and the multi-agent stacks in chapter 04 are all re-skinning. Once the specialist can defend a LangGraph `create_react_agent` configuration at depth, the rest of the module reads as "what does framework X call the same four levers".

The chapter does NOT teach how to design a custom `StateGraph`, how to author new tools, or how to build a bespoke agent loop. Those are `agentic-ai-engineer` concerns and chapter 07 is explicit about the handoff. The scope here is: four levers, defended per lever, inside a shipping workflow.

## The configuration surface at this altitude

Four levers fully bound an agent-as-step on the LangGraph / LangChain surface. They are the handles the specialist has, and they are the handles [`mod-108`](../mod-108-workflow-observability-and-evaluation) will later trace against.

- **Tool list.** Which tools from an already-existing catalogue the agent can call.
- **State shape.** What the agent carries across steps — inputs, structured outputs, and (optionally) a small scratchpad the framework manages.
- **Termination condition.** How the loop stops — a final-response tool, a step cap, a cost cap, an exit signal.
- **Cost / step cap.** The production bound the agent cannot cross. Chapter 06 is the full bound catalogue; this chapter wires the two bounds the LangGraph surface exposes most directly.

Everything the specialist defends on this surface is defended as a choice from a stock menu, not as a bespoke implementation. "I picked `create_react_agent` over a custom graph because the task is a single tool-use loop and the stock recursion limit plus a token-budget callback gives me the production bound I need" is a defensible paragraph. "I wrote a custom reducer because I needed a merge semantic the framework did not support" is not; that is a handoff signal.

## The prebuilt entry point — `create_react_agent`

The LangGraph library ships a prebuilt agent constructor — `langgraph.prebuilt.create_react_agent` — that returns a compiled graph implementing the standard tool-use loop (model call → optional tool call → tool result → model call → ... → final response). That constructor is the specialist's default entry point. It takes a model, a tool list, an optional system prompt, an optional response format for structured output, and a recursion limit through its invocation config. Everything in the configuration surface above has a named parameter.

A minimal, shipping-shape configuration looks like this.

```python
from langchain.chat_models import init_chat_model
from langgraph.prebuilt import create_react_agent
from langchain_core.tools import tool
from pydantic import BaseModel, Field

# 1. Tool list. Each tool is pre-existing — a wrapper over a RAG index, a CRM
#    read, a ticket-system call. The specialist DOES NOT author the tool body.
@tool
def search_knowledge_base(query: str) -> str:
    """Search the HR knowledge base. Returns the top three chunks with URLs."""
    return retrieve_from_hr_kb(query)  # authored upstream, wrapping mod-106 retrieve

@tool
def lookup_employee_record(employee_id: str) -> dict:
    """Return the employee's record (name, team, manager, tenure)."""
    return hr_system_client.get_employee(employee_id)

# 2. Structured output. The downstream workflow node consumes this contract.
class TriageDecision(BaseModel):
    category: str = Field(description="One of: policy_question, benefits_issue, escalation")
    answer: str = Field(description="One-paragraph answer; empty if escalation")
    citations: list[str] = Field(description="Source URLs from the knowledge base")
    escalation_reason: str | None

# 3. Model and prompt. The system prompt is an RTCCF prompt from mod-105.
model = init_chat_model("openai:gpt-4o-mini", temperature=0)
system_prompt = open("prompts/hr_triage_v3.md").read()

# 4. Compose.
agent = create_react_agent(
    model=model,
    tools=[search_knowledge_base, lookup_employee_record],
    prompt=system_prompt,
    response_format=TriageDecision,
)

# 5. Invoke with a recursion limit — the first production bound.
result = agent.invoke(
    {"messages": [{"role": "user", "content": incoming_ticket.body}]},
    config={"recursion_limit": 10},
)
decision: TriageDecision = result["structured_response"]
```

The parameter and key names above match the current LangGraph prebuilt `create_react_agent` ([source](https://github.com/langchain-ai/langgraph/blob/main/libs/prebuilt/langgraph/prebuilt/chat_agent_executor.py)); the library has renamed these between 0.x releases, so re-verify against the version pinned at date of use.

That single configuration carries every lever the specialist defends. The tool list is two tools (both pre-existing). The state shape is implicit in the pre-built graph plus the explicit `response_format` (the downstream contract). The termination condition is "the model emits a response matching `TriageDecision` with no pending tool call, OR the recursion limit fires". The cost / step cap is `recursion_limit=10`. Everything else — the actual ReAct loop, the message accumulation, the tool-dispatch node — is prebuilt and the specialist does not touch it.

## Lever 1 — the tool list

The single most impactful configuration choice. Three disciplines to carry.

- **Minimal.** Each tool on the list is a tool the agent actually needs for the task. A tool catalogue of 25 "maybe useful" tools is a tool catalogue the model will call unpredictably. The default should be three to five; past seven, the model's tool-selection accuracy degrades in a way that shows up as elevated recursion depth and wasted spend. If the task genuinely needs more tools, that is a signal the task is not a single-step job — consider splitting into multiple workflow nodes, each with a focused agent.
- **Typed and named.** Each tool has a Pydantic input schema (via `@tool` on a function with annotations, or via `StructuredTool.from_function` with an `args_schema`). The name of the tool and the docstring are what the model reads. "Search the HR knowledge base. Returns the top three chunks with URLs." is a usable docstring; "search" is not. The model's tool-selection accuracy is a direct function of docstring quality.
- **Pre-existing.** The tool body (the actual retrieve call, CRM read, ticket write) is NOT the specialist's code. It is either (a) a wrapper over a service the organisation already runs, (b) a managed tool shipped by a vendor (Bedrock Agent action group, Azure AI Foundry tool, Vertex Agent tool), or (c) an MCP server-provided tool (chapter 05). The moment the specialist is writing novel business logic inside a tool body, the work has climbed to the application altitude and `agentic-ai-engineer` owns it.

The tool-list hygiene above is what [`mod-109`](../mod-109-workflow-guardrails-and-data-governance) consumes as the allowlist surface. Every tool is also a governance surface.

## Lever 2 — the state shape

LangGraph's `create_react_agent` manages a default state shape — a list of messages plus (when `response_format` is set) a `structured_response` field. For the step altitude this is the right default. The specialist's job is to author the structured output contract (the Pydantic model handed in as `response_format`), not to redesign the state.

- **The structured output contract is the downstream edge of the node.** The next workflow node reads exactly these fields. If the next node is a router, the structured output has a discriminator field (`category` above). If the next node is a channel render, it has the render-ready fields.
- **The state shape does NOT carry memory across invocations.** Each call to `agent.invoke()` starts fresh. If the workflow needs multi-turn memory, that is a `context-engineer` conversation (`mod-106` chapter 07) and a signal the workflow is becoming an application.
- **If the state shape is genuinely insufficient** — the task really does need a custom reducer, sub-graphs, a conditional edge the prebuilt agent does not expose — that is a handoff signal. Chapter 07 is explicit.

## Lever 3 — the termination condition

The prebuilt agent terminates when the model emits a response with no pending tool call (if `response_format` is set, that response has to match the schema). On top of that, the specialist configures two external bounds through the invocation `config`.

- **`recursion_limit`.** The hard cap on the number of super-steps (one model-and-tool-batch iteration = one super-step) the graph will execute. Default is 25; the specialist sets a tighter value based on the task's expected shape. A triage agent doing one knowledge lookup and one record read should have a recursion limit near 4-6, not 25. When the limit fires, LangGraph raises `GraphRecursionError` (defined in [`langgraph.errors`](https://github.com/langchain-ai/langgraph/blob/main/libs/langgraph/langgraph/errors.py)); the specialist's workflow has to catch it and route to a human-escalation branch.
- **An explicit exit tool when the loop needs to stop on an unusual condition.** Define a `finish_with_escalation` tool that captures why the agent is bailing out; teach the model in the system prompt to call it when it cannot resolve the task. The prebuilt loop stops when a tool call returns a terminal structured result, so the exit tool becomes the deterministic stop path.

A production rule of thumb: every agent-as-step has both bounds set explicitly. If the specialist cannot defend "what happens when this agent cannot complete the task", they have not configured termination.

## Lever 4 — the cost cap

`recursion_limit` is a step cap, not a cost cap. A single super-step with a long input can be expensive; eight super-steps on cheap inputs can be cheap. The specialist wires a cost cap on top of the step cap using a callback handler that tracks tokens (or tokens-as-dollars) and raises when the budget is exceeded.

```python
from langchain_core.callbacks import BaseCallbackHandler

class CostCapCallback(BaseCallbackHandler):
    def __init__(self, token_budget: int):
        self.token_budget = token_budget
        self.used = 0

    def on_llm_end(self, response, **kwargs) -> None:
        usage = response.llm_output and response.llm_output.get("token_usage") or {}
        self.used += usage.get("total_tokens", 0)
        if self.used > self.token_budget:
            raise RuntimeError(f"Cost cap exceeded: {self.used} > {self.token_budget}")

callback = CostCapCallback(token_budget=20_000)

result = agent.invoke(
    {"messages": [{"role": "user", "content": incoming_ticket.body}]},
    config={"recursion_limit": 10, "callbacks": [callback]},
)
```

The hook name, `response.llm_output`, and the `token_usage` dict shape above match the current `langchain-core` [`BaseCallbackHandler`](https://github.com/langchain-ai/langchain/blob/master/libs/core/langchain_core/callbacks/base.py) and `LLMResult` schema; newer chat-model providers increasingly surface usage on `AIMessage.usage_metadata` as well, so re-verify against the release pinned at date of use.

The callback runs after every LLM invocation inside the graph; when the accumulated token count crosses the budget, the callback raises, the graph aborts, and the workflow routes to the fallback branch. Token count is a proxy for cost — the specialist translates it to dollars using the model's pricing sheet and sets the budget against the per-invocation cost envelope the workflow was scoped against. Chapter 06 is the catalogue of bounds; this one is the single cheapest bound to wire.

## Integrating the agent into the orchestration platform

The agent object above is a Python callable. The workflow platform ([`mod-103`](../mod-103-low-code-ai-orchestration-platforms)) calls it the same way it calls any other code node.

- **On n8n:** a Code node (JavaScript or native Python via task runners, stable as of n8n 2.0 — see [n8n docs](https://docs.n8n.io/code/code-node/)) imports the agent factory and invokes it on the incoming item. Return the structured output; downstream nodes branch on `category`.
- **On Make / Zapier:** the agent runs behind an HTTP endpoint the specialist stands up (an FastAPI or Flask wrapper around the agent); the platform calls the endpoint and branches on the JSON response.
- **On Power Automate / Logic Apps:** the agent runs behind an HTTP endpoint or as an Azure Function the flow invokes.
- **On Copilot Studio:** chapter 03 is the deep dive; Copilot Studio has a native agent surface and the LangGraph agent is often invoked from inside a Power Automate action the Copilot Studio agent calls.

In every case the integration shape is the same — the agent is a function with a typed input and a typed output. The orchestration platform routes to it, catches its exceptions, and branches on its structured output. The platform is NOT the thing running the ReAct loop; LangGraph is. The platform is the thing hosting the node the loop runs inside.

## Where configuration stops — handoff signals

Signals that the request has climbed past the configuration altitude and needs to go to `agentic-ai-engineer`.

- **A new tool with non-trivial business logic.** "The agent needs a tool that takes the ticket, calls the warehouse, correlates with the CRM, and emits an enriched record" is a tool body authoring request. That is `agentic-ai-engineer` work; the specialist's job is to describe the tool contract and consume it when it ships.
- **A custom state graph.** A real conditional edge the prebuilt agent does not expose, a reducer for a merge the task needs, a sub-graph that handles a specialised side quest — all `agentic-ai-engineer` surface.
- **Streaming internal state.** If the workflow needs to stream intermediate reasoning to a UI or to a parent agent, the surface is no longer "agent returns structured result" but "agent is an observable long-running process". That is an application altitude concern.
- **Custom eval harness.** The specialist smoke-tests on a handful of representative tickets. If the organisation needs a labelled evaluation set, a rubric, LLM-as-judge scoring, and a CI regression suite, the harness is `agentic-ai-engineer`'s deliverable.

The rule of thumb: if configuring the lever requires authoring more than a few lines of glue (callback plus Pydantic model plus a brief tool wrapper), the work has crossed the altitude boundary.

## How this chapter connects

- **Builds on chapter 01.** The configuration surface this chapter defends is the agent-as-step altitude chapter 01 named.
- **Builds on [`mod-104`](../mod-104-llm-provider-apis-in-workflows).** Tool-use / function-calling is a provider primitive; the LangGraph surface is one framework wrapping that primitive. The structured-output discipline carries over unchanged.
- **Builds on [`mod-105`](../mod-105-workflow-prompt-engineering).** The system prompt handed to `create_react_agent` is an RTCCF prompt. The tool list is declared in the Format slot and the stop condition in Constraints.
- **Builds on [`mod-106`](../mod-106-rag-as-a-workflow-step).** `search_knowledge_base` is the retrieve stage wrapped as a tool. The retrieval configuration this role defended survives as the tool body.
- **Feeds chapter 03.** Copilot Studio and Semantic Kernel expose the same four levers under different names.
- **Feeds chapter 04.** CrewAI and AutoGen multi-agent groups are compositions of this single-agent configuration.
- **Feeds chapter 06.** Bounding the agent in production is this chapter's `recursion_limit` + cost callback discipline, extended across time (timeout), depth (tool-call depth), and retries.

## Chapter summary

- The specialist's LangGraph / LangChain surface has four levers: tool list, state shape, termination condition, cost / step cap. The prebuilt `create_react_agent` exposes all four directly.
- Tool list hygiene: minimal (3-5 tools, 7 is a ceiling), typed and well-documented, pre-existing (the specialist does not author tool bodies).
- The state shape is the prebuilt default plus the structured output contract (the `response_format` Pydantic model) that forms the downstream edge of the workflow node.
- Termination is the prebuilt "model emits final structured response" condition plus the `recursion_limit` step cap plus an explicit exit tool for unusual stops. Every agent-as-step has an explicit escalation path.
- Cost cap wires a callback handler that accumulates token usage and raises when the budget is exceeded. Step cap plus cost cap together prevent the two dominant runaway modes.
- The agent integrates into the orchestration platform as a typed callable hosted behind a code node or an HTTP endpoint. The platform hosts; LangGraph runs the loop.
- Handoff signals: new tool with non-trivial body, custom state graph, streaming internal state, custom eval harness. All `agentic-ai-engineer` work.
