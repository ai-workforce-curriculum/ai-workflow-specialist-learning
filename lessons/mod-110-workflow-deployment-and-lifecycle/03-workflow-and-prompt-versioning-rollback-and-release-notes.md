# Workflow and prompt versioning together — rollback, release notes, and the stakeholder read

[Chapter 02](02-dev-stage-prod-promotion-on-the-platform-and-git-backed.md) wired a clean promotion path from dev to stage to prod, on the platform's native surface or against a Git-backed export of the workflow definition. That path is only half the discipline. A specialist who promotes cleanly but cannot point to a version number lands in a worse incident than the one who edits in prod — because when the regression arrives there is no artefact to roll back TO, only the current state and a memory of what was different last Tuesday. The artefact has to be versioned before the promotion mechanics matter. This chapter installs three sub-disciplines that make the promoted artefact recoverable: co-versioning the workflow definition and the prompts under one tag, rollback discipline that restores prod before forensics begin, and release-note authoring aimed at the stakeholder who will read it rather than at the specialist who wrote it.

## Two things to version, co-tagged

The specialist is always versioning two artefacts, not one. The first is the workflow definition — the orchestration platform's export of the graph (`n8n` JSON, `Make` blueprint, `Copilot Studio` topic export, Power Automate ZIP, LangGraph Python module), or the platform-native version-history entry when the platform keeps its own history store. The second is the prompts the workflow invokes — the system prompt from [`mod-105`](../mod-105-workflow-prompt-engineering), the user-prompt template, the retrieval prompt from [`mod-106`](../mod-106-rag-as-a-workflow-step), and the agent system prompt from [`mod-107`](../mod-107-agent-configuration-in-workflows). The two drift apart constantly: a graph change that looks additive breaks a prompt whose output schema the new branch now requires, or a prompt copy-edit lands against a stale graph that routes on a token the new prompt no longer emits. Versioning one without the other is the specialist's most common lifecycle failure.

The discipline is co-tagging. A single version tag covers BOTH artefacts. When the runbook, the release note, and the rollback plan refer to `v1.4.0` of the triage workflow, that means the workflow JSON at that tag AND the prompts at that tag; promoting `v1.4.0` promotes both; rolling back to `v1.3.2` rolls back both. The co-tag is the contract that makes rollback a one-step action instead of a reconstruction exercise. Where the platform stores each artefact — `Git` for the JSON, a prompt-management surface for the prompts, or both in the same `Git` repo — is a storage choice; the contract the specialist defends is that one tag resolves to one deployable pair.

A short diagnostic for whether the co-tag is real: the specialist, given only the tag string, can reconstruct the exact state of prod at the time of that release — the JSON the platform imported, the prompt text every node resolved to, the model identifier each call named, and the guardrail configuration the stack ran under. If any of those four requires guessing, the co-tag is aspirational rather than real, and the first rollback will prove it. The co-tag is only as good as the artefacts it anchors.

## Versioning schemes

Three schemes dominate. Pick one per workflow and name it in the runbook so the on-call engineer is not guessing.

### Semantic versioning (MAJOR.MINOR.PATCH)

Semantic versioning — `MAJOR.MINOR.PATCH` — is the right default when the workflow has a stable contract with downstream consumers. MAJOR is a breaking contract change: a new required input field on the workflow trigger, a renamed or removed output field, a schema change that forces downstream code to be updated before it can consume the output. MINOR is an additive behaviour change that does not break the contract: a new optional branch in the graph, a new tool added to an agent's allowlist, a new optional output field, a new retrieval source bolted on. PATCH is a prompt copy-edit, a bug fix, a dependency-version bump, a change the downstream consumer would not notice unless something was broken before. The scheme asks the specialist to classify every change against the downstream contract, which is a discipline on its own.

### Date-based versioning (YYYY.MM.DD or YYYY-MM-DD)

Date-based versioning — `2026.12.02`, `2026-12-02`, or a `YYYY.MM.DD-N` variant when multiple releases ship in a day — is more common in low-code environments where the platform's own version history is the main surface and the version IS the deploy date. The scheme is cheap to maintain, easy to sort, and immediately legible to a stakeholder who thinks in terms of "the Monday release" rather than "the 1.4 release". It trades the contract-change signal of SemVer for calendar legibility, which is often the right trade when the workflow is internal-tooling with no external consumer whose code breaks on a rename.

### Hybrid

