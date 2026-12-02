# Exercise 04: Few-Shot Example Selection Drill

*__Estimated effort:__ 2.5 hours · __Output:__ before/after prompts, 10+ eval set, before/after accuracy, memo*

## Objective

Take a classifier prompt that today ships with zero examples (or one trivially-chosen "look, here's the obvious case" example) and curate a deliberate set of three to five examples that each teach a distinct dimension of the task — happy path, ambiguous case, edge case, category boundary, refusal. Measure quality on a held-out mini eval set both before and after the change. The point of this drill is not to prove that adding examples helps; it is to internalise *coverage over duplication* as the rule governing which examples make the cut. A specialist who has done this drill can defend, for every example in a prompt, what that example is in the prompt to do — and can defend why they did not add the ten other easy examples they had on hand. This is the skill that separates "I added a few-shot block" from "I engineered the few-shot block".

## Prerequisites

- Completed [chapter 05](../05-few-shot-and-structured-output-prompts.md) of this module.
- Either (a) a working workflow platform from `mod-103` where you can run a single-step LLM call repeatedly, or (b) a willingness to run the eval calls directly against the provider API from a notebook or script per `mod-104`. Either is acceptable; commit whichever you used.
- A scoring method you can defend in one paragraph. Hand-labelled correctness is acceptable for an eval of this size. A second-LLM-as-judge is acceptable provided you commit the judge prompt verbatim.
- A git repo or equivalent where you commit the exercise artefacts under `exercise-04/`.

## Deliverables

All artefacts live under `exercise-04/` in your exercise repo.

- `prompt-before.md` — the current state of the prompt: zero examples, or one trivially chosen example. This is your baseline, not a strawman; it should be a plausible first draft that a hurried specialist might ship.
- `prompt-after.md` — the curated version with three, four, or five examples. Each example must carry an inline comment or sidebar note naming the single dimension it teaches (for instance: `<!-- dimension: ambiguous boundary between software and services -->`).
- `eval-set.jsonl` or `eval-set.csv` — a minimum of ten held-out inputs with their correct labels committed. "Held out" means these inputs do not appear, in whole or paraphrased, inside either prompt.
- `eval-method.md` — one paragraph on how you scored: hand-scored by you, scored by an LLM-as-judge (commit the judge prompt), or a mix. State the tie-breaking rule for borderline cases.
- `accuracy.md` — a small table containing before-accuracy, after-accuracy, and the exact test runs (date, model, temperature). One sentence of commentary is enough.
- `README.md` — the memo. See "What good looks like".

## Scenario

Pick ONE of these three scenarios and commit to it in the first paragraph of your `README.md`. Mixing scenarios is not permitted — the whole point of the drill is to build a tight example set for one specific task.

- **Toxic-comment flagger** over short Slack messages. Output is an enum: `toxic`, `borderline`, or `clean`.
- **Invoice line-item category classifier** over free-text invoice lines. Output is one of `software`, `hardware`, `services`, `travel`, or `other`.
- **Inbound marketing-email router** over the subject-plus-first-paragraph of an inbound email. Output is one of `press`, `marketing`, `support`, or `other`.

## Steps

1. **Pick the scenario** and write the one-paragraph scenario definition into `README.md`. State the input shape in one sentence and the output label set in one sentence.
2. **Author `prompt-before.md`.** Zero examples is fine. One trivially-chosen example is fine. Do not pre-engineer the baseline — you are measuring improvement against a real, plausible first draft.
3. **Build `eval-set.jsonl` FIRST, before you touch examples.** Minimum ten held-out inputs with correct labels. Deliberately include at least one ambiguous case, at least one edge case, and at least one boundary-between-two-labels case. Do not peek at eval items while writing few-shot examples; that is how you overfit.
4. **Score `prompt-before.md` against the eval set.** Record each item's input, expected label, model output, and correct/incorrect verdict in `accuracy.md`. Compute an overall before-accuracy.
5. **Diagnose the failures.** For each wrong item, name the dimension it failed on in one short phrase (e.g. "ambiguous software vs. services", "sarcastic clean message read as toxic"). This list is the input to step 6.
6. **Curate three to five examples that each cover one failing dimension.** Do not add an example that teaches the same dimension another already teaches. If you have more than five candidate dimensions, cut the ones whose failures were rare or low-cost. Tag each example inline with the dimension it teaches.
7. **Author `prompt-after.md`** with those examples in XML-tagged form, in the order chapter 05 recommends (happy path first, boundary and edge cases later, refusal last if you include one).
8. **Re-score against the same eval set.** Record after-accuracy in `accuracy.md`.
9. **Write the `README.md` memo.** Defend the dimensions you covered, name the easy examples you deliberately dropped, and state your approximate before-vs-after token footprint for the prompt.
10. **Commit everything** under `exercise-04/` and open a pull request against your exercise repo's default branch.

## Acceptance criteria

- `prompt-after.md` contains exactly three, four, or five examples. Not two. Not six. A reviewer will count.
- No two examples in `prompt-after.md` teach the same dimension. Each example carries an inline comment or sidebar note naming its dimension.
- Examples are wrapped in XML tags of the form `<example><input>…</input><output>…</output></example>` (or equivalent per chapter 05). Prose paragraphs labelled "Example 1:" do not count.
- `eval-set.jsonl` contains at least ten items, each with an input and a correct label committed.
- `accuracy.md` reports a before-accuracy AND an after-accuracy, with the methodology (hand-scored, LLM-as-judge) stated and the model name, temperature, and date of the test run recorded. An improvement is not required; a drop that you can defend in the memo is an acceptable outcome.
- Approximate total token footprint of `prompt-before.md` and `prompt-after.md` is noted in the memo. Mark the figures with `<!-- needs-research: tokens-per-character depends on tokenizer -->` since the exact count depends on the tokenizer in use.
- The `README.md` memo explicitly defends why you did NOT simply add every easy example you had. A memo that reads "I added examples and accuracy went up" fails this criterion.

## Stretch goals

- Push the after prompt to seven examples (two beyond the exercise ceiling) and measure whether accuracy climbs further or plateaus. Record the diminishing-return curve in `accuracy.md`.
- Swap the model to a weaker tier (for example, a smaller or older model in the same family) and re-score both the before and the after prompt. Note whether the curated example set carries the weaker model further than the baseline did.
- Add an explicit refusal example (an input where the correct output is a refusal label, such as "cannot classify — insufficient context") and verify on a held-out refusal eval case that the model emits the refusal label rather than guessing.
- Write a one-paragraph note on what you would monitor in production to detect the first eval item on which the after prompt regresses — i.e. the earliest signal that your curated set has aged out.

## What good looks like

- A reviewer opens `prompt-after.md` and, in one sentence per example, can say what dimension that example teaches. There is no example whose purpose is unclear.
- The before-and-after accuracy numbers are reproducible: a second specialist checking out the repo on the same model and temperature gets substantially the same figures.
- The improvement — or the deliberate non-improvement — is defensible on paper. If accuracy went up by six points, the memo explains which failing dimensions those six points came from. If accuracy went up by one point, the memo is honest about that.
- The memo does not read as "I added more examples and it got better". It reads as "I measured the baseline, diagnosed the specific failures, picked the dimensions worth covering, and these four examples cover them. Here are the three examples I had queued up that I did not include, and why."
