# The runbook the operator opens when it breaks

[Chapter 02](02-the-sop-users-actually-read.md) installed the SOP — the document the END USER reads when they sit down at their desk, see the trigger condition, and decide whether to invoke the workflow. That audience is the user whose job the workflow lives INSIDE. This chapter installs the other document on surface 1 of the three adoption surfaces from [chapter 01](01-change-management-landscape-and-adoption-surfaces.md) — the runbook — and the audience is completely different. The runbook is for the OPERATOR whose job is keeping the workflow running: the on-call engineer who got paged at 3am, the platform-ops partner who woke up to a red dashboard, the specialist themselves who has been pulled out of a meeting because the workflow silently stopped firing. The SOP is a reference-and-invocation document; the runbook is a triage-and-recovery document. They have different structures, different physical homes, different review cadences, and the moment the specialist collapses them into one artefact, both audiences stop reading. The upstream of this chapter is the operational runbook discipline from [`../mod-110-workflow-deployment-and-lifecycle`](../mod-110-workflow-deployment-and-lifecycle/) — the shippability-scope runbook that was authored BEFORE launch as a gate on release. This chapter sharpens that runbook for the ongoing level-25 lane, after launch, when the workflow is live and the pager is real.

## Motivation — the failure modes this chapter prevents

The runbook is one of the artefacts specialists most often get WRONG even when they bothered to write one. Three composite failure modes recur across the portfolios in this lane, each anonymised, each the mirror of a predictable collapse in the artefact's structure.

- **The merged user-and-operator document.** A specialist writes a single 30-page page in the team wiki covering what the workflow does, who uses it, how to invoke it, screenshots of the UI, a change log, a glossary, and then — buried at page 22 — the triage flowchart. The document reads cleanly for a reviewer at the launch meeting. At 3am, when the on-call engineer gets paged and needs the triage flowchart NOW, they scroll past twenty pages of SOP content to find the "what to check first" line. The triage flowchart could be perfect and the document would still fail, because the operator cannot reach it in the time the incident allows. The specialist discovers the failure the next morning when the rollback is already in production and the postmortem reveals the on-call engineer could not find what they needed inside the document that contained what they needed.
- **Symptom-only without diagnosis.** The specialist wrote a runbook. It is short. It names symptoms the operator might see — "HTTP 500 from provider", "empty output", "trace shows timeout on step 4" — and for each symptom it lists ONE recovery action, usually "restart the workflow" or "page the specialist". There is no DIAGNOSIS column. The operator who sees HTTP 500 does not know whether the cause is a rate limit (wait and retry), a bad authentication token (rotate the secret), a deprecated model version (revert to the last release), or an upstream provider incident (fail open and wait). All four scenarios present identically; the runbook treats them identically; the operator picks one and guesses. On a good night the guess is right and the workflow recovers. On a bad night the guess is wrong and the operator takes an action that makes the incident worse — a restart on a deprecated-model error loses the chance to catch the issue cleanly on rollback, a rotation on a rate-limit error burns credentials that were fine.
- **No escalation ownership named.** The runbook names what to check and what to try, but never names WHO. The operator works the symptom for twenty minutes, gets stuck, and then has to interrupt their own triage to figure out who owns this workflow. They ping the wrong Slack channel. They page the wrong person. They email the sponsor, who is asleep. The specialist's phone is on silent. By the time the right pair of hands joins the incident, the workflow has been degraded for an hour on a problem that would have taken ten minutes if the first escalation hop were pre-declared. The failure is not technical; it is a missing name in a template field.

Each of the three failure modes is a specific collapse of a specific section of the runbook template that follows. Each is predictable and each is cheap to prevent if the specialist writes the runbook as an operator-facing artefact rather than as a long-form supplement to the SOP.

## Vocabulary primer

The chapter introduces a handful of operator-facing terms the rest of the module depends on.

