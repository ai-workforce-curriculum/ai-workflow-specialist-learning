# Lab 01 — Classify four "deployment" asks across the four lifecycle surfaces

**Estimated effort:** 45 minutes · **Output:** a four-row surface classification table, a one-paragraph defence per fixture, a reflection naming which chapter-01 failure mode a mis-routing would trigger, a committed checkpoint in your desk repo

## Objective

Chapter 01 names four distinct jobs the word "deployment" covers on a workflow and is explicit that each surface has a different artefact and a different owner — **promotion** across dev / stage / prod (chapter 02), **versioning with rollback and release notes** (chapter 03), **triggering** with cron / webhook / event / conversational (chapter 04), and **operation** on the runbook plus pre-promotion checklist (chapters 05–06). Chapter 07 names the one lane boundary this module terminates at — `ai-eval-engineer` (peer, level 30, AI Engineering family) on platform-scope eval-gated CI/CD, statistical-confidence eval, canary stopping rules, model-drift detection, shared-framework adoption, and cross-workflow eval-harness design.

Both chapters assume you can read a stakeholder's "we need to deploy this properly" ask and route it crisply on the day it lands — to the right surface, the right artefact, and the right owner. This lab builds that reflex on four deliberately-ambiguous fixtures. Each fixture is written to feel plausible as any of the four surfaces on a first read, with one fixture engineered to cross the chapter-07 lane boundary. The drill is to pick the surface, defend it in a paragraph, and name the handoff (or confirm the work stays in the specialist's lane).

The lab is deliberately **not** a shipping build. [Exercise 01](../exercises/exercise-01-dev-stage-prod-promotion-on-one-platform.md) walks a real workflow dev → stage → prod on one platform; [exercise 02](../exercises/exercise-02-workflow-and-prompt-versioning-together.md) co-versions a workflow with its prompts and drills a rollback; [exercise 03](../exercises/exercise-03-scheduling-and-trigger-pattern-selection.md) builds a trigger decision table with one worked implementation; [exercise 04](../exercises/exercise-04-workflow-runbook-authoring-drill.md) authors a runbook end-to-end and drills it; [exercise 05](../exercises/exercise-05-pre-promotion-change-checklist-drill.md) runs the nine-item checklist against a candidate promotion with a block-and-fix log. This lab builds the reading reflex a specialist uses BEFORE any of those exercises lands — the ability to look at an incoming "deployment" ask and know whether to open chapter 02's promotion mechanic, chapter 03's co-tag plus release note, chapter 04's trigger-pattern decision, chapter 05–06's runbook-plus-checklist pair, or chapter 07's `ai-eval-engineer` handoff artefact pack.

## Why read the surface before touching a tool

When a stakeholder forwards "we need to deploy this" on a Tuesday afternoon, the pull is to reach for the nearest platform surface and start building. Chapter 01's "Motivation: failure modes this framing prevents" section names what that pull produces — a prompt tweak rolled forward with no artefact to roll back to, a scheduled workflow silently stopped firing three weeks ago, a prod incident with no runbook for the on-call engineer, a regression promotion with no rollback plan. Chapter 07's "Red flags — handoffs the specialist MUST route" section is sharper: a specialist who holds a cross-workflow eval-harness design ask or a statistical-confidence request inside their own lane IS the incident.

The surface reflex is the thing that routes each ask to the right artefact and the right owner on day one. Firing the reflex on four fixtures in forty-five minutes builds the vocabulary chapter 01's four-surface section and chapter 07's handoff-signal list both assume.

## Prerequisites

- Chapter 01 (specifically "The four lifecycle surfaces" and "Motivation: failure modes this framing prevents") read at least once.
- Chapter 07 (specifically "Signals that trigger the handoff" and "Red flags — handoffs the specialist MUST route") read at least once.
- A desk repo you can commit to. Any repo you own; the lab writes a handful of small files.
- A text editor you can open short files in.

No API keys, no cloud accounts, no code. This lab is markdown, a table, and a short reflection.

## The four fixtures

Copy these verbatim into your working file. Do NOT look at the surface key at the bottom of the lab until you have classified all four and written the defence paragraphs.

**Fixture A — the stakeholder release-note escalation.**

