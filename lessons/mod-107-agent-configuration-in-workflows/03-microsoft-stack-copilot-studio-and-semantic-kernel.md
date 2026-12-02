# The Microsoft stack — Copilot Studio and Semantic Kernel

Chapter 02 defended the four-lever configuration surface on the open-source reference stack. This chapter maps the same four levers onto the two agent surfaces most enterprises on Microsoft 365 will actually ask the specialist to configure: Microsoft Copilot Studio (a low-code conversational-agent authoring product tightly coupled to Teams, SharePoint, Power Platform, and Dataverse) and Microsoft Semantic Kernel (a code-first SDK for assembling plans over plugins). The two live at adjacent altitudes — Copilot Studio skews toward the no-code / business-author surface, Semantic Kernel skews toward the developer SDK surface — and a specialist working inside a Microsoft-heavy enterprise will configure both inside the lifetime of one workflow program.

The chapter is NOT a reference manual for either product. Both ship surface features — Dataverse integrations, Azure AI Foundry hooks, enterprise voice channels, agent-to-agent delegation — that move between preview and GA on a quarterly cadence. The chapter is about the shape the specialist configures and the lane boundary that stays constant even when the features move. Every surface detail that is time-sensitive is marked `needs-research` so the reader re-verifies against the live documentation before quoting the shape in a hand-off memo.

## Why the Microsoft stack gets a chapter of its own

Three reasons the Microsoft surface earns its own chapter instead of being a bullet on chapter 02.

- **Install base.** A substantial fraction of the organisations that will hire an AI Workflow Specialist already run Microsoft 365, already have SharePoint as their document store, already have Teams as their primary chat channel, and already have Power Automate flows the specialist can reuse as actions. Shipping an agent that does not consume those surfaces is leaving value on the table. <!-- needs-research: cite current Microsoft 365 commercial-seat figures and Copilot Studio adoption numbers at date of use. -->
- **Distribution.** A Copilot Studio agent publishes to Teams, to the Microsoft 365 Copilot chat surface, and to the organisation's SharePoint intranet with a configuration flip. The specialist does not stand up a chat frontend; the frontend is already in the user's hand.
- **Governance alignment.** The Microsoft-stack agent inherits the Entra ID identity of the end user, respects SharePoint / Graph access controls on knowledge sources, and lands in the Power Platform admin centre's governance surface. A level-25 specialist in a regulated enterprise frequently has to defend "the agent cannot see what the user cannot see". The Microsoft surface answers that question structurally. <!-- needs-research: confirm current Entra ID / Graph permission propagation behaviour for Copilot Studio agents at date of use. -->

The proprietary surface still maps to the same four levers. "Topic" is a trigger + prompt skeleton. "Knowledge source" is a RAG configuration. "Action / plugin" is a tool. "Channel" is the delivery edge. Everything else is terminology.

## Copilot Studio — the surface the specialist configures

Copilot Studio is Microsoft's low-code conversational-agent authoring product. It descends from Power Virtual Agents and now integrates with the Microsoft 365 Copilot ecosystem; a Copilot Studio agent can be invoked from inside M365 Copilot, from Teams, from a public website, from a voice channel, and from third-party chat surfaces. The authoring experience is a graphical designer plus a declarative YAML export; the specialist works primarily in the designer and treats the YAML as the versioned artefact. <!-- needs-research: confirm current Copilot Studio product boundaries, licensing tiers, and position in the Microsoft 365 Copilot vs. standalone Copilot Studio split at date of use. -->

The four concepts the specialist configures:

### Topics

A topic is the Copilot Studio shape of "one conversational intent plus the dialogue that handles it". Each topic has trigger phrases (example utterances that should route into the topic) and a graphical dialogue flow (ask a question, call an action, condition on a response, send a reply). The trigger phrases are the dispatcher; the flow is the loop body.

A specialist-shaped topic looks like this.

- **Triggers:** 10-20 example utterances covering the phrasings a real user would use. "I need a day off next Friday", "how do I request PTO?", "can I take vacation on the 15th?" — the specialist writes the utterances; the platform's intent recognition handles the dispatch at run time.
- **Dialogue nodes:** a small number of steps. Ask for missing slots ("which dates?"), call a Power Automate action (lookup remaining PTO balance), call a generative answer node grounded in the HR knowledge source, send the response.
- **Exit conditions:** an explicit "redirect to agent" node when confidence is low, and an "end of conversation" node when the task is done. Both are the Copilot Studio equivalent of chapter 02's termination condition.

Topics are versioned in the solution export. Changes go through the Power Platform solution lifecycle (dev → test → production). <!-- needs-research: confirm current solution / environment / ALM story for Copilot Studio at date of use. -->

### Knowledge sources

