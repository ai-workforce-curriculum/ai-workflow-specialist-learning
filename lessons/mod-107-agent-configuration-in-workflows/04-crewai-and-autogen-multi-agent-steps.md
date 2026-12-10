# CrewAI and AutoGen — multi-agent groups for bounded workflow steps

Chapters 02 and 03 configured a *single* agent inside a workflow step. This chapter answers the question every specialist who has shipped a single-agent step eventually gets asked: "could we do this with multiple agents working together?" The two open-source frameworks that most directly expose a multi-agent configuration surface at this altitude are CrewAI (agents + tasks + a crew) and Microsoft's AutoGen (conversable agents + group chat + managers). Both ship pre-built patterns the specialist composes; both reward the specialist who knows when NOT to reach for them.

The honest framing is that multi-agent at the step altitude is overused. The stakeholder's mental model — "three experts in a room debating" — rarely survives the cost profile and the debugging surface. The chapter teaches the two frameworks at a shallow depth, spends the middle on the decision criterion, and names the handoff for anything deeper than a bounded, stock pattern.

## When multi-agent earns its cost — and when it does not

Before any framework lands: a specialist who cannot articulate the decision in one paragraph should not be shipping multi-agent. The decision is almost always "no" on first look.

### When a single agent is the right answer

Default to a single agent in every one of these cases. They cover the great majority of agent-as-step requests.

- **The task is one coherent decision or one coherent generation.** Classify a ticket, draft a reply, summarise a meeting, extract fields from a document. One agent with the right tool list in a bounded loop is the right shape. Multi-agent adds latency and cost without adding capability.
- **The cost per invocation is a budget line.** Every additional agent in the group typically adds at least one model call per super-step, often several. For a workflow that runs 10,000 times a day, the delta compounds. The stakeholder who approved the single-agent cost did not approve 3-5× of it.
- **The debugging surface matters.** A single agent emits a readable trace: N model calls, M tool calls, one structured output. A multi-agent group emits an interleaved transcript across agents whose authority over the next turn is not always obvious from the trace. When [`mod-108`](../mod-108-workflow-observability-and-evaluation) traces fail, "which agent misrouted?" is a question single-agent workflows never have to ask.
- **The organisation has not yet shipped a single agent.** Multi-agent on top of a specialist's first agent is a leap. The single-agent discipline — tool list hygiene, state shape, termination, bounds — has to be internalised first. Multi-agent inherits every single-agent failure mode and adds group-dynamics failure modes on top.

### When multi-agent is defensible

Four shapes where multi-agent *does* earn the cost at the step altitude. The specialist is honest about which of the four applies and names it in the design memo.

- **Clear role specialisation the stakeholder can defend.** The task genuinely decomposes into roles that have different system prompts, different tool lists, and different outputs that are then recombined. "A researcher agent retrieves the relevant documents, a drafter agent writes the proposal, a reviewer agent checks the draft against the retrieved documents" is a defensible shape when each role has a materially different prompt and tool list. Beware the version of this where the roles only differ in system-prompt wording; that is a stylistic choice a single agent can hold.
- **Review / critique loop with measurable quality lift.** A drafter-plus-critic pattern can lift output quality on long-form generation tasks where a single-pass prompt plateaus. The pattern earns its cost when the specialist can measure the lift against a smoke-test set and show the cost delta is justified. Without the measurement, this shape is theatre.
- **Parallelisable sub-tasks with a later join.** The task decomposes into N independent sub-queries that can run in parallel and merge at the end. "Research each of the five target industries in parallel, then synthesise one comparison brief". Multi-agent here is a parallel-execution pattern more than a coordination pattern; a single agent with a `run_in_parallel(subtasks)` tool often beats it.
- **Simulation / role-play surface the task explicitly needs.** A training or scenario-exploration tool where the output is "what would these personas say to each other?" is a multi-agent surface by definition. This is a smaller slice of enterprise workflows than it sounds.

If the request does not fit one of these four and the stakeholder cannot defend WHY the task needs the multiplicity, the right answer is a single agent. Ship it; revisit later with data.

## CrewAI — agents, tasks, a crew, a process

CrewAI's abstractions map directly onto the role-specialisation shape and the parallelisable-sub-tasks shape. The specialist configures four things.

