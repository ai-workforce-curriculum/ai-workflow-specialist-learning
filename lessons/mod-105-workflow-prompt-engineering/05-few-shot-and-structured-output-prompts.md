# Few-shot and structured-output prompts

The previous chapters in this module tuned the prose of a prompt — role, task, context, constraints, format hints. A prose-only prompt is adequate for a human-facing chat and inadequate for a workflow step whose output is being parsed by the next node. The next node does not forgive a stray preamble, a markdown fence, or a confident one-off label the model invented because the prompt did not list it. This chapter covers the two patterns that make a prompt's output machine-parsable and reliably on-pattern: **few-shot examples** to anchor the model's behaviour, and **structured output** to lock the shape. Neither is novel on its own; what the workflow specialist adds is the discipline to use them together, every time, on any step whose output is read by another node.

## Motivation: what a prose-only prompt looks like in a trace

A prompt that says "classify the ticket as high, medium, or low priority and respond with JSON" and nothing else produces, across a week of real traffic, something like this inside the workflow observability pane (chapter from [`mod-108`](../mod-108-workflow-observability-and-evaluation)):

- 82% of runs: `{"priority": "high"}` — correct shape.
- 6% of runs: ` ```json\n{"priority": "high"}\n``` ` — fenced in markdown, parse fails downstream.
- 4% of runs: `Sure! Here is the classification: {"priority": "high"}` — polite preamble, parse fails.
- 3% of runs: `{"priority": "High"}` — wrong casing, downstream enum check fails.
- 3% of runs: `{"priority": "urgent"}` — invented label not in the enum set.
- 2% of runs: `{"priority": "high", "reasoning": "..."}` — extra field the next node did not expect.

Every one of those non-happy-path shapes is a production incident waiting for a traffic spike. The repair loop from [`mod-104` chapter 05](../mod-104-llm-provider-apis-in-workflows/05-structured-output-and-repair-loops.md) can catch and retry most of them — but a repair loop is the second line of defence. Few-shot examples and structured output are the first line: they stop the drift at the prompt layer so the repair loop almost never has to fire.

## Few-shot prompting

A few-shot prompt is one that includes 3-5 concrete worked examples of input and the desired output inline, before the real input. The model is then far more likely to match the demonstrated pattern than it would be from prose description alone.

### Why few-shot works

Autoregressive models are conditioned by what they have just read. A prose rule ("be concise", "respond only in JSON", "do not include preamble") competes with everything else in the context window and with every example in the pre-training distribution that violates the rule. A concrete example does not compete — it demonstrates. Anthropic's prompt engineering overview is explicit that examples are the single highest-leverage pattern for consistent output shape; the same point appears in OpenAI's prompt engineering guide under "provide examples". <!-- needs-research: confirm current slugs — https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview and https://platform.openai.com/docs/guides/prompt-engineering. Both providers have reorganised their docs more than once and the paths are not stable. -->

The effect compounds with structured output: the schema enforces shape, the examples enforce *semantics*. A model that has seen four examples of what "medium" looks like will choose "medium" in borderline cases more consistently than one that has only been told the enum exists.

### How many examples

Three to five is the applied-workflow sweet spot.

- **Fewer than three** gives the model too much interpretive latitude. A single example is read as the one true case; the model tries to match it literally. Two examples is enough to imply there is variation but not enough to show the shape of that variation.
- **More than five** inflates the prompt without proportional quality gain, and every extra example is tokens the specialist pays for on every call. Past five, the ratio of marginal accuracy per token tips the wrong way for a workflow step that fires thousands of times a day. <!-- needs-research: no fixed number; the 3-5 band is applied folklore across workflow practice and is confirmed by both providers' prompting guides in spirit, but is not a benchmark. Review when either provider publishes a formal study. -->

If the task genuinely needs more than five examples to disambiguate, the lever is no longer few-shot — see the lane boundary below.

### Choosing examples: coverage over duplication

The most common mistake is to include five examples that all demonstrate the same easy case. That wastes the few-shot budget. Each example should teach a distinct dimension of the task:

- One **happy-path** case — the unambiguous central example of the label or shape.
- One **ambiguous** case — a realistic input where the correct answer is not obvious at a glance, demonstrating how the model should resolve the ambiguity.
- One **edge case** — the boundary where the label changes. If the task is severity classification, the example that narrowly qualifies as `high` rather than `medium` teaches the boundary.
- One **refusal or unknown** case — an input where the correct answer is the escape-hatch value (`unable_to_determine`, `other`, `insufficient_context`). Few-shot prompts without a refusal example almost never refuse in production.
- Optionally, one **adversarial or malformed input** case — an input that is empty, truncated, or in the wrong language, with the output that handles it gracefully.

