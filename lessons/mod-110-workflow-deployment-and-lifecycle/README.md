# mod-110-workflow-deployment-and-lifecycle: Workflow Deployment, Versioning, Scheduling, and Lifecycle

By the end of [mod-109](../mod-109-workflow-guardrails-and-data-governance) the specialist's workflow was DEFENSIBLE — runtime guardrails on the input / output edge, a signed data-handling policy card, a non-human identity running on a scoped service principal with a tested break-glass, and a governance-gate routing table that named the four triggers that leave the specialist's lane. Defensibility is the condition of being allowed into production. What it does not give the specialist is a repeatable way to CHANGE the workflow once it has shipped — to promote a prompt tweak from dev to prod, to version the change so a rollback is cheap, to choose the right trigger pattern for the next workflow in the backlog, or to hand the running workflow to an on-call engineer who was not in the room when it was built. mod-110 turns the defensible workflow into a SHIPPABLE workflow on a repeatable cadence through five surfaces — promotion, versioning with rollback and release notes, trigger-pattern selection, the runbook, and the pre-promotion change checklist — and names the one lane boundary the lifecycle discipline runs up against.

The module is discipline, not tooling. The specialist OWNS the workflow-scope promotion mechanics, the co-versioning of the workflow definition and its prompts, the rollback plan declared BEFORE the promotion, the trigger choice and its idempotency guard, the runbook the on-call engineer opens at 3am, and the nine-item pre-promotion checklist. The specialist DOES NOT own IdP federation or platform-scope promotion infrastructure (routes to `ai-infra-security`), platform-scope eval-gated CI/CD or statistical-confidence eval harnesses (routes to `ai-eval-engineer`), the shared gateway tier or cross-workflow observability aggregation (routes to `agent-platform-engineer`). A specialist who leaves this module can promote a workflow across dev / stage / prod on their chosen platform, co-tag a workflow and its prompts, pick the right trigger for the use case and defend it, write a runbook a covering colleague can operate from, and run a pre-promotion checklist that catches regression before the stakeholder does.

**Estimated effort:** 10 hours

## Learning objectives

- Promote a workflow across dev → stage → prod environments — on the platforms that support it natively (`n8n` Cloud projects, `Make` scenarios with staging, `Copilot Studio` environments, `Power Platform` ALM) and with a Git-backed workflow-definition workflow where the platform exposes exports (`n8n` JSON export, `Make` blueprint JSON, etc.).
- Version workflow definitions and prompts together; roll back on regression; author the release note the stakeholders will read.
- Schedule workflow runs — cron, webhook, event-trigger, conversational-trigger — and choose the right trigger pattern for the use case.
- Author the workflow runbook — what the workflow does, who owns it, who paged, what breaks it, how to kill it in a hurry, where the dashboards live.
- Build a pre-promotion change checklist — eval golden-set still green, guardrail layer unchanged, cost estimate sanity-checked, rollback plan named — and run it before every promotion.
- Cite the boundary to `ai-eval-engineer` (peer, level 30) on eval-gated CI/CD at platform scope — this curriculum covers the workflow-scope checklist and defers the platform-scope gate up.

## Lecture chapters

| # | Chapter | Objective covered |
|---|---|---|
| 01 | [Deployment and lifecycle landscape and the four lifecycle surfaces](01-deployment-and-lifecycle-landscape-and-four-surfaces.md) | Framing; failure modes; three audiences; four lifecycle surfaces; lane-boundary preview. |
| 02 | [Dev → stage → prod promotion on the platform and Git-backed](02-dev-stage-prod-promotion-on-the-platform-and-git-backed.md) | Three promotion modes: platform-native environments, platform-native export / import, Git-backed workflow-definition workflow. |
| 03 | [Workflow and prompt versioning, rollback, and release notes](03-workflow-and-prompt-versioning-rollback-and-release-notes.md) | Co-tagging workflow + prompts; versioning schemes; rollback discipline; the stakeholder-readable release note. |
| 04 | [Scheduling and trigger pattern selection](04-scheduling-and-trigger-pattern-selection.md) | Cron, webhook, event, conversational; decision table; idempotency and retry policy. |
| 05 | [Workflow runbook authoring](05-workflow-runbook-authoring.md) | Purpose, ownership, trigger, dependencies, dashboards, kill switch, rollback, credentials; runbook drill. |
| 06 | [Pre-promotion change checklist](06-pre-promotion-change-checklist.md) | Nine checklist items; who runs it; when it fails; the hotfix exception; checklist as a training tool. |
| 07 | [Lane boundary: `ai-eval-engineer`](07-lane-boundary-ai-eval-engineer.md) | Platform-scope eval-gated CI/CD; statistical-confidence eval; canary with significance testing; shared framework adoption. |

Chapters are designed to be read in order. Chapter 01 names the four lifecycle surfaces and the lane boundary before any platform export dialog opens. Chapter 02 installs the promotion mechanic across the three modes a low-code specialist operates in. Chapter 03 adds the artefact-naming discipline — co-versioning, rollback, release notes — that makes the chapter 02 promotion legible. Chapter 04 defends the four trigger patterns and the idempotency guard each earns. Chapter 05 hands the running workflow to the on-call engineer who was not in the room. Chapter 06 installs the one gate the specialist runs before every promotion. Chapter 07 names the `ai-eval-engineer` lane the specialist hands off to on platform-scope eval and eval-gated CI/CD.

## Exercises