- **Agents.** Named roles with a `role`, a `goal`, a `backstory` (the system-prompt shape CrewAI exposes), a `tools` list, and an optional per-agent model. The specialist composes agents from a stock catalogue; each agent is a chapter 02 style single-agent configuration.
- **Tasks.** Units of work with a `description`, an `expected_output`, and an assigned `agent`. Tasks are the specialist's stakeholder-readable decomposition of the job.
- **Crew.** The group that holds the agents, the tasks, and a `process` (`sequential` or `hierarchical`). The crew is the object the workflow node invokes.
- **Process.** `sequential` runs tasks in order, each agent producing the input for the next. `hierarchical` auto-creates (or accepts a user-supplied) manager agent that delegates tasks to the others; CrewAI runs the manager loop internally. The hierarchical process requires either `manager_llm` or `manager_agent` to be set on the `Crew`. ([CrewAI — Processes](https://docs.crewai.com/en/concepts/processes); [Hierarchical Process](https://docs.crewai.com/en/learn/hierarchical-process))

A specialist-shaped example — research-and-draft pattern for a sales outreach brief.

```python
# Illustrative. Re-verify imports, Agent / Task / Crew parameter names, and
# default LLM configuration against the pinned CrewAI version.
from crewai import Agent, Task, Crew, Process

researcher = Agent(
    role="Industry researcher",
    goal="Surface the most recent three case studies for the target industry",
    backstory="You retrieve from the sales enablement knowledge base and cite every source.",
    tools=[search_case_studies],        # pre-existing — wraps mod-106 retrieve
    allow_delegation=False,
    max_iter=4,                          # per-agent step cap
)

drafter = Agent(
    role="Outreach drafter",
    goal="Draft a one-paragraph outreach email tailored to the prospect",
    backstory="You write concise, citation-grounded outreach emails.",
    tools=[],                            # no tools — text only
    allow_delegation=False,
    max_iter=2,
)

research_task = Task(
    description="Find three recent case studies for {industry}. Return titles and URLs.",
    expected_output="A JSON list of three objects with `title`, `url`, and `one_sentence_summary`.",
    agent=researcher,
)

draft_task = Task(
    description="Write the outreach email grounded in the research task's output.",
    expected_output="A single paragraph of 60-120 words, with the three URLs in the body.",
    agent=drafter,
    context=[research_task],             # draft_task consumes research_task's output
)

crew = Crew(
    agents=[researcher, drafter],
    tasks=[research_task, drafter],
    process=Process.sequential,
    max_rpm=20,                          # rate limit on model calls
    verbose=False,
)

result = crew.kickoff(inputs={"industry": prospect.industry})
```

The `Agent` parameters (`role`, `goal`, `backstory`, `tools`, `allow_delegation`, `max_iter`), the `Task` parameter `context=[other_task]`, the `Crew` parameters (`agents`, `tasks`, `process`, `max_rpm`, `verbose`), and `crew.kickoff(inputs=...)` all appear in the current CrewAI concept docs ([Agents](https://docs.crewai.com/concepts/agents), [Tasks](https://docs.crewai.com/en/concepts/tasks), [Crews](https://docs.crewai.com/concepts/crews)). Note that the per-agent model parameter is named `llm`, not `model`.

Everything the specialist defends is a parameter: agents (two, both wrapping pre-existing tools), tasks (two, one with a clear structured expected output), process (sequential — the specialist does not need the hierarchical manager loop here), bounds (`max_iter` per agent, `max_rpm` on the crew). The specialist does NOT author a custom process class. If the task genuinely needs hierarchical delegation, `Process.hierarchical` is the stock answer; if the task needs a coordination pattern CrewAI does not ship, that is `agentic-ai-engineer`'s lane.

## AutoGen — conversable agents, group chat, a manager

Microsoft's AutoGen framework exposes the multi-agent surface as a conversation among `ConversableAgent` objects, with a `GroupChat` to pool them and a `GroupChatManager` to pick who speaks next. The surface is lower-level than CrewAI; the specialist has more control and more rope to hang themselves with. AutoGen was re-architected in v0.4 (January 2025) into layered packages `autogen-core`, `autogen-agentchat`, and `autogen-ext`; the 0.2 shape shown here still maps on cleanly ([AutoGen v0.4 announcement](https://www.microsoft.com/en-us/research/blog/autogen-v0-4-reimagining-the-foundation-of-agentic-ai-for-scale-extensibility-and-robustness/); [migration guide](https://microsoft.github.io/autogen/stable//user-guide/agentchat-user-guide/migration-guide.html)). AutoGen itself entered maintenance mode on 2025-10-02 with its direction folded into Microsoft Agent Framework ([announcement](https://github.com/microsoft/autogen/discussions/7066)); for new work on the Microsoft stack, confirm whether the organisation wants AutoGen 0.4 or Microsoft Agent Framework before committing.

Key abstractions:

- **`ConversableAgent`.** A single agent with a system message, an LLM config, an optional human input mode (`NEVER` / `TERMINATE` / `ALWAYS`), and a set of registered functions (tools). An `AssistantAgent` is the pre-built LLM-driven conversable agent; a `UserProxyAgent` is the pre-built conversable agent that executes functions and/or asks a human.
- **`GroupChat`.** An ordered list of agents, a message history, a max-round cap, and a speaker-selection method (`round_robin`, `random`, `auto`, or a custom function).
- **`GroupChatManager`.** The agent that drives the group chat, picking the next speaker on each turn via the selection method.
- **Nested chat.** A conversation an agent initiates with another conversation; the specialist uses this sparingly.

A specialist-shaped example — the drafter-plus-critic pattern over a bounded number of rounds.

```python
# Illustrative. AutoGen's API surface is version-sensitive; re-verify every
# name, parameter, and import against the pinned release.
from autogen import AssistantAgent, UserProxyAgent, GroupChat, GroupChatManager

llm_config = {"config_list": [{"model": "gpt-4o-mini", "api_key": OPENAI_API_KEY}],
              "temperature": 0, "timeout": 60}

drafter = AssistantAgent(
    name="drafter",
    system_message=open("prompts/drafter_system.md").read(),
    llm_config=llm_config,
)

critic = AssistantAgent(
    name="critic",
    system_message=open("prompts/critic_system.md").read(),
    llm_config=llm_config,
)

user_proxy = UserProxyAgent(
    name="workflow",
    human_input_mode="NEVER",
    max_consecutive_auto_reply=0,
    code_execution_config=False,
    is_termination_msg=lambda m: "FINAL DRAFT:" in m.get("content", ""),
)

group_chat = GroupChat(
    agents=[user_proxy, drafter, critic],
    messages=[],
    max_round=6,                          # hard cap on total turns
    speaker_selection_method="round_robin",
)

manager = GroupChatManager(groupchat=group_chat, llm_config=llm_config)

user_proxy.initiate_chat(manager, message=brief)
final = next(m for m in reversed(group_chat.messages) if "FINAL DRAFT:" in m["content"])
```

On AutoGen 0.4+, these names move under `autogen_agentchat.agents` (`AssistantAgent`, `UserProxyAgent`) and `autogen_agentchat.teams` (`RoundRobinGroupChat`, `SelectorGroupChat`) and are async-only; the top-level `from autogen import ...` shape is 0.2 and does not import on 0.4 ([0.4 migration guide](https://microsoft.github.io/autogen/stable//user-guide/agentchat-user-guide/migration-guide.html)).

Levers the specialist defends: two prompt-driven agents (both with pre-existing system prompts), a user-proxy agent whose only job is to kick off the chat and detect termination, `max_round=6` as the hard step cap, `speaker_selection_method="round_robin"` as the deterministic selection, and the termination predicate that fires when the drafter emits `FINAL DRAFT:`. The specialist does NOT author a custom speaker-selection function unless the task genuinely needs one; the stock three choices cover the specialist's lane.

### CrewAI vs AutoGen — the specialist's tiebreaker

The two frameworks overlap enough that the tiebreaker is usually organisational rather than technical.

- **Default to CrewAI when** the task fits the "roles + tasks + sequential-or-hierarchical process" mold cleanly, the stakeholder reads the design memo and understands "these three agents do these three things in this order", and the organisation does not have a strong Microsoft-SDK preference.
- **Default to AutoGen when** the organisation is Microsoft-centric (AutoGen's lineage is Microsoft Research, and it integrates naturally with the broader Microsoft Agent Framework direction), the task really does benefit from a conversational back-and-forth over N rounds, or the team has already standardised on AutoGen. Note that Microsoft positions [Microsoft Agent Framework](https://learn.microsoft.com/en-us/agent-framework/overview/) (GA April 2026) as the explicit successor to both AutoGen and Semantic Kernel; new greenfield work on the Microsoft stack should prefer it, with the [AutoGen→MAF migration guide](https://learn.microsoft.com/en-us/agent-framework/migration-guide/from-autogen/) as the path for existing AutoGen workflows.
- **Default to neither** when the request fits a single agent. This is the right answer more often than it feels.

## Bounding a multi-agent group

Chapter 06 is the catalogue for bounds. Multi-agent inherits every single-agent bound (per-agent step cap, per-agent cost cap, timeout) and adds a group-level bound.

- **Group-level step cap.** `Crew`'s overall iteration bound and AutoGen's `max_round` on `GroupChat` are the group-level step cap. Set it tighter than you think — four to eight rounds is the common range for stock patterns.
- **Group-level cost cap.** Multi-agent cost is agent-count × per-agent-cost; the specialist wires a shared callback accumulator across all agents in the group (chapter 06 shows the shape). When the accumulator trips, abort the group.
- **Timeout.** Multi-agent groups block on sequential agent turns; a stuck agent (slow tool, model hiccup) stalls the group. A wall-clock timeout on the group kickoff is mandatory, not optional.
- **Deterministic selection by default.** `round_robin` on AutoGen and `sequential` on CrewAI are the predictable shapes. `auto` speaker selection and hierarchical manager loops introduce LLM-driven coordination that the specialist cannot fully bound; reach for them only when the task genuinely requires it.

## Where configuration stops — handoff signals

Signals that the request has climbed past the configuration altitude and needs `agentic-ai-engineer`.

- **A novel coordination pattern.** Debate protocols, reflexion loops, tree-of-thought style search, learned speaker-selection policies — all research surfaces. The specialist composes stock CrewAI / AutoGen; they do not design new coordination algorithms.
- **Eval harness for the multi-agent group.** The specialist smoke-tests on representative inputs. Standing up a labelled evaluation set with group-level metrics (task completion rate, handoff accuracy, cost-per-successful-task) is `agentic-ai-engineer` work.
- **Cross-group memory.** A long-lived shared scratchpad across invocations, a learned coordination state across runs, a persistent "group identity" — all application-altitude surfaces.
- **Agent-to-agent protocols beyond the framework.** If the task needs agents in different processes, different hosts, or different trust zones to talk to each other, the surface becomes a platform concern — `agent-platform-engineer` at level 40.

## How this chapter connects

- **Builds on chapter 02.** Each agent in the crew / group is a chapter 02 single-agent configuration. Multi-agent is composition over chapter 02's primitives.
- **Builds on chapter 03.** Semantic Kernel also ships multi-agent / agent-orchestration surfaces; the Microsoft-stack path to multi-agent often routes through the broader Microsoft Agent Framework rather than through raw AutoGen. MAF ships five stock [workflow orchestrations](https://learn.microsoft.com/en-us/agent-framework/workflows/orchestrations/) — Sequential, Concurrent, Handoff, Group Chat, and Magentic — plus graph-based Workflows, which is the surface the specialist composes on that stack.
- **Feeds chapter 05.** MCP client wiring applies to each agent in the group — each agent has its own tool list, and MCP servers are one of the places that list comes from.
- **Feeds chapter 06.** Group-level bounds extend the per-agent bounds this chapter installs.
- **Feeds chapter 07.** Multi-agent research (novel coordination, eval harness, cross-group memory) is one of the biggest over-reach surfaces; the handoff is explicit.

## Chapter summary

- Multi-agent at the step altitude is overused. Default to a single agent unless the task fits one of four defensible shapes: clear role specialisation, drafter-plus-critic with measurable lift, parallelisable sub-tasks with a later join, or simulation / role-play.
- CrewAI composes agents, tasks, a crew, and a process (`sequential` or `hierarchical`). The specialist configures the four; each agent is a chapter 02 configuration underneath.
- AutoGen composes `ConversableAgent`s inside a `GroupChat` driven by a `GroupChatManager`. The specialist defends the agent list, `max_round`, and a deterministic speaker-selection method.
- Default to CrewAI for "roles + tasks + process" tasks; default to AutoGen for conversational back-and-forth on the Microsoft stack. Default to neither — one agent — when the task does not fit the four defensible shapes.
- Bounding multi-agent: per-agent step and cost caps (chapter 02), plus a group-level step cap (`max_round` / `Crew` iterations), a group-level cost accumulator, a wall-clock timeout, and deterministic speaker selection as the default.
- Handoff signals: novel coordination patterns, a labelled eval harness, cross-group memory, and cross-process / cross-trust-zone agent communication. `agentic-ai-engineer` owns the first three; `agent-platform-engineer` owns the fourth.
