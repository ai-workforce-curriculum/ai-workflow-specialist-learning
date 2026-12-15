# Prompt versioning and the change log

The previous chapters in this module taught the specialist to write a workflow prompt that is explicit, well-slotted, few-shot calibrated, and structurally constrained. Once that prompt is in production, a second discipline takes over. The prompt is no longer a draft — it is the step's contract with the model, and every edit of that contract is a change to the workflow's behaviour. This chapter is about how the specialist tracks those changes so that a workflow's output a week from now can still be explained by the prompt in effect a week ago.

## Motivation: failure modes this chapter prevents

Two failure modes are routine in workflows where prompt edits happen in the platform's UI with no discipline around them:

- **Silent drift in a shared workflow.** Three people have edit rights on a shared workflow. Over a fortnight the prompt is tweaked four times — a wording nudge here, a new example there — none of the edits are announced and the platform does not surface a diff. A bug report comes in saying that yesterday's run misclassified a ticket. The specialist opens the workflow, sees the current prompt, and cannot say which version of the prompt was actually in effect when the bad run executed. The bug is not reproducible against what is in the UI. The trace shows what the model said, but not what the model was asked.
- **A spot-fix that silently breaks three other cases.** A failing case turns up; a specialist edits the prompt to patch that case; the fix ships straight to production because nobody reviewed it; three other previously-passing cases start failing because the new wording shifts the model's attention. The regression is only noticed days later, long after the triggering edit has blurred out of the team's memory.

Both failures share one root cause: the prompt is being treated as copy, not as code. The remedy is small — a version id, a short change log entry, a reviewer, an eval artefact — and it is almost entirely process discipline rather than new tooling.

## Why prompts need versions AT ALL

Two reasons stack. The first is a property of the prompt itself; the second is a property of the workflow around it.

### A prompt is production code

A prompt is the single input the model sees. A one-word change — "list" to "enumerate", "if unsure, say so" added or removed, a constraint moved from the system block to the user block — can swing the model's output distribution in ways that are not visible by eyeballing the prompt. Prompts share every property that makes code deserve versioning: they are brittle under small edits, they are read by non-authors long after the author has moved on, they are the thing that gets reverted when production is unhappy, and the diff between two versions is often the only artefact that explains a behavioural change. "Versioned, reviewed, reversible" is the standard that applies to code; it applies to prompts for the same reasons.

### A prompt binds the step's contract

A workflow step's contract — the input it expects, the output it emits, the tools it is allowed to call, the format it promises downstream — is encoded almost entirely in the prompt. Cross-ref `[mod-108](../mod-108-workflow-observability-and-evaluation)` for the trace discipline: a trace that records model, parameters, inputs, and outputs is only reproducible if the prompt text in effect at that moment can also be recovered. Version pinning closes the loop. A trace that says "prompt version 1.3.0 was in effect" plus a prompt store that can return the text of 1.3.0 together let the specialist replay the exact step. Without versioning, the trace is a photograph of the output with no caption for the input.

## Platform-side mechanisms

The low-code platforms covered by `[mod-103](../mod-103-low-code-ai-orchestration-platforms)` each offer some version-adjacent primitive, though feature parity shifts release-to-release and the specialist should confirm each capability against current platform docs at date of use. None is a full prompt registry; all of them give the specialist at least a thread to hang the discipline on.

### Microsoft Copilot Studio — managed prompt actions

Copilot Studio exposes prompt actions as first-class resources inside an agent. Each action has a draft state and a published state; publishing the agent snapshots the prompt as it stood at publish time. The specialist's version id lives in the prompt's description field or in a companion note; the platform's publish history provides the rollback point — whether prompt actions carry a version history independent of the agent publish history varies by release and should be checked against current docs.

### Microsoft Power Automate — AI Builder prompt gallery

AI Builder's prompt gallery separates "my prompts" from prompts shared across the environment, and version-history and rollback UX for prompts has been rolling out in stages — retention policy and the exact rollback flow vary by release, so the specialist should confirm against current AI Builder docs before relying on it. A specialist who authors the prompt in AI Builder and references it from the flow — rather than inlining the prompt in the GPT action — gets at least a thread of history to hang discipline on.

### n8n — workflow-level versioning via git

n8n does not version a prompt independently of the workflow it lives in; the prompt rides along inside the workflow JSON. The idiomatic pattern is to export the workflow to the paired git repository and let git carry the history. The commit message plays the role of the change log entry. Where a prompt is expected to change more often than the rest of the workflow, the specialist lifts it out into a separate file (plain text or JSON) and has the workflow fetch it over HTTP or read it from a shared store.

### Zapier — AI Actions prompt library