- **Symptom-indexed triage.** A table whose primary key is "what the operator sees" — the alert text, the dashboard colour, the user ping — not "what the engineer eventually determined was wrong". The operator can look up the row by the signal they have in hand at the moment they open the document.
- **Diagnosis column.** The hypothesis-space the operator checks against the symptom BEFORE taking a mitigation action. Distinct from the symptom and from the action.
- **Mitigation ladder.** The ordered set of recovery actions the operator attempts, cheapest and safest first. Retry, degrade, disable, fail-open-or-closed is the canonical ladder. The ladder is an ORDER, not a menu.
- **Escalation ladder.** The ordered set of humans the operator contacts when the mitigation ladder has not resolved the incident. Specialist first, platform-ops partner second, sponsor last. Each hop has a "do not skip without evidence X" line.
- **Workflow entry / workflow exit.** The trace boundary the specialist's runbook OWNS. The specialist's runbook starts the moment the workflow is invoked and ends the moment the workflow returns its final output or declares a terminal error. Everything below the workflow entry (platform connectivity, secrets, network) is on the platform runbook and is the platform-ops partner's lane.
- **Observability pointer.** A one-click link from the runbook to the live trace, dashboard, or log query that corresponds to the symptom the row names. The operator does NOT reconstruct the URL from memory at 3am; the link is embedded.
- **Incident class.** A short controlled vocabulary of incident labels (INC-PROVIDER, INC-AUTH, INC-REGRESSION, INC-UPSTREAM, INC-DOWNSTREAM, INC-SILENT-FAILURE, INC-COST, INC-EVAL, INC-OWNER-SOP-GAP) that routes the post-incident review back into the right documentation revision.

## What a workflow runbook is

A workflow runbook is a symptom-indexed triage document. The reader is an on-call engineer, a platform-ops partner, or the specialist pulled into an active incident. The reader opens it when something has already gone wrong, not when they are deciding whether to invoke. The reader is looking for the fastest path from "what I see" to "what I do first" that is still safe. The runbook is typically one to three pages when rendered. Longer than three pages and the operator stops reading; shorter than one page and the triage table is almost certainly under-specified.

A good runbook is READ MORE often than it is REVISED. A good SOP (chapter 02) is READ MORE often than it is REVISED too, but for the opposite reason: the SOP is read by many end users on many invocations; the runbook is read by few operators on rare incidents. The runbook's VALUE is in those rare incidents — the moments where the operator needs to recover a degraded workflow fast and the document is the primary artefact that determines whether they can. A runbook that saves ten minutes on three incidents a year pays for itself; a runbook that saves nothing because nobody found it on page 22 cost real time AND the credibility of the specialist who wrote it.

The runbook is NOT the SOP, and it is NOT the mod-110 release artefact either. The mod-110 operational runbook was authored BEFORE launch as a gate on shippability — it captures, as a release artefact, the mitigation and escalation posture the specialist asserted the workflow could support. This chapter's runbook is the LIVE version of that document, kept current by incident-driven revisions, attached to operator surfaces, and read in anger. The mod-110 version is the origin; this version is the one that actually gets opened. <!-- needs-research: confirm which mod-110 chapter owns the operational-runbook template vs the broader release-notes artefact at the time of reading -->

## The seven-section runbook template

The runbook has seven sections. Each section has a specific purpose at a specific moment of the incident. The parallel structure is deliberate — an operator who has used one of the specialist's runbooks should be able to open any other runbook in the same portfolio and know where to look.

### 1. Header

The first screen the operator sees. One screen, scannable in three seconds. Workflow name, current version, named owner (a person, not a team — the team can be listed but the first name is a human the operator can reach), last-reviewed date, next-review date, the link to the mod-108 trace for this workflow, the mod-110 release tag that is currently deployed. Every field has a value or a declared placeholder; no field is left blank. "Last-reviewed: 2026-11-15" or "Last-reviewed: NEVER — flag" — not a blank space.

The header is where the operator first checks whether the runbook is current. A runbook whose last-reviewed date is eighteen months ago is a runbook the operator rightly distrusts. The specialist's own check on this: every runbook revision bumps the last-reviewed date; every ninety days the specialist does a sweep of all runbooks in their portfolio and bumps or revises the date.

### 2. Observability pointers

The one-click section. The operator opens the runbook because they have a signal — an alert text, a trace that went red, a user ping. The observability pointers section lets them pivot from the runbook back to the live signal in one click: the mod-108 dashboard URL, the Langfuse / LangSmith / Arize / Phoenix / Weave / Helicone / Portkey trace query (the specialist does not need the specific tool but should name theirs explicitly), the log query, the alert source. <!-- needs-research: confirm which specific observability products the reader's organisation uses when adapting this section to a concrete workflow -->

Three operational rules on this section. First, every link is a DEEP link — the operator clicks and lands at the right workflow's trace, not at a vendor's home page the operator has to navigate from. Second, every link is version-stable — if the dashboard moved, the specialist updates this section before anything else. Third, this section is where the "disable this shift" switch lives for workflows that have one; the operator knows where to find the kill switch without hunting through a configuration tool.

