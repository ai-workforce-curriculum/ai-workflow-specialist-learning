# Lane boundary — `agentic-ai-engineer` and `agent-platform-engineer`

Chapters 01 through 06 built an applied agent configuration discipline: three altitudes named clearly, four levers defended on LangGraph, the Microsoft-stack equivalents on Copilot Studio and Semantic Kernel, multi-agent earning its cost on CrewAI or AutoGen, MCP client wiring that lifts tools out of per-workflow drift, and the five production bounds that make an agent safe to ship. That is the scope the specialist owns. This final chapter names what the specialist does NOT own: the two roles — `agentic-ai-engineer` at peer level 30 (AI Engineering family) and `agent-platform-engineer` at higher level 40 (AI Infrastructure family) — that pick up when the agent request is deeper than the configuration altitude can carry.

The chapter exists because the agent surface is the single richest over-reach invitation in the whole track. Every runaway loop feels like it could be fixed by writing a slightly smarter tool. Every cost-attribution complaint feels like it could be solved with a custom billing callback. Both pulls land the specialist outside the lane. The discipline is to recognise which role picks up the baton, cite them cleanly, and deliver the handoff artefacts that compress their ramp-up time.

## Why the boundary conversation is sharper at level 25 specifically

Three reasons the boundary matters more at this level than one tier up or down.

- **Agent surface is the most hirable AI workforce surface.** A level-25 specialist who ships an agent is suddenly on every stakeholder's radar. The next three requests are harder than the first. Without the boundary, the specialist accepts each as "just one more agent" and ends up part-time shipping an application. The role's output drifts from "defensible workflow configurations" to "a half-built agent product without the owner, the harness, or the SLO a real agent product would have".
- **The boundary is also the hiring boundary.** The organisation has (or does not have) an `agentic-ai-engineer` and an `agent-platform-engineer`. When the role is unfilled, the specialist's handoff memo is also a hiring case. "Here is the capability we hit the ceiling on, here is the role that owns it, here is the artefact that compresses the ramp" is a conversation the organisation benefits from the specialist having explicitly.
- **Observability and governance inherit the boundary.** [`mod-108`](../mod-108-workflow-observability-and-evaluation) and [`mod-109`](../mod-109-workflow-guardrails-and-data-governance) both reference back to the altitude framing. Which role gets paged when the cost chart spikes? Which role owns the agent-action audit trail? The answer is set in this chapter and referenced from the two later modules.

## `agentic-ai-engineer` — peer at level 30, AI Engineering family

The peer-level role whose work starts where chapter 02's prebuilt `create_react_agent` runs out of rope. Roughly: the specialist composes stock agent loops out of pre-existing tools; `agentic-ai-engineer` builds the tools, the loops, and the harness that make the stock loops credible in production.

### What the `agentic-ai-engineer` lane owns

- **Custom tool authoring.** A new tool that calls an internal service with non-trivial logic, enforces business constraints, handles its own retries and partial-success semantics, and ships with its own test suite. The specialist can wrap an existing service as a tool; `agentic-ai-engineer` authors the tools that encode judgment.
- **State-graph design.** A LangGraph `StateGraph` with new nodes, conditional edges the prebuilt agent does not expose, custom reducers, sub-graphs, streaming intermediate state to a UI. The specialist uses `create_react_agent`; `agentic-ai-engineer` designs graphs when the prebuilt graph does not fit.
- **Multi-agent orchestration research.** Debate protocols, reflexion loops, tree-of-thought style search, learned speaker-selection policies, evaluation-aware orchestration. The specialist composes stock CrewAI / AutoGen patterns; `agentic-ai-engineer` publishes the new patterns.
- **MCP server authoring.** A new MCP server exposing tools, resources, or prompts for a system the public catalogue does not cover. Includes the capability design, the protocol compliance, and the server's own test suite.
- **Agent evaluation harness.** A labelled set of representative inputs (with ground-truth outputs or rubrics), a runner that invokes the agent against every input, metric computation (task completion rate, correctness, cost per success, latency), regression-detection in CI, and dashboards. The specialist smoke-tests on a handful of inputs; `agentic-ai-engineer` builds the harness that makes retrospective quality claims defensible.
- **Custom planner / coordination logic.** A new Semantic Kernel planner, a new CrewAI process, a custom AutoGen speaker-selection function that encodes a specific coordination strategy.
- **Streaming internal state and partial results.** When the agent's intermediate reasoning has to reach a UI mid-invocation (a copilot-style surface where the user sees the agent "thinking"), the loop becomes an observable long-running process, not a request-response function. That is application altitude.
- **Context-engineering integration at the agent layer.** `context-engineer` (from `mod-106` chapter 07) defines the strategy; `agentic-ai-engineer` wires it into the agent — scratchpad management, memory subsystem integration, multi-turn conversation state.