Zapier's AI Actions let a specialist save a prompt by name and revise it; Zaps reference the prompt by id. The revision thread lives at the prompt-library level — whether that thread is user-accessible for rollback or only visible as an audit trail varies by plan and release, and should be confirmed against current Zapier docs.

### Make — scenario revisions

Make versions at the scenario level rather than at the prompt level — the prompt lives inside an OpenAI / Anthropic module, and a scenario revision snapshots the whole thing. The specialist treats a scenario revision as the rollback unit and uses the scenario's notes field to record what changed in the prompt specifically.

### Platform-agnostic fallback: prompt file in a git repo

When the platform's native mechanism is thin — or when the specialist needs the same prompt across two platforms — the robust fallback is to store the prompt as a file in a git repository and have the workflow fetch it via an HTTP step or load it from a shared document store at run time. Git provides the diff, the blame, the tags, and the pull-request flow. The workflow references the prompt by path and, ideally, by commit SHA or tag so a run can be pinned to a known version. The specialist writes the discipline when the platform does not supply it.

## Semantic versioning for prompts, adapted

Borrowing SemVer from software gives the team shared vocabulary for "how worried should I be about this edit?" The mapping is adapted rather than literal — the semantics of a prompt are not identical to the semantics of a library API, but the three-tier severity model carries over cleanly.

### MAJOR — contract-breaking

Bump MAJOR when the edit changes what downstream nodes receive. Examples: the output schema gains or loses a required field; an enum's allowed values are reshuffled; the prompt now instructs the model to emit prose where it previously emitted JSON; the step's role is redefined (a "classifier" becomes a "classifier plus summariser"); the allowed-tool scope changes materially (a tool is added, removed, or renamed in a way that reshapes which tool calls the step produces). A MAJOR bump assumes a parallel change downstream; it is a coordinated release, not a prompt-only edit.

### MINOR — behaviour-shifting, contract-preserving

Bump MINOR when the edit intentionally changes behaviour but keeps the contract. Examples: a new few-shot example is added to pull the model toward a style; a constraint is tightened ("respond in at most two sentences" from three); a context slot is renamed in a backwards-compatible way; a persona is adjusted; a safety instruction is added. MINOR edits do not break downstream parsers but will measurably shift the output distribution and therefore deserve an eval pass before shipping.

### PATCH — no intended behaviour change

Bump PATCH for typos, whitespace, punctuation, cosmetic re-phrasing where the specialist genuinely intends no behavioural effect, and for comment-only or metadata-only edits. PATCH is not a licence to skip review — a "cosmetic" edit can still shift output — but it sets expectations that reviewers can approve on skim.

A specialist who finds themselves bumping MINOR four times a week is signalling that the prompt is unstable and should move to the `prompt-engineer` lane for a systematic rework; that boundary is spelled out at the end of this chapter.

## The lightweight change log

The change log is the per-prompt ledger that answers "why does this version exist and what evidence do we have that it is an improvement?" It does not need to be heavy. Five fields per entry are enough.

### What a change-log entry captures

- **Version id** — e.g. `1.3.0`. The primary key.
- **Date** — e.g. `2026-11-28`. Human-readable, not just a commit timestamp.
- **Author** — the specialist who made the change; owns questions for the next six months.
- **Why** — one paragraph. The incident, the user request, or the observation that triggered the edit. Not "updated prompt"; rather "classification was mis-firing on tickets that opened with a greeting line — added a pre-processing instruction to ignore salutations before scoring".
- **Evidence** — a link to the trace that motivated the change and / or to the eval artefact (the named set of inputs re-run before and after the edit — see `[mod-108](../mod-108-workflow-observability-and-evaluation)` for the discipline) that validated it.
- **Previous version** — the id of the version this one supersedes; the history should chain so a reader can walk backwards.

### Where the change log lives

Inside the platform's prompt metadata when the platform supports a free-text description or a notes field. In a `CHANGELOG.md` next to the prompt file in the paired git repository when it does not. One source of truth per prompt; do not split the log across two systems or it will desync within a sprint.

### Worked example

A fictional-but-generic change log for a `ticket-classifier` prompt, after three edits:

```markdown
# ticket-classifier prompt — change log

## 1.2.0 — 2026-11-28 — j.ferguson
Why: shift towards stricter constraint on output length because the downstream Slack
digest step was truncating at 280 characters and losing information. Tightened the
"respond in at most two sentences" constraint and added one negative example showing
over-long output being refused.
Evidence: eval set `ticket-classifier-v2`, 40/40 passing pre and post; traces
`run_8f22…` and `run_8f4a…` confirm shorter outputs on the regression cases.
Previous: 1.1.0

## 1.1.0 — 2026-11-14 — a.patel
Why: ticket categories that opened with "Hi team," were being mis-classified as
low-priority because the greeting dominated the attention budget. Added a
pre-processing instruction to strip salutations before scoring and added two
few-shot examples with greeting lines.
Evidence: eval set `ticket-classifier-v2` added for this change; 38/40 passing
post vs. 31/40 pre; trace `run_7c19…` shows the fix on the originally-reported case.
Previous: 1.0.0

## 1.0.0 — 2026-10-30 — j.ferguson
Why: initial version. Three-class priority classifier (high / medium / low) with
JSON-schema structured output and three few-shot examples per class.
Evidence: eval set `ticket-classifier-v1`, 27/30 passing; sign-off from support lead.
Previous: —
```