### 3. Symptom-indexed triage table

The heart of the runbook. A table with five columns: what the operator sees, likely cause (diagnosis), first action, second action, escalate to. The rows are ordered by frequency — the most common symptoms at the top, the long-tail incidents below. Six to ten rows is typical. Beyond ten rows the operator starts skimming past the relevant row; fewer than six and the specialist has almost certainly left common failure modes undocumented.

The rows a specialist should expect to find on most LLM-first workflows, as composites anonymised across the portfolios in this lane:

- **Provider 5xx responses** — likely cause: provider-side incident or overload. First action: check provider status page (link). Second action: enable the degraded-model fallback via the config switch (link). Escalate: platform-ops partner if the provider status page is green and the 5xx is persistent.
- **Provider 429 rate limit** — likely cause: request burst exceeded the quota or the quota was reduced. First action: reduce the workflow's concurrency via the throttle setting (link). Second action: file a quota increase with the provider (link). Escalate: specialist within one hour if the backlog is accumulating faster than the throttle allows drain.
- **Authentication failure** — likely cause: credential expired, rotated upstream, or the secret manager is in an inconsistent state. First action: verify the credential in the secret manager (link). Second action: rotate the credential following the documented procedure (link to platform runbook). Escalate: platform-ops partner — this is at the boundary between workflow-scope and platform-scope.
- **Evaluation regression after release** — likely cause: a prompt or model change in the new release regressed accuracy. First action: compare the mod-108 eval harness output to the previous release. Second action: initiate rollback following mod-110 chapter on versioning / rollback. Escalate: specialist AND release-reviewing engineer.
- **Upstream data source outage** — likely cause: the system the workflow reads from is itself down. First action: verify with the upstream system's status source. Second action: fail-closed on new invocations until upstream recovers; the workflow should not write partial records. Escalate: specialist and the upstream system's on-call.
- **Downstream webhook timeout** — likely cause: the system the workflow writes to is not acknowledging. First action: check the webhook destination's status. Second action: hold writes in the retry queue; do not drop. Escalate: platform-ops partner if the retry queue grows beyond the configured headroom.
- **User-facing error** — likely cause: a case landed outside the workflow's declared input distribution. First action: check the trace, classify as in-scope-but-failed vs out-of-scope. Second action: if out-of-scope, route to the escalate path in the chapter 04 playbook. Escalate: specialist if a pattern (more than one case in the same shift presenting the same way) appears.
- **Silent failure (ran, produced empty)** — likely cause: a safety guardrail refused to produce output, or a tool-call stub returned empty. First action: check the mod-108 trace for the step that returned empty. Second action: check the mod-109 guardrail log for the same request id. Escalate: specialist — silent failures are the single most important class to triage because they are invisible to the user.
- **Cost spike** — likely cause: input distribution shifted toward longer inputs, or a loop was introduced in a new release, or usage volume unexpectedly rose. First action: check the mod-108 cost tile for the time range. Second action: compare against the cost budget declared on the mod-111 ROI card. Escalate: specialist within the shift; sponsor at next business hour if the budget overrun is material.
- **Owner / SOP gap (INC-OWNER-SOP-GAP)** — likely cause: an incident revealed that the SOP from chapter 02 did not cover the user's path, so the operator is being pulled into questions that should have been resolvable at the user's desk. First action: resolve the immediate incident. Second action: log the SOP gap; the runbook does not try to resolve it live. Escalate: specialist for the next SOP revision.

Each row is one line in the table in the actual document. The longer-form narrative for each symptom lives in section 4.

### 4. Known failure modes (long-form)

For each symptom in section 3, a short subsection in section 4 — typically a paragraph or two — that gives the operator the slightly-longer context they want once the immediate action is in motion. Why the symptom presents this way, what the specialist has learned from prior incidents, which trace fields to look at for pattern confirmation, which incidents in the postmortem log cite this symptom.

The long-form section is where the specialist's CUMULATIVE institutional knowledge accretes. An operator who has worked three incidents of INC-PROVIDER on this workflow has learnings that would have halved the fourth incident's resolution time if written down; this section is the place. The specialist's commitment: every incident that touched this workflow updates this section if a new fact was learned. "We discovered the provider's 429 limit is actually per-organisation not per-key, so throttling at the workflow's concurrency setting doesn't help below a certain threshold — file the quota increase instead" is the kind of sentence section 4 accumulates. Over two quarters, the long-form section becomes the specialist's real asset — the thing that survives the specialist's own eventual role change.

