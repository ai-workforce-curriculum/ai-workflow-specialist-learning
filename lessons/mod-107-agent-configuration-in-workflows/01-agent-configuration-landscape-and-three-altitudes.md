# Agent configuration in workflows — the landscape and the three altitudes

By the end of [`mod-106`](../mod-106-rag-as-a-workflow-step) you could stand up a five-stage knowledge workflow — Ingest, Chunk, Embed, Retrieve, Answer — that cited every claim and routed to an explicit no-answer fallback. That chain is the shape most of this role's workflows will keep. This module names the shape that comes next: when the retrieve stage is no longer "fetch chunks for the Answer prompt" but "give the model a `search_knowledge_base` tool it can call when it decides to", and when the Answer stage is no longer "emit a cited paragraph" but "pick between four tools in a loop, update a scratchpad, and stop when the task is done". That shift is what everyone in the business calls "building an agent", and almost everyone is wrong about which role should build which part of it.

The purpose of this chapter is to name the altitudes clearly before any tool, framework, or protocol lands in the next six chapters. The agent-shaped work that arrives on this specialist's desk sits at a configuration altitude that is distinct from — and routinely confused with — the application altitude a peer-level engineer owns and the platform altitude a higher-level engineer owns. Without the altitude framing, every chapter that follows ends up as a shopping list of SDK features rather than a lane the specialist can defend.

## Motivation: failure modes this framing prevents

A level-25 workflow specialist who skips the altitude framing tends to land in one of four failure modes within the first "agent" request they accept.

- **Buying the "agent" marketing without naming the altitude.** A stakeholder forwards a vendor demo — "it autonomously files the ticket, writes the summary, and emails the customer" — and asks when the specialist can ship something similar. The specialist nods, picks a framework, and starts building. Three months later the deliverable is half an application: a bespoke LangGraph state machine with custom tools, custom reducers, a half-finished eval harness, and no owner when the specialist is reassigned. The organisation needed a configured workflow step; the specialist delivered a prototype application. Naming the altitude on day one prevents this.
- **Over-promising autonomous behaviour with no bound.** The specialist stands up an agent that "figures out what to do" on each ticket. Two weeks later the agent has entered a tool-call loop on a malformed ticket, consumed $400 of model tokens in an hour, and the stakeholder cannot tell why the response times are now ten minutes. Chapter 06 is the discipline that prevents this; the framing here is the reason it matters. Agents at this altitude are bounded loops, not open-ended research systems.
- **Climbing into agent engineering without the harness.** The specialist reads a paper on multi-agent debate, hears about a new ReAct variant, and starts wiring a three-agent review loop into the ticket triage workflow. That work is a research project; it belongs with `agentic-ai-engineer` (level 30, AI Engineering family). The specialist's work is to configure a stock single-agent loop (or a named multi-agent pattern from CrewAI / AutoGen, chapter 04) against a defended bound. The novel orchestration research is not in the lane.
- **Ignoring the platform plane.** The specialist ships an agent that works for their workflow. A second specialist ships another. A third ships a multi-agent crew. Six months later no one can tell which tools each agent has access to, no one can rate-limit a runaway, there is no shared observability, and the compliance team cannot answer "what can this agent do to the SharePoint tenant?". The platform surface that would hold this is `agent-platform-engineer` territory (level 40, AI Infrastructure family). The specialist's job is to recognise the surface and name the handoff, not to invent the plane one workflow at a time.

Each failure mode has a concrete remedy later in the module. All of the remedies depend on the specialist being able to say, before any framework choice, which altitude this agent-shaped request lives at and therefore whose lane it is.

## The three altitudes

The word "agent" covers at least three different jobs in the industry, and the role that owns each is different. Call them agent-as-step, agent-as-application, and agent-as-platform. Every "build us an agent" conversation the specialist walks into resolves to one of the three, and the altitude dictates the deliverable, the framework choice, the owner, and the handoff.

### Agent-as-step — this role, configuration depth

An agent sitting inside one node of a larger workflow graph the specialist already owns. The upstream edge is an input the workflow has already shaped (a classified ticket, an extracted intent, a retrieved chunk set). The downstream edge is a structured output the next node consumes (a routing decision, a drafted reply, an updated record). The agent's loop is bounded — a handful of tool calls at most, a max-steps setting, a token budget, a timeout. The tools are chosen from an existing catalogue — a search tool wrapping the retrieve stage from `mod-106`, a CRM read, a ticket-system write — not authored from scratch. The prompt is a configured prompt following the RTCCF skeleton from [`mod-105`](../mod-105-workflow-prompt-engineering) with the tool list declared in the Format slot.

The deliverable is a workflow export, a configured agent node (LangGraph, Copilot Studio topic + plugins, Semantic Kernel plan, CrewAI crew, AutoGen group), a bounding policy, and a smoke-test set. The owner is the specialist. The framework choice is driven by the organisation's existing stack — not by a benchmark.

This is the altitude the next six chapters all live at. Every objective in this module is a sub-objective of "configure an agent as a workflow step without climbing into the application altitude".

