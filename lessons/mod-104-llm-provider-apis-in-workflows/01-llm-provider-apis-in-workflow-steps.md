# LLM provider APIs in workflow steps — the landscape

By the end of [`mod-103`](../mod-103-low-code-ai-orchestration-platforms) you had an orchestration platform picked and a working AI workflow shipped on it. The LLM call inside that workflow was configured through a form: provider, model, prompt, maybe a temperature slider. Everything else — request shape, auth, retry, structured output, tool use, streaming, tier selection — was abstracted behind the platform's node. That abstraction is useful right up until the first production incident, at which point the specialist needs to know what the node was actually doing. This chapter is where the black box opens.

The rest of the module teaches the concrete contract of each provider's API and how to reason about the choices the platform's LLM node is making on your behalf. Subsequent modules inherit this foundation: [`mod-105`](../mod-105-workflow-prompt-engineering) tunes the prompt, [`mod-106`](../mod-106-rag-as-a-workflow-step) adds retrieval before the step, [`mod-107`](../mod-107-agent-configuration-in-workflows) extends the tool-use pattern from chapter 04 into a full agent loop, [`mod-108`](../mod-108-workflow-observability-and-evaluation) instruments it, [`mod-109`](../mod-109-workflow-guardrails-and-data-governance) adds semantic guardrails on top of the structural ones in chapter 05.

## Motivation: failure modes this chapter prevents

A specialist who has never opened the black box lands in one of these failure modes within a few weeks of a workflow going live:

- **Picking a provider by habit, not by fit.** The workflow ends up on whichever provider the platform's LLM node defaults to, and the specialist cannot articulate why a different provider might have been a better call. Cost, latency, data residency, native tool-use ergonomics, and governance posture all differ per provider; choosing on autopilot throws away the lever.
- **Treating "the LLM returned something" as "the LLM returned the right thing".** The downstream step reads a string field and breaks when the model's output drifts from the implicit contract the specialist assumed. The fix is structured output and a repair loop (chapter 05), but the specialist has to know both exist.
- **Reimplementing auth that the platform already brokers.** A specialist who does not know what the connector is doing with OAuth re-authors it from first principles in a Code node and produces a less-safe version of what the platform already offered. Chapter 09 is the antidote; chapter 01 names the anti-pattern.
- **Climbing to the wrong lane.** A specialist faced with "we need streaming across every step" or "we need a vendor-neutral gateway across the org" tries to build it in the workflow platform. That is `agent-platform-engineer` (level 40) work. Chapter 08 teaches the specialist how to USE routers; it does not pretend the specialist builds them.
- **Paying frontier-tier pricing for a classification step.** The workflow runs on the biggest model the organisation licenses because "quality". Nine out of ten steps did not need that model. Chapter 07 teaches per-step tier selection; this chapter sets up the vocabulary.

## The workflow-step mental model

A workflow step that calls an LLM is NOT the same object as an SDK application that calls an LLM. The step is one node in a graph. Everything upstream of the step (the trigger, prior transformations, prior retrievals) and everything downstream of it (branching, side effects, logging) is the platform's responsibility. The step's job is narrow: accept the previous node's output, make a provider call, and produce an output the next node can read.

Three call styles cover almost every case a specialist actually uses in practice:

1. **Platform-provided LLM node.** The specialist fills in a form: provider, model, prompt template, maybe tools and response format. The platform handles the HTTP, auth, retry, and parsing. Examples: the n8n LLM nodes (OpenAI, Anthropic, AI Agent, AI Chain), Zapier AI Actions, Make's OpenAI and Anthropic modules, Power Automate AI Builder's GPT prompt action, Copilot Studio's prompt actions.
2. **Generic HTTP node.** The specialist writes the HTTP method, URL, headers, and body by hand. The provider sees a vanilla POST with an API key. This is the fallback when the platform does not have a first-party connector for the provider — or when the first-party connector is behind the latest API feature by one release.
3. **Code step with the provider SDK.** The specialist drops into the platform's code-step runtime (n8n's Code node, Make's custom function, Zapier's Code by Zapier, Power Automate's Office Scripts or Python actions where available) and uses the provider's official SDK. This is the last resort — it moves the step toward "an application that happens to run inside a workflow". Deep SDK authoring sits with `llm-application-developer` (level 20, AI Engineering), not with this role; see the lane boundary below.