Hybrid — SemVer on the workflow definition, date-based on the prompts — is the right scheme when the prompts change on a different cadence than the graph. Prompt copy-edits land weekly; graph changes land monthly. Tagging the prompt with its edit date (`prompts-2026-12-02`) and the workflow with a SemVer tag (`workflow-1.4.0`) lets each cadence breathe. The release-note artefact ties the two together — "release v1.4.0 of the triage workflow with prompts at `prompts-2026-12-02`" — and the co-tag discipline migrates from the Git tag onto the release-note entry. The hybrid has more moving parts and only pays for itself when the two cadences are genuinely different.

The pick-the-scheme guidance is short. Stable downstream contract with other teams consuming the output: SemVer. Internal-tooling workflow with no external consumer: date-based. Prompt cadence materially faster or slower than graph cadence: hybrid. The specialist does not change schemes mid-life for a workflow without a migration note explaining the cutover.

Branching model is a separate choice the specialist does not have to resolve inside the scheme. Trunk-based development ships every change through `main` with short-lived feature branches and tags cut off `main`; a `GitFlow`-adjacent model carries a long-lived `develop` branch, release branches, and a `main` that only takes signed-off releases. <!-- needs-research: confirm trunk-based and GitFlow terminology and current adoption patterns at date of use --> Trunk-based is cheaper and faster when the team is small and the workflow is low-stakes; the long-lived-branch model is heavier but gives a clearer audit trail when the workflow sits in a regulated surface. The trade-off is operational, not doctrinal, and the specialist picks against the team size and the audit posture rather than against fashion.

## Where to store the version

The version string has to live somewhere the specialist can point at from the runbook. Four locations are common, and the specialist picks ONE canonical location per workflow — storing the version in three places is a guarantee that two of them drift.