| # | Exercise | Pairs with chapter |
|---|---|---|
| 01 | [Dev → stage → prod promotion on one platform](exercises/exercise-01-dev-stage-prod-promotion-on-one-platform.md) | 02 |
| 02 | [Co-versioning a workflow and its prompts with rollback](exercises/exercise-02-workflow-and-prompt-versioning-together.md) | 03 |
| 03 | [Scheduling and trigger pattern selection](exercises/exercise-03-scheduling-and-trigger-pattern-selection.md) | 04 |
| 04 | [Workflow runbook authoring drill](exercises/exercise-04-workflow-runbook-authoring-drill.md) | 05 |
| 05 | [Pre-promotion change checklist drill](exercises/exercise-05-pre-promotion-change-checklist-drill.md) | 06 |

The exercises chain into a single cumulative artefact on top of the mod-109 defensible workflow. Exercise 01 stands up dev / stage / prod on a chosen platform and promotes the workflow through with credentials isolated per environment. Exercise 02 co-tags the workflow and its prompts, lands a deliberate regression, drives the rollback decision, and produces the stakeholder-readable release note. Exercise 03 classifies five realistic scenarios across the four trigger patterns and builds one end-to-end with the idempotency guard tested. Exercise 04 authors the runbook top-to-bottom from chapter 05's section list, then runs the drill under time pressure and records the gaps. Exercise 05 walks the nine-item pre-promotion checklist against a candidate promotion, catches at least one block, and routes the residual class-of-regression the checklist cannot catch to `ai-eval-engineer`.

## Structure

- `01-…md` … `07-…md`: lecture chapters.
- `exercises/`: per-exercise prompts. Solutions live in the paired `ai-workflow-specialist-solutions` repository, not here.
- `labs/`: long-form hands-on labs (populated later in the track).
- `quizzes/`: knowledge checks (populated later in the track).
- `resources.md`: primary-source external references cited across the chapters.

## When you have finished

You should be able to:

1. Promote a workflow across named dev / stage / prod environments on your chosen platform through one of three modes — platform-native environments (`n8n` Cloud projects, `Make` scenarios with staging, `Copilot Studio` environments, `Power Platform` ALM), platform-native export / import (`n8n` JSON export, `Make` blueprint JSON), or a Git-backed workflow-definition workflow — with credentials isolated per environment so the dev secret never leaks into prod, a smoke test after every import, an environment-parity table that makes "which environment has which config" compressible to one glance, and a defence of the mode choice that a reviewer on a different platform can understand without reading the UI clicks.
2. Co-tag a workflow definition and the prompts it invokes under one version scheme (semantic versioning, date-based, or hybrid), store the version where the platform and the Git-backed loop both surface it, declare the rollback plan BEFORE the promotion lands, roll back to the last-known-good tag when the regression signal fires (goldset red, stakeholder complaint, guardrail trip-rate spike, cost spike, downstream outage), validate the restored system against the same goldset, and author the one-paragraph stakeholder-readable release note that names the user-visible change and the rollback path without leaking internal implementation detail.
3. Pick the right trigger pattern for a use case across cron (batch, time-predictable), webhook (external caller with its own event clock), event (connector event the orchestration platform surfaces natively), and conversational (chat-initiated through `Teams`, `Slack`, or `Copilot Studio` topics), defend the idempotency guard (idempotency key supplied by the caller, dedupe on a natural key, last-processed-id state store, message-id dedupe), name the retry policy and the dead-letter destination, and wire the mod-108 ch 03 dashboard so a missing-run alert fires when the expected cadence is silent.
4. Author a workflow runbook that a covering specialist or on-call engineer can operate from cold — Purpose, Ownership (primary / backup / escalation / pager channel), SLA, Trigger (pattern + config), Inputs (schema + sensitivity link to mod-109 ch 03), Outputs, Dependencies, Dashboards (mod-108 ch 03 health, ch 04 cost, mod-109 ch 02 guardrail-trip-rate), Common failure modes table, Kill switch (exact sequence + permitted roles), Rollback procedure, Credentials (vault reference + rotation cadence), Change-log pointer, Last-reviewed date — and drill the runbook once per quarter to turn it from a document into an operational artefact.
5. Run the nine-item pre-promotion checklist before every promotion — goldset green on stage, guardrail layer unchanged (or changed deliberately with a documented delta), cost estimate sanity-checked within budget envelope, rollback plan named with the last-known-good tag, runbook updated to reflect the candidate version, trigger config verified for prod (not the stage-only variant), release note drafted and signed, data-handling policy card unchanged (or the data owner re-looped), non-human identity unchanged (or the scope list re-reviewed) — sign the checklist in the specialist's own name, treat a failed item as a BLOCK rather than a problem, and log the hotfix exception when the abbreviated path is genuinely warranted.
6. Recognise the five signals that route a request to `ai-eval-engineer` (peer, level 30, AI Engineering) — a cross-workflow eval-harness ask, a statistical-confidence request on workflow quality, a canary rollout gated on a significance test, a model-drift alerting ask, an eval-gated CI/CD pipeline being stood up — and arrive at the handoff with the artefact pack (workflow identity card, current goldset, judge rubric and calibration record, current pre-promotion checklist, promotion cadence, the triggering signal with evidence, business-impact envelope) so the engineer's ramp-up compresses from weeks to days, and distinguish cleanly from the related lanes — `ai-infra-security` on platform-scope promotion infrastructure, `agent-platform-engineer` on the shared gateway tier, `ai-governance-analyst` on inherited governance gates, `ai-risk-engineer` where an eval ask is framed as bias or harm assessment.

The next module, [mod-111-roi-and-productivity-measurement](../mod-111-roi-and-productivity-measurement), picks up the shippable workflow this module installed and measures whether it PAID BACK — hours saved per week, cost per invocation measured against value per invocation, before-and-after measurement on the business process the workflow replaced or augmented, and the ROI story the stakeholder signs. The lifecycle discipline this module installed is the substrate; the payback measurement is what the substrate is for.
