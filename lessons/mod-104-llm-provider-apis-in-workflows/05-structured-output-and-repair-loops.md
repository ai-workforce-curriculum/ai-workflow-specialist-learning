# Structured output and repair loops at the workflow step

[Chapter 04](04-function-calling-and-tool-use-at-the-workflow-step.md) taught the compound-step tool-use pattern. This chapter turns the same mechanics inward: every LLM step in a workflow should emit a **schema-valid JSON object** that the next step reads field-by-field. The alternative — passing free-form prose between nodes — is the single biggest source of brittle AI workflows in production. If this chapter sticks, your workflows become observable, debuggable, and (crucially) possible to review.

Structured output is also the easiest surface for an entire separate failure mode: the LLM returns something that *looks* like JSON but does not match the declared schema. The second half of the chapter covers the **repair loop** that catches those failures and gives the model a bounded chance to correct them. **Guardrails AI** is one way to implement the loop without hand-authoring it.

## Motivation: failure modes this chapter prevents

- **Downstream nodes read the wrong field.** The LLM step returns prose; the next node does a brittle regex on the prose; the regex breaks the moment the model phrases its answer differently. The fix is a schema, not a better regex.
- **Silent truncation.** The schema is big; the model hits `max_tokens` before closing the JSON; the downstream node receives a malformed string. Without a validator, the workflow proceeds with garbage.
- **Unvalidated output flowing to a side-effectful step.** A write to the ERP is parameterised by a field the LLM produced and did not validate. The write fails, succeeds-with-garbage, or (worst) partially succeeds.
- **Infinite repair loops.** The specialist wires a repair step but forgets to bound its retries. The workflow spins forever when the model cannot satisfy the schema.
- **Semantic validators dressed up as structural ones.** The specialist tries to catch "the answer is wrong" in the structural validator and ends up with a schema the LLM cannot satisfy because the content is opinion-dependent. Semantic validation (PII, toxicity, policy, factuality) is a different surface, covered in `mod-109`.

## Why structured output is the load-bearing primitive

A workflow step produces an output. The next step consumes it. If the output is a JSON object, the next step reads a named field. If the output is a paragraph, the next step is implicitly doing NLP on prose — and every change to the model, the prompt, the context, or the temperature can shift the prose in ways the next step was not written to handle.

Structured output is also a prerequisite for most of the rest of the module:

- Observability (`mod-108`) is far easier when every step emits named fields rather than strings; a specialist can measure the distribution of `priority` values over time but not the distribution of free-form prose.
- Cost tables (chapter 07) depend on counting tokens per step, which is easier when steps have predictable output shapes.
- Guardrails (`mod-109`) are easier to attach to typed fields than to strings.
- Routing (chapter 08) can key on specific fields (`route_to: "regulated"`) when the field exists.

The decision to emit structured output is not a nice-to-have. It is the pattern that lets every other primitive in the module land.

## Provider surfaces for structured output

Each provider makes structured output accessible in a slightly different way.

### OpenAI — `response_format` with `json_schema` (strict mode)

OpenAI's Chat Completions and Responses APIs accept a `response_format` object that binds the generation to a JSON schema:

```json
"response_format": {
  "type": "json_schema",
  "json_schema": {
    "name": "classification",
    "strict": true,
    "schema": {
      "type": "object",
      "required": ["priority","category"],
      "properties": {
        "priority": {"type": "string", "enum": ["high","medium","low"]},
        "category": {"type": "string", "enum": ["billing","shipping","technical","other"]}
      },
      "additionalProperties": false
    }
  }
}
```

With `strict: true`, OpenAI constrains generation so the output matches the schema exactly. With `strict: false` (or `"type": "json_object"` without a schema), the output is best-effort JSON and a validator is mandatory.

Strict JSON-schema mode is supported on both Chat Completions and the Responses API (as well as the Assistants, Fine-tuning, and Batch APIs) on OpenAI's Structured-Outputs-capable model lineup; older models fall back to best-effort JSON. The [OpenAI structured outputs guide](https://platform.openai.com/docs/guides/structured-outputs) lists the current supported models and schema subset.

