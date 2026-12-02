# Resources for mod-103-low-code-ai-orchestration-platforms

Primary references for each chapter. Links point to official vendor documentation, standards bodies, or primary research repositories. Secondary writing (marketing landing pages, blogs, aggregators) is omitted.

Because this module covers commercial platforms whose product names and feature boundaries shift frequently, each chapter below also notes where to look for the current state of play. Any claim in the chapters that reads as time-sensitive should be verified against the primary source linked here before the material is quoted in a hand-off memo.

## Chapter 01 — The low-code AI orchestration landscape

The taxonomy (developer-friendly iPaaS / enterprise iPaaS / Microsoft Copilot Studio + Power Automate / enterprise copilots), the nine-criterion selection process, and the lane boundary are curriculum-authored for this role. Supporting references:

- Internal `mod-101` chapter 04 — the workflow-vs-application-vs-agent-vs-platform disambiguation used throughout chapter 01 and restated in chapter 07.
- Internal `mod-102` chapters 04 and 05 — the baseline and backlog whose outputs become the inputs to this chapter's platform-selection decision.

Governance framing referenced across the module:

- [NIST AI Risk Management Framework 1.0 (AI 100-1)](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf)
- [NIST AI RMF Generative AI Profile (AI 600-1)](https://airc.nist.gov/AI_RMF_Knowledge_Base/AI_RMF/Uses/GenAI-Profile)
- [ISO/IEC 42001:2023 — Artificial intelligence — Management system](https://www.iso.org/standard/81230.html)
- [Regulation (EU) 2024/1689 (EU AI Act) — consolidated text on EUR-Lex](https://eur-lex.europa.eu/eli/reg/2024/1689/oj)

## Chapter 02 — n8n end-to-end

- [n8n documentation](https://docs.n8n.io/) — authoritative reference for nodes, credentials, environments.
- [n8n Nodes library](https://docs.n8n.io/integrations/) — the full node/connector catalogue referenced in the chapter.
- [n8n AI / LangChain nodes](https://docs.n8n.io/advanced-ai/) — the AI-oriented node set (AI Agent, Chain, memory, tools).
- [n8n credentials and environment variables](https://docs.n8n.io/hosting/configuration/environment-variables/) — where secrets actually live for self-hosted and cloud deployments.
- [n8n Error Trigger node](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.errortrigger/) — the primitive behind the error-workflow pattern.
- [n8n workflow import/export](https://docs.n8n.io/workflows/export-import/) — JSON export + Git-based review workflow.
- [n8n source repository](https://github.com/n8n-io/n8n) — the project's upstream (fair-code licence).

## Chapter 03 — Zapier with AI Actions, Tables, and Interfaces

- [Zapier Help Center](https://help.zapier.com/) — authoritative support content for Zaps, Paths, Filters, Formatter steps.
- [Zapier AI features documentation](https://zapier.com/ai) — current state of AI Actions, Copilot, and related AI primitives. <!-- needs-research: Zapier's AI-feature landing surface changes frequently; verify this is still the canonical entry point. -->
- [Zapier Tables documentation](https://zapier.com/app/tables) — the lightweight data store referenced in the chapter.
- [Zapier Interfaces documentation](https://zapier.com/interfaces) — form/chat front-door surface.
- [Zapier developer platform](https://platform.zapier.com/) — relevant when a specialist builds a private app/connector for a Zap (and the boundary with `applied-ai-engineer`).

## Chapter 04 — Make: OpenAI module and scenario templating

- [Make Help Center](https://www.make.com/en/help) — authoritative reference for scenarios, modules, connections.
- [Make OpenAI app documentation](https://www.make.com/en/integrations/openai-gpt-3) — the OpenAI module the chapter uses. <!-- needs-research: confirm whether Make has a newer OpenAI module page (gpt-4 / Chat Completions / Assistants) that is more current than the gpt-3 URL. -->
- [Make iterators and aggregators](https://www.make.com/en/help/tools/flow-control) — Flow Control primitives for fan-out / fan-in.
- [Make routers](https://www.make.com/en/help/tools/router) — branching primitive.
- [Make error handling directives](https://www.make.com/en/help/errors/error-handling) — Break / Commit / Rollback / Resume / Ignore.
- [Make blueprint export](https://www.make.com/en/help/scenarios/exporting-and-importing-a-blueprint-of-a-scenario) — JSON blueprint used for version control and templating.

## Chapter 05 — Microsoft Copilot Studio and Power Automate AI Builder

### Copilot Studio

- [Microsoft Copilot Studio documentation](https://learn.microsoft.com/en-us/microsoft-copilot-studio/) — authoritative Microsoft Learn entry point.
- [Copilot Studio Topics overview](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-create-edit-topics) — authored conversation nodes.
- [Copilot Studio Knowledge overview](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-add-knowledge) — grounding sources (SharePoint, websites, Dataverse, uploaded documents).
- [Copilot Studio plugins and actions](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-plugin-actions) — the extensibility layer.

### Power Automate and AI Builder

- [Power Automate documentation](https://learn.microsoft.com/en-us/power-automate/) — cloud flows, connectors, run history.
- [Power Automate connectors reference](https://learn.microsoft.com/en-us/connectors/connector-reference/) — the connector catalogue referenced throughout.
- [AI Builder documentation](https://learn.microsoft.com/en-us/ai-builder/) — AI Builder capabilities including the GPT prompt action.
- [AI Builder: Create text with GPT](https://learn.microsoft.com/en-us/ai-builder/prompts-overview) — the GPT prompt action used in exercise 05. <!-- needs-research: Microsoft has renamed this action at least once (Create text with GPT → prompt builder); confirm current name. -->

### Governance and Purview

- [Microsoft Purview documentation](https://learn.microsoft.com/en-us/purview/) — authoritative reference for DLP policies, information protection, and the newer AI governance surfaces.
- [Power Platform data loss prevention (DLP) policies](https://learn.microsoft.com/en-us/power-platform/admin/wp-data-loss-prevention) — DLP for Power Automate and Copilot Studio connectors.
- [Purview AI governance and Data Security Posture Management (DSPM) for AI](https://learn.microsoft.com/en-us/purview/dspm-for-ai) — the newer DLP-for-AI surfaces. <!-- needs-research: confirm this is still the right entry point in late 2026; Microsoft re-organises Purview often. -->

## Chapter 06 — Workato, Tray.io, Pipedream, UiPath Agent Builder: selection depth

Selection-depth claims in this chapter should be re-verified against the current vendor documentation; naming shifts frequently.

### Workato

- [Workato documentation](https://docs.workato.com/) — recipes, environments, workspaces, governance.
- [Workato Agent Studio / AI](https://www.workato.com/product/ai-and-automation) — the AI agent layer. <!-- needs-research: confirm product name ("Workato Agent Studio" / "Workbot" / "Workato AI") and GA status in late 2026. -->

### Tray.io

- [Tray.io developer documentation](https://tray.ai/documentation) — authoritative reference for the Tray platform.
- [Tray Merlin AI](https://tray.ai/platform/merlin-ai) — the AI layer on top of the Tray platform. <!-- needs-research: confirm current product name ("Tray AI" / "Merlin AI") and feature scope. -->

### Pipedream

- [Pipedream documentation](https://pipedream.com/docs) — authoritative reference for workflows, components, code steps.
- [Pipedream integrations catalogue](https://pipedream.com/apps) — pre-built component library.

### UiPath Agent Builder

- [UiPath documentation](https://docs.uipath.com/) — authoritative reference for the UiPath platform.
- [UiPath Agent Builder](https://docs.uipath.com/agent-builder) — the AI-agent layer inside the UiPath automation suite. <!-- needs-research: confirm the Agent Builder documentation URL and feature scope in late 2026. -->

## Chapter 07 — Build-vs-buy against enterprise copilots

Product names, extensibility models, and licencing shift fastest here. Treat every citation as time-sensitive.

### Microsoft 365 Copilot

- [Microsoft 365 Copilot documentation](https://learn.microsoft.com/en-us/microsoft-365-copilot/) — authoritative reference for the M365 Copilot experience across Teams, Outlook, Word, Excel, PowerPoint, Loop.
- [Microsoft Graph documentation](https://learn.microsoft.com/en-us/graph/) — the grounding substrate.
- [Declarative agents for Microsoft 365 Copilot](https://learn.microsoft.com/en-us/microsoft-365-copilot/extensibility/) — the extensibility surface relevant to this chapter.

### Google Workspace Gemini

- [Google Workspace Gemini overview](https://workspace.google.com/solutions/ai/) — authoritative reference for Gemini-in-Workspace features. <!-- needs-research: confirm this is still the canonical Google entry point in late 2026; Google re-organises Gemini positioning frequently. -->
- [Gemini for Workspace admin help](https://support.google.com/a/answer/13623623) — admin-facing documentation for Gemini in a Workspace tenant.

### Salesforce Agentforce

- [Salesforce Agentforce documentation](https://help.salesforce.com/s/articleView?id=sf.agentforce_overview.htm) — authoritative reference for Agentforce. <!-- needs-research: confirm exact URL and that Agentforce is still the current product name (previously branded Einstein Copilot). -->
- [Salesforce Agent Builder documentation](https://developer.salesforce.com/docs/einstein/genai/guide/agents.html) — the extensibility surface for building/customising Agentforce agents.
- [Salesforce Data Cloud documentation](https://help.salesforce.com/s/articleView?id=sf.c360_a_data_cloud.htm) — the data-grounding substrate for Agentforce.

### ServiceNow Now Assist

- [ServiceNow Now Assist documentation](https://docs.servicenow.com/bundle/washingtondc-platform-administration/page/administer/intelligent-platform/concept/now-assist.html) — authoritative reference for Now Assist. <!-- needs-research: confirm this is still the right bundle/page in late 2026 (ServiceNow re-versions docs each release). -->
- [ServiceNow Now Assist Skill Builder](https://docs.servicenow.com/csh?topicname=now-assist-skill-kit) — the skill-authoring surface. <!-- needs-research: confirm product name ("Skill Kit" / "Skill Builder") and that this is the current extensibility surface. -->

### Governance primary sources (reused across the module)

Same as chapter 01 governance framing — [NIST AI RMF 100-1](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf), [NIST AI RMF GenAI Profile 600-1](https://airc.nist.gov/AI_RMF_Knowledge_Base/AI_RMF/Uses/GenAI-Profile), [ISO/IEC 42001:2023](https://www.iso.org/standard/81230.html), [EU AI Act (Regulation (EU) 2024/1689)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj).

### Interoperability

- [Anthropic Model Context Protocol (MCP)](https://modelcontextprotocol.io/) — the protocol referenced when a workflow step calls out to a tool catalogue over MCP (increasingly supported by platforms in this module).

## Companion repositories in this curriculum

- [`ai-workflow-specialist-solutions`](https://github.com/ai-workforce-curriculum/ai-workflow-specialist-solutions) — reference solutions for the exercises and labs across the whole track.
- Adjacent modules in this track, in order:
    - [`mod-101-ai-workflow-specialist-position-and-foundations`](../mod-101-ai-workflow-specialist-position-and-foundations)
    - [`mod-102-workflow-design-and-process-discovery`](../mod-102-workflow-design-and-process-discovery)
    - [`mod-104-llm-provider-apis-in-workflows`](../mod-104-llm-provider-apis-in-workflows)
    - [`mod-105-workflow-prompt-engineering`](../mod-105-workflow-prompt-engineering)
    - [`mod-106-rag-as-a-workflow-step`](../mod-106-rag-as-a-workflow-step)
    - [`mod-107-agent-configuration-in-workflows`](../mod-107-agent-configuration-in-workflows)
    - [`mod-108-workflow-observability-and-evaluation`](../mod-108-workflow-observability-and-evaluation)
    - [`mod-109-workflow-guardrails-and-data-governance`](../mod-109-workflow-guardrails-and-data-governance)
    - [`mod-110-workflow-deployment-and-lifecycle`](../mod-110-workflow-deployment-and-lifecycle)
    - [`mod-111-roi-and-productivity-measurement`](../mod-111-roi-and-productivity-measurement)
    - [`mod-112-change-management-and-enablement`](../mod-112-change-management-and-enablement)
