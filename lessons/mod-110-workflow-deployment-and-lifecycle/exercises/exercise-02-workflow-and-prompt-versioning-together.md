# Exercise 02: Co-versioning a workflow and its prompts, rolling back, and writing the stakeholder release note

*__Estimated effort:__ 2 hours · __Output:__ co-versioned workflow + prompt tags, filled changelog entries, rollback log, stakeholder release note*

## Objective

[Chapter 03](../03-workflow-and-prompt-versioning-rollback-and-release-notes.md) argues that a workflow definition and its prompts must version TOGETHER under a single tag — otherwise "we promoted `v1.4` and rolled back to `v1.3`" is a sentence the specialist cannot defend, because `v1.4` of the JSON and `v1.4` of the prompt text are not the same artefact and the rollback is a reconstruction exercise instead of a one-step action. This exercise forces the co-versioning end-to-end on a workflow the specialist already owns, drives a deliberate regression through promotion, executes the rollback discipline from chapter 03, and produces the three stakeholder-facing artefacts the chapter named: the per-version changelog, the rollback log, and the release note in two flavours — the one shipped before the regression was discovered and the one shipped after the rollback.

The drill ends at four tagged states of the same workflow (`vA`, `vB`, `vC`), three changelog entries, one rollback log that reads like an incident write-up, and two release notes whose vocabulary would survive being pasted into a stakeholder's Monday morning email without edit. Reference [chapter 03](../03-workflow-and-prompt-versioning-rollback-and-release-notes.md) as the authoritative shape for the co-tag, the changelog fields, the rollback sub-disciplines, and the one-paragraph release-note template. Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 03](../03-workflow-and-prompt-versioning-rollback-and-release-notes.md).
- A workflow with at least one externalised prompt. The promoted workflow from [exercise 01](exercise-01-dev-stage-prod-promotion-dry-run.md) is the obvious candidate; the guarded workflow from [`mod-109 ex 01`](../../mod-109-workflow-guardrails-and-data-governance/exercises/exercise-01-pii-moderation-and-schema-guardrail-stack.md) is a fine substitute. A workflow whose prompt is inlined in the graph with no separate file is a poor fit — externalise it first (ten minutes) or pick a different workflow.
- A Git repository for the exercise artefacts. Local is fine; no remote is required. `git tag` and `git log --tags` must work.
- A regression signal. Pick ONE: the trace surface from [`mod-108 ex 01`](../../mod-108-workflow-observability-and-evaluation/exercises/exercise-01-trace-surface-standup.md) so a stakeholder-visible drop is observable, OR the goldset harness from [`mod-108 ex 05`](../../mod-108-workflow-observability-and-evaluation/exercises/exercise-05-goldset-harness.md) so an automated regression signal can trip. A workflow with no regression-detection surface is a workflow the rollback trigger cannot fire against.
- No model spend required beyond re-running the goldset (if that is the signal chosen) against three versions. Budget cap: $1 of real spend.

## Scenario

Pick ONE versioning scheme and defend it in the README. The pick is the first load-bearing decision in the exercise; a scheme chosen by default is a scheme that will drift the first time the prompt cadence diverges from the graph cadence.

- **Semver (`MAJOR.MINOR.PATCH`).** Pick this when the workflow has a stable downstream contract — another team, a report, a downstream automation that reads the output schema. The vB change in this exercise is a PATCH (a prompt copy-edit); the SemVer bump is from `v1.3.x` to `v1.3.(x+1)`.
- **Date-based (`YYYY-MM-DD` or `YYYY.MM.DD`).** Pick this when the workflow is internal-tooling with no external schema consumer and the stakeholder thinks in "Monday release" terms rather than version numbers. The vB tag is the date the regression shipped.
- **Hybrid.** SemVer on the workflow, date-based on the prompts. Pick this when the prompt cadence and the graph cadence are genuinely different — prompt copy-edits weekly, graph changes monthly. The release note ties the pair together in its header.

## Deliverables

All deliverables live under `exercise-02/` in your exercise repo.