### Agent-as-application — `agentic-ai-engineer`, peer at level 30

An agent whose scope is the entire product surface rather than one node inside somebody else's workflow. A standalone coding-assistant agent with a bespoke state graph, a custom scratchpad, custom tools authored for the product's domain, a retrieval sub-system with its own eval harness, a memory subsystem, and a UI the end user drives. The whole thing is a software product; the underlying agent loop is one architectural component of it.

The deliverable is an application: a repository with service definitions, deployment manifests, an eval harness that runs on CI, a monitoring surface, and an on-call rotation. The owner is `agentic-ai-engineer` (level 30, AI Engineering family). Framework choice is driven by engineering constraints — state model, concurrency, custom tool contract, in-house eval — not by the stock options a specialist would reach for.

The specialist's relationship to this altitude is explicit: hand it off when the request asks for an application, and consume the application's tools (via MCP, chapter 05, or via its public interface) when the workflow needs to call it. Do not build it in-flight on top of a workflow platform.

### Agent-as-platform — `agent-platform-engineer`, higher at level 40

The organisation's shared agent-serving plane. A hosted runtime that runs agent workloads from many workflows and many applications with shared quota, shared observability, shared security context, shared tool catalogues, and shared governance. The surface that makes it possible to answer "what can agent X do?" across the whole organisation without reading six workflow exports. The MCP server fleet is a sub-surface of this. The guardrail plane from [`mod-109`](../mod-109-workflow-guardrails-and-data-governance) consumes this surface.

The deliverable is infrastructure — a runtime service, a catalogue, policies, audit pipelines, SLOs. The owner is `agent-platform-engineer` (level 40, AI Infrastructure family). Framework choice is driven by platform constraints — multi-tenant isolation, cost allocation, compliance surface — the specialist does not have to defend.

The specialist's relationship is that of a tenant. When the organisation does not yet have this plane, the specialist operates on raw platform capabilities and files the "we need a platform" signal explicitly. Chapter 07 names the surface and the signal.

## What the specialist configures — and what they do not

The six chapters that follow are a catalogue of things the specialist configures on the agent surface at the step altitude. The list is finite, defensible, and easy to over-reach past. Say what is in it and what is out.

- **Tool list.** Which of the already-available tools the agent can call. Not authoring new tools. Not writing async tool wrappers. Not inventing a new tool-use protocol.
- **State shape.** Which fields the agent carries across steps — the inputs the graph starts with, the structured output it ends with. Not designing a custom `StateGraph` with new reducers and sub-graphs.
- **Termination condition.** How the loop stops — a final-answer tool, a step cap, a cost cap, an exit signal. Not inventing new termination semantics.
- **Prompt — including tool-use instructions.** The RTCCF prompt that drives each loop iteration, with the tool list declared in the Format slot and the loop-stop criterion declared in Constraints. The prompt-engineering discipline from `mod-105` applies unchanged.
- **Knowledge sources, connectors, channels (Copilot Studio shape).** Topics and their trigger phrases. Which knowledge source(s) back the agent. Which Power Automate flows the agent can call. Which channel the agent surfaces in.
- **Plan surface (Semantic Kernel shape).** The plugins the plan can draw from; the planner family (function-calling, Handlebars) the specialist selects from the SK roster; the plan artefact itself when it is serialised.
- **Multi-agent process (CrewAI / AutoGen shape).** The agents in the crew, their individual tool lists, the process (sequential or hierarchical on CrewAI; group chat or nested chat on AutoGen), the overall bound. Not inventing new orchestration patterns.
- **MCP client wiring.** Which MCP servers the host connects to, which tools inside each server the agent is permitted to call, the allowlist policy, the transport (stdio or streamable HTTP). Not authoring MCP servers.
- **Agent bounds.** Max steps, max cost, max tool-call depth, timeout, deterministic retry — the five levers chapter 06 names explicitly.

The negatives are as important as the positives. The specialist does NOT author custom tools, does NOT design custom state graphs, does NOT invent orchestration patterns, does NOT write MCP servers, does NOT build agent runtime infrastructure. Chapter 07 is the handoff shape for each of these.

## Chapter preview

The remaining chapters go to depth inside the configuration altitude this chapter framed.

| # | Chapter | Objective covered |
|---|---|---|
| 02 | [LangGraph / LangChain agent configuration](02-langgraph-and-langchain-agent-configuration.md) | Tool list, state, termination, cost cap at configuration depth |
| 03 | [The Microsoft stack — Copilot Studio and Semantic Kernel](03-microsoft-stack-copilot-studio-and-semantic-kernel.md) | Topics, knowledge, plugins, connectors; SK plans |
| 04 | [CrewAI and AutoGen multi-agent steps](04-crewai-and-autogen-multi-agent-steps.md) | When multi-agent earns its cost; when single-agent is the right answer |
| 05 | [MCP (Model Context Protocol) client wiring](05-mcp-client-wiring.md) | Agents reaching tools through a standard protocol at the client-configuration depth |
| 06 | [Bounding the agent in production](06-bounding-the-agent-in-production.md) | Max steps, max cost, max tool-call depth, timeout, deterministic retry |
| 07 | [Lane boundary: `agentic-ai-engineer` and `agent-platform-engineer`](07-lane-boundary-agentic-ai-engineer-and-agent-platform-engineer.md) | Where the specialist stops and the two higher-altitude roles pick up |