> "I pushed the Friday prompt update to prod on our weekly-digest workflow — same path as the last fifteen updates. The ops lead opened a ticket within the hour saying the summaries now miss the `requires_followup` field, which the triage board filters on. I went to roll back and the previous prompt version was overwritten in the platform's edit history — there is no tag, no commit, no release note anywhere. The stakeholder wants a defensible answer by end of day on what went live, when, and what we are restoring to. Can you look at this and tell me what we need to install so this never happens again?"

**Fixture B — the overnight-report ping.**

> "Our overnight ticket-volume summariser has not emailed the operations lead in four days. Nobody noticed at the Monday standup. When I dug in, the platform had suspended the workflow after a provider-quota error hit the declared retry ceiling on Wednesday night; no dashboard surfaced the missed invocation, no on-call page fired, and the runbook (such as it is) does not name 'if the schedule has been silent for 24 hours, check the platform execution log'. What is the shape of the discipline that would have caught this on day one rather than day four — the trigger choice, the heartbeat check, the dashboard tile, the runbook entry — and who owns each piece?"

**Fixture C — the 3am page.**

> "The invoice-triage workflow started throwing structured-output validation failures at 03:12 on Saturday. The on-call engineer who got paged has never worked on this workflow and the author is on holiday on a different continent. The on-call opened the generic platform alert and could not answer the first three questions any triage conversation starts with: what is this workflow for, who are its users, and how do I stop it without stopping every other workflow on the platform. They ended up messaging four people on the weekend rotation to get an answer. Can you own the artefact that keeps this from happening on the next page, and tell me what sections it has to carry at minimum for any production workflow we ship from here on out?"

**Fixture D — the compliance-partner statistical ask.**

> "Our clinical-adjacency triage workflow is coming up for an external regulatory review in Q1. The compliance partner has asked us to produce statistical-significance evidence of workflow quality at a 95% confidence level, measured against a production-representative sample of at least 400 cases, with inter-rater agreement (Cohen's kappa ≥ 0.8) between the LLM judge and at least two independent human annotators, and an eval-gated pipeline that blocks every merge on a regression-threshold decision rather than the manual pre-promotion checklist we currently run. They want the methodology document, the harness, and the pipeline all documented before the review. Can you own this?"

## Steps

### 1. Pick a working directory

```bash
mkdir -p ~/labs/mod-110/lab-01
cd ~/labs/mod-110/lab-01
```

**Expected output.** `pwd` prints the path. Nothing else happens; this is a reading lab.

### 2. Draft the classification table

Open a new file and author the table BEFORE writing any defence paragraphs. The table has four rows (one per fixture) and five columns: fixture letter, surface (1 / 2 / 3 / 4 / handoff-out), the chapter that owns the depth, the primary owner (specialist / `ai-eval-engineer` / `ai-infra-security` / `agent-platform-engineer`), and the one-sentence routing.

```bash
cat > classification.md <<'EOF'
# Lifecycle-surface classification — four deployment fixtures

| Fixture | Surface | Chapter (depth) | Primary owner | One-sentence routing |
|---|---|---|---|---|
| A | <1 / 2 / 3 / 4 / handoff-out> | <02 / 03 / 04 / 05 / 06 / 07> | <specialist / ai-eval-engineer / ai-infra-security / agent-platform-engineer> | <one sentence> |
| B | <1 / 2 / 3 / 4 / handoff-out> | <02 / 03 / 04 / 05 / 06 / 07> | <specialist / ai-eval-engineer / ai-infra-security / agent-platform-engineer> | <one sentence> |
| C | <1 / 2 / 3 / 4 / handoff-out> | <02 / 03 / 04 / 05 / 06 / 07> | <specialist / ai-eval-engineer / ai-infra-security / agent-platform-engineer> | <one sentence> |
| D | <1 / 2 / 3 / 4 / handoff-out> | <02 / 03 / 04 / 05 / 06 / 07> | <specialist / ai-eval-engineer / ai-infra-security / agent-platform-engineer> | <one sentence> |
EOF
```

**Expected output.** The file exists with the four placeholder rows. Do NOT fill in the surfaces until you have read each fixture and defended the routing in your head.