### Anthropic — tool_use as structured output

Anthropic Messages has no first-class "response_format" field. The idiomatic replacement is **tool_use with a single tool whose input_schema is the desired output schema**. Force the model to call that tool with `tool_choice`:

```json
"tools": [{
  "name": "emit_classification",
  "description": "Emit the ticket classification.",
  "input_schema": {
    "type": "object",
    "required": ["priority","category"],
    "properties": {
      "priority": {"type": "string", "enum": ["high","medium","low"]},
      "category": {"type": "string", "enum": ["billing","shipping","technical","other"]}
    }
  }
}],
"tool_choice": {"type": "tool", "name": "emit_classification"}
```

The model's response arrives as a `content` block with `type: "tool_use"` whose `input` IS the structured object. The downstream workflow step reads the `input` field — not `content[0].text`.

### Gemini — `responseMimeType` + `responseSchema`

Gemini's `generationConfig` natively carries structured-output primitives:

```json
"generationConfig": {
  "responseMimeType": "application/json",
  "responseSchema": {
    "type": "OBJECT",
    "required": ["priority","category"],
    "properties": {
      "priority": {"type": "STRING", "enum": ["high","medium","low"]},
      "category": {"type": "STRING", "enum": ["billing","shipping","technical","other"]}
    }
  }
}
```

Note the upper-case type names (`OBJECT`, `STRING`), which belong to Gemini's own `Schema` type and differ from JSON Schema's lower-case conventions; Gemini also exposes a sibling `responseJsonSchema` / lowercase path for callers that prefer standard JSON Schema. The specialist confirms which form the current SDK or connector emits.

### AWS Bedrock Converse — tool_use idiom

Bedrock Converse uses the same tool-use idiom as Anthropic. Define a single tool whose `inputSchema.json` is the desired output shape and force the model to call it:

```json
"toolConfig": {
  "tools": [{
    "toolSpec": {
      "name": "emit_classification",
      "inputSchema": {"json": { ...schema... }}
    }
  }],
  "toolChoice": {"tool": {"name": "emit_classification"}}
}
```

The response's `content` carries a `toolUse` block whose `input` IS the structured object.

## Why structured output can still fail

Even with first-class schema enforcement, structured output can still produce an invalid payload. The specialist must know these failure modes because each one implies a different fix:

- **Schema too strict.** The schema requires `additionalProperties: false` and the model keeps inserting a stray field. Loosen the schema or sharpen the prompt.
- **Schema asks for data that isn't in the input.** The schema requires `customer_tier` but the input has no signal about tier. The model guesses. The fix is either to include the signal upstream or to relax the requirement.
- **Unicode / escaping edge cases.** Smart quotes in the input appear as mis-escaped bytes in the generation. Most provider strict modes handle this; third-party JSON parsers may not.
- **Truncation.** `max_tokens` is too low and the JSON closes mid-string. The validator catches it but only after the model has already spent tokens.
- **Multiple JSON objects or JSON wrapped in prose.** Non-strict modes often emit "Here is the classification: { ... }". A validator step must strip the prose before parsing.
- **Model-side refusal.** The model returns a refusal in text rather than a JSON object matching the schema. The validator fails; the repair loop sees a refusal and must not loop on it — route to the error branch.

Provider strict modes eliminate most of these but not all. The validator step is not optional.

## The repair loop pattern

A repair loop is a mandatory second step in the workflow. Its logic:

```
validator = jsonschema_validate(llm_output, schema)
if validator.valid:
  pass llm_output downstream
else:
  if attempts < MAX_ATTEMPTS:
    repair_prompt = "The previous reply failed validation.
                     Errors: {errors}. Please return a corrected object.
                     Original user input: {user_input}
                     Previous reply: {llm_output}"
    llm_output = call_llm_again(repair_prompt)
    attempts += 1
    retry
  else:
    route to error branch; DO NOT pass invalid output downstream
```

Three design rules make the repair loop production-shaped:

