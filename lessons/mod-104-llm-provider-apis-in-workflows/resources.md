# Resources for mod-104-llm-provider-apis-in-workflows

Primary references for each chapter. Links point to official vendor documentation, standards bodies, or primary research repositories. Secondary writing (marketing landing pages, blogs, aggregators) is omitted.

Because this module covers commercial provider APIs whose feature boundaries, model IDs, pricing, and connector coverage shift frequently, each chapter below also notes where to look for the current state of play. Any claim in the chapters that reads as time-sensitive carries a `needs-research` marker and should be re-verified against the primary source before the material is quoted in a hand-off memo.

## Chapter 01 — LLM provider APIs in workflow steps: the landscape

The three-call-style model (platform node / HTTP node / code step), the provider matrix, and the lane boundary to `llm-application-developer` and `agent-platform-engineer` are curriculum-authored for this role. Supporting references:

- Internal `mod-101` — the role-scope and lane-boundary framing used across the module.
- Internal `mod-103` — the platform taxonomy whose LLM nodes this module opens up.
- Governance framing reused across the module: [NIST AI Risk Management Framework 1.0 (AI 100-1)](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf), [NIST AI RMF Generative AI Profile (AI 600-1)](https://airc.nist.gov/AI_RMF_Knowledge_Base/AI_RMF/Uses/GenAI-Profile), [ISO/IEC 42001:2023](https://www.iso.org/standard/81230.html), [Regulation (EU) 2024/1689 (EU AI Act)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj).

## Chapter 02 — Calling OpenAI and Anthropic from workflow steps

### OpenAI

- [OpenAI platform documentation](https://platform.openai.com/docs) — authoritative entry point.
- [OpenAI API reference](https://platform.openai.com/docs/api-reference) — request and response shapes for Chat Completions, Responses, Embeddings, Audio, Images, Files.
- [OpenAI text generation guide](https://developers.openai.com/api/docs/guides/text) — the current OpenAI guide for text generation; OpenAI now recommends the Responses API over the older Chat Completions surface the chapter also references.
- [OpenAI Responses API reference](https://developers.openai.com/api/reference/resources/responses/methods/create/) — request/response shape for the newer, stateful surface the text-generation guide treats as the default for new work.
- [OpenAI structured outputs guide](https://platform.openai.com/docs/guides/structured-outputs) — the `response_format: json_schema` strict-mode feature chapter 05 depends on.
- [OpenAI rate limits](https://platform.openai.com/docs/guides/rate-limits) — tier structure, headers, and retry behaviour.

### Anthropic

- [Anthropic API documentation](https://docs.anthropic.com/) — authoritative entry point.
- [Anthropic Messages API reference](https://docs.anthropic.com/en/api/messages) — request and response shapes.
- [Anthropic tool use guide](https://docs.anthropic.com/en/docs/build-with-claude/tool-use) — the `tool_use` block idiom used across chapters 04 and 05.
- [Anthropic prompt caching](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching) — relevant to cost control in chapter 07.
- [Anthropic versioning and headers](https://docs.anthropic.com/en/api/versioning) — the `anthropic-version` header the chapter cites.

## Chapter 03 — Calling Google Gemini, Azure OpenAI, and AWS Bedrock from workflow steps

### Google Gemini

- [Google Gemini API documentation](https://ai.google.dev/gemini-api/docs) — authoritative reference for the consumer Gemini API.
- [Gemini API reference](https://aistudio.google.com/api-reference) — `generateContent`, `streamGenerateContent`, request/response schema. (The older `ai.google.dev/api` entry point now redirects here.)
- [Vertex AI generative AI documentation](https://cloud.google.com/vertex-ai/generative-ai/docs) — the Google Cloud-side surface for enterprise deployments with IAM-based auth.
- [Vertex AI model garden](https://docs.cloud.google.com/vertex-ai/generative-ai/docs/model-garden/explore-models) — the discovery surface for Gemini and partner models in Vertex AI; the catalogue churns, so pair any quoted model id with a verification timestamp.

### Azure OpenAI

- [Azure OpenAI Service documentation](https://learn.microsoft.com/en-us/azure/ai-services/openai/) — authoritative entry point.
- [Azure OpenAI REST API reference](https://learn.microsoft.com/en-us/azure/ai-services/openai/reference) — endpoint shape, `api-version` parameter, deployment routing.
- [Azure OpenAI authentication](https://learn.microsoft.com/en-us/azure/ai-services/openai/how-to/managed-identity) — API key vs. Entra ID / managed identity choice.
- [Configure Virtual Networks for Azure AI services](https://learn.microsoft.com/en-us/azure/ai-services/cognitive-services-virtual-networks) — Private Endpoint / Private Link setup for Azure OpenAI and other Azure AI services, for workflows that must not egress to public internet. (Microsoft reorganised the Azure OpenAI documentation under Microsoft Foundry; the older `/openai/how-to/use-your-data-securely` slug now redirects to a retired "On Your Data (classic)" page.)

### AWS Bedrock

- [AWS Bedrock documentation](https://docs.aws.amazon.com/bedrock/) — authoritative entry point.
- [AWS Bedrock Runtime API reference](https://docs.aws.amazon.com/bedrock/latest/APIReference/) — `Converse`, `ConverseStream`, `InvokeModel`, `InvokeModelWithResponseStream`.
- [AWS Bedrock Converse API user guide](https://docs.aws.amazon.com/bedrock/latest/userguide/conversation-inference.html) — the unified call shape the chapter recommends by default.
- [AWS Bedrock supported foundation models](https://docs.aws.amazon.com/bedrock/latest/userguide/models-supported.html) — the current model ID catalogue.
- [AWS Bedrock Guardrails](https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html) — the native request-side guardrail layer referenced in `mod-109`.
- [AWS Signature Version 4 (SigV4) specification](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_sigv.html) — the auth protocol every Bedrock call must sign under.
- [AWS PrivateLink for Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/vpc-interface-endpoints.html) — VPC interface endpoints for private networking.

## Chapter 04 — Function calling and tool use at the workflow step

- [OpenAI function calling guide](https://platform.openai.com/docs/guides/function-calling) — tool list shape, `tool_choice`, `tool_calls` in the response.
- [Anthropic tool use guide](https://docs.anthropic.com/en/docs/build-with-claude/tool-use) — `tools` array, `tool_use` and `tool_result` content blocks, the two-step handshake.
- [Google Gemini function calling guide](https://ai.google.dev/gemini-api/docs/function-calling) — `function_declarations`, response shape, parallel calls. <!-- needs-research: confirm Gemini is still using `function_declarations` naming at date of use. -->
- [AWS Bedrock Converse tool use](https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use-inference-call.html) — `toolConfig.tools`, `toolUse` and `toolResult` content blocks. <!-- needs-research: confirm anchor remains current. -->
- [JSON Schema specification](https://json-schema.org/specification.html) — the schema language every tool definition speaks.

## Chapter 05 — Structured output and repair loops at the workflow step

- [OpenAI structured outputs guide](https://platform.openai.com/docs/guides/structured-outputs) — strict JSON-schema enforcement via `response_format`.
- [Anthropic tool use as structured output](https://docs.anthropic.com/en/docs/build-with-claude/tool-use) — the idiomatic shape (define a single tool whose `input_schema` IS the desired output schema).
- [Google Gemini structured output](https://ai.google.dev/gemini-api/docs/structured-output) — `responseSchema` and `responseMimeType`. <!-- needs-research: confirm slug. -->
- [AWS Bedrock Converse tool use](https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use-inference-call.html) — tool-use as structured output.
- [Guardrails AI documentation](https://www.guardrailsai.com/docs) — validator-in-the-loop framework for structured output and semantic validators. <!-- needs-research: current entry-point API (rail definition vs. Guard class) shifts between releases. -->
- [JSON Schema specification](https://json-schema.org/specification.html) — the validation language.

## Chapter 06 — Streaming vs. request-response in workflow steps

- [Server-Sent Events specification](https://html.spec.whatwg.org/multipage/server-sent-events.html) — the protocol OpenAI and Anthropic use for streaming responses.
- [OpenAI streaming guide](https://platform.openai.com/docs/api-reference/streaming) — SSE event format and `[DONE]` terminator.
- [Anthropic streaming](https://docs.anthropic.com/en/api/messages-streaming) — Anthropic's event-type scheme (`message_start`, `content_block_delta`, `message_stop`).
- [Google Gemini `streamGenerateContent`](https://ai.google.dev/api/generate-content#streamGenerateContent) — streamed chunk format. <!-- needs-research: anchor and payload shape. -->
- [AWS Bedrock `ConverseStream`](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_runtime_ConverseStream.html) — AWS event-stream shape.
- Platform streaming posture: cite the platform documentation chosen in `mod-103` chapter-by-chapter. Streaming support in platform LLM nodes changes release to release; mark with `needs-research` when citing.

## Chapter 07 — Model tier selection per workflow step

- [OpenAI models overview](https://platform.openai.com/docs/models) — frontier / mid / small tier lineup, context windows, reasoning vs. non-reasoning variants. <!-- needs-research: lineup and pricing move quarterly. -->
- [OpenAI pricing](https://openai.com/api/pricing/) — authoritative current list prices. <!-- needs-research: always re-verify before quoting. -->
- [Anthropic models](https://docs.anthropic.com/en/docs/about-claude/models) — tier lineup and context windows.
- [Anthropic pricing](https://www.anthropic.com/pricing) — authoritative current list prices. <!-- needs-research. -->
- [Google Gemini models](https://ai.google.dev/gemini-api/docs/models/gemini) — Gemini family and tiering.
- [Google Vertex AI pricing](https://cloud.google.com/vertex-ai/generative-ai/pricing) — Vertex AI Gemini pricing. <!-- needs-research. -->
- [Azure OpenAI pricing](https://azure.microsoft.com/en-us/pricing/details/cognitive-services/openai-service/) — Azure-hosted OpenAI pricing (differs from OpenAI direct).
- [AWS Bedrock pricing](https://aws.amazon.com/bedrock/pricing/) — per-model pricing across Bedrock-hosted families.

Reasoning/non-reasoning distinctions change naming as vendors evolve; the chapter uses "reasoning tier" as a generic label. <!-- needs-research: confirm each provider's current terminology (OpenAI o-series, Anthropic extended thinking, Gemini thinking variants). -->

## Chapter 08 — Vendor-neutral routing with Portkey, LiteLLM, and OpenRouter

- [Portkey documentation](https://docs.portkey.ai/) — gateway, routes, virtual keys, observability.
- [LiteLLM documentation](https://docs.litellm.ai/docs/) — SDK unification layer and proxy server.
- [OpenRouter documentation](https://openrouter.ai/docs) — hosted router and model marketplace.
- Per-router feature coverage (caching, PII redaction, per-tenant rate limiting, cost-shopping) varies; mark feature claims with `needs-research` and cite the vendor's current docs.

## Chapter 09 — REST, webhook, OAuth, and SaaS connectors at the workflow step

### Standards

- [OpenAPI Specification](https://spec.openapis.org/) — OAS 3.1 is the current standard for describing REST APIs the specialist reads from and against.
- [RFC 6749 — OAuth 2.0 Authorization Framework](https://datatracker.ietf.org/doc/html/rfc6749) — Authorization Code and Client Credentials grants the chapter walks.
- [RFC 7636 — PKCE](https://datatracker.ietf.org/doc/html/rfc7636) — Proof Key for Code Exchange, cited for public-client flows.
- [RFC 6750 — Bearer Token Usage](https://datatracker.ietf.org/doc/html/rfc6750) — how access tokens are presented on requests.
- [RFC 9068 — JWT Profile for OAuth 2.0 Access Tokens](https://datatracker.ietf.org/doc/html/rfc9068) — for Entra / Keycloak-style JWT access tokens.

### SaaS API references (the named ten)

- [Slack API](https://api.slack.com/) — Web API, Events API, request signing. In particular [Slack request signing (`X-Slack-Signature`)](https://api.slack.com/authentication/verifying-requests-from-slack).
- [Microsoft Graph documentation](https://learn.microsoft.com/en-us/graph/) — the surface for Microsoft 365 (Outlook, Teams, SharePoint, OneDrive, Calendar).
- [Microsoft Teams developer documentation](https://learn.microsoft.com/en-us/microsoftteams/platform/) — bots, webhooks, adaptive cards.
- [Salesforce Developer documentation](https://developer.salesforce.com/docs/) — REST, Bulk, Streaming APIs, OAuth 2.0 flows.
- [HubSpot API documentation](https://developers.hubspot.com/docs/api/overview) — CRM, Marketing, Service, Automation APIs.
- [ServiceNow REST API documentation](https://developer.servicenow.com/dev.do#!/reference/api) — Table API, scripted REST, inbound email webhooks.
- [Atlassian Jira Cloud REST API](https://developer.atlassian.com/cloud/jira/platform/rest/v3/) — issues, projects, webhooks, OAuth 2.0 (3LO).
- [Notion API documentation](https://developers.notion.com/) — pages, databases, blocks, OAuth 2.0.
- [Asana API documentation](https://developers.asana.com/docs) — tasks, projects, webhooks, OAuth 2.0.
- [Google Workspace developer documentation](https://developers.google.com/workspace) — Gmail, Drive, Docs, Sheets, Calendar.

Connector-specific action coverage (what the platform exposes vs. what the SaaS API offers) varies and changes release to release. When a chapter or exercise claims a specific connector operation exists, re-verify in the platform connector catalogue before quoting.

## Companion repositories in this curriculum

- [`ai-workflow-specialist-solutions`](https://github.com/ai-workforce-curriculum/ai-workflow-specialist-solutions) — reference solutions for exercises and labs across the track.
- Adjacent modules in this track, in order:
    - [`mod-101-ai-workflow-specialist-position-and-foundations`](../mod-101-ai-workflow-specialist-position-and-foundations)
    - [`mod-102-workflow-design-and-process-discovery`](../mod-102-workflow-design-and-process-discovery)
    - [`mod-103-low-code-ai-orchestration-platforms`](../mod-103-low-code-ai-orchestration-platforms)
    - [`mod-105-workflow-prompt-engineering`](../mod-105-workflow-prompt-engineering)
    - [`mod-106-rag-as-a-workflow-step`](../mod-106-rag-as-a-workflow-step)
    - [`mod-107-agent-configuration-in-workflows`](../mod-107-agent-configuration-in-workflows)
    - [`mod-108-workflow-observability-and-evaluation`](../mod-108-workflow-observability-and-evaluation)
    - [`mod-109-workflow-guardrails-and-data-governance`](../mod-109-workflow-guardrails-and-data-governance)
    - [`mod-110-workflow-deployment-and-lifecycle`](../mod-110-workflow-deployment-and-lifecycle)
    - [`mod-111-roi-and-productivity-measurement`](../mod-111-roi-and-productivity-measurement)
    - [`mod-112-change-management-and-enablement`](../mod-112-change-management-and-enablement)

## Lane-boundary roles referenced across the module

- `llm-application-developer` (level 20, AI Engineering family) — SDK fundamentals this curriculum consumes rather than re-teaches.
- `agent-platform-engineer` (level 40, AI Engineering family) — builds the gateways and connector frameworks this curriculum *uses* at chapter 08.
- `applied-ai-engineer` (level 30), `agentic-ai-engineer` (level 30), `ai-risk-engineer` (level 25, peer), `ai-governance-analyst` (level 15) — adjacent roles named where their deliverables meet the specialist's work.
