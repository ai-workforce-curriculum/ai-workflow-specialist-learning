# Chain-of-thought and self-check prompts with a fallback path

Chapters 04 and 05 drilled on few-shot framing and structured output — patterns that improve the shape and tone of answers at every step of a workflow. This chapter is narrower in scope and more expensive in cost: it covers two reasoning patterns that the specialist deploys on a small subset of steps where correctness decisively beats latency and cost, and the fallback discipline that keeps those steps from silently failing when the first attempt is weak. The patterns are chain-of-thought (CoT) prompting and self-check prompts. The fallback is the Switch node in the workflow graph that decides what to do when the self-check comes back ambivalent.

## Motivation: what "high-stakes" means in a workflow

"High-stakes" is not a vibe. In workflow terms it means a step whose wrong answer has blast radius — a downstream effect that is hard to reverse or that moves money, access, or legal posture. Four canonical examples recur in the discovery interviews from [`mod-102`](../mod-102-workflow-design-and-process-discovery):

- A **legal document classifier** that labels an inbound contract as "standard terms, auto-approve" when it actually contains a non-standard indemnity clause. The misclassification is discovered weeks later when the counter-party invokes the clause.
- A **refund-routing step** that sends a chargeback dispute down the "goodwill credit, no review" branch when the dispute pattern matches a known fraud ring. The fraud team sees the pattern a quarter later in aggregated reporting.
- A **vendor-approval step** inside a procurement workflow that marks a supplier as "approved — security review on file" when the review on file is for a different legal entity.
- A **benefits-eligibility decision** inside an HR workflow that denies a parental-leave request because the policy rule it applied was the wrong one for the employee's region.

For these steps, latency and per-call cost are second-order. The specialist's job is to give the step every reasonable chance to be right, and to design what happens when it is not. CoT and self-check are the two reasoning patterns that move correctness; the fallback path is the graph structure that catches the residual. Everything in this chapter costs more tokens than a plain extract. It is bought back on the small number of steps whose failure cost dwarfs the token spend.

Which steps qualify is not a prompt-engineering decision. It is a risk-register decision, and it is explicitly a joint call with `ai-risk-engineer` (peer, level 25) and whichever business owner signed the workflow off in [`mod-101`](../mod-101-ai-workflow-specialist-position-and-foundations). The specialist designs; the risk register decides which seat gets the treatment.

## Chain-of-thought (CoT) prompting

The pattern is simple: ask the model to reason step-by-step BEFORE producing the final answer. Giving the model room to work through an intermediate state lifts accuracy on problems that benefit from decomposition — multi-step inference, numerical comparison, policy application, chained constraint satisfaction. It is a well-known effect in the literature; the specialist does not need to re-prove it, only to deploy it in the right seat.

### Two shapes

CoT shows up in two shapes at the workflow step, and the specialist should pick deliberately.