- `workflow-vA.json` and `workflow-vB.json` — the orchestration-platform export of the workflow definition at each tag (`n8n` JSON, `Make` blueprint, `Copilot Studio` topic export, Power Automate ZIP, LangGraph module, platform-native equivalent). `vA` and `vB` MAY be identical bytes if the regression is prompt-only — call that out in the README.
- `prompts-vA/` and `prompts-vB/` — directories of prompt files (`.md` or `.txt`), one file per externalised prompt the workflow invokes. `prompts-vB/` carries the deliberate regression.
- `CHANGELOG.md` — one entry per tag in reverse-chronological order (`vC`, `vB`, `vA`), in the Keep-A-Changelog-adjacent shape named in [chapter 03](../03-workflow-and-prompt-versioning-rollback-and-release-notes.md) <!-- needs-research: confirm Keep-A-Changelog is still the common convention at date of use -->. Each entry carries version tag, deploy date, author, prompt co-tag, summary, guardrail changes, goldset result, and rollback plan.
- `rollback-log.md` — the incident-style write-up of the deliberate regression and its rollback. Shape: (1) what change landed in `vB` that caused the regression, (2) how the regression was detected (which signal, which timestamp, which threshold), (3) who made the rollback decision (named role, not "the team"), (4) the mechanics of the rollback (which tag was pulled, which import re-ran, which store needed migration), (5) the validation step post-rollback (goldset re-run, trace surface re-checked, downstream consumer re-confirmed).
- `RELEASE_NOTES.md` — the stakeholder-readable release note for `vB` BEFORE the regression was discovered. One paragraph. Signed by the specialist. The audience's vocabulary throughout — no `langchain` versions, no "refactored retrieval chain".
- `RELEASE_NOTES_vC.md` — the release note AFTER the rollback. One paragraph. Names explicitly that `vC` restores the behaviour of `vA`, acknowledges `vB` to the audience that saw it, and gives the symptom-to-owner path for any lingering effect.
- `README.md` — the defence memo. Paragraphs not bullets, under one page. Shape: (1) the versioning scheme chosen and why against the other two, (2) the regression and why it was caught (which signal fired, why the signal was watching), (3) the rollback decision and timeline (who decided, when, under what SLA), (4) what the release notes communicate vs what they deliberately hide, and why that hiding is correct.

## Steps

1. **Pick the versioning scheme.** Write paragraph 1 of the README BEFORE touching the repo. Defend the pick against the other two in three sentences.
2. **Tag `vA` across the workflow and the prompts.** Export the workflow definition into `workflow-vA.json`. Copy the current prompts into `prompts-vA/`. Commit, then `git tag vA` with a tag message that names BOTH artefacts ("workflow JSON + prompts at <date>"). Confirm with `git show vA`.
3. **Deliberately regress a prompt in `vB`.** Learner picks the regression — a weaker system prompt (drop the role framing, drop an instruction, drop a guardrail sentence), a missing instruction (remove the output-format constraint, remove the refusal clause), a bad few-shot example (replace a good example with an off-brand one, introduce a factual error the model will copy). Record the change you made in a comment at the top of the regressed prompt file so the rollback log can reference it.
4. **Tag `vB`.** Export the (possibly identical) workflow definition into `workflow-vB.json`. Copy the regressed prompts into `prompts-vB/`. Commit, `git tag vB` with a tag message that again names both artefacts. Write the `CHANGELOG.md` entry for `vB` at this moment — the chapter-03 discipline is to write the entry at ship time, not at incident time.
5. **Promote `vB` to the stage surface.** Import `workflow-vB.json` into the platform's stage environment (or to prod in a local-only workflow where stage is the only environment that exists). Run the workflow against two or three realistic inputs so trace data lands.
6. **Detect the regression.** Run the goldset against `vB` and record the regression in the run artefact, OR surface the quality drop on the trace dashboard and record which metric moved. Note the timestamp and the signal in the rollback log as "detection".
7. **Make the rollback decision.** Name the decider explicitly in `rollback-log.md`. If this is a one-person workflow, the decider is you; the log still names you and still records the decision moment separately from the execution moment, because an incident write-up where decision and execution collapse into the same sentence is a write-up the audit cannot reconstruct.
8. **Execute the rollback.** Re-import `workflow-vA.json` and `prompts-vA/` into the stage environment. Tag the restored state as `vC` in Git with a message that names `vC = vA` on behaviour and names the regression that `vC` reverts. Write the `CHANGELOG.md` entry for `vC` at this moment.
9. **Validate.** Re-run the goldset against the restored version and confirm the regression signal is cleared. Record the validation step in `rollback-log.md` — a rollback that reverts the import but does not validate recovery is a rollback the on-call engineer has not finished.
10. **Write the release notes.** `RELEASE_NOTES.md` is the one-paragraph note that would have shipped for `vB` BEFORE the regression was discovered — write it as if the regression did not exist. `RELEASE_NOTES_vC.md` is the one-paragraph note that ships AFTER the rollback, naming the restoration in the stakeholder's vocabulary without leaking implementation detail. Both are signed.
11. **Commit the full artefact set and tag the exercise.** `git tag mod-110-ex-02` on the final commit. Confirm `git log --tags` shows `vA`, `vB`, `vC`, and `mod-110-ex-02`.

