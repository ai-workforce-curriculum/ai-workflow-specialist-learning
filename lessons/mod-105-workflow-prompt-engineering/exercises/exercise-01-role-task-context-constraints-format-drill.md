# Exercise 01: Role / Task / Context / Constraints / Format Drill

*__Estimated effort:__ 2 hours · __Output:__ before/after prompts, two provider-specific workflow exports, memo defending each RTCCF ingredient, raw run artefacts*

## Objective

Rewrite a deliberately vague "do the thing" prompt into the RTCCF skeleton (Role, Task, Context, Constraints, Format) from [chapter 02](../02-role-task-context-constraints-format.md), then wire the rewritten prompt into a working workflow step and A/B it against BOTH OpenAI and Anthropic on the same three test inputs. The point is not to prove either provider is better. The point is to internalise the skeleton by converting a prompt whose failure modes you can see in advance into one a reviewer can sign off on — and to catch where the skeleton's ingredients land in the request payload differently per provider (system turn vs. `system` field, for instance). The solution lives in the paired `ai-workflow-specialist-solutions` repo; do not look at it until your own artefacts are committed.

## Prerequisites

- Completed [chapter 02](../02-role-task-context-constraints-format.md) of this module.
- Completed `mod-103` — specifically, you have standing on a workflow platform (n8n, Zapier, Make, or equivalent) that you can author on.
- Working credentials for BOTH OpenAI AND Anthropic. Sandbox or org-provided accounts are fine; you will not burn meaningful spend on three inputs.
- A git repo (or equivalent versioned store) where you commit exercise artefacts under `exercise-01/`.

## Deliverables

All deliverables live under `exercise-01/` in your exercise repo. Nothing is "trust me, the UI looked fine".

- `prompt-before.md` — the vague prompt, committed verbatim before you touch it. This is the control.
- `prompt-after.md` — the RTCCF-structured rewrite. Each of the five ingredients is explicitly labelled, either as an HTML comment (`<!-- ROLE -->`, `<!-- TASK -->`, etc.) in the prompt body, or as a side-column table at the top of the file keyed to line ranges. A reviewer must be able to point at a character and say "that's doing the Constraints job".
- `step-openai.*` — the workflow export (JSON) or config dump plus screenshot of the step that calls OpenAI Chat Completions with your `prompt-after.md` rendered into `system` + `user` messages.
- `step-anthropic.*` — the same for Anthropic Messages (`system` top-level field + `messages` array).
- `README.md` — the memo. Defends each RTCCF ingredient with a one-sentence "this breaks if we DON'T do this" argument. See "What good looks like" below for the shape.
- `runs/` — raw response blobs captured from BOTH providers for EACH of the three test inputs defined under Steps. Six files minimum.
- No `secrets.md` strictly required this exercise, but if your platform does not externalise credentials by default, document your workaround.

## Scenario

Pick ONE of these three scenarios and commit to it in the README's first paragraph. Same scenario across both providers; same input shape; same output shape.

- **Meeting-notes action-item extractor** — input is raw meeting notes text; output is an array of `{owner, action, deadline}` objects. `deadline` may be ISO-date or the string `"unspecified"`.
- **Support-ticket priority classifier** — input is a ticket body; output is a single enum field `priority` with values `high`, `medium`, or `low`.
- **PR description auto-summariser** — input is a PR title plus a short diff summary; output is a 3-bullet executive summary suitable for a release-notes digest.

## Steps

