# Bounding the agent in production — the five production levers

The previous four chapters configured agents on four frameworks (LangGraph / LangChain, Copilot Studio, Semantic Kernel, CrewAI, AutoGen) over two tool surfaces (framework-native and MCP). Each chapter named "bounds" as one of the configuration levers but deferred the full discipline. This chapter is the full discipline. It is the single most important chapter in the module from the production-safety point of view, because the two failure modes most likely to end the specialist's engagement — a runaway agent that burns a hole in the cost budget, and a hung agent that stalls the workflow — are both bounds failures.

The frame the chapter installs: an agent-as-step without all five bounds explicitly set is not production-ready. The five bounds are max steps, max cost, max tool-call depth, timeout, and deterministic retry. They compose. Each catches a failure mode the others cannot. A specialist whose design review cannot defend all five has an unshipped agent.

## The failure modes bounds prevent

Six concrete production failure modes a bounded agent prevents and an unbounded agent exhibits. Every one of them has shipped in a real enterprise rollout.

- **The ReAct infinite loop.** The model picks a tool, the tool returns an error or an empty result, the model picks the same tool again with slightly different arguments, the tool fails again, the loop never terminates. Without a step cap the loop runs until the host dies. Bound: max steps.
- **The cost runaway on a long input.** A user drops a 30-page document into the workflow; the agent calls the summariser tool, which emits long text, which goes back into the context, which the next model call reads, which produces more long text. Token usage per super-step grows super-linearly. Without a cost cap the invocation spends $50 before anyone notices. Bound: max cost.
- **The recursive tool-call cascade.** The agent calls a tool that under the hood calls another agent (or another MCP server that calls another server). Without a depth cap, nested invocations fan out exponentially. Bound: max tool-call depth.
- **The hung tool call.** A downstream service is slow or dead; the tool's HTTP call blocks indefinitely; the agent blocks on the tool. Without a timeout the whole workflow queue backs up. Bound: timeout.
- **The duplicated side effect on retry.** A tool call fails after the side effect (ticket opened) but before the response is delivered; the retry re-opens the ticket. Users now have two tickets for the same issue. Bound: deterministic retry with idempotent tool calls.
- **The cascaded upstream failure.** A model-provider outage makes every model call fail; the workflow retries every call with exponential backoff; by the time the provider recovers the backlog is hours deep. Bound: retry policy that gives up quickly on catastrophic failures and routes to the fallback branch.

Each failure mode has shipped. Each is preventable with the right bound. The specialist's job is to wire all five, not to pick a favourite.

## Lever 1 — max steps

**What it is.** A hard cap on the number of agent super-steps (one model call plus any tool dispatch = one super-step). When the cap fires, the agent aborts and the workflow routes to the fallback branch.

**Why it matters.** Every runaway loop eventually hits a step cap or does not. The specialist's job is to make sure it always does.

**Per-framework hook:**