The specialist does none of these. The specialist recognises the signal that triggers them.

### The signals that trigger an `agentic-ai-engineer` conversation

A handful of concrete signals. Any one of them being sustained — not a one-off — is the moment to open the handoff conversation.

- **The task really needs a new tool with meaningful business logic.** The tool body is more than "wrap an existing service with a typed signature". The signature alone is five parameters; the body coordinates three downstream calls; the error handling encodes "if the CRM write succeeds but the ticket write fails, roll back the CRM write". That is business logic that belongs in a tool authored by an engineer, with tests and an owner.
- **The prebuilt agent loop does not fit.** Repeatedly, specialist runs the task hits recursion limits not because of a runaway but because the task really does need more structure — a conditional branch at step 2, a parallel fan-out at step 4, a merge at step 6. The specialist tries to wedge it into `create_react_agent` with prompt gymnastics and the gymnastics do not work.
- **The stakeholder asks for a quality number the smoke test cannot give.** "What is this agent's task-completion rate?" is answerable by a smoke test. "What was the delta in task-completion rate between the previous version of this agent and the current one, with statistical significance on our labelled set?" is an eval-harness question.
- **The organisation is deploying the agent into a regulated surface and the audit asks for an evaluation methodology.** Same shape as the `mod-106` signal to `rag-engineer`: the audit does not accept "we smoke-tested four scenarios". The methodology is the handoff artefact.
- **Multi-agent coordination the stock patterns do not support.** The task genuinely needs a coordination strategy CrewAI and AutoGen do not expose. The specialist's job is to say so and hand off.
- **A new MCP server the public catalogue does not provide.** Two or more workflows need to reach the same internal system via MCP; building the server is the right investment; authoring it is `agentic-ai-engineer`'s job.
- **Scaling signal — pilot to enterprise.** 100 invocations per day to 100,000 per day. The agent's bounds hold; the cost-attribution and quality-regression story does not. The engineering work that makes 100k-per-day defensible is `agentic-ai-engineer`'s.

### The handoff artefacts the specialist delivers

When the specialist opens the conversation, these are the artefacts that compress the ramp.

