# Calling OpenAI Responses + Chat Completions and Anthropic Messages from workflow steps

[Chapter 01](01-llm-provider-apis-in-workflow-steps.md) framed the workflow-step mental model and named five provider surfaces the module covers. This chapter goes to depth on the first two: OpenAI (Chat Completions and Responses) and Anthropic (Messages). Together they cover the overwhelming majority of workflow steps a level-25 specialist ships in late 2026, and their call shapes are the vocabulary every platform's LLM node is translating into on your behalf.

The target is the specialist who will *configure* these calls through a platform node, review them through a Generic HTTP node, or paste them into a code step — not the application developer who will build an SDK on top of them. Deep SDK walkthroughs sit with `llm-application-developer` (level 20, AI Engineering) and are called out when they appear.

## Motivation: failure modes this chapter prevents

- **"The connector handled it."** The specialist cannot name which API was called, which model, or what shape came back. When the step misbehaves in production, every diagnosis path routes through the platform's support rather than the provider's.
- **Mismatched expectations between OpenAI Chat Completions and OpenAI Responses.** The two APIs look similar from a platform-node form but produce different output shapes and have different native capabilities. A workflow authored against Chat Completions that is quietly migrated to Responses in a connector update can start returning different fields downstream.
- **Treating Anthropic as a drop-in for OpenAI.** The Messages API puts `system` at the top level, requires `max_tokens`, uses a different authentication header, and can return a `content` array with multiple blocks. A workflow that reads `choices[0].message.content` from Anthropic will silently break.
- **Hand-authoring retry inside the LLM step.** The specialist wraps the HTTP call in retry logic inside a code node, duplicating what the platform's retry policy already does, and ends up with two conflicting backoff schedules. The right pattern is one place of truth per step.
- **Leaking idempotency.** A rerun of a workflow step with side effects produces duplicate work because the step did not pass an idempotency key to the provider. OpenAI and Anthropic both expose idempotency and request identifiers; the specialist must know they exist.

## OpenAI Chat Completions — the broadly supported default

`POST /v1/chat/completions` is OpenAI's older, stateless surface. Every platform connector and every vendor-neutral router supports it. Nothing about the call is implicit: everything the model needs is in the request body, and everything the caller needs is in the response body.

Minimal request:

```http
POST /v1/chat/completions HTTP/1.1
Host: api.openai.com
Authorization: Bearer {{credentials.openai_api_key}}
Content-Type: application/json
```

```json
{
  "model": "<model-id>",
  "messages": [
    {"role": "system", "content": "You classify tickets by priority."},
    {"role": "user",   "content": "The checkout is down."}
  ],
  "temperature": 0.2,
  "max_tokens": 200
}
```

The specialist replaces `<model-id>` with a current OpenAI model name from the provider's pricing page; names rotate across releases, so the id is pinned in the workflow and reviewed on a cadence (see [chapter 07](07-model-tier-selection-per-workflow-step.md)).

Response fields the next workflow step reads:

```json
{
  "id": "chatcmpl-...",
  "choices": [
    {
      "index": 0,
      "message": {"role": "assistant", "content": "{\"priority\":\"high\"}"},
      "finish_reason": "stop"
    }
  ],
  "usage": {"prompt_tokens": 42, "completion_tokens": 7, "total_tokens": 49}
}
```

Three fields matter at the step boundary: `choices[0].message.content` (the generation the downstream node reads), `choices[0].finish_reason` (whether the model stopped naturally, hit `max_tokens`, or triggered a content filter), and `usage` (the token counts that feed chapter 07's cost table and `mod-108`'s cost telemetry).

For structured output, the request adds a `response_format` block. Chapter 05 goes to depth; the shape is:

```json
"response_format": {
  "type": "json_schema",
  "json_schema": {
    "name": "priority",
    "schema": { ... },
    "strict": true
  }
}
```

With `strict: true`, the model's output is constrained to match the schema. Without `strict`, the output is best-effort JSON and a validator step is mandatory.

## OpenAI Responses — the newer, stateful surface

`POST /v1/responses` is OpenAI's newer surface. The important differences from Chat Completions:

- **Stateful by default.** A response can be stored server-side and referenced in subsequent calls with `previous_response_id`, letting the specialist build multi-turn flows without resending the full history on every call. This is especially useful in chat-shaped workflows, where otherwise every step has to carry the growing conversation payload.
- **Built-in tools.** The Responses API exposes OpenAI-hosted tools (web search, file search, computer use) alongside caller-defined tools. A workflow step can include `{"type": "web_search"}` in its `tools` list without the specialist standing up a search service. Chapter 04 revisits the caller-defined-tool case.
- **A slightly different output shape.** The response carries an `output` array whose elements include message content, tool calls, and tool outputs. There is a convenience `output_text` helper that returns the final assistant text; everything else lives in the `output` array.

Minimal request:

```http
POST /v1/responses HTTP/1.1
Host: api.openai.com
Authorization: Bearer {{credentials.openai_api_key}}
Content-Type: application/json
```