> **What to check.** Chapter 01's "The four lifecycle surfaces" section pins each surface to the chapters that own the depth: surface 1 is chapter 02 (promotion across dev / stage / prod), surface 2 is chapter 03 (versioning with rollback and release notes), surface 3 is chapter 04 (triggering), surface 4 is chapters 05–06 (runbook plus pre-promotion checklist), with chapter 07's `ai-eval-engineer` handoff as the terminal owner when the ask is above the specialist's altitude. Every fixture's routing should name the surface, the chapter, and the primary owner.

### 3. Write a one-paragraph defence per fixture

For each fixture, write one paragraph (three to five sentences) defending the routing. The paragraph must cite at least one concrete signal from the fixture's text and at least one named chapter section.

```bash
cat > defences.md <<'EOF'
# Routing defences

## Fixture A — one paragraph

<Paragraph. Which surface. Which chapter. Which signal in the fixture text pins the routing. Which chapter-01 failure mode would a mis-routing trigger.>

## Fixture B — one paragraph

<Paragraph.>

## Fixture C — one paragraph

<Paragraph.>

## Fixture D — one paragraph

<Paragraph.>
EOF
```

**Expected output.** Four paragraphs, each citing a concrete phrase from the fixture ("previous prompt version was overwritten", "scheduled workflow stopped firing", "could not answer the first three questions any triage conversation starts with", "statistical-significance evidence at 95% confidence") and a named chapter section.

> **Checkpoint — the lane-boundary paragraph.** On fixture D, the paragraph must explicitly name `ai-eval-engineer` as the handoff destination AND cite at least two of the seven triggers chapter 07 names (statistical-confidence request, inter-rater agreement at scale, eval-gated CI/CD pipeline being stood up, regulator or auditor ask for statistical quality evidence). Chapter 07's "Red flags — handoffs the specialist MUST route" section is explicit that improvising a confidence interval on a twenty-to-fifty-case goldset is the kind of specialist mis-shipment that produces "numbers that look like evidence and are not". If your paragraph proposes scaling the existing goldset from thirty cases to three hundred cases and running a p-value in-lane, re-read chapter 07 — the ask is above the specialist's altitude and the response is the handoff artefact pack (workflow identity card, goldset with honest misses, judge rubric and calibration record, current pre-promotion checklist, promotion cadence, specific triggering signal with evidence, business-impact envelope), not more goldset layering.

### 4. Write the reflection on which chapter-01 failure mode each mis-routing would trigger

Chapter 01's "Motivation: failure modes this framing prevents" section names four concrete failure modes — "we promoted the prod prompt change at 5pm and could not point to what rolled forward", "the scheduled workflow stopped firing three weeks ago and nobody noticed", "prod broke, the author is on holiday, and the on-call engineer cannot tell what the workflow does or how to disable it", and "the promotion went through, the goldset was already red, the rollback plan did not exist". For each fixture, write one sentence naming which chapter-01 failure mode a MIS-routing would land the organisation in.

```bash
cat >> defences.md <<'EOF'

## Reflection — which failure mode a mis-routing lands in

- **Fixture A** — the chapter-01 failure mode a mis-routing lands in: <one sentence quoting the failure mode's own phrasing>.
- **Fixture B** — the chapter-01 failure mode a mis-routing lands in: <one sentence>.
- **Fixture C** — the chapter-01 failure mode a mis-routing lands in: <one sentence>.
- **Fixture D** — the chapter-01 failure mode a mis-routing lands in: <one sentence — note that fixture D's mis-routing lands in the specialist-takes-on-eval-engineer-work pattern chapter 07 names as the handoff-must-route failure, not one of the four opening failure modes>.
EOF
```

**Expected output.** Four populated bullets, each pairing a fixture to one of the chapter-01 failure modes or (on fixture D) to the chapter-07 "red flag" category. State the mapping in the fixture's own terms, not a generic "operational risk".

### 5. Commit the captured artefacts

```bash
cd ~/desk/workflow-specialist-desk   # or wherever your desk repo lives
mkdir -p mod-110/01-lifecycle/lab-01
cp ~/labs/mod-110/lab-01/classification.md \
   ~/labs/mod-110/lab-01/defences.md \
   mod-110/01-lifecycle/lab-01/

git add mod-110/01-lifecycle/lab-01/
git commit -m "Capture mod-110 lab 01 lifecycle-surface classification"
```

