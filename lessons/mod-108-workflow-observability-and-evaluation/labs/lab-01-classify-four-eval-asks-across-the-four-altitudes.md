# Lab 01 — Classify four "eval" asks across the four altitudes

**Estimated effort:** 45 minutes · **Output:** a four-row altitude classification table, a one-paragraph defence per fixture, a reflection on the chapter-01 failure mode each mis-routing would trigger, a committed checkpoint in your desk repo

## Objective

Chapter 01 names four distinct jobs the word "eval" covers in industry and is explicit that altitudes 1 through 3 (trace diagnostics, dashboards-plus-cost, lightweight goldset + judge + HITL) are this role's lane while altitude 4 (deep eval harness with statistical significance, judge-calibration research, eval-gated CI/CD on production distributions) belongs to `ai-eval-engineer` (peer, level 30, AI Engineering family) and is the chapter-08 handoff. Chapter 08 names nine concrete signals that trigger that handoff and three specific pulls — "the goldset would be better at 80 cases", "the judge agreement would be better with a second judge", "a bootstrap would give us a confidence interval" — the specialist is supposed to resist.

Both chapters assume you can read a stakeholder's "we need to evaluate this" ask and route it crisply on the day it lands. This lab builds that reflex directly: four fixture asks, one classification per fixture across the four altitudes, one one-paragraph defence per routing, one reflection on which failure mode a mis-routing would trigger. Reading muscle, not code.

The lab is deliberately **not** a shipping build. [Exercise 01](../exercises/exercise-01-trace-instrumentation-on-langsmith-or-langfuse.md) instruments a real workflow; [exercise 02](../exercises/exercise-02-workflow-health-dashboard-drill.md) ships a dashboard; [exercise 04](../exercises/exercise-04-golden-set-eval-with-promptfoo-drill.md) ships a 20-50 case goldset; [exercise 05](../exercises/exercise-05-llm-judge-spot-check-with-short-rubric.md) calibrates a judge. This lab builds the reading reflex a specialist uses *before* any of those exercises lands — the ability to look at an incoming eval ask and know whether to open a chapter-02 trace, a chapter-03 dashboard, a chapter-05 goldset, or a chapter-08 handoff.

## Why read the altitude before touching a tool

When a stakeholder forwards an "evaluate this" ask on a Tuesday afternoon, the pull is to reach for the nearest eval library and start building. Chapter 01's "Motivation: failure modes this framing prevents" section names what that pull produces — silent degradation surfaced by a customer, missing cost numbers when Finance asks, prompt-induced regressions the smoke test missed, high-stakes bad outputs with no audit trail. Chapter 08's "Why the boundary conversation is sharper at level 25 specifically" section names the subtler failure: "just one more judge, just one more metric, just a bigger goldset, just one more statistical test" — each marginal ask is reasonable in isolation and each lands the specialist outside the lane into part-time eval engineering without ever making the decision to do so.

The altitude reflex is the thing that routes each ask to the right tool and the right owner on day one. Firing the reflex on four fixtures in forty-five minutes builds the vocabulary chapter 01's four-altitude section and chapter 08's handoff-signal list both assume.

## Prerequisites

- Chapter 01 (specifically "The four eval altitudes" and "Motivation: failure modes this framing prevents") read at least once.
- Chapter 08 (specifically "The signals that trigger an `ai-eval-engineer` conversation" and "When NOT to hand off") read at least once.
- A desk repo you can commit to. Any repo you own; the lab writes a handful of small files.
- A text editor you can open short files in.

No API keys, no cloud accounts, no code. This lab is markdown, a table, and a short reflection.

## The four fixtures

Copy these verbatim into your working file. Do NOT look at the altitude key at the bottom of the lab until you have classified all four and written the defence paragraphs.

**Fixture A — the ticket forward.**

> "A customer reported a bad invocation of the HR triage workflow yesterday at ~14:30 UTC (ticket #48213). The output recommended the employee contact IT instead of HR; it should have been the other way. I need to know what the workflow saw, which tool it called, which model, and whether a retrieval miss or a tool misroute caused it. Can you look at it and tell me the root cause by end of day?"

**Fixture B — the Finance ping.**

> "Finance is reviewing agent spend for Q4. They've asked me — as the HR workflow owner — what the HR triage workflow cost us in November, broken down by team (people-ops vs it-ops), and what the cost-per-run trend looked like over the quarter. They want to compare it against the invoice they got from the provider and reconcile the difference. Can you get them a defensible number by Friday?"