### 5. Mitigation ladder

The ordered recovery actions, cheapest-and-safest first. The ladder is the SAME for every workflow (so the operator can rely on it across the portfolio); what varies per workflow is the specifics of each rung.

- **Retry** — the cheapest recovery. Does the workflow transparently retry transient errors? If yes, name the retry policy. If no, name why. The operator who sees a 5xx on a workflow with retry should expect the retry to happen without their intervention; if it does not, the retry itself is broken and rung one of the ladder has failed.
- **Degrade to a cheaper / smaller model** — the next rung. If the workflow has a configured fallback model (named in the mod-104 chapter on provider APIs and the mod-110 release surface), the operator can flip to it. The runbook names the flip. The downgrade IS NOT a decision — it is a procedure the operator executes.
- **Disable the workflow** — the third rung. If retry and degrade have not recovered the workflow, the operator disables it. The disable procedure is named step-by-step: where the switch is, what it does, who to notify after flipping it, what users of the workflow will see when invoking.
- **Fail-open vs fail-closed** — the fourth rung, and the one most specialists get wrong by not thinking it through in advance. If the workflow is disabled, what happens to new invocations? Do they fall through to a safe manual path (fail-open) or do they return an explicit error to the user (fail-closed)? The answer depends on the workflow's stakes. A vendor-invoice triage workflow probably fails-open — the user types the invoice manually instead, which is the baseline state from before the workflow shipped. A regulated-decision workflow probably fails-closed — producing no output is safer than producing a non-audited output. The specialist DECLARES the fail mode on the runbook at authoring time. The operator at 3am does NOT improvise it.

The playbook from [chapter 04](04-the-playbook-override-escalate-retire.md) governs the retirement criterion; the runbook governs the disable-this-shift mechanic. These are DIFFERENT decisions on DIFFERENT timescales. Disable-this-shift is a tactical action the operator takes during an incident. Retire is a strategic decision the specialist and sponsor take at a quarterly review. The runbook does not contain the retirement criteria; the playbook does.

### 6. Escalation ladder

Also an ORDER, not a menu. The operator contacts hop 1 first; only after hop 1 is unreachable or has agreed to escalate do they contact hop 2.

- **Hop 1 — the specialist.** Named person, named contact method (phone, PagerDuty rotation, dedicated incident-channel handle). The specialist is the first human escalation on any workflow in the specialist's portfolio. A runbook whose first escalation is "page the on-call engineer" when the on-call engineer is the one reading the runbook is useless.
- **Hop 2 — the platform-ops partner.** The named SRE or DevOps engineer who owns the underlying platform. This hop is the right hop when the symptom is at or below the workflow entry boundary — authentication, secrets, network, provider connectivity, the orchestration platform itself. The specialist does NOT own this surface; escalating to the platform-ops partner on these symptoms is CORRECT handoff, not escalation panic.
- **Hop 3 — the sponsor (sponsor-critical workflows only).** For workflows whose business impact is material to the sponsor's own commitments — the vendor-invoice triage that is on the sponsor's quarterly key result, the customer-support deflection that was on the ROI card the VP signed — the sponsor is a third hop. For most workflows the sponsor is NOT on the escalation ladder; they receive a summary after the incident is closed.

Include a "do not escalate past hop N without evidence Y" line for each hop. "Do not escalate to the sponsor unless (a) the incident has been active for more than four hours OR (b) a user-visible outage persists through a business cycle (e.g. a close deadline is at risk)." The line protects the sponsor from being woken for routine incidents and protects the specialist from being bypassed. Operators follow explicit rules better than they infer tacit ones.

### 7. Post-incident

The runbook does not END at mitigation. The last section covers what happens AFTER the operator has stabilised the workflow. Three deliverables.

- **Incident log entry.** A short append-only record with: timestamp opened, timestamp closed, incident class from the controlled vocabulary above, symptom row from section 3, mitigation taken, who was paged, duration, whether the user-visible SLO was breached. The entry is written by the operator at incident close; the specialist does not retroactively ghostwrite it.
- **Mod-108 trace citation.** The specific trace id for the failing invocation(s), captured at incident time because traces age out of the retention window and cannot be recovered after N days. The trace becomes evidence for the next SOP revision (chapter 02) if the incident touched the user's path, the next runbook revision (this chapter) if a new failure mode surfaced, and the next playbook revision (chapter 04) if the incident revealed an override or escalate rule that should have fired but did not. <!-- needs-research: confirm the trace-retention default on the organisation's observability tool; it varies by product and tier -->
- **Mod-111 quarterly review hook.** The incident log aggregates upward. At the mod-111 chapter on quarterly review, the specialist reports incident counts by class alongside the ROI numbers. A workflow with zero incidents might be operating well OR might be invisibly degraded (a silent-failure class not caught by the eval harness); the quarterly review reads the incident log beside the adoption signals from [chapter 07](07-adoption-signal-capture-and-churn.md) for context.