## Acceptance criteria

- `git log --tags` shows three tags (`vA`, `vB`, `vC`) with tag messages that reference BOTH the workflow definition AND the prompt artefacts. A tag message that names only the JSON is a tag that did not co-version.
- `CHANGELOG.md` has one distinct entry per tag in reverse-chronological order, each carrying the version-metadata fields named in chapter 03 (version tag, deploy date, author, prompt co-tag, summary, guardrail changes, goldset result, rollback plan). "None" is a valid value for guardrail changes; a missing field is not.
- `rollback-log.md` names the decision MOMENT (timestamp), the DECIDER (named role), and the VALIDATION step (re-run goldset result or re-checked trace metric) as separate paragraphs. A log that says "we reverted the commit and it worked" does not pass — the three load-bearing moments have to be separable.
- `RELEASE_NOTES.md` and `RELEASE_NOTES_vC.md` are each ONE paragraph, user-facing, signed. A reader with no context on the workflow understands what changed, when it takes effect, and who to email if something downstream breaks.
- `grep -i -E 'langchain|refactor|retrieval chain|bump|dependency|sdk version'` across both release-note files returns nothing load-bearing. Implementation detail belongs in the changelog; the release note is for the stakeholder-visible slice.
- `prompts-vA/` and `prompts-vB/` differ on the prompt file(s) the regression touched and nowhere else. A reviewer can `diff -r prompts-vA/ prompts-vB/` and see the regression as a small, legible change.

## What good looks like

- The two release notes could be pasted into a stakeholder's Monday email as-is. The vocabulary is theirs — the surface they look at, the field they filter on, the symptom they would report — and the sign-off line names a human they can reply to.
- `rollback-log.md` reads like a real incident write-up a successor could learn from. The three load-bearing moments (detection, decision, validation) are named with timestamps and the narrative explains WHY the signal was being watched rather than just that it fired.
- `CHANGELOG.md` is a historical record a new team member can walk through on their first day and reconstruct the workflow's life without the specialist in the room. The rollback-plan field on `vB` names `vA` as the last-known-good tag, which is the field the `vC` entry's rollback execution proves out.
- The versioning scheme is defended against the other two in the README — the specialist can point at the prompt cadence, the downstream consumers, and the stakeholder's version-number literacy as reasons for the pick. A scheme chosen without that defence is a scheme the first drift will undo.
- The co-tag discipline is visible in the tag messages themselves. `git show vA` prints a message that mentions both the workflow JSON and the prompts; the specialist does not have to narrate the co-tag — the Git history does.

## Stretch goals

- **Wire the goldset into CI on every tag push** so regressions are caught before promotion rather than after. A GitHub Actions workflow (or GitLab CI equivalent) that runs the goldset against the tagged export and fails the build on red is the minimum shape; attach the first green run as evidence.
- **Write a second release note targeted at a DIFFERENT audience** — on-call engineer vs business owner, compliance partner vs end user — and commit both as `RELEASE_NOTES.md` and `RELEASE_NOTES.oncall.md`. Diff them in a short appendix of the README naming which sentences changed and which did not; the invariants are as revealing as the deltas.
- **Add a `retirement-plan.md`** for the terminal case where `vN` is the final version and the workflow is being pulled. Carry the retirement-release fields from chapter 03 — final version, downstream consumers being notified, state migrating elsewhere, trigger-disable date, archive location — in the stakeholder-readable one-paragraph shape.
- **Co-tag the governance surface alongside the workflow.** Copy the `policy-card.yaml` from [`mod-109 ex 02`](../../mod-109-workflow-guardrails-and-data-governance/exercises/exercise-02-data-minimisation-and-residency-drill.md) (or your own equivalent) into `policy-vA.yaml` and `policy-vB.yaml`, tag them under the same `vA` / `vB` strings, and prove that `git show vA -- policy-vA.yaml` reconstructs the governance posture at that version. This is the chapter-03 claim that rollback restores the policy card alongside the graph and the prompts.
- **Record a two-minute walkthrough** of the rollback as it happened — screen capture of the three tags in `git log --tags`, the goldset re-run clearing the signal, the re-import on the platform surface — and link it from `rollback-log.md`. A successor who inherits the workflow learns the rollback mechanics faster from the video than from the prose.
