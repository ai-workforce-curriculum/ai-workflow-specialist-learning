# Exercise 06: Human-in-the-loop sampling drill

*__Estimated effort:__ 3 hours · __Output:__ sampling node wired into workflow, reviewer queue, 20 labelled cases, goldset diff, sampling-rate memo*

## Objective

Wire a HITL sampling step into a high-stakes variant of the workflow from this module. Route N% of invocations to a reviewer queue, produce 20 labelled cases (APPROVED / CORRECTED / REJECTED), and feed the CORRECTED and REJECTED labels back into the goldset from exercise 04. Defend the sampling rate with a specific number and name the three signals that would re-raise it. The drill proves the specialist can OPERATE the sampling loop from [chapter 07](../07-human-in-the-loop-sampling-for-high-stakes.md), not just describe it.

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 07](../07-human-in-the-loop-sampling-for-high-stakes.md).
- Completed exercises 01 and 04 in this module — an instrumented workflow is in place and the goldset exists to augment.
- A review-queue surface. ANY of:
  - LangGraph `interrupt()` + `Command` with a simple CLI or notebook resume harness.
  - Copilot Studio with a generative-action approval step.
  - Power Automate "Start and wait for an approval" action pointed at a Microsoft Teams approval card.
  - n8n with a Form trigger plus a Respond-to-Webhook node as a lightweight custom queue.
  - Argilla (<https://argilla.io/>) or Label Studio (<https://labelstud.io/>) hosted locally or on the free tier.
- A stakeholder (or a colleague playing the role) willing to label 20 cases as the reviewer. Honest note: if no one is available, self-review is acceptable for the drill, but the memo must call out the limitation explicitly.

## Scenario

Pick ONE high-stakes variant. The scenario commits you to a risk tier, a sampling pattern, and a reviewer persona.

- **Scenario A — HR policy question triage.** 10% post-action sampling. Reviewer: HR partner. The workflow drafts a policy answer with an escalation flag; the reviewer labels whether the answer matches policy AND whether the escalation flag fired correctly.
- **Scenario B — Legal clause suggestion.** A pre-action approval gate for ALL `clause_type = indemnity` outputs and 5% post-action sampling for every other clause type. Reviewer: in-house counsel or simulated counsel.
- **Scenario C — Compliance risk classification.** 20% post-action sampling. Reviewer: compliance officer or simulated. Labels: correct classification / corrected classification / rejected (not enough context to classify).

## Deliverables

All deliverables live under `exercise-06/` in your exercise repo.

- `workflow-export/` — the workflow with the sampling node wired in. Export format depends on surface:
  - LangGraph: `graph.py` with the `interrupt()` call and the `Command` resume logic.
  - Copilot Studio / Power Automate: the exported workflow JSON or solution package.
  - n8n: the exported workflow JSON.
- `reviewer-ui/` — a screenshot or export showing what the reviewer sees. Must include the INPUT, the OUTPUT, and enough CONTEXT (retrieved documents, policy references, flagged attributes) to label without leaving the UI.
- `queue/` — the sampled set. At least 20 invocations routed to the reviewer:
  - `cases.jsonl` — `input`, `output`, `context`, `review_id`, `sampled_at`.
  - `labels.jsonl` — `review_id`, `label` (APPROVED / CORRECTED / REJECTED), `corrected_output` for CORRECTED, `reason` for REJECTED, `labeller`, `labelled_at`.
- `goldset-diff.md` — the goldset BEFORE this exercise and AFTER. New cases drawn from CORRECTED and REJECTED labels; any rubric revision from recurring reviewer notes.
- `sampling-rate-memo.md` — the headline deliverable (shape below).
- `pii-and-consent-callout.md` — what data goes to the reviewer, whether it is pseudonymised, who the reviewer is, retention policy on the reviewer queue. Cross-reference `mod-109`.
- `README.md` — the defence memo pointing at the above.

## The sampling-rate memo shape

Paragraphs, not bullets. The memo reads as a one-page design doc.

- **Paragraph 1 — scenario, risk tier, sampling pattern.** Which scenario you picked, why this is high-stakes, which placement pattern you chose (pre-action gate / post-action review / shadow-mode).
- **Paragraph 2 — the chosen rate as a number.** Why that number for THIS workflow at THIS maturity. Cite the launch-rate ranges from [chapter 07](../07-human-in-the-loop-sampling-for-high-stakes.md) and justify any deviation.
- **Paragraph 3 — the three signals that would re-raise the rate.** Prompt-version change, dashboard red-band, external signal (audit, complaint cluster). Specific thresholds — "three complaints on the same case shape in a week", not "if complaints spike".
- **Paragraph 4 — the stratification applied.** Branch-based, user-segment-based, or both. If no stratification, defend "uniform sampling is fine for this workflow because ...".
- **Paragraph 5 — the data pipeline.** Sample → queue → label → goldset. The goldset-diff numbers go here (N new cases added, K rubric revisions triggered).
- **Paragraph 6 — the lane callout.** The DISCIPLINE of mandatory human review for regulated stages is `mod-109` governance; this exercise is the SAMPLING MECHANIC. If the scenario sits on a regulated surface, name the expected `mod-109` touchpoint.

## Steps

1. **Pick the scenario and the surface.** Author paragraph 1 of the memo before building anything.
2. **Design the sampling node.** For post-action, a random sampler (`if random() < rate: enqueue_for_review`) plus a sink. For pre-action, the interrupt-plus-resume pattern. For shadow, a parallel run of the alternate prompt.
3. **Wire it into the workflow.** Verify the sample lands in the queue when triggered — not a side script, an actual node a reviewer could point at in the export.
4. **Author the reviewer UI payload shape.** The reviewer sees INPUT + OUTPUT + CONTEXT and labels APPROVED / CORRECTED / REJECTED with `corrected_output` and `reason` respectively.
5. **Produce or replay 100+ invocations** against the workflow so the sampled 10% / 5% / 20% yields at least 20 queued cases. If real volume is thin, synthesise inputs that span branches (happy path, escalation, edge-case).
6. **Review the 20 cases.** Label each. Reviewer labels the record; the specialist does not self-grade silently.
7. **Run the goldset-augmentation script.** CORRECTED cases become new goldset entries with the corrected output; REJECTED cases become escalation-branch cases with the reason as the `expected_rubric`. Commit the before/after goldset.
8. **Write the memo, the PII callout, and the defence memo.** Commit the lot.

## Acceptance criteria

- The sampling node is actually in the workflow, not a side script. A reviewer can inspect `workflow-export/` and point at the node that performs the sample.
- The reviewer UI payload includes input, output, and context — enough to label without opening the orchestration platform.
- At least 20 cases are labelled. The labels distribution is reported (how many APPROVED, CORRECTED, REJECTED).
- `goldset-diff.md` is explicit: before-count, after-count, which cases were added, which rubric criteria changed if any.
- The sampling rate is defended with a specific number, not "feels right". Three re-raise signals are named with concrete thresholds.
- The PII-and-consent callout names the retention policy on the reviewer queue and the `mod-109` governance touchpoint.
- If the REJECT rate is greater than 10%, the memo honestly says the workflow is not production-ready and names the escalation (route to 100% review until the prompt is fixed).

## What good looks like

- The reviewer completes all 20 labels in a single sitting without having to ask the specialist a clarifying question. The UI payload is self-sufficient.
- The sampling-rate memo reads like a one-page design doc, not a diary. Each decision has a reason.
- The goldset diff surfaces new cases that would have been hard to synthesise — real reviewer notes often catch edge cases the specialist missed when building the goldset.
- The lane callouts are clean. The specialist is NOT setting policy on which workflows require HITL (that is `mod-109` + `ai-risk-engineer`); the specialist is WIRING the sampling discipline once the policy exists.

## Stretch goals

- Add an automatic re-raise trigger: a scheduled job that checks the dashboard's success-rate panel and raises the sampling rate from 10% to 25% when the band hits red for 2 consecutive days. The specialist's version is a cron plus a config update; the fully adaptive version is `ai-eval-engineer` / `agent-platform-engineer` scope.
- Pilot active learning on the queue: the sampler picks cases where the judge from exercise 05 and the `expected_contract` disagree, rather than purely random sampling. Labels from these cases are higher-value per reviewer-minute. Note explicitly in the memo that this is adjacent to the `ai-eval-engineer` lane.
- Add a Label Studio or Argilla integration so the reviewer has a dedicated UI with keyboard shortcuts, batch labelling, and queue analytics. Changes the character of the drill from "a spreadsheet of 20 rows" to "a reviewer-friendly tool".
- Author a short reviewer-training doc (one page) that a new reviewer could read and start labelling from. This is the artefact that makes the sampling loop OPERABLE by someone other than the specialist.
