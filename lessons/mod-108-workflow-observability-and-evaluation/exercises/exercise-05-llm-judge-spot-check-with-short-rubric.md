# Exercise 05: LLM-judge spot check with short rubric

*__Estimated effort:__ 3 hours · __Output:__ short rubric, judge prompt, 20-case human-labelled sample, calibration table, judge wired into goldset*

## Objective

Add an LLM-judge spot check to the exercise-04 goldset for the open-ended quality criteria (tone, policy correctness, completeness) that deterministic asserts can't check. Calibrate the judge against a 20-case human-labelled sample. Wire the judge into the Promptfoo (or DeepEval) config from exercise 04. The specialist leaves the drill with a defensible judge whose agreement with a human labeller is numerically tracked.

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 06](../06-llm-judge-spot-checks-and-calibration.md).
- Completed exercise 04 so there is a goldset and a Promptfoo / DeepEval config to extend.
- Access to a stronger judge-tier model than the production model (a flagship tier while production is on a mini / fast tier, for instance; whichever tier split the organisation's current provider contract supports).
- Budget at most $3 of real spend on judge calls across the exercise.

## Scenario

Use the same scenario (A / B / C) as exercise 04. The rubric, judge prompt, and calibration numbers you produce in this exercise have to line up with the branches your goldset already covers — swapping scenarios half-way invalidates the calibration.

## Deliverables

All deliverables live under `exercise-05/` in your exercise repo.

- `rubric.md` — the short rubric: 3-5 criteria max, one sentence per criterion, scale per criterion (0/1 or 1-3). Each criterion defensible on its own.
- `judge-prompt.md` — the RTCCF-shaped judge prompt that emits STRICT JSON per the rubric. No commentary around the JSON. Follow chapter 06's template.
- `human-labels.jsonl` — 20 hand-labelled cases from the goldset. Each record: `id`, `input`, `output` (the workflow's actual output on that input, captured from a prior eval run), `human_labels` (dict of criterion → score), `labeller` (your name or a pseudonym), `labelled_at` (ISO timestamp). Labeller name is recorded for the inter-rater story even if only one labeller participated.
- `judge-labels.jsonl` — the judge model's scores on the same 20 cases. Same schema minus `labeller`.
- `calibration.md` — the calibration analysis:
  - Per-criterion agreement table (% agreement, Cohen's kappa for 0/1 criteria, MAE for 1-3 criteria).
  - A section on each criterion where agreement < 0.6 (kappa) or MAE > 0.5: what was ambiguous, how the rubric was revised, whether a second calibration run was needed.
  - A section on known LLM-judge biases the specialist chose NOT to fix at this altitude (position, length, self-preference) — cites Zheng 2023 and Wang 2023 if relevant.
- `promptfooconfig.yaml` (or the DeepEval test module) updated: the judge is wired as an `llm-rubric` assert (Promptfoo) or `GEval` metric (DeepEval) on at least 5 goldset cases.
- `README.md` — the calibration memo. Shape below.

## The calibration memo shape

The memo in `README.md` reads as a design-review handover. Paragraphs, not bullets. Structure:

- **Paragraph 1 — scenario, rubric.** Which of A / B / C, named criteria, scale per criterion.
- **Paragraph 2 — judge model choice and rationale.** Tier, provider, approximate cost per case, why it is a stronger tier than production.
- **Paragraph 3 — human-labelled sample sourcing.** How the 20 cases were picked; coverage across branches; whether multiple labellers were involved; honest about single-labeller limitations if that is the shape.
- **Paragraph 4 — the calibration numbers per criterion.** Agreement, kappa, MAE. Which criteria needed a rubric revision, and what the second-round numbers looked like.
- **Paragraph 5 — known biases cited but NOT fixed.** Position, length, self-preference. The `ai-eval-engineer` hand-off is named by role.
- **Paragraph 6 — how the judge is wired into the goldset.** Which assert / metric, which cases, and the invocation rate (goldset run on prompt change, not on every production invocation).

## Steps

1. **Pick the 3-5 criteria for the rubric.** One sentence each. No fuzzier criterion than you would ask a human colleague to apply consistently. If you cannot write the criterion in one sentence without qualifications, it is not short enough.
2. **Author `judge-prompt.md`.** Use the RTCCF skeleton from chapter 06 (Role / Task / Context / Constraints / Format). Force strict JSON output in the Constraints block. Use the judge provider's structured-output surface if available.
3. **Pick 20 goldset cases spanning branches.** Pull from exercise 04's goldset tags so coverage includes at least three branches (confident-answer, escalation, edge-case or equivalent for your scenario). Capture the workflow's actual output for each; do not re-generate on the fly during labelling.
4. **Hand-label the 20 cases.** Write down your scores BEFORE running the judge, to avoid anchoring on the judge's output. Commit `human-labels.jsonl` before the judge run.
5. **Run the judge on the 20 cases.** Capture scores into `judge-labels.jsonl`. Verify every record parses as valid JSON — if the judge sometimes returns markdown, fix the prompt before proceeding.
6. **Compute the calibration table.** For 0/1 criteria, compute Cohen's kappa (`sklearn.metrics.cohen_kappa_score` is the one-liner). For 1-3 criteria, compute MAE and the within-±1 rate. Put the table in `calibration.md`.
7. **If any criterion has kappa < 0.6 or MAE > 0.5: REVISE THE RUBRIC (not the judge).** Tighten the criterion, re-label 5-10 cases, re-run the judge, re-measure. Commit both the pre-revision and post-revision numbers; the calibration story is part of the deliverable.
8. **Wire the final judge into `promptfooconfig.yaml`** as an `llm-rubric` assert on at least 5 goldset cases (or the equivalent `GEval` metric in DeepEval). Pass-rate thresholds per criterion are the floor the goldset defends on change review.
9. **Write the calibration memo** and commit the lot. Tag the commit `mod-108-ex-05` or equivalent.

## Acceptance criteria

- `rubric.md` has at most 5 criteria. Each criterion is one sentence. Each uses a 0/1 or 1-3 scale.
- `judge-prompt.md` emits VALID JSON on 100% of 20 test invocations (no free-text leakage, no markdown fences). If the judge sometimes returns markdown, fix the prompt before claiming the deliverable.
- `human-labels.jsonl` has 20 cases spanning at least three branches from exercise 04's goldset tags. Each record has all required fields including `labeller` and `labelled_at`.
- `calibration.md` has a per-criterion agreement table with real numbers (not placeholders). Every criterion is at or above 0.6 kappa (or at or below 0.5 MAE on 1-3), OR the memo documents the revised rubric and the second-round numbers that reach the floor.
- Known biases are named (position, length, self-preference) and the lane boundary to `ai-eval-engineer` is cited by role.
- The judge is wired into the Promptfoo / DeepEval config, not a standalone script a reviewer has to run separately.
- No real API keys or stakeholder names in any committed file. A reviewer will grep.

## What good looks like

- The rubric is short enough that a human stakeholder could apply it to a sample in 5 minutes per case. A reviewer reading the rubric agrees each criterion is the right thing to measure without further explanation.
- The judge prompt is tight and unambiguous. A reviewer reads the prompt and knows exactly what the judge is scoring. The Constraints block carries weight — the JSON output shape is pinned.
- The calibration analysis is honest. Every criterion that moved between the first and second round is documented, and the pre- vs post-revision numbers are side by side.
- The judge's cost per goldset run is stated in USD, not hand-waved. The memo acknowledges that this cost scales with goldset size and judge-model tier, and names the invocation rate (per prompt-change, not per production call).

## Stretch goals

- **Second human labeller.** Have a colleague or the workflow's stakeholder label 10 of the 20 cases. Compute human-vs-human agreement as a comparison baseline to human-vs-judge agreement. The human-vs-human number is the ceiling the judge can plausibly reach.
- **Chain-of-thought toggle.** Run the judge with chain-of-thought enabled ("Before scoring, briefly reason about each criterion, then emit the JSON") and measure the agreement delta and cost delta. The trade-off is the specialist's; report it honestly in `calibration.md`.
- **Position-swap primer.** On 10 cases produce two workflow outputs (v1 and v2 from exercise 04), ask the judge for a pairwise preference, then swap the order and ask again. Count the position-bias rate. Primer for the debiasing work `ai-eval-engineer` owns.
- **Dashboard integration.** Integrate the judge-score distribution into the dashboard from exercise 02 (a sixth panel showing judge-average over time per `prompt_version`). Begins to close the loop between eval runs and the live dashboards.
