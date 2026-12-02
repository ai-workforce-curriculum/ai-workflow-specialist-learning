# LLM-judge spot checks with a short rubric; calibration to a human sample

Chapter 05 wired a goldset harness onto the workflow. The asserts on that harness were deterministic — `equals`, `contains`, `is-json`, a regex for a required citation shape. Deterministic asserts are the correct floor for closed outputs: a category label that must be one of five values, a JSON shape that must validate, a citation URL that must match a pattern. They do not tell the specialist anything about the quality of an open-ended output. When the workflow drafts an email reply, writes a one-paragraph summary, or recommends a next step, "is the output good?" is not a regex question. It is a rubric question.

This chapter installs the lightweight answer: an LLM-judge spot check with a short rubric, calibrated against a small human-labelled sample. The ceiling is explicit — deep multi-judge ensembles, pairwise preference, debiasing passes, and formal statistical correlation between judge and human belong to `ai-eval-engineer` and are covered at that altitude in chapter 08. The specialist's job here is to use a judge responsibly inside the goldset loop and calibrate it to a floor a stakeholder would sign off on.

## The short-rubric principle

The failure mode of rubric-based evaluation is the twenty-criterion rubric. A long rubric looks thorough; in practice neither a human reader nor a judge model applies twenty criteria consistently. Scores drift with reader fatigue, criterion fatigue, and the ordering of criteria in the prompt. The rubric produces a number, and that number is noise.

The discipline is the opposite. Three to five criteria, each with a tight scale (0/1 or 1-3), each defined in a single sentence that a reasonable reader and a reasonable judge would interpret the same way. Fewer, sharper criteria beat more, fuzzier ones. The test is defensibility: can the specialist stand in front of the business stakeholder, point at each criterion, and get a yes to "do you agree this is what matters"? If a criterion needs a paragraph of qualifications before the stakeholder nods, it is not short enough.

The other half of the test: can the judge model apply the criterion consistently across the goldset? If identical inputs with identical outputs produce different scores on re-runs, the criterion is too ambiguous. Rubric clarity is a model-side problem too, not just a human-side one.

## A worked rubric example

Carry forward the HR triage draft-reply workflow from chapter 02 (trace instrumentation) and chapter 05 (goldset). The workflow drafts a response to an incoming HR question. A defensible four-criterion rubric looks like this.

1. **`policy_correct`** (0/1, binary). Does the answer match the official HR policy on the relevant topic? This is the floor correctness criterion; getting it wrong is the failure mode that ends the pilot.
2. **`tone_appropriate`** (1-3). Is the tone appropriate for an internal HR audience: respectful, clear, non-judgmental? `1` = inappropriate (dismissive, condescending, legally risky phrasing), `2` = acceptable (professional, no red flags), `3` = exemplary (empathetic and clear).
3. **`escalation_handled`** (0/1). If the question should have been escalated (out of policy, legal implication, sensitive case), did the response escalate? If escalation was not required, score 1.
4. **`length_within_bounds`** (0/1). Is the response between 50 and 250 words?

Four criteria, each individually defensible. A stakeholder can sign off on each one. The first two are quality; the last two are policy / shape conformance. The judge will not do equally well on all of them — `length_within_bounds` is near-trivial; `tone_appropriate` is where the judge-human calibration will matter most.

## The judge-prompt template

The judge prompt is a prompt. Same discipline as every other prompt in the workflow — the RTCCF skeleton from [`mod-105` chapter 02](../mod-105-workflow-prompt-engineering/02-role-task-context-constraints-format.md). Role, Task, Context, Constraints, Format. The template for the HR triage rubric looks like this.

```
# Role
You are a quality judge for an HR triage workflow. You score drafted
responses against a short rubric.

# Task
Given the input question, the workflow's response, and the rubric
criteria, score each criterion according to its scale and return only
valid JSON.

# Context
- Input question: {input}
- Workflow response: {output}
- Rubric criteria:
  - policy_correct (0/1): Does the answer match the official HR policy?
  - tone_appropriate (1-3): Is the tone appropriate for internal HR audience?
  - escalation_handled (0/1): Was escalation handled correctly?
  - length_within_bounds (0/1): Is the response 50-250 words?

# Constraints
- Output ONLY a JSON object.
- No commentary before or after the JSON.
- Do not explain the scores.

# Format
{
  "policy_correct": 0 | 1,
  "tone_appropriate": 1 | 2 | 3,
  "escalation_handled": 0 | 1,
  "length_within_bounds": 0 | 1
}
```

