# Lab 03 — Dry-walk the nine-item checklist against a toy candidate promotion

**Estimated effort:** 50 minutes · **Output:** a nine-row checklist walk with pass / fail / block per item, a one-paragraph block-and-fix log per failed item, a short reflection on which cohort the blocks landed in and what that says about the candidate, a committed checkpoint in your desk repo

## Objective

Chapter 06 is uncompromising on the shape of the pre-promotion checklist — nine items in three cohorts, signed by the specialist in their own name, no partial walks, no normalised overrides, and the FAILURE of an item is the artefact the gate was designed to produce. The items cover **quality gates** (1 — goldset green on stage; 2 — guardrail layer unchanged or deliberately changed; 3 — cost estimate sanity-checked), **release-hygiene gates** (4 — rollback plan named; 5 — runbook updated; 6 — trigger config verified for prod; 7 — release note drafted), and **governance-defence gates** (8 — data-handling policy card unchanged or deliberately changed; 9 — non-human identity unchanged or deliberately changed).

This lab builds the walk reflex on a toy candidate promotion described entirely in prose. The fixture is engineered so at least three items will fail honestly against the chapter-06 language; the drill is to walk the nine items against the prose, mark each pass / fail / block with evidence cited from the fixture's own sentences, write a short block-and-fix paragraph per failure, and reflect on which cohort the blocks landed in and what that says about the candidate.

The lab is deliberately **not** a shipping walk against real artefacts. [Exercise 05](../exercises/exercise-05-pre-promotion-change-checklist-drill.md) walks the checklist end-to-end against a REAL candidate promotion, cites real artefacts (goldset run logs, `policy.yaml` files, cost tiles, Git SHAs, pager-rotation URLs), signs the release note in the specialist's own name, and executes (or pretend-executes) the promotion on a live platform. This lab is the 50-minute reading drill a specialist does BEFORE exercise 05 — practising the walk on a toy fixture where the stakes are zero so the chapter-06 language is under their hand when the stakes are real. The specialist who has dry-walked the checklist once against a prose fixture arrives at exercise 05 already fluent in what each item is actually asking for; the specialist who skips this lab discovers in exercise 05 that item 6 ("trigger config verified for prod") is NOT item 1 ("goldset green on stage") with different words, and spends the walk re-deriving the distinction instead of running it.

## Why dry-walk the checklist on a toy fixture

The pre-promotion checklist reads short and obvious when the specialist first meets it in chapter 06 — nine items, three cohorts, one signer. The trouble appears the first time it is actually walked against a real candidate: item 6 is suddenly ambiguous (is the prod cron expression the same as the stage one?), item 8 is suddenly load-bearing (did the retention window silently change when the trace store moved?), item 4 is suddenly pointed (is the rollback plan a tag identifier the on-call engineer can resolve at 03:00 without the specialist, or a vague "revert to the previous one"?). Chapter 06 has a name for the specialist who gets trapped on these questions mid-walk: the one who starts overriding items ("item 1 passed on dev last week; close enough"), and chapter 06 is explicit that normalised overrides are not a checklist calibration problem — they are a lifecycle-discipline collapse.

The dry walk on a toy fixture builds the item-by-item vocabulary before the stake is real. A specialist who has walked the nine items against a prose candidate once has already met every chapter-06 landmine on a surface where failing is free; by the time the real promotion arrives, the items read as sharp distinctions rather than blurry adjacents, and the failures that fire are honest failures the fix addresses rather than vocabulary confusions the override pretends to.

## Prerequisites

- Chapter 06 (specifically "The nine checklist items", "Who runs the checklist", "When the checklist fails", "The hotfix exception", and "Worked example — a filled-in checklist") read at least once.
- Chapter 03 (specifically "The release note — the stakeholder-readable artefact", for item 7) read at least once.
- Chapter 04 (specifically the trigger-pattern decision table, for item 6) read at least once.
- A desk repo you can commit to.
- A text editor you can open short files in.