The important point is that the three styles are not interchangeable positions on a maturity curve. They are three legitimate shapes with different trade-offs. Platform nodes give the fastest time-to-ship and the cleanest audit story (because the platform handles credentials). Generic HTTP nodes give access to the newest provider features before the connector catches up. Code steps give maximum expressiveness and the weakest governance posture — they are the hardest to review, the easiest place to accidentally paste a secret, and the hardest for a non-developer successor to maintain.

## The provider matrix

Five provider surfaces are covered across the module. Every workflow a level-25 specialist is likely to ship in late 2026 hits at least one of these.

### OpenAI — Chat Completions and Responses

OpenAI maintains two LLM surfaces at the same time. The **Chat Completions API** (`POST /v1/chat/completions`) is the older, stateless surface — broadly supported by every platform connector and every third-party router. A request is a `messages` array (system, user, assistant turns), a `model`, and a small set of sampling parameters; the response is a `choices` array whose first element carries the assistant's reply. The **Responses API** (`POST /v1/responses`) is the newer surface. It is stateful (a response can be stored server-side and referenced in follow-up calls with `previous_response_id`), supports built-in tools (web search, file search, computer use) alongside caller-defined tools, and has a slightly different output shape. Platforms adopt the Responses API at different speeds. <!-- needs-research: confirm which of n8n, Zapier, Make, Power Automate, Copilot Studio have first-party Responses-API connectors at parity with their Chat Completions connectors at date of use. --> Chapter 02 shows both.

### Anthropic — Messages

Anthropic exposes a single modern surface: the **Messages API** (`POST /v1/messages`). A request is a top-level `system` string plus a `messages` array of role/content blocks; a response is a `content` array that can mix text blocks with `tool_use` blocks. Tool use is first-class and well-shaped. `max_tokens` is a required field and the `anthropic-version` header pins the API version. Chapter 02 covers it alongside OpenAI; chapter 04 leans on its tool-use idiom; chapter 05 uses the `tool_use` block as the idiomatic structured-output mechanism.

### Google Gemini