The guiding question is not "is this example good" but "what does this example teach that the other four do not". Duplicate teaching value is dead weight.

### Example formatting

Both Anthropic and OpenAI models respond well to XML-tagged example blocks. Anthropic's prompt engineering overview recommends XML tags explicitly as a way to delimit structured sections of a prompt; OpenAI models follow the same pattern without issue. The shape that travels across providers is:

```xml
<examples>
  <example>
    <input>Customer cannot log in; outage affects their entire finance team; CFO escalated.</input>
    <output>{"priority": "high"}</output>
  </example>
  <example>
    <input>Single user reports the dashboard loads slowly on Firefox.</input>
    <output>{"priority": "low"}</output>
  </example>
  <!-- ... more examples ... -->
</examples>
```

XML delimiters beat prose delimiters ("Example 1:", "Input:", "Output:") because the model is less likely to echo the delimiters into its own output. They beat JSON-of-examples because the examples themselves often contain JSON, and nesting JSON inside JSON inside the prompt is where quoting bugs live.

### Refreshing examples

Example sets drift. The upstream input distribution changes — a new product line lands, a new customer segment onboards, the tone of incoming tickets shifts — and the examples that anchored the model six months ago now anchor it to a stale distribution. The specialist's job is to audit examples against a sample of recent inputs quarterly (cadence depends on traffic volume and criticality) and swap out the stalest example for a fresh one that teaches the drift. The change log pattern in [chapter 07](07-prompt-versioning-and-change-log.md) captures the swap: what example came out, what went in, which trace motivated it.

### Lane boundary

Few-shot is the workflow specialist's ceiling. Once the example set wants to be much larger than five — hundreds of examples, systematically curated, held out, A/B tested — the lever is no longer prompt engineering, it is **fine-tuning**. Authoring the dataset, running the fine-tune, evaluating it, and shipping the resulting model into the workflow sits with `llm-application-developer` (level 20, AI Engineering) for small supervised fine-tunes and with `applied-ai-engineer` (level 30) for bespoke training pipelines. The peer role `prompt-engineer` (level 30, AI Workforce) owns the systematic prompt-library and prompt A/B infrastructure that makes "which example set wins" a measurable question. The workflow specialist stops at 3-5 well-chosen examples per step and hands off above that.

## Structured-output prompts

Structured output is the pattern where the LLM call is invoked through the provider's native structured-output surface, not through a prose instruction asking politely for JSON. The call-layer mechanics — `response_format: {type: "json_schema", strict: true, ...}` for OpenAI, tool-use with a single emit tool for Anthropic Messages, `responseSchema` in `generationConfig` for Gemini, tool-use in Bedrock Converse — are the subject of [`mod-104` chapter 05](../mod-104-llm-provider-apis-in-workflows/05-structured-output-and-repair-loops.md). This chapter assumes the specialist knows how to turn the surface on; what it adds is the **prompt-side discipline** that makes the surface produce the right output rather than merely the right shape.

### Schema enforces shape, not meaning

The schema guarantees that `priority` is one of `["high", "medium", "low", "unable_to_determine"]`. It does not guarantee the model understands what each of those values *means*, nor that `high` in the model's head matches `high` in the business process. The prompt still has to carry the semantic contract. A schema-only prompt is a common and costly failure mode — the specialist turns on `strict: true`, the shape stops drifting, and the labels remain subtly wrong for months before anyone notices.

**Bad prompt (schema alone):**

```text
You are a support ticket classifier. Return the priority.
```

With a `strict: true` JSON schema attached, the output will always be a valid enum value. It will also be the model's *default prior* for what "high priority" means in a support context, which may or may not match the organisation's SLA definitions. Nothing in the prompt grounds the labels.

**Good prompt (schema plus field semantics plus enum definitions plus escape hatch):**

```text
You are a support ticket triage classifier for ACME Corp's B2B SaaS product.

Classify the incoming ticket into exactly one priority level. The priority
field drives SLA routing, so the definitions below are the operational
contract — not a general-purpose severity rubric.

Priority definitions:
- "high": the customer cannot complete a core workflow (login, billing,
  data export), OR the issue affects more than one named user at the
  customer, OR the ticket contains an explicit executive escalation.
- "medium": the customer can work around the issue but the workaround is
  materially worse than the intended experience; affects a single user or
  a non-core workflow.
- "low": cosmetic issue, documentation request, feature request, or a
  question with no blocking impact.
- "unable_to_determine": the ticket body does not contain enough information
  to apply the definitions above. Use this value in preference to guessing.

Return a JSON object matching the provided schema. Do not include any
text outside the JSON object.
```

Every enum value has a one-sentence operational definition. The escape hatch is named and its use is actively encouraged, not grudgingly permitted.

