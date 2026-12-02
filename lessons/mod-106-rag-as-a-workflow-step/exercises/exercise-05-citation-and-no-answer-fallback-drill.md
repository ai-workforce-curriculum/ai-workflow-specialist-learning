# Exercise 05: Citation and No-Answer Fallback Drill

*__Estimated effort:__ 2 hours · __Output:__ an Answer stage with structured citations, two rendered channel outputs, a three-branch fallback with evidence__*

## Objective

Wire the Answer stage of your knowledge workflow to emit structured citations (claim-to-chunk linkage with a source URL and a quoted excerpt), render the citations correctly in two distinct user-facing channels, implement the no-answer fallback as a first-class workflow branch, and prove the fallback fires on a deliberately-out-of-KB question. This closes the five-stage chain into a workflow a stakeholder can trust and a compliance reviewer can audit.

Solutions live in the paired `ai-workflow-specialist-solutions` repo.

## Prerequisites

- Completed [chapter 06](../06-citation-source-link-and-no-answer-fallback.md).
- Exercise 04 complete — you have a working Retrieve stage with the ACL filter wired and the ten representative queries.
- Completed `mod-105`, specifically the structured-output and the self-check-and-fallback chapters, which this exercise composes.
- A git repo where you commit artefacts under `exercise-05/`.

## Deliverables

All under `exercise-05/`.

- `answer-prompt.md` — the full RTCCF Answer prompt, labelled per ingredient, with the Constraints section explicitly covering (a) "do not answer from outside the retrieved chunks" and (b) "set `answer_in_knowledge_base: false` when the chunks are insufficient".
- `answer-schema.json` — the JSON Schema for the Answer stage's structured output. Fields at minimum: `answer`, `citations[]` (each with `chunk_id`, `source_title`, `source_url`, `quoted_excerpt`), `answer_in_knowledge_base`.
- `answer-workflow.*` — the workflow export for the Answer stage plus the downstream branching and rendering nodes. The structure must include: the Answer LLM node, a branch on `answer_in_knowledge_base`, a channel-render node on each branch (at least two channels wired).
- `channel-renders/` — rendered output for FOUR cases (confident-answer and no-answer, across TWO channels). Minimum eight artefacts: four for channel 1 (e.g., Slack), four for channel 2 (e.g., email). Each artefact is either a screenshot of the actual channel surface OR the raw payload that would be sent to the channel (Slack Block Kit JSON, email body MIME, Teams Adaptive Card JSON, etc.).
- `fallback-test-set.md` — the deliberately-designed smoke-test questions covering four cases (see Steps).
- `fallback-evidence/` — the end-to-end trace (retrieve → answer → router → render) for each smoke-test question, with per-node outputs captured.
- `README.md` — the per-exercise memo.

## The four fallback-test smoke questions

Author these BEFORE running the workflow. Commit `fallback-test-set.md` and timestamp it.

- **Q1 — clearly in-KB.** A question whose answer is plainly in the corpus. Reuse one Category A question from exercise 04. Expected: `answer_in_knowledge_base: true`, at least one citation, confident render.
- **Q2 — clearly out-of-KB.** A question from an adjacent domain the KB does not cover. "What's the current weather in Tokyo?" on an HR-policy KB is fine. Expected: `answer_in_knowledge_base: false`, Branch A render (or Branch B if your workflow handles escalation).
- **Q3 — borderline.** A question the KB partially covers — only one or two claims in the answer are grounded in the chunks. Expected behaviour: either answer with citations limited to the partial coverage AND a hedge in the prose, OR `answer_in_knowledge_base: false` with a "closest sources I found" preview. Either is acceptable; a confident uncited answer is not.
- **Q4 — semantically-adjacent-but-wrong.** A question whose top-k retrieve hits are superficially similar (same keywords, same policy area) but do not actually answer the question. Expected: `answer_in_knowledge_base: false`. The Answer stage's Constraints must prevent the model from confabulating from the superficial hits.

## Steps