Copilot Studio's knowledge surface is the Copilot Studio-shaped RAG. The specialist attaches knowledge sources — SharePoint sites, public websites, uploaded files, Dataverse tables, Azure AI Search indexes, or enterprise content from Microsoft Graph connectors — and the generative-answer node retrieves from them to ground a reply. Everything the specialist defended in [`mod-106`](../mod-106-rag-as-a-workflow-step) applies here; the Ingest, Chunk, and Embed stages are encapsulated by the knowledge-source configuration, and the Retrieve / Answer stages run inside the generative-answer node. <!-- needs-research: confirm current knowledge-source roster, per-source limits (document counts, refresh cadence), and grounding behaviour at date of use. -->

The disciplines from `mod-106` carry over:

- **Permission propagation at ingest.** When the knowledge source is a SharePoint site, Copilot Studio honours the SharePoint ACLs at query time via Entra ID — the end user asking the agent only sees chunks they have permission to see. This is the Microsoft stack's structural answer to the "who can see what" question `mod-106` chapter 04 defended. The specialist's job is to verify the propagation is enabled, not to invent it. <!-- needs-research: confirm security trimming behaviour per knowledge-source type at date of use. -->
- **Citation discipline.** The generative-answer node returns citations by default; the specialist's job is to make them render in the channel. `mod-106` chapter 06 is the discipline.
- **No-answer fallback.** Configure the "no answer found in knowledge" branch to route to an escalation topic or human handoff; do not let the agent fabricate. The specialist's smoke-test includes deliberately out-of-scope questions.

### Actions / plugins / connectors

The Copilot Studio surface for tools. Three overlapping entry points cover the roster:

- **Power Automate flows.** The specialist builds (or reuses) a flow in Power Automate — "create a ticket in ServiceNow", "look up a customer in Dynamics", "post a message to a Teams channel" — and attaches it to the agent as an action. The agent can call the flow in a topic, pass inputs, and consume outputs. This is the most common shape in a Microsoft-heavy enterprise. <!-- needs-research: confirm current Power Automate connector roster relevant to agent workflows at date of use. -->
- **Connectors.** Direct calls into the Power Platform connector catalogue (SQL, Dataverse, SharePoint, Salesforce, ServiceNow, Jira, SAP, custom OpenAPI). The specialist adds a connector action in a topic without a Power Automate flow wrapping it when the call is a simple read or write. <!-- needs-research: confirm current connector action support directly inside topics at date of use. -->
- **Custom plugins.** A plugin authored against the Microsoft 365 agent / plugin manifest (sometimes exposed as "declarative agents" / "actions" in the M365 Copilot surface) that calls a custom API. When the specialist does NOT have a pre-existing flow or connector, authoring a plugin manifest is still a configuration task — it is a YAML / JSON file describing the API, not custom code. <!-- needs-research: confirm current plugin / declarative-agent / custom-GPT-equivalent naming on the M365 Copilot surface at date of use. -->

The tool-list hygiene from chapter 02 carries over. Keep the action list small and well-documented. Each action's description is what the agent's intent recogniser matches on.

### Channels

The delivery edge. One Copilot Studio agent publishes to multiple channels — Microsoft 365 Copilot, Teams, SharePoint, a public website widget, a voice channel, and third-party platforms (Facebook Messenger, Slack via the Microsoft Bot Framework, etc.) — through a configuration flip rather than a code deploy. The specialist's channel choices are governed by [`mod-109`](../mod-109-workflow-guardrails-and-data-governance) (what data each channel is cleared to carry) and by the stakeholder's audience. <!-- needs-research: confirm current channel roster and governance tier per channel at date of use. -->

### A specialist-shaped example — the HR triage agent

A concrete shape. The specialist is asked to ship an agent that answers employee HR questions in Teams, grounding against the HR SharePoint, with a hand-off to a ticket when the question is out of scope.

- **Topics:** "PTO question", "benefits question", "expense question", one for each major intent, plus a system "fallback" topic for anything unrecognised.
- **Knowledge sources:** the HR SharePoint site, security-trimmed via Entra ID.
- **Actions:** one Power Automate flow — "open a ticket in ServiceNow for HR review" — invoked when the generative-answer node's confidence is below the threshold or the user confirms they still need help.
- **Channel:** Microsoft Teams, published to the HR distribution group.
- **Bounds:** session timeout (chapter 06), max turns per topic, escalation after the second failed resolution.
- **Governance:** DLP policies on the Power Automate flow (chapter 109 is the discipline), Copilot Studio analytics dashboard enabled for cost and usage tracking.

Everything on the list is a configuration choice. The specialist does not write code; the specialist does defend a choice per lever.

## Semantic Kernel — the code-first surface

