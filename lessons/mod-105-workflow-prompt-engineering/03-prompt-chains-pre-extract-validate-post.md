# Prompt chains — pre-process, extract, validate, post-process

Chapters 01 and 02 treated the prompt as a single string the workflow step sends to the model. That framing is fine for a classifier or a one-shot summariser. It falls apart the moment a real business step has to ingest messy upstream data, do inferential work, confirm the output is well-formed, and reshape the result for a downstream system of record. In that setting the specialist's instinct — reach for a longer prompt, tell the model to "also validate the JSON" and "also map the fields to the Salesforce shape" — is the wrong shape for a workflow step. The right shape is a *chain*: a short linear sequence of nodes where each node does one job, and the LLM is only in the middle.

This chapter is the discipline. Later chapters in the module ([05](05-few-shot-and-example-selection.md) and [06](06-chain-of-thought-and-self-check-with-fallback.md)) sharpen individual prompts; this one teaches the chain shape those prompts sit inside.

## Motivation: why "one big prompt that does everything" is the wrong shape

A specialist who has not internalised the chain discipline tends to grow the prompt. The ticket arrives with a 40-line quoted email history, so they tell the model "ignore quoted replies". The downstream system wants HubSpot field names, so they tell the model "return keys matching the HubSpot Task shape". A later incident shows the model occasionally hallucinates a deadline, so they add "only extract a deadline if explicitly present" and a few examples. Over six months the prompt is 2,000 tokens, half of it defensive, and every change is a frightening experiment because nobody can tell which paragraph the model is actually leaning on.

That shape fails on five axes that matter for a workflow step specifically:

- **Debuggability.** When the output is wrong, there is nowhere to look. The trace shows one input, one output, one opaque transformation in between. The specialist cannot answer "did the cleanup fail, did the extraction fail, or did the mapping fail?" because the model did all three in one pass.
- **Versioning.** A change to the mapping rules forces a re-test of the extraction behaviour; a change to the extraction behaviour forces a re-test of the mapping rules. The prompt has no seams, so every edit is a full regression.
- **Tier selection.** The prompt needs the frontier tier to do the inferential work, but the shape-shifting of JSON into the HubSpot schema is deterministic string manipulation. Paying frontier-tier price per call to do a `rename({"company": "companyName"})` is exactly the anti-pattern [`mod-104` chapter 07](../mod-104-llm-provider-apis-in-workflows/07-model-tier-selection-per-workflow-step.md) warns against.
- **Auditability.** [`mod-108`](../mod-108-workflow-observability-and-evaluation) inherits the trace this chapter produces. If every stage is one node, every intermediate output is a trace entry a reviewer can open. If everything lives in one prompt, the trace has one row and the reviewer is blind.
- **Governance.** [`mod-109`](../mod-109-workflow-guardrails-and-data-governance) wants to redact PII *before* the model sees it, not inside a prompt instruction the model may or may not obey. That redaction has to be a separate node, upstream of the LLM call.

Contrast the two shapes concretely. Single node:

```
[trigger] -> [one big LLM call doing cleanup + extract + validate + mapping] -> [HubSpot: Create Task]
```

Chained:

```
[trigger] -> [code: strip signature] -> [LLM: extract] -> [validator: schema check] -> [code: map to HubSpot] -> [HubSpot: Create Task]
```

Same semantic work, five trace rows instead of one.

## The four-stage canonical shape

Most workflow-step chains a level-25 specialist ships collapse into the same four stages. Not every chain has all four, and not every stage is a separate node — but when a specialist cannot name which stage a piece of logic belongs to, that is itself the diagnostic that the chain is tangled.

### PRE-PROCESS

Shape the upstream data for the model. Normalise whitespace and encoding. Truncate to a safe context size. Redact PII before the string ever hits a provider the governance team has not cleared for that data class. Translate inbound non-English content if the extraction prompt is English-only. Strip email signatures, quoted reply history, HTML boilerplate, tracking pixels, disclaimers.