## The co-authoring relationship with the platform-ops partner

A workflow does not run in a vacuum. It sits on top of an orchestration platform, which sits on top of a cloud provider's identity and network surface, which sits on top of the vendor's own infrastructure. Each of those layers has its OWN runbook, authored by the role that owns the layer. The specialist's runbook is one layer in a stack of runbooks, not the only one. The boundary is important enough to state as a rule: the specialist's runbook starts at the workflow ENTRY and ends at the workflow EXIT. Everything below — platform health, provider connectivity, secret manager behaviour, network reachability, authentication subsystem — is on the platform runbook and the platform-ops partner's lane.

The specialist OWNS: the symptom-indexed triage for workflow-scope failures, the mitigation ladder for workflow recovery, the escalation ladder with the specialist as hop 1, the observability pointers for the workflow's own traces and dashboards, the fail-open-or-closed declaration.

The platform-ops partner OWNS: the platform runbook, the secret rotation procedure, the network / connectivity troubleshooting, the incident coordination when multiple workflows are degraded by a common platform issue, the provider-side escalation when provider support engagement is required.

A good specialist's runbook CITES the platform runbook by link, not by inlining its content. A specialist's runbook that copies the secret-rotation procedure inline will drift from the platform's canonical version within a quarter and will at some point tell the operator to perform a rotation that no longer matches reality. Cite the link, not the content. The platform-ops partner updates the platform runbook; the specialist updates the citation if the link moves. <!-- needs-research: confirm the organisation's conventional location for platform runbooks; it varies between in-wiki, in-code, in-PagerDuty, in-Backstage -->

## The runbook lives in operator surfaces, not in Confluence only

An operator at 3am opens the alert, not the wiki. The runbook is reachable from the surfaces an operator uses during an incident. Four physical homes, each with its own rule of use:

- **Attached to the alert.** The mod-108 alert that fires when the workflow degrades carries, as part of its payload, a link to the runbook row that matches the alert type. The operator does not search for the runbook; the alert tells them which row to open.
- **Pinned in the ops Slack channel.** The specialist's workflow has a dedicated ops channel (or a dedicated topic in a shared ops channel). The runbook is pinned there. An operator who was pulled in via a user ping or a cross-team escalation opens the channel and the pin is at the top.
- **Linked from PagerDuty / incident-management tool.** The service definition for the workflow in the on-call tool carries the runbook URL. When the operator accepts the page, they click the service and the runbook is one hop away. <!-- needs-research: confirm the organisation's on-call tool supports runbook-URL metadata on services; most major vendors do but the specific field name varies -->
- **Dashboard annotation.** The mod-108 dashboard for the workflow has a persistent panel or annotation with a link back to the runbook. The operator who was debugging from the dashboard has one click back to the triage document.

The Confluence page (or wiki page, or GitHub README) is still the canonical source of truth; the four physical homes above are PROJECTIONS of that source into the surfaces the operator inhabits. The specialist authors ONE runbook; the surfaces LINK to it. Updates flow from the canonical source outward; the specialist does not maintain four copies. The Confluence-only runbook is the one that fails — not because wikis are bad, but because wikis are not where incident responders are at 3am.

## A worked runbook example — vendor-invoice triage

The composite workflow from this track's ROI chapter in [`../mod-111-roi-and-productivity-measurement`](../mod-111-roi-and-productivity-measurement/) is a vendor-invoice triage workflow at a mid-size manufacturer. The SOP from [chapter 02](02-the-sop-users-actually-read.md) governed the AP clerk's invocation path. The runbook below governs the operator's recovery path when the workflow misbehaves. Placeholder values are marked with `{{curly-braces}}`; vendor and tool specifics that drift are marked `<!-- needs-research -->`.

