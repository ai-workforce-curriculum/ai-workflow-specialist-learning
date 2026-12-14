# Calling Google Gemini, Azure OpenAI, and AWS Bedrock from workflow steps

[Chapter 02](02-calling-openai-and-anthropic-from-workflow-steps.md) covered OpenAI (Chat Completions + Responses) and Anthropic (Messages). This chapter covers the three remaining surfaces named in the provider matrix: Google Gemini, Azure OpenAI Service, and AWS Bedrock Runtime. Each adds a wrinkle to the workflow-step pattern — parts-based content on Gemini, deployment-name routing on Azure, SigV4 authentication on Bedrock — that the specialist needs to recognise even when using the platform's connector.

## Motivation: failure modes this chapter prevents

- **Hitting the public Gemini AI Studio endpoint from an enterprise workflow.** The call works; the governance posture does not. Vertex AI Gemini and the consumer Gemini API are two different surfaces with different auth and different data-residency guarantees. Choosing the wrong one by habit is a `mod-109` problem.
- **Treating Azure OpenAI as OpenAI-compatible at the URL.** A specialist copies an OpenAI-direct workflow into an Azure OpenAI environment, discovers the `model` field is ignored, and concludes the connector is broken. The real problem is that Azure routes by **deployment name**, not by model id — the model is attached to a deployment in the Azure portal.
- **Pinning the Azure `api-version` by accident.** The specialist hardcodes whatever api-version shipped with the first version of the connector; Azure deprecates it; the workflow silently starts failing on a schedule the specialist cannot explain.
- **Hand-signing SigV4 inside a code step.** The specialist re-implements AWS request signing because the platform's Generic HTTP node does not know how. The implementation gets the edge cases wrong (path normalisation, chunked encoding) and the request intermittently fails. The right move is the platform's AWS connector or a Lambda front door.
- **Leaking Bedrock credentials.** Static IAM access keys live in a connector forever and rotate by hand. Role assumption via STS (or the platform's IAM-role support) is the right pattern for production workflows.

## Google Gemini — parts-based content and the Studio-vs-Vertex split

Gemini exposes the same generation surface through two front doors:

- **Gemini API (AI Studio).** A consumer API addressable at `https://generativelanguage.googleapis.com/`, authenticated with an AI Studio API key. Fast to set up; limited data-residency and private-networking guarantees. Appropriate for prototypes and non-sensitive workflows.
- **Vertex AI Gemini.** The enterprise front door, addressable at a regional endpoint under `https://{region}-aiplatform.googleapis.com/`, authenticated with Google Cloud IAM (service account JSON key, Workload Identity, or ADC). Supports VPC Service Controls, regional data residency, CMEK, Private Google Access. This is the right default for production workflows in a regulated environment.

The consumer host is `generativelanguage.googleapis.com`; Vertex regional endpoints follow `https://{region}-aiplatform.googleapis.com/v1/projects/{project}/locations/{region}/publishers/google/models/{model}:generateContent`, per the [Vertex AI API reference](https://cloud.google.com/vertex-ai/generative-ai/docs/reference/rest).

The call shape itself is the same: `POST .../models/{model}:generateContent` with a JSON body. The content is **parts-based**: every turn carries an array of parts rather than a single string.

Minimal consumer-Gemini request:

```http
POST /v1beta/models/<model-id>:generateContent?key={{credentials.gemini_api_key}} HTTP/1.1
Host: generativelanguage.googleapis.com
Content-Type: application/json
```

```json
{
  "system_instruction": {
    "parts": [{"text": "You classify tickets by priority."}]
  },
  "contents": [
    {
      "role": "user",
      "parts": [{"text": "The checkout is down."}]
    }
  ],
  "generationConfig": {
    "temperature": 0.2,
    "maxOutputTokens": 200,
    "responseMimeType": "application/json",
    "responseSchema": {
      "type": "OBJECT",
      "required": ["priority"],
      "properties": {
        "priority": {"type": "STRING", "enum": ["high","medium","low"]}
      }
    }
  }
}
```

Three shapes trip up specialists moving from OpenAI/Anthropic:

- The **role** field uses `model`, not `assistant`. A workflow that pre-populates assistant turns with `role: "assistant"` will error.
- Content is a **parts array**. Even text-only turns wrap text in `[{"text": "..."}]`. Image and file inputs come in as additional part types (`inline_data` for inline bytes, `file_data` for URIs to files uploaded to the Gemini Files surface).
- `generationConfig` carries structured-output primitives natively — `responseMimeType: "application/json"` plus `responseSchema`. This is Gemini's first-class alternative to OpenAI `response_format` and Anthropic tool-use. [Chapter 05](05-structured-output-and-repair-loops.md) walks all three in parallel.

Response shape:

```json
{
  "candidates": [
    {
      "content": {
        "role": "model",
        "parts": [{"text": "{\"priority\":\"high\"}"}]
      },
      "finishReason": "STOP"
    }
  ],
  "usageMetadata": {"promptTokenCount": 42, "candidatesTokenCount": 7}
}
```

The downstream step reads `candidates[0].content.parts[0].text`. Note Gemini's own enum values (`STOP`, `MAX_TOKENS`, `SAFETY`, `RECITATION`) on `finishReason` — the specialist's branch logic must speak Google's vocabulary, not OpenAI's.

The Vertex-side call is semantically the same: swap the host to the regional Vertex endpoint, swap the auth from an API key to a `Bearer` OAuth token obtained from Google Cloud IAM, and add the Google Cloud project to the URL path. The request body is the same.

## Azure OpenAI Service — deployment-name routing and API-version pinning

Azure hosts OpenAI models inside the customer's Azure tenant. The call shape looks like OpenAI direct but has three surfaces that break OpenAI-compatibility:

1. **The endpoint is tenant- and deployment-scoped.** The URL encodes the Azure resource name and the deployment name:

   ```
   https://{resource}.openai.azure.com/openai/deployments/{deployment}/chat/completions
   ```

2. **The deployment name is the routing key, not the model id.** In the Azure portal the customer creates a deployment — a named instance of a specific model (say, a GPT-4-class model) with a specific capacity. The call's URL path names the deployment; the `model` field in the request body is ignored (or redundant). Two different deployments can point to the same underlying model and the specialist picks between them by URL.

3. **An `api-version` query parameter is pinned explicitly.** Azure maintains a rolling set of preview and GA API versions and deprecates old ones on a documented schedule. The connector (or the HTTP-node URL) must carry the current `api-version` string.

Azure's [API version lifecycle page](https://learn.microsoft.com/en-us/azure/ai-foundry/openai/api-version-lifecycle) lists the current GA and preview `api-version` strings and their deprecation dates; the specialist pins a specific value and tracks that page. Microsoft has also introduced a dated-version-free v1 endpoint for the latest features.

Minimal request (via the Chat Completions-shaped Azure endpoint):

```http
POST /openai/deployments/{{deployment_name}}/chat/completions?api-version=<api-version> HTTP/1.1
Host: {{resource}}.openai.azure.com
api-key: {{credentials.azure_openai_api_key}}
Content-Type: application/json
```

```json
{
  "messages": [
    {"role": "system", "content": "You classify tickets by priority."},
    {"role": "user",   "content": "The checkout is down."}
  ],
  "temperature": 0.2,
  "max_tokens": 200,
  "response_format": {"type": "json_object"}
}
```

Response shape is OpenAI's — `choices[0].message.content`, `usage.*`, `finish_reason`.

Auth. Azure OpenAI supports two auth shapes:

- **`api-key` header.** The simpler of the two. Appropriate for sandbox and less-regulated workflows.
- **Entra ID bearer token.** `Authorization: Bearer <token>` where the token is minted for a managed identity, service principal, or user via OAuth 2.0 against Entra ID. This is the right default for production workflows because the credential has a lifecycle, scopes, and audit trail in the tenant's identity plane rather than living as an opaque key in the platform's Credentials UI.

Private networking. Azure OpenAI supports **Private Endpoint / Private Link** so the resource is reachable only from the customer's virtual networks and never resolves on the public internet. Workflows that must satisfy a data-residency or no-egress policy configure the connector to call through a Private Endpoint.

## AWS Bedrock Runtime — Converse, InvokeModel, and the SigV4 problem

Bedrock is AWS's managed-model surface. It hosts models from multiple providers (Anthropic Claude, Meta Llama, Mistral, Amazon Nova, Cohere, and others) behind a unified AWS API. Two callable shapes matter at the workflow step:

### The Converse API (strongly recommended as the default)

`POST /model/{modelId}/converse` is the unified, model-agnostic surface. The request shape is the same across every Bedrock-hosted model family:

```http
POST /model/<provider>.<family>/converse HTTP/1.1
Host: bedrock-runtime.{{region}}.amazonaws.com
Authorization: AWS4-HMAC-SHA256 Credential=... SignedHeaders=... Signature=...
X-Amz-Date: ...
Content-Type: application/json
```

```json
{
  "system": [{"text": "You classify tickets by priority."}],
  "messages": [
    {"role": "user", "content": [{"text": "The checkout is down."}]}
  ],
  "inferenceConfig": {
    "temperature": 0.2,
    "maxTokens": 200
  }
}
```

Bedrock rotates model IDs with every family release and ships cross-region inference-profile IDs alongside base IDs; the specialist looks up current strings in the AWS Bedrock supported-foundation-models page before pinning.

Response shape:

```json
{
  "output": {
    "message": {
      "role": "assistant",
      "content": [{"text": "{\"priority\":\"high\"}"}]
    }
  },
  "stopReason": "end_turn",
  "usage": {"inputTokens": 42, "outputTokens": 7, "totalTokens": 49}
}
```

The downstream step reads `output.message.content[0].text`. The shape is close to Anthropic's (array of content blocks) but under AWS's naming.

### The InvokeModel API (older, per-provider body shapes)

`POST /model/{modelId}/invoke` accepts a body whose shape depends on the hosted provider. An Anthropic-hosted-in-Bedrock call wraps an Anthropic-shaped body; a Meta-hosted-in-Bedrock call wraps a Meta-shaped body; and so on. The workflow step has to know which provider lives behind the model id. Converse exists to eliminate this branching — prefer it unless a feature is only available on InvokeModel.

### SigV4 and the workflow-step consequence

Every Bedrock request must be signed with **AWS Signature Version 4**. SigV4 computes a signature over the request method, path, headers, query string, and body using the caller's AWS credentials. Most platform Generic HTTP nodes do NOT natively sign SigV4 — they can send a Bearer token or a basic auth header, but they cannot compute SigV4.

The specialist's options, in order of preference:

1. **Use the platform's AWS connector.** n8n, Make, Power Automate, Zapier, and Workato all ship AWS connectors that handle SigV4. If the platform's connector exposes Bedrock (even indirectly via the AWS SDK integration), use it.
2. **Delegate to a Lambda front door.** Stand up an AWS Lambda behind an API Gateway that signs the Bedrock call internally; the workflow step calls the API Gateway over a normal Bearer/API-key auth. Set-up cost is non-trivial but gives any workflow in the organisation Bedrock access through a single hand-authored contract.
3. **Hand-sign in a code step.** Last resort. Computationally fine (the AWS SDKs or a signing library will handle it) but adds code-step complexity and failure modes. The code-step runtime typically needs the AWS SDK installed — a dependency the platform may or may not support natively.

Credential shape. Static IAM access keys (`access_key_id` + `secret_access_key`) are the simplest but the weakest option. The right default in production is **role assumption via STS** — the platform or the delegated Lambda assumes a role scoped to Bedrock invocations only, with short-lived credentials and an identity trail in CloudTrail. Where the platform supports IAM role attachment directly (self-hosted n8n in an EC2 instance role; Power Automate via Microsoft-managed connector; managed hosting with IAM integration), prefer it.

Bedrock Guardrails are the native, request-side guardrail layer (content filters, PII masking, topic denial, grounding checks) available on both Converse and InvokeModel. They add a `guardrailConfig` block to the request and are the default guardrail primitive for workflows that run on Bedrock. Deeper semantic guardrail coverage lives in `mod-109`.

Private networking. **VPC interface endpoints** (AWS PrivateLink) let a workflow running in a VPC reach Bedrock without public-internet egress. The configuration is on the AWS side; the specialist's role is to confirm the platform can run inside the VPC and route the connector through the private endpoint.

## One semantic operation, three request shapes

The classifier step from [chapter 02](02-calling-openai-and-anthropic-from-workflow-steps.md) rendered against Gemini, Azure OpenAI, and Bedrock.

**Gemini:**

```json
{
  "system_instruction": {"parts": [{"text": "Classify. Return JSON with priority and category."}]},
  "contents": [{"role": "user", "parts": [{"text": "{{ticket.body}}"}]}],
  "generationConfig": {
    "responseMimeType": "application/json",
    "responseSchema": { "type": "OBJECT", "required": ["priority","category"], "properties": { ... } }
  }
}
```

**Azure OpenAI (same body as Chat Completions, routed via deployment name):**

```json
{
  "messages": [
    {"role": "system", "content": "Classify. Return JSON with priority and category."},
    {"role": "user",   "content": "{{ticket.body}}"}
  ],
  "response_format": {
    "type": "json_schema",
    "json_schema": {"name": "classification", "strict": true, "schema": { ... }}
  }
}
```

**Bedrock Converse:**

```json
{
  "system": [{"text": "Classify. Call `emit_classification` with the result."}],
  "messages": [{"role": "user", "content": [{"text": "{{ticket.body}}"}]}],
  "toolConfig": {
    "tools": [{
      "toolSpec": {
        "name": "emit_classification",
        "inputSchema": {"json": {"type": "object", "required": ["priority","category"], "properties": { ... }}}
      }
    }],
    "toolChoice": {"tool": {"name": "emit_classification"}}
  }
}
```

The semantic operation is identical. The shape differences — parts arrays on Gemini, `response_format` on Azure, `toolConfig` on Bedrock — are the vocabulary of each provider's platform.

## The cross-provider pattern

Across all three surfaces, the right pattern at the workflow step is the same as for OpenAI and Anthropic:

- Prefer the platform connector, which brokers auth and translates the shape for you.
- Fall back to a Generic HTTP node only when the connector lags or is missing — and for Bedrock, remember the SigV4 constraint.
- Drop into a code step only when the first two cannot express what the step needs.
- Never hand-roll cloud-provider authentication (SigV4, Google IAM signing, Entra token acquisition) from first principles inside a workflow. If the platform cannot do it and the connector gap is wide, put a proxy service in front, owned by `agent-platform-engineer` (level 40) or `applied-ai-engineer` (level 30). This boundary recurs in [chapter 09](09-rest-webhook-oauth-and-saas-connectors-at-the-workflow-step.md).

## Chapter summary

- Gemini content is **parts-based**; the role field uses `model`; `generationConfig.responseSchema` is the first-class structured-output primitive. Choose between the consumer Gemini API (AI Studio API key) and Vertex AI Gemini (Google Cloud IAM) based on governance posture, not convenience.
- Azure OpenAI routes by **deployment name** in the URL, not by model id in the body; `api-version` is pinned explicitly and evolves; auth is either `api-key` or an Entra ID bearer token (prefer Entra for production); Private Endpoint / Private Link supports no-egress workflows.
- AWS Bedrock Runtime offers the unified **Converse** API (recommended default) and the older **InvokeModel** (per-provider body shapes). Every request is SigV4-signed, which is the biggest workflow-step friction — use the platform's AWS connector or a Lambda front door rather than hand-signing. Role assumption via STS beats static access keys. Bedrock Guardrails add a request-side guardrail layer covered more fully in `mod-109`. VPC interface endpoints give private networking.
- The same semantic classifier call renders three different ways across these providers; the specialist who can read all three can review and defend workflows regardless of where the LLM step landed.
- The right default at the workflow step is always the platform connector; the HTTP node is the connector-gap fallback; the code step is the last resort — and that order of preference does not change across providers.

Next: [chapter 04](04-function-calling-and-tool-use-at-the-workflow-step.md) covers the tool-use handshake across compound workflow steps.