1. **Bounded attempts.** Three is a common cap. More than three suggests the schema or the prompt is wrong, not that another attempt will succeed. Hard-fail after the cap — never let unvalidated output flow downstream.
2. **The repair prompt includes the validator's specific error.** "The previous reply had `priority: 'urgent'` which is not in the enum `['high','medium','low']`" is far more useful to the model than "please try again".
3. **Separate node, separate retry policy.** The validator is its own workflow node. The repair loop is its own sub-flow. The Step A LLM node and the Step B LLM node are separate. This gives `mod-108` clean telemetry: how often the validator fails, how often repair succeeds, what fraction of runs hit the hard-fail branch.

A high repair rate is a signal, not a quirk. If 15% of runs need repair, the specialist should fix the prompt or the schema — not shrug and raise the attempt cap.

## Where Guardrails AI fits

**Guardrails AI** is a Python library (and an emerging platform) that wraps an LLM call with a declarative validator-in-the-loop pattern. The specialist declares one or more validators — JSON-schema shape, PII absence, toxicity limits, enum constraints, numeric range, custom predicates — and Guardrails handles the call, the validation, and the reask-on-failure policy automatically.

The library sits in a code step. In rough shape:

```python
from guardrails import Guard, OnFailAction
# Shape omitted — Guardrails' public API has evolved between releases.

guard = Guard.for_pydantic(Classification, reask_messages=2)
result = guard(
    llm_api="<provider shim>",
    prompt_params={"ticket": ticket_body},
)
return result.validated_output
```