```markdown
# Runbook — Vendor Invoice Triage v2.4

**Owner:** {{specialist-name}}  (backup: {{platform-ops-partner-name}})
**Last reviewed:** 2026-11-05   **Next review:** 2027-02-05
**Current release tag:** vendor-invoice-triage-v2.4 (see ../mod-110 release notes)
**Observability:** [Trace dashboard]({{dashboard-url}})  ·  [Cost tile]({{cost-url}})  ·  [Eval harness]({{eval-url}})

## 1 — Observability pointers
- Live trace query: {{trace-query-link}}
- Primary dashboard: {{dashboard-url}}
- Log query (last 24h failures): {{log-query-link}}
- Disable switch: {{feature-flag-url}} (set `vendor-invoice-triage.enabled=false`)
- Alert source: {{alerting-tool}} rule `vendor-invoice-triage-degraded`

## 2 — Symptom-indexed triage

| What the operator sees | Likely cause | First action | Second action | Escalate to |
|---|---|---|---|---|
| Provider 5xx cluster (>5 in 10m) | Provider incident or overload | Check {{provider-status-url}} | Flip `fallback-model.enabled=true` | Platform-ops if status page green |
| Provider 429 rate limit | Quota exhausted or reduced | Reduce concurrency to 5 ({{flag}}) | File quota increase ({{support-form}}) | Specialist if backlog > 30 min drain |
| Auth failure on invoice email read | Mailbox credential rotated upstream | Verify in secret manager ({{sm-url}}) | Rotate per [platform runbook]({{plat-rb}}) | Platform-ops (boundary issue) |
| Eval regression post-release | Prompt or model change in v2.4 | Diff eval harness vs v2.3 | Rollback per mod-110 ch on versioning | Specialist + release reviewer |
| Upstream mailbox outage | Shared mailbox / email provider down | Check {{mail-status-url}} | Fail-closed on new invocations | Platform-ops + mail-platform on-call |
| Downstream ERP webhook timeout | Accounting system write-back unresponsive | Check {{erp-status-url}} | Hold writes in retry queue; do not drop | Platform-ops if queue > 500 |
| User-facing error on AP clerk's screen | Case outside declared input distribution | Classify in-scope-failed vs out-of-scope | If out-of-scope, route per playbook ch 04 | Specialist if >1 case per shift |
| Silent failure (ran, empty output) | Guardrail refused OR tool-call stub empty | Check mod-108 trace for empty step | Check mod-109 guardrail log same req id | Specialist — silent failures are priority |
| Cost spike > 25% of weekly budget | Input length drift, loop in release, or volume rise | Check mod-108 cost tile for time range | Compare vs mod-111 ROI card budget | Specialist in-shift; sponsor at next biz hr if material |
| INC-OWNER-SOP-GAP | User-path not covered by SOP | Resolve incident first | Log SOP gap in {{log-location}} | Specialist for next SOP revision |

## 3 — Known failure modes (long-form)

### Provider 5xx cluster
The provider's 5xx cluster usually resolves within 15 minutes if the provider status page confirms the incident. Do NOT retry aggressively — the fallback-model switch degrades to a cheaper-and-smaller model that has independent provider-side capacity. Eval harness drop under fallback is expected (roughly 5-8 points on the invoice-triage accuracy metric per prior incidents <!-- needs-research: confirm current eval gap post-fallback -->); acceptable for continuity. Record the trace id.

### Provider 429 rate limit
The provider's per-organisation quota is the limit, not per-key — the concurrency throttle below the per-org threshold has limited effect. The right lever is a quota increase. In prior incidents the quota increase has landed within {{hours}} on the current support tier. <!-- needs-research: confirm current support-tier response SLA -->

### Eval regression after release
The release pipeline's pre-flight eval catches most regressions before deploy. Post-deploy regressions usually trace to prompt interaction with real-world distribution drift that the pre-flight set did not cover. Rollback is the first action, not prompt-patching in production. The next release should expand the pre-flight set with the regression cases (see mod-108 chapter on eval harness).

### Silent failure
The highest-priority class. A workflow that runs and produces empty output is invisible to the AP clerk's dashboard — the invoice appears to have been "processed" with no draft. The mod-109 guardrail log is the first check: the content safety guardrail may have refused on an invoice whose free-text field contained text the guardrail flagged. The second check is the tool-call step in the mod-108 trace — a retry on the ERP lookup tool that silently returned empty will produce a downstream empty-output. Both failure classes have been seen in the portfolio; both are documented here.

## 4 — Mitigation ladder

1. **Retry:** Workflow retries transient errors transparently up to 3 times with exponential backoff. The operator does not trigger retries manually — if the transparent retry did not clear the symptom, the symptom is not transient.
2. **Degrade:** Flip `fallback-model.enabled=true` via feature flag. The fallback model is {{model-name}}; eval delta disclosed above. Expected recovery within 60 seconds of flip.
3. **Disable:** Flip `vendor-invoice-triage.enabled=false`. The workflow stops processing new invocations. In-flight invocations complete or error out. Announce in {{ops-slack-channel}} within 5 minutes of flip.
4. **Fail mode:** Fail-OPEN. Disabled workflow routes new invoices to the shared mailbox for manual AP-clerk processing, which is the baseline-before-launch state. The AP team's manual process still works; the SOP's "if the workflow is disabled" section (chapter 02) tells the clerks what to do.

## 5 — Escalation ladder

1. **Specialist** — {{specialist-name}}, phone {{phone}}, PagerDuty rotation `vendor-invoice-triage-primary`, Slack `@{{handle}}`.
2. **Platform-ops partner** — {{platform-ops-partner-name}}, PagerDuty rotation `platform-primary`. Escalate here for authentication, secret, network, provider connectivity, or orchestration-platform symptoms.
3. **Sponsor** — {{sponsor-name}}, email {{email}}. Escalate here ONLY if the incident has been active for more than 4 hours OR a user-visible outage persists through the AP close cycle. Do NOT page the sponsor for routine incidents; they receive a summary at close.

## 6 — Post-incident

- Open an entry in {{incident-log-location}} with: open timestamp, close timestamp, incident class (INC-*), symptom row from section 2, mitigation taken, duration, SLO status (breached / within).
- Capture the mod-108 trace id(s) for the failing invocation(s) BEFORE the retention window closes. Traces older than {{trace-retention}} are not recoverable. <!-- needs-research: confirm current retention window on the org's observability product -->
- If the incident surfaced an SOP, runbook, or playbook gap, open a revision ticket within 48 hours. Cite the trace id.
- The incident entry aggregates into the mod-111 quarterly review alongside adoption signals from chapter 07 of this module.
```