- **The altitude memo (chapter 01 shape)** naming why the request is now agent-as-application rather than agent-as-step, with the concrete signal that triggered the handoff.
- **The agent configuration in full.** Tool list (with the allowlist from chapter 05), state shape (structured output contract from chapter 02), termination condition, bounds (chapter 06's five levers).
- **The RTCCF prompt** currently driving the agent, with the change log.
- **The workflow graph** the agent sits inside — the stakeholder-readable diagram, the upstream and downstream edges on the agent node.
- **The smoke-test set** that currently defends the agent.
- **The in-production trace sample.** A reasonable sample of real invocations with per-step inputs, model outputs, tool calls, final structured outputs, and observed costs and latencies.
- **The specific failure the handoff is trying to fix.** Which of the signals above fired; what evidence over what window.
- **The acceptable-ceiling budget.** "This surface can cost up to X per invocation and Y per month; the current solution is at Z". Sets the engineering constraint.

The handoff is a conversation, not a wall-throw. The specialist stays close enough to the engagement to re-consume the engineered agent back into the workflow once it ships — the workflow still owns the surrounding graph, the stakeholder relationship, and the channel surfaces.

## `agent-platform-engineer` — higher at level 40, AI Infrastructure family

The higher-tier role whose work covers the shared agent-serving plane this module treated as ambient. Roughly: the specialist operates agents one workflow at a time against whatever runtime surface the platform team provides; `agent-platform-engineer` builds the runtime surface, the governance plane, and the observability infrastructure that make the agent estate manageable across the organisation.

### What the `agent-platform-engineer` lane owns

- **Agent runtime platform.** A hosted service that runs agent invocations with multi-tenant isolation, cost allocation, SLO monitoring, failover, and quota enforcement. The specialist calls into this platform; the platform's engineers build and operate it.
- **MCP server fleet hosting.** The streamable-HTTP MCP servers the organisation runs internally. Auth, rate limits, scaling, observability, deployment pipelines, SLOs. The specialist consumes the fleet; the platform engineers run it.
- **Shared observability infrastructure.** The traces [`mod-108`](../mod-108-workflow-observability-and-evaluation) picks up are per-workflow; the agent-platform rolls them into a cross-workflow pane. "Across every agent in the organisation, what is the P99 latency, the cost burn, the error rate, the top failing tools?" is a platform-plane question.
- **Governance plane.** The single catalogue of every agent in the organisation, who owns it, what tools it can call, what data classifications it is cleared for, which audit tier it sits in. The per-workflow allowlist from chapter 05 is a tenant of this plane.
- **Cost attribution across workflows.** Budgets, chargebacks, per-team quota, per-tenant cost allocation. The specialist's per-workflow budget rolls into the platform's cost-attribution surface.
- **Adaptive retry and circuit-breaker fabric.** A shared layer across all workflows and all MCP servers so a cascading outage is contained once, centrally, not forty times in forty workflows.
- **Secret management and identity federation.** How tokens reach MCP servers across hundreds of workflows without being copied into each workflow's configuration. How the agent's identity propagates from the end user through the workflow, through the agent, into the tool's downstream call.
- **Model router / policy fabric.** When a workflow selects a model, the platform may route the call through a shared router that enforces model-choice policy, latency targets, and failover. Specialist consumes the router; the platform builds it.
- **Guardrails runtime.** The pre-call / post-call guardrail checks that `mod-109` will configure run on this plane. Individual guardrails are the specialist's artefacts; the runtime is the platform's.

### The signals that trigger an `agent-platform-engineer` conversation

- **"How much are we spending on agents this month?" has no one answer.** Each workflow owner can produce their number; the organisation cannot. The question is about to be asked by Finance.
- **"What can the agents do to our SharePoint tenant?" has no one answer.** The security team or auditor needs an inventory; the specialist can produce it for their own workflows but not for every workflow in the organisation.
- **Three or more workflows are running the same MCP server on three engineers' laptops.** The shape is unsustainable; one organisation-run instance with proper hosting is the right answer.
- **An outage in the model provider caused every workflow to retry independently, deepening the outage.** A shared circuit breaker would have contained it.
- **The organisation wants to standardise on a model-choice policy** — "low-stakes agents use Haiku, high-stakes use Opus, failovers to the secondary provider on timeouts" — and enforcing it workflow by workflow is scaling poorly.
- **The compliance team wants an audit of every agent action across the organisation for the last quarter.** No per-workflow trace store answers this; a platform-level audit stream does.
- **The specialist's workflows keep tripping on rate limits the platform engineers could pool and smooth across tenants.**
- **Agents from different trust zones need to call each other** (a workflow agent invoking an application agent, or two workflow agents owned by different teams). That protocol surface is a platform concern.

### The handoff artefacts the specialist delivers

- **The per-workflow configuration bundle.** All of the artefacts that would go to `agentic-ai-engineer`, aggregated across the specialist's workflows.
- **The specific capability the platform is being asked to provide.** "Shared MCP fleet", "cost-attribution plane", "shared guardrails runtime", "agent-estate catalogue" — not a laundry list.
- **The observable pain.** The incidents, cost surprises, audit requests, or scale ceilings that triggered the signal.
- **The specialist's compensating control today.** What the specialist is doing per workflow to work around the gap. This is useful to the platform team because it bounds the surface they have to design.

## When `agentic-ai-engineer` and `agent-platform-engineer` both get called in

Many real agent initiatives stretch both boundaries simultaneously — a regulated, enterprise-wide agent surface over a bespoke internal system often needs new tools authored (`agentic-ai-engineer`), a new MCP server stood up (`agentic-ai-engineer` builds, `agent-platform-engineer` hosts), a shared evaluation harness (`agentic-ai-engineer`), and a shared governance surface (`agent-platform-engineer`). The specialist's lane is still clear: describe the workflow shape, deliver the artefacts, consume the output back into the workflow, keep the stakeholder relationship. Coordination between the two peer / higher roles is a concern of theirs and of the engineering leadership above both. The specialist does not try to mediate.

## When to NOT hand off

Four cases where the pull to escalate is wrong and the specialist should stay in the lane.

- **The tool is too noisy and the stakeholder complains about hallucinations.** The tool list is probably too large (chapter 02 discipline), or the tool docstrings are weak (same chapter), or the prompt does not teach the model when to call which tool (`mod-105` discipline). These are configuration problems the specialist owns. `agentic-ai-engineer` does not need to author a new tool.
- **The agent is slow and the stakeholder complains about latency.** Usually a step-cap or tool-selection problem (the model is picking too many tools), or a model-choice problem (chapter 03 of `mod-104` — the right tier). `mod-108` observability points at the hot step. Tune the configuration before escalating.
- **The cost is drifting up and the stakeholder complains.** Bound tighter. Check which tools are being called too often. Check for redundancy in the tool list. Chapter 06 is the lever; it is almost always a configuration problem.
- **The agent fails on a specific edge case.** Add the case to the smoke-test set; adjust the prompt or the tool list; re-ship. Edge-case fixes are configuration iterations, not engineering requests.

The discipline the specialist needs: before opening a handoff, run the chapter 02–06 diagnostic. Which lever is failing? Is the failure inside the specialist's configuration-depth range, or past it? The handoff is for the past-it case.

## How this chapter connects

- **Closes the module.** Every chapter has pointed at this one for the boundary conversation; this chapter is where it is explicit.
- **Feeds [`mod-108`](../mod-108-workflow-observability-and-evaluation).** The signals this chapter names are the observability thresholds that trigger handoff conversations.
- **Feeds [`mod-109`](../mod-109-workflow-guardrails-and-data-governance).** The governance plane `agent-platform-engineer` builds is where `mod-109`'s organisation-wide controls live. The per-workflow allowlist is still the specialist's.
- **Feeds [`mod-110`](../mod-110-workflow-deployment-and-lifecycle).** The versioned agent bundle the specialist ships is the tenant of the platform's runtime. Deployment inherits the altitude boundary.
- **Feeds [`mod-112`](../mod-112-change-management-and-enablement).** When the organisation needs to grow its agent program, the handoffs to the two peer / higher roles are also hiring and org-design decisions the specialist informs.

## Chapter summary

- The specialist's lane stops at agent-as-step configuration (chapters 02–06). Deeper work belongs with two roles: `agentic-ai-engineer` (peer at level 30, AI Engineering family) and `agent-platform-engineer` (higher at level 40, AI Infrastructure family).
- `agentic-ai-engineer` owns custom tool authoring, state-graph design, multi-agent orchestration research, MCP server authoring, agent evaluation harnesses, custom planners / coordination logic, streaming internal state, and context-engineering integration at the agent layer.
- `agent-platform-engineer` owns the shared agent runtime, the MCP server fleet, cross-workflow observability, the governance plane, cost attribution, adaptive retry and circuit-breaker fabric, secret and identity federation, model routing, and the guardrails runtime.
- The specialist watches for concrete signals — a tool with real business logic, prebuilt agent loop not fitting, quality-number audit request, multi-agent coordination the stock patterns do not support, new MCP server need, scale shift from pilot to enterprise, no single answer to "how much are we spending on agents" or "what can agents do to our tenant", three workflows running the same server on laptops, retry-storm outage, model-policy standardisation, cross-trust-zone agent communication — and opens the handoff with named artefacts.
- Four cases where the handoff is NOT right: noisy tool list is a configuration problem, slow agent is usually a model or step problem, drifting cost is almost always a bounding problem, edge-case failure is a smoke-test iteration. Diagnose inside the configuration surface before escalating.
- The specialist stays close to the engagement through the handoff — the peer or higher role builds the capability; the specialist re-consumes it into the workflow and keeps the workflow-shape honest.
