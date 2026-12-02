# Exercise 01: Dev → stage → prod promotion on one platform

*__Estimated effort:__ 2.5 hours · __Output:__ promotion log, environment-parity checklist, before/after workflow export diff, defence memo*

## Objective

[Chapter 02](../02-dev-stage-prod-promotion-on-the-platform-and-git-backed.md) argues that a specialist who edits a prompt in the live workflow, flips a credential on a running node, or republishes in place ships an INCIDENT the moment any of those edits misbehaves, and a specialist who moves the same change from a sandbox copy through a stage copy and only then into production ships a RELEASE the next reviewer can read. The claim only lands if the specialist can execute it end-to-end on a platform their organisation will actually run — not as a diagram, but as two named environments (three if a real prod surface exists), a credential inventory that does not leak between them, and an export diff that proves the promotion lifted exactly one change.

This exercise is where that claim gets proved. The specialist picks a platform, picks one of the three promotion modes from chapter 02, and walks a real workflow from dev to stage to prod (or to a labelled "pretend-prod") while recording the mechanics in artefacts a peer could read without the specialist in the room.

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 02](../02-dev-stage-prod-promotion-on-the-platform-and-git-backed.md).
- Access to a chosen platform — `n8n` self-hosted or `n8n` Cloud, `Make` on a team or paid plan with scenarios, `Copilot Studio` bound to a `Power Platform` tenant with at least a developer environment, or `Zapier` on a tier that permits multi-environment work. <!-- needs-research: confirm each platform's current multi-environment entitlements, project / workspace / environment naming, and whether the chosen tier includes the needed promotion surface at date of use -->
- A workflow to promote — the bounded agent from `mod-107` exercise 02, the RAG chain from `mod-106` exercise 05, the guarded workflow from `mod-109` exercise 01, OR a fresh three-step workflow (`receive_input` → `call_model` → `write_downstream`) if none of the earlier artefacts are to hand.
- Budget cap: little-to-no real spend. This is a MECHANICS drill. Cap at $2 if a real model call runs during the stage goldset sweep.

## Scenario

The learner picks ONE promotion mode from chapter 02 and defends the choice in paragraph 1 of the README. All three modes satisfy the exercise; the point is to pick the one the organisation will actually run and prove it works.

- **Mode 1 — platform-native environments.** `n8n` Cloud projects, `Make` team workspaces with a dedicated staging workspace, `Copilot Studio` environments on a `Power Platform` tenant, or the full `Power Platform` ALM solution-and-pipeline path (unmanaged in dev, managed in stage and prod). Promotion is a platform-native action; rollback is a revert to the previous named version in the platform's version-history UI.
- **Mode 2 — platform-native export / import.** `n8n` workflow JSON export, `Make` blueprint JSON, or a `Power Platform` managed solution zip exported by hand. The artefact is checked into Git; the specialist imports it into each target environment and rewrites environment-specific IDs (credentials, connections, variables) against the target's inventory.
- **Mode 3 — Git-backed workflow-definition workflow.** Mode 2's exported artefact lives on a branch, a pull request reviews the diff, and a merge fires an import into the target environment. Rollback is a `git revert` of the merge plus a re-run of the import step. Requires that the chosen platform support mode 2 — `Zapier` largely closes this mode off. <!-- needs-research: confirm current Zapier export surface and multi-environment pathway at date of use -->

## Deliverables

All deliverables live under `exercise-01/` in your exercise repo.

- `promotion-log.md` — narrative record of the drill. Open with the chosen platform, the chosen mode, and the workflow being promoted. Then one section per environment (`dev`, `stage`, `prod` — use a labelled `pretend-prod` section if no production surface is available) with four subsections each: HOW the workflow was created / imported into this environment, HOW the credentials were isolated (vault path, platform credential object name, service-principal name if applicable), HOW the trigger was configured (and whether it was live or disabled), and a SCREENSHOT or export-file reference proving the state. The log reads top-to-bottom as the order the specialist executed the promotion; do not re-order for clarity.
- `environment-parity-checklist.md` — compact table. Rows are the environments (`dev`, `stage`, `prod` or `pretend-prod`). Columns are `platform-tenant`, `credentials`, `trigger`, `connector-downstream`, `guardrail-config`, `trace-destination`, `cost-ledger`. Every cell is either "same as prod" or a specific named difference (for example "trace-destination: `langsmith/dev-project`" vs "trace-destination: `langsmith/prod-project`"). A MISSING cell is a finding — the checklist exists so the parity conversation is compressible to one glance.
- `workflow-export-vN.json` and `workflow-export-vN-plus-1.json` — two exports of the workflow taken at two points in the drill. `vN` is the state at the start of the promotion walk; `vN+1` is the state after at least one deliberate change (a prompt tweak, a node parameter adjustment, a new guardrail wire-up — one change, not three bundled). On a mode-1-only platform where no exportable artefact exists (`Zapier`), substitute two screenshots of the same workflow page at `vN` and `vN+1` and note the limitation in the README.
- `export-diff.md` — `diff -u workflow-export-vN.json workflow-export-vN-plus-1.json` output in a fenced code block, followed by one paragraph of commentary naming WHAT changed and WHY the promotion moved exactly that and nothing else. On the `Zapier` fallback this is a prose "what changed" paragraph against the two screenshots.
- `README.md` — the defence memo. Paragraphs, not bullets, under one page. Four paragraphs: (1) chosen platform + mode + why this mode over the other two, (2) what promotion looks like end-to-end on this platform (one paragraph a reviewer could read in place of the chapter), (3) parts NOT in the specialist's lane — routes to `ai-infra-security` on IdP / tenant / network boundary, routes to `ai-eval-engineer` on eval-gated CI/CD, routes to the platform owner on pipeline infrastructure, (4) what the next promotion will do differently based on what this drill surfaced.

