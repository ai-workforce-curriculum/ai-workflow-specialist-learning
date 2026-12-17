# Quiz 01 — Agent Configuration Inside Workflows

**Covers:** all seven chapters of `mod-107-agent-configuration-in-workflows`.

**Format:** 12 multiple-choice questions, one correct answer each. Try the whole quiz before reading the answer key at the bottom. Each explanation points back to the chapter it comes from so you can re-read the relevant section when you miss a question.

**How to use this quiz.** Treat a miss as a *reading cue*, not a score. The questions probe understanding of how the seven chapters compose into an agent configuration the specialist can defend — the three altitudes and the four dominant failure modes, the four-lever surface on LangGraph's `create_react_agent`, the Microsoft-stack re-skins on Copilot Studio and Semantic Kernel, the four defensible multi-agent shapes and the default-to-single-agent discipline, the three MCP client artefacts and the stdio-vs-streamable-HTTP split, the five production bounds and which failure mode each one catches, and the handoff signals to `agentic-ai-engineer` (peer, level 30) and `agent-platform-engineer` (higher, level 40).

---

## Question 1 — what altitude an "agent" request actually lives at

Chapter 01 names three altitudes of agent work and is explicit that the industry word "agent" collapses all three. A stakeholder forwards a vendor demo — "it autonomously files the ticket, writes the summary, and emails the customer" — and asks when you can ship something similar. Which description matches the chapter's framing?

- **A.** All three altitudes are the same object in practice; a specialist can pick whichever framework looks nicest and start building. The altitude framing is a design-review nicety, not a routing decision.
- **B.** The request has to be resolved to one of three altitudes before any framework lands. **Agent-as-step** is a bounded loop inside one node of a workflow graph the specialist already owns — tool list, state shape, termination, bounds — and is this role at configuration depth. **Agent-as-application** is a standalone product with a bespoke state graph, custom tools, an eval harness, and a UI — owned by `agentic-ai-engineer` (peer, level 30) at engineering depth. **Agent-as-platform** is the organisation's shared agent-serving plane with multi-tenant isolation, cost allocation, and governance — owned by `agent-platform-engineer` (higher, level 40). Naming the altitude on day one is what prevents the specialist from accepting an application-altitude scope as a workflow-step job.
- **C.** The specialist should always default to the most ambitious altitude the stakeholder sounds excited about, because scoping down after the fact is harder than scoping up.
- **D.** The three altitudes are only distinguishable by headcount — a one-engineer agent is "step", a two-engineer agent is "application", a four-engineer agent is "platform".

## Question 2 — the four failure modes the altitude framing prevents

Chapter 01 names four dominant failure modes a level-25 specialist who skips the altitude framing tends to land in within the first "agent" request they accept. Which description matches?

- **A.** The four failure modes are all variants of "picked the wrong framework" — switch frameworks and the failures evaporate.
- **B.** The four are: (1) **buying the "agent" marketing** without naming the altitude and ending up part-way through an application the specialist cannot own; (2) **over-promising autonomous behaviour with no bound** and watching the agent enter a tool-call loop that burns $400/hour; (3) **climbing into agent-engineering research** (multi-agent debate protocols, new ReAct variants) that belongs to `agentic-ai-engineer`; and (4) **ignoring the platform plane** so six workflows ship six agents with no shared observability, no rate-limiting, no governance. Each has a concrete remedy later in the module; all of the remedies depend on the specialist being able to say *before any framework choice* which altitude the request lives at.
- **C.** The four are scalability, latency, cost, and security — generic software-engineering concerns that would apply to any system.
- **D.** The four failure modes are only relevant for Microsoft-stack shops; open-source stacks do not exhibit them.

## Question 3 — the four levers on LangGraph's `create_react_agent`

Chapter 02 pins the configuration surface at this altitude to four levers on LangGraph's prebuilt entry point. Which description matches?

- **A.** The specialist's job is to design a custom `StateGraph` with bespoke reducers, sub-graphs, and conditional edges — the prebuilt agent is only for toy workloads.
- **B.** The specialist's four levers are **tool list** (which of the already-existing tools the agent can call, 3-5 is the default, 7 is a ceiling), **state shape** (the prebuilt default plus the `response_format` Pydantic model that forms the downstream edge of the workflow node), **termination condition** (the prebuilt "model emits final structured response" condition plus a `recursion_limit` step cap plus an explicit exit tool for unusual stops), and **cost / step cap** (`recursion_limit` plus a `BaseCallbackHandler` that accumulates `token_usage` and raises when the budget is exceeded). All four are parameters on `create_react_agent` or its invocation `config`; "I wrote a custom reducer" is not a defensible paragraph — it is a handoff signal to `agentic-ai-engineer`.
- **C.** The specialist authors every tool body from scratch so the business logic is in the specialist's repo.
- **D.** `recursion_limit` is a cost cap; no separate token-budget callback is needed.