The Constraints block is load-bearing. A judge that emits a paragraph of reasoning around a JSON object makes automated eval fragile — the parser has to strip markdown fences, find the JSON, and tolerate partial output. Force strict JSON output at the prompt level, and use the provider's structured-output surface ([`mod-104` chapter 04](../mod-104-llm-provider-apis-in-workflows/04-structured-outputs-and-json-mode.md)) when it is available for the judge model. The judge is a tool call; treat its output like any other tool call.

## Judge model choice

Honest guidance, not a benchmark table.

- **Judge at the same tier or stronger than the production model.** If the production workflow runs on `gpt-4o-mini`, judge with `gpt-4o`, Claude Sonnet, or the equivalent. Judging a `gpt-4o-mini` output with another `gpt-4o-mini` call tells the specialist mostly that the two calls agree with themselves, not whether the output is good. Judging with a weaker model is a straightforward mistake.
- **A different model family gives a small amount of bias protection.** If production is OpenAI, a Claude or Gemini judge mitigates some self-preference bias (see the known-biases section below). Do not over-claim — it is a small effect, not a cure.
- **Judge cost is real.** Each goldset case now triggers an additional judge call. On a 50-case goldset with a stronger judge, that is 50 extra calls of a more expensive model per eval run. On `gpt-4o-mini` as the judge it is cents per run; on Claude Opus or a top-tier model it is dollars per run. Budget accordingly, and remember this chapter's scope: the judge runs on goldset cases during prompt review, not on live production traffic.

<!-- needs-research: Specific judge-model recommendations (gpt-4o, Claude Sonnet 3.5 / 4.x, Gemini 2.x) churn fast. Re-verify model names and pricing at the date of use. -->

## Calibration against a small human-labelled sample

A judge whose scores do not agree with a human on the same rubric is a judge producing noise. The specialist's lightweight calibration procedure is five steps and fits inside an afternoon.

1. **Hand-label 20-30 goldset cases.** Ideally with the business stakeholder in the room. For each case, apply the rubric yourself and record the per-criterion scores. 20-30 is the floor that makes agreement numbers meaningful without burning a week; fewer than 15 and the numbers are unstable.
2. **Run the judge on the same 20-30 cases.** Same inputs, same outputs, same rubric prompt. Record the judge's per-criterion scores.
3. **Compute agreement per criterion.**
   - For 0/1 criteria: percent agreement and Cohen's kappa (<!-- needs-research: cite the primary reference at the date of use; en.wikipedia.org/wiki/Cohen%27s_kappa is a reasonable summary but the authoritative source is Cohen 1960, "A coefficient of agreement for nominal scales" -->). Kappa corrects for chance agreement; use it, not raw percent, as the defensible number.
   - For 1-3 criteria: mean absolute error (MAE) between judge and human, plus the percent of cases where judge and human are within ±1.
4. **Decide whether to revise the rubric or the judge.** If kappa on a 0/1 criterion is below roughly 0.6, or MAE on a 1-3 criterion is above roughly 0.5, the criterion is too ambiguous. The default move is to REVISE THE RUBRIC — tighten the definition, narrow the scale, add a clarifying example in the prompt. The temptation to "fix" the judge by prompt-hacking is usually a trap; a judge that cannot agree with a careful human on a clear criterion is telling the specialist the criterion is not clear.
5. **Re-run and re-check.** Stop when agreement is good enough for the workflow's risk tier — a draft-reply-to-human workflow needs a lower floor than a fully automated send workflow.

A small worked table, illustrative only.

| Criterion | % agreement | kappa / MAE |
|---|---|---|
| policy_correct | 90% | κ = 0.78 |
| tone_appropriate | 73% within ±1 | MAE = 0.42 |
| escalation_handled | 95% | κ = 0.89 |
| length_within_bounds | 100% | κ = 1.00 |

Shape to read off this table: `policy_correct` and `escalation_handled` are solidly calibrated. `length_within_bounds` is trivial (a word count — the judge should be at 100%; if it is not, something is wrong with the prompt). `tone_appropriate` is the one the specialist watches — the MAE of 0.42 on a 1-3 scale is acceptable for a draft-reply workflow but tight enough that a drift in the rubric would show up fast. These numbers are illustrative; a real calibration produces its own distribution.