Current Guardrails releases expose the Pydantic-backed `Guard` class (e.g. `Guard.for_pydantic`, `Guard().use(...)`) with the pre-built validators installed from Guardrails Hub; the older RAIL XML definition style remains supported for backward compatibility. See the [Guardrails AI documentation](https://www.guardrailsai.com/docs) for the current entry-point shape.

What Guardrails adds over a hand-authored validator step:

- A declarative description of the validators separate from the workflow graph.
- Pre-built semantic validators (profanity, PII, factuality against a reference text, SQL safety) that the specialist would otherwise author from scratch.
- Reask / fix / filter policies out of the box, with sensible bounded-retry defaults.

What Guardrails does not do:

- Replace the compound-step pattern. The LLM call and the validator still live in the workflow; Guardrails compresses them into one code step but the concepts are identical.
- Cover the broader governance surface. Guardrails is one implementation of **structural** validation. **Semantic** governance — organisation-wide PII policies, regulated-data handling, content classifiers, audit sinks — lives in `mod-109`. Guardrails validators can be part of a mod-109 implementation; they are not a replacement for one.

Pick Guardrails when: the workflow is running inside a code step anyway, the validators the specialist needs are off-the-shelf, and the team is comfortable with Python. Pick a hand-authored validator-and-repair pair of workflow nodes when: the workflow is a point-and-click platform flow with no code-step runtime, or the validators are simple enough that the declarative wrapper is overhead.

## Workflow-step design rules

- **Validator in its own node.** Not inside the LLM step. Not inside a code step that also does the LLM call (unless Guardrails, where the composition is deliberate). The platform's observability depends on the validator being a step the platform can see.
- **Count repair attempts and emit them as a step metric.** `mod-108` instruments this. A high repair rate is a prompt problem, not a model problem.
- **Keep the schema small.** Fewer fields, tighter enums. A twenty-field schema with free-form string fields is the shape of a hard-to-maintain step.
- **Separate the structural from the semantic.** A structural validator checks shape (JSON Schema). Semantic checks (PII, policy, factuality) belong in a different node and are `mod-109` territory.
- **Hard-fail route.** Every repair loop has an "exhausted retries" branch that routes to an error sink or a human-review queue. The specialist decides what that sink is; it must exist.

## Worked example — an invoice-header extractor

The workflow step extracts the following fields from a free-text invoice body: `vendor_name`, `invoice_number`, `invoice_date` (ISO date), `total_amount` (number), `currency` (enum of three-letter codes). The downstream step writes these into the ERP's invoice draft.

**Schema (standalone JSON, versioned in the workflow repo):**

```json
{
  "name": "invoice_header",
  "schema": {
    "type": "object",
    "required": ["vendor_name","invoice_number","invoice_date","total_amount","currency"],
    "additionalProperties": false,
    "properties": {
      "vendor_name":    {"type": "string", "minLength": 1},
      "invoice_number": {"type": "string", "minLength": 1},
      "invoice_date":   {"type": "string", "format": "date"},
      "total_amount":   {"type": "number", "minimum": 0},
      "currency":       {"type": "string", "enum": ["USD","EUR","GBP"]}
    }
  }
}
```

**Implementation A — OpenAI with strict `response_format`:**

```json
{
  "model": "<mid-tier>",
  "messages": [
    {"role": "system", "content": "Extract the invoice header from the body. Return JSON only."},
    {"role": "user",   "content": "{{invoice_body}}"}
  ],
  "response_format": {
    "type": "json_schema",
    "json_schema": {"name": "invoice_header", "strict": true, "schema": { ... }}
  }
}
```

**Implementation B — Anthropic via tool_use:**

```json
{
  "model": "<model-id>",
  "max_tokens": 400,
  "system": "Call `emit_invoice_header` with the extracted fields.",
  "messages": [{"role": "user", "content": "{{invoice_body}}"}],
  "tools": [{
    "name": "emit_invoice_header",
    "input_schema": { ...the same schema as above... }
  }],
  "tool_choice": {"type": "tool", "name": "emit_invoice_header"}
}
```

**Workflow shape (both implementations):**

```
┌─────────────┐   ┌───────────┐   ┌──────────┐   ┌─────────────┐
│ LLM extract │ → │ Validator │ → │ (valid?) │ → │ Write to    │
└─────────────┘   └───────────┘   └──┬───────┘   │ ERP draft   │
                                     │ no        └─────────────┘
                                     ▼
                              ┌─────────────────┐
                              │ Attempts < 3?   │──no──> Error sink
                              └────┬────────────┘
                                   │ yes
                                   ▼
                              ┌──────────────┐
                              │ Repair step  │
                              │ (second LLM  │
                              │  call with   │
                              │  errors +    │
                              │  original    │
                              │  input)      │
                              └──────┬───────┘
                                     │
                                     ▼
                                (loop back to Validator)
```

Three branches at the Validator:

- `valid` → write to ERP draft.
- `invalid, attempts < 3` → repair step (second LLM call including the validator's error and the previous reply) → back to validator.
- `invalid, attempts >= 3` → error branch (log the failed extraction, raise an alert, or queue for human review).

## Chapter summary

- Structured output is the workflow-step load-bearing primitive. Every LLM step should emit a schema-valid JSON object the next step reads field-by-field, not prose.
- Each provider makes structured output accessible differently: OpenAI `response_format` with json_schema and `strict: true`; Anthropic with tool_use (a single `emit_X` tool); Gemini `responseMimeType` + `responseSchema`; Bedrock Converse with the same tool_use idiom.
- Strict mode is powerful but not sufficient. A validator step is mandatory because the model can still truncate, refuse, or produce content that is structurally valid but semantically wrong.
- The repair loop pattern — validator -> (invalid, attempts < N) -> repair prompt -> back to validator -> (exhausted) -> error branch — is the shape every structured-output step takes. Three attempts is a reasonable cap; count attempts as a telemetry signal.
- Guardrails AI compresses the pattern into a single code step and brings off-the-shelf validators. Use it when the workflow is code-step-shaped and the validators are off-the-shelf; hand-author the node sequence when it is not. In both cases, semantic governance (PII, policy, factuality) lives in [`mod-109`](../mod-109-workflow-guardrails-and-data-governance), not here.
- Separate the structural from the semantic; keep schemas small; always define the hard-fail route; never let an unvalidated payload flow to a side-effectful downstream node.

Next: [chapter 06](06-streaming-vs-request-response-in-workflow-steps.md) covers the other output-shape decision — streaming vs. request-response — and when the specialist should and should not reach for streaming.
