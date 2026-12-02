# Exercise 06: Prompt Versioning and Change Log Drill

*__Estimated effort:__ 2.5 hours · __Output:__ versioned prompt, CHANGELOG with 3 entries, eval reruns, rollback artefact, hand-off memo*

## Objective

Move an inlined workflow prompt out of the step's text box and into a managed substrate — either a platform-native prompt template (managed version id) or a git-tracked file (tag) — then author three deliberate versions of that prompt over the exercise, write a CHANGELOG entry per version in the shape chapter 07 defines, and execute a rollback. The point is to internalise that a prompt in production is code: versioned, reviewed, reversible, and accompanied by the "why" that a successor needs to pick it up without you in the room.

## Prerequisites

- Completed [chapter 07](../07-prompt-versioning-and-change-log.md) of this module; you have the SemVer-for-prompts mapping and the CHANGELOG entry shape to hand.
- Platform standing from `mod-103` — a workflow platform you can author on and publish from.
- A small stable eval set, 10 items minimum. Reuse the eval slice from exercise 04 if you have one; otherwise author a greenfield 10-item set and treat it as fixed for the duration of the drill.
- EITHER a platform that supports managed prompt templates (Copilot Studio prompt actions, AI Builder prompt gallery, n8n Prompt node, Zapier AI Actions library) and gives you addressable version ids, OR a git repo to serve as the version substrate with tags. Pick one. <!-- needs-research: platform-native prompt-versioning support shifts release-to-release; verify current support on your chosen platform before authoring. -->
- A prior workflow prompt you authored in an earlier mod-105 exercise (the RTCCF-structured one from exercise 01 is a good default). If none is to hand, author a small classifier prompt as v1.0 greenfield and declare so in the CHANGELOG.

## Deliverables

All deliverables live under `exercise-06/` in your exercise repo.

- `prompt.md` — the three versions of the prompt body, each addressable by a platform version id OR a git tag. If your substrate is a platform template, commit an export per version (JSON, YAML, or screenshot) rather than only pointing at the UI.
- `CHANGELOG.md` — three entries in the chapter 07 shape. Each entry contains: version id, date, author, one-paragraph "why", eval link, previous version id.
- `eval/v1.0-results.md`, `eval/v1.1-results.md`, `eval/v2.0-results.md` — the eval rerun for each version against the SAME stable eval set. Include per-item pass/fail and a short summary line.
- `rollback.md` — artefact or screenshot demonstrating that v1.1 is re-activatable AFTER v2.0 has been published. Platform version-id confirmation, git tag confirmation, or screenshot of the active version switching back — any of the three is acceptable, but it must be real evidence, not a claim.
- `handoff.md` — a short memo (one page or less) stating at what point this prompt would graduate out of your lane and into `prompt-engineer`-owned governance. Cite the lane boundary from chapter 07.

## Scenario

Pick ONE workflow prompt and carry it through three deliberate versions. Commit to the pick in the first paragraph of `prompt.md`.