The log does not have to be prose-heavy and it does not have to be exhaustive — it has to be enough that a specialist arriving cold six months later can reconstruct intent.

## Review discipline

A prompt change is a code change. The team treats it as one.

### Reviewer threshold

A sensible default: PATCH-level edits can be self-approved; MINOR-and-above requires a second pair of eyes. A specialist who is the only person maintaining the workflow sets the review counter-party explicitly — the business sponsor, a peer specialist in a different workflow, or the `prompt-engineer` partner if there is one. The threshold is a policy choice, not a technical one, and it is cheap to adjust once the team has run a few cycles.

### Evidence, not opinion

The eval artefact IS the evidence. "I tried it on a few things and it looked better" is not evidence; a named set of inputs, re-run before and after the edit with the results captured, is. The specialist's practice from `[mod-108](../mod-108-workflow-observability-and-evaluation)` — a small golden set that exercises the step's known-failure cases alongside its typical cases — is the artefact referenced in the change log's Evidence field. The reviewer's first question is "what was the eval delta?", not "does the wording look fine?".

### Rollback path

Every version must be re-activatable without rebuilding the workflow. In the platforms that support publish history (Copilot Studio, AI Builder, Zapier AI Actions) this is a UI action. In git-backed setups it is a checkout of the previous commit and a re-fetch. In Make and n8n, where the version unit is the scenario or workflow, rollback means re-importing the prior export. The specialist tests the rollback path at least once per prompt — the first time rollback is needed should not be the first time it is attempted.

## Lane boundary: where this hands off to `prompt-engineer`

Everything this chapter describes operates at the single-prompt discipline level. Once the organisation's prompt estate grows past what one specialist can carry in their head — a library of dozens of prompts shared across teams, a need for A/B rollout across statistically meaningful traffic, promotion gates between dev / staging / production environments, adversarial-eval regression suites — the work moves to `prompt-engineer` (level 30, AI Workforce family) and to prompt-management tooling that is purpose-built for it.

The tooling landscape for that lane has included tools such as LangSmith, Langfuse, Humanloop, Promptfoo, and PromptLayer, each with its own take on prompt registry, environment promotion, evaluation harness, and observability — the set of active vendors and which of them ship prompt registry plus promotion gates plus statistical A/B as first-class features shifts release-to-release (and vendor-to-vendor through acquisition and sunset), so the specialist should check current tool docs rather than treat this list as canonical. The workflow specialist uses this tooling when their organisation already runs it, but does not stand it up as a solo effort. The hand-off trigger is population-shaped: when more than one person routinely edits prompts, or when the organisation needs evidence that is statistically defensible rather than anecdotally plausible, the `prompt-engineer` lane takes over.

The workflow specialist's job near that boundary is to be a good upstream — to hand over prompts that already have versions, change logs, evaluation sets, and readable histories — so the prompt engineer inherits a working discipline rather than a blank slate.

## Chapter summary

- A prompt is production code and the step's contract with the model; it earns versioning for the same reasons code does — brittleness under small edits, non-author readers, reversibility, and diff-as-explanation.
- Every low-code platform offers at least a thread for versioning (Copilot Studio publish states, AI Builder prompt gallery, n8n export-to-git, Zapier AI Actions revisions, Make scenario versions); the platform-agnostic fallback is a prompt file in git fetched by the workflow at run time.
- Semantic versioning adapts cleanly: MAJOR for contract-breaking edits, MINOR for intentional behaviour shifts that preserve the contract, PATCH for cosmetic edits with no intended behavioural effect.
- A lightweight change log per prompt — version id, date, author, why, evidence, previous version — is enough to recover intent six months later and to pin a trace to the exact prompt in effect at that moment.
- Review discipline is a policy choice: a sensible default is self-approval for PATCH, a second pair of eyes for MINOR-and-above, and an eval artefact rather than opinion as the evidence.
- Every version must be re-activatable without rebuilding the workflow; rollback is tested at least once per prompt, not improvised the first time it is needed.
- Systematic prompt-library governance, statistical A/B, promotion gates, and adversarial-eval regression suites belong to `prompt-engineer` (level 30) and to prompt-management tooling; the workflow specialist operates at the single-prompt discipline level and hands off cleanly when the estate outgrows one person's reach.