This stage is **often not an LLM step**. A code node, a platform transform, or a dedicated redaction tool (Microsoft Presidio, a Guardrails AI PII validator, the platform's native regex transform) does most of the work. The pre-process node is where the specialist pays down the "garbage in, garbage out" tax before it reaches the expensive stage.

The reason to separate pre-process from extract is not stylistic. It is that the pre-process rules change on a different cadence than the prompt. The signature-stripping regex gets updated when Sales rolls out a new email template. The PII rules get updated when Legal reclassifies a field. Those should not force a prompt re-test.

### EXTRACT

The LLM call that does the core inferential work. Reading the cleaned email and returning `{company, deadline, action}` is a judgment call the model is good at; the rest of the chain is not. This is **often the only stage that needs the frontier tier**. Everything either side is deterministic or cheap.

The extract prompt has one job and should read like it has one job. If the specialist is tempted to add "and format the output as HubSpot field names" or "and also classify urgency on a 1-5 scale", those are candidate new stages, not new paragraphs in this prompt. Structured output ([`mod-104` chapter 05](../mod-104-llm-provider-apis-in-workflows/05-structured-output-and-repair-loops.md)) belongs here — this is the node whose output needs to be machine-readable.

### VALIDATE

A cheap check that the extraction is well-formed and plausible. "Well-formed" is structural: the output parses as JSON, matches the declared schema, has the required fields, uses the right enum values, keeps numbers inside declared ranges. "Plausible" is semantic: the extracted deadline is in the future, the extracted company name appears somewhere in the source text, the action verb is one of the known seven.

Four validator shapes, in increasing cost:

- **JSON-schema validation** in a code node or platform validator. Zero LLM cost. The idiomatic structural check — cross-ref [`mod-104` chapter 05](../mod-104-llm-provider-apis-in-workflows/05-structured-output-and-repair-loops.md) for provider-native structured output; this chapter uses the same schema as the validator.
- **Range, enum, and lookup checks** in a code node. Zero LLM cost. "Priority is in `['high','medium','low']`"; "the extracted account id exists in the CRM".
- **A self-check prompt** — a second, small-model LLM call that is asked "does this extraction look right for this source?" and returns a boolean plus a reason. Covered in depth in [chapter 06](06-chain-of-thought-and-self-check-with-fallback.md). Modest LLM cost; catches semantic errors structure cannot.
- **Guardrails AI as validator-in-the-loop** — the Guardrails framework sits between the extract node and the downstream node, running validators (PII, toxicity, competitor mentions, custom RAIL specs) and either passing, repairing, or failing the payload. Useful when the same validator logic needs to apply across many workflows.

Every validator this stage runs is cheaper than the extract call. That asymmetry is the whole point: pay the cheap check to avoid letting a bad extraction poison a downstream system of record.

### POST-PROCESS

Shape the validated output for the downstream node. Flatten nested JSON. Drop fields the downstream system does not consume. Rename keys to match the target schema — Salesforce field API names (`Company__c`), ServiceNow table columns (`u_due_date`), Jira custom field ids (`customfield_10021`), HubSpot property internal names (`hs_timestamp`). Enrich with values pulled from a lookup table or a prior node (owner id, pipeline id, record type id). Format dates to the target system's expected ISO shape and timezone.

This stage is pure deterministic transformation and belongs in a code node or the platform's native mapper. **Nothing in this stage should be an LLM call.** If the specialist is asking a model to rename JSON keys, something earlier in the chain is wrong.

## Each stage becomes its own node

The payoff of naming the four stages is that each one maps to a node in the workflow. Four nodes, four trace rows per execution, four independently versionable units of logic.

That maps onto what [`mod-108`](../mod-108-workflow-observability-and-evaluation) will do with the trace. A reviewer investigating a bad HubSpot task opens the run, sees four rows, and can answer "which stage produced the wrong value?" by inspecting the output of each row. The extract node's output is JSON that looks plausible; the post-process node's output has the wrong `hs_timestamp` because the mapper used the wrong timezone. The fix is in the mapper, not the prompt.

That diagnostic is impossible with a single-node chain. Observability is a property of the graph shape, not of the logging configuration.

## Worked example: incoming email to structured CRM task

A `Sales Ops` workflow triggers on an inbound email to `deals@`. The specialist needs each matching email to become a HubSpot task with the right company, due date, and action verb. Four nodes.

```
   +------------------+     +------------------+     +------------------+     +------------------+
   | 1. PRE-PROCESS   |     | 2. EXTRACT       |     | 3. VALIDATE      |     | 4. POST-PROCESS  |
   | code node:       | --> | Anthropic        | --> | code node:       | --> | code node:       |
   | strip signature, |     | Messages call    |     | JSON-schema      |     | map fields to    |
   | strip quoted     |     | returns          |     | + enum + range   |     | HubSpot Task     |
   | reply history    |     | {company,        |     | checks           |     | shape            |
   |                  |     |  deadline,       |     |                  |     |                  |
   |                  |     |  action}         |     |                  |     |                  |
   +------------------+     +------------------+     +------------------+     +------------------+
                                                                                       |
                                                                                       v
                                                                             +------------------+
                                                                             | HubSpot: Create  |
                                                                             | Task             |
                                                                             +------------------+
```

**Node 1 — pre-process.** A code node receives the raw email body. It strips the signature (everything after a line matching `^-- ?$` or a run of `--` characters), strips quoted history (lines starting with `>` and the "On ... wrote:" block above them), collapses whitespace, and truncates to 4,000 characters. Output: a single `clean_body` string.

**Node 2 — extract.** An Anthropic Messages call against the current Claude Sonnet tier. The prompt reads:

```text
You extract structured task metadata from a sales email. The caller has
already stripped the signature and quoted reply history, so the body you see
is the newest message only.

Return a JSON object with exactly these fields:
  - company:  the customer company name mentioned in the email, as it appears.
              Null if no company is named.
  - deadline: the deadline or due date the sender is asking for, as an ISO
              8601 date (YYYY-MM-DD). Null if no explicit deadline is stated.
              Do not infer a deadline from phrases like "soon" or "ASAP".
  - action:   one of exactly these verbs — "send_quote", "schedule_call",
              "share_contract", "answer_question", "other".

Rules:
  - Do not invent a company name, a deadline, or an action. If the email
    does not contain one, return null (for company or deadline) or "other"
    (for action).
  - Return JSON only. No prose, no markdown fences.

Email body:
<<<
{{ clean_body }}
>>>
```

The call is configured with `response_format` / `tool_use` structured-output as per [`mod-104` chapter 05](../mod-104-llm-provider-apis-in-workflows/05-structured-output-and-repair-loops.md). Output: a JSON object.

**Node 3 — validate.** A code node runs a JSON Schema check and two semantic checks:

```json
{
  "type": "object",
  "required": ["company", "deadline", "action"],
  "properties": {
    "company":  {"type": ["string", "null"]},
    "deadline": {"type": ["string", "null"], "format": "date"},
    "action":   {"type": "string",
                 "enum": ["send_quote","schedule_call","share_contract","answer_question","other"]}
  },
  "additionalProperties": false
}
```

Semantic checks: `deadline` (if present) is not in the past; `company` (if present) is a case-insensitive substring of `clean_body`. On failure the node routes to a retry edge (see below).

**Node 4 — post-process.** A code node maps the validated object to the HubSpot Task shape — `hs_task_subject` built from the `action` and `company`, `hs_timestamp` built from `deadline` converted to the account timezone at 17:00 local, `hubspot_owner_id` looked up from the inbox-to-owner table, `hs_task_priority` defaulted to `MEDIUM`. Output: the exact payload the HubSpot `Create Task` node consumes.

A bug anywhere in this chain lands in exactly one of those four rows in the trace.

## When to collapse stages

The four-stage shape is a reference, not a rule. Two legitimate collapses.

A **trivial pre-process** can live inside the LLM-node prompt. Trimming whitespace, lower-casing a comparison field, or stating "the input may contain extra blank lines — ignore them" is not worth a dedicated node. The rule of thumb: if the cleanup is one line of logic and never changes independently of the prompt, keep it in the prompt. If it is a regex you expect Sales Ops to change next quarter, it is a node.

**Format and length constraints are a form of in-prompt validation.** Telling the model "respond in no more than 40 words" or "use British English" is a validator that runs inside the extract stage. That is fine. What is not fine is using in-prompt instructions as the *only* validator for correctness. "Make sure the JSON is valid" is not a validator — it is a request the model may ignore. The structural JSON-schema check and the semantic enum/range checks belong in a separate node precisely because they do not rely on the model's cooperation.

Similarly, post-processing against an **external schema** — Salesforce, ServiceNow, Jira, HubSpot — belongs in a separate node. Those schemas are owned by other teams and change on their cadence, not the prompt's. Mixing the mapping into the extract prompt couples the model behaviour to a schema the specialist does not control.

## Failure handling across the chain

Three edges matter across the chain, and each sits at a specific stage.

**The retry edge lives on the extract node.** When the validate node rejects the output — schema mismatch, enum violation, implausible deadline — the retry re-runs the extract node with an added turn that quotes the validator's complaint. That is the repair loop from [`mod-104` chapter 05](../mod-104-llm-provider-apis-in-workflows/05-structured-output-and-repair-loops.md), bounded to one or two retries. Retrying the pre-process node is pointless (deterministic); retrying the post-process node is pointless (deterministic); the model is where non-determinism lives.

**The hard-fail belongs after validate exhausts retries.** If two extract retries both fail validation, the chain does not quietly continue with a bad payload. It raises a `ValidationExhausted` error that the workflow's error branch catches.

**The deferral path is a dead-letter queue or human-review queue** on the error branch. The failed run — original email, cleaned body, each failed extraction attempt, each validator complaint — lands in a review queue for a human. [`mod-110`](../mod-110-workflow-deployment-and-lifecycle) picks this up operationally: who owns the queue, what the SLA is, how re-ingestion back into the workflow works after a human fix. This chapter's job is to make sure the chain has somewhere to send the failure.

The failure-handling discipline is what makes the chain safe to run unattended. A single-node design has no analogue — a bad output just flows downstream and creates a bad task in HubSpot that somebody has to notice later.

## The lane boundary

This chapter stops at **linear chains with explicit stages**. The specialist has four named stages, each a node, with deterministic edges between them. Loops are bounded to the repair edge at the extract stage.

**Multi-agent orchestration is `agentic-ai-engineer` territory (level 30, AI Engineering family).** When the problem shape is "a planner decomposes the task, delegates to sub-agents, re-plans based on results, and may spawn more sub-agents" — that is an agent framework (LangGraph, CrewAI, AutoGen, Agents SDK), not a workflow chain. Those systems have their own idioms (planners, routers, memory stores, tool registries, inter-agent protocols) and the specialist deploying them inside a workflow node is consuming the agent engineer's work, not building it. [`mod-107`](../mod-107-agent-configuration-in-workflows) teaches the consumption pattern; building the agent sits one level up.

The difference is not a sliding scale. A chain has a fixed graph the specialist authors; an agent decides its own graph at runtime. That is the lane line.

## Chapter summary

- One big prompt that does cleanup, extraction, validation, and mapping fails on debuggability, versioning, tier selection, auditability, and governance; the chain shape fixes all five.
- The canonical shape has four stages — pre-process, extract, validate, post-process — and each stage is usually its own node.
- Only the extract stage is an LLM call; pre-process is normalisation and redaction, validate is schema and semantic checks, post-process is deterministic mapping to the downstream schema.
- One node per stage produces one trace row per stage, which is what makes [`mod-108`](../mod-108-workflow-observability-and-evaluation) observability actually diagnostic.
- Trivial cleanup and format constraints can live inside the extract prompt, but external-schema mapping and correctness validation must be separate nodes.
- The retry edge lives on the extract node; the hard-fail lands after validate exhausts retries; the deferral path is a dead-letter / human-review queue that [`mod-110`](../mod-110-workflow-deployment-and-lifecycle) operationalises.
- Multi-agent orchestration with planners and sub-agents is `agentic-ai-engineer` (level 30); this chapter stops at linear chains with explicit stages.