The Gemini API exposes `models/{model}:generateContent` as its main surface. Content is parts-based — each turn is an array of parts that can be text, inline data (base64-encoded bytes), or file references. The role field uses `model` where OpenAI and Anthropic use `assistant`. `generationConfig` carries temperature, `maxOutputTokens`, `responseMimeType`, and `responseSchema` (Gemini's first-class structured output). There is a split between the consumer **Gemini API** (AI Studio API key) and **Vertex AI Gemini** (Google Cloud IAM, service account, VPC-aware). Chapter 03 shows the call shape. <!-- needs-research: confirm current endpoint paths and SDK method names across the Gemini API / Vertex AI Gemini split; Google has re-organised this surface more than once. -->

### Azure OpenAI Service

Azure OpenAI hosts OpenAI models inside a customer's Azure tenant. The call shape is *nearly* the OpenAI shape but with three differences that trip up specialists who assume OpenAI compatibility. First, the endpoint is tenant- and deployment-specific: `https://{resource}.openai.azure.com/openai/deployments/{deployment}/chat/completions`. Second, the **deployment name** routes to a model you provisioned in the Azure portal — the model id is NOT in the URL or body the way it is for OpenAI direct. Third, an `api-version` query parameter is pinned explicitly, and Azure continues to publish new preview versions. Auth is either an `api-key` header or an Entra ID bearer token (managed identity, service principal). Chapter 03 shows the call shape.

### AWS Bedrock Runtime

Bedrock hosts models from multiple providers (Anthropic, Meta, Mistral, Amazon, Cohere, and others) behind a unified AWS API. There are two callable shapes: the **Converse API** (`POST /model/{modelId}/converse`) is model-agnostic and strongly recommended for workflow steps because its request and response shape stays the same across model families; the older **InvokeModel API** accepts per-provider body shapes (an Anthropic-shaped body inside the AWS envelope, a Meta-shaped body inside the AWS envelope, and so on). The sharp edge for workflow steps is **SigV4 authentication** — most platform HTTP nodes do not natively sign SigV4 requests, so the specialist either uses the platform's AWS connector (n8n's AWS nodes, Make's AWS modules, Power Automate's Amazon connector, Workato's AWS connectors), or delegates to an AWS Lambda / API Gateway front door. Chapter 03 goes deeper.

## Auth model per provider at the workflow step

At the workflow-step level, the specialist is choosing what credential the platform stores — not implementing the authentication protocol. Knowing what the platform is storing matters for `mod-109` governance.

| Provider | Credential the platform holds |
|---|---|
| OpenAI direct | Bearer API key (`Authorization: Bearer sk-…`) |
| Anthropic direct | API key in the `x-api-key` header |
| Google Gemini (AI Studio) | API key as query parameter or header |
| Google Vertex AI Gemini | Google Cloud service account (JSON key or Workload Identity) |
| Azure OpenAI | Either an `api-key` header or an Entra ID OAuth token (managed identity / service principal) |
| AWS Bedrock Runtime | AWS access key + secret (static IAM user) or role assumption via STS |

Static API keys are the common case and the dominant risk surface. Every added platform credential is one more thing to rotate and one more thing that can leak. Cloud-provider credentials (Azure Entra, AWS IAM, GCP service accounts) carry a heavier onboarding cost but give the governance team a real identity to attach audit, scope-minimisation, and lifecycle controls to — that is the direction a regulated workflow should go even if the platform natively supports an API-key shortcut.

## The lane boundary: what this module assumes and what it defers

This module is explicit about two boundaries that are easy to blur in practice.

- **SDK fundamentals are `llm-application-developer` territory (level 20, AI Engineering family).** Installing a provider's Python or TypeScript SDK, instantiating a client, iterating over a stream at the SDK level, authoring retry decorators, and composing SDK calls into a standalone application are the work of `llm-application-developer`. This module *consumes* that work — it assumes the learner either uses the platform's connector (no SDK needed) or drops a short snippet into a code step without pretending to re-teach the SDK from scratch.
- **Building the gateway that abstracts providers at scale is `agent-platform-engineer` territory (level 40).** Chapter 08 teaches the specialist to USE vendor-neutral routers (Portkey, LiteLLM, OpenRouter). It does not teach the specialist to build one. When the organisation's need is "a single internal LLM gateway owned by platform engineering", the hand-off is to `agent-platform-engineer`, not an elaborated workflow.

Peer roles near this boundary: `applied-ai-engineer` (level 30) builds bespoke AI applications that are not orchestration-platform-shaped; `agentic-ai-engineer` (level 30) builds agent frameworks that specialists might deploy inside a workflow; `ai-augmented-analyst` and `ai-augmented-consultant` are the business-side partners who often co-own the workflow once it is live.

## Worked example: one classifier, three call styles

Consider a single workflow step that classifies an incoming support ticket as `high`, `medium`, or `low` priority. The same semantic operation renders three ways.

**Platform node (conceptual).** The specialist picks the platform's OpenAI node (or equivalent), sets the model to a small/fast tier, drops a prompt template into the Prompt field that references the previous node's `{{ticket.body}}` field, and sets response format to a JSON schema with a single `priority` enum. Credentials come from the platform Credentials UI — no API key appears in the workflow definition.

**Generic HTTP node (concrete).** The specialist authors the HTTP call by hand. Against OpenAI Chat Completions, the request body looks like this:

```http
POST /v1/chat/completions HTTP/1.1
Host: api.openai.com
Authorization: Bearer {{credentials.openai_api_key}}
Content-Type: application/json
```

```json
{
  "model": "<small-tier>",
  "messages": [
    {"role": "system", "content": "You classify support tickets as high, medium, or low priority. Reply with JSON."},
    {"role": "user",   "content": "{{ticket.body}}"}
  ],
  "response_format": {
    "type": "json_schema",
    "json_schema": {
      "name": "priority",
      "schema": {
        "type": "object",
        "required": ["priority"],
        "properties": {"priority": {"type": "string", "enum": ["high","medium","low"]}}
      },
      "strict": true
    }
  }
}
```

<!-- needs-research: the exact model id for the small/fast tier changes with each OpenAI family release; the specialist pins the current id and marks a review cadence. -->

The response's `choices[0].message.content` is a JSON string that the next workflow node parses into the `priority` field.

**Code step (conceptual).** The specialist drops into a platform code node and calls the SDK:

```python
# Inside a platform code step (n8n Code, Make custom function, etc.).
# SDK walkthrough itself is llm-application-developer territory (level 20) — this is a workflow step
# that happens to use the SDK because the platform connector does not yet expose the needed feature.
response = client.chat.completions.create(
    model="<small-tier>",
    messages=[
        {"role": "system", "content": "You classify..."},
        {"role": "user",   "content": input_data["ticket"]["body"]},
    ],
    response_format={"type": "json_schema", "json_schema": {...}},
)
return {"priority": json.loads(response.choices[0].message.content)["priority"]}
```

All three styles produce the same semantic output. The platform node is the right default; the HTTP node is right when the connector lags a provider feature; the code step is the right answer when neither of the first two can express what the step needs — and it is the wrong answer any other time.

## Chapter preview

The remaining chapters go to depth on each primitive this chapter named.

| Chapter | Topic | Primitive |
|---|---|---|
| [02](02-calling-openai-and-anthropic-from-workflow-steps.md) | OpenAI Chat Completions + Responses, Anthropic Messages | Provider call shape (OpenAI, Anthropic) |
| [03](03-calling-gemini-azure-openai-and-bedrock-from-workflow-steps.md) | Google Gemini, Azure OpenAI, AWS Bedrock Runtime | Provider call shape (Google, Azure, AWS) |
| [04](04-function-calling-and-tool-use-at-the-workflow-step.md) | Function calling / tool use | Compound-step tool-use handshake |
| [05](05-structured-output-and-repair-loops.md) | Structured output + repair loops | JSON-schema validator-in-the-loop |
| [06](06-streaming-vs-request-response-in-workflow-steps.md) | Streaming vs. buffered | Latency vs. graph-node semantics |
| [07](07-model-tier-selection-per-workflow-step.md) | Model tier selection per step | Cost × latency × quality dial |
| [08](08-vendor-neutral-routing-portkey-litellm-openrouter.md) | Vendor-neutral routing | Portkey, LiteLLM, OpenRouter |
| [09](09-rest-webhook-oauth-and-saas-connectors-at-the-workflow-step.md) | REST, webhook, OAuth, SaaS connectors | Everything the workflow talks to around the LLM step |

## Chapter summary

- A workflow step that calls an LLM is a graph node, not an application; its job ends where the next node begins.
- Three call styles cover almost every case: platform LLM node (default), Generic HTTP node (connector gap), code step (last resort).
- The module covers five provider surfaces: OpenAI Chat Completions + Responses, Anthropic Messages, Google Gemini (consumer + Vertex), Azure OpenAI, AWS Bedrock Runtime (Converse + InvokeModel).
- Auth models vary — bearer keys for OpenAI/Anthropic/Gemini, deployment-plus-key-or-Entra for Azure, SigV4 or platform AWS connector for Bedrock, service account for Vertex — and every added credential is a governance surface.
- SDK walkthroughs sit with `llm-application-developer` (level 20); building the gateway sits with `agent-platform-engineer` (level 40); this module uses both abstractions but builds neither.
- Everything downstream in the track (prompt engineering, RAG, agents, observability, guardrails, deployment, ROI) inherits from the primitives this chapter names.