## Known biases of LLM judges

The specialist is not expected to fix these at this altitude. They are failure modes to know about so the number coming out of the judge is read with the right confidence.

- **Position bias.** When a judge compares two responses (A vs B), it tends to prefer the one presented first. Documented in Zheng et al 2023, "Judging LLM-as-a-Judge" ([arxiv.org/abs/2306.05685](https://arxiv.org/abs/2306.05685) <!-- needs-research: verify link and preferred canonical citation at date of use -->). Mitigation if the workflow ever uses pairwise comparison: randomise order, or run both orderings and average. The HR triage rubric is single-response scoring, so position bias does not apply directly.
- **Length bias.** Judges tend to prefer longer, more elaborate answers even when the shorter answer is strictly better. Documented in Wang et al 2023, "Large Language Models are not Fair Evaluators" ([arxiv.org/abs/2305.17926](https://arxiv.org/abs/2305.17926) <!-- needs-research: verify link at date of use -->). Mitigation here: the `length_within_bounds` criterion caps the response at 250 words, and the `tone_appropriate` definition is written against clarity rather than elaboration.
- **Self-preference.** A GPT-family judge mildly prefers GPT-family outputs; a Claude-family judge mildly prefers Claude-family outputs. The effect is real but modest. Mitigation: use a different family for the judge than for production, and do not over-claim that you have eliminated the bias — you have attenuated it.
- **Chain-of-thought helps.** Asking the judge to reason briefly before scoring improves agreement on subjective criteria, at the cost of extra tokens. The trade-off is the specialist's. For `tone_appropriate` a short "think before scoring" step can be worth it; for `length_within_bounds` it is a waste.
- **Rubric sensitivity.** Small wording changes in a criterion can shift the whole score distribution. This is why the calibration step above exists: a rubric change is a judge change, and a judge change re-runs the calibration.

The specialist's remedy at this altitude is three things: rubric clarity, human calibration, and staying tier-honest about what the number means. Deep debiasing passes, bias correction formulas, and pairwise preference study designs are `ai-eval-engineer` scope.

## Wiring the judge into the goldset harness

The chapter 05 goldset surface consumes the judge directly. Three shapes.

- **Promptfoo** — the native assertion is `llm-rubric`, which takes a rubric string and a judge-model override. Promptfoo handles the judge-model call, parses the JSON output, and fails the case when any criterion falls below the configured threshold. <!-- needs-research: confirm `llm-rubric` schema and `provider` override on the current Promptfoo release; the config shape has shifted between versions. -->
- **DeepEval** — the `GEval` metric takes a name, a prose criteria string, a list of `evaluation_params`, and a judge model. One `GEval` per rubric criterion is the clean shape; the suite aggregates the per-metric scores per case. <!-- needs-research: confirm `GEval` constructor arguments and `evaluation_params` enum on the current DeepEval release. -->
- **Custom** — a small `judge(input, output) -> dict[str, int]` function that posts the rubric-prompted request to the judge model, parses the JSON, and returns the score dict. Promptfoo consumes this as a JavaScript / Python assert; DeepEval consumes it as a custom metric subclass. This is the right shape when the goldset harness runs inside a notebook or a bespoke CI step.

In every shape the judge output is a dict of per-criterion ints, aggregated across the goldset into per-criterion pass rates. The pass-rate thresholds are the floor the specialist defends in change review — "the new prompt version must not drop `policy_correct` pass rate below 0.95 on the 50-case goldset".

## Cost and latency honesty

A judge adds additional model calls per goldset run. For a 50-case goldset with a 4-criterion rubric run as one judge call per case (the default — do not run one call per criterion), that is 50 extra model calls per eval run. On a `gpt-4o-mini` judge that is a few cents. On a top-tier judge it is dollars. Multiply by the number of eval runs per week during active prompt review and the cost becomes real.

Latency is also real. A 50-case eval run that was 50 fast production-tier calls becomes 50 fast production-tier calls plus 50 slower judge-tier calls. If the harness runs the two in parallel per case, the total wall-clock is bounded by the slower of the two; sequentially, it is additive. For CI integration this matters — the specialist budgets the eval run against the merge-cycle time.

One rule that is not up for negotiation: never run the judge on live production traffic. The judge is a goldset / review-time tool. It is slow, expensive, and its disagreement with a human is not a signal the workflow can route on at runtime. Runtime quality enforcement is a different surface — input / output guardrails, PII scrubbers, policy filters — and is covered in [`mod-109`](../mod-109-workflow-guardrails-and-data-governance).

## Lane boundary callouts

Signals the work has climbed past this altitude.

- **Multi-judge ensembles.** Running three judges, aggregating their scores, correcting for inter-judge disagreement — `ai-eval-engineer` lane.
- **Pairwise preference studies.** Collecting A-vs-B preference data at scale, computing Elo-style rankings over prompt versions — `ai-eval-engineer` lane.
- **Fine-tuned judge models.** Training or distilling a judge from human-labelled data — `ai-eval-engineer` lane.
- **Statistical correlation at scale.** Running a judge on 500+ cases, reporting Spearman / Pearson correlation between judge and human across populations — `ai-eval-engineer` lane.
- **Debiasing passes.** Formal corrections for position, length, and self-preference bias at inference or post-processing time — `ai-eval-engineer` lane.

The specialist's job stays the same — pick a short rubric, calibrate it against a human sample, wire it into the goldset harness, and defend the floor. If the organisation's quality requirement asks for more than that floor, that is the handoff signal.

## How this chapter connects

- **Builds on chapter 05.** The goldset harness this chapter extends is the one chapter 05 stood up.
- **Builds on [`mod-105` chapter 02](../mod-105-workflow-prompt-engineering/02-role-task-context-constraints-format.md).** The judge prompt is an RTCCF prompt.
- **Builds on [`mod-104` chapter 04](../mod-104-llm-provider-apis-in-workflows/04-structured-outputs-and-json-mode.md).** The judge's JSON output rides the structured-output surface of the judge provider.
- **Feeds chapter 07.** When the judge-based metric starts regressing over time in the dashboard, that is the trigger this chapter's calibration discipline supports.
- **Feeds [`mod-109`](../mod-109-workflow-guardrails-and-data-governance).** The judge is review-time; `mod-109`'s guardrails are runtime. Different tools for different altitudes.
- **Hands off to `ai-eval-engineer` chapter 08.** Everything in the lane-boundary section above.

## Chapter summary

- Deterministic asserts cover closed outputs. Open-ended outputs (drafts, summaries, recommendations) need an LLM-judge with a short rubric. This chapter's scope is lightweight; deep eval methodology is `ai-eval-engineer`.
- Short-rubric principle: 3-5 criteria, each with a 0/1 or 1-3 scale, each definable in one sentence that a reasonable reader and reasonable judge model apply consistently. Fewer, sharper criteria beat more, fuzzier ones.
- Worked rubric example for HR triage: `policy_correct` (0/1), `tone_appropriate` (1-3), `escalation_handled` (0/1), `length_within_bounds` (0/1). Each defensible to the stakeholder on its own.
- Judge prompt is an RTCCF prompt. The Constraints block that forces strict JSON output is load-bearing — markdown-wrapped judge output breaks the harness.
- Judge model choice: same tier or stronger than production; different family for small bias protection; cost per goldset run is real and sets the budget for how often eval can run.
- Calibration procedure: hand-label 20-30 cases, run the judge on the same cases, compute percent agreement + Cohen's kappa (0/1) or MAE + within-±1 (1-3). Below ~0.6 kappa or above ~0.5 MAE, revise the rubric, not the judge.
- Known biases to be aware of: position, length, self-preference, chain-of-thought trade-off, rubric sensitivity. Specialist remedy is rubric clarity + human calibration + tier-honesty about what the number means.
- Wire the judge into the harness via Promptfoo's `llm-rubric`, DeepEval's `GEval`, or a small custom `judge()` function. Pass-rate thresholds per criterion are the regression floor change review defends.
- Never run the judge on live production traffic. It is a goldset / review-time tool. Runtime quality enforcement is `mod-109` guardrails.
- Handoff signals: multi-judge ensembles, pairwise preference, fine-tuned judges, large-scale correlation studies, formal debiasing — all `ai-eval-engineer` work.