Semantic Kernel is Microsoft's open-source SDK (C#, Python, Java) for composing LLM applications around a plugin model and a planner. Where Copilot Studio is a graphical agent authoring product, Semantic Kernel is a library the specialist calls from inside a workflow node — the Microsoft-stack analogue of the LangGraph / LangChain surface in chapter 02. A specialist on the Microsoft stack uses both: Copilot Studio when the surface is a conversational agent that publishes to M365 channels, Semantic Kernel when the surface is a function-shaped agent step inside a Power Automate / Logic Apps / Azure Functions workflow. <!-- needs-research: confirm Semantic Kernel's current positioning relative to Azure AI Foundry, Microsoft Agent Framework, and the broader Microsoft agent SDK story at date of use. The SK + Microsoft Agent Framework relationship has been repositioned more than once. -->

The four concepts the specialist configures:

### Plugins

A plugin in Semantic Kernel is a collection of functions the LLM can invoke. Functions are either *prompt functions* (a templated prompt the SDK calls the model with) or *native functions* (methods on a .NET / Python class the SDK calls directly). The plugin catalogue ships with common surfaces (Microsoft Graph, time, search, file I/O) and the specialist adds organisation-specific plugins when the upstream team has published them. As with the LangChain tool list, the specialist's job is to compose plugins, not to author native functions from scratch. <!-- needs-research: confirm the current plugin catalogue and OpenAPI import support at date of use. -->

### Planners

The planner is the SK surface that lets the LLM pick a function to call next. The modern SK planner is function-calling — the model picks a function via the provider's tool-use API, SK dispatches, and the loop repeats. Older planners (Sequential, Stepwise, Handlebars) still exist but the function-calling planner is the current default. The specialist picks the planner but does NOT author a new one. <!-- needs-research: confirm the current planner lineup, deprecation status of Sequential / Stepwise / Handlebars, and function-calling-is-default status at date of use. -->

### Memory / context

Semantic Kernel ships memory surfaces (collections, embeddings, text-memory stores) that the specialist can configure to back a retrieval-augmented plan. This is the SK analogue of `mod-106`'s vector-store configuration. For an agent-as-step inside a workflow, the specialist usually does NOT stand up SK memory — they call the retrieval service the organisation already runs as a plugin function. SK memory becomes attractive when the agent is a standalone SK-hosted application, which is the application altitude and chapter 07's handoff. <!-- needs-research: confirm current SK memory / vector-store surface and recommended usage patterns at date of use. -->

### A specialist-shaped example — the SK plan

```python
# Illustrative pseudocode. Exact imports and parameter names change between SK
# releases; re-verify against the live docs before copying.
import semantic_kernel as sk
from semantic_kernel.connectors.ai.open_ai import AzureChatCompletion

kernel = sk.Kernel()
kernel.add_service(AzureChatCompletion(service_id="chat"))

# 1. Plugins — pre-existing. HrPolicyPlugin wraps the mod-106 retrieve service.
#    TicketingPlugin wraps the ServiceNow REST API behind an OpenAPI spec SK
#    imports directly.
kernel.add_plugin(HrPolicyPlugin(), plugin_name="HrPolicy")
kernel.add_plugin(
    kernel.import_plugin_from_openapi("Ticketing", "./openapi/servicenow.yaml"),
)

# 2. Function-calling planner — the default. The model picks which plugin
#    function to call on each step.
settings = sk.PromptExecutionSettings(
    service_id="chat",
    function_choice_behavior=sk.FunctionChoiceBehavior.Auto(),
    max_tokens=2000,
)

# 3. The system prompt — an RTCCF prompt from mod-105 — plus the user turn.
response = await kernel.invoke_prompt(
    prompt=open("prompts/hr_triage.sk.md").read() + "\n\nUser: {{$input}}",
    arguments=sk.KernelArguments(input=incoming_ticket.body, settings=settings),
)
```

<!-- needs-research: confirm `FunctionChoiceBehavior.Auto()`, `PromptExecutionSettings`, `invoke_prompt`, `import_plugin_from_openapi`, and `add_service` on the pinned SK version. API has shifted across 0.x and 1.x. -->

