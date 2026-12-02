# Exercise 05: Self-Check and Fallback Pattern Drill

*__Estimated effort:__ 3 hours · __Output:__ extract prompt, self-check prompt, 3-branch workflow, 5 captured runs, cost memo*

## Objective

On a high-stakes classifier step, layer in three things that do NOT normally live together in a single-prompt workflow: (a) chain-of-thought with a dedicated `<reasoning>` block separated from the final answer; (b) a self-check prompt that scores the extract's confidence and returns a short reason; (c) a graph-level fallback path that routes low-confidence to a human-review queue, medium-confidence to a reasoning-tier retry with the self-check feedback injected, and high-confidence straight through. The point of the drill is to internalise two things at once: the token-cost / correctness trade-off of this pattern, and the fact that the fallback decision tree lives in the workflow graph, not in the prompt text. A reviewer should be able to point at the branches without reading a single prompt.

## Prerequisites

- Completed [chapter 06](../06-chain-of-thought-and-self-check-with-fallback.md) of this module.
- Completed `mod-103` — you have a working workflow platform (n8n, Zapier, or Make) and can author Switch-node branching on it.
- Working credentials for at least TWO providers (or two tiers of the same provider — e.g. a cheap model and a reasoning model) so the self-check can run on a DIFFERENT provider or tier than the extract.
- A risk-register entry — real or exercise-synthesised following the `mod-101` shape — that justifies why THIS step is worth the extra token cost of CoT + self-check + fallback. If you do not have a real one, author a one-paragraph synthetic entry and cite it from the cost memo.
- A git repo or equivalent where you commit exercise artefacts under `exercise-05/`.

## Deliverables

All deliverables live under `exercise-05/` in your exercise repo. Nothing is "just show me in the UI".

- `prompts/extract.md` — the extract-stage prompt. Explicit CoT instruction. The answer MUST sit outside the `<reasoning>` block; the `<reasoning>` tag is the demarcation.
- `prompts/self-check.md` — the self-check prompt. Takes the extract's `<reasoning>` + final answer as input and returns a structured `{confidence, reason}` payload. `confidence` is a three-value enum (`high` / `medium` / `low`); `reason` is a one-sentence string.
- `workflow.*` — the workflow export (JSON) or config dump + screenshot — showing the extract node, the self-check node, the Switch node, and the three distinct downstream destinations.
- `test-set/inputs.jsonl` — 5 synthetic test inputs, one object per line, deliberately chosen so that the batch spans all three confidence branches.
- `runs/` — one subfolder per test input, each containing: the extract response (reasoning + answer), the self-check verdict, the branch taken by the Switch node, and the final downstream output of that branch.
- `cost-memo.md` — a short memo covering the token-overhead estimate for CoT + self-check + retry vs. the baseline single-call step, plus the risk-register-based justification for paying that overhead on this specific step.

## Scenario

Pick ONE. Commit to it in the first paragraph of `cost-memo.md`. Both options MUST use synthetic or generic data; no real personal data in any input.

- **Benefits-eligibility classifier** over an inbound synthetic HR form. Output: `approved` / `denied` / `needs_review` enum plus a one-line rationale.
- **Loan-category router** over a synthetic loan-application summary. Output: one of `personal` / `small_business` / `mortgage` / `auto` / `other`.

## Steps