## Steps

1. **Pick the platform and the mode.** Write paragraph 1 of `README.md` BEFORE touching the platform UI. If the mode choice cannot be defended in three sentences against the other two modes, re-read chapter 02.
2. **Stand up the environments.** Dev and stage at minimum; `pretend-prod` is acceptable if the organisation does not have a real prod surface for this workflow. On `n8n` Cloud this is three projects; on `Make` it is a staging workspace plus a prod workspace; on `Copilot Studio` it is two `Power Platform` environments; on `Zapier` it is two Zaps kept manually in sync (and the limitation goes in the memo). <!-- needs-research: confirm current environment-separation unit names across the chosen platform at date of use -->
3. **Import or recreate the workflow in dev.** Mode 1 and 2: start from a clean dev copy. Mode 3: the dev state matches the `main` branch of the repository holding the workflow-definition export.
4. **Create credentials per environment, isolated.** One credential object per environment per connector, each resolving against a different vault path. No shared credentials. Record the credential object names and the vault paths (NOT the secret values) in `promotion-log.md`.
5. **Promote dev → stage.** Execute the mode-appropriate action — platform-native transfer (mode 1), export + import (mode 2), merge-and-import (mode 3). Verify in `environment-parity-checklist.md` that every cell is filled before moving on.
6. **Run the goldset from `mod-108` exercise 01 against stage** under production-shape guardrails and configuration. A red goldset on stage never promotes; a green goldset is the gate. Record pass / fail and the goldset commit SHA in `promotion-log.md`.
7. **Promote stage → prod** (or `pretend-prod`). Same mode-appropriate action; same credential discipline.
8. **Export both versions and diff.** Produce `workflow-export-vN.json`, `workflow-export-vN-plus-1.json`, and `export-diff.md`. On `Zapier` substitute the screenshot fallback and name the limitation.
9. **Write the defence memo.** Four paragraphs, under one page, commit the lot, tag the commit `mod-110-ex-01`.

## Acceptance criteria

- A reviewer opens `environment-parity-checklist.md` and can point to the one or two cells that LEGITIMATELY differ between environments (dev credentials, trace destination) without having to open the platform UI. Every other cell reads "same as prod".
- A reviewer diffs `workflow-export-vN.json` against `workflow-export-vN-plus-1.json` and sees exactly ONE deliberate change — the promotion lifted one unit, not three bundled.
- A reviewer reads `README.md` paragraph 1 and understands why the chosen mode beat the other two on THIS workflow — not a generic "mode 3 is best".
- NO production credentials, vault secrets, service-principal passwords, or real tokens appear in any committed file. A `git grep` on common secret patterns (`AKIA`, `sk-`, `xoxb-`, `AZURE_CLIENT_SECRET`, long base64 blobs) returns nothing load-bearing. `.env.example` files list variable NAMES only.
- `environment-parity-checklist.md` has every cell filled. A blank or `TBD` cell is a finding, not a pass; the point of the artefact is that missing cells surface.
- `promotion-log.md` records the stage goldset result and the goldset commit SHA before the stage → prod promotion. A promotion over a red or unrecorded goldset fails the exercise.

## What good looks like

- The specialist can run this same exercise on a DIFFERENT platform in a quarter because `README.md` documents the capability (what mode, what credential discipline, what trigger posture), not the UI clicks. The memo survives a platform change; the screenshots do not.
- The environment-parity table makes the "which environment has which config" conversation compressible to one glance. A stakeholder asking "are we running the same guardrails in stage as in prod" answers themselves by reading one column.
- The export diff proves the promotion lifted only the intended change. A reviewer looking at the diff can name the one node, parameter, or prompt string that moved; no incidental re-ordering, no unrelated node renames, no accidental credential-ID churn.
- The memo's "lane boundary" paragraph names `ai-infra-security` AND `ai-eval-engineer` with a specific question each would own ("tenant-scope DLP policy coverage for the export surface → `ai-infra-security`"; "eval-gated merge-blocking on the goldset regression → `ai-eval-engineer`"), not a generic "we would need more review".

## Stretch goals

- **Do the drill on a SECOND platform** (if the primary was `n8n`, the second is `Copilot Studio`, or vice versa) and append a `mode-comparison.md` naming which parts of the discipline moved cleanly across platforms (credential-per-environment, trigger posture, parity-table shape) and which did not (export-artefact portability, rollback mechanics, PR-review tractability).
- **Stand up mode 3 end-to-end** with a `.github/PULL_REQUEST_TEMPLATE.md` that forces the author to declare WHAT changed in the workflow in prose, which environment variables moved, and whether the change requires a credential rotation — the mitigation chapter 02 calls out for the "JSON diffs are hard to review" problem.
- **Wire the `mod-108` chapter 05 goldset harness into the stage environment as a manual gate** — a script the specialist runs against stage after every import that reports pass / fail and the per-item scores, parked as `stage-goldset-gate.sh` under `exercise-01/`. This is the beginning of the eval-gated CI/CD surface that otherwise routes to `ai-eval-engineer`.
- **Add a rollback drill.** After the stage → prod promotion, deliberately revert prod to `vN` using the mode-appropriate rollback mechanic (platform-native revert, re-import of the prior JSON, or `git revert` plus re-import), run the workflow once end-to-end, and prove on the `mod-108` chapter 03 runs-per-day dashboard tile that prod traffic resumed on the known-good version. Record the rollback time to the second in `promotion-log.md`.
- **Export the environment-parity checklist as a one-page PDF** the stakeholder from `mod-108` chapter 07 can sign. The YAML or markdown is the machine-readable source; the PDF is what the operations-review meeting initials next to the release note.