No API keys, no cloud accounts, no code. This lab is markdown, a nine-row table, and a short reflection.

## The toy candidate promotion

Copy this verbatim into your working file. Do NOT look at the "what should fire" section at the bottom of the lab until you have walked the nine items and marked each pass / fail / block against the fixture's own language.

> **Candidate promotion: `hr-ticket-triage-workflow` v3.2.0 → prod**
>
> **Specialist drafting the checklist:** A. Specialist (you, for the lab).  
> **Reviewer (team lead):** T. Lead.
>
> **Summary of the candidate change.** `v3.2.0` adds a new output field `escalation_signal` (string, one of `urgent` / `standard` / `watch`) to the structured output so the HR triage team can filter by escalation severity on their Monday-morning board. The field is populated by a new node in the agent graph that calls the model a second time with a short rubric prompt; the second call is on a cheaper model tier (`haiku-4-5` vs the main triage call's `sonnet-4-6`). The output guardrail's schema validator has been updated to require `escalation_signal` as a non-null enum. No change to the input guardrail, the moderation layer, the data-handling policy card, or the non-human identity.
>
> **Observed state at walk time:**
>
> - The goldset harness from [`mod-108 ch 05`](../../mod-108-workflow-observability-and-evaluation) was run against `v3.2.0` on the **dev** environment four days ago and returned 46/48 deterministic cases passing (two regressed on inputs with ambiguous escalation-signal text; LLM-judge pass rate 91%, declared pass rate 92%). The specialist has not re-run the harness against stage; the dev run is the most recent available.
> - The chapter-02 input guardrail configuration file (`policy.yaml`) is byte-identical to the last-known-good `v3.1.4` version. The output schema validator inside the guardrail layer has been updated to require the new `escalation_signal` field.
> - The chapter-04 cost-per-run tile shows the stage-run cost at `v3.2.0` averaging `$0.042/run` on the two test invocations the specialist fired this morning; the prior production average on `v3.1.4` was `$0.019/run` (a `2.2×` jump). The budget envelope the stakeholder signed off at workflow intake was `$0.025/run` with a declared `+30%` tolerance band.
> - The last-known-good tag on the workflow is `v3.1.4` (Git SHA `b9a3f1e`, deployed 2026-10-29). The rollback plan the specialist has drafted reads: "revert to the previous version if needed". The decider is "the team".
> - The workflow runbook (`runbooks/hr-ticket-triage.md`) was last reviewed on 2026-09-03, by a specialist who has since moved teams. The runbook's Common failure modes table does not reference the new `escalation_signal` field; the Credentials subsection correctly points to `workflows/hr-ticket-triage/svc-hr-triage-bot` in the vault with a `30-day` rotation cadence; the Kill switch subsection is a numbered three-step sequence that still works on the current platform UI (confirmed by the specialist in a two-minute walk on dev earlier this morning).
> - The prod environment's trigger is a `cron` expression `*/15 * * * *` — same as it has been since `v2.0.0`. The stage trigger is paused per the team's stage-cost-management convention. The specialist has not opened the prod environment console since Friday afternoon.
> - The specialist has drafted a release note that reads: `"v3.2.0 — Bumped the model routing to use Haiku on the second-pass escalation classifier; refactored the agent graph to add the escalation_signal node; updated the schema validator. Minor fixes. — A. Specialist, 2026-11-14"`.
> - The data-handling policy card (`policy-card-v2.1`, signed 2026-08-11 by the HR data owner, security partner, and legal partner) is byte-identical to the last signed version. The retention window on the trace store is unchanged at 30 days; the residency pin is unchanged at `eu-central-1`; the do-not-log flag on `candidate_text` is unchanged (true); the DLP coverage is unchanged (`platform_native` — Microsoft Purview).
> - The non-human identity `svc-hr-triage-bot` is the same service principal, running on the same vault-backed client secret, with the same scope list (`Mail.Send`, `User.Read.All`, `Sites.Selected` on two named HR SharePoint sites). The secret was rotated 42 days ago; the next scheduled rotation is in 48 days under the `30-day` tier the policy card pins for this workflow's data classification.

## Steps

### 1. Pick a working directory and open the checklist template

Copy the template below. Do NOT fill in any item yet — read the fixture twice, then walk the nine items in one sitting in the order chapter 06 names (quality cohort → release-hygiene cohort → governance cohort) with no re-ordering for convenience.

```bash
mkdir -p ~/labs/mod-110/lab-03
cd ~/labs/mod-110/lab-03

cat > checklist-walk.md <<'EOF'
# Lab 03 — nine-item checklist walk on `hr-ticket-triage-workflow` v3.2.0

Specialist: A. Specialist (lab)      Date: <today>      Reviewer: T. Lead

| # | Item | Pass / fail / block | Evidence (quote the fixture sentence) |
|---|---|---|---|
| 1 | Goldset green on stage | <PASS / FAIL / BLOCK> | <sentence quoted from fixture> |
| 2 | Guardrail layer unchanged or deliberately changed | <PASS / FAIL / BLOCK> | <sentence> |
| 3 | Cost estimate sanity-checked | <PASS / FAIL / BLOCK> | <sentence> |
| 4 | Rollback plan named | <PASS / FAIL / BLOCK> | <sentence> |
| 5 | Runbook updated | <PASS / FAIL / BLOCK> | <sentence> |
| 6 | Trigger config verified for prod | <PASS / FAIL / BLOCK> | <sentence> |
| 7 | Release note drafted | <PASS / FAIL / BLOCK> | <sentence> |
| 8 | Data-handling policy card unchanged or deliberately changed | <PASS / FAIL / BLOCK> | <sentence> |
| 9 | Non-human identity unchanged or deliberately changed | <PASS / FAIL / BLOCK> | <sentence> |
EOF
```

**Expected output.** `checklist-walk.md` exists and contains the template placeholders — no content yet.

### 2. Read the fixture twice

Open the fixture in a second window. Read it once end-to-end to get the shape of the candidate, then re-read it slowly a second time, this time with chapter 06's "The nine checklist items" section open alongside. For each sentence in the fixture, note (in your head or on paper) which checklist item it provides evidence for. Some sentences provide evidence for multiple items; that is fine — chapter 06 is explicit that items are cheap to re-walk and sentences can carry across.

### 3. Walk the nine items in order and mark each pass / fail / block

Chapter 06's "The nine checklist items" section pins each item to a specific question. Walk them in order and mark each cell with `PASS`, `FAIL`, or `BLOCK`:

- `PASS` — the fixture's language satisfies the item's chapter-06 shape without reservation.
- `FAIL` — the fixture's language either does not satisfy the item (missing artefact, stale artefact, wrong environment) or explicitly contradicts the item's chapter-06 shape.
- `BLOCK` — the item fails AND the failure is load-bearing enough that the chapter-06 discipline requires blocking the promotion until the cause is addressed. Every `BLOCK` is also a `FAIL`, but not every `FAIL` is a `BLOCK`; chapter 06's "When the checklist fails" section is explicit that a failed item is not a tally against the specialist but the artefact the gate was designed to produce.

In the "Evidence" column, quote the specific sentence from the fixture that pins the verdict. "Done" without a citation is not acceptable per chapter 06 — the whole point of the checklist is that a reviewer can resolve the verdict without asking the specialist.

> **What to check as you walk.** Chapter 06's per-item sections name the specific anti-patterns each item exists to catch. Item 1's "the goldset that passed on dev last week does NOT satisfy this item — the harness runs on stage against the candidate, now". Item 3's "a `2-5×` cost spike blocks the promotion until the cause is named — a model change, a context-window change, a retry-loop regression, a tool-call multiplication — and either reversed, capped, or re-approved by the budget owner". Item 4's "'the previous version' is not a resolvable reference at 03:00, whereas `v2.4.0 (sha a71f09c)` is" and "a rollback plan that cannot be executed inside fifteen minutes by someone who is not the specialist is not a rollback plan; it is a wish". Item 5's "a runbook that was last reviewed six promotions ago is, operationally, not a runbook at all" — and chapter 06's named bar is that "the checklist item fails if the runbook is stale by more than one promotion". Item 6's "the stage trigger configuration promoted to prod unchanged is a classic incident" and "the verification is live — not 'did I set it up correctly weeks ago'". Item 7's "'prompt improvements' has not been written; a release note that reads as the changelog is a release note the stakeholder does not read".

### 4. Write a one-paragraph block-and-fix log per failed item

For every item you marked `FAIL` or `BLOCK` in step 3, write one short paragraph in `block-and-fix.md` with four sentences: **(a)** which item fired and against which fixture sentence, **(b)** which chapter-06 anti-pattern the fixture's language matches, **(c)** what the operational fix is (not aspirational — "regenerate the stage version", not "work on being better next time"), **(d)** what the re-walk looks like after the fix (which item re-runs green, and whether any adjacent items need re-walking because the fix touched them). Chapter 06's "When the checklist fails" section is explicit that partial re-walks invite the mistake the checklist was written against — items are cheap to re-walk and expensive to skip.

```bash
cat > block-and-fix.md <<'EOF'
# Lab 03 — block-and-fix log on `hr-ticket-triage-workflow` v3.2.0

## Item <N>: <name>

- **What fired:** <which sentence of the fixture, verbatim, caused the fail>.
- **Chapter-06 anti-pattern matched:** <one sentence quoting the chapter-06 language>.
- **Operational fix:** <what the specialist does, concretely, to clear the block>.
- **Re-walk:** <what re-runs after the fix; whether adjacent items need re-walking>.

## Item <M>: <name>

(repeat shape)

## Item <N>: <name>

(repeat shape)
EOF
```

**Expected output.** A one-paragraph block-and-fix log per failed item. If the shape ends up as three paragraphs, the fixture was walked honestly; four or more paragraphs is also plausible depending on how strictly you read item 2. One or zero paragraphs almost certainly means the walk was not strict enough — re-read the chapter-06 sections you are shortest on and re-walk the affected items.

### 5. Reflect on which cohort the blocks landed in

Chapter 06's "The nine checklist items" section names the three cohorts explicitly: items 1–3 are **quality gates**, items 4–7 are **release-hygiene gates**, items 8–9 are **governance-defence gates**. The chapter is explicit that "a failure in items 1-3 is usually a defect the specialist can fix in hours; a failure in items 4-7 is usually a documentation or configuration gap the specialist can close in minutes; a failure in items 8-9 is usually a routing problem that pulls in a data owner or `ai-infra-security` and can take days to clear". Reflect on which cohort(s) the failures on this candidate landed in and what that says about the candidate's readiness.

```bash
cat >> block-and-fix.md <<'EOF'

---

## Reflection — which cohort the blocks landed in

<One short paragraph. Which of the three cohorts (quality / release-hygiene / governance-defence) did the blocks concentrate in? What does that say about the candidate? Chapter 06's "The nine checklist items" section names the typical fix-time for each cohort — quality blocks in hours, hygiene blocks in minutes, governance blocks in days. Which SHAPE does the candidate's readiness profile match?>

## Reflection — would the checklist have passed if walked dishonestly?

<One short paragraph. If a specialist had walked this checklist in "nod and move on" mode — treating item 1's dev run as "close enough", item 3's `2.2×` spike as "we'll watch it in prod", item 4's "revert to the previous version" as resolvable, item 5's six-promotion-stale runbook as "the last review was recent enough", item 6's unchanged prod cron as "we can assume it is right", item 7's release note as "signed, good enough" — would the checklist have gone green nine-of-nine? What does the answer tell you about the checklist's calibration against this candidate?>
EOF
```

**Expected output.** Two short reflection paragraphs — the first naming the cohort distribution and what it implies about the candidate, the second naming what the dishonest walk would have missed. Both are short; chapter 06 is explicit that a checklist run is not a design document.

### 6. Commit the captured artefacts

```bash
cd ~/desk/workflow-specialist-desk   # or wherever your desk repo lives
mkdir -p mod-110/06-checklist/lab-03
cp ~/labs/mod-110/lab-03/checklist-walk.md \
   ~/labs/mod-110/lab-03/block-and-fix.md \
   mod-110/06-checklist/lab-03/

git add mod-110/06-checklist/lab-03/
git commit -m "Capture mod-110 lab 03 nine-item checklist dry-walk"
```

**Expected output.** `git log -1 --stat` shows two committed files.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] The nine-row checklist table has every cell populated — verdict (`PASS` / `FAIL` / `BLOCK`) AND a quoted evidence sentence from the fixture — with no `<placeholder>` strings remaining.
- [ ] At least THREE items are marked `FAIL` or `BLOCK` on an honest walk. (If you ended up with fewer than three fails, re-read chapter 06's per-item sections and re-walk — the fixture is engineered to fail at least items 1, 3, 4, 5, 6, and 7 against a strict chapter-06 reading.)
- [ ] Every `FAIL` and `BLOCK` has a one-paragraph block-and-fix log entry naming which fixture sentence fired, which chapter-06 anti-pattern matched, the operational fix, and the re-walk.
- [ ] The reflection names the cohort(s) the failures concentrated in and what that says about the candidate's readiness profile per chapter 06's three-cohort framing.
- [ ] The second reflection names at least three items that would have gone silently green on a dishonest walk and what that implies for the checklist's calibration on this candidate.
- [ ] You can state, in one sentence per failed item, exactly which chapter-06 anti-pattern the fixture's language matches, without opening chapter 06 again.

## The "what should fire" key — do not read until you have completed steps 2–5

<details>
<summary>Click to reveal</summary>

A strict chapter-06 walk against the fixture produces **six** honest failures — four `BLOCK`-shaped and two `FAIL`-shaped — plus three `PASS` items. The specific findings:

- **Item 1 — Goldset green on stage. BLOCK.** The fixture says the goldset was run against **dev**, four days ago, not against stage. Chapter 06's item-1 section is explicit: "the goldset run that 'passed on dev last week' does NOT satisfy this item — the harness runs on stage against the candidate, now, because dev is where the specialist was authoring and stage is the environment whose configuration most closely mirrors prod". The two regressed deterministic cases on ambiguous escalation-signal text are also not "tolerated for this promotion" per chapter 06 — the regression is either a true defect that must be fixed before promotion, or a goldset case that is itself wrong and gets retired in a separate change with its own release note. Operational fix: re-run the goldset against the stage environment at `v3.2.0`, triage the two regressed cases as defect or goldset error, address either way.
- **Item 2 — Guardrail layer unchanged or deliberately changed. FAIL (not BLOCK).** The input guardrail's `policy.yaml` is byte-identical — that half passes — but the output schema validator has been updated to require the new `escalation_signal` field. Chapter 06's item-2 section is explicit that a deliberate change is fine but must ride a mini guardrail-impact note on the release note: "which layer changed, from what posture to what posture, which categories gained or lost coverage, whether the compliance partner was looped". The release note in the fixture does not mention the schema-validator delta at all, so the delta is silent rather than documented. Operational fix: add the guardrail-impact note to the release note; no deeper fix required because the schema change is intrinsic to the new output field and is already deliberate.
- **Item 3 — Cost estimate sanity-checked. BLOCK.** The fixture gives `$0.042/run` on `v3.2.0` against a prior `$0.019/run` on `v3.1.4` — a `2.2×` jump — against a signed envelope of `$0.025/run` with a `+30%` band (i.e., up to `$0.0325/run`). The `v3.2.0` run is both above the envelope's absolute ceiling AND inside chapter 06's explicit `2-5×` block zone: "a 2-5x cost spike blocks the promotion until the cause is named — a model change, a context-window change, a retry-loop regression, a tool-call multiplication — and either reversed, capped, or re-approved by the budget owner". The named cause is plausibly the second model call added by the new `escalation_signal` node, but the fixture's claim that the second call runs on the cheaper tier suggests the total is still higher than expected — which deserves investigation, not a "we'll watch it in prod" pass. Operational fix: investigate the cost delta (second-call volume, token count, retry-loop behaviour), either reverse / cap or re-approve with the budget owner, and re-run the cost projection.
- **Item 4 — Rollback plan named. BLOCK.** The fixture's rollback plan reads "revert to the previous version if needed", with decider "the team". Chapter 06's item-4 section is uncompromising: "the last-known-good version tag is cited by its identifier — the semantic version, the Git SHA, the platform version number — in the body of the checklist, not implied from 'the previous one'", and "a rollback plan that cannot be executed inside fifteen minutes by someone who is not the specialist is not a rollback plan; it is a wish". The decider is also named only as "the team", where chapter 06 names "the decider is named on the checklist by role AND by human name". The last-known-good tag IS resolvable from the fixture's observed state (`v3.1.4`, SHA `b9a3f1e`, deployed 2026-10-29) — the fix is to write it down, name the decider by role AND by human, and confirm the pager path to reach that decider is live. Operational fix: rewrite the rollback plan with the specific tag, the Git SHA, the named decider role + human, and a pager-rotation link.
- **Item 5 — Runbook updated. BLOCK.** The runbook was last reviewed on 2026-09-03 by a specialist who has since moved teams; the walk time is 2026-11-14 (ten weeks later). Chapter 06's item-5 section pins the bar: "the runbook's last-reviewed date is bumped to today, by the specialist's own name, not inherited from the previous promotion" and "the checklist item fails if the runbook is stale by more than one promotion". The runbook also does not reference the new `escalation_signal` field in the Common failure modes table, which is a direct miss on chapter-05 shape. The Credentials subsection and Kill switch subsection are both current — those parts pass — but the staleness and the missing `escalation_signal` entry are enough to block. Operational fix: update the runbook with the `escalation_signal` entry in Common failure modes, bump the last-reviewed date to today, re-sign under the current specialist's name, and re-run the item.
- **Item 6 — Trigger config verified for prod. FAIL (not BLOCK).** The fixture says the prod cron is `*/15 * * * *` — same as it has been since `v2.0.0` — and the stage trigger is paused. Chapter 06's item-6 section is explicit that the verification is LIVE: "have you looked at the prod trigger, with your own eyes, in the prod environment, after the promotion, and confirmed it matches what the prod environment needs? Not 'did it work in stage'. And not 'did I set it up correctly weeks ago'". The specialist has not opened the prod environment console since Friday — the live check is missing. The prod cron may well be correct (the trigger has not changed), but the verification step is mechanical, not evidential: the specialist opens the prod console, looks at the trigger, and confirms it. Until they do, the item is `FAIL` (not `BLOCK` — the probable outcome is pass-after-check, so the fix is one minute of console-opening, not a design problem). Operational fix: open the prod environment console, confirm the cron expression matches, and mark `PASS`.
- **Item 7 — Release note drafted. BLOCK.** The release note in the fixture reads "Bumped the model routing to use Haiku on the second-pass escalation classifier; refactored the agent graph to add the escalation_signal node; updated the schema validator. Minor fixes." Chapter 06's item-7 section is explicit: "a release note that says 'prompt improvements' has not been written; a release note that says 'the summary now includes the acquisition date because legal asked, and declines to summarise documents marked internal-privileged because the policy card changed' is the artefact the checklist item is asking for". The fixture's release note fails the chapter-03 language test wholesale — "the model routing", "the agent graph", "the schema validator" are implementation vocabulary that the HR triage stakeholder would not use unprompted. The release note also fails to name the user-visible change (the new `escalation_signal` field in the output and how the ops team filters on it on the Monday-morning board) and does not carry the guardrail-impact note from item 2 or the audience / effective-date / symptom-to-owner path chapter 03 names. Operational fix: rewrite the release note in the stakeholder-readable one-paragraph shape, naming the `escalation_signal` field in the ops team's vocabulary, the effective date, the symptom-to-owner path, and a one-sentence guardrail-impact note; sign.
- **Item 8 — Data-handling policy card unchanged or deliberately changed. PASS.** The fixture explicitly says the policy card is byte-identical, residency pin unchanged, retention window unchanged, do-not-log flag unchanged, DLP coverage unchanged. No delta, no data-owner re-loop required. PASS.
- **Item 9 — Non-human identity unchanged or deliberately changed. PASS.** The fixture says the service principal, client secret, scope list, and rotation cadence are all unchanged. Secret was rotated 42 days ago under a 30-day-tier-adjacent cadence, which is slightly past the tier's own window BUT the next rotation is scheduled for 48 days away (within the tier when counting cycle-to-cycle). The item asks about "scope list identical to the last-known-good promotion" and "new scope reviewed by ai-infra-security if any was added" — both pass against the fixture. If the specialist wants to be thorough, they also confirm the rotation-cycle math and flag any drift to the security partner in a separate ticket; that is a hygiene note, not a `v3.2.0` block.

**Cohort distribution:** blocks concentrate heavily in items 1–7 (quality cohort × 2, release-hygiene cohort × 4) with zero blocks in the governance cohort (items 8–9). Per chapter 06's cohort framing this says the candidate is NOT ready — the quality cohort blocks on the stale goldset-on-dev and the uninvestigated cost spike mean the fundamental "does this still work at a cost the stakeholder signed off on?" question has not been answered, and the hygiene cohort blocks on an un-rooted rollback plan, a stale runbook, an unchecked prod trigger, and an unreadable release note mean the "if it goes sideways in prod can the next on-call engineer understand and recover?" question has not been answered either. Fixing all seven items would probably take an afternoon of focused work rather than days — which is consistent with chapter 06's "a failure in items 1-3 is usually a defect the specialist can fix in hours; a failure in items 4-7 is usually a documentation or configuration gap the specialist can close in minutes" framing. The zero blocks in the governance cohort is also informative: the specialist did the governance homework at `v2.1` card sign-off and the current change does not touch the data-handling posture, so the expensive-to-fix cohort is clean. The candidate is a classic "needs an afternoon of hygiene before it ships, not a week of governance re-routing" — which is exactly the shape chapter 06's checklist is designed to catch BEFORE the stakeholder has to.

**Dishonest-walk count:** on a "nod and move on" walk, items 1, 3, 4, 5, 6, and 7 would ALL have gone silently green — the dev goldset as "close enough", the `2.2×` cost spike as "the new model tier is still cheap enough", the "revert to the previous version" as "we know how to roll back", the ten-week-stale runbook as "the Kill switch section still works", the unchecked prod cron as "nothing changed on the trigger", the implementation-vocabulary release note as "the stakeholder can ask for clarification if confused". Six-of-nine would have shipped silently with a nine-of-nine signature attached, and the first regression in prod would have hit a stakeholder with no release note to anchor on, an on-call engineer with a stale runbook, and a rollback plan written as prose. The checklist's calibration against this candidate is correct; the lifecycle discipline the checklist exists to enforce is the thing a dishonest walk undoes.

</details>

## Where this lab fits

- **Feeds** chapter 06's "The nine checklist items", "Who runs the checklist", "When the checklist fails", and "Worked example — a filled-in checklist" sections — the fixture is the shape of a candidate promotion a new specialist meets in the first quarter of operating workflows on a cadence.
- **Does not duplicate** [exercise 05](../exercises/exercise-05-pre-promotion-change-checklist-drill.md), which walks the checklist end-to-end against a REAL candidate promotion, cites real artefacts (goldset run logs, `policy.yaml` files, cost tiles, Git SHAs, pager-rotation URLs), produces a signed release note, and executes the promotion on a live platform with a block-and-fix log against real regressions. This lab is the 50-minute dry run on a prose fixture a specialist does BEFORE exercise 05 lands — practising the chapter-06 language and the item-by-item vocabulary before the stake is real.
- **Links back to** [lab 01](lab-01-classify-four-lifecycle-asks-across-the-four-surfaces.md) — lab 01's fixture A (the stakeholder release-note escalation) is the deployment surface chapter 06's item 7 (release note drafted) exists to defend; this lab practises walking the item against a candidate where the release note is wrong.
- **Links back to** [lab 02](lab-02-rewrite-three-developer-release-notes-into-stakeholder-release-notes.md) — item 7 ("release note drafted") in this walk fires on exactly the vocabulary problem lab 02 was designed to practise rewriting. The specialist who has done lab 02 arrives at this walk already fluent in why `"Bumped the model routing to use Haiku"` fails the chapter-03 language test.

## Stretch (optional)

- **Author the abbreviated hotfix checklist against the same fixture.** Chapter 06's "The hotfix exception" section names the four retained items (1 — goldset, 4 — rollback, 5 — runbook, 7 — release note) that run under duress, with the full nine walked retroactively within 48 hours. Pretend the `escalation_signal` field was being added not as a planned release but as a hotfix because the HR team reported a live incident where urgency was being mis-classified in production. Walk the four items against the fixture, mark pass / fail / block, write a short note on which of the five SKIPPED items you would nonetheless want to confirm the moment the fire is out, and name the 48-hour retroactive-walk schedule. Compare the four-item hotfix walk against the nine-item full walk and note which items' failures become invisible under the hotfix exception (they do not disappear; they just defer).
- **Rewrite the candidate's release note inline and re-walk item 7.** Use lab 02's chapter-03 shape to rewrite the release note in the stakeholder's vocabulary — naming the `escalation_signal` field, the ops team's Monday-morning board, the effective date, the symptom-to-owner path, and a one-sentence guardrail-impact note — and then re-walk item 7 against the rewrite. Confirm the item goes from `BLOCK` to `PASS`. This is the smallest end-to-end loop that practises the full "the item fired → fix it operationally → re-walk" discipline chapter 06 names, on the most writing-heavy of the nine items.
- **Add a tenth item that fires on this candidate but does not exist in the chapter-06 nine.** Chapter 06 is explicit that the checklist is not sacred — a failed item that keeps firing without being catchable by the current nine is a signal the checklist is MISCALIBRATED against this workflow or this team, and the response is to REWRITE the checklist, not to override. For the `hr-ticket-triage-workflow`, propose ONE additional checklist item (for example: "protected-class signal distribution unchanged in the stage goldset", given the workflow processes HR tickets and potentially crosses the protected-class trigger from [`mod-109 ch 05`](../../mod-109-workflow-guardrails-and-data-governance)), defend it against the chapter-09 "rewrite, do not override" discipline, and note which of the chapter-07 lane boundaries the new item sits closest to (`ai-risk-engineer` on the harm-model side, `ai-eval-engineer` on the measurement side).
- **Walk the checklist against the fixture on a SECOND pass as the reviewer, not the specialist.** Chapter 06's "Who runs the checklist" section names the countersign shape — the reviewer confirms the items were walked, not that the reviewer walked them. Re-do the walk assuming you are T. Lead (the reviewer in the fixture) rather than A. Specialist (the author). Which of your original fail verdicts do you ratify as the reviewer? Which do you push back on (either because you disagree with the fail, or because you disagree with the fix)? What does the countersign conversation look like on the four `BLOCK` items? This is the honest shape of the pre-promotion countersign the specialist's first-ever workflow goes through; running it here on a toy fixture builds the vocabulary before the real workflow forces it.
