# Job Requirements — AI Workflow Specialist

**Role level:** 25 (hands-on specialist — AI Workforce family)
**Track:** `ai-workflow-specialist-learning`
**Research window:** 2026-09-03 → 2026-12-02 (last 90 days)
**Today:** 2026-12-02
**Live postings sampled this cycle:** 0 (bootstrap session — WebSearch / WebFetch not granted to subagents; see [`.aicg/job-requirements.json`](.aicg/job-requirements.json) `research_status`)

This file documents the requirements catalog used to seed the AI Workflow Specialist curriculum. Raw normalised data lives in [`.aicg/job-requirements.json`](.aicg/job-requirements.json); the planned curriculum lives in [`.aicg/curriculum-plan.json`](.aicg/curriculum-plan.json).

## Status — bootstrap session, live postings deferred

The 2026-12 bootstrap pass fanned eight parallel search agents across Greenhouse, Lever, Ashby, Workday, LinkedIn / Indeed / Glassdoor, Microsoft Copilot Studio / Power Automate specialist search, n8n / Zapier / Make specialist search, consulting-firm employer portals, and generic title search. Every search agent returned an empty candidate set with the WebSearch permission-not-granted error. The `postings` array in [`.aicg/job-requirements.json`](.aicg/job-requirements.json) is therefore empty rather than seeded with fabricated entries — per the project rule to never invent facts.

Alongside live evidence (deferred to the next autonomous cycle), this document grounds requirements in **authoritative public references** that publish what the role is hired against:

