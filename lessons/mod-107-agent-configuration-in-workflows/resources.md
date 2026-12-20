# Resources for mod-107-agent-configuration-in-workflows

Primary references for each chapter. Links point to official vendor documentation, standards bodies, or primary research repositories. Secondary writing (marketing landing pages, blogs, aggregators) is omitted.

Because this module covers managed agent surfaces, agent SDKs, multi-agent frameworks, and a protocol (MCP) that vendors ship, revise, and reorganise on a near-monthly cadence — product pages are renamed, feature flags move between preview and GA, pricing shifts, SDK APIs move between 0.x and 1.x — every URL cited here should be re-verified against the live documentation before being quoted in a hand-off memo, review comment, or externally visible artefact. Any claim in the chapters that reads as time-sensitive carries a `needs-research` marker. Treat the marker as a required pre-flight check, not an optional one, for anything that will leave the specialist's own workspace.

## Chapter 01 — Landscape and the three altitudes

The three-altitude framing (agent-as-step / agent-as-application / agent-as-platform) and the lane boundary to `agentic-ai-engineer` and `agent-platform-engineer` are curriculum-authored for this role. Supporting references:

- Internal `mod-101` — the role-scope and lane-boundary framing used across the track.
- Internal `mod-103` — the platform taxonomy whose agent nodes this module configures.
- Internal `mod-104` — the LLM provider tool-use / function-calling primitives every framework in this module wraps.
- Internal `mod-105` — the RTCCF prompt skeleton each agent loop iteration runs.
- Internal `mod-106` — the retrieve stage that becomes a `search_knowledge_base` tool for agents in this module.
- Yao et al. 2022, [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629) — the research anchor for the tool-use loop every prebuilt agent in this module implements.
- Schick et al. 2023, [Toolformer: Language Models Can Teach Themselves to Use Tools](https://arxiv.org/abs/2302.04761) — companion anchor for tool-use motivation.
- Shinn et al. 2023, [Reflexion: Language Agents with Verbal Reinforcement Learning](https://arxiv.org/abs/2303.11366) — one of the reflexion / critic-loop research anchors chapter 04's drafter-plus-critic pattern descends from; cited as `agentic-ai-engineer` scope.

## Chapter 02 — LangGraph / LangChain agent configuration

- [LangGraph documentation — prebuilt `create_react_agent`](https://reference.langchain.com/python/langgraph.prebuilt/chat_agent_executor/create_react_agent) — `create_react_agent` reference, tool-use loop, structured output. The `state_modifier` parameter is superseded by `prompt`; `response_format` is the current structured-output surface. Note that `create_react_agent` is being superseded by `langchain.agents.create_agent` in LangGraph v1.
- [LangGraph documentation — `GraphRecursionError`](https://docs.langchain.com/oss/python/langgraph/errors/GRAPH_RECURSION_LIMIT) — the step-cap surface the specialist configures on every invocation; `langgraph.errors.GraphRecursionError` is the exception class raised when the cap trips.
- [LangChain tools documentation](https://python.langchain.com/docs/concepts/tools/) — the `@tool` decorator, `StructuredTool`, `args_schema` surface.
- [LangChain `BaseCallbackHandler` reference](https://reference.langchain.com/python/langchain-core/callbacks/base/BaseCallbackHandler) — the callback-handler surface the cost-cap callback uses; `on_llm_end` remains the `LLMResult` hook the cost-cap callback inherits.
- LangGraph streaming documentation (see the current LangChain/LangGraph documentation hub at <https://docs.langchain.com/>) — the shape the chapter deliberately defers to `agentic-ai-engineer`.
- [LangSmith documentation](https://docs.smith.langchain.com/) — the observability surface LangChain / LangGraph integrate with by default, the shape `mod-108` will build on.

## Chapter 03 — The Microsoft stack: Copilot Studio and Semantic Kernel

- [Microsoft Copilot Studio documentation — overview](https://learn.microsoft.com/en-us/microsoft-copilot-studio/fundamentals-what-is-copilot-studio) — the top-level Copilot Studio product documentation; current licensing surface is covered in the linked billing / licensing pages, and product boundaries are now framed across agents, workflows, and agent flows running on multiple harnesses.
- [Copilot Studio topics documentation](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-create-edit-topics) — the topic authoring surface (standard harness).
- [Copilot Studio knowledge sources documentation](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/knowledge-sources-overview) — the Copilot Studio-shaped RAG surface; supported source types span SharePoint, OneDrive, public and enterprise websites, Dataverse, Azure AI Search, and a growing set of SaaS connectors.
- [Copilot Studio actions / plugins documentation](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-use-skills) — the Azure Bot Service skills entry point for the standard harness; separate agent-skill and plugin-skill surfaces exist for the other Copilot Studio harnesses.
- [Copilot Studio channels — Teams publication](https://learn.microsoft.com/en-us/microsoft-copilot-studio/publication-add-bot-to-microsoft-teams) — publishing to Teams; the broader channel roster covers Microsoft 365 Copilot, messaging platforms, websites and apps, contact centre platforms, and voice / telephony.
- [Copilot Studio Monitor (analytics) documentation](https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-overview) — the Power Platform admin-centre surface for Messages consumption, usage, and DLP; the feature is labelled "Monitor" in the current product surface.
- [Semantic Kernel documentation — overview](https://learn.microsoft.com/en-us/semantic-kernel/overview/) — the SK top-level documentation. SK continues to ship for C#, Python, and Java; the [Microsoft Agent Framework documentation](https://learn.microsoft.com/en-us/agent-framework/) referenced below is the unified-successor direction, so verify which of the two paths the organisation is on before committing to a build.
- [Semantic Kernel plugins documentation](https://learn.microsoft.com/en-us/semantic-kernel/concepts/plugins/) — the plugin / function surface (native-code, OpenAPI, and MCP server plugin imports).
- [Semantic Kernel function-choice behaviour documentation](https://learn.microsoft.com/en-us/semantic-kernel/concepts/ai-services/chat-completion/function-calling/) — the current planner / function-calling surface (replaces the earlier Sequential / Stepwise / Handlebars planners for the agent-as-step default). <!-- needs-research: confirm current documentation path at date of use. -->
- [Semantic Kernel filters documentation](https://learn.microsoft.com/en-us/semantic-kernel/concepts/enterprise-readiness/filters) — the middleware surface the cost-cap and audit filters install into. <!-- needs-research: confirm current documentation path and current filter API at date of use. -->
- [Microsoft Agent Framework documentation](https://learn.microsoft.com/en-us/agent-framework/) — the broader Microsoft agent SDK direction SK is being positioned alongside. <!-- needs-research: confirm current scope, GA status, and relationship to Semantic Kernel at date of use. -->
- [Microsoft Entra ID documentation](https://learn.microsoft.com/en-us/entra/identity/) — the identity surface Copilot Studio's security trimming rides on.

## Chapter 04 — CrewAI and AutoGen multi-agent steps

- [CrewAI documentation](https://docs.crewai.com/) — the top-level CrewAI documentation. <!-- needs-research: confirm current documentation path, API shape, and recommended process modes at date of use. -->
- [CrewAI agents documentation](https://docs.crewai.com/concepts/agents) — `Agent` parameters (`role`, `goal`, `backstory`, `tools`, `max_iter`, `allow_delegation`). <!-- needs-research: confirm current parameter names at date of use. -->
- [CrewAI tasks documentation](https://docs.crewai.com/concepts/tasks) — `Task` parameters (`description`, `expected_output`, `agent`, `context`). <!-- needs-research: confirm current parameter names at date of use. -->
- [CrewAI processes documentation](https://docs.crewai.com/concepts/processes) — sequential vs hierarchical process semantics. <!-- needs-research: confirm current documentation path at date of use. -->
- [AutoGen documentation](https://microsoft.github.io/autogen/) — the top-level AutoGen documentation. <!-- needs-research: AutoGen underwent a major re-architecture (0.2 → 0.4+); confirm which release line the organisation is on at date of use. The `autogen_agentchat` / `autogen_core` split supersedes the earlier monolithic `autogen` package. -->
- [AutoGen conversable agents documentation](https://microsoft.github.io/autogen/docs/reference/agentchat/conversable_agent) — `ConversableAgent`, `AssistantAgent`, `UserProxyAgent`, `human_input_mode`, `max_consecutive_auto_reply`. <!-- needs-research: confirm current documentation path at date of use. -->
- [AutoGen group chat documentation](https://microsoft.github.io/autogen/docs/reference/agentchat/groupchat) — `GroupChat`, `GroupChatManager`, speaker-selection methods, `max_round`. <!-- needs-research: confirm current documentation path at date of use. -->
- Wu et al. 2023, [AutoGen: Enabling Next-Gen LLM Applications via Multi-Agent Conversation](https://arxiv.org/abs/2308.08155) — the research anchor for the AutoGen framework.
- Du et al. 2023, [Improving Factuality and Reasoning in Language Models through Multiagent Debate](https://arxiv.org/abs/2305.14325) — the research anchor for the multi-agent debate pattern chapter 04 cites as `agentic-ai-engineer` scope.
- Chan et al. 2023, [ChatEval: Towards Better LLM-based Evaluators through Multi-Agent Debate](https://arxiv.org/abs/2308.07201) — companion anchor.

## Chapter 05 — MCP (Model Context Protocol) client wiring

- [Model Context Protocol specification](https://modelcontextprotocol.io/specification/) — the canonical spec. <!-- needs-research: the spec versions quickly; confirm the current revision, transport roster (stdio, streamable HTTP, SSE), and capability surface (tools, resources, prompts, sampling, roots) at date of use. -->
- [Model Context Protocol — introduction](https://modelcontextprotocol.io/introduction) — the explanatory surface covering host / client / server vocabulary. <!-- needs-research: confirm current documentation path at date of use. -->
- Anthropic 2024, [Introducing the Model Context Protocol](https://www.anthropic.com/news/model-context-protocol) — the original announcement that frames the protocol's purpose; dated 25 November 2024.
- [Official MCP servers catalogue](https://github.com/modelcontextprotocol/servers) — the reference server implementations (filesystem, Git, GitHub, Google Drive, Slack, etc.) the chapter's examples draw from. <!-- needs-research: confirm current server roster at date of use; the catalogue has grown quickly. -->
- [MCP TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk) — the canonical TS implementation of client and server surfaces.
- [MCP Python SDK](https://github.com/modelcontextprotocol/python-sdk) — the canonical Python implementation.
- [Claude Desktop MCP documentation](https://modelcontextprotocol.io/quickstart/user) — the Claude Desktop host configuration surface (`claude_desktop_config.json`). <!-- needs-research: confirm current documentation path and config schema at date of use. -->
- [LangChain MCP adapters](https://github.com/langchain-ai/langchain-mcp-adapters) — the LangChain / LangGraph MCP client adapter the chapter's example uses. <!-- needs-research: confirm current package name and import path at date of use; multiple MCP adapter libraries have shipped for LangChain. -->
- [Semantic Kernel MCP integration documentation](https://learn.microsoft.com/en-us/semantic-kernel/concepts/plugins/adding-mcp-plugins) — SK's MCP plugin surface. <!-- needs-research: confirm current documentation path and GA status at date of use. -->
- [GitHub MCP server](https://github.com/github/github-mcp-server) — the GitHub-hosted reference server for the GitHub SaaS surface, used in exercise 05.

## Chapter 06 — Bounding the agent in production

- [LangGraph recursion limit documentation](https://langchain-ai.github.io/langgraph/concepts/low_level/#recursion-limit) — the step-cap primitive. <!-- needs-research: confirm current documentation path and `GraphRecursionError` name at date of use. -->
- [LangChain callback handlers reference](https://python.langchain.com/api_reference/core/callbacks/langchain_core.callbacks.base.BaseCallbackHandler.html) — the callback surface the cost-cap callback inherits from. <!-- needs-research: confirm current reference path and hook signatures at date of use. -->
- [Python asyncio.timeout documentation](https://docs.python.org/3/library/asyncio-task.html#asyncio.timeout) — the primitive for the wall-clock timeout on the invocation.
- [httpx Timeout documentation](https://www.python-httpx.org/advanced/timeouts/) — per-call timeout configuration the tool bodies use.
- [tenacity documentation](https://tenacity.readthedocs.io/en/latest/) — the Python retry library with exponential backoff, jitter, and retry policy classification support.
- [Stripe idempotent requests documentation](https://docs.stripe.com/api/idempotent_requests) — a canonical reference for the idempotency-key pattern tools should adopt before retrying side-effecting calls.
- [ServiceNow table API idempotent reference](https://developer.servicenow.com/dev.do#!/reference/api/washingtondc/rest/c_TableAPI) — the enterprise-ticket-system shape most HR triage workflows reach. <!-- needs-research: confirm current idempotent-request documentation path at date of use. -->
- [AWS idempotency guidance](https://docs.aws.amazon.com/AWSEC2/latest/APIReference/Run_Instance_Idempotency.html) — the AWS-style idempotency token pattern referenced across many managed-service tools. <!-- needs-research: confirm current documentation path at date of use. -->
- [OpenAI rate-limits guide](https://platform.openai.com/docs/guides/rate-limits) — the upstream rate-limit shape the retry classification responds to. <!-- needs-research: confirm current documentation path at date of use. -->
- Google SRE Workbook, [Retry Policy](https://sre.google/workbook/retry-policy/) — the canonical write-up on retry classification, backoff, and the "retry amplification" failure mode the chapter's circuit-breaker signal responds to.

## Chapter 07 — Lane boundary

The handoff to `agentic-ai-engineer` and `agent-platform-engineer` is curriculum-authored for this role. Supporting references:

- Internal role definitions — `agentic-ai-engineer` (level 30, AI Engineering family) and `agent-platform-engineer` (level 40, AI Infrastructure family).
- Internal `mod-108-workflow-observability-and-evaluation` — the module the specialist's bounds feed into.
- Internal `mod-109-workflow-guardrails-and-data-governance` — the module the specialist's allowlist and bounds feed into.
- Internal `mod-110-workflow-deployment-and-lifecycle` — where the agent configuration bundle becomes a versioned deployable.
- [OpenTelemetry Generative AI semantic conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/) — the trace-attribute standard the platform's observability plane should speak. <!-- needs-research: the Gen AI semantic conventions are in active standardisation; confirm current version and status at date of use. -->
- [Anthropic multi-agent research system engineering writeup](https://www.anthropic.com/research/multi-agent-research-system) — a worked example of what agent-as-application looks like in production, referenced as `agentic-ai-engineer` scope. <!-- needs-research: confirm current publication path at date of use. -->

## Standards and specifications

Governance and interoperability references reused across the module:

- [NIST AI Risk Management Framework 1.0 (AI 100-1)](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf) — the baseline AI RMF; Govern, Map, Measure, Manage functions.
- [NIST AI RMF Generative AI Profile (AI 600-1)](https://airc.nist.gov/AI_RMF_Knowledge_Base/AI_RMF/Uses/GenAI-Profile) — GenAI-specific profile; the frame used for agent-bound and allowlist controls at this altitude.
- [ISO/IEC 42001:2023 — AI management systems](https://www.iso.org/standard/81230.html) — AIMS standard; the agent-estate catalogue and documentation requirements map to this.
- [Regulation (EU) 2024/1689 (EU AI Act)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) — transparency, documentation, and human-oversight obligations that apply when an agent materially shapes a high-risk system output.
- [OWASP Top 10 for LLMs (2025)](https://genai.owasp.org/llm-top-10/) — authoritative taxonomy; LLM02 "Sensitive Information Disclosure", LLM06 "Excessive Agency", and LLM07 "System Prompt Leakage" are the entries chapter 05 and chapter 06 anchor to.
- [OWASP Agentic AI security initiative](https://genai.owasp.org/initiatives/agentic-ai/) — the agent-specific security surface OWASP has been building out. <!-- needs-research: confirm current publication status and documentation path at date of use. -->
- [JSON-RPC 2.0 specification](https://www.jsonrpc.org/specification) — the wire protocol MCP speaks.
- [JSON Schema specification](https://json-schema.org/specification.html) — the schema language used across tool arguments, MCP capability declarations, and structured outputs.

## Companion repositories in this curriculum

- [`ai-workflow-specialist-solutions`](https://github.com/ai-workforce-curriculum/ai-workflow-specialist-solutions) — reference solutions for exercises and labs across the track.
- Adjacent modules in this track, in order:
    - [`mod-101-ai-workflow-specialist-position-and-foundations`](../mod-101-ai-workflow-specialist-position-and-foundations)
    - [`mod-102-workflow-design-and-process-discovery`](../mod-102-workflow-design-and-process-discovery)
    - [`mod-103-low-code-ai-orchestration-platforms`](../mod-103-low-code-ai-orchestration-platforms)
    - [`mod-104-llm-provider-apis-in-workflows`](../mod-104-llm-provider-apis-in-workflows)
    - [`mod-105-workflow-prompt-engineering`](../mod-105-workflow-prompt-engineering)
    - [`mod-106-rag-as-a-workflow-step`](../mod-106-rag-as-a-workflow-step)
    - [`mod-107-agent-configuration-in-workflows`](./README.md)
    - [`mod-108-workflow-observability-and-evaluation`](../mod-108-workflow-observability-and-evaluation)
    - [`mod-109-workflow-guardrails-and-data-governance`](../mod-109-workflow-guardrails-and-data-governance)
    - [`mod-110-workflow-deployment-and-lifecycle`](../mod-110-workflow-deployment-and-lifecycle)
    - [`mod-111-roi-and-productivity-measurement`](../mod-111-roi-and-productivity-measurement)
    - [`mod-112-change-management-and-enablement`](../mod-112-change-management-and-enablement)

## Lane-boundary roles referenced across the module

- `agentic-ai-engineer` (level 30, AI Engineering family) — owns custom tool authoring, state-graph design, multi-agent orchestration research, MCP server authoring, agent evaluation harnesses, custom planners, streaming internal state, and context-engineering integration at the agent layer. The specialist hands off with named artefacts; chapter 07 is the handoff shape.
- `agent-platform-engineer` (level 40, AI Infrastructure family) — owns the shared agent runtime, the MCP server fleet, cross-workflow observability, the governance plane, cost attribution, adaptive retry / circuit-breaker fabric, secret and identity federation, model routing, and the guardrails runtime. The specialist hands off when the problem is organisation-wide rather than workflow-local.
- `llm-application-developer` (level 20, AI Engineering family) — SDK primitives the tool-use / function-calling surface rides on, inherited via `mod-104`.
- `prompt-engineer` (level 30, AI Workforce family) — enterprise prompt library and evaluation framework, inherited via `mod-105`.
- `rag-engineer` (level 30, AI Engineering family) — deep retrieval engineering, inherited via `mod-106`. Where an agent's `search_knowledge_base` tool is underperforming, the handoff is to `rag-engineer`, not `agentic-ai-engineer`.
- `context-engineer` (level 30, AI Engineering family) — context-window strategy and multi-turn memory, inherited via `mod-106`. Where the agent is becoming multi-turn or needs a scratchpad / memory subsystem, `context-engineer` co-owns with `agentic-ai-engineer`.
- `ai-risk-engineer` (level 25, peer) — high-stakes workflow safety review for regulated surfaces; co-owned via `mod-109`.