```json
{
  "model": "<model-id>",
  "instructions": "You classify tickets by priority.",
  "input": "The checkout is down."
}
```

Platform support for the Responses API lags Chat Completions on most low-code platforms; the specialist confirms connector coverage against the vendor's current release notes before committing to the Responses surface.

The specialist chooses between the two primarily on three factors: connector coverage on the chosen platform (if the platform's node is behind, Chat Completions is often the path of least resistance), whether the workflow benefits from stateful follow-up (chat-shaped workflows, long tool-use chains), and whether the organisation has standardised on one or the other. For a stateless single-shot classifier, either works; for a multi-turn tool-using step, Responses pays off.

## Anthropic Messages — the one Anthropic surface

Anthropic exposes a single modern surface: `POST /v1/messages`. The call shape is similar to Chat Completions but with a handful of differences that bite when a specialist assumes OpenAI-compatibility.

Minimal request:

```http
POST /v1/messages HTTP/1.1
Host: api.anthropic.com
x-api-key: {{credentials.anthropic_api_key}}
anthropic-version: 2023-06-01
Content-Type: application/json
```

`anthropic-version` is a dated string. `2023-06-01` remains valid for existing integrations; new work generally pins to the most recent published version per Anthropic's [versioning guide](https://docs.anthropic.com/en/api/versioning).

```json
{
  "model": "<model-id>",
  "max_tokens": 200,
  "system": "You classify tickets by priority.",
  "messages": [
    {"role": "user", "content": "The checkout is down."}
  ]
}
```

What the specialist must know:

- `system` is a **top-level string**, not an entry in `messages`. A workflow that put the system prompt in the `messages` array (OpenAI-style) will fail or get ignored.
- `max_tokens` is **required**. The platform connector usually sets a default; the HTTP node does not.
- Authentication is `x-api-key`, not `Authorization: Bearer`. Platforms with first-party connectors hide this; HTTP nodes do not.
- The `anthropic-version` header pins the API version. Without it, requests are rejected.

Response fields:

```json
{
  "id": "msg_...",
  "type": "message",
  "role": "assistant",
  "content": [
    {"type": "text", "text": "{\"priority\":\"high\"}"}
  ],
  "model": "<model-id>",
  "stop_reason": "end_turn",
  "usage": {"input_tokens": 42, "output_tokens": 7}
}
```

Two shapes trip up specialists moving from OpenAI: the generation is in `content[0].text`, not `choices[0].message.content`; and `content` is an **array** that can mix multiple blocks — text, tool-use, tool-result — in a single response. A downstream step that reads `content[0].text` without first checking the block type will break the moment the model returns a tool-use block instead. Chapter 04 and chapter 05 both lean on this array shape.

The `stop_reason` field carries one of `end_turn`, `max_tokens`, `stop_sequence`, or `tool_use`. A workflow step that must dispatch tool calls (chapter 04) branches on `stop_reason == "tool_use"`.

## Three call styles, one semantic operation

[Chapter 01](01-llm-provider-apis-in-workflow-steps.md) introduced three call styles. Picking between them for OpenAI and Anthropic specifically:

1. **Platform LLM node** — the right default. The platform stores the credential, applies platform retry, surfaces token usage in its run log, and gives any successor specialist a point-and-click way to understand the step.
2. **Generic HTTP node** — the right call when the platform's connector lags a provider feature (first-class JSON Schema strict mode, newly-GA tool types, the Responses API on a platform that only ships a Chat Completions connector). The specialist writes the body by hand and gets the feature now, at the cost of slightly worse maintainability for a non-developer successor.
3. **Code step with the SDK** — the last resort. Choose only when neither of the first two can express what the step needs — for example, when the specialist genuinely needs the SDK's streaming iterator semantics inside the workflow and the platform connector does not expose them.

An HTTP-node implementation of the same classifier using Anthropic Messages:

```json
{
  "model": "<model-id>",
  "max_tokens": 50,
  "system": "You classify tickets by priority. Reply with JSON only.",
  "messages": [
    {"role": "user", "content": "{{ticket.body}}"}
  ],
  "tools": [{
    "name": "emit_priority",
    "description": "Emit the classification result.",
    "input_schema": {
      "type": "object",
      "required": ["priority"],
      "properties": {"priority": {"type": "string", "enum": ["high","medium","low"]}}
    }
  }],
  "tool_choice": {"type": "tool", "name": "emit_priority"}
}
```

This uses the tool-use idiom as the structured-output mechanism — covered in detail in [chapter 05](05-structured-output-and-repair-loops.md).

## Retry, timeout, rate limits at the step level

Retry at the workflow step is a different object than retry inside an SDK. The SDK's retry decorator is one tool; the workflow platform almost always has its own retry policy on the step. Running both simultaneously produces unpredictable backoff and duplicate side effects. One place of truth per step.

The specialist's rule of thumb:

- If the LLM step is a platform node, let the platform handle retry (configure `max_retries`, backoff, and which HTTP status codes trigger retry on the node itself).
- If the LLM step is a Generic HTTP node, either let the platform's HTTP-node retry policy handle it, or wrap the step in an explicit retry sub-flow that logs each attempt.
- If the LLM step is a code step using the SDK, disable SDK-side retry and let the platform's step-level retry handle it; otherwise you double-count.

Rate-limit handling. Both OpenAI and Anthropic return `429 Too Many Requests` when rate limits are hit. The response carries a `Retry-After` (or provider-specific equivalent) header the retry policy should respect. Platform HTTP nodes usually honour `Retry-After` natively; manually-authored retry logic must read it.

Timeout handling. The platform node has a step-level timeout. If the model takes longer than that budget — common with reasoning-tier models and long outputs (chapter 07) — the step fails and routes to the error branch. Set the step timeout deliberately, not by default; a 30-second default against a 90-second reasoning call is a predictable production incident.

## Idempotency and request IDs

Both providers expose primitives the specialist can use to make reruns safe and support incidents easier to triage.

- **OpenAI** accepts an `Idempotency-Key` header. If the specialist reruns the step with the same key, OpenAI returns the previously-recorded response rather than re-generating. Set the key to a stable hash of the workflow run id plus the step id — that way an accidental platform retry does not double-charge.
- **Anthropic** returns a `request-id` header on every response. When the specialist opens a support ticket about a specific generation, Anthropic can look up the exact request if the id was captured. The platform's run log is the right place for this to land; configure the HTTP node to persist the response headers, not just the body.

## Worked example — one step, three providers

The "classify this support ticket into `priority` and `category`" step rendered three ways. The semantic contract is identical; the request and response shapes differ.

**Chat Completions request body:**

```json
{
  "model": "<small-tier>",
  "messages": [
    {"role": "system", "content": "Classify the ticket. Return JSON with `priority` and `category`."},
    {"role": "user",   "content": "{{ticket.body}}"}
  ],
  "response_format": {
    "type": "json_schema",
    "json_schema": {
      "name": "classification",
      "strict": true,
      "schema": {
        "type": "object",
        "required": ["priority","category"],
        "properties": {
          "priority": {"type":"string","enum":["high","medium","low"]},
          "category": {"type":"string","enum":["billing","shipping","technical","other"]}
        }
      }
    }
  }
}
```

The next step reads `choices[0].message.content` and parses the JSON.

**Responses API request body:**

```json
{
  "model": "<small-tier>",
  "instructions": "Classify the ticket. Return JSON with `priority` and `category`.",
  "input": "{{ticket.body}}",
  "text": {
    "format": {
      "type": "json_schema",
      "name": "classification",
      "strict": true,
      "schema": { ... }
    }
  }
}
```

Under the Responses API, the schema sits inside `text.format` with the same `type: "json_schema"`, `name`, `schema`, and `strict` fields — one level down from the Chat Completions `response_format.json_schema` wrapper (see the [OpenAI structured outputs guide](https://platform.openai.com/docs/guides/structured-outputs)).

The next step reads the `output_text` helper (if the platform exposes it) or walks the `output` array.

**Anthropic Messages request body:**

```json
{
  "model": "<model-id>",
  "max_tokens": 200,
  "system": "Classify the ticket. Call `emit_classification` with the result.",
  "messages": [
    {"role": "user", "content": "{{ticket.body}}"}
  ],
  "tools": [{
    "name": "emit_classification",
    "input_schema": {
      "type": "object",
      "required": ["priority","category"],
      "properties": { ... }
    }
  }],
  "tool_choice": {"type": "tool", "name": "emit_classification"}
}
```

The next step reads the first content block of type `tool_use` and takes its `input` field as the structured classification.

Three shapes, one semantic operation. A specialist who can read all three can review any colleague's workflow regardless of which provider the connector landed on.

## Chapter summary

- OpenAI exposes two surfaces simultaneously: Chat Completions (older, stateless, universally supported) and Responses (newer, stateful, with built-in tools).
- Anthropic exposes a single surface, Messages, with `system` at the top level, mandatory `max_tokens`, `x-api-key` auth, and an `anthropic-version` header.
- Downstream workflow steps read different fields per provider: `choices[0].message.content` for OpenAI Chat Completions, `output_text` or walking `output[]` for Responses, `content[0].text` or a `tool_use` block for Anthropic.
- Prefer the platform LLM node by default; fall to a Generic HTTP node when the connector lags; use a code step with the SDK only when neither suffices (and remember SDK depth is `llm-application-developer`'s lane).
- Pick one place of truth for retry (the platform or the SDK, never both), honour `Retry-After` on 429s, and set step timeouts deliberately — especially for reasoning-tier calls from [chapter 07](07-model-tier-selection-per-workflow-step.md).
- Pass idempotency keys on side-effectful reruns and persist provider request IDs so support tickets can be triaged against specific generations.
- The same semantic operation renders three different ways across these providers; being able to read all three is table stakes for review work.

Next: [chapter 03](03-calling-gemini-azure-openai-and-bedrock-from-workflow-steps.md) covers Google Gemini, Azure OpenAI, and AWS Bedrock Runtime — the three surfaces that each add a wrinkle (parts-based content, deployment-name routing, SigV4) to the workflow-step pattern.