The example above is one page in rendered form and covers the ten symptoms that account for the majority of operator interventions on a workflow of this shape. The specialist does not try to enumerate every possible failure; the specialist enumerates the failure modes real incidents have surfaced plus a modest headroom of the ones prior experience predicts, and lets section 3 grow as incidents accumulate.

## Anti-patterns

The named anti-patterns recur across the portfolios in this lane. Each has a specific countermove.

- **Symptom-only without diagnosis.** The triage table lists symptoms and actions but no "likely cause" column. Countermove: the five-column structure is non-negotiable. If the specialist does not know the likely cause for a symptom, that row is a research item, not a shippable row.
- **One giant page that combines SOP and runbook.** The user-facing content and the operator-facing content both bury each other. Countermove: two separate documents, two separate physical homes, cross-linked in headers but never collapsed.
- **No escalation ownership named.** The runbook says "escalate" without naming who. Countermove: every row has a named human hop, every hop is a reachable identity (not just a team), and every hop has a declared contact channel.
- **No observability pointers.** The runbook describes symptoms but does not link to live traces or dashboards. The operator has to reconstruct URLs. Countermove: section 2 is mandatory, every link is version-stable, broken links are a P1 for the specialist to fix on next review.
- **Runbook URLs that drifted.** The runbook points at a dashboard that was renamed, a feature-flag UI that was redesigned, a Slack channel that was archived. Countermove: a 90-day review cadence with a URL-check script if the portfolio has more than three workflows; the specialist's own 10-minute quarterly sweep otherwise.
- **The runbook that is actually the SOP's failure section.** The specialist wrote the SOP, remembered to include "what to do if it breaks" inside the SOP, and never wrote a separate runbook. The operator audience never learns the SOP exists. Countermove: the SOP (chapter 02) contains a short "if something seems wrong, contact {{owner}}" line and a LINK to the runbook; it does not contain the triage content itself.
- **No post-incident loop.** The runbook names symptoms and actions but never says what happens after the incident. The lessons do not accumulate. Countermove: section 7 is the loop back into the next revision of all three documents in this module.

## How this chapter connects