- **LangGraph:** `recursion_limit` in the invocation config (default 25). Raises `langgraph.errors.GraphRecursionError` when hit; the workflow catches and escalates ([`create_react_agent` reference](https://reference.langchain.com/python/langgraph.prebuilt/chat_agent_executor/create_react_agent)).
- **Copilot Studio:** topic step limits plus session-level turn counts. The agent escalates when the count trips.
- **Semantic Kernel:** `maximum_auto_invoke_attempts` on `FunctionChoiceBehavior` (default 5; `Required()` sets it to 1) — see the [Python API reference](https://learn.microsoft.com/en-us/python/api/semantic-kernel/semantic_kernel.connectors.ai.function_choice_behavior.functionchoicebehavior).
- **CrewAI:** `max_iter` per agent and the crew's overall iteration limit.
- **AutoGen:** `max_round` on `GroupChat`; `max_consecutive_auto_reply` on `ConversableAgent`.

**Default by task shape.** For a simple triage agent (one knowledge lookup + one decision), 4-6 is the right ceiling. For a research-and-draft pattern, 8-12. Past 15 the specialist should be asking whether the task is really one step or three.

## Lever 2 — max cost

**What it is.** A hard cap on accumulated spend (usually tracked in tokens as a proxy for dollars) across all model calls in one agent invocation. When the cap trips, the agent aborts.

**Why it matters.** Step count and cost are not the same budget. A 15-step agent on short inputs can cost less than a 3-step agent that reads a 50-page document each step. Bound both.

**Per-framework hook (illustrative, re-verify per release):**

- **LangGraph / LangChain:** a callback handler that accumulates `token_usage` from each `on_llm_end` event and raises when the budget is exceeded. Chapter 02 showed the shape.
- **Copilot Studio:** consumption is billed in Copilot Credits (prepaid capacity packs or pay-as-you-go), with per-agent monthly limits and 80% usage alerts configurable in the Power Platform admin center and tenant-level enforcement at 125% of prepaid capacity ([Copilot Studio messages management](https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-messages-management)). Per-invocation hard caps are less direct on this surface — the compensating control is tight topic design plus action-call limits.
- **Semantic Kernel:** a kernel filter — `IFunctionInvocationFilter`, `IPromptRenderFilter`, or `IAutoFunctionInvocationFilter` ([SK Filters](https://learn.microsoft.com/en-us/semantic-kernel/concepts/enterprise-readiness/filters)) — that wraps every function call, totals token usage, and short-circuits. `max_tokens` in prompt execution settings is the per-call bound; the filter is the per-invocation bound.
- **CrewAI:** the shared callback on each agent's LLM, accumulating across agents in the crew. One accumulator per `crew.kickoff` call.
- **AutoGen:** register a reply-hook or callback on each agent that totals usage; abort when the group total exceeds budget.
- **Platform-level:** many orchestration platforms expose an "operations budget" or "run time budget" on a workflow execution. Use it as a belt-and-braces check, not as the primary bound.

**Setting the budget.** The specialist picks the budget from the invocation economics the workflow was designed against. "Each invocation of this workflow has an expected cost of $0.02 at the P50 and $0.08 at the P99" is the honest number. The budget is set at 3-5× P99 — tight enough to catch a runaway, loose enough not to false-positive on heavy legitimate work.

## Lever 3 — max tool-call depth

**What it is.** A cap on how many tool calls an agent can make in one super-step, AND on how deeply nested those tool calls can go (when a tool call triggers another agent or another MCP server-provided tool that calls more tools).

**Why it matters.** Depth catches the fan-out failure mode steps and cost do not. A single super-step with 100 fan-out tool calls can hit neither the step cap nor the cost cap and still saturate a downstream service.

**Configuration shape:**

- **Per super-step tool-call count.** LangGraph's prebuilt `create_react_agent` fans out parallel tool calls within one super-step by default; cap the number via a wrapper that counts calls per step and raises if excessive. Semantic Kernel's `FunctionChoiceBehavior` exposes `parallel_tool_calls` (Python) / `AllowParallelCalls` (.NET) to disable or cap parallel invocation ([SK function choice behaviors](https://learn.microsoft.com/en-us/semantic-kernel/concepts/ai-services/chat-completion/function-calling/function-choice-behaviors)).
- **Nested-depth cap.** When tools invoke other agents (chapter 04's CrewAI hierarchical process; AutoGen's nested chats), the specialist caps the nesting depth explicitly. Neither CrewAI's [hierarchical process](https://docs.crewai.com/en/learn/hierarchical-process) nor AutoGen's nested-chat `register_nested_chats` ships an explicit max-nesting-depth default — depth is bounded only indirectly by per-agent `max_iter` / per-chat `max_turns`. The specialist adds an explicit depth counter if the task recurses.
- **MCP server-level depth.** Downstream MCP servers that themselves call other MCP servers (uncommon but increasing) need a depth-header convention or the agent's host needs to track and cap. The [current MCP spec](https://modelcontextprotocol.io/specification) defines no standard field for tracking nested-call depth — including on the sampling flow where servers invoke LLM calls through the client — so the discipline is the host's or the organisation's. If the organisation does not yet have this discipline, the specialist files it as a platform signal.

## Lever 4 — timeout

**What it is.** A wall-clock cap on the agent's total invocation time, plus (ideally) a per-tool-call timeout.

**Why it matters.** Step count, cost, and depth are all logical bounds. None of them catch a tool that is just slow. A request that blocks on a hung HTTP call for 30 minutes satisfies every logical bound and still ruins the workflow.

**Configuration shape:**

- **Per-tool timeout.** Every HTTP-shaped tool call has a timeout. The specialist sets it on the client used inside the tool body; if the tool was authored by `agentic-ai-engineer` without a timeout, the specialist files the signal. 10 to 30 seconds is a reasonable default per call for most enterprise APIs; the specialist tightens this against the API's SLO.
- **Per-agent-invocation timeout.** Wrap the top-level invocation in `asyncio.timeout` (Python), a cancellation token (SK / .NET), or the platform-level step timeout (n8n's `EXECUTIONS_TIMEOUT` env var, [max 3600 s](https://github.com/n8n-io/n8n-docs/blob/main/docs/hosting/configuration/environment-variables/executions.md); Make.com's 40-minute scenario timeout plus 5-minute grace; Power Automate's [120-second synchronous HTTP limit](https://learn.microsoft.com/en-us/power-automate/limits-and-config) plus action-level ISO-8601 timeouts).
- **Group-level timeout (multi-agent).** CrewAI and AutoGen inherit the per-agent-invocation surface above; the specialist wraps `crew.kickoff` / `user_proxy.initiate_chat` in the timeout.
- **Platform workflow timeout.** The orchestration platform's whole-workflow timeout is the outermost belt-and-braces check.

**Default by task shape.** A triage agent: 30-60 seconds. A drafting agent on long inputs: 2-5 minutes. Longer than 5 minutes is a signal the task is not an agent-as-step; split into stages, or run asynchronously and poll.

## Lever 5 — deterministic retry with idempotent tool calls

**What it is.** A retry policy that is explicit about which failures are retryable, how many retries are attempted, and whether the underlying tool call is safe to retry.

**Why it matters.** Retries fix transient failures. Retries break idempotency when the tool has side effects. A wrong retry policy is worse than no retry policy.

**The two sub-disciplines:**

- **Classify the failure.** Retry transient failures (model rate limit, HTTP 429, HTTP 5xx on a stateless read, transient network error). Do NOT retry structural failures (4xx on bad arguments — fix the argument, not the retry count), validator failures (the tool returned a shape that did not match the schema — the retry will not change this), or policy failures (guardrail rejected the call — retrying is a bypass attempt). The classification is configured per tool / per error class, not globally.
- **Make the tool idempotent — or do not retry.** A `create_hr_ticket` call retried after a timeout may well have already created the ticket. If the tool supports an idempotency key, the agent generates one per logical action and passes it through. Support varies by API: [Stripe](https://docs.stripe.com/api/idempotent_requests) honours an `Idempotency-Key` header for 24+ hours; [Jira Cloud](https://developer.atlassian.com/cloud/jira/platform/rest/v3/) requires an `Idempotency-Key` on bulk-operation endpoints; ServiceNow has no platform-native header and asks integrators to implement dedupe via a custom table in Scripted REST APIs; Microsoft Graph has no `Idempotency-Key` header but offers request-ID / client-generated keys on specific endpoints. The tool's server-side idempotency surface guarantees the ticket is created at most once. If the tool does NOT support idempotency, the specialist does not retry it on a side-effecting failure; the workflow routes to escalation.

**Configuration shape:**

- **Retry at the tool-client layer, not at the agent layer.** Agent-level retry blindly re-runs the whole loop; tool-client retry targets the failing call specifically. Use the HTTP client library's retry middleware (`httpx` transports, `tenacity`, `urllib3.util.Retry`) and configure exponential backoff with jitter plus a small retry cap (3 attempts).
- **Short-circuit on catastrophic failures.** When the provider is returning 503 on every call for 30 seconds, stop retrying and route to the fallback. Open a circuit breaker if the organisation's retry library supports one. On Python, [`pybreaker`](https://pypi.org/project/pybreaker/) is the common choice (tenacity itself does retry, not circuit-breaking); on .NET, [Polly v8's `CircuitBreakerStrategy`](https://www.pollydocs.org/strategies/circuit-breaker.html) composed into a `ResiliencePipelineBuilder` is the current recommendation.
- **Observability on every retry.** Each retry emits a trace event [`mod-108`](../mod-108-workflow-observability-and-evaluation) picks up. A spike in retries is a signal the specialist watches.

## A worked example — the five bounds on the HR triage agent

Bring the HR triage agent from chapter 02 to production-ready by wiring all five bounds.

```python
# Illustrative — re-verify every parameter against the pinned framework version.
import asyncio
from langchain_core.callbacks import BaseCallbackHandler
from langgraph.prebuilt import create_react_agent

class BoundsCallback(BaseCallbackHandler):
    def __init__(self, token_budget, max_tool_calls_per_step):
        self.token_budget = token_budget
        self.used = 0
        self.max_tool_calls_per_step = max_tool_calls_per_step
        self.tool_calls_this_step = 0

    def on_llm_start(self, *a, **kw):
        self.tool_calls_this_step = 0

    def on_llm_end(self, response, **kw):
        usage = (response.llm_output or {}).get("token_usage", {})
        self.used += usage.get("total_tokens", 0)
        if self.used > self.token_budget:
            raise RuntimeError(f"Cost cap: {self.used} > {self.token_budget}")

    def on_tool_start(self, *a, **kw):
        self.tool_calls_this_step += 1
        if self.tool_calls_this_step > self.max_tool_calls_per_step:
            raise RuntimeError("Tool-call fan-out exceeded")

agent = create_react_agent(model=model, tools=tools_with_idempotency_keys,
                           prompt=system_prompt, response_format=TriageDecision)

async def invoke_with_bounds(ticket):
    callback = BoundsCallback(token_budget=20_000, max_tool_calls_per_step=4)
    try:
        async with asyncio.timeout(60):              # Lever 4 — timeout
            return await agent.ainvoke(
                {"messages": [{"role": "user", "content": ticket.body}]},
                config={"recursion_limit": 8,         # Lever 1 — max steps
                        "callbacks": [callback]},     # Levers 2 & 3 — cost + fan-out
            )
    except (TimeoutError, RuntimeError, GraphRecursionError) as exc:
        route_to_human_escalation(ticket, reason=str(exc))
```

`ainvoke`, the `BaseCallbackHandler` hook names (including `on_llm_end`), `asyncio.timeout`, and `langgraph.errors.GraphRecursionError` are all available on current LangChain / LangGraph releases; re-verify against the exact release the organisation has pinned before shipping.

The five levers on this invocation:

- **Max steps (Lever 1):** `recursion_limit=8`
- **Max cost (Lever 2):** `BoundsCallback.token_budget=20_000` (translate to a currency ceiling using the provider's current per-token pricing for the configured model at the date of deployment)
- **Max tool-call depth (Lever 3):** `max_tool_calls_per_step=4`; MCP servers themselves rate-limited at the server layer
- **Timeout (Lever 4):** `asyncio.timeout(60)` on the invocation; per-tool `httpx.Timeout(20)` inside each tool
- **Deterministic retry (Lever 5):** idempotency keys on `create_hr_ticket`, `tenacity`-style retry with 3 attempts and jittered backoff on each tool's HTTP client, circuit breaker on provider 503s

The invocation now has a defensible blast radius. In the worst case it burns 8 super-steps' worth of tokens up to a $0.60 ceiling, blocks for up to 60 seconds, makes at most 4 tool calls per step, and never double-creates a ticket.

## Observability hooks — forward reference to `mod-108`

Every one of the five bounds is also a trace surface. The specialist does not have to wire observability in this chapter; `mod-108` is the module. The hooks to be aware of now so the agent configuration is ready for them:

- **Step count per invocation.** Distribution over real traffic. P50, P95, max. Spikes correlate with ticket-pattern changes.
- **Cost (tokens) per invocation.** Same distribution. Anomalous P99 is the first signal of a runaway.
- **Tool-call distribution.** Which tools were called, how often, in what sequence. Reveals tool-list problems.
- **Timeout rate.** The fraction of invocations that hit the wall-clock timeout. Should be < 1% in production; > 5% is a scope or a bound problem.
- **Retry rate per tool.** The fraction of tool calls that retried. Rising retry rate is the earliest warning of downstream service health.
- **Escalation / fallback rate.** How often the workflow's bound-triggered fallback fires. Should be stable; a jump is a real signal.

## Where bounding stops — the handoff shape

Signals the request has climbed past the configuration altitude.

- **Dynamic budgeting.** "The budget per invocation should adapt to the ticket's complexity." Custom-logic policy that varies cost caps per input shape is `agentic-ai-engineer` work. The specialist's bounds are flat per workflow.
- **A cost-attribution plane.** Budgets, chargebacks, per-tenant cost allocation across many workflows is `agent-platform-engineer`'s lane. The specialist operates a per-workflow budget; the platform plane rolls them up.
- **Adaptive retry / circuit-breaker fabric.** A shared circuit-breaker and retry layer across all workflows and all MCP servers is platform infrastructure. The specialist's retry is local to each tool client.

## How this chapter connects

- **Closes the configuration surface.** Every framework chapter (02, 03, 04, 05) named bounds as a lever and deferred to this chapter. This chapter is the catalogue.
- **Feeds [`mod-108`](../mod-108-workflow-observability-and-evaluation).** The bounds this chapter installs are the signals observability traces.
- **Feeds [`mod-109`](../mod-109-workflow-guardrails-and-data-governance).** The bounds plus the tool-list allowlist from chapter 05 are two of the governance module's primary artefacts.
- **Feeds [`mod-110`](../mod-110-workflow-deployment-and-lifecycle).** Bounds are part of the versioned workflow artefact; a bound change is a version bump.
- **Feeds chapter 07.** The three handoff signals above — dynamic budgeting, cost-attribution plane, adaptive retry fabric — are handoffs chapter 07 will formalise.

## Chapter summary

- An agent-as-step without all five bounds explicitly set is not production-ready. The five are max steps, max cost, max tool-call depth, timeout, and deterministic retry with idempotent tool calls.
- Each bound catches a failure mode the others cannot. Steps catch infinite loops; cost catches runaway spend on long inputs; depth catches fan-out cascades; timeout catches hung tool calls; retry policy prevents duplicate side effects and cascading upstream failures.
- Default values by task shape: triage agent — step cap 4-6, cost cap ~$0.05, 4 tool calls / step, 60s timeout; drafting agent — step cap 8-12, cost cap ~$0.30, same tool-call cap, 2-5 minute timeout; past 15 steps or 5 minutes, re-decompose the task.
- Retries are classified (transient vs structural vs policy), targeted at the tool-client layer, require idempotency on side-effecting calls, and short-circuit on catastrophic failures. Agent-level blind retry is wrong.
- Every bound emits a trace signal `mod-108` picks up: step distribution, cost distribution, tool-call distribution, timeout rate, retry rate, escalation rate.
- Handoff signals: dynamic per-input budgeting is `agentic-ai-engineer`; cost-attribution and shared retry / circuit-breaker fabric are `agent-platform-engineer`. The specialist operates flat per-workflow bounds and files the signal when the organisation needs more.
