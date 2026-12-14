# Function calling and tool use at the workflow step

[Chapter 02](02-calling-openai-and-anthropic-from-workflow-steps.md) and [chapter 03](03-calling-gemini-azure-openai-and-bedrock-from-workflow-steps.md) made each provider's call shape concrete. This chapter covers the pattern that turns a plain LLM call into something that can act: **function calling** (OpenAI's name) or **tool use** (Anthropic's name) — the same mechanism in two vocabularies. The focus is not the SDK-level "how do I call the tool API" — that lives with `llm-application-developer` (level 20). The focus is the workflow-step contract: how a tool is defined, how the handshake spreads across two or more workflow nodes, and how the specialist keeps a free-form LLM from breaking the workflow.

The pattern described here is the **workflow-friendly** variant of agentic behaviour. A single LLM step with a tight, well-schemaed tool list is far more predictable than a free-form agent loop. The agent loop — multi-turn, dynamic tool selection, open-ended planning — is the subject of [`mod-107`](../mod-107-agent-configuration-in-workflows). Keep that distinction in mind as you read.

## Motivation: failure modes this chapter prevents

- **Treating the tool list as a convenience, not a contract.** The specialist hands the model a "do whatever is useful" prompt, loads a generic catalogue of tools, and then wonders why the workflow fires the wrong tool half the time. A well-shaped tool list is *the* reliability lever.
- **Dispatching before validating.** The LLM emits a `tool_use` block with an argument object that does not match the tool's schema. The workflow dispatches anyway. The real tool fails downstream with a less-informative error than the schema validator would have produced.
- **Letting a free-form LLM emit a tool-call-shaped hallucination.** The model confabulates a tool name that was never in the tool list. The workflow dispatches a call to a non-existent tool and routes the failure into a retry loop that cannot fix it.
- **Collapsing the handshake into one node.** The specialist puts the LLM call and the tool execution in a single node by inlining the tool as code inside a code step. This works until the tool needs to call a SaaS connector, or the step needs to be re-runnable from the point of failure, or the audit log needs to show tool arguments distinct from tool results — at which point the one-node design has to be pulled apart.
- **Kitchen-sink tool catalogues.** The specialist adds every tool the model might want to the list on every call. Latency goes up, cost goes up (tool definitions are tokens too), and selection quality goes down. Each step should see the smallest tool list that solves it.

## The schema contract — four primitives per tool

Every tool definition the specialist writes has four load-bearing elements:

1. **Name.** Short, identifier-like (`lookup_vendor`, `create_jira_issue`, `emit_classification`). The model picks a tool by name; names that look like each other are a bug.
2. **Description.** Semantic, model-facing. One sentence that tells the model *when* the tool should be called — not what it does mechanically. "Look up a vendor record by its canonical id" is better than "Calls the GET /vendors/{id} endpoint on the ERP service".
3. **Parameters.** A **JSON Schema** object describing the arguments the tool accepts. Required fields, types, enums, length limits, descriptions per parameter. This is the contract: the LLM is being asked to produce an object that validates against this schema.
4. **Result shape.** What the step returns BACK to the model (as a tool_result / function result) so the model can continue reasoning. This is often overlooked but is as important as the parameters. A tool that returns a raw HTTP response with 400 lines of noise will cost more tokens and confuse the model; a tool that returns a tight, named object will not.

All four are part of the specialist's design. A sloppy description or a sprawling result shape produces a less reliable workflow than the same tool with a tighter contract.

## Provider shapes

Each provider's tool-use surface implements the same four primitives with slightly different envelopes.

**OpenAI (Chat Completions and Responses) — `tools` array:**

```json
"tools": [{
  "type": "function",
  "function": {
    "name": "lookup_vendor",
    "description": "Return vendor master-data for a canonical vendor id.",
    "parameters": {
      "type": "object",
      "required": ["vendor_id"],
      "properties": {
        "vendor_id": {"type": "string", "description": "Canonical vendor id in the ERP master."}
      }
    }
  }
}]
```

The model's reply includes a `tool_calls` array on the assistant message when it chooses to call a tool. After the workflow executes the tool, the next LLM call includes a message with `role: "tool"` and the result.

**Anthropic Messages — `tools` array with `input_schema`:**

```json
"tools": [{
  "name": "lookup_vendor",
  "description": "Return vendor master-data for a canonical vendor id.",
  "input_schema": {
    "type": "object",
    "required": ["vendor_id"],
    "properties": {"vendor_id": {"type": "string"}}
  }
}]
```

The model returns a `content` block with `type: "tool_use"` carrying `id`, `name`, and `input`. The follow-up call includes a `content` block with `type: "tool_result"` carrying `tool_use_id` and `content`.

**Google Gemini — `tools` with `functionDeclarations`:**

```json
"tools": [{
  "functionDeclarations": [{
    "name": "lookup_vendor",
    "description": "Return vendor master-data for a canonical vendor id.",
    "parameters": {
      "type": "OBJECT",
      "required": ["vendor_id"],
      "properties": {"vendor_id": {"type": "STRING"}}
    }
  }]
}]
```

Gemini accepts both its own uppercase `Schema` type names (`OBJECT`, `STRING`) via the `parameters` field and standard lowercase JSON Schema via a sibling `parametersJsonSchema` field; the specialist confirms which form the current SDK or connector emits.

The model's response includes `candidates[0].content.parts[]` with a `functionCall` part, and the follow-up call sends a `functionResponse` part back.

**AWS Bedrock Converse — `toolConfig.tools`:**

```json
"toolConfig": {
  "tools": [{
    "toolSpec": {
      "name": "lookup_vendor",
      "description": "Return vendor master-data for a canonical vendor id.",
      "inputSchema": {
        "json": {
          "type": "object",
          "required": ["vendor_id"],
          "properties": {"vendor_id": {"type": "string"}}
        }
      }
    }
  }],
  "toolChoice": {"auto": {}}
}
```

The model returns a content block with `toolUse`; the follow-up call sends a `toolResult` block back.

Four envelopes, one pattern. A specialist who can read one can read all four.

## The handshake across compound steps

The workflow-step shape of tool use is **compound** — two or more steps, not one. The canonical shape is three workflow nodes:

1. **Step A: LLM call with the tool list.** The platform LLM node posts the request. The response may be an assistant text reply (no tool chosen) or a tool-use block (model wants the tool called).
2. **Dispatch step.** A switch / IF node reads the response. If it contains a tool-use block: (a) validate the arguments against the tool's JSON schema, (b) dispatch the tool call — an HTTP request, a sub-workflow, a database query, a SaaS connector action — and capture the result, (c) feed the result back into Step B.
3. **Step B: second LLM call with the tool result.** The platform LLM node posts the follow-up with the original messages plus the assistant's tool-use block plus the new tool-result block. The response is now a final assistant reply the downstream step can read.

This is what [chapter 01](01-llm-provider-apis-in-workflow-steps.md) called **compound-step chaining**. The reason the steps are separate rather than inlined into one code node is governance and observability: each step has its own entry in the platform's run log, its own retry policy, its own token-cost telemetry (feeding `mod-108`), and its own audit trail of arguments and results.

```
┌──────────┐    ┌──────────────────────┐    ┌───────────┐
│ Step A   │ -> │ Dispatch:            │ -> │ Step B    │
│ LLM call │    │ 1) validate args     │    │ LLM call  │
│ w/ tools │    │ 2) run the tool      │    │ w/ result │
└──────────┘    │ 3) shape the result  │    └───────────┘
                └──────────────────────┘
```

## Validating before dispatch

The validator inside the Dispatch step is the load-bearing primitive. Without it, the LLM's argument object flows directly into the real tool, which produces one of several bad outcomes:

- The tool is a third-party connector that returns a 400 with an opaque message.
- The tool is a database write that corrupts data because a required field is missing.
- The tool is an HTTP call whose target rejects on a schema mismatch — the specialist does not find out until a downstream exception.

The right shape is a JSON-schema-validate step in the workflow that runs the tool's declared schema against the LLM's argument object. On `valid`: proceed to dispatch. On `invalid`: route to a repair prompt that includes the schema-validator error and asks the model to produce a corrected argument object. The pattern is mechanically the same as the structured-output repair loop in [chapter 05](05-structured-output-and-repair-loops.md).

Pseudo-shape of the dispatch logic (not a specific platform — the specialist implements it per platform):

```
if response.tool_use is present:
  errors = jsonschema_validate(response.tool_use.input, tool.input_schema)
  if errors is empty:
    result = execute_tool(response.tool_use.name, response.tool_use.input)
    feed_to_step_B(result)
  else:
    repair(response, errors)   # bounded retries, see chapter 05
else:
  no tool was called -> route the direct reply onward
```

Two retries is a sensible cap. More than that and you are paying tokens to repair a prompt problem. If the model consistently fails validation, the prompt or the schema is wrong — that's a design issue, not a runtime one.

## Explicit tool list > generic catalogue

A recurring temptation is to expose a broad catalogue of tools to every LLM step. "Give the model everything, let it pick." For an agent loop (mod-107) this can be the right call. For a workflow step it almost never is.

Reasons:

- **Token cost.** Every tool definition sits in every prompt. A thirty-tool catalogue adds non-trivial input tokens to every call.
- **Selection quality degrades as the list grows.** The model is more likely to pick a wrong tool or confabulate a shaped call when faced with thirty near-duplicate options.
- **Audit burden.** A workflow that *could* dispatch any of thirty tools has thirty blast radii to reason about. A workflow that *will* dispatch at most one of three is easier to review and sign off.

The specialist's rule is: each workflow step sees the smallest tool list that solves it. A classifier step with one `emit_classification` tool. A CRM-enrichment step with one `lookup_company` tool. A ticket-triage step with `lookup_customer` and `search_similar_tickets` and nothing else. When the workflow needs to mix broad tool selection with LLM reasoning, it crosses into agent territory — and at that point the right thing is a dedicated agent sub-flow owned under mod-107's framing, not a sprawling single step.

## Workflow-step design rules

- **Deterministic tool invocation.** The model picks the tool; the workflow executes it; the tool's result is a function of its arguments. Non-deterministic side effects (reads of mutable external state, timestamp-sensitive behaviour) should be isolated so the tool's contract stays tight.
- **Side-effect isolation.** Tools that write — create a ticket, send an email, update a record — are wrapped in a confirmation / human-in-the-loop sub-flow when the blast radius is real. The pattern: the LLM proposes the write, the workflow pauses for a human to confirm, the tool executes only on approval. For reversible reads and idempotent writes, skip the confirmation.
- **Result-shape contracts.** What Step B's LLM call receives as `tool_result` is itself a piece of design. A `tool_result` with the entire HTTP response body has unpredictable tokens; a `tool_result` with a named, shape-controlled object does not. Design the result shape at the same time you design the parameter schema.
- **Name tools for intent, not implementation.** `lookup_vendor_by_id` is better than `get_vendor`. `emit_classification` is better than `return_json`. The name travels into the prompt and nudges the model toward the right choice.

## Worked example — a vendor-lookup compound step

The workflow: on each incoming AP invoice, the LLM reasons about the vendor and either dispatches a lookup against the ERP vendor master or answers directly when the invoice is from a known vendor whose record is already cached upstream.

**Tool schema (standalone JSON, checked into the workflow repo):**

```json
{
  "name": "lookup_vendor",
  "description": "Look up a vendor's master-data record from the ERP by canonical vendor id.",
  "input_schema": {
    "type": "object",
    "required": ["vendor_id"],
    "properties": {
      "vendor_id": {
        "type": "string",
        "description": "Canonical ERP vendor id, e.g. V-00123."
      }
    },
    "additionalProperties": false
  },
  "result_shape": {
    "type": "object",
    "required": ["vendor_name", "status", "payment_terms"],
    "properties": {
      "vendor_name":   {"type": "string"},
      "status":        {"type": "string", "enum": ["active","suspended","unknown"]},
      "payment_terms": {"type": "string", "description": "Net-N as a label, e.g. 'net-30'."}
    }
  }
}
```

The `result_shape` is a curriculum-authored convention — not a provider feature. Keeping it alongside the parameter schema gives any successor specialist a single source of truth for both ends of the tool's contract.

**Step A — LLM call with the tool exposed (Anthropic Messages):**

```json
{
  "model": "<model-id>",
  "max_tokens": 400,
  "system": "You review AP invoices. When you need vendor master-data, call `lookup_vendor`. Otherwise respond directly.",
  "messages": [
    {"role": "user", "content": "Invoice from Acme Inc, id V-00123, amount $4,200."}
  ],
  "tools": [{
    "name": "lookup_vendor",
    "description": "Look up a vendor's master-data record from the ERP by canonical vendor id.",
    "input_schema": { ...as above... }
  }]
}
```

Possible responses from Step A:

- Content block with `type: "tool_use"`, `name: "lookup_vendor"`, `input: {"vendor_id": "V-00123"}`. The workflow proceeds to Dispatch.
- Content block with `type: "text"` containing the assistant's reply. No tool was called; the workflow skips Dispatch and routes the reply onward.
- (Failure case) Content block with `type: "tool_use"`, `input: {"vendor_id": 123}`. `vendor_id` is an integer, not a string — schema fails. The repair branch fires.

**Dispatch step — the specialist's workflow nodes:**

1. JSON-schema validator node checks `response.content[].input` (for the tool_use block) against `lookup_vendor.input_schema`.
2. On valid: an HTTP call to the ERP's `GET /vendors/V-00123` endpoint (chapter 09 covers the OAuth and OpenAPI reading behind this call). The ERP's raw response is mapped onto the tool's `result_shape` — a small transform node that extracts `vendor_name`, `status`, `payment_terms` and discards the rest.
3. On invalid: route to a repair prompt (see [chapter 05](05-structured-output-and-repair-loops.md)) with a bounded retry of two attempts.

**Step B — second LLM call with the tool_result:**

```json
{
  "model": "<model-id>",
  "max_tokens": 400,
  "system": "You review AP invoices. When you need vendor master-data, call `lookup_vendor`. Otherwise respond directly.",
  "messages": [
    {"role": "user", "content": "Invoice from Acme Inc, id V-00123, amount $4,200."},
    {"role": "assistant", "content": [{"type": "tool_use", "id": "toolu_01abc", "name": "lookup_vendor", "input": {"vendor_id": "V-00123"}}]},
    {"role": "user", "content": [{"type": "tool_result", "tool_use_id": "toolu_01abc", "content": "{\"vendor_name\":\"Acme Inc\",\"status\":\"active\",\"payment_terms\":\"net-30\"}"}]}
  ]
}
```

The response is now a final assistant message that references the vendor record. The downstream workflow nodes read it and proceed (write the invoice draft, route the exception, whatever the workflow's downstream shape calls for).

## The boundary to agent loops (mod-107)

Two signals say the workflow has outgrown the compound-step pattern and should move into an agent loop:

- The model needs to call multiple tools in sequence, where each tool's result feeds the next tool's choice.
- The tool list is dynamic — different runs legitimately need different tools, and there is no clean shape for the specialist to pre-pick a small list per step.

Either of those is a signal to stop composing more workflow steps and move the loop into an agent primitive the platform offers (n8n's AI Agent node, Copilot Studio's agent actions) or a bespoke agent framework. That work is `mod-107`'s territory. The purpose of chapter 04 is to make the single-step, bounded tool-use pattern reliable — not to turn the workflow into an agent.

## Chapter summary

- Function calling and tool use are the same mechanism in different provider vocabularies. The specialist defines a tool by name, description, parameter schema, and result shape.
- The workflow-step pattern is **compound**: Step A (LLM with tools) -> Dispatch (validate + execute + shape result) -> Step B (LLM with tool_result). Keep the steps separate for governance, observability, and retry ergonomics.
- A JSON-schema validator sits between the LLM's tool-use block and the real tool. Without it, the specialist is debugging downstream failures that the validator would have surfaced immediately.
- Keep tool lists small and explicit per step. Kitchen-sink catalogues cost tokens, degrade selection, and multiply audit surface.
- Tools that write are wrapped in a confirmation sub-flow when the blast radius is real; reversible reads skip the confirmation.
- Result shapes are curriculum-authored contracts — design them alongside the parameter schema.
- Multiple-tool-in-sequence or dynamic-tool-list requirements signal a move to the agent primitive in [`mod-107`](../mod-107-agent-configuration-in-workflows); this chapter stays in the bounded-step pattern.
- The same compound-step pattern underpins [chapter 05](05-structured-output-and-repair-loops.md), where the "tool" is just a single `emit_X` tool whose input_schema is the desired output shape.

Next: [chapter 05](05-structured-output-and-repair-loops.md) turns the same pattern inward and makes every LLM step emit a validator-clean JSON object downstream.