- Back to [chapter 02 — the SOP the users actually read](02-the-sop-users-actually-read.md). The SOP is the invocation-facing document; the runbook is the breakage-facing document. Different audiences, different structures, different physical homes. Chapter 02 names when to send the user to the runbook; this chapter names when the runbook sends the operator back to the SOP (INC-OWNER-SOP-GAP).
- Back to [chapter 01 — change management landscape and the three adoption surfaces](01-change-management-landscape-and-adoption-surfaces.md). The runbook is surface 1, artefact 2. Its audience is OPERATORS, not END USERS. Chapter 01 named why that distinction matters; this chapter operationalises it.
- Lateral to [`../mod-108-workflow-observability-and-evaluation`](../mod-108-workflow-observability-and-evaluation/). The observability pointers in section 2 of the runbook are the OUTBOUND links to the mod-108 surface. Every incident produces a mod-108 trace id that becomes evidence for the next revision of this document.
- Lateral to [`../mod-109-workflow-guardrails-and-data-governance`](../mod-109-workflow-guardrails-and-data-governance/). The silent-failure row in section 3 queries the mod-109 guardrail log. Guardrail refusals are an operator-facing signal that the runbook triages.
- Lateral to [`../mod-110-workflow-deployment-and-lifecycle`](../mod-110-workflow-deployment-and-lifecycle/). The pre-launch operational runbook from mod-110 is the ORIGIN of this document; every release updates the runbook alongside the release notes, and rollback procedures the runbook invokes are defined in mod-110's versioning chapter. <!-- needs-research: confirm which mod-110 chapter owns the versioning and rollback template at the time of reading -->
- Lateral to [`../mod-111-roi-and-productivity-measurement`](../mod-111-roi-and-productivity-measurement/). Incident counts by class are reported alongside the ROI numbers at the quarterly review. A workflow with great savings and a rising incident count is on a different trajectory than a workflow with the same savings and a flat incident count.
- Forward to [chapter 04 — the playbook: override, escalate, retire](04-the-playbook-override-escalate-retire.md). The runbook governs the disable-this-shift mechanic; the playbook governs the retirement criterion. These are different decisions on different timescales; chapter 04 draws the line.
- Forward to [chapter 07 — adoption signal capture and churn](07-adoption-signal-capture-and-churn.md). Incident patterns are one of the adoption signals — a rising silent-failure rate is a trust signal and an adoption signal at the same time.

## Chapter summary

- The runbook is the OPERATOR-facing document, distinct in audience, structure, and physical home from the user-facing SOP in [chapter 02](02-the-sop-users-actually-read.md). Collapsing them into one document fails both audiences.
- The upstream origin is the pre-launch operational runbook from [`../mod-110-workflow-deployment-and-lifecycle`](../mod-110-workflow-deployment-and-lifecycle/); this chapter sharpens that artefact for the specialist's ongoing level-25 lane after launch.
- The runbook is one to three pages when rendered, symptom-indexed, with a five-column triage table that pairs every symptom with a likely cause, a first action, a second action, and a named escalation.
- The seven-section template is header, observability pointers, symptom-indexed triage table, known failure modes (long-form), mitigation ladder (retry / degrade / disable / fail-open-or-closed), escalation ladder (specialist / platform-ops partner / sponsor), post-incident loop.
- The specialist OWNS the workflow-scope runbook; the platform-ops partner OWNS the platform-scope runbook the workflow sits on top of. The boundary is the workflow entry and the workflow exit; the specialist cites the platform runbook by link, not by inlining its content.
- The runbook lives in operator surfaces — alert payloads, pinned ops Slack messages, on-call tool service metadata, dashboard annotations — not in Confluence alone. The Confluence source is projected into the surfaces where incident responders actually are.
- Named anti-patterns: symptom-only without diagnosis, one-giant-page combining SOP and runbook, no named escalation owner, no observability pointers, drifted URLs, post-incident loop missing.
- Every incident produces an incident-log entry with a class (INC-PROVIDER, INC-AUTH, INC-REGRESSION, INC-UPSTREAM, INC-DOWNSTREAM, INC-SILENT-FAILURE, INC-COST, INC-EVAL, INC-OWNER-SOP-GAP), a mod-108 trace citation, and a feedback loop into the next revision of the SOP (chapter 02), runbook (this chapter), or playbook ([chapter 04](04-the-playbook-override-escalate-retire.md)).
- Incident counts by class aggregate upward into the quarterly review from [`../mod-111-roi-and-productivity-measurement`](../mod-111-roi-and-productivity-measurement/) alongside the ROI numbers and the adoption signals from [chapter 07](07-adoption-signal-capture-and-churn.md).
