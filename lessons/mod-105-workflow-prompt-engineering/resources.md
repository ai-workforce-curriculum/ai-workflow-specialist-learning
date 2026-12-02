# Resources for mod-105-workflow-prompt-engineering

Primary references for each chapter. Links point to official vendor documentation, standards bodies, or primary research repositories. Secondary writing (marketing landing pages, blogs, aggregators) is omitted.

Because this module covers prompt-engineering guidance that vendors ship, revise, and reorganise on a near-monthly cadence — individual sub-pages are renamed, consolidated, or moved between the "guide" and "cookbook" surfaces — every URL cited here should be re-verified against the live documentation before being quoted in a hand-off memo, review comment, or externally visible artefact. Any claim in the chapters that reads as time-sensitive carries a `needs-research` marker. Treat the marker as a required pre-flight check, not an optional one, for anything that will leave the specialist's own workspace.

## Chapter 01 — Workflow prompts: the landscape

The "prompt as a maintained workflow artefact" framing, the operator-prompt vs. research-prompt distinction, and the lane boundary between the workflow specialist and the `prompt-engineer` are curriculum-authored for this role. Supporting references:

- Internal `mod-101` — the role-scope and lane-boundary framing used across the track.
- Internal `mod-103` — the platform taxonomy whose Prompt / LLM nodes this module tunes.
- Internal `mod-104` — the LLM-call primitives (Chat Completions, Messages, Converse, `generateContent`) this module writes prompts into.
- [Anthropic prompt engineering overview](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview) — vendor entry point for the techniques cited across chapters 02 to 06.
- [OpenAI prompt engineering guide](https://platform.openai.com/docs/guides/prompt-engineering) — OpenAI's current prompt-engineering guide. <!-- needs-research: OpenAI has moved this surface between `/docs/guides/prompt-engineering`, `/docs/guides/text-generation`, and cookbook pages; confirm slug at date of use. -->
- [Google Gemini prompting strategies](https://ai.google.dev/gemini-api/docs/prompting-strategies) — Gemini's prompting guidance.

## Chapter 02 — Role, task, context, constraints, format: the workflow prompt skeleton

- [Anthropic prompt engineering overview](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview) — hub page that links out to each technique sub-page below.
- [Anthropic "be clear and direct"](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/be-clear-and-direct) <!-- needs-research: confirm this exact slug; Anthropic has renamed individual technique pages between docs releases. -->
- [Anthropic "give Claude a role (system prompts)"](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/system-prompts) <!-- needs-research: confirm slug; "assign a role" and "system prompts" have appeared as alternate titles. -->
- [Anthropic "use XML tags"](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/use-xml-tags) <!-- needs-research: confirm slug. -->
- [OpenAI prompt engineering guide](https://platform.openai.com/docs/guides/prompt-engineering) — the "write clear instructions" section is the direct counterpart to Anthropic's "be clear and direct" guidance. <!-- needs-research: section anchor within the guide. -->
- [Anthropic Messages API reference](https://docs.anthropic.com/en/api/messages) — `system` field shape, which the skeleton's role block compiles to.
- [OpenAI Chat Completions API reference](https://platform.openai.com/docs/api-reference/chat) — `messages[].role` enum (`system`, `user`, `assistant`, `tool`) that the skeleton's role block compiles to.

## Chapter 03 — Prompt chains: pre-process, extract, validate, post-process

- [Anthropic "chain complex prompts"](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/chain-prompts) — Anthropic's prompt-chaining pattern. <!-- needs-research: confirm this slug remains current; Anthropic has shipped and renamed chaining pages more than once. If the page has moved, cite the current parent and mark the citation. -->
- [OpenAI prompt engineering guide](https://platform.openai.com/docs/guides/prompt-engineering) — the "split complex tasks into simpler subtasks" section. <!-- needs-research: section anchor. -->
- Internal `mod-104` chapter 05 — structured output and repair loops; chain steps that emit JSON reuse that validate-and-repair pattern directly.
- Internal `mod-108` — observability for chains (per-step latency, cost, and failure-rate tracing) lives in the observability module, not here.
- [Guardrails AI documentation](https://www.guardrailsai.com/docs) — validator-in-the-loop framework for inserting a validate step into a chain. <!-- needs-research: current entry-point API (rail XML definition vs. `Guard` class) varies between releases. -->
- [JSON Schema specification](https://json-schema.org/specification.html) — schema language used by the validate step in every JSON-emitting chain.

## Chapter 04 — Context packing and prompt templates

- [Anthropic models overview](https://docs.anthropic.com/en/docs/about-claude/models) — per-model context-window limits that constrain how much the pack-context step can fit. <!-- needs-research: context windows and supported model IDs change quarterly. -->
- [Anthropic prompt caching](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching) — long, stable prefixes (role block, policy extract, exemplars) are candidates for cache-point placement, which directly affects the cost of the context-packing design.
- [OpenAI models overview](https://platform.openai.com/docs/models) — per-model context-window and token-limit catalogue. <!-- needs-research: model lineup and context windows change quarterly. -->
- [OWASP Top 10 for LLMs (2025)](https://genai.owasp.org/llm-top-10/) — authoritative taxonomy for the injection-hygiene section of this chapter; LLM01 Prompt Injection is the entry the chapter anchors to.
- [NIST AI RMF Generative AI Profile (AI 600-1)](https://airc.nist.gov/AI_RMF_Knowledge_Base/AI_RMF/Uses/GenAI-Profile) — governance framing for the prompt-and-context hygiene controls the specialist is accountable for at this altitude.

## Chapter 05 — Few-shot and structured-output prompts

- [Anthropic "use examples (multishot prompting)"](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/multishot-prompting) <!-- needs-research: confirm slug; Anthropic has used both "use examples" and "multishot prompting" as page titles. -->
- [OpenAI prompt engineering guide](https://platform.openai.com/docs/guides/prompt-engineering) — the "provide examples" section. <!-- needs-research: section anchor. -->
- [Anthropic tool use guide](https://docs.anthropic.com/en/docs/build-with-claude/tool-use) — the idiomatic shape for structured output on Anthropic (define a single tool whose `input_schema` is the desired output schema).
- [OpenAI structured outputs guide](https://platform.openai.com/docs/guides/structured-outputs) — `response_format: json_schema` strict-mode schema enforcement.
- [Google Gemini structured output](https://ai.google.dev/gemini-api/docs/structured-output) — `responseSchema` and `responseMimeType`. <!-- needs-research: confirm slug. -->
- [Google Gemini function calling](https://ai.google.dev/gemini-api/docs/function-calling) — `function_declarations` surface, the Gemini counterpart to tool use for structured output.
- [AWS Bedrock Converse tool use](https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use-inference-call.html) — `toolConfig.tools`, `toolUse` and `toolResult` content blocks; the Bedrock-neutral path to structured output. <!-- needs-research: confirm anchor. -->
- [JSON Schema specification](https://json-schema.org/specification.html) — the schema language every structured-output surface speaks.

## Chapter 06 — Chain-of-thought and self-check prompts with a fallback path

- [Anthropic "let Claude think (chain-of-thought)"](https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/chain-of-thought) <!-- needs-research: confirm slug; Anthropic has shipped this under both "let Claude think" and "chain-of-thought". -->
- [Anthropic extended thinking](https://docs.anthropic.com/en/docs/build-with-claude/extended-thinking) <!-- needs-research: confirm slug and current model-family support. -->
- [OpenAI reasoning models guide](https://platform.openai.com/docs/guides/reasoning) — the o-series reasoning-model surface, including `reasoning_effort` controls. <!-- needs-research: confirm slug and current parameter names. -->
- Google Gemini thinking variants — cite the current Gemini thinking-model documentation under [Google Gemini API documentation](https://ai.google.dev/gemini-api/docs). <!-- needs-research: confirm exact page and model-ID naming at date of use. -->
- Research anchors — cite but do not quote metrics without re-reading the papers:
    - Wei et al. 2022, [Chain-of-Thought Prompting Elicits Reasoning in Large Language Models](https://arxiv.org/abs/2201.11903).
    - Madaan et al. 2023, [Self-Refine: Iterative Refinement with Self-Feedback](https://arxiv.org/abs/2303.17651).
- [Guardrails AI documentation](https://www.guardrailsai.com/docs) — validator-in-the-loop framework for the self-check and fallback-path step. <!-- needs-research: current entry-point API. -->

## Chapter 07 — Prompt versioning and the change log

### Platform-native prompt management

- [Microsoft Copilot Studio documentation](https://learn.microsoft.com/en-us/microsoft-copilot-studio/) — managed prompt actions and prompt library. <!-- needs-research: confirm current Microsoft Learn page for managed prompt actions; Microsoft has moved this surface between Power Platform and Copilot Studio documentation. -->
- [Microsoft Power Automate AI Builder prompts](https://learn.microsoft.com/en-us/ai-builder/prompts-overview) — prompt gallery and prompt-builder. <!-- needs-research: confirm slug and current product naming. -->
- [n8n documentation](https://docs.n8n.io/) — workflow versioning, environments, and the AI / Prompt nodes. <!-- needs-research: confirm current path to the versioning and AI-node pages. -->
- [Zapier AI Actions documentation](https://help.zapier.com/hc/en-us/sections/17452693262349-AI-Actions) — AI Actions and prompt management. <!-- needs-research: confirm slug and current Zapier naming. -->
- [Make scenario versioning documentation](https://www.make.com/en/help/scenarios/scenario-versioning) — scenario version history and rollback. <!-- needs-research: confirm slug. -->

### Prompt-ops tooling at the `prompt-engineer` boundary

- [LangSmith documentation](https://docs.smith.langchain.com/) — prompt hub, evaluations, tracing. <!-- needs-research: specific feature claims (prompt-hub versioning, evaluator catalogue) change release to release. -->
- [Langfuse documentation](https://langfuse.com/docs) — prompt management, versions, and A/B evaluation. <!-- needs-research. -->
- [Humanloop documentation](https://humanloop.com/docs) — prompt deployment, evaluation, and change-log surface. <!-- needs-research. -->
- [Promptfoo documentation](https://www.promptfoo.dev/docs/intro) — offline prompt evaluation harness. <!-- needs-research. -->
- [PromptLayer documentation](https://docs.promptlayer.com/) — prompt registry, versioning, logging. <!-- needs-research. -->

The workflow specialist uses these tools when the organisation already operates them; the specialist does not stand them up. The `prompt-engineer` role (see the lane-boundary section below) owns the enterprise-wide library, evaluation framework, and adversarial testing programme.

## Standards and specifications

Governance and interoperability references reused across the module:

- [NIST AI Risk Management Framework 1.0 (AI 100-1)](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf) — the baseline AI RMF; Govern, Map, Measure, Manage functions.
- [NIST AI RMF Generative AI Profile (AI 600-1)](https://airc.nist.gov/AI_RMF_Knowledge_Base/AI_RMF/Uses/GenAI-Profile) — GenAI-specific profile; the frame used for prompt-hygiene and change-log controls at this altitude.
- [ISO/IEC 42001:2023 — AI management systems](https://www.iso.org/standard/81230.html) — AIMS standard; the change-log and versioning practice in chapter 07 aligns to its documentation requirements.
- [Regulation (EU) 2024/1689 (EU AI Act)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) — transparency and documentation obligations that apply when prompts materially shape a high-risk system output.
- [OWASP Top 10 for LLMs (2025)](https://genai.owasp.org/llm-top-10/) — authoritative taxonomy; LLM01 Prompt Injection is the entry the context-packing hygiene chapter anchors to.
- [JSON Schema specification](https://json-schema.org/specification.html) — the schema language every structured-output and validate-step contract speaks.

## Companion repositories in this curriculum

- [`ai-workflow-specialist-solutions`](https://github.com/ai-workforce-curriculum/ai-workflow-specialist-solutions) — reference solutions for exercises and labs across the track.
- Adjacent modules in this track, in order:
    - [`mod-101-ai-workflow-specialist-position-and-foundations`](../mod-101-ai-workflow-specialist-position-and-foundations)
    - [`mod-102-workflow-design-and-process-discovery`](../mod-102-workflow-design-and-process-discovery)
    - [`mod-103-low-code-ai-orchestration-platforms`](../mod-103-low-code-ai-orchestration-platforms)
    - [`mod-104-llm-provider-apis-in-workflows`](../mod-104-llm-provider-apis-in-workflows)
    - [`mod-105-workflow-prompt-engineering`](./README.md)
    - [`mod-106-rag-as-a-workflow-step`](../mod-106-rag-as-a-workflow-step)
    - [`mod-107-agent-configuration-in-workflows`](../mod-107-agent-configuration-in-workflows)
    - [`mod-108-workflow-observability-and-evaluation`](../mod-108-workflow-observability-and-evaluation)
    - [`mod-109-workflow-guardrails-and-data-governance`](../mod-109-workflow-guardrails-and-data-governance)
    - [`mod-110-workflow-deployment-and-lifecycle`](../mod-110-workflow-deployment-and-lifecycle)
    - [`mod-111-roi-and-productivity-measurement`](../mod-111-roi-and-productivity-measurement)
    - [`mod-112-change-management-and-enablement`](../mod-112-change-management-and-enablement)

## Lane-boundary roles referenced across the module

- `prompt-engineer` (level 30, AI Workforce family) — owns the enterprise prompt library, A/B evaluation framework, adversarial evaluation, and red-teaming programme. The specialist consumes and reuses artefacts from this role rather than producing them.
- `llm-application-developer` (level 20, AI Engineering family) — SDK primitives (Chat Completions, Messages, Converse, `generateContent`) this module writes prompts into rather than re-teaches.
- `applied-ai-engineer` (level 30), `agentic-ai-engineer` (level 30), `ai-risk-engineer` (level 25, peer), `ai-governance-analyst` (level 15) — adjacent roles named where their deliverables meet the specialist's work (eval harnesses, agent-loop prompts, risk-tier approval, policy and audit evidence).
