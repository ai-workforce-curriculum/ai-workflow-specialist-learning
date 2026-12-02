# mod-107-agent-configuration-in-workflows: Agent Configuration Inside Workflows

**Estimated effort:** 16 hours

By the end of [mod-106](../mod-106-rag-as-a-workflow-step) you could stand up a five-stage knowledge workflow — Ingest → Chunk → Embed → Retrieve → Answer — whose retrieve stage returned cited chunks for a one-shot RTCCF prompt. The workflow was single-turn, deterministic in shape, and bounded by the Answer stage's structured output. This module teaches the next shape stakeholders will ask for the moment the one-shot workflow lands: an agent-shaped step that picks its own tool from a short list, reads the results, picks again, and stops when the task is done. That shift sounds small and is not. Every "agent" conversation in the industry collapses one of three altitudes — a bounded workflow step, an engineered application, or an organisation-wide platform plane — and routinely assigns the wrong one to the wrong role. This module is the altitude discipline, the configuration surface the specialist owns, and the two handoffs that bound it.

Everything downstream in the track inherits from the primitives this module makes concrete. [mod-108](../mod-108-workflow-observability-and-evaluation) traces each agent step and each tool call as first-class observability metrics; [mod-109](../mod-109-workflow-guardrails-and-data-governance) consumes the tool-list allowlist and the agent bounds as governance artefacts; [mod-110](../mod-110-workflow-deployment-and-lifecycle) versions the agent configuration bundle — prompt, tool list, bounds, MCP wiring — as one deployable unit; [mod-111](../mod-111-roi-and-productivity-measurement) rolls the agent's cost envelope into the workflow-level ROI story.

## Learning objectives

- Distinguish agent-as-workflow-step (configuration depth, this role) from agent-as-application (engineering depth, `agentic-ai-engineer` peer, level 30) and agent-as-platform (platform depth, `agent-platform-engineer` higher, level 40)
- Configure a LangGraph or LangChain agent inside a workflow — tool list, state, termination, cost cap — at configuration depth without authoring custom tools from scratch
- Configure a Copilot Studio agent (topics, knowledge, plugins, connectors) and a Semantic Kernel plan — the Microsoft-stack equivalents
- Configure a CrewAI or AutoGen multi-agent group for a bounded workflow step; know when multi-agent adds value and when a single agent is the right answer
- Wire MCP (Model Context Protocol) servers into an agent workflow at the client-configuration depth; defer MCP server authorship up to `agentic-ai-engineer` (peer, level 30) and `agent-platform-engineer` (level 40)
- Bound an agent — maximum steps, maximum cost, maximum tool-call depth, timeout, deterministic retry — so a workflow agent cannot run away in production
- Cite the boundary to `agentic-ai-engineer` (peer, level 30) for custom-tool authoring, state-graph design, and multi-agent orchestration research

## Lecture chapters

| # | Chapter | Objective covered |
|---|---|---|
| 01 | [Landscape and the three altitudes](01-agent-configuration-landscape-and-three-altitudes.md) | Framing, failure modes, agent-as-step vs app vs platform mental model, chapter + lane-boundary preview. |
| 02 | [LangGraph / LangChain agent configuration](02-langgraph-and-langchain-agent-configuration.md) | The four levers — tool list, state shape, termination, cost cap — on the open-source reference stack. |
| 03 | [Microsoft stack: Copilot Studio and Semantic Kernel](03-microsoft-stack-copilot-studio-and-semantic-kernel.md) | Topics, knowledge, actions / plugins, connectors, channels; SK plugins, planners, bounds. |
| 04 | [CrewAI and AutoGen — multi-agent bounded steps](04-crewai-and-autogen-multi-agent-steps.md) | The four defensible multi-agent shapes; when single-agent is the right answer; bounding a group. |
| 05 | [MCP (Model Context Protocol) client wiring](05-mcp-client-wiring.md) | Agents reaching tools through a standard protocol at client-configuration depth; the allowlist as governance artefact. |
| 06 | [Bounding the agent in production](06-bounding-the-agent-in-production.md) | The five production levers — max steps, max cost, max tool-call depth, timeout, deterministic retry with idempotency. |
| 07 | [Lane boundary: `agentic-ai-engineer` and `agent-platform-engineer`](07-lane-boundary-agentic-ai-engineer-and-agent-platform-engineer.md) | What the specialist does NOT own; signals that trigger a handoff; artefacts to deliver; when NOT to hand off. |

Chapters are designed to be read in order. Chapter 01 frames the three altitudes and sets both lane boundaries; chapter 02 is the open-source reference configuration surface the rest of the module re-skins; chapter 03 maps the same four levers onto the Microsoft stack most enterprises actually ship on; chapter 04 draws the line across which multi-agent earns its cost; chapter 05 wires the agent into the growing MCP ecosystem at the client side; chapter 06 installs the five production bounds that make the agent safe to ship; chapter 07 names the two roles the specialist hands off to when the altitude is wrong and delivers the handoff artefacts.