1. **Scenario sketch (one paragraph in `cost-memo.md`).** Name your pick. Define the input in one sentence; define the output in one sentence. Cite the risk-register entry (path or synthetic text) that puts this step in scope for the pattern.
2. **Author `prompts/extract.md`.** Role, task, context, constraints, format — reuse the shape from exercise-01 of this module. Add an explicit instruction: "Think step-by-step inside a single `<reasoning>` ... `</reasoning>` block. After the closing tag, emit ONLY the final answer in the required format." The final answer must be machine-parseable on its own.
3. **Author `prompts/self-check.md`.** Input is the extract's reasoning + answer; output is structured `{confidence: 'high'|'medium'|'low', reason: string}`. The prompt should name at least two concrete failure modes the judge is asked to look for (e.g. "the reasoning references a field that is not in the input"; "the answer contradicts a step in the reasoning").
4. **Stand up the workflow.** Extract node first; self-check node second on a DIFFERENT provider or tier; then a Switch node reading the self-check's `confidence` field.
5. **Wire the three branches of the Switch.** `high` goes to a forward node (passes the answer downstream). `medium` goes to a retry node that re-invokes the extract on a reasoning-tier model with the self-check's `reason` string injected into the prompt. `low` goes to a human-review queue node (queue row insert, Slack/email alert, or equivalent).
6. **Store but do NOT propagate the reasoning.** The forward node must store the extract's `<reasoning>` in the trace (platform log, DB row, or run file) but must NOT pass it on to the next workflow step. Only the final answer flows downstream.
7. **Define 5 test inputs in `test-set/inputs.jsonl`.** Choose them deliberately: at least one that should land on `high`, at least one on `medium`, at least one on `low`. Note in a header comment why you expect each case to land where it does. No real personal data.
8. **Run all 5 inputs end-to-end.** For each, capture extract reasoning + answer, self-check verdict, branch taken, and the final downstream output into `runs/<n>/`.
9. **Write `cost-memo.md`.** See "What good looks like" below.

## Acceptance criteria

- `prompts/extract.md` produces its reasoning inside a `<reasoning>` section that is syntactically separate from the final answer. A reviewer can parse the answer without parsing the reasoning.
- The forward node STORES the reasoning in the trace but does NOT pass it to the next node. A reviewer can inspect the trace and confirm the reasoning is there; a reviewer can inspect the downstream payload and confirm it is NOT.
- The self-check runs on a DIFFERENT provider or model tier than the extract, and returns a `confidence` enum restricted to `high` / `medium` / `low` plus a `reason` string. Document the provider/tier split in one sentence of `cost-memo.md`.
- The workflow has a Switch node with exactly three branches, each landing in a distinct downstream node (human-review queue, tier-up retry, forward).
- All 5 test inputs run through end-to-end and are captured in `runs/`; at least one run lands in each of the three branches.
- `cost-memo.md` includes a token-overhead estimate for CoT + self-check + retry vs. a single-call baseline for the same step. Mark the model-tier-sensitive figures with `<!-- needs-research: token cost per model tier shifts; verify against current vendor pricing -->`.
- `cost-memo.md` explicitly states that this cost is only justified for steps on the risk register, and cross-references [`../../mod-101-ai-workflow-specialist-position-and-foundations`](../../mod-101-ai-workflow-specialist-position-and-foundations).
- No real personal data in any test input. Reviewer will skim.

## Stretch goals

- Replace the self-check with a 3-voter majority: run the same self-check prompt against three different providers, take the majority verdict, and compare branch assignments against the single-judge version on the same 5 inputs. Note any disagreements in the memo.
- Swap the medium-confidence retry from "tier upgrade on the same prompt" to "cheaper fallback with a different prompt variant" (e.g. a few-shot version of the extract on the same tier) and measure whether the cheaper fallback would have been sufficient on your 5 inputs. If it was, document why and when you would still reach for the tier upgrade.
- Pick one of your 5 runs where the self-check caught a wrong extract. Write a one-paragraph post-mortem in `runs/<n>/post-mortem.md` on which ingredient failed — model choice, prompt wording, missing context, or ambiguous input — and what the self-check saw that the extract missed.

## What good looks like

- A reviewer opens `workflow.*` and can point at the fallback decision tree — the Switch node and its three distinct downstream nodes — without opening either prompt file. The branching is a property of the graph, not of a prompt.
- `cost-memo.md` answers the question "why is this step worth 2-3x the token cost of a single call" in one paragraph that cites the risk register. A successor specialist reads it and knows whether to extend the pattern to the next step they inherit or leave that step as a single call.
- The 5 captured runs read as a short tour of the pattern: a straightforward case goes through forward; a borderline case triggers the retry and the retry fixes it; a genuinely confusing case lands in human review, is picked up, and leaves a readable end-to-end trace.
- The trace separation is clean. Reasoning sits in the log for debugging and audit; downstream nodes see only the final answer. No reasoning leaks forward into user-facing output.
- The memo reads like a technical note, not a bullet list. British English. No emoji. Figures that depend on vendor pricing carry a `<!-- needs-research -->` marker and the date they were last checked (2026-12-02 if checked today).