Read in order. Chapter 02 is the open-source reference primitive — once the LangGraph configuration surface is concrete, the chapters that follow are exercises in "what does this framework call the same four levers". Chapter 03 is the Microsoft-stack equivalent most enterprises actually ship on. Chapter 04 draws the line across which multi-agent earns its cost. Chapter 05 wires the agent into the growing MCP ecosystem at the client-side depth. Chapter 06 is the production-safety discipline. Chapter 07 is the two handoffs that close the module.

## Lane boundary preview

Two peer / higher roles bound the specialist's lane on the agent surface. Chapter 07 is the deep dive; naming them here so every intermediate chapter can point at the right lane.

- **`agentic-ai-engineer` — peer at level 30, AI Engineering family.** Custom tool authoring, state-graph design, multi-agent orchestration research, MCP server authoring, bespoke agent eval harnesses. The moment the request requires a new tool, a new graph, a new coordination pattern, or a new eval methodology, the work is `agentic-ai-engineer`'s.
- **`agent-platform-engineer` — higher at level 40, AI Infrastructure family.** The shared agent-serving plane, MCP server fleet hosting, cross-workflow observability, governance / audit surface, cost allocation. The moment the request is about "how many agents can we run?", "which agent did what to which tenant?", or "we need to audit agent actions across the org", the work is `agent-platform-engineer`'s.

Keeping the two lane boundaries honest matters because the agent surface is the richest over-reach invitation in the whole track. "Just one custom tool" is how specialists accidentally become part-time agentic-AI engineers. "Just one shared runtime" is how they accidentally become part-time platform engineers. Resist, cite, hand off.

## How this chapter connects

- **Builds on [`mod-105`](../mod-105-workflow-prompt-engineering).** Every agent loop iteration runs an RTCCF prompt with a tool list in the Format slot. The prompt-engineering discipline is the primitive this module reuses on each iteration.
- **Builds on [`mod-106`](../mod-106-rag-as-a-workflow-step).** The retrieve stage from `mod-106` becomes a `search_knowledge_base` tool in the agent's tool list. The retrieval configuration survives unchanged; the surface the agent sees is a tool, not a pipeline.
- **Builds on [`mod-104`](../mod-104-llm-provider-apis-in-workflows).** Tool-use / function-calling is a provider API primitive. The structured-output and tool-use shapes from `mod-104` are what every framework in this module wraps.
- **Builds on [`mod-103`](../mod-103-low-code-ai-orchestration-platforms).** The agent node sits inside a graph the orchestration platform hosts. Every chapter that follows assumes the specialist has a platform surface to ship into.
- **Feeds [`mod-108`](../mod-108-workflow-observability-and-evaluation).** Each agent step is a trace node observability picks up. Loop length, tool-call distribution, cost per invocation, success rate — the metrics that [`mod-108`](../mod-108-workflow-observability-and-evaluation) traces are set up in chapter 06.
- **Feeds [`mod-109`](../mod-109-workflow-guardrails-and-data-governance).** Every tool the agent can call is a governance surface. The tool-list hygiene and allowlist discipline this module installs are what the semantic guardrails in `mod-109` layer on top of.
- **Feeds [`mod-110`](../mod-110-workflow-deployment-and-lifecycle).** The agent configuration (tool list, bounds, prompt) is a versioned artefact. Shipping the agent is shipping the whole bundle.

## Chapter summary

- The word "agent" covers three altitudes. Agent-as-step is this role at configuration depth. Agent-as-application is `agentic-ai-engineer` (level 30) at engineering depth. Agent-as-platform is `agent-platform-engineer` (level 40) at infrastructure depth.
- Four dominant failure modes at this level: buying "agent" marketing without naming the altitude, over-promising autonomous behaviour with no bound, climbing into agent-engineering research, and ignoring the platform plane entirely.
- The specialist's configuration surface is finite: tool list, state shape, termination condition, prompt (including tool-use instructions), knowledge / connectors / channels on Copilot Studio, plan surface on Semantic Kernel, multi-agent process on CrewAI / AutoGen, MCP client wiring, and the five production bounds (max steps, max cost, max tool-call depth, timeout, deterministic retry).
- The specialist does NOT author tools, design state graphs, invent orchestration patterns, write MCP servers, or build agent runtime infrastructure. Those belong to `agentic-ai-engineer` or `agent-platform-engineer`.
- The remaining six chapters go to depth inside the configuration altitude: LangGraph / LangChain (chapter 02), Copilot Studio and Semantic Kernel (chapter 03), CrewAI and AutoGen (chapter 04), MCP client wiring (chapter 05), production bounds (chapter 06), and the two lane boundaries (chapter 07).
