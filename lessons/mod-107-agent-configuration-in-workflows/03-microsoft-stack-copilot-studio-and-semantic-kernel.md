# The Microsoft stack — Copilot Studio and Semantic Kernel

Chapter 02 defended the four-lever configuration surface on the open-source reference stack. This chapter maps the same four levers onto the two agent surfaces most enterprises on Microsoft 365 will actually ask the specialist to configure: Microsoft Copilot Studio (a low-code conversational-agent authoring product tightly coupled to Teams, SharePoint, Power Platform, and Dataverse) and Microsoft Semantic Kernel (a code-first SDK for assembling plans over plugins). The two live at adjacent altitudes — Copilot Studio skews toward the no-code / business-author surface, Semantic Kernel skews toward the developer SDK surface — and a specialist working inside a Microsoft-heavy enterprise will configure both inside the lifetime of one workflow program.

The chapter is NOT a reference manual for either product. Both ship surface features — Dataverse integrations, Azure AI Foundry hooks, enterprise voice channels, agent-to-agent delegation — that move between preview and GA on a quarterly cadence. The chapter is about the shape the specialist configures and the lane boundary that stays constant even when the features move. Every surface detail that is time-sensitive is marked `needs-research` so the reader re-verifies against the live documentation before quoting the shape in a hand-off memo.

## Why the Microsoft stack gets a chapter of its own

Three reasons the Microsoft surface earns its own chapter instead of being a bullet on chapter 02.

