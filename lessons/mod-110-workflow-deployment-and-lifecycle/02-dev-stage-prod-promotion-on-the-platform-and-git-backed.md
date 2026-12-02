# Chapter 02 — Dev → stage → prod promotion: platform-native environments and Git-backed exports

[Chapter 01](01-deployment-and-lifecycle-landscape-and-four-surfaces.md) framed the four deployment surfaces and placed environment promotion first. This chapter instantiates that surface. A specialist who edits a prompt in the live workflow, flips a credential in a running node, and publishes in place ships an incident the moment any of those changes misbehaves; a specialist who moves the same change from a sandbox copy through a stage copy and only then into production ships a release the next reviewer can read. The chapter has two parts — WHERE the three environments live (the orchestration platform's own environment model, or a Git repository holding exported workflow definitions, or both), and HOW the workflow definition moves between them (a platform-native promotion action, a re-import of the exported artefact, or a merge-and-import loop against a branch). Get both parts right and the workflow stops being a thing that lives in one editor and starts being a thing that lives in three environments and travels between them on a declared path.

## Three modes of promotion

Three modes describe every environment-promotion surface a low-code specialist is likely to meet. Mode 1 keeps the whole lifecycle inside the orchestration platform — the platform exposes first-class dev / stage / prod environments and a built-in action that moves a workflow between them. Mode 2 relies on the platform's export surface — the specialist exports a portable artefact, checks it into a repository, and re-imports it into each environment. Mode 3 layers Git-centric review on top of mode 2 — edits land on branches, pull requests review the exported artefact, merges fire an import step into the target environment, and rollback is a `git revert`. The rest of the chapter uses these three modes as the taxonomy; most real deployments pick one dominant mode and allow the other two as fallbacks.

The three modes are not a maturity ladder in which mode 3 is always the answer. A small team on `Zapier` cannot run mode 3 because the platform does not expose an exportable artefact rich enough to review; a medium team on `Power Platform` can run mode 1 with pipelines and get most of mode 3's benefits without ever leaving the platform; a mode-2 shop on `n8n` that commits its exports to Git and runs a PR review is already most of the way to mode 3 without the import-on-merge automation. The question the specialist answers on day one of a new workflow is which mode this workflow will use for its whole lifecycle, and the question the specialist revisits on every new platform is whether the dominant mode has to change.

## Mode 1 — Platform-native environments

Mode 1 is the easiest end-to-end path when the platform offers it. The platform exposes named environments as a first-class object; the specialist develops in one, promotes to the next through a UI or an ALM pipeline, and never leaves the platform's own surface. The trade-off is portability — a mode-1 shop that later changes platforms discovers the workflows do not travel without re-authoring — and dependency on the platform's own version-history surface being trustworthy enough to roll back from.

### `n8n` Cloud projects

`n8n` Cloud exposes projects as the environment-separation unit — a project holds its own workflows, credentials, and variables, and the specialist can run a dev project, a stage project, and a prod project under the same organisation. Promotion between projects happens through workflow transfer or export-import inside the platform. <!-- needs-research: confirm n8n Cloud projects feature naming, project-to-project transfer, and environment-separation capability at date of use --> The specialist OWNS the per-project credential discipline and the transfer action; the project tier itself (quotas, seat count, SSO) is the subscription owner's lane.

### `Make` scenarios with staging workspaces

`Make` offers team workspaces and the ability to clone a scenario between them, which the specialist uses to stand up a staging workspace that is a duplicate of production with its own connections. Promotion is a clone-or-import action between workspaces; stage and prod share no connection objects. <!-- needs-research: confirm Make staging workspace, team workspace, and scenario cloning features at date of use --> The combination of workspace separation and per-workspace connections is what makes mode 1 viable on `Make`.

### `Copilot Studio` environments on `Power Platform`

`Copilot Studio` sits on top of `Power Platform` environments; a Power Platform environment is a Dataverse-backed container that holds Copilot Studio agents, Power Automate flows, connections, and environment variables. The dev / stage / prod split is a split of Power Platform environments, and the specialist moves agents and flows through the Power Platform ALM path rather than editing in place. <!-- needs-research: confirm Copilot Studio environment model and the current Copilot Studio ↔ Power Platform environment binding at date of use -->

### `Power Platform` ALM — solutions and pipelines

The Power Platform ALM story is the most mature mode-1 surface in the low-code space. Workflows, agents, connection references, and environment variables are packaged into solutions (unmanaged in dev, managed when exported into stage and prod); Power Platform pipelines move the solution between environments with approval gates. <!-- needs-research: confirm current Power Platform ALM feature names — solutions (managed vs unmanaged), pipelines, deployment stages — at date of use --> The specialist authors in an unmanaged solution in dev, exports managed into stage, runs the goldset and the guardrail stack there, and promotes managed into prod. Environment variables and connection references decouple the solution content from the environment-specific values; the same solution file lands in three environments with three sets of resolved connections.

The unmanaged-versus-managed distinction is load-bearing. Unmanaged solutions are the editing surface — content inside them can be modified in place. Managed solutions are the deployed surface — content inside them is edited only by re-importing a newer version of the same solution, which is the discipline that stops a stage or prod engineer from reaching in and patching a flow in the editor. A workflow that landed in prod inside an unmanaged solution has already failed the lifecycle. <!-- needs-research: confirm managed-solution immutability semantics and the current authoring guidance "unmanaged in dev only" at date of use -->

## Mode 2 — Platform-native export / import

Mode 2 treats the platform's export surface as the portability contract. The specialist exports a workflow to a portable artefact — JSON on `n8n`, a blueprint JSON on `Make`, a solution zip on `Power Platform` — checks the artefact into a repository, and re-imports it into each environment. The artefact is portable across environments and across backups; it is NOT portable across platforms, because the schema is the platform's own.

### `n8n` workflow JSON export

`n8n` exports a workflow definition as JSON — the node graph, the parameters on each node, the connections between nodes, references to credential IDs. The specialist exports from dev, commits the JSON, and imports into stage and into prod. <!-- needs-research: confirm current n8n workflow JSON export shape, inclusion of credential IDs vs credential names, and import-time ID rewriting at date of use --> The credential references in the exported JSON are environment-specific; the import step in each target environment must rewrite them against that environment's credential inventory, or the imported workflow authenticates with nothing.

### `Make` blueprint JSON

`Make` exports a scenario as a blueprint JSON that captures the module graph and per-module configuration. The blueprint travels between workspaces; the connection IDs inside it do not. <!-- needs-research: confirm Make blueprint JSON export, blueprint-to-scenario import path, and connection-ID rewriting at import time at date of use --> On import into a new workspace the specialist re-binds each module's connection against that workspace's connection objects — the mode-1 insistence on per-workspace connections pays its dividend here.

### `Zapier` export — limited

`Zapier`'s export surface is narrower; the platform does not expose a general-purpose Zap-definition JSON the way `n8n` and `Make` do. The specialist on `Zapier` therefore leans more heavily on in-platform duplication (a dev Zap, a stage Zap, a prod Zap, kept manually in sync) and on the version-history surface the platform exposes natively. <!-- needs-research: confirm current Zapier export capabilities, version-history retention, and multi-account / team-plan environment-separation features at date of use --> Mode 2 on `Zapier` is partial; mode 3 on `Zapier` is largely closed off.

### `Copilot Studio` and `Power Automate` — solution export

On the Microsoft side, mode 2 is the Power Platform ALM path used without pipelines — the solution is exported as a managed solution zip from dev, committed, and imported manually into stage and prod. <!-- needs-research: confirm current Copilot Studio and Power Automate solution export paths, managed-solution import behaviour, and connection-reference binding at target environment at date of use --> The specialist gains portability of the solution file at the cost of running the import by hand; whether this is worth it versus mode 1 with pipelines depends on whether the organisation already has a pipeline tier stood up.

The trade-off across all four is the same shape. Mode 2 is portable (the artefact lives in Git and survives the platform's backup regime); it requires the specialist to manage imports per environment; and the exported artefact almost always contains environment-specific IDs — credential IDs, node IDs, connection IDs, environment-variable GUIDs — that an import step must rewrite against the target environment's inventory.

## Mode 3 — Git-backed workflow-definition workflow

Where mode 2 is available, mode 3 layers a Git loop on top. The specialist edits the exported JSON on a branch (either by re-exporting after a change in a dev environment or, more rarely, by hand-editing the JSON), opens a pull request, has a reviewer look at the diff, merges, and the merge triggers an import into the stage or prod environment. This is the closest to code CI/CD the low-code specialist gets, and it brings most of the benefits — PR review, blame, revert, branch-per-change — into a workflow lifecycle that would otherwise rely on the platform's own version-history UI.

The trade-off is concrete. Reviewing a JSON graph in a pull request is hard without tooling; a node reorder or a parameter tweak produces a diff a human reviewer cannot read line by line. The remedies are either a visual-diff tool that renders the before and after as rendered node graphs, or a per-platform linter / schema-check that at least rejects malformed exports before merge, or a change note in the PR body describing WHAT changed in the workflow in prose. The specialist who runs mode 3 declares which of these three remedies is in place and defends the review surface against any of them being skipped.

Mode 3 also raises a deployment-automation question the specialist either answers or cedes. If the merge to a `main` branch is supposed to fire an import into stage, something has to run — a GitHub Action, a CI runner, a scheduled script hitting the platform's import API. That something is pipeline infrastructure the specialist is at the edge of their lane on. The pragmatic shape is to keep the pipeline thin (one job per environment, authenticating against the target with a vault-backed credential, calling the platform's import endpoint, reporting pass / fail) and to hand the deep pipeline-engineering questions — self-hosted runner architecture, secrets provisioning, shared workflow templates — to the platform owner. The specialist's lane is the import step's correctness and the credential it runs under, not the runner tier itself.

## Dev / stage / prod environment definition for a low-code workflow

The three environments are not interchangeable. Each has its own purpose, its own credential posture, its own downstream targets, and its own expectation of breakage. The definitions below are what the specialist defends when a stakeholder asks "why can we not just test in prod".

**Dev** is the specialist's sandbox. No production credentials of any kind, no production downstream systems, no real user traffic. Fast iteration — a half-finished workflow, a prompt in the middle of being rewritten, an agent whose tool list is still being pruned, all live here. Breakage is free; the downstream targets are test systems (a sandbox CRM, a test mailbox, a scratch Teams channel the stakeholder does not read), and a crash leaves nothing of record on the user-facing side. The specialist spends most of their editing hours here. Observability can be noisy, moderation can be relaxed, cost ceilings can be low — none of it touches a real user.

**Stage** is shaped like prod. The credentials are production-shape (service principal, scoped least-privilege, vault-backed per [mod-109 ch 04](../mod-109-workflow-guardrails-and-data-governance/04-non-human-identity-and-secrets.md)) but pointed at non-production downstream systems — a Salesforce sandbox, a stage SharePoint site, a test mailbox, a dedicated Teams channel the stakeholder watches. The goldset from [mod-108 ch 05](../mod-108-workflow-observability-and-evaluation) runs here on every change. The guardrail stack from [mod-109 ch 02](../mod-109-workflow-guardrails-and-data-governance) runs here under production-shape configuration. Stakeholder preview — the demo that gets signed off before production — happens here. Breakage in stage is a release-note item, not an incident, which is exactly what makes stage the place the specialist is willing to break things.

**Prod** is the live surface. Real users, real decisions, real cost, real reputation. Change happens through promotion only, never by editing. The specialist who finds themselves with the prod workflow open in the editor for anything other than reading is already outside the lifecycle this chapter defends. Prod reads — looking at a trace, reading a run history, watching a dashboard — are fine and expected; prod writes — changing a node, flipping a credential, tweaking a prompt — are the thing the whole chapter exists to prevent.

## Environment-isolated credentials and connections

Every credential, connection, and secret has its own instance per environment. The vault layer from [mod-109 ch 04](../mod-109-workflow-guardrails-and-data-governance/04-non-human-identity-and-secrets.md) is the anchor — one vault path per environment, holding the service-principal secret or certificate the workflow's bot authenticates with in that environment. The orchestration platform's "credential per environment" (a dev credential object in the dev project / workspace / environment, a stage credential object in stage, a prod credential object in prod) is the consumption pattern; each platform credential object resolves to a different vault path. A single credential shared across environments is an anti-pattern — the dev specialist with edit rights now has a path to production, a stage smoke test can mutate prod data, and a rotation in one environment silently rotates all three. The import step that lands a workflow in a target environment therefore does two jobs: it imports the workflow definition, and it rewrites the credential references against that environment's credential inventory.

The same discipline extends to connection objects on the platforms that distinguish them from credentials (`Make` connections, `Copilot Studio` connection references, `Power Platform` connection references): one connection object per environment per connector, pointing at that environment's downstream target. It also extends to environment variables that carry non-secret configuration (a Teams channel ID, a SharePoint site URL, a webhook target, a model endpoint URL): the variable name is the same across environments, the resolved value differs. A workflow that reads the Teams channel ID from a constant string instead of an environment variable has to be re-edited on every promotion and is a direct-edit-in-prod incident waiting to happen.

## Minimal pre-promotion checks

The full pre-promotion checklist is [chapter 06](06-pre-promotion-change-checklist.md). The minimum the specialist runs before a stage-to-prod promotion is four items:

- The workflow has been exported (mode 2 / 3), or the platform-native promotion is ready to fire (mode 1).
- The prompt versions the workflow references are co-tagged with the workflow version — the commit or release tag covers both. [Chapter 03](03-workflow-and-prompt-versioning-rollback-and-release-notes.md) is the full story.
- The goldset from mod-108 ch 05 is green on stage under production-shape guardrails and configuration. A red goldset on stage never promotes.
- The runbook is updated to reflect anything the change moved. [Chapter 05](05-workflow-runbook-authoring.md) is the author guide.

## Rollback mechanics per mode

Rollback is where the three modes earn their trade-offs. The specialist who has not rehearsed rollback in each mode discovers at 03:00 which steps they cannot execute cleanly, and that discovery is the worst place to make it. [Chapter 03](03-workflow-and-prompt-versioning-rollback-and-release-notes.md) covers rollback semantics across workflow and prompt together; this chapter covers the environment-promotion half.

In mode 1, rollback is a revert to the previous named version in the platform's own version-history UI. The platform knows the prior version exists; the specialist picks it and promotes it, or the pipeline tool rolls the solution back to the prior deployment stage. <!-- needs-research: confirm current version-history and rollback UI paths for n8n Cloud, Make, Copilot Studio, and Power Platform at date of use --> Two things can go wrong: the platform's version history has a retention window that has already expired the known-good version, or the platform rolled back the workflow definition but did NOT roll back the credential references or environment variables, and the restored workflow now authenticates with values from the newer deployment. The specialist tests rollback in stage before relying on it in prod.

In mode 2, rollback is a re-import of the previous JSON. The committed-to-Git artefact holds the known-good version; the specialist checks the previous file out, imports it into the target environment, and the environment's credential-rewriting step resolves the references again. The rollback is as fast as the import step is, which puts a lower bound on the specialist's practised import time.

In mode 3, rollback is a `git revert` of the merge commit (or a `git revert` of the PR), followed by re-running the import step the merge fired. The repository holds every prior known-good version, the review history shows what was reverted, and the audit trail is the commit log. The revert produces a new commit on top of the merge rather than rewriting history, which is the behaviour the specialist wants — the rollback itself is a release-note-worthy event, not a silent erasure.

## The hotfix path

Prod breaks at an inconvenient moment, the dev-stage-prod cycle is too slow to run, and the specialist is asked to patch directly. The hotfix path exists; the discipline is to make it rare, named, and logged, not to let it become the default lifecycle.

The policy is: no direct edits in the prod editor. Even under fire, the hotfix happens in a dedicated branch (mode 3) or against a dev copy (mode 1 / 2), is smoke-tested against a fast subset of the goldset in stage, promotes to prod through the same promotion action the normal lifecycle uses, and lands with a change ticket, a release note, and an explicit "hotfix" label. The specialist records in the runbook (chapter 05) that a hotfix was applied — the trigger, the branch or export file, the smoke-test result, the promotion time, the operator — so a reviewer looking at the incident two weeks later can reconstruct what happened. A hotfix exception that is not logged becomes a direct-edit habit; a hotfix exception that IS logged remains an exception.

## Comparison table

| Mode | What you export | How you promote | How you roll back | Trade-offs |
|---|---|---|---|---|
| 1 — Platform-native environments | Nothing — the artefact stays inside the platform | Platform-native promotion action or ALM pipeline between named environments | Revert to the previous named version in the platform's version-history UI | Easiest end-to-end; least portable off-platform; depends on the platform's version-history being trustworthy |
| 2 — Export / import | A portable artefact (JSON, blueprint, solution zip) committed to a repository | Export from source, commit, re-import into each target environment | Re-import the previous committed artefact | Portable; manual imports per environment; exports carry environment-specific IDs that must be rewritten on import |
| 3 — Git-backed with PR review | The same artefact as mode 2, edited and reviewed on a branch | Merge to the target branch fires an import into the target environment | `git revert` the merge, re-run the import step | Closest to code CI/CD; PR review of JSON graphs is hard without a visual-diff tool or a per-platform linter |

## Lane boundaries

The specialist OWNS the workflow-scope promotion mechanics — which mode the workflow uses, the export file or the platform-native promotion action, the Git branch that holds the workflow definition, the credential-per-environment discipline, the rollback drill in each mode. These are the workflow author's lane.

The specialist DOES NOT own the platform tier itself. The `n8n` Cloud organisation, the `Make` team subscription and its seat allocation, the `Power Platform` tenant with its environment quotas and DLP policies, the `Copilot Studio` tenant — those route to the subscription owner and to `ai-infra-security` on the identity and network boundary. The specialist consumes the tier the platform owner stood up; the specialist does not stand the tier up.

Platform-scope CI/CD — a pipeline that gates every commit, fails the merge on a goldset regression, runs a security scan on every export, enforces policy across every workflow in the organisation — routes to `ai-eval-engineer` on the eval-gating side and to the platform owner (or `agent-platform-engineer`) on the pipeline infrastructure side. [Chapter 07](07-lane-boundary-ai-eval-engineer.md) covers the `ai-eval-engineer` handoff in full. This module covers the workflow-scope checklist and the workflow-scope promotion mechanics; the platform-scope gate is above the altitude of this role.

## Chapter summary

- Three modes describe the promotion surface: platform-native environments (mode 1), platform-native export / import (mode 2), and a Git-backed workflow-definition workflow built on top of exports (mode 3). Pick a dominant mode and defend the fallback.
- Mode 1 is easiest end-to-end on `n8n` Cloud projects, `Make` team workspaces, `Copilot Studio` environments, and the `Power Platform` ALM solution-and-pipeline path; the trade-off is portability.
- Mode 2 depends on an exportable artefact — `n8n` workflow JSON, `Make` blueprint JSON, Power Platform solution zip — and on an import step that rewrites environment-specific IDs against the target environment's inventory.
- Mode 3 adds pull-request review, branch-per-change, and revert-as-rollback to mode 2, at the cost of needing a visual-diff tool or a per-platform linter to make JSON-graph review tractable.
- Dev is the specialist's sandbox with no production credentials; stage is shaped like prod with production-shape credentials pointed at non-production downstream systems and is where the goldset and the guardrail stack run; prod is changed by promotion only.
- Every credential, connection, and secret has its own instance per environment, anchored in the vault layer from mod-109 ch 04; a shared credential across environments is an anti-pattern.
- Rollback mechanics differ by mode — platform-native revert, re-import of the previous artefact, or `git revert` plus re-import — and the specialist rehearses the one they will actually use before an incident forces it.
- The hotfix path exists, must be rare, must be named, must be logged in the runbook, and still travels through stage; no direct edits in the prod editor.
- The specialist OWNS the workflow-scope promotion mechanics; the platform tier itself and platform-scope eval-gated CI/CD route to the platform owner and to `ai-eval-engineer` respectively, and chapter 07 is the handoff artefact.