1. **Pick your scenario.** One sentence in the README naming the pick. One sentence each defining input and output.
2. **Author `prompt-before.md` deliberately badly.** Write it the way a tired colleague would — one sentence, no role, no format, no constraints, no examples. Resist the urge to improve it. This is the artefact your "after" prompt has to beat.
3. **Identify the five missing ingredients.** In a scratch note or at the top of `prompt-after.md`, list which RTCCF ingredients the before prompt lacks and which specific failure mode each absence enables. This is the reasoning you will defend in the memo.
4. **Author `prompt-after.md` with each ingredient labelled.** Role in its own section; Task phrased as an imperative; Context slot for the input; Constraints enumerated; Format described with named fields, enum values spelled out, and an explicit `"unknown"` or `"unspecified"` escape hatch for ambiguous input.
5. **Render the after prompt into an OpenAI Chat Completions call.** Role content goes into the `system` message. Task + Context + Constraints + Format go into the `user` message (or you may split further — document your choice). Build the step on your workflow platform; export it.
6. **Render the after prompt into an Anthropic Messages call.** Role content goes into the top-level `system` field. The remaining ingredients go into the `messages` array. Build the step; export it.
7. **Define three test inputs.** One happy path (clearly parseable); one ambiguous (reasonable people disagree); one edge case (short, malformed, or missing information). Commit as `runs/inputs.txt`.
8. **Run both providers on all three inputs.** Capture the raw response blob — not just the parsed field — into `runs/openai-<n>.json` and `runs/anthropic-<n>.json`. Six files.
9. **Externalise credentials.** Grep the exported workflow JSON for your API keys. If anything prefixed `sk-` or `sk-ant-` appears, fix the credential reference and re-export.
10. **Write the memo in `README.md`.** See "What good looks like".
11. **Commit the lot** under `exercise-01/` and tag the commit `mod-105-ex-01` or equivalent.

## Acceptance criteria

- Both `prompt-before.md` and `prompt-after.md` are committed verbatim. The reviewer can diff them.
- The after prompt labels each of the five RTCCF ingredients explicitly — via inline HTML comments or a sidebar table. A reviewer can point to the Role characters, the Task characters, and so on, without guessing.
- Role lives in the OpenAI `system` message and in the Anthropic top-level `system` field. The reviewer will check that it does NOT appear in the `user` turn or the `messages` array. If your platform's connector forced otherwise, say so in the memo and justify.
- The Format section of the after prompt describes an output shape a downstream workflow node can parse without heuristics: named fields, enum values enumerated in full, and an explicit handler for unknown or missing values (`"unspecified"`, `"unknown"`, empty array, etc.).
- The `README.md` memo defends each of the five ingredient choices with a one-sentence "this breaks if we DON'T do this" argument. Generic "good prompts have structure" is not enough — be specific about the failure mode you prevented.
- `runs/` contains six raw response blobs (three per provider) against the same three inputs. Reviewer will diff shapes.
- No plaintext credentials in any committed artefact. Reviewer will grep. As of late 2026, OpenAI keys still begin with `sk-` (project-scoped `sk-proj-`, service-account `sk-svcacct-`, and admin `sk-admin-` are all `sk-`-prefixed variants) and Anthropic keys still begin with `sk-ant-`, so a grep for `sk-` catches both families; re-check your provider's current prefix list before you run this in case new variants have shipped.

## Stretch goals

- Add a deliberately ambiguous sixth test input designed to force the model to use your `"unspecified"` / `"unknown"` escape hatch, and commit the response. If the model fails to use the hatch, iterate on the Constraints section until it does — and document the iteration.
- Replace the prose FORMAT section with a native structured-output schema: OpenAI `response_format: {type: "json_schema", strict: true, ...}` on one side, Anthropic single-tool `tool_use` on the other. Note which RTCCF ingredients the schema subsumes and which still have to live in the prompt body. Chapter 05 previews this.
- Run the same after prompt against a third provider — Gemini or AWS Bedrock Claude — and record the response-shape differences in a short appendix to the memo.
- Measure latency per provider on the three inputs (wall-clock, three-run median per input) and record in a small table. Mark the numbers with `<!-- needs-research: measured YYYY-MM-DD -->` because latency moves week to week.
- Add a one-paragraph "what would change under adversarial input" section to the memo — what in the Constraints block protects you, what does not.

## What good looks like

- The memo reads like a short technical handover a successor specialist can absorb in five minutes and then defend every ingredient of the after prompt from the page. Not a bullet list — paragraphs.
- A reviewer who opens the after prompt can tell which character of the prompt is doing which of the five RTCCF jobs. If the reviewer has to ask "which bit is the Constraints?", the labelling has failed.
- The before/after diff is dramatic. If the before and after look close, your before prompt was not vague enough — redo step 2.
- The two provider exports are structurally parallel: the same ingredients in the same order, just placed into each provider's idiom. A reader doing a side-by-side can see that Role went to `system` in both cases, that the Task phrasing is identical, that Constraints survived the translation.
- The three raw run blobs per provider are retained even where responses were "obvious". The point is the artefact, not the answer.