**Expected output.** `git log -1 --stat` shows two committed files.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] The classification table has four populated rows. No `<placeholder>` strings remain.
- [ ] Each row names the surface (1 / 2 / 3 / 4 / handoff-out), the chapter that owns the depth (02 / 03 / 04 / 05 / 06 / 07), and the primary owner (specialist / `ai-eval-engineer` / `ai-infra-security` / `agent-platform-engineer`).
- [ ] Each fixture has a one-paragraph defence citing a concrete phrase from the fixture text and a named chapter section.
- [ ] Fixture D's defence names `ai-eval-engineer` as the handoff destination and cites at least two of the seven triggers chapter 07 names.
- [ ] The reflection names, for each fixture, which chapter-01 failure mode (or chapter-07 red flag on D) a mis-routing would land in.
- [ ] You can state, in one sentence per fixture, why the routing is correct without opening the chapters again.

## The surface key — do not read until you have completed steps 2–4

<details>
<summary>Click to reveal</summary>

- **Fixture A → Surface 2 (versioning with rollback and release notes, chapter 03).** The ask names chapter 01's first opening failure mode almost verbatim — "the previous prompt version was overwritten in the platform's edit history", "no tag, no commit, no release note anywhere", and a stakeholder demanding "a defensible answer on what went live, when, and what we are restoring to". Chapter 03's "Two things to version, co-tagged" installs the co-tag discipline (the workflow JSON AND the prompts under one version tag) that would have made the change legible; the "Where to store the version" section pins the one-canonical-location rule that would have survived the platform's own edit-history overwrite; the release-note subsection installs the stakeholder-readable artefact the ops lead was looking for. The owner is the specialist. A mis-routing to surface 1 (promotion mechanics) misses the point — the promotion path is fine; what is missing is the versioning discipline on top of it.
- **Fixture B → Surface 3 (triggering, chapter 04).** The ask names chapter 01's second opening failure mode almost verbatim — "the scheduled workflow stopped firing" (four days in the fixture; three weeks in the chapter), "nobody noticed" at the Monday standup, "no dashboard surfaced the missed invocation", "no on-call page fired". Chapter 04's cron section names cron drift and missed executions during platform outages as the first two failure modes on cron triggers; the "Observability — the trigger needs to be visible" section pins the runs-per-day tile against the expected cadence with a missing-run alert firing when today's run count is zero and the expected cadence is at least once per day — the discipline that would have caught the silence on day one rather than day four. Chapter 05's runbook names the "if the schedule has been silent for X hours" entry in the Common failure modes table. The owner is the specialist across all three attack points; routing the inbound-webhook infrastructure or the shared-event-bus fan-out would be the `ai-infra-security` / `agent-platform-engineer` handoff on different fixtures, but this fixture is purely about the trigger pattern and the heartbeat check and belongs inside the specialist's lane.
- **Fixture C → Surface 4 (operation, chapter 05).** The ask names chapter 01's third opening failure mode almost verbatim — "prod broke, the author is on holiday, and the on-call engineer cannot tell what the workflow does or how to disable it". The specific signal is that the on-call engineer "could not answer the first three questions any triage conversation starts with" — chapter 05's "Three target audiences" section pins the on-call engineer's three questions ("what the workflow is FOR, who the users are, how to stop it") to the runbook's Purpose, Ownership, and Kill switch subsections. The fixture is the runbook's missing-at-authoring-time failure mode; chapter 05's required-subsections list (Purpose, Ownership, SLA, Trigger, Inputs, Outputs, Dependencies, Dashboards, Common failure modes, Kill switch, Rollback procedure, Credentials, Change-log pointer, Last reviewed date, Last drilled date) is the artefact the specialist installs on every production workflow going forward. The owner is the specialist; platform-scope incident-response playbook authoring (paging rota design, war-room protocol, post-mortem template) routes to `ai-infra-security` or the central incident-response team and the workflow runbook feeds that playbook as a leaf node.
- **Fixture D → Handoff-out, chapter 07 to `ai-eval-engineer`.** The ask names three of the seven chapter-07 handoff triggers simultaneously: (1) statistical-significance confidence request on workflow quality at 95% with inter-rater agreement at Cohen's kappa ≥ 0.8 across two independent human annotators — which chapter 07 calls out as beyond the twenty-to-fifty-case goldset the specialist's harness was never sized to support; (2) an eval-gated CI/CD pipeline that blocks every merge on regression — which chapter 07 explicitly contrasts against the chapter-06 pre-promotion checklist as "a human discipline" versus "engineered infrastructure" that scales to many workflows and many authors; (3) a regulator-adjacent review with documented methodology and the auditor-facing artefact. Chapter 07's "Red flags — handoffs the specialist MUST route" section pins the "regulator or enterprise auditor has asked for statistical evidence of workflow quality at a sample size and confidence level the specialist's goldset cannot support" failure mode verbatim. The owner on the routing is the specialist; the owner on the authoring is `ai-eval-engineer`, with `ai-governance-analyst` as the parallel documentation route on the regulator-facing paperwork per the [`mod-109`](../../mod-109-workflow-guardrails-and-data-governance) lane boundary. The chapter-07 artefact pack (workflow identity card, current goldset with honest misses, judge rubric and calibration record, current pre-promotion checklist, promotion cadence, triggering signal with evidence, business-impact envelope) is non-negotiable; routing without the pack is the "two weeks of discovery and the stakeholder escalates" failure mode chapter 07's "What bad routing looks like" section names.