### Enum handling and the escape hatch

Enum fields are the most common structured-output trap. A forced-choice enum without an escape value compels the model to pick *something*, and the model will — confidently and wrongly — on exactly the inputs where it had the least signal. Reserve one enum value as the graceful out: `unable_to_determine`, `other`, `insufficient_context`, `unknown` — the exact token does not matter so long as the prompt defines it and downstream routing handles it. In workflow terms, `unable_to_determine` typically routes to a human-review branch rather than silently defaulting; the point is that the model is allowed to say so.

### Why always-ask-for-JSON prompts are an anti-pattern

A prompt that says "respond only in JSON matching this schema" without any provider-side enforcement is the pre-2024 pattern. Every modern provider surface offers native structured output, and the native surface is strictly stronger than the prose request — it validates server-side, it is cheaper to repair, and it eliminates the entire class of markdown-fence-and-preamble failures listed in the motivation. Pure JSON prompting is still the right fallback for two cases: (a) a provider or model variant that does not expose a native structured-output surface, and (b) a low-code connector that has not yet surfaced the schema field in its UI. Outside those cases, if the specialist finds themselves writing "respond only in JSON" into the prompt body, they have skipped a step in the connector or call configuration.

## Combining both: a worked example

A single workflow step that classifies a support ticket, using four XML-tagged examples and a native JSON-schema structured output. The schema sits in the LLM node's response-format field; the prompt below goes in the prompt field.

```text
You are a support ticket triage classifier for ACME Corp's B2B SaaS product.

Classify the incoming ticket into exactly one priority level. The priority
field drives SLA routing.

Priority definitions:
- "high": the customer cannot complete a core workflow (login, billing,
  data export), OR the issue affects more than one named user, OR the
  ticket contains an explicit executive escalation.
- "medium": the customer can work around the issue but the workaround is
  materially worse than the intended experience; affects a single user or
  a non-core workflow.
- "low": cosmetic issue, documentation request, feature request, or a
  question with no blocking impact.
- "unable_to_determine": the ticket body does not contain enough information
  to apply the definitions above.

Use the escape value in preference to guessing.

<examples>
  <example>
    <input>Our entire finance team (12 users) cannot export invoices as
      of this morning. The CFO has asked for a status update by noon.</input>
    <output>{"priority": "high"}</output>
  </example>
  <example>
    <input>The reporting dashboard takes about 8 seconds to load for me
      on Firefox. Chrome is fine. Not blocking my work but annoying.</input>
    <output>{"priority": "low"}</output>
  </example>
  <example>
    <input>I can still log in but my saved filters are gone after the
      update last night. I had about twenty filters configured and
      rebuilding them is taking most of my morning.</input>
    <output>{"priority": "medium"}</output>
  </example>
  <example>
    <input>hi, having issues. please help. thx</input>
    <output>{"priority": "unable_to_determine"}</output>
  </example>
</examples>

Now classify the following ticket:

<ticket>
{{ticket.body}}
</ticket>
```

Four examples, one per enum value, each teaching a distinct dimension (multi-user outage + exec escalation; cosmetic/browser-specific; single-user workaround with real friction; empty-signal input). The JSON schema attached to the call restricts output to `{"priority": <one of the four values>}` with `strict: true`. The prompt grounds what each value means; the schema guarantees the shape; the examples anchor the label choice on borderline inputs. The repair loop from `mod-104` chapter 05 sits behind all of this as the last line of defence and almost never fires.

## Chapter summary

- A prose-only prompt whose output is parsed by the next node is a liability — the same step emits half a dozen near-correct shapes across a week of real traffic, each one a latent parse failure.
- Few-shot prompting anchors the model's behaviour with 3-5 concrete examples; fewer leaves too much latitude, more inflates the prompt without proportional gain.
- Choose examples for coverage, not duplication — happy path, ambiguous, edge, refusal/unknown, optionally adversarial. Each example should teach a dimension the others do not.
- Format examples as XML-tagged input/output blocks; the shape travels across Anthropic, OpenAI, Gemini, and Bedrock-hosted models and is less likely to leak delimiters into the output.
- Structured output is the provider-native surface (`json_schema`, tool-use emit, `responseSchema`); the schema enforces shape, the prompt still has to carry field semantics and enum definitions.
- Every enum needs a documented escape value (`unable_to_determine` or equivalent); forced-choice enums produce confidently wrong labels on exactly the inputs with the least signal.
- Pure "respond only in JSON" prompting is the fallback for providers or connectors without a native structured-output surface — not the default.
- Lane boundary: once the example set wants to be much larger than five, the lever is fine-tuning (`llm-application-developer`, level 20) or systematic prompt-library governance (`prompt-engineer`, level 30), not more few-shot.