## Question 4 — tool-list hygiene

Chapter 02 names three disciplines for the tool list. Which description matches?

- **A.** Ship as many tools as possible — the model will pick the right one, and more options means more coverage.
- **B.** Each tool on the list is one the agent actually needs: **minimal** (3-5 default, past 7 the model's tool-selection accuracy degrades in a way that shows up as elevated recursion depth and wasted spend), **typed and well-documented** (a Pydantic input schema and a docstring the model reads — "Search the HR knowledge base. Returns the top three chunks with URLs." is usable; "search" is not), and **pre-existing** (the body is either a wrapper over a service the organisation already runs, a managed tool shipped by a vendor, or an MCP server-provided tool). The moment the specialist is writing novel business logic inside a tool body, the work has climbed to the application altitude and `agentic-ai-engineer` owns it.
- **C.** Tool docstrings are for human reviewers only; the model ignores them.
- **D.** Pre-existing tools are a nice-to-have; authoring tool bodies in the workflow repo is the specialist's default.

## Question 5 — the Microsoft stack maps the same four levers

Chapter 03 argues that Copilot Studio and Semantic Kernel re-skin the same four levers under different names. Which description matches?

- **A.** Copilot Studio and Semantic Kernel are entirely different mental models from LangGraph; a specialist has to re-learn the altitude framing per stack.
- **B.** Both Microsoft-stack surfaces map onto chapter 02's four levers. Copilot Studio calls them **topics** (triggers + dialogue — the loop-body analogue plus the termination "redirect to agent" or "end of conversation" node), **knowledge sources** (managed RAG — the chapter from `mod-106` applied), **actions / plugins / connectors** (tools — Power Automate flows, Power Platform connectors, and declarative-agent plugin manifests), and **channels** (the delivery edge — Teams, M365 Copilot, website, voice). Semantic Kernel calls them **plugins** (tool catalogue — including `add_plugin_from_openapi` / `ImportPluginFromOpenApiAsync` for OpenAPI imports), the **function-calling planner** (the stock loop; the Stepwise and Handlebars planners have been deprecated and removed), optional **memory** (usually deferred to an external retrieval service at the step altitude), and bounds via the settings surface (`FunctionChoiceBehavior.maximum_auto_invoke_attempts`, `max_tokens`). Terminology changes; altitudes do not.
- **C.** Copilot Studio is strictly less capable than LangGraph and should never be chosen when an open-source option exists.
- **D.** Semantic Kernel is a reference-manual chapter, not a configuration-surface one; the specialist reads the docs rather than defending levers.

## Question 6 — when multi-agent earns its cost

Chapter 04 is blunt that multi-agent at the step altitude is overused. Which description matches the chapter's four-shape framing?

- **A.** Multi-agent is always a better answer than a single agent because "three experts in a room" produces higher-quality output by construction.
- **B.** Default to a single agent. Multi-agent is defensible only when the task fits one of **four shapes**: (1) **clear role specialisation** the stakeholder can defend (materially different prompts, tool lists, and outputs — not just stylistic prompt variations); (2) **drafter-plus-critic with measurable lift** against a smoke-test set (without the measurement, the pattern is theatre); (3) **parallelisable sub-tasks with a later join** (and a single agent with a parallel-fan-out tool often beats a crew here); (4) **simulation / role-play** where the output is "what would these personas say to each other?". If the request does not fit one of the four and the stakeholder cannot defend WHY the task needs the multiplicity, the right answer is a single agent. Multi-agent adds cost (every additional agent adds ≥1 model call per super-step), latency, and debugging surface — "which agent misrouted?" is a question single-agent workflows never have to ask.
- **C.** Multi-agent earns its cost by headcount — three agents is always better than one because it feels more sophisticated.
- **D.** CrewAI and AutoGen have no overlap; the specialist picks one by framework-feature benchmark, not by task shape or organisational fit.

## Question 7 — CrewAI vs AutoGen as a tiebreaker

Chapter 04 pins the CrewAI vs AutoGen tiebreaker as usually organisational, not technical. A team on a Microsoft-centric stack has asked for a drafter-plus-critic that goes back and forth for a bounded number of rounds. Which description matches?

- **A.** Always pick CrewAI — it has more stars on GitHub than AutoGen, and leaderboard position is the right tiebreaker.
- **B.** Default to CrewAI when the task fits the "roles + tasks + sequential-or-hierarchical process" mold cleanly and the organisation does not have a strong Microsoft-SDK preference. Default to AutoGen when the organisation is Microsoft-centric, when the task really does benefit from conversational back-and-forth over N rounds, or when the team has already standardised on AutoGen. For new greenfield work on the Microsoft stack, Microsoft positions **Microsoft Agent Framework (MAF)** as the explicit successor to both AutoGen and Semantic Kernel; the specialist confirms whether the organisation wants AutoGen 0.4 or MAF at date of use. Default to **neither** — one agent — when the task does not fit the four defensible shapes.
- **C.** AutoGen 0.4 and 0.2 are interchangeable; the import paths and async requirements have not changed.
- **D.** Microsoft Agent Framework is a rename of CrewAI; migration from Semantic Kernel is not relevant.

## Question 8 — the three MCP client artefacts the specialist owns

Chapter 05 commits to a specific MCP configuration surface. Which description matches?

- **A.** MCP is a protocol specialists implement from scratch for each new workflow. Expect to author a JSON-RPC server per agent.
- **B.** MCP wiring lives in three artefacts the specialist owns: (1) **the host's server-connection configuration** (a dictionary mapping each server name to a `command` + `args` for stdio or a `url` + `transport` for streamable HTTP, with secrets reaching the server via env-var substitution — never in-line); (2) **the per-server tool allowlist** (read-only by default; promote write tools explicitly per use case with stakeholder acknowledgement; commit the allowlist file next to the workflow code as a governance artefact the `mod-109` review consumes); (3) **the agent's tool list** (now a union of framework-native tools and MCP imports filtered through the allowlist, keeping the chapter-02 minimal / typed / well-documented hygiene). Authoring servers is `agentic-ai-engineer` work; operating a shared server fleet is `agent-platform-engineer` work.
- **C.** The allowlist is implicit — the agent should get every tool every server exposes, because fewer configuration files is simpler.
- **D.** Secrets belong inline in the host config so other engineers can read them without checking a secret store.

## Question 9 — stdio vs streamable HTTP, local vs shared

Chapter 05 commits to two standard MCP transports and names when to pick each. Which description matches?

- **A.** The current MCP spec defines a dozen transports; the specialist picks whichever the stakeholder prefers by name.
- **B.** The current spec defines two standard bindings — **stdio** (the host spawns the server as a subprocess; communication over stdin / stdout) and **Streamable HTTP** (a long-lived HTTP service; the official spec name since the 2025-03-26 revision superseded the earlier HTTP+SSE transport). Default to **stdio** for developer-local prototyping and servers that need host-local resources (filesystem, a developer database) — it does NOT scale to shared production because the server's lifecycle is tied to the host's. Default to **Streamable HTTP** for anything production: one server instance, many hosts (many agents) connecting to it, gets observability / auth / rate-limiting / governance from standard web infrastructure. Running the streamable-HTTP MCP server fleet (TLS, auth, scaling, observability) is `agent-platform-engineer`'s lane; the specialist consumes, does not host.
- **C.** Stdio is always correct for production because it is simpler.
- **D.** Streamable HTTP has replaced stdio entirely; stdio is no longer in the spec.

## Question 10 — the five production bounds and which failure each catches

Chapter 06 names five production bounds and is explicit that each catches a failure mode the others cannot. Which description matches?

- **A.** All five bounds are the same bound under different names; setting any one of them is sufficient.
- **B.** An agent-as-step without all five bounds explicitly set is not production-ready. The five are: (1) **max steps** — catches the ReAct infinite loop where the model picks a failing tool over and over (LangGraph `recursion_limit`; SK `FunctionChoiceBehavior.maximum_auto_invoke_attempts`; CrewAI `max_iter` and crew iteration; AutoGen `max_round`); (2) **max cost** — catches the cost runaway on long inputs where token usage per super-step grows super-linearly (callback accumulator raising when the per-invocation budget is crossed; the budget is set at 3-5× P99 of observed cost); (3) **max tool-call depth** — catches the fan-out / nested-cascade failure that steps and cost miss (per-super-step tool-call count cap; explicit nested-depth counter when tools invoke other agents or MCP servers that call more servers); (4) **timeout** — catches the hung tool call that satisfies every logical bound (per-tool HTTP timeout, per-agent-invocation wall-clock timeout, group-level timeout for multi-agent, platform workflow timeout as outermost); (5) **deterministic retry with idempotent tool calls** — classify failures (retry transient; do NOT retry structural / validator / policy), retry at the tool-client layer (not the agent layer), carry an idempotency key on side-effecting tools, short-circuit catastrophic failures through a circuit breaker.
- **C.** Retries belong at the agent layer, so the whole loop re-runs on any failure.
- **D.** Max cost is identical to max steps because they share a budget.

## Question 11 — the "when NOT to hand off" discipline

Chapter 07 is explicit that the pull to escalate is often wrong. A stakeholder complains "the agent is hallucinating — we need a smarter tool from `agentic-ai-engineer`". Which description matches?

- **A.** Always escalate — any complaint about quality belongs with `agentic-ai-engineer`.
- **B.** Four cases where the pull to escalate is wrong and the specialist should stay in the lane: (1) **noisy tool list / hallucinations** is usually a tool-list-too-large problem (chapter 02 discipline), a weak-docstring problem (chapter 02), or a prompt-does-not-teach-tool-selection problem (`mod-105`) — a configuration problem the specialist owns, not a new-tool request; (2) **agent is slow** is usually a step-cap or tool-selection problem, or a model-tier problem (`mod-104` chapter 03) — tune the configuration before escalating; (3) **cost is drifting up** is almost always a bounding problem (chapter 06) — check which tools are being called too often, check for redundancy in the tool list, bound tighter; (4) **agent fails on a specific edge case** — add the case to the smoke-test set, adjust the prompt or tool list, re-ship. Before opening a handoff, run the chapter 02-06 diagnostic: which lever is failing, and is the failure inside the specialist's configuration-depth range or past it? The handoff is for the past-it case.
- **C.** Hallucinations are always `rag-engineer`'s problem; the specialist should re-open the `mod-106` retrieve stage rather than touch anything in `mod-107`.
- **D.** Edge-case failures always require a new eval harness; smoke-testing is below the specialist's depth.

## Question 12 — the two lane boundaries this module closes

Chapter 07 names the two peer / higher roles that bound the specialist's lane on the agent surface. Which description matches?

- **A.** The specialist handles the entire agent surface end-to-end — there are no handoffs.
- **B.** The specialist's lane stops at agent-as-step configuration (chapters 02-06). Deeper work belongs with two roles. **`agentic-ai-engineer`** (peer at level 30, AI Engineering family) owns custom tool authoring, state-graph design, multi-agent orchestration research, MCP server authoring, agent evaluation harnesses (labelled sets, metrics, CI regression), custom planners / coordination logic, streaming internal state to a UI, and context-engineering integration at the agent layer. Signals: a tool with real business logic, prebuilt agent loop not fitting, a statistically-significant quality-number audit request, multi-agent coordination the stock patterns do not support, a new MCP server need, scale-shift from pilot to enterprise (100/day → 100k/day). **`agent-platform-engineer`** (higher at level 40, AI Infrastructure family) owns the shared agent runtime, the MCP server fleet, cross-workflow observability, the governance plane, cost attribution, the adaptive retry and circuit-breaker fabric, secret and identity federation, model routing, and the guardrails runtime. Signals: "how much are we spending on agents?" has no one answer, "what can agents do to our tenant?" has no one answer, three workflows running the same server on three laptops, a retry-storm outage, model-policy standardisation across workflows, cross-trust-zone agent communication. The specialist delivers the handoff artefacts (altitude memo, configuration bundle, trace samples, specific failure, acceptable-ceiling budget) and stays close to re-consume the output back into the workflow.
- **C.** `agent-platform-engineer` is a subordinate role the specialist directs; the specialist owns the governance plane.
- **D.** The handoff is a wall-throw — once the specialist cites the role, the workflow is no longer their concern.

---

## Answer key

1. **B.** Chapter 01's "three altitudes" section is explicit that agent-as-step (configuration depth, this role), agent-as-application (`agentic-ai-engineer`, level 30, engineering depth), and agent-as-platform (`agent-platform-engineer`, level 40, infrastructure depth) have distinct deliverables, owners, framework-choice drivers, and handoffs. A collapses the distinction; C over-reaches; D invents a headcount proxy the chapter does not endorse.
2. **B.** Chapter 01's "Motivation: failure modes this framing prevents" section names all four verbatim — buying "agent" marketing without naming the altitude, over-promising autonomous behaviour with no bound, climbing into agent-engineering research, and ignoring the platform plane. Each has a concrete remedy later in the module. A, C, and D either collapse the four, rename them into generic engineering concerns, or restrict them to one stack.
3. **B.** Chapter 02's "configuration surface at this altitude" section pins the four levers (tool list, state shape, termination condition, cost / step cap) and the "minimal, shipping-shape configuration" walkthrough shows all four as named parameters on `create_react_agent` or its invocation `config`. The chapter explicitly says "I wrote a custom reducer because I needed a merge semantic the framework did not support" is a handoff signal. A inverts the altitude direction; C breaks the pre-existing-tools rule; D collapses two distinct bounds.
4. **B.** Chapter 02's "Lever 1 — the tool list" section names all three disciplines verbatim (minimal, typed and named, pre-existing), the 3-5 default / 7 ceiling, and is explicit that the moment the specialist is writing novel business logic inside a tool body, the work has climbed to the application altitude. A, C, and D each invert one of the chapter's named disciplines.
5. **B.** Chapter 03's "Copilot Studio — the surface the specialist configures" and "Semantic Kernel — the code-first surface" sections map both products onto the four levers from chapter 02 under their respective terminology (topics / knowledge / actions / channels on Copilot Studio; plugins / function-calling planner / memory / settings bounds on Semantic Kernel). The chapter is explicit that the Stepwise and Handlebars planners have been deprecated and removed. A and D deny the mapping; C imposes a framework ranking the chapter does not endorse.
6. **B.** Chapter 04's "When multi-agent earns its cost — and when it does not" section names the four defensible shapes (role specialisation, drafter-plus-critic with measurable lift, parallelisable sub-tasks, simulation / role-play) and is blunt that the right answer is almost always a single agent. The debugging surface is named explicitly ("which agent misrouted?"). A, C, and D each collapse the discipline the chapter installs.
7. **B.** Chapter 04's "CrewAI vs AutoGen — the specialist's tiebreaker" section names all three defaults (CrewAI for roles + tasks + process, AutoGen for Microsoft-centric / conversational / standardised teams, neither for tasks that fit a single agent) and the Microsoft Agent Framework successor direction. A invents a leaderboard tiebreaker; C denies the 0.4 breaking changes the chapter notes; D confuses products.
8. **B.** Chapter 05's "The specialist's configuration surface" section names all three artefacts explicitly (server-connection config, per-server allowlist, agent's tool list sourced from MCP + framework-native). The chapter also pins "read-only by default" as the allowlist discipline and "never in-line" as the secrets discipline. A inverts the altitude; C and D break the two named disciplines.
9. **B.** Chapter 05's "Deployment surface — stdio vs. streamable HTTP, local vs. shared" section commits to exactly two standard transports, notes the 2025-03-26 Streamable HTTP revision superseded the earlier HTTP+SSE transport, and pins the stdio-for-local / streamable-HTTP-for-production default plus the `agent-platform-engineer` ownership of the fleet. A inflates the transport count; C over-defaults; D denies the spec.
10. **B.** Chapter 06's "The five production levers" and per-lever sections name all five bounds, the specific failure mode each catches, and the per-framework hooks (LangGraph `recursion_limit`, SK `FunctionChoiceBehavior`, CrewAI / AutoGen caps, callback accumulators, `asyncio.timeout`, idempotency keys, tool-client retry middleware, circuit breakers). The chapter is explicit that step count, cost, depth, and timeout are logical bounds that each catch different runaway modes, and that retry belongs at the tool-client layer, not the agent layer. A, C, and D each invert one of the chapter's named disciplines.
11. **B.** Chapter 07's "When to NOT hand off" section names all four cases verbatim (noisy tool list → configuration; slow agent → step / model tier; drifting cost → bounding; edge case → smoke test iteration) and pins the discipline: run the chapter 02-06 diagnostic before opening a handoff. A inverts the chapter's thesis; C re-routes to the wrong lane boundary (`rag-engineer` from `mod-106`); D over-reacts to a tunable problem.
12. **B.** Chapter 07's "`agentic-ai-engineer`" and "`agent-platform-engineer`" sections name every item on both ownership lists and the concrete signals for each handoff. The chapter is explicit that the handoff is a conversation (not a wall-throw) and that the specialist stays close to re-consume the engineered capability back into the workflow. A denies both handoffs; C inverts the authority relationship; D ignores the chapter's "stay close" discipline.