</details>

## Where this lab fits

- **Feeds** chapter 01's "The four lifecycle surfaces" and "Three audiences for the lifecycle surfaces" sections — the four fixtures are the shape of every "we need to deploy this" ask the specialist walks into in the first quarter of operating workflows on a cadence.
- **Feeds** chapter 07's "Signals that trigger the handoff" and "Red flags — handoffs the specialist MUST route" sections — fixture D makes the non-negotiable escalation tangible before exercise 05 drills a full pre-promotion checklist with an explicit `ai-eval-engineer` handoff paragraph.
- **Does not duplicate** [exercise 01](../exercises/exercise-01-dev-stage-prod-promotion-on-one-platform.md), which walks a real workflow dev → stage → prod on one platform; [exercise 02](../exercises/exercise-02-workflow-and-prompt-versioning-together.md), which co-versions a workflow with its prompts and drills a rollback; [exercise 03](../exercises/exercise-03-scheduling-and-trigger-pattern-selection.md), which builds a trigger decision table with one worked implementation; [exercise 04](../exercises/exercise-04-workflow-runbook-authoring-drill.md), which authors a full runbook and drills it; or [exercise 05](../exercises/exercise-05-pre-promotion-change-checklist-drill.md), which runs the nine-item checklist against a candidate promotion. This lab is the 45-minute reading drill that primes all five exercises.
- **Links forward to** [lab 02](lab-02-rewrite-three-developer-release-notes-into-stakeholder-release-notes.md) — once the surface reflex routes fixture A to chapter 03, the natural next question is "what does a stakeholder-shaped release note actually look like", which lab 02 answers hands-on; and [lab 03](lab-03-dry-walk-the-nine-item-checklist-against-a-toy-candidate-promotion.md), which fires the same reflex on a candidate promotion at the chapter-06 pre-promotion-checklist altitude specifically.

## Stretch (optional)

- **Author a fifth fixture that sits ambiguously between surfaces 3 and 4.** Write one ask that could reasonably route either way — a trigger-not-firing report that is also asking for a runbook update, or a webhook-authentication-drift report that is also asking for a new pre-promotion checklist item. Defend your routing in a paragraph. This is the shape of 80% of real asks — the four above are intentionally clean.
- **Author the chapter-07 handoff artefact pack for fixture D.** Chapter 07's "The handoff artefact pack" section names the seven elements the specialist delivers when routing to `ai-eval-engineer` — workflow identity card, current goldset, judge rubric and calibration record, current pre-promotion checklist, promotion cadence, specific triggering signal with evidence, and business-impact envelope. Author those seven items (with plausible invented details) for fixture D's clinical-adjacency triage workflow, and note which three items you can populate confidently and which four would need the stakeholder's input first. This is the stretch deliverable that turns a routing-reflex lab into a handoff-pack rehearsal.
- **Map the four fixtures against the three reader audiences from chapter 01.** Fixture A is primarily stakeholder + operator; fixture B is operator + on-call engineer; fixture C is on-call engineer; what about fixture D? Build a tiny 4×3 matrix (fixture × audience) and note which audiences read which artefacts. The matrix is a sanity check on the surface routing — if a fixture's audience does not match its surface's canonical reader from chapter 01's "Three audiences for the lifecycle surfaces" section, re-read the routing.