**Fixture C — the prompt-change review.**

> "I've drafted v4 of the triage prompt that tightens the escalation-on-equity-questions rule and drops two few-shot examples that were confusing the classifier. I'd like to ship it next Tuesday. Can you check it doesn't regress on the 30 representative cases we've been using as a smoke test, with specific attention to the escalation branch? If v4 drops below v3 on any case there, I want to know before the rollout."

**Fixture D — the auditor's methodology ask.**

> "The clinical-adjacency care-navigation workflow (not direct clinical, but adjacent) is coming up for its annual regulatory review in Q1. The auditor's prep document asks for: documented evaluation methodology, inter-rater agreement between the LLM judge and human annotators measured with Cohen's kappa against at least two independent annotators, statistical-significance claims on prompt v3 vs v2 at `p < 0.05` on a production-representative labelled sample, and an eval harness that blocks deployment on regression with per-category breakdowns. They want the methodology document and the eval harness both in place and documented before the review. Can you own this?"

## Steps

### 1. Pick a working directory

```bash
mkdir -p ~/labs/mod-108/lab-01
cd ~/labs/mod-108/lab-01
```

**Expected output.** `pwd` prints the path. Nothing else happens; this is a reading lab.

### 2. Draft the classification table

Open a new file and author the table before writing any defence paragraphs. The table has four rows (one per fixture) and five columns: fixture letter, altitude (1 / 2 / 3 / 4), the chapter that owns the depth, the chapter-01 failure mode a mis-routing would trigger, and the one-sentence routing.

```bash
cat > classification.md <<'EOF'
# Altitude classification — four fixtures

| Fixture | Altitude | Chapter (depth) | Mis-routing failure mode | One-sentence routing |
|---|---|---|---|---|
| A | <1 / 2 / 3 / 4> | <02 / 03 / 04 / 05 / 06 / 07 / 08> | <silent degradation / missing cost / prompt-induced regression / high-stakes bad output with no audit trail> | <one sentence> |
| B | <1 / 2 / 3 / 4> | <02 / 03 / 04 / 05 / 06 / 07 / 08> | <silent degradation / missing cost / prompt-induced regression / high-stakes bad output with no audit trail> | <one sentence> |
| C | <1 / 2 / 3 / 4> | <02 / 03 / 04 / 05 / 06 / 07 / 08> | <silent degradation / missing cost / prompt-induced regression / high-stakes bad output with no audit trail> | <one sentence> |
| D | <1 / 2 / 3 / 4> | <02 / 03 / 04 / 05 / 06 / 07 / 08> | <silent degradation / missing cost / prompt-induced regression / high-stakes bad output with no audit trail> | <one sentence> |
EOF
```

**Expected output.** The file exists with the four placeholder rows. Do NOT fill in the altitudes until you have read each fixture and defended the routing in your head.

> **What to check.** Chapter 01's four-altitude section pins each altitude to the chapters that own the depth: altitude 1 is chapter 02 (trace instrumentation); altitude 2 is chapters 03 and 04 (dashboards and cost); altitude 3 is chapters 05, 06, and 07 (goldset, judge calibration, HITL sampling); altitude 4 is chapter 08 (the `ai-eval-engineer` handoff). The "Motivation: failure modes this framing prevents" section pins four failure modes the altitudes prevent. Every fixture's routing should name the altitude, the chapter, and the failure mode that a mis-routing would land the specialist in.

### 3. Write a one-paragraph defence per fixture

For each fixture, write one paragraph (three to five sentences) defending the routing. The paragraph must cite at least one concrete signal from the fixture's text and at least one named chapter section.

```bash
cat > defences.md <<'EOF'
# Routing defences

## Fixture A — one paragraph

<Paragraph. Which altitude. Which chapter. Which signal in the fixture text pins the routing. Which mis-routing failure mode is avoided.>

## Fixture B — one paragraph

<Paragraph.>

## Fixture C — one paragraph

<Paragraph.>

## Fixture D — one paragraph

<Paragraph.>
EOF
```

**Expected output.** Four paragraphs, each citing a concrete phrase from the fixture ("ticket #48213", "broken down by team", "30 representative cases", "`p < 0.05`") and a named chapter section.