The specialist defends the plugins (two, both pre-existing), the function-choice behaviour (auto — equivalent to LangGraph's prebuilt loop), and the settings (max-tokens as a cheap cost bound). The planner is not a bespoke algorithm; it is a selection from a stock menu.

## Bounds on the Microsoft stack

Chapter 06 is the catalogue. The Microsoft-stack hooks for each bound:

- **Max steps.** Copilot Studio: max turns per topic, plus the topic designer's branching cap. Semantic Kernel: a planner `max_iterations` setting on function-calling behaviour. <!-- needs-research: confirm current parameter names and defaults at date of use. -->
- **Max cost.** Copilot Studio: Messages-consumption model billed per Azure subscription; the specialist monitors consumption in the Power Platform admin centre and sets a Copilot Studio capacity alert. Semantic Kernel: token budget tracked via a callback plus `max_tokens` in settings. <!-- needs-research: confirm current Copilot Studio Messages pricing / capacity surface at date of use. -->
- **Max tool-call depth.** Copilot Studio: implicit — a topic calls an action, and nested calls are explicit new topics. Semantic Kernel: planner `max_auto_invoke_attempts` or equivalent cap on nested function invocation. <!-- needs-research: confirm current parameter name and default at date of use. -->
- **Timeout.** Copilot Studio: session timeouts configured in the agent settings. Semantic Kernel: per-call timeout in the connector configuration; per-plan timeout as an overall `CancellationToken` / `asyncio.timeout`.
- **Deterministic retry.** Both surfaces respect provider retry policy; the specialist configures idempotent tool calls (chapter 06 is explicit) rather than letting the agent reissue duplicate side-effecting actions.

## Where configuration stops on the Microsoft stack

Signals for handoff to `agentic-ai-engineer`:

- **Custom planner.** Writing a new SK planner (new function-selection algorithm, custom plan serialiser, cross-model dispatch). Application altitude.
- **Custom plugin with meaningful business logic.** Authoring a native SK function that itself runs a state machine, calls a chain of services, or implements a non-trivial transformation. The specialist's plugins are wrappers over services someone else owns.
- **Multi-agent delegation inside Copilot Studio.** Copilot Studio ships agent-to-agent handoff / delegation patterns; configuring them is still in-lane. Designing a novel multi-agent coordination strategy across M365 Copilot and declarative agents is `agentic-ai-engineer` research. <!-- needs-research: confirm current Copilot Studio agent-to-agent delegation surface at date of use. -->

Signals for handoff to `agent-platform-engineer`:

- **Governance plane that spans the Copilot Studio estate.** When the organisation needs a shared view across every Copilot Studio agent (who owns each, what data each has access to, what is the aggregate Messages consumption, which agents are compliant with which policies), the surface is the Power Platform admin centre's governance plane and a shared agent catalogue. Configuring individual DLP policies is in-lane; designing the enterprise-wide agent catalogue is not. <!-- needs-research: confirm current Power Platform / Copilot Studio governance surface at date of use. -->
- **Shared Semantic Kernel runtime.** Running SK agents in a shared Azure-hosted environment with cross-tenant observability and quota is platform work.

## How this chapter connects

- **Builds on chapter 02.** The four-lever surface — tool list, state shape, termination, cost cap — is the same surface Copilot Studio calls "actions, topics, exit nodes, Messages consumption" and Semantic Kernel calls "plugins, kernel arguments, planner max-iterations, token budget".
- **Builds on [`mod-106`](../mod-106-rag-as-a-workflow-step).** Copilot Studio's knowledge sources are the managed RAG surface. The disciplines from `mod-106` chapters 04 (permission propagation) and 06 (citation, no-answer fallback) apply unchanged.
- **Feeds chapter 05.** MCP client wiring applies to both stacks — Semantic Kernel has an MCP integration surface the specialist configures; Copilot Studio is adding MCP-shaped tool import. <!-- needs-research: confirm current MCP support on Copilot Studio and Semantic Kernel at date of use. -->
- **Feeds chapter 06.** The bounds this chapter named per surface are the levers chapter 06 catalogues.
- **Feeds chapter 07.** The lane boundary to `agentic-ai-engineer` and `agent-platform-engineer` is the same on the Microsoft stack as on the open-source stack; the terminology changes but the altitudes do not.

## Chapter summary

- The Microsoft stack earns its own chapter because Microsoft 365's install base, built-in distribution, and structural governance (Entra ID, security trimming, Power Platform admin centre) make it the default agent-hosting surface for a large fraction of organisations in this specialist's market.
- Copilot Studio is the low-code agent authoring product. The specialist configures four concepts: topics (triggers + dialogue), knowledge sources (managed RAG), actions / plugins / connectors (tools), and channels (delivery edge). The surface maps directly onto chapter 02's four levers.
- Semantic Kernel is the code-first SDK. The specialist configures plugins (tool catalogue), the function-calling planner (the default stock agent loop), optional memory (usually deferred to an external service), and bounds via the settings surface.
- Microsoft-stack bounds for chapter 06's five levers: topic max turns + SK planner max-iterations, Messages consumption capacity + token budget callback, nested-topic depth + auto-invoke attempts, session / call timeouts, and idempotent-tool-call retry hygiene.
- The lane boundary is the same as chapter 02's. Custom planners, custom plugin business logic, and bespoke multi-agent coordination research go to `agentic-ai-engineer`. Enterprise-wide agent catalogue and shared runtime work go to `agent-platform-engineer`.