## Exercises

| # | Exercise | Pairs with chapter |
|---|---|---|
| 01 | [Agent-as-step vs app vs platform — boundary drill](exercises/exercise-01-agent-as-step-vs-app-vs-platform-boundary-drill.md) | 01, 07 |
| 02 | [LangGraph agent configuration in a workflow step](exercises/exercise-02-langgraph-agent-configuration-in-a-workflow-step.md) | 02 |
| 03 | [Copilot Studio and Semantic Kernel — configuration drill](exercises/exercise-03-copilot-studio-and-semantic-kernel-configuration-drill.md) | 03 |
| 04 | [CrewAI or AutoGen — multi-agent bounded step (or a defended NO)](exercises/exercise-04-crewai-or-autogen-multi-agent-bounded-step.md) | 04 |
| 05 | [MCP client wiring into an agent workflow](exercises/exercise-05-mcp-client-wiring-into-an-agent-workflow.md) | 05 |
| 06 | [Agent safety bounding drill](exercises/exercise-06-agent-safety-bounding-drill.md) | 06 |

Exercise 01 is a classification drill whose output is three defensible altitude memos — no code. Exercises 02 through 06 are hands-on builds. Exercise 02 lands a bounded single-agent LangGraph step and a platform integration; exercise 03 rebuilds a similar task on both Microsoft-stack surfaces and defends the per-surface choice; exercise 04 forces an honest measurement of single-agent vs multi-agent on the same task; exercise 05 replaces the exercise-02 tool list with MCP-sourced tools plus an allowlist; exercise 06 installs all five production bounds on an existing agent and proves each one fires under stress. Exercises 02, 05, and 06 chain — the agent in exercise 02 is the one exercise 05 re-wires and exercise 06 bounds — so a specialist who works them in order is left with a single bounded, MCP-wired agent they can show in a design review.

## Structure

- `01-…md` … `07-…md`: lecture chapters.
- `exercises/`: per-exercise prompts. Solutions live in the paired `ai-workflow-specialist-solutions` repository, not here.
- `labs/`: long-form hands-on labs (populated later in the track).
- `quizzes/`: knowledge checks (populated later in the track).
- `resources.md`: primary-source external references cited across the chapters.

## When you have finished

You should be able to:

1. Classify an agent-shaped stakeholder request as agent-as-step, agent-as-application, or agent-as-platform in a design-review memo that names two or three concrete chapter-01 signals for the classification, defend the deliverable the specialist would ship at that altitude, and route the request to `agentic-ai-engineer` or `agent-platform-engineer` with the handoff artefacts when the altitude is not step.
2. Configure a LangGraph `create_react_agent` (or a LangChain agent of equivalent prebuilt shape) with a minimal typed tool list, a structured-output contract, an explicit `recursion_limit`, and a token-budget callback — all four levers of chapter 02's configuration surface defended with a one-sentence paragraph each — and host it from an orchestration platform node.
3. Build the same bounded task on both Copilot Studio (topics, knowledge sources, actions / plugins, channels) and Semantic Kernel (plugins, function-calling planner, bounds) and defend the choice of surface per workflow context with a side-by-side comparison memo.
4. Configure a CrewAI crew or an AutoGen group chat for a task that fits one of the four defensible multi-agent shapes (role specialisation, drafter-plus-critic with measurable lift, parallelisable sub-tasks, simulation / role-play), bound it per-agent and at the group level, and recognise when the honest answer is a single agent instead.
5. Wire two MCP servers into an agent host at the client-configuration depth, author an explicit per-server tool allowlist as a governance artefact, source the agent's tool list from MCP imports filtered through the allowlist, and name the handoff for new-server authoring and shared-fleet hosting.
6. Install all five production bounds — max steps, max cost, max tool-call depth, timeout, deterministic retry with idempotent tool calls — on an agent, prove each bound fires under deliberate stress, and publish a one-page bounds budget a successor on-call engineer can absorb before taking the pager.
7. Name the lane boundary to `agentic-ai-engineer` (custom tool authoring, state-graph design, multi-agent orchestration research, MCP server authoring, agent evaluation harness) and `agent-platform-engineer` (shared runtime, MCP fleet, cross-workflow observability, governance plane, cost attribution, adaptive retry fabric) precisely, recognise the concrete signals that trigger each handoff, and deliver the handoff artefacts (altitude memo, configuration bundle, trace samples, specific failure, acceptable-ceiling budget) that compress the peer or higher role's ramp-up time.

The next module, [mod-108-workflow-observability-and-evaluation](../mod-108-workflow-observability-and-evaluation), picks up the bounded agent this module ships and traces every step, every tool call, every bound trip into a production-safety observability surface.