> **Checkpoint — the lane-boundary paragraph.** On fixture D, the paragraph must explicitly name `ai-eval-engineer` (peer, level 30, AI Engineering family) and cite at least two of the nine chapter-08 handoff signals present in the fixture text (production-representative labelled sample, Cohen's kappa against multiple annotators, `p < 0.05`, eval-gated CI/CD, documented methodology for a regulatory audit). If the paragraph routes fixture D to a bigger chapter-05 goldset or a tighter chapter-06 rubric, re-read chapter 08's "When NOT to hand off" — the ask is above the lane, and the specialist's response is the handoff artefact bundle, not a goldset expansion.

### 4. Write the reflection on the "just one more eval" pull

Chapter 08 names three specific pulls to resist: "the goldset would be better at 80 cases", "the judge agreement would be better with a second judge", "a bootstrap on the scores would give us a confidence interval". For each of the three pulls, write one sentence naming the fixture (A / B / C / D) where that pull is most likely to appear in the next conversation after the routing, and one sentence naming the chapter-08 signal that WOULD justify crossing the lane.

```bash
cat >> defences.md <<'EOF'

## Reflection — the three pulls to resist

- **"The goldset would be better at 80 cases."** Fixture most likely to produce this pull: <A / B / C / D>. The chapter-08 signal that would justify actually going past 50 cases: <one sentence>.
- **"The judge agreement would be better with a second judge."** Fixture most likely to produce this pull: <A / B / C / D>. The chapter-08 signal that would justify a multi-judge ensemble: <one sentence>.
- **"A bootstrap on the scores would give us a confidence interval."** Fixture most likely to produce this pull: <A / B / C / D>. The chapter-08 signal that would justify a formal confidence-interval claim: <one sentence>.
EOF
```

**Expected output.** Three populated bullets. Each names a specific fixture and a specific chapter-08 signal, not a generic "if things get big enough".

### 5. Commit the captured artefacts

```bash
cd ~/desk/workflow-specialist-desk   # or wherever your desk repo lives
mkdir -p mod-108/01-altitudes/lab-01
cp ~/labs/mod-108/lab-01/classification.md \
   ~/labs/mod-108/lab-01/defences.md \
   mod-108/01-altitudes/lab-01/

git add mod-108/01-altitudes/lab-01/
git commit -m "Capture mod-108 lab 01 altitude classification"
```

**Expected output.** `git log -1 --stat` shows two committed files.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] The classification table has four populated rows. No `<placeholder>` strings remain.
- [ ] Each row names the altitude (1 / 2 / 3 / 4), the chapter that owns the depth (02 / 03 / 04 / 05 / 06 / 07 / 08), and the chapter-01 failure mode the routing avoids.
- [ ] Each fixture has a one-paragraph defence citing a concrete phrase from the fixture text and a named chapter section.
- [ ] Fixture D's defence names `ai-eval-engineer` (peer, level 30, AI Engineering family) and cites at least two of the nine chapter-08 handoff signals present in the fixture text.
- [ ] The reflection names, for each of the three chapter-08 pulls to resist, a specific fixture and a specific chapter-08 signal that WOULD justify crossing the lane.
- [ ] You can state, in one sentence per fixture, why the routing is correct without opening the chapters again.

## The altitude key — do not read until you have completed steps 2-4

<details>
<summary>Click to reveal</summary>