- **Explicit "think step-by-step" instruction in a general-purpose model.** The system prompt tells the model to reason out loud in a dedicated section before emitting the final answer. This works with any chat model; the reasoning is in-band in the completion text. The cost is extra output tokens and extra latency.
- **Native reasoning-tier models.** A separate class of model performs reasoning in a reserved internal field — the completion returns a final answer, and the reasoning is either hidden or returned under a separate key. In both major surfaces, reasoning is opt-in via an explicit parameter and the raw trace is not returned in the clear. OpenAI's reasoning models (the o-series and reasoning-enabled GPT-5 and GPT-6 variants) require a `reasoning.effort` field on the Responses API or `reasoning_effort` on Chat Completions; the raw reasoning tokens are not visible in the response and are only available as an optional model-generated summary ([OpenAI reasoning guide](https://platform.openai.com/docs/guides/reasoning)). Anthropic's extended thinking on Claude Sonnet / Opus 4.x models requires an explicit `thinking: {type: "enabled", budget_tokens: N}` (manual mode, deprecated on Claude 4.6 and rejected by 4.7 and later) or `thinking: {type: "adaptive"}` with an `output_config.effort` setting (adaptive mode) on the Messages API, and the response returns summarized `thinking` blocks alongside `text` blocks rather than the raw trace ([Anthropic extended thinking docs](https://platform.claude.com/docs/en/build-with-claude/extended-thinking)). Google Gemini thinking variants expose a similar opt-in on Vertex / AI Studio.

The two shapes are not substitutes. Reasoning-tier models typically produce stronger reasoning but cost more per call and have a narrower provider surface; the "think step-by-step" instruction works everywhere but gives the model less help and is easier to prompt-inject. The design choice is per-step, not global.

### When CoT helps and when it does not

CoT earns its cost on problems the model has to decompose. It does NOT help, and actively hurts, on steps that are pure classification over short inputs — tagging the sentiment of a one-sentence message, routing a two-line ticket to one of three queues, extracting a known field from a short form. For those steps CoT adds output tokens, adds latency, and buys nothing in accuracy. The specialist who reflexively bolts CoT onto every step is paying frontier-tier latency for small-model work.

A short heuristic: if a careful human doing the task would need to write anything down before answering, CoT is a candidate. If a careful human would answer in one glance, CoT is overhead.

### Keeping CoT auditable in the workflow trace

If the step uses non-reasoning-tier CoT (the explicit-instruction shape), the reasoning is in the completion text and the workflow needs to be able to store it, read it, and NOT pass it downstream as if it were the answer. The idiom is to require the model to put its reasoning in a dedicated section separate from the final answer:

```text
Think step-by-step inside a <reasoning>...</reasoning> block. After that block, emit the final answer as a JSON object matching the schema in the user turn. The <reasoning> block is for audit only; downstream automation reads only the JSON.
```

The extractor node after the LLM call splits the response into the reasoning block and the JSON answer. The reasoning goes into the workflow trace (and from there into whatever log sink [`mod-108`](../mod-108-workflow-observability-and-evaluation) is wiring up) for a reviewer to inspect; the JSON goes to the next node. The downstream graph never branches on the reasoning text, only on the structured answer. For reasoning-tier models the provider already hands back a separate reasoning field; the extractor just stores it instead of carving it out.

### The fallback path for reasoning-tier availability

Reasoning-tier endpoints are a narrower surface than general-purpose chat endpoints. They go down, they hit regional capacity limits, they have per-account quotas that trip before general-purpose quotas, and in some providers they are not yet GA in every region. A workflow that depends on a reasoning-tier model with no fallback is a workflow that fails the first time the provider throttles. The specialist's fallback is a non-reasoning-tier call with an explicit CoT instruction and a self-check wrapper. Accuracy drops versus the primary path; the workflow does not stop. Pairing with vendor-neutral routing from [`mod-104`](../mod-104-llm-provider-apis-in-workflows) also decouples the fallback from a single-provider failure — the fallback can point at a different provider entirely.

## Self-check prompts

A self-check is a second LLM call that reviews the first LLM's output and returns a judgement. It is the reasoning equivalent of the JSON-schema repair loop from chapter 05 — a structural check on the previous step's work before any irreversible action downstream.

### Two shapes

- **Same prompt, different model, compared.** The specialist re-runs the extract prompt against a second model (typically a different provider or a different tier) and compares the two answers. Agreement raises confidence; disagreement triggers the fallback. This is coarse — it treats "different model agrees" as a proxy for "answer is correct" — but it catches a class of errors where one provider is systematically miscalibrated on the input distribution.
- **Dedicated verify prompt.** A separate prompt asks a reviewer model to critique the first answer against the original constraints — "here is the input, here is the policy, here is the proposed answer; is the answer consistent with the policy given the input?" The reviewer returns a structured judgement. This is the shape the rest of this chapter uses.

### Where the self-check sits in the chain

Self-check belongs AFTER the extract stage and BEFORE validate and post-process, in the vocabulary from [chapter 03](03-prompt-chains-pre-extract-validate-post.md). Validate (schema conformance) and post-process (shape, enrichment, side-effect-free transforms) both assume the extracted answer is a reasonable candidate. The self-check is what makes that assumption safe to make.

### What the self-check outputs

The self-check is itself a structured-output step (chapter 05 is the mechanical reference). A workable response schema:

- `confidence`: an enum of `high`, `medium`, `low`.
- `pass`: a boolean. `pass=false` is a hard reject; the downstream Switch treats it like a low-confidence answer regardless of the enum.
- `reason`: an optional short string describing what the reviewer thought was off. Carried into the workflow trace. If medium-confidence routes back for a retry, the reviewer's reason is injected into the retry prompt as a specific complaint to address.

The downstream node branches on these fields. The prompt does not branch; the graph does.

### Cost discipline

A self-check roughly doubles the token cost of the step — one call for the extract, one for the review. For some steps it more than doubles, because the review prompt carries the original input plus the proposed answer plus the policy context. The specialist does not sprinkle self-check across every LLM step. It goes where the risk register says it goes: the handful of steps whose wrong-answer blast radius justifies the spend. `ai-risk-engineer` (peer, level 25) drives which steps qualify, with the risk register maintained alongside the workflow inventory from [`mod-101`](../mod-101-ai-workflow-specialist-position-and-foundations).

## The full fallback path

CoT and self-check together give the step two shots at the right answer. When the self-check comes back `low` or `pass=false`, the specialist still has to decide what the workflow does next. Three options are available; the specialist designs the mix explicitly in the graph, not inside the prompt:

1. **Retry at a higher tier.** Escalate from a general-purpose model to a reasoning-tier model (or from one reasoning tier to a frontier reasoning tier), optionally injecting the self-check's `reason` string as a specific critique to address. Spends more tokens to get a better answer on the same input.
2. **Hand off to human review.** Route the case to a deferral queue that a human owns. The queue, the SLA on it, and the identity model behind it are operational concerns picked up in [`mod-110`](../mod-110-workflow-deployment-and-lifecycle) (lifecycle) and [`mod-112`](../mod-112-change-management-and-enablement) (enablement of the reviewers).
3. **Return a safe default and flag.** Produce a conservative output (deny-by-default, keep-in-review, do-not-route-yet) and write a structured flag into the trace for later audit. Works where "do nothing automatically" is itself a legitimate outcome.

The decision tree lives in the workflow graph as a Switch node sitting after the self-check:

```text
                    [ Extract: primary (reasoning tier w/ CoT) ]
                                     |
                                     v
                       [ Self-check: different model ]
                                     |
                  +------------------+------------------+
                  |                  |                  |
               low / fail          medium              high
                  |                  |                  |
                  v                  v                  v
        [ Human-review queue ]  [ Retry at   ]   [ Validate +
        (mod-110, mod-112)      higher tier  ]    post-process ]
                                 w/ reason
                                 injected
                                     |
                                     v
                           [ Validate + post-process ]
```

Three branches, one node. The prompt is not making the decision; the graph is. Every branch is observable in the workflow trace — the same observability stance chapter 03 set up for the pre-extract-validate-post chain carries straight over.

## Worked example: benefits-eligibility classifier

A fictional HR workflow decides whether an employee's parental-leave request is auto-approved, auto-deferred to the benefits team, or denied with reason. The policy rules are quoted inline in the prompt (in practice they are retrieved from a policy store — that is the [`mod-106`](../mod-106-rag-as-a-workflow-step) extension of this pattern). The primary extract is a reasoning-tier model with CoT. The self-check is a different-provider model asked to verify the answer against the policy.

### Primary extract prompt

```text
SYSTEM
You are a benefits-eligibility classifier for parental-leave requests. You
apply ONLY the policy below. You do not infer unwritten rules. You put your
reasoning inside a <reasoning>...</reasoning> block; after that block, you
emit a single JSON object matching the schema in the user turn. The
<reasoning> block is for audit; downstream automation reads only the JSON.

POLICY
- Eligibility requires 12 months of continuous employment as of the leave
  start date.
- Regions EU and UK: 52 weeks of statutory leave available; auto-approve if
  eligibility is met and requested duration is 52 weeks or less.
- Region US: 12 weeks of FMLA-aligned leave available; auto-approve if
  eligibility is met and requested duration is 12 weeks or less.
- Any requested duration above the regional cap: do NOT auto-approve; defer
  to the benefits team.
- Employees under 12 months tenure: deny with reason "tenure".

USER
Input: {{employee_record_json}}
Request: {{leave_request_json}}
Schema: {"decision": "approve"|"defer"|"deny",
         "reason":   string,
         "policy_rule_cited": string}
```

### Self-check prompt

```text
SYSTEM
You are a reviewer. A previous model proposed a benefits-eligibility
decision. Verify the decision against the policy below and the input. You
are NOT re-deciding from scratch unless the proposed answer is clearly
wrong; you are judging whether the proposed answer is consistent with the
policy on this input. Respond with a single JSON object.

POLICY
<same policy block as the extract prompt>

USER
Input: {{employee_record_json}}
Request: {{leave_request_json}}
Proposed answer: {{primary_answer_json}}
Schema: {"confidence": "high"|"medium"|"low",
         "pass": true|false,
         "reason": string}
```

The Switch node that reads the reviewer's response routes `low` or `pass=false` into a human-review queue for the benefits team, routes `medium` into a retry against a higher reasoning tier with `reason` injected as a specific concern to address, and routes `high` into the validate-and-post-process branch that writes the approval or deferral into the HRIS. The trace captures the reasoning block from the extract, the full reviewer response, and the branch taken.

## Lane boundary

Adversarial evaluation of CoT and self-check — building the red-team harness that probes whether a prompt injection hidden in `{{employee_record_json}}` can corrupt the `<reasoning>` field, whether the reviewer model can be socially engineered into rubber-stamping, or whether the reasoning trace leaks policy content the attacker should not have seen — is `prompt-engineer` (peer, level 30, AI Workforce) and `ai-risk-engineer` (peer, level 25) work. The workflow specialist DESIGNS the fallback graph, picks which steps get a self-check seat, and hands the review-seat prompt to the peer roles for adversarial testing. The specialist does not build the attacker-side eval harness; chapter 07 of this module will touch the versioning discipline that makes those peers' work reproducible across the hand-off.

## Chapter summary

- High-stakes steps are those whose wrong answer has blast radius — mis-classified legal document, mis-routed refund, approved vendor on a stale review, wrong-region benefits decision. The risk register decides which steps qualify; `ai-risk-engineer` (peer, level 25) co-owns that call.
- Chain-of-thought (CoT) ships in two shapes: an explicit "think step-by-step" instruction for any chat model, or a native reasoning-tier model with a reserved reasoning field. Current reasoning-tier offerings include OpenAI o-series, Anthropic extended thinking, and Google Gemini thinking variants.
- CoT helps on multi-step inference, numerical comparison, and policy application; it is pure overhead on short-input classification. The heuristic is whether a careful human would need to write anything down.
- Non-reasoning-tier CoT must emit its reasoning inside a dedicated `<reasoning>` block the extractor strips before passing the answer downstream, so the trace captures the reasoning for audit while the graph never branches on it.
- Self-check is a second LLM call that returns `confidence` / `pass` / `reason`, sitting between extract and validate in the chain vocabulary from [chapter 03](03-prompt-chains-pre-extract-validate-post.md). It roughly doubles token cost per step and is deployed selectively.
- The fallback path is a Switch node in the graph with three branches: retry at a higher tier (optionally injecting the reviewer's `reason`), hand off to a human-review queue, or return a safe default and flag. The decision lives in the graph, not in the prompt.
- Adversarial evaluation of CoT and self-check — prompt injection into the reasoning field, reviewer-rubber-stamping exploits, reasoning-trace leakage — is `prompt-engineer` (level 30) and `ai-risk-engineer` (level 25) territory; the workflow specialist designs the seat the eval plugs into.