- **v1.0 — initial.** The prompt you already have, moved verbatim out of the inline text box into the versioning substrate. No behaviour change. Publish; run the eval.
- **v1.1 — MINOR.** Add two few-shot examples to the prompt (reuse exercise 04's selection discipline if you have it). The schema is unchanged; downstream parsing is unchanged. Publish; rerun the eval.
- **v2.0 — MAJOR.** Change the output schema from a single enum to an object `{enum, confidence}`. The downstream parse contract changes — this is explicitly why it is MAJOR. Publish; rerun the eval.

Same prompt lineage throughout. Same eval set throughout. Same input shape at v1.0 and v1.1.

## Steps

1. **Pick your substrate.** Platform-native template OR git-tagged file. Record the choice and the reason (one paragraph) at the top of `prompt.md`.
2. **Move the inlined prompt out of the step.** The step should reference the template by id or read the file by path; no prompt body lives in the step's text field after this point.
3. **Publish v1.0.** Mark it as the active version. Capture the version id or tag.
4. **Run the eval against v1.0.** Record per-item results in `eval/v1.0-results.md`.
5. **Write the v1.0 CHANGELOG entry.** Chapter 07 shape. The "why" paragraph for the initial version should state what the prompt does and why it exists; "previous version id" is `none`.
6. **Author v1.1.** Add two few-shot examples. Nothing else changes.
7. **Publish v1.1 and rerun the eval.** Record results in `eval/v1.1-results.md`. You expect no regression on the stable slice; few-shot additions should not drop prior cases.
8. **Write the v1.1 CHANGELOG entry.** Cite the eval and the previous version id.
9. **Author v2.0.** Change the output schema from a single enum to `{enum, confidence}`. Update any schema or parsing hints in the prompt body accordingly.
10. **Publish v2.0 and rerun the eval.** Record results in `eval/v2.0-results.md`. You expect a measurable behaviour change downstream — the parse contract moved.
11. **Write the v2.0 CHANGELOG entry.** The "why" paragraph must say explicitly why this is MAJOR rather than MINOR (the parse contract broke).
12. **Execute the rollback.** With v2.0 live, re-activate v1.1. Capture the evidence into `rollback.md` — screenshot, platform confirmation, or git checkout log.
13. **Write the hand-off memo.** In `handoff.md`, state the signals that would trigger graduation of this prompt (and the library it would join) out of your lane into `prompt-engineer`-owned governance.

## Acceptance criteria

- Three versions exist and are individually addressable — platform version id or git tag. A reviewer can fetch any of the three without asking you.
- `CHANGELOG.md` contains an entry per version. Each entry has: version id, date, author, one-paragraph "why", eval link, previous version id. The chapter 07 shape is followed; it is not reinvented.
- The SemVer mapping is consistent with chapter 07: v1.0 initial; v1.1 is MINOR (behaviour tweak, no contract change); v2.0 is MAJOR (schema/parse contract change).
- The eval rerun shows a measurable behaviour change at v2.0 (downstream parsing differs) AND no regression on the stable slice going v1.0 to v1.1. Few-shot additions should not drop prior cases; if they do, fix the prompt before publishing v1.1.
- The rollback step is actually executed and captured. "I could roll back if I wanted to" is not enough; the artefact must show the previous version made active after the new one.
- `handoff.md` names the concrete signals that would trigger the hand-off to `prompt-engineer` — for example "prompt library exceeds N prompts", "more than M active maintainers", "external compliance audit required", or an SLA that the specialist lane does not own. Vague gestures do not count.

## Stretch goals

- Register the prompt in a third-party prompt-management tool — LangSmith, Langfuse, Humanloop, PromptLayer, or Promptfoo. Pick one. Mark any specific feature claim with `<!-- needs-research -->`; these tools' versioning and eval features move. <!-- needs-research: third-party prompt-management tool features (versioning, gated promotion, eval integration) shift release-to-release. -->
- Add a PATCH release v1.1.1 that fixes a typo in the prompt body. Demonstrate — in the CHANGELOG entry — that no eval rerun was required because the change is cosmetic. State the rule you used to decide that.
- Set up a pre-promotion gate: a published version cannot be marked `active` in the workflow until the eval for that version has been attached to the CHANGELOG entry. Describe the mechanism (platform approval step, a reviewer checklist, or a CI check on the git repo).

## What good looks like

- A successor specialist opens `CHANGELOG.md` cold and reconstructs the decisions behind each of the three versions without a conversation. The "why" paragraphs are specific — they cite the eval, the parse contract, or the downstream node that cared.
- The rollback artefact makes it obvious that every version is reversible in a single action. There is no "we would have to rebuild v1.1 from memory" scenario.
- The hand-off memo makes the lane boundary to `prompt-engineer` concrete rather than theoretical. A reader can tell whether this prompt is still in the specialist lane today and what would have to change for it to move.
- The exercise repo, viewed as a whole, reads like a prompt treated as production code: versioned, reviewed, eval-gated, reversible, and accompanied by the memo that explains when it stops being yours to own.