- **Install base.** A substantial fraction of the organisations that will hire an AI Workflow Specialist already run Microsoft 365, already have SharePoint as their document store, already have Teams as their primary chat channel, and already have Power Automate flows the specialist can reuse as actions. Shipping an agent that does not consume those surfaces is leaving value on the table. (Microsoft's own [Ignite 2025 announcement](https://www.microsoft.com/en-us/copilot/blog/2025/11/18/microsoft-ignite-2025-copilot-and-agents-built-to-power-the-frontier-firm/) states that more than 90% of the Fortune 500 use Microsoft 365 Copilot.)
- **Distribution.** A Copilot Studio agent publishes to Teams, to the Microsoft 365 Copilot chat surface, and to the organisation's SharePoint intranet with a configuration flip. The specialist does not stand up a chat frontend; the frontend is already in the user's hand.
- **Governance alignment.** A Copilot Studio agent configured with the default "Authenticate with Microsoft" option runs generative-answer queries on behalf of the signed-in user's Entra ID, and its SharePoint knowledge source surfaces only content the user has Read permission to — an unauthorised user gets "no response" ([Microsoft Learn — Add SharePoint as a knowledge source](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-add-sharepoint)). The agent also lands in the Power Platform admin centre's governance surface. A level-25 specialist in a regulated enterprise frequently has to defend "the agent cannot see what the user cannot see"; the Microsoft surface answers that question structurally.

The proprietary surface still maps to the same four levers. "Topic" is a trigger + prompt skeleton. "Knowledge source" is a RAG configuration. "Action / plugin" is a tool. "Channel" is the delivery edge. Everything else is terminology.

## Copilot Studio — the surface the specialist configures

Copilot Studio is Microsoft's low-code conversational-agent authoring product. It is the successor to Power Virtual Agents (rebranded in November 2023 — see [Microsoft blog](https://www.microsoft.com/en-us/copilot/blog/copilot-studio/microsoft-power-virtual-agents-now-part-of-microsoft-copilot-studio/)) and integrates with the Microsoft 365 Copilot ecosystem; a Copilot Studio agent can be invoked from inside M365 Copilot, from Teams, from a public website, from a voice channel, and from third-party chat surfaces. The authoring experience is a graphical designer paired with a YAML agent-definition language — topics, tools, triggers, and settings are stored as YAML — and the specialist typically works in the designer while treating the YAML as the versioned artefact.

The four concepts the specialist configures:

### Topics

A topic is the Copilot Studio shape of "one conversational intent plus the dialogue that handles it". Each topic has trigger phrases (example utterances that should route into the topic) and a graphical dialogue flow (ask a question, call an action, condition on a response, send a reply). The trigger phrases are the dispatcher; the flow is the loop body.

A specialist-shaped topic looks like this.

- **Triggers:** 10-20 example utterances covering the phrasings a real user would use. "I need a day off next Friday", "how do I request PTO?", "can I take vacation on the 15th?" — the specialist writes the utterances; the platform's intent recognition handles the dispatch at run time.
- **Dialogue nodes:** a small number of steps. Ask for missing slots ("which dates?"), call a Power Automate action (lookup remaining PTO balance), call a generative answer node grounded in the HR knowledge source, send the response.
- **Exit conditions:** an explicit "redirect to agent" node when confidence is low, and an "end of conversation" node when the task is done. Both are the Copilot Studio equivalent of chapter 02's termination condition.

Topics are versioned as part of the agent's Power Platform solution. Changes move through the Power Platform solution lifecycle (dev → test → production) via solution export/import or solution pipelines ([Microsoft Learn: Create and manage solutions in Copilot Studio](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-solutions-overview)).

### Knowledge sources

Copilot Studio's knowledge surface is the Copilot Studio-shaped RAG. The specialist attaches knowledge sources — SharePoint sites, public websites, uploaded files (stored in Dataverse), Dataverse tables, or enterprise content via Microsoft 365 Copilot connectors indexed by Microsoft Search — and the generative-answers node retrieves from them to ground a reply with in-text citations ([Microsoft Learn — Knowledge sources summary](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-copilot-studio)). Everything the specialist defended in [`mod-106`](../mod-106-rag-as-a-workflow-step) applies here; the Ingest, Chunk, and Embed stages are encapsulated by the knowledge-source configuration, and the Retrieve / Answer stages run inside the generative-answer node.

The disciplines from `mod-106` carry over:

- **Permission propagation at ingest.** Security-trimming behaviour varies by source. SharePoint/OneDrive, Graph (Microsoft 365 Copilot) connectors, and Dataverse use Entra ID delegated auth and return only content the signed-in user has read access to; uploaded files (stored in Dataverse), public-website/Bing sources, and Azure AI Search connections are not per-user trimmed ([Microsoft Learn — Enhance AI responses with RAG](https://learn.microsoft.com/en-us/microsoft-copilot-studio/guidance/retrieval-augmented-generation)). This is the Microsoft stack's structural answer to the "who can see what" question `mod-106` chapter 04 defended, but only for the delegated-auth sources. The specialist's job is to verify propagation per source, not to assume it.
- **Citation discipline.** The generative-answer node returns citations by default; the specialist's job is to make them render in the channel. `mod-106` chapter 06 is the discipline.
- **No-answer fallback.** Configure the "no answer found in knowledge" branch to route to an escalation topic or human handoff; do not let the agent fabricate. The specialist's smoke-test includes deliberately out-of-scope questions.

### Actions / plugins / connectors

The Copilot Studio surface for tools. Three overlapping entry points cover the roster:

- **Power Automate flows.** The specialist builds (or reuses) a flow in Power Automate — "create a ticket in ServiceNow", "look up a customer in Dynamics 365", "post a message to a Teams channel" — and attaches it to the agent as an action, drawing on the Power Platform connector catalogue (a published list of 1,000+ connectors — see [Microsoft Learn — Power Automate connector reference](https://learn.microsoft.com/en-us/connectors/connector-reference/connector-reference-powerautomate-connectors)). The agent can call the flow in a topic, pass inputs, and consume outputs. This is the most common shape in a Microsoft-heavy enterprise.
- **Connectors.** Direct calls into the Power Platform connector catalogue (SQL, Dataverse, SharePoint, Salesforce, ServiceNow, Jira, SAP, custom OpenAPI). The specialist adds a connector action in a topic — via **Add node > Add a tool > Connector** on the topic canvas — without a Power Automate flow wrapping it when the call is a simple read or write ([Microsoft Learn — Use connectors in Copilot Studio agents](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-connectors)).
- **Custom plugins.** In Microsoft's current M365 Copilot extensibility model, a "declarative agent" is described by a declarative agent manifest (packaged inside a Microsoft 365 app manifest) and references "actions" provided by "plugins" — either an MCP plugin or an API plugin backed by an OpenAPI description ([Microsoft Learn — Ways to extend Microsoft 365 Copilot](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/agents-are-apps)). When the specialist does NOT have a pre-existing flow or connector, authoring these JSON manifests is still a configuration task describing the API, not custom code.

The tool-list hygiene from chapter 02 carries over. Keep the action list small and well-documented. Each action's description is what the agent's intent recogniser matches on.

### Channels

The delivery edge. One Copilot Studio agent publishes to multiple channels — through a configuration flip rather than a code deploy — with the generally-available set (Microsoft Copilot, Microsoft Teams for personal chats, a demo website, a custom web-app iframe) and additional surfaces (MCP / A2A client channels in preview; SharePoint, Facebook/WhatsApp, Slack/Telegram, Twilio, Direct Line Speech, email, and contact-centre integrations such as Genesys and ServiceNow listed on the roster) moving between preview and GA on a cadence that the specialist re-checks at date of use ([Microsoft Learn — Available channels for agents](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/publication-channels-overview)). The specialist's channel choices are governed by [`mod-109`](../mod-109-workflow-guardrails-and-data-governance) (what data each channel is cleared to carry) and by the stakeholder's audience.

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

Semantic Kernel is Microsoft's open-source SDK (C#, Python, Java) for composing LLM applications around a plugin model and a planner. Where Copilot Studio is a graphical agent authoring product, Semantic Kernel is a library the specialist calls from inside a workflow node — the Microsoft-stack analogue of the LangGraph / LangChain surface in chapter 02. A specialist on the Microsoft stack uses both: Copilot Studio when the surface is a conversational agent that publishes to M365 channels, Semantic Kernel when the surface is a function-shaped agent step inside a Power Automate / Logic Apps / Azure Functions workflow. Microsoft has introduced the Microsoft Agent Framework (MAF) as a successor umbrella combining the Semantic Kernel and AutoGen lineages, and Microsoft documents an SK → MAF migration path ([DevBlogs — Migrate your Semantic Kernel and AutoGen projects to Microsoft Agent Framework](https://devblogs.microsoft.com/agent-framework/migrate-your-semantic-kernel-and-autogen-projects-to-microsoft-agent-framework-release-candidate/)), so the specialist should confirm current guidance (SK vs. MAF) at date of use before starting new builds.

The four concepts the specialist configures:

### Plugins

A plugin in Semantic Kernel is a collection of functions the LLM can invoke. Functions are either *prompt functions* (a templated prompt the SDK calls the model with) or *native functions* (methods on a .NET / Python class the SDK calls directly). The plugin catalogue ships with common surfaces (Microsoft Graph, time, search, file I/O), and an existing REST API can be imported as a plugin from its OpenAPI specification (`ImportPluginFromOpenApiAsync` in .NET, `add_plugin_from_openapi` in Python — see [Microsoft Learn — Give agents access to OpenAPI APIs](https://learn.microsoft.com/en-us/semantic-kernel/concepts/plugins/adding-openapi-plugins)); the specialist adds organisation-specific plugins when the upstream team has published them. As with the LangChain tool list, the specialist's job is to compose plugins, not to author native functions from scratch.

### Planners

The planner is the SK surface that lets the LLM pick a function to call next. The modern SK planner is function-calling — the model picks a function via the provider's tool-use API, SK dispatches, and the loop repeats. The older Stepwise and Handlebars planners have been deprecated and removed from the Semantic Kernel package across Python, .NET, and Java; Microsoft's documented migration path is function calling, which is now the primary planning surface ([Microsoft Learn — What are Planners in Semantic Kernel](https://learn.microsoft.com/en-us/semantic-kernel/concepts/planning)). The specialist picks the planner but does NOT author a new one.

### Memory / context

Semantic Kernel ships retrieval surfaces — currently the Vector Store connectors (`VectorStore` / `Microsoft.Extensions.VectorData.Abstractions`), which Microsoft recommends in place of the now-legacy Memory Store / `SemanticTextMemory` / `TextMemoryPlugin` abstractions — that the specialist can configure to back a retrieval-augmented plan. This is the SK analogue of `mod-106`'s vector-store configuration. For an agent-as-step inside a workflow, the specialist usually does NOT stand up an SK vector store — they call the retrieval service the organisation already runs as a plugin function. SK-hosted retrieval becomes attractive when the agent is a standalone SK-hosted application, which is the application altitude and chapter 07's handoff.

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

The symbols used above are the current SK Python surface, with one caveat: the Python plugin-import helper is `add_plugin_from_openapi` (the C# equivalent is `ImportPluginFromOpenApiAsync`), so re-verify names against the SK version pinned at date of use ([Microsoft Learn — SK OpenAPI plugins](https://learn.microsoft.com/en-us/semantic-kernel/concepts/plugins/adding-openapi-plugins)).

The specialist defends the plugins (two, both pre-existing), the function-choice behaviour (auto — equivalent to LangGraph's prebuilt loop), and the settings (max-tokens as a cheap cost bound). The planner is not a bespoke algorithm; it is a selection from a stock menu.

## Bounds on the Microsoft stack

Chapter 06 is the catalogue. The Microsoft-stack hooks for each bound:

- **Max steps.** Copilot Studio: service-level caps on tool calls per turn and turn duration (plus the topic designer's branching cap) — confirm the current defaults in the Microsoft Copilot runtime at date of use. Semantic Kernel: `maximum_auto_invoke_attempts` on `FunctionChoiceBehavior` (Python default 5 per [Microsoft Learn — FunctionChoiceBehavior](https://learn.microsoft.com/en-us/python/api/semantic-kernel/semantic_kernel.connectors.ai.function_choice_behavior.functionchoicebehavior?view=semantic-kernel-python); the C# default is higher).
- **Max cost.** Copilot Studio: a consumption model (prepaid credit packs or pay-as-you-go billed to an Azure subscription via a billing plan) — the specialist allocates capacity per environment, sets per-agent monthly limits, and monitors consumption in the Power Platform admin centre (Licensing > Products > Copilot Studio — see [Microsoft Learn — Manage Copilot Studio capacity](https://learn.microsoft.com/en-us/power-platform/admin/manage-copilot-studio-copilot-credits-capacity)); confirm current rates and unit naming at date of use. Semantic Kernel: token budget tracked via a callback plus `max_tokens` in settings.
- **Max tool-call depth.** Copilot Studio: implicit — a topic calls an action, and nested calls are explicit new topics. Semantic Kernel: `FunctionChoiceBehavior`'s `maximum_auto_invoke_attempts` (Python default 5 per [Microsoft Learn](https://learn.microsoft.com/en-us/python/api/semantic-kernel/semantic_kernel.connectors.ai.function_choice_behavior.functionchoicebehavior?view=semantic-kernel-python)) caps the number of auto-invocation rounds; set to `0` to disable auto-invocation.
- **Timeout.** Copilot Studio: session timeouts configured in the agent settings. Semantic Kernel: per-call timeout in the connector configuration; per-plan timeout as an overall `CancellationToken` / `asyncio.timeout`.
- **Deterministic retry.** Both surfaces respect provider retry policy; the specialist configures idempotent tool calls (chapter 06 is explicit) rather than letting the agent reissue duplicate side-effecting actions.

## Where configuration stops on the Microsoft stack

Signals for handoff to `agentic-ai-engineer`:

- **Custom planner.** Writing a new SK planner (new function-selection algorithm, custom plan serialiser, cross-model dispatch). Application altitude.
- **Custom plugin with meaningful business logic.** Authoring a native SK function that itself runs a state machine, calls a chain of services, or implements a non-trivial transformation. The specialist's plugins are wrappers over services someone else owns.
- **Multi-agent delegation inside Copilot Studio.** Copilot Studio ships agent-to-agent delegation via "connected agents," including remote agents reached over the open Agent2Agent (A2A) protocol ([Microsoft Learn — Add an A2A connected agent](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/add-agent-to-agent)); configuring them is still in-lane. Designing a novel multi-agent coordination strategy across M365 Copilot and declarative agents is `agentic-ai-engineer` research.

Signals for handoff to `agent-platform-engineer`:

- **Governance plane that spans the Copilot Studio estate.** When the organisation needs a shared view across every Copilot Studio agent (who owns each, what data each has access to, aggregate consumption, which agents are compliant with which policies), the surface is the Power Platform admin centre's governance plane (data policies, Copilot Hub, consumption capacity, connector dependency insights) together with a tenant-wide agent inventory ([Microsoft Learn — Security and governance for Copilot Studio](https://learn.microsoft.com/en-us/microsoft-copilot-studio/security-and-governance)). Configuring individual DLP policies is in-lane; designing the enterprise-wide agent catalogue is not.
- **Shared Semantic Kernel runtime.** Running SK agents in a shared Azure-hosted environment with cross-tenant observability and quota is platform work.

## How this chapter connects

- **Builds on chapter 02.** The four-lever surface — tool list, state shape, termination, cost cap — is the same surface Copilot Studio calls "actions, topics, exit nodes, Messages consumption" and Semantic Kernel calls "plugins, kernel arguments, planner max-iterations, token budget".
- **Builds on [`mod-106`](../mod-106-rag-as-a-workflow-step).** Copilot Studio's knowledge sources are the managed RAG surface. The disciplines from `mod-106` chapters 04 (permission propagation) and 06 (citation, no-answer fallback) apply unchanged.
- **Feeds chapter 05.** MCP client wiring applies to both stacks — Semantic Kernel has first-class MCP client and server support that the specialist configures, while Copilot Studio exposes MCP server import (gallery and custom URL) as a preview capability on the tools surface ([Microsoft Learn — Add a Model Context Protocol server to your agent](https://learn.microsoft.com/en-us/microsoft-copilot-studio/agents-experience/tools-add-mcp-server)); confirm maturity (preview vs. GA) on each stack at date of use.
- **Feeds chapter 06.** The bounds this chapter named per surface are the levers chapter 06 catalogues.
- **Feeds chapter 07.** The lane boundary to `agentic-ai-engineer` and `agent-platform-engineer` is the same on the Microsoft stack as on the open-source stack; the terminology changes but the altitudes do not.

## Chapter summary

- The Microsoft stack earns its own chapter because Microsoft 365's install base, built-in distribution, and structural governance (Entra ID, security trimming, Power Platform admin centre) make it the default agent-hosting surface for a large fraction of organisations in this specialist's market.
- Copilot Studio is the low-code agent authoring product. The specialist configures four concepts: topics (triggers + dialogue), knowledge sources (managed RAG), actions / plugins / connectors (tools), and channels (delivery edge). The surface maps directly onto chapter 02's four levers.
- Semantic Kernel is the code-first SDK. The specialist configures plugins (tool catalogue), the function-calling planner (the default stock agent loop), optional memory (usually deferred to an external service), and bounds via the settings surface.
- Microsoft-stack bounds for chapter 06's five levers: topic max turns + SK planner max-iterations, Messages consumption capacity + token budget callback, nested-topic depth + auto-invoke attempts, session / call timeouts, and idempotent-tool-call retry hygiene.
- The lane boundary is the same as chapter 02's. Custom planners, custom plugin business logic, and bespoke multi-agent coordination research go to `agentic-ai-engineer`. Enterprise-wide agent catalogue and shared runtime work go to `agent-platform-engineer`.