- **Fixture A → Altitude 1 (trace-level diagnostics, chapter 02).** The ask is "what did the workflow see, which tool, which model, which retrieval" on one specific invocation (ticket #48213, 14:30 UTC). This is the operator-diagnosing-a-failure surface chapter 01 names as the first stakeholder audience for the same traces. Mis-routing this to altitude 2 (a dashboard rollup) answers the wrong question; mis-routing to altitude 3 (goldset) is a category error — goldsets do not diagnose single invocations. The failure mode a mis-routing lands in is "silent degradation surfaced by a customer" — which is what already happened; the fix is the chapter-02 trace, the one-page runbook, and the diagnosis in the next hour.
- **Fixture B → Altitude 2 (dashboards-plus-cost, chapter 04).** The ask is per-team cost attribution for a specific month with a reconciliation against the provider invoice — the finance / platform cost owner audience chapter 01 names as the third reader. Chapter 04's `team_id` / `workflow_id` / `environment` / `workflow_version` taxonomy and gateway-tier reconciliation are the exact instrument. Mis-routing to altitude 1 (trace export + reconstruction) is the scrape job chapter 04 explicitly says is NOT the answer. The failure mode a mis-routing lands in is "missing cost number when Finance asks". `mod-111` consumes the per-workflow number as the denominator of the payback ratio.
- **Fixture C → Altitude 3 (lightweight goldset, chapter 05).** The ask is a pre-merge regression check on a prompt change (v3 → v4) with specific attention to the escalation branch, on an existing 30-case representative set. This is the specialist's manual merge gate verbatim — 20-50 cases, four branches, run the goldset against v3 and v4, diff the results, investigate every regression, commit the prompt and the goldset together. Chapter 05's "The eval workflow" names the five steps. Mis-routing to altitude 4 (eval-gated CI/CD on production distributions) is the "just-one-more-eval" drift chapter 08 explicitly warns against. The failure mode a mis-routing lands in is "prompt change regressed in a way smoke tests didn't catch" — which is what the goldset exists to prevent.
- **Fixture D → Altitude 4 (`ai-eval-engineer` handoff, chapter 08).** The ask contains at least four of the chapter-08 handoff signals: inter-rater Cohen's kappa against multiple annotators, statistical-significance at `p < 0.05`, production-representative labelled sample, eval-gated CI/CD blocking deploy on regression, documented methodology for a regulatory audit. Any one of those sustained triggers the conversation; four together makes it unambiguous. Mis-routing to altitude 3 (scale the specialist's 30-case goldset up to 500 cases) is precisely the career-escalator pull chapter 08's "Why the boundary conversation is sharper at level 25 specifically" section names ("the specialist drifts into part-time eval engineering without ever making the decision to do so"). The failure mode a mis-routing lands in is "high-stakes bad output with no audit trail" plus a half-built eval harness with no owner, no SLO, and no methodology memo. The specialist delivers the handoff artefact bundle — altitude memo, current goldset, rubric and judge with calibration numbers, HITL label store, trace samples, dashboard snapshot and target bands, cost envelope, one-sentence hypothesis, acceptable-ceiling budget — and stays close to re-consume the engineered harness output back into the workflow.

</details>

## Where this lab fits

- **Feeds** chapter 01's "The four eval altitudes" section — the four fixtures are the shape of every "evaluate this" ask the specialist walks into in the first quarter of operating a workflow.
- **Feeds** chapter 08's "The signals that trigger an `ai-eval-engineer` conversation" and "When NOT to hand off" sections — fixture D makes the handoff tangible; the reflection on the three pulls to resist pre-rehearses the conversations the specialist will have about them.
- **Does not duplicate** [exercise 01](../exercises/exercise-01-trace-instrumentation-on-langsmith-or-langfuse.md), which instruments a real workflow on LangSmith or Langfuse; [exercise 04](../exercises/exercise-04-golden-set-eval-with-promptfoo-drill.md), which builds a full 20-50 case goldset with a planted regression; or any other exercise in the module.
- **Links forward to** [lab 02](lab-02-cohens-kappa-and-mae-by-hand-on-a-ten-case-calibration-table.md) — once the altitude reflex is built, the natural next question is "what do the numbers in chapter 06's calibration table actually mean?", which lab 02 answers with Cohen's kappa and MAE by hand.

## Stretch (optional)

- **Author a fifth fixture that sits ambiguously between altitudes 3 and 4.** Write one ask that could reasonably route either way — a goldset-driven regression check that also wants a confidence interval, or a judge calibration ask that is MOSTLY within chapter 06's lane but names one chapter-08 signal. Defend your routing in a paragraph. This is the shape of 80% of real asks — the fixtures above are intentionally clean.
- **Author the "hiring argument" paragraph for fixture D.** Chapter 08 names that the specialist's handoff memo is the hiring argument when the organisation does not yet have an `ai-eval-engineer`. Write that paragraph — one page, naming the capability the organisation hit the ceiling on, the role that owns it, and the artefact bundle that would compress the ramp. This is the stretch deliverable that turns a routing-reflex lab into a hiring-case rehearsal.
- **Map the four fixtures against the three stakeholder audiences chapter 01 names.** Fixture A is operator-diagnosing-a-failure; fixture B is finance / platform cost owner; what about fixtures C and D? Build a tiny 2x4 matrix (audience × fixture) and name which cell each fixture lives in. The matrix is a sanity check on the altitude routing — if a fixture's audience does not match its altitude's canonical reader, re-read the routing.