- **A Git tag on a commit** — when [chapter 02's mode 3](02-dev-stage-prod-promotion-on-the-platform-and-git-backed.md) Git-backed promotion is in use, the version IS the Git tag; the deployable artefact at that tag is the export the platform imports. The tag carries a commit message, an author, a date, and a signed hash. This is the richest storage option and the one every other option degrades toward.
- **A named version in the platform's own version-history surface** — `n8n`, `Make`, and `Copilot Studio` each expose some form of version or revision history on a workflow, and the version string lives as the name or description of that history entry. <!-- needs-research: confirm each platform's version-history feature and naming conventions at date of use --> The surface is less rich than Git but is the platform-native answer and is the right choice when the team does not have a Git-backed workflow.
- **A field on the workflow itself** — prepend the version to the workflow's display name (`Triage v1.4.0`) so every surface that lists workflows carries the tag, or add a trailing comment node in the graph whose text is the version string. The field is a human-readable backup when the platform's version surface is thin; it is NOT a substitute for a real version store, because editing the display name is not the same as creating an immutable snapshot.
- **A field in the release-note artefact** — the release note (introduced below) carries the version tag in its header and its filename, and is the stakeholder-legible surface for the version even when the platform's own surface is terse.

The canonical-location rule prevents three-way drift. If the Git tag is `v1.4.0` and the platform history says "Dec 2 release" and the display name says `v1.3.9`, the specialist has three sources of truth and none. Pick one, write it in the runbook, and reference it everywhere else.

## The change log per version

The change log is the per-version record the specialist keeps on the workflow. In the Git-backed path it is a `CHANGELOG.md` at the repo root; in the platform-only path it is a wiki page, a pinned Teams/Slack post, or the equivalent artefact that the on-call engineer and the specialist can both read without hunting. One entry per release, in reverse-chronological order, in a Keep-A-Changelog-adjacent shape. <!-- needs-research: confirm Keep-A-Changelog is still the common convention at date of use; adopt as a suggestion rather than a mandate -->

Each entry carries a small, fixed set of fields:

- **Version tag** — the SemVer, date-based, or hybrid identifier under the scheme the workflow uses.
- **Deploy date** — the date the version reached prod (not the date the branch was cut).
- **Author** — the specialist who shipped the change, named so the rollback conversation has a person to call.
- **Prompt version co-tag** — when the hybrid scheme is in use, the prompt tag that pairs with this workflow tag; otherwise the same version string.
- **Summary** — two or three sentences on what changed and why, aimed at a future version of the specialist reading this during an incident.
- **Guardrail changes** — any additions, removals, or reconfigurations to the input / output guardrail stack from [`mod-109 ch 02`](../mod-109-workflow-guardrails-and-data-governance/02-input-and-output-guardrail-layer.md), the data-handling policy from [`mod-109 ch 03`](../mod-109-workflow-guardrails-and-data-governance/03-workflow-scope-data-handling.md), or the non-human identity scope. "None" is a valid and useful answer.
- **Goldset result** — passed / regressed / improved against the goldset harness from [mod-108 ch 05](../mod-108-workflow-observability-and-evaluation), with a pointer to the run. A release that regressed on the goldset but shipped anyway carries the explicit rationale.
- **Rollback plan** — the last-known-good tag the on-call engineer should revert to if this release has to come out.

The changelog is written at ship time, not at incident time. A specialist who tries to reconstruct a changelog during a rollback has already lost the hour the rollback was supposed to save. The entry is the ship checklist's last action — the goldset has run, the guardrail delta is known, the rollback tag is chosen, the specialist pastes those four answers into the changelog and the entry is done in under five minutes. Any longer and the specialist is rewriting the release note inside the changelog, which is the wrong artefact for the wrong audience.

A worked example of an entry — Keep-A-Changelog-adjacent, sized for the specialist's on-call-at-3-AM self:

```
## [v1.4.0] — 2026-12-02

- Author: <specialist>
- Prompt co-tag: prompts-2026-12-02
- Summary: Replaced the three-bucket priority classifier with a 1-5
  urgency scorer so the ops team can rank tickets inside each bucket.
  Output field renamed `priority` → `urgency_score`.
- Guardrail changes: Schema validator updated to expect an integer
  1-5 on `urgency_score`. No changes to PII redaction, moderation,
  or identity scope.
- Goldset: PASSED (47/50) — see run <link>. The three regressions
  are on inputs with missing subject lines; below the merge bar.
- Rollback plan: last-known-good tag is v1.3.2. Downstream filter
  in the triage board queries `priority`; coordinate rename before
  revert or restore `priority` field via mapping node.
```

The entry is short, mechanical, and reconstructable. A specialist reading it during a rollback knows which tag to pull, which downstream surface to coordinate with, and which goldset to re-run for validation. The entry is also legible to a successor who inherits the workflow six months later and has to make the next change.

## Rollback discipline

Rollback is the test that separates the versioned workflow from the un-versioned one. The discipline has four sub-paragraphs.

### Trigger

The regression signal that fires the rollback decision is named ahead of time, not debated during the incident. Five signals dominate. A goldset regression on the [`mod-108 ch 05`](../mod-108-workflow-observability-and-evaluation) harness turning red after the deploy, when it was green on stage, is the clearest signal — the deploy is the only thing that changed. A stakeholder-visible quality drop — users opening tickets, the business owner forwarding a bad output, the help channel surfacing complaints — is the signal that reaches the specialist even without instrumentation. A guardrail trip-rate spike against the baseline from [`mod-109 ch 02`](../mod-109-workflow-guardrails-and-data-governance/02-input-and-output-guardrail-layer.md) — the moderation layer refusing twice its usual rate, the schema validator retrying to cap on every invocation — indicates the new version is producing outputs the stack cannot absorb. A cost spike against the baseline from [`mod-108 ch 04`](../mod-108-workflow-observability-and-evaluation) — token-per-invocation up materially, model-call count up without a corresponding volume change — indicates the new version is burning budget the ROI story cannot defend. A downstream system outage attributable to the release — the consuming system failing on an output shape the new version produces — is the hardest to miss because the consumer reports it, but is often the latest to be attributed. The specialist names which of these fires rollback and which triggers investigation-first.

### Decision

The runbook from [chapter 05](05-workflow-runbook-authoring.md) names the decider. In a one-person workflow the decider is the specialist, which is both the simplest and the most dangerous configuration — the specialist cannot both ship and dispassionately judge the rollback at 3 AM on a Friday. In a team the decider is the on-call engineer plus the specialist, with the on-call empowered to pull the trigger alone if the specialist cannot be reached inside the declared response SLA. The decision is not consensus; the decision is a single named role with the authority to revert. Ambiguity on this field is where rollbacks become shouted phone calls instead of executed procedures.

### Mechanics

Prod recovery first, forensics second. The mechanics are to revert the import to `v(N-1)` on prod immediately — pulling the last-known-good tag from Git and re-importing to prod in the Git-backed path, or restoring the previous platform version from the platform's history surface in the platform-native path — THEN pull the broken version down to stage for investigation. The order is not a style preference. Investigating on the broken prod version while users continue to hit it stacks a performance incident on top of a quality incident, and the stakeholder communication the specialist has to run gets twice as long. The goldset runs against stage; the users run against prod; prod is restored first.

### Validation

Rollback is not complete when the import finishes. Rollback is complete when the goldset is green on prod again. The specialist re-runs the [mod-108 ch 05](../mod-108-workflow-observability-and-evaluation) harness against prod after the revert and confirms the signal that fired the rollback is cleared — goldset passing, trip rate normalised, cost back in band, downstream consumer no longer erroring. Only then is the incident closed and the forensic cycle on stage allowed to begin. A rollback that reverts the import but does not validate recovery is a rollback the on-call engineer has not finished.

Two edge cases deserve explicit handling. First, forward-fixing instead of rolling back is sometimes correct — when the broken release is the only version that carries a critical change the downstream consumer already depends on, rolling back breaks the consumer. The specialist names forward-fix as a conscious decision, not as the default because the rollback felt hard, and the runbook records the rationale. Second, rolling back past a schema migration — a change that reshapes the trace store, the review queue, or the output contract in a way the previous version cannot read — is not a simple import revert; the migration has to be reversed first, which is why the changelog's rollback-plan field names the last-known-good tag the schema actually supports rather than the most recent tag.

## The release note — the stakeholder-readable artefact

The release note is the stakeholder's read, not the specialist's. The audience is the business owner who commissioned the workflow, the stakeholder running the department the workflow serves, and the user population when the workflow is broad enough to warrant a wide notification. The audience is NOT the specialist themselves and NOT the on-call engineer — the specialist has the changelog and the Git history; the on-call has the runbook from [chapter 05](05-workflow-runbook-authoring.md). The release note's job is to give the stakeholder a single paragraph they can skim in forty seconds and know (a) what changed from their user's perspective, (b) when it takes effect, and (c) what to do if the change breaks something downstream.

The shape is one paragraph. "In v1.4.0 of the `<workflow>`, we changed `<one or two sentences on the user-visible change>`. This affects `<audience>` starting `<date>`. If you see `<symptom>`, email `<owner>`." Signed by the specialist. That is the whole release note. Longer release notes get skimmed and the one line that mattered gets missed; shorter release notes miss the symptom-to-owner path and generate escalations with no landing point.

What belongs in the release note is user-visible changes only: a new behaviour the user will see, a new output format a downstream consumer has to adapt to, a new SLA the stakeholder should expect (faster, slower, different hours of operation), a new cost per run when the stakeholder is cost-conscious and signed off on an envelope, a new residency pin when the compliance partner cares about where data flows. What does NOT belong is internal prompt wording the user cannot see, library-version bumps that are invisible from the outside, trace-store tweaks, changes that are only observable at the span level of [`mod-108`](../mod-108-workflow-observability-and-evaluation) instrumentation. The internal-change fields belong in the changelog; the release note is for the stakeholder-visible slice.

The release note lives alongside the workflow in the surface the stakeholder actually reads. In the orchestration platform this is often a wiki page attached to the workflow, a pinned Teams or Slack channel post in the department that uses it, or an email distribution. In the `Git`-backed path it is a `RELEASE_NOTES.md` at the repo root, appended one entry per release in reverse-chronological order, and cross-linked from the pinned channel post. Both surfaces carry the same text; the surfaces exist because the stakeholder cannot be assumed to check the repo and the specialist cannot be assumed to check the wiki.

A useful discipline when drafting is to write the release note BEFORE cutting the tag, not after. If the specialist cannot describe the change in the one-paragraph stakeholder shape, the change is either too incoherent to ship as a single release or too internal to be a release at all — and the right move is to split the release into user-visible and internal halves, ship the user-visible half with a clear note, and fold the internal half into a later housekeeping release that does not demand stakeholder attention. The release-note-first discipline keeps the specialist honest about what a release is for.

## Release cadence and stakeholder fatigue

A separate discipline the specialist carries is the cadence at which release notes land. Too few — one note every quarter that bundles twelve changes — and the stakeholder cannot tell what broke their Monday morning board; too many — a note per prompt copy-edit — and the stakeholder stops reading. The useful default is one release note per user-visible change, batched when two or three user-visible changes land together, and silent on releases that are purely internal. Internal-only releases still cut a tag and still append to the changelog; they just do not demand stakeholder attention.

When the workflow serves multiple stakeholder audiences — an ops team and a sales team and a compliance partner — the release note is written once but surfaced on each audience's channel with the audience-relevant paragraph at the top. The specialist does not write three release notes; the specialist writes one and labels which audience each sentence addresses. The compliance partner reads the residency-pin line and ignores the output-format line; the ops team reads the output-format line and ignores the residency-pin line. Labelling keeps the paragraph short and the audiences satisfied.

## Worked example — good and bad release notes

A release note that reads the way the changelog reads is a release note the stakeholder does not read. Contrast the two shapes.

Bad — internal jargon that the stakeholder cannot parse:

```
v1.4.0 — Bumped langchain to 0.2.x; refactored the retrieval chain to use
async batch embedding; moved the moderation layer from Presidio to OpenAI
Moderation v2; added a schema repair loop with max_retries=3 on the triage
agent. Trace attributes updated to include tool-call latency. Minor fixes.
```

Good — user-visible changes that the stakeholder can act on:

```
v1.4.0 — The triage workflow now flags urgency on a 1-5 scale instead of
low / medium / high. Downstream filters on the field `urgency_score`
(1-5) instead of `priority` (low / med / high). This affects the ops
team's Monday morning triage board starting <date>. If a ticket
disappears from the board after this change, email <owner>.
— <specialist>
```

The good version names the change in the stakeholder's vocabulary (the triage board they look at every Monday), the field downstream consumers rename on, the audience, the date, and the symptom-to-owner recovery path. The bad version is accurate but unreadable to the audience it was ostensibly written for; it belongs in the changelog, not in the release note. The placeholders `<date>`, `<owner>`, and `<specialist>` are intentional — the specialist fills them in at ship time, not at authoring time.

A smaller tell separates the good from the bad: the good version uses the stakeholder's names for things, and the bad version uses the implementation's names. "The triage board" is a surface the stakeholder sees; "the retrieval chain" is a surface only the specialist sees. "Urgency on a 1-5 scale" is behaviour the user will observe; "`langchain` 0.2.x" is a library version the user will not. A release note that passes this test — that every noun in it is a word the stakeholder would use unprompted — is a release note the stakeholder will actually read.

## Retirement — the terminal case

Every workflow eventually retires, and the retirement is a release like any other. A workflow stops being used, is superseded by a different automation, is folded into a bigger system, or is pulled because the ROI stopped defending itself. The retirement release note carries a specific set of fields: the final version that ran in prod, the downstream consumers being notified ahead of the shutdown, the state that migrates elsewhere (the output store, the review history, the trace archive), the date the trigger is disabled (and any grace period on the webhook or schedule), and the archive location where the final artefact and its changelog are stored so a future audit or forensic request can find them. Retirement release notes carry the same stakeholder-readable discipline as every other release note — one paragraph, one audience, one symptom-to-owner line — and the stakeholder read matters more rather than less on the last release, because the users who still depend on the workflow are the ones most at risk of being surprised by the trigger going silent.

## Versioning the governance surface alongside the workflow

The co-tag includes more than the JSON and the prompt text. The guardrail configuration from [`mod-109 ch 02`](../mod-109-workflow-guardrails-and-data-governance/02-input-and-output-guardrail-layer.md), the data-handling policy card from [`mod-109 ch 03`](../mod-109-workflow-guardrails-and-data-governance/03-workflow-scope-data-handling.md), the non-human-identity scope from [`mod-109 ch 04`](../mod-109-workflow-guardrails-and-data-governance/04-non-human-identity-and-secrets.md), and any routed governance-gate decision from [`mod-109 ch 05`](../mod-109-workflow-guardrails-and-data-governance/05-governance-gate-recognition-and-routing.md) all evolve with the workflow and all deserve to be anchored at the same version tag. When `v1.4.0` ships, the guardrail configuration file, the policy card, and the routing memo (or the "no trigger crossed" memo) are at the same tag, and the compliance partner can read the version-pinned trio without the specialist narrating them.

This matters most on rollback. A specialist who rolls back the workflow but not the policy card ends up with a running prod whose stated data-handling posture no longer matches its actual behaviour, and the next audit finds the gap. The co-tag discipline collapses this failure mode: rolling back the tag rolls back the governance artefacts alongside the graph and the prompts. Where the governance artefacts live outside the `Git` repo — in a separate policy-management system, a wiki, a ticket tracker — the specialist carries the version string on each one so the rollback conversation does not have to reconstruct them.

## Lane boundary

The specialist versions ONE workflow at a time. Deep versioning discipline at platform scope — maintaining a versioned registry of three hundred workflows across the organisation, auto-generating release notes from pull-request descriptions on a monorepo of workflow definitions, feeding every version into a platform-wide eval harness so that no version promotes without a green goldset, running a cross-workflow dependency graph so that a prompt-library bump fans out to the workflows that consume it — routes to `ai-eval-engineer` on the eval-gating side and to `agent-platform-engineer` on the platform-registry side. The specialist consumes the registry and the eval harness those roles operate; the specialist does not build them. [Chapter 07](07-lane-boundary-ai-eval-engineer.md) is the handoff spec for the eval-gated CI/CD side specifically; the platform-registry side was named back in [`mod-107`](../mod-107-agent-configuration-in-workflows) and is referenced here only to bound the specialist's lane. If the request is "stand up the versioned registry for every workflow in the organisation", the specialist routes; if the request is "version the one workflow I own", the specialist delivers.

## How this chapter connects

- **Builds on [chapter 02](02-dev-stage-prod-promotion-on-the-platform-and-git-backed.md).** The promotion path chapter 02 wired is the surface this chapter versions; the dev-stage-prod artefact flows through the co-tag discipline so that the thing promoted is the thing that can later be rolled back.
- **Builds on [`mod-108 ch 05`](../mod-108-workflow-observability-and-evaluation).** The goldset is the rollback trigger and the rollback validator; versioning without a goldset is a release the specialist cannot confidently roll forward from or back to.
- **Builds on [`mod-109`](../mod-109-workflow-guardrails-and-data-governance).** The guardrail stack, the policy card, the non-human identity scope, and any routed governance gate are co-tagged with the workflow and the prompts so that the governance posture at any version is reconstructable.
- **Feeds [chapter 04](04-scheduling-and-trigger-pattern-selection.md).** The trigger pattern a workflow runs under is itself a versioned field — a cron change, a webhook rename, a conversational-trigger rewording all cut a new version and carry a release note.
- **Feeds [chapter 05](05-workflow-runbook-authoring.md).** The runbook names the decider, the last-known-good tag, and the symptom-to-owner path — all of which this chapter installs as versioned fields.
- **Feeds [chapter 06](06-pre-promotion-change-checklist.md).** The pre-promotion checklist cites the version tag, the goldset result, and the rollback plan the specialist chose; this chapter is the vocabulary the checklist speaks.
- **Hands off to `ai-eval-engineer` at platform scope ([chapter 07](07-lane-boundary-ai-eval-engineer.md)).** Eval-gated CI/CD across a registry of workflows is the next altitude; the single-workflow version discipline here is what the platform-scope role consumes rather than replaces.

## Chapter summary

- Two artefacts are co-versioned under one tag — the workflow definition (JSON export, blueprint, or platform-native history entry) AND the prompts the workflow invokes. Promoting the tag promotes both; rolling back the tag rolls back both.
- Three versioning schemes — SemVer `MAJOR.MINOR.PATCH` when the workflow has a stable downstream contract, date-based `YYYY.MM.DD` when the workflow is internal-tooling, hybrid when the prompt cadence differs materially from the graph cadence.
- The canonical version store is one location per workflow — Git tag in the Git-backed mode, platform version-history entry in the platform-native mode, display-name or comment-node field as a human-readable backup, release-note header as the stakeholder-legible surface.
- The per-version changelog is written at ship time and carries version tag, deploy date, author, prompt co-tag, summary, guardrail changes, goldset result, and rollback plan. Keep-A-Changelog-adjacent shape is a suggestion.
- Rollback has four parts — a named trigger (goldset regression, stakeholder-visible quality drop, guardrail trip-rate spike, cost spike, downstream outage), a named decider (specialist in a one-person workflow, on-call plus specialist in a team), mechanics that restore prod first and investigate on stage second, and validation that is not complete until the goldset is green on prod.
- The release note is the stakeholder's read — one paragraph naming the user-visible change, the audience, the effective date, and the symptom-to-owner path, signed by the specialist. Internal prompt wording and library bumps live in the changelog, not the release note.
- Retirement is a release like any other — the retirement note names the final version, downstream consumers being notified, state migrating elsewhere, trigger-disable date, and archive location.
- Platform-scope versioning of three hundred workflows with auto-generated release notes and eval-gated CI/CD routes to `ai-eval-engineer` and `agent-platform-engineer`. The specialist versions the one workflow they own; the registry is above the lane.