- **Workflow automation platforms — hyperscaler-adjacent** — [Microsoft Copilot Studio documentation](https://learn.microsoft.com/en-us/microsoft-copilot-studio/), [Microsoft Power Automate documentation](https://learn.microsoft.com/en-us/power-automate/), [Microsoft AI Builder](https://learn.microsoft.com/en-us/ai-builder/), [Azure AI Foundry](https://learn.microsoft.com/en-us/azure/ai-foundry/), [Google Cloud Vertex AI Agent Builder](https://cloud.google.com/products/agent-builder), [AWS Bedrock Flows and Agents](https://docs.aws.amazon.com/bedrock/latest/userguide/flows.html).
- **Workflow automation platforms — no-code / low-code** — [n8n documentation](https://docs.n8n.io/), [Zapier Platform documentation](https://platform.zapier.com/), [Make.com (Integromat)](https://www.make.com/en/help/home), [Workato](https://docs.workato.com/), [Tray.io](https://tray.ai/documentation), [UiPath AI Agents](https://docs.uipath.com/), [Pipedream](https://pipedream.com/docs).
- **LLM provider APIs and SDK walkthroughs** — [OpenAI API reference](https://platform.openai.com/docs/api-reference), [Anthropic Claude API](https://docs.anthropic.com/en/api/overview), [Google Gemini API](https://ai.google.dev/gemini-api/docs), [Azure OpenAI Service](https://learn.microsoft.com/en-us/azure/ai-services/openai/), [AWS Bedrock runtime API](https://docs.aws.amazon.com/bedrock/latest/APIReference/).
- **Prompt engineering guidance** — [Anthropic prompt engineering overview](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview), [OpenAI prompt engineering guide](https://platform.openai.com/docs/guides/prompt-engineering), [Google Vertex AI prompting strategies](https://cloud.google.com/vertex-ai/generative-ai/docs/learn/prompts/introduction-prompt-design), [OpenAI Cookbook](https://cookbook.openai.com/), [Anthropic prompt library](https://docs.anthropic.com/en/prompt-library/library).
- **Agent frameworks (configuration surface)** — [LangChain](https://python.langchain.com/docs/introduction/), [LangGraph](https://langchain-ai.github.io/langgraph/), [LlamaIndex](https://docs.llamaindex.ai/en/stable/), [Microsoft Semantic Kernel](https://learn.microsoft.com/en-us/semantic-kernel/), [CrewAI](https://docs.crewai.com/), [Microsoft AutoGen](https://microsoft.github.io/autogen/).
- **RAG / knowledge tooling** — [Pinecone](https://docs.pinecone.io/), [Weaviate](https://weaviate.io/developers/weaviate), [Chroma](https://docs.trychroma.com/), [pgvector](https://github.com/pgvector/pgvector), [Elasticsearch vector + semantic](https://www.elastic.co/search-labs/tutorials/search-tutorial), [Azure AI Search](https://learn.microsoft.com/en-us/azure/search/).
- **Evaluation and observability** — [Langfuse](https://langfuse.com/docs), [LangSmith](https://docs.smith.langchain.com/), [Arize Phoenix](https://docs.arize.com/phoenix), [Weights & Biases Weave](https://wandb.github.io/weave/), [Helicone](https://docs.helicone.ai/), [Portkey](https://portkey.ai/docs), [Promptfoo](https://www.promptfoo.dev/docs/intro/), [DeepEval](https://docs.confident-ai.com/docs/getting-started).
- **Guardrails and workflow-scope safety** — [Guardrails AI](https://www.guardrailsai.com/docs), [NVIDIA NeMo Guardrails](https://docs.nvidia.com/nemo/guardrails/), [Meta Llama Guard](https://ai.meta.com/research/publications/llama-guard-llm-based-input-output-safeguard-for-human-ai-conversations/), [OpenAI Moderation](https://platform.openai.com/docs/guides/moderation), [Microsoft Presidio](https://microsoft.github.io/presidio/).
- **Process mapping and workflow modelling** — [OMG BPMN 2.0 specification](https://www.omg.org/spec/BPMN/2.0/About-BPMN/), [OMG DMN 1.4](https://www.omg.org/spec/DMN/1.4/About-DMN/), [Camunda BPMN learning](https://docs.camunda.io/docs/components/modeler/bpmn/bpmn/).
- **Standards and governance (awareness depth)** — [NIST AI Risk Management Framework 1.0 (AI 100-1)](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf), [NIST AI RMF Generative AI Profile (AI 600-1)](https://airc.nist.gov/AI_RMF_Knowledge_Base/AI_RMF/Uses/GenAI-Profile), [ISO/IEC 42001:2023](https://www.iso.org/standard/81230.html), [EU AI Act (Regulation 2024/1689)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) — Articles 14 (human oversight) and 50 (transparency), [OWASP Top 10 for LLM Applications](https://owasp.org/www-project-top-10-for-large-language-model-applications/).
- **Model context and tool-use protocols** — [Anthropic Model Context Protocol (MCP)](https://modelcontextprotocol.io/).
- **Measurement and ROI frameworks** — [McKinsey State of AI](https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai), [BCG AI research](https://www.bcg.com/x/artificial-intelligence), [MIT Sloan Management Review on AI](https://sloanreview.mit.edu/topic/artificial-intelligence/), [Microsoft Work Trend Index](https://www.microsoft.com/en-us/worklab/work-trend-index).
- **Change management and enablement** — [Prosci / ADKAR framework](https://www.prosci.com/methodology/adkar).
- **Enterprise copilot platforms** — [Microsoft 365 Copilot](https://learn.microsoft.com/en-us/microsoft-365-copilot/), [Google Workspace Gemini / Duet AI](https://workspace.google.com/solutions/ai/), [Salesforce Agentforce](https://www.salesforce.com/agentforce/), [ServiceNow Now Assist](https://www.servicenow.com/products/platform-now-assist.html).

Every requirement below cites at least one such reference, and every requirement is shaped so posting-frequency evidence can be added underneath it without restructure.

## Methodology

1. Sourced the canonical task domains for an AI Workflow Specialist (level 25, AI Workforce family) from the public references catalogued in [`.aicg/job-requirements.json`](.aicg/job-requirements.json) `authoritative_references`.
2. Mapped each task domain to (a) the role on our level ladder that should own it primarily and (b) the curriculum module that will cover it.
3. Applied the **ownership rule** — assign coverage to the lowest-level role that genuinely requires the skill; higher-level tracks link back rather than duplicate. In particular, deferred:
   - *Down* to `ai-assisted-software-engineer` (level 20, AI Workforce family) for engineering-craft basics with AI assistance (Git, Python, REST APIs, JSON, YAML).
   - *Down* to `llm-application-developer` (level 20, AI Engineering family) for Python + LLM SDK fundamentals (OpenAI / Anthropic / Google SDK walkthroughs, basic function calling, basic structured output).
   - *Down* to `ai-governance-analyst` (level 15, AI Governance family) for analyst-level AI inventory, framework crosswalks, and policy-tracking legwork.
   - *Sideways* to `prompt-engineer` (peer, level 30, AI Workforce family) for systematic prompt engineering, prompt A/B at scale, and adversarial prompt eval.
   - *Sideways* to `rag-engineer` (peer, level 30, AI Engineering family) for deep RAG engineering (retrieval strategies, chunking tuning, re-ranking, hybrid search, retrieval eval).
   - *Sideways* to `context-engineer` (peer, level 30, AI Engineering family) for context-management engineering depth.
   - *Sideways* to `agentic-ai-engineer` (peer, level 30, AI Engineering family) for agent framework engineering depth (custom tools, multi-agent orchestration, state-graph design).
   - *Sideways* to `ai-eval-engineer` (peer, level 30, AI Engineering family) for application-layer evaluation engineering depth (harness design, judge calibration, eval-gated CI/CD, online eval).
   - *Sideways* to `ai-risk-engineer` (peer, level 25, AI Governance family) for harm modelling, red-teaming, adversarial-ML, and enterprise AI risk register engineering.
   - *Sideways* to the `ai-augmented-analyst` and `ai-augmented-consultant` tracks (peer, level 30, AI Workforce family) for analyst / consulting-craft depth the workflows plug into.
   - *Up* to `agent-platform-engineer` (level 40, AI Engineering family) for platform-scale agent infrastructure (building and operating the agent platforms themselves).
   - *Up* to `ai-augmented-team-manager` (level 40, AI Workforce family) for team-management scope (hiring, mentoring, performance management).
   - *Up* to `ai-enablement-lead` (level 45, AI Workforce family) for enterprise enablement-program leadership, learning architectures, and cross-functional change at program scope.
   - *Up* to `ai-engineering-manager` (level 45, AI Engineering family) for engineering-management scope.
   - *Out of scope* to legal counsel (no legal opinion) and to security operations / `ai-infra-security` (SOC-side / platform security).
4. Flagged every requirement frequency as `<!-- needs-research -->` so the next cycle can replace the placeholder with live-posting evidence.

## Requirement themes → curriculum ownership

The table below lists each requirement theme, its posting frequency this cycle (empty this cycle — see Status above), its planned owner per the level hierarchy, and the curriculum coverage path.

| # | Theme | Freq | Owner role | Coverage |
|---|---|---|---|---|
| 1 | Discovering and mapping candidate processes (BPMN, swim-lane, AS-IS vs TO-BE, baseline manual-time measurement, backlog prioritisation) | <!-- needs-research --> | `ai-workflow-specialist` (this) | [`mod-102-workflow-design-and-process-discovery`](lessons/mod-102-workflow-design-and-process-discovery) |
| 2 | Low-code / no-code AI orchestration platforms (n8n, Zapier, Make, Workato, Tray.io, Pipedream, UiPath Agent Builder) | <!-- needs-research --> | `ai-workflow-specialist` | [`mod-103-low-code-ai-orchestration-platforms`](lessons/mod-103-low-code-ai-orchestration-platforms) |
| 3 | Microsoft Copilot Studio + Power Automate + AI Builder + Purview DLP for AI | <!-- needs-research --> | `ai-workflow-specialist` | [`mod-103-low-code-ai-orchestration-platforms`](lessons/mod-103-low-code-ai-orchestration-platforms) |
| 4 | LLM provider API integration patterns (OpenAI, Anthropic, Google Gemini, Azure OpenAI, AWS Bedrock) — function calling, structured output, streaming, model tier selection | <!-- needs-research --> | `ai-workflow-specialist` | [`mod-104-llm-provider-apis-in-workflows`](lessons/mod-104-llm-provider-apis-in-workflows) |
| 5 | Workflow prompt engineering and chaining patterns (role/task/context/constraints/format, few-shot, pre-extract-validate-post chains, prompt versioning) | <!-- needs-research --> | `ai-workflow-specialist` | [`mod-105-workflow-prompt-engineering`](lessons/mod-105-workflow-prompt-engineering) |
| 6 | RAG as a workflow step (knowledge workflows, vector-store selection, enterprise ingestion, chunking + top-k + metadata configuration, citation + no-answer fallback) | <!-- needs-research --> | `ai-workflow-specialist` | [`mod-106-rag-as-a-workflow-step`](lessons/mod-106-rag-as-a-workflow-step) |
| 7 | Agent configuration inside workflows (LangGraph, LangChain, LlamaIndex, Semantic Kernel, CrewAI, AutoGen, Copilot Studio Agents, MCP client wiring, agent bounding) | <!-- needs-research --> | `ai-workflow-specialist` | [`mod-107-agent-configuration-in-workflows`](lessons/mod-107-agent-configuration-in-workflows) |
| 8 | Integration patterns — APIs, webhooks, OAuth, SaaS connectors (Slack, MS Teams, Salesforce, HubSpot, ServiceNow, Jira, Notion, Asana, Google Workspace, M365) | <!-- needs-research --> | `ai-workflow-specialist` | [`mod-104-llm-provider-apis-in-workflows`](lessons/mod-104-llm-provider-apis-in-workflows) |
| 9 | Workflow observability, tracing, and cost monitoring (LangSmith, Langfuse, Arize Phoenix, W&B Weave, Helicone, Portkey) | <!-- needs-research --> | `ai-workflow-specialist` | [`mod-108-workflow-observability-and-evaluation`](lessons/mod-108-workflow-observability-and-evaluation) |
| 10 | Workflow-scope evaluations (golden-set, Promptfoo / DeepEval, LLM-judge spot checks, human-in-the-loop sampling) | <!-- needs-research --> | `ai-workflow-specialist` | [`mod-108-workflow-observability-and-evaluation`](lessons/mod-108-workflow-observability-and-evaluation) |
| 11 | Workflow-scope guardrails and data governance (PII detection / redaction with Presidio, moderation, schema / JSON validation with Guardrails AI, prompt-injection detection, DLP, non-human identity, secret handling) | <!-- needs-research --> | `ai-workflow-specialist` | [`mod-109-workflow-guardrails-and-data-governance`](lessons/mod-109-workflow-guardrails-and-data-governance) |
| 12 | Workflow deployment, versioning, scheduling, and lifecycle (dev → stage → prod promotion, workflow + prompt versioning together, triggers, runbooks, pre-promotion checklist) | <!-- needs-research --> | `ai-workflow-specialist` | [`mod-110-workflow-deployment-and-lifecycle`](lessons/mod-110-workflow-deployment-and-lifecycle) |
| 13 | ROI and productivity measurement; business-case authoring | <!-- needs-research --> | `ai-workflow-specialist` | [`mod-111-roi-and-productivity-measurement`](lessons/mod-111-roi-and-productivity-measurement) |
| 14 | Change management, enablement, and user-facing communication (SOPs, runbooks, demos, office hours, objection handling, adoption signal capture) | <!-- needs-research --> | `ai-workflow-specialist` | [`mod-112-change-management-and-enablement`](lessons/mod-112-change-management-and-enablement) |
| 15 | Governance awareness — NIST AI RMF, ISO/IEC 42001, EU AI Act Articles 14 + 50, OWASP LLM Top 10, enterprise AI policy — and governance-gate routing | <!-- needs-research --> | `ai-workflow-specialist` | [`mod-109-workflow-guardrails-and-data-governance`](lessons/mod-109-workflow-guardrails-and-data-governance) |
| 16 | Python + REST API + JSON + YAML + Git engineering-craft basics | <!-- needs-research --> (prereq) | `ai-assisted-software-engineer` (level 20, AI Workforce) | Listed in [`PREREQUISITES.md`](PREREQUISITES.md); not re-taught |
| 17 | Python + LLM SDK fundamentals (OpenAI / Anthropic / Google SDK walkthroughs, basic function calling, basic structured output) | <!-- needs-research --> (prereq) | `llm-application-developer` (level 20, AI Engineering) | Listed in [`PREREQUISITES.md`](PREREQUISITES.md); not re-taught |
| 18 | Deep RAG engineering depth (retrieval strategies, chunking tuning, re-ranking, hybrid search, retrieval eval harness) | <!-- needs-research --> (peer) | `rag-engineer` (peer, level 30, AI Engineering) | Working depth in mod-106; deep RAG engineering linked out |
| 19 | Systematic prompt engineering + prompt A/B at scale + adversarial prompt eval | <!-- needs-research --> (peer) | `prompt-engineer` (peer, level 30, AI Workforce) | Working depth in mod-105; depth linked out |
| 20 | Agent framework engineering depth (custom tools, multi-agent orchestration, state-graph design) | <!-- needs-research --> (peer) | `agentic-ai-engineer` (peer, level 30, AI Engineering) | Working depth in mod-107; framework engineering linked out |
| 21 | AI evaluation engineering depth (eval-harness authorship, judge calibration, eval-gated CI/CD, online eval) | <!-- needs-research --> (peer) | `ai-eval-engineer` (peer, level 30, AI Engineering) | Working depth in mod-108; depth linked out |
| 22 | AI risk engineering (harm modelling, red-teaming, adversarial-ML, enterprise AI risk register) | <!-- needs-research --> (peer) | `ai-risk-engineer` (peer, level 25, AI Governance) | mod-109 routes to this peer; engineering depth linked out |
| 23 | Enterprise AI governance analyst legwork (AI-system inventory, framework crosswalks, impact assessments) | <!-- needs-research --> (lower-level) | `ai-governance-analyst` (level 15, AI Governance) | Assumed as familiarity; linked out |
| 24 | Platform-scale agent infrastructure (building and operating the agent platform itself) | <!-- needs-research --> (higher-level) | `agent-platform-engineer` (level 40, AI Engineering) | Linked out |
| 25 | Team-management scope (hiring, mentoring, performance management of AI-augmented teams) | <!-- needs-research --> (higher-level) | `ai-augmented-team-manager` (level 40, AI Workforce) | Linked out |
| 26 | Enterprise enablement program scope (learning architectures, cross-functional change at program scope) | <!-- needs-research --> (higher-level) | `ai-enablement-lead` (level 45, AI Workforce) | Linked out |

## Emerging themes — below curriculum threshold this cycle

These themes are logged for the next research cycle to monitor. Full details live in [`.aicg/job-requirements.json`](.aicg/job-requirements.json) `emerging_themes_below_threshold`.

| # | Emerging theme | Freq | Current coverage | Recommendation |
|---|---|---|---|---|
| E1 | Model Context Protocol (MCP) as a workflow interoperability layer | <!-- needs-research --> | Named in references; threaded into mod-107 at a configuration-contract level | If the next cycle shows >0.30 explicit demand, promote a dedicated mod-107 exercise on wiring an MCP tool server into a workflow agent and link deeper MCP server authorship to `agentic-ai-engineer` (peer, level 30) |
| E2 | Workflow eval-gated promotion (CI/CD-for-workflows) | <!-- needs-research --> | Threaded into mod-108 and mod-110 at workflow-scope depth | If next cycle shows >0.30, add a mod-110 exercise on promotion gated by Promptfoo / DeepEval baseline without expanding into general eval-platform engineering |
| E3 | Workflow-scope FinOps (per-run cost accounting, model-tier routing, budget guardrails) | <!-- needs-research --> | Threaded into mod-108 (observability) and mod-111 (ROI) | If next cycle shows >0.30, add a mod-108 exercise on cost-attribution dashboard per workflow / per user with Portkey or Helicone |
| E4 | Browser-use and desktop-agent-use frameworks (Browser Use, Playwright-agent, Anthropic Computer Use, OpenAI Operator) as workflow steps | <!-- needs-research --> | Not covered this cycle (experimental as of 2026-12) | Watch. Promote to mod-107 when the frameworks stabilise and demand clears 0.30 |
| E5 | Salesforce Agentforce / Einstein workflow specialist appetite | <!-- needs-research --> | Named in references | If CRM-stack demand clears 0.30 next cycle, add a mod-103 exercise on Agentforce agent with Apex actions + Einstein prompts |

## Salary summary

No verbatim salary evidence this cycle (live postings deferred). Next research cycle must surface **≥8 US postings with a verbatim salary_range** before publishing a single aggregated range. Salary figures from third-party aggregators (Glassdoor averages, Levels.fyi, Payscale) are explicitly **not** acceptable substitutes — the published range must be posting-grounded.

## Posting evidence

No in-window postings sampled this cycle. See the Status section above for the blocker and the next-cycle acceptance criteria.

| # | Employer | Title | Location | Posted | Seniority | Salary (verbatim) |
|---|---|---|---|---|---|---|
| — | <!-- needs-research --> | <!-- needs-research --> | <!-- needs-research --> | <!-- needs-research --> | <!-- needs-research --> | <!-- needs-research --> |

See [`.aicg/job-requirements.json`](.aicg/job-requirements.json) `research_plan` for the discovery plan the next cycle will execute.