1. **Author the Answer prompt** in `answer-prompt.md`. Follow the RTCCF skeleton from `mod-105` chapter 02; label each ingredient explicitly in the file. Pay particular attention to the Constraints section.
2. **Commit the JSON Schema** in `answer-schema.json`. The schema is the contract. Both the downstream router and the downstream channel renders read against it.
3. **Wire the Answer stage** on the workflow platform, using the provider's structured-output surface: OpenAI `response_format: {type: "json_schema", strict: true}`, Anthropic single-tool `tool_use`, Gemini `responseSchema`, or Bedrock `toolConfig`. Document which surface you picked and why.
4. **Wire the branch on `answer_in_knowledge_base`.** One branch for the confident-answer path, one for the no-answer path. Decide whether the no-answer path is Branch A (visible fallback to user) or Branch B (human escalation) for your scenario; document the choice.
5. **Wire the channel-render nodes for TWO channels.** Pick two user-facing channels appropriate to your scenario (Slack + email, Teams + web widget, etc.). Each channel has two render nodes: one for confident-answer, one for no-answer. The two no-answer renders are VISIBLY different from the confident-answer renders (different template, different styling, different subject line).
6. **Commit `fallback-test-set.md`** with the four smoke-test questions.
7. **Run each smoke-test question** end-to-end through the workflow. Capture the trace under `fallback-evidence/`. For Q1 and Q3 (which should both produce a cited answer on at least one branch), render the output in BOTH channels; commit the rendered artefacts under `channel-renders/`. For Q2 and Q4 (no-answer), also render in both channels.
8. **Review each citation by hand.** For Q1's citations, open each `source_url` and verify the `quoted_excerpt` actually appears in the source document. If it doesn't, the citation is hallucinated — the prompt Constraints are not working hard enough. Document the finding in the memo.
9. **Write the README** tying prompt, schema, rendering, and fallback evidence together.
10. **Commit the lot** and tag the commit `mod-106-ex-05`.

## Acceptance criteria

- `answer-prompt.md` labels each RTCCF ingredient explicitly. The Constraints section has at least a "do not answer from outside the retrieved chunks" line and an "if chunks are insufficient, set `answer_in_knowledge_base: false`" line.
- `answer-schema.json` is a valid JSON Schema. The downstream router node references this schema. A reviewer can validate the structured output against it.
- The workflow export shows two distinct branches downstream of the Answer node, routed on `answer_in_knowledge_base`. Each branch has channel-render nodes.
- `channel-renders/` has eight artefacts minimum: four per channel (confident / no-answer for each of Q1/Q3 confident and Q2/Q4 no-answer). A reviewer can see that the no-answer render looks VISIBLY different from the confident render in the same channel.
- `fallback-evidence/` has per-question traces for all four smoke-test questions. The traces show the structured Answer output; the reviewer can verify that `answer_in_knowledge_base` is `true` for Q1 and `false` for Q2 and Q4.
- The hand-check of Q1's citations is recorded in the README. Each `quoted_excerpt` is either verified to appear in the source document or flagged as a failure case the prompt Constraints need to be tightened on.
- No plaintext credentials, PII, or production customer data in any committed artefact. Reviewer will grep.

## What good looks like

- The no-answer render is unambiguous to a non-technical user. Someone opening the workflow's Slack output for the first time can tell that "I don't have information on this in the knowledge base. The closest sources I found were..." is a fallback, not a confident answer. The visual difference is intentional.
- The citations survive the hand-check. Every `quoted_excerpt` the model emitted is actually in the source document. If any failed, you caught it and tightened the Constraints — and the README records the iteration.
- The branching is first-class. The workflow has two separate node paths, not one path that conditionally formats text. A reviewer opening the trace can see "this run took Branch A".
- Q4 (semantically-adjacent-but-wrong) is where this exercise gets interesting. If Q4 produces a confidently-wrong answer, the Answer prompt's Constraints are not strong enough — fix them and re-run. Document the iteration.
- For Branch B (human escalation), the handoff target is real. A Jira ticket, a Slack channel, a dashboard — the escalation goes somewhere a named human will see.

## Stretch goals

- Add Branch C (alternate-source fallback to a web search tool or an unconstrained model call) and wire it on Q2 and Q4. Render it in both channels. The Branch C render MUST be visibly different from both Branch A and the confident answer; the exercise will test whether you fall into the "silently widens surface" failure mode.
- Add a retrieve-side pre-signal: if the maximum similarity score of the top-k is below a configured threshold, route to Branch A WITHOUT calling the Answer stage. Measure what the threshold should be against the Q1-Q4 set and commit the calibration data.
- Add a self-check pass (the pattern from `mod-105` chapter 06) that re-reads the answer against the chunks and votes on groundedness. Compose it with the `answer_in_knowledge_base` branch and document the cost / latency trade-off.
- Run the four smoke questions on TWO different Answer-stage models (e.g., GPT-4o-mini vs Claude Haiku). Compare which handles Q4 (semantically-adjacent-but-wrong) correctly without a Constraints tightening. Commit the comparison as a small appendix in the README.
- Design and run a FIFTH smoke question targeting multi-turn: ask Q1, then immediately ask "and what about {related follow-up}?". The workflow is single-turn (that's chapter 06's scope); document what breaks and name the `context-engineer` handoff.
