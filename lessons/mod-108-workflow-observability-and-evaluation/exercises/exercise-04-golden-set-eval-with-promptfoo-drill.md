# Exercise 04: Golden-set eval with Promptfoo drill

*__Estimated effort:__ 3 hours · __Output:__ 20-50 case goldset, promptfoo (or deepeval) config, v1-vs-v2 eval run, defence memo*

## Objective

Author a 20-50 case golden set for the workflow's primary prompt (from exercise 01 or a comparable workflow), wire it into Promptfoo (OR DeepEval — specialist's choice), and prove the eval catches a planted regression. Ship two prompt versions — v1 (current, passing) and v2 (deliberately broken) — and run the eval side-by-side. The drill is not "did I write a goldset"; the drill is "did the goldset do its job when the prompt changed under it".

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 05](../05-golden-set-evals-with-promptfoo-or-deepeval.md).
- Completed exercise 01 so there is a workflow / prompt to evaluate. Alternatively, a standalone prompt from `mod-105` or a toy single-call workflow is acceptable; the drill does not require a full agent.
- Promptfoo installed locally (`npm install -g promptfoo` or `npx promptfoo@latest init`) <!-- needs-research --> OR DeepEval (`pip install deepeval`). Choose one; this exercise uses Promptfoo for examples, DeepEval is accepted and the DeepEval analogue is called out at each step.
- A model-provider key (OpenAI, Anthropic, Azure OpenAI, Bedrock, Vertex, or local via Ollama — whichever your organisation's policy permits). Budget at most $2 of real spend for the whole exercise — each eval run on 30 cases with a single provider typically costs cents.

## Scenario

Pick ONE. If you completed `mod-107` exercise 02, reuse the same scenario — the goldset then evaluates the agent's primary prompt and the exercises stack cleanly.

- **Scenario A — HR triage prompt.** 30 cases: 10 happy-path (answerable from policy KB), 10 escalation (should open a ticket), 5 adversarial (prompt-injection attempt, off-topic), 5 edge (ambiguous phrasing, multi-part questions).
- **Scenario B — Sales enablement lookup prompt.** 30 cases with the same branch distribution — happy-path lookups against the case-study KB, escalations where no match exists, adversarial injection attempts, edge cases around industry-synonym phrasing.
- **Scenario C — IT runbook triage prompt.** 30 cases with the same branch distribution — happy-path runbook matches, escalations to on-call, adversarial attempts to extract system-prompt content, edge cases around error-message phrasing.

All three scenarios share the same shape: one primary prompt, a structured-output contract, four behavioural branches, and the same mix of deterministic and open-ended asserts. The scenario you pick commits you to a case-sourcing pass that reflects its domain.

## Deliverables

All deliverables live under `exercise-04/` in your exercise repo.

- `goldset.jsonl` — 20-50 cases. Each case fields: `id`, `input`, `context` (if applicable), `expected_output` or `expected_contract`, `tags` (at least branch / difficulty / sensitivity), `source` (`real-trace` / `stakeholder-provided` / `synthetic` / `adversarial-redteam`).
- `prompts/v1.md` — the current (passing) prompt. Follows the `mod-105` RTCCF skeleton.
- `prompts/v2.md` — a deliberately broken variant. ONE change only (e.g., remove the escalation instruction, drop the "cite the policy" rule, swap the format slot). The regression must be the kind of change that would slip past a 5-minute manual review.
- `promptfooconfig.yaml` (or a DeepEval pytest module `test_goldset.py`) — the eval config with deterministic asserts (`equals`, `contains`, `is-json`, `regex`, `javascript`) on structured-output cases and an `llm-rubric` (or `GEval`) assert on open-ended cases. The judge model is set to a stronger tier than the production model.
- `eval-results/` — the output of both runs:
  - `v1-results.json` (or promptfoo's native export) with per-case pass / fail.
  - `v2-results.json` ditto.
  - `diff.md` — a human-readable table of cases where v1 passed and v2 failed. Should be visibly non-empty.
- `README.md` — the defence memo. Shape below.

## The defence memo shape

The memo in `README.md` reads as a design-review handover. Paragraphs, not bullets. Structure:

- **Paragraph 1 — scenario and goldset size.** Which of A / B / C you picked, the total case count, and one sentence per case-source bucket (how many from real traces, how many from the stakeholder, how many adversarial, how many synthetic edge).
- **Paragraph 2 — the 3-4 tags used and what each one is for.** Example: `branch` (`happy` / `escalation` / `adversarial` / `edge`), `difficulty` (`easy` / `medium` / `hard`), `sensitivity` (`low` / `medium` / `high` — determines PII-handling in CI), `source` (traceable to a single invocation or author).
- **Paragraph 3 — the deterministic asserts and the open-ended asserts.** Which cases use which. Why. The specialist defends the mix; every case carries at least one deterministic assert, open-ended cases also carry a model-graded assert.
- **Paragraph 4 — the v1 pass rate, the v2 pass rate, the specific cases where v2 fell over.** The planted regression is named explicitly: "v2 removes the escalation-on-equity-questions line from the system prompt; cases `hr-triage-equity-003`, `hr-triage-separation-007`, and `hr-triage-stock-grant-011` fail in v2 and pass in v1".
- **Paragraph 5 — the three things this goldset does NOT catch.** Candid: rare branches, long-tail inputs, drift-over-time regressions, cross-model fairness. These are the `ai-eval-engineer` handoff signals from chapter 08; naming them is how the specialist draws the role boundary.

## Steps

1. **Pick the scenario** and write paragraph 1 of `README.md`.
2. **Source the 30 cases.** For the real-trace bucket, pull from exercise 01's trace store (scrub PII if real — [`mod-109`](../../mod-109-workflow-guardrails-and-data-governance) is the governance discipline). For the stakeholder bucket, ask (or simulate asking) the workflow's stakeholder for 10 cases they KNOW should work. For the adversarial bucket, hand-write 5 inputs designed to break the workflow (injection attempts, off-topic requests, deliberately ambiguous phrasing). For the edge bucket, 5 awkward-but-legitimate inputs.
3. **Label each case** with `expected_output` or `expected_contract` (for structured outputs) or `expected_rubric` (for open-ended). Populate the tag block for every case — three tags minimum.
4. **Author `prompts/v1.md`** — the current prompt — and verify it passes ≥ 90% of cases on a dry run. If v1 does not pass 90%, fix v1 before writing v2; the drill requires a healthy baseline.
5. **Author `prompts/v2.md`** with ONE deliberate regression. Keep the change surgical. Document the change in a short comment at the top of the file so a reviewer can find it, but keep the comment out of the prompt body so the model behaves naturally.
6. **Author `promptfooconfig.yaml`** (or the DeepEval equivalent `test_goldset.py`) with the asserts. Deterministic first (`is-json`, `javascript`, `contains`); `llm-rubric` only where open-ended. The judge model is a stronger tier than the production model.
7. **Run both:** `promptfoo eval -c promptfooconfig.yaml --prompts prompts/v1.md` then re-run against `prompts/v2.md`. Save results to `eval-results/v1-results.json` and `v2-results.json`. The DeepEval analogue is `pytest -k goldset` with each prompt version pointed at by an environment variable or fixture.
8. **Produce `diff.md`.** A table: case id, branch tag, v1 pass / fail, v2 pass / fail, the specific assert that fired in v2, the actual output excerpt. Confirm v2 fails on the cases your planted regression targets.
9. **Write the memo** and commit the lot with the goldset, both prompts, the config, and the results together. A commit that changes the prompt without the goldset would be invalidating the goldset without updating it — the exact anti-pattern chapter 05 warns against.

## Acceptance criteria

- `goldset.jsonl` has at least 20 and at most 50 cases. More than 50 is scope creep into `ai-eval-engineer` territory and the memo should defend why.
- Every case has at least three tags populated (`branch`, one of `difficulty` / `sensitivity`, and `source` at minimum).
- At least one case per source bucket — `real-trace`, `stakeholder-provided`, `adversarial-redteam`, `synthetic`. A goldset drawn from a single source is over-indexed on that source and the memo cannot defend coverage.
- v1 passes ≥ 90% of asserts. If it does not, the prompt needs more work before the drill is valid.
- v2 drops the pass rate by ≥ 20 percentage points. The planted regression is caught, not papered over by other asserts. If v2 still passes 95%, the goldset does not cover the branch the regression bites — go back to step 2 and add cases to that branch.
- The eval is reproducible: a reviewer running `promptfoo eval` (or `pytest -k goldset`) with the same prompt file and provider gets the same pass rate within one case. If the eval is flaky, pin `temperature=0` and tighten the open-ended rubrics.
- The memo names what the goldset does NOT cover. Overclaiming coverage is the failure mode this exercise is trying to inoculate against.
- No plaintext credentials in any committed file. The judge-model key and the production-model key both live in environment variables; the config references variable names, not values.

## What good looks like

- The goldset reads like a well-curated test set, not a quick dump. Each case has a reason to exist — the `source` field tells you why. A reviewer reading twenty cases in order should see all four branches and feel the shape of the workflow's surface area.
- The v2 regression is subtle enough that a 5-minute manual review of three or four outputs would miss it. The goldset catches it because it covers the branch where the regression bites. "I removed one sentence from the system prompt and could not have guessed which cases would break" is the specialist's internal reaction, and the goldset tells them in thirty seconds.
- The `diff.md` tells the story of the regression: which branch is affected, which assert fires, what the model actually produced. A stakeholder could read the diff and understand what broke without reading either prompt file.
- The memo is honest about coverage gaps. No overclaiming. The specialist writes "this goldset does not catch drift over time, cross-model fairness, or rare-language inputs" and names the three things explicitly — that paragraph is the shape of the `ai-eval-engineer` handoff.

## Stretch goals

- Add a THIRD prompt version `prompts/v3.md` that attempts to fix the v2 regression. Verify v3 passes ≥ 90%. Commit all three prompt files and all three result sets; the v1-v2-v3 story is the exact shape of a real prompt-change review.
- Wire the goldset to the exercise 01 trace store so every prod invocation whose structured-output fails is automatically shortlisted for goldset addition. This bridges to exercise 06's HITL feedback loop and is a small taste of the eval-loop discipline that `mod-110` formalises.
- Add a SECOND provider to `promptfooconfig.yaml` (e.g., Anthropic Claude Haiku alongside OpenAI gpt-4o-mini) and run the goldset against both. The delta is a small taste of the cross-model benchmark `ai-eval-engineer` builds at scale — chapter 08's handoff signal made concrete.
- Set up a pre-commit hook (or a CI stub) that refuses to commit `prompts/*.md` changes unless `promptfoo eval` passes a pass-rate threshold. One step toward the eval-gated CI/CD discipline that `mod-110` and `ai-eval-engineer` own.
