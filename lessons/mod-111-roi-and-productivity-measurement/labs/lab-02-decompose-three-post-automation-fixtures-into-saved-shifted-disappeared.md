# Lab 02 — Decompose three post-automation fixtures into SAVED / SHIFTED / DISAPPEARED

**Estimated effort:** 45 minutes · **Output:** three decomposition tables (one per fixture), a one-paragraph defence per fixture naming which category each minute went into and why, a reflection on which category each fixture's AUTHOR was tempted to over-report, a committed checkpoint in your desk repo

## Objective

Chapter 03's "The three categories of time change" section pins the central framing the rest of the chapter rotates around — the delta between baseline and post-automation time is NOT one number; it is three numbers plus a confounder disclosure, and every post-automation measurement decomposes the gross delta into **time SAVED** (work that truly disappeared, verified by interview), **time SHIFTED** (work that moved to a different person, step, or time of day, measured net), and **time DISAPPEARED** (a measurement artefact where the workflow redefined where the clock starts and ends — NEVER counted as saving). The chapter is uncompromising that a specialist who reports shifted or disappeared time as saved is "lying to their stakeholder — not maliciously, usually, but in a way the stakeholder will catch at quarterly review".

This lab builds the decomposition reflex on three fixtures. Each fixture is a plausible post-automation result as a specialist would FIRST compute it — one gross number, one appealing headline percentage, and a set of narrative details that quietly tells the specialist which minutes went where if they read closely. The drill is to split the gross delta into the three categories, name which category each minute belongs to, and reflect on which category the fixture's original author was tempted to over-report as "saved".

The lab is deliberately **not** a shipping build. [Exercise 01](../exercises/exercise-01-baseline-and-post-automation-time-measurement-drill.md) walks the FULL baseline AND post-automation measurement on one task — including a measurement-log CSV, interviews with three former operators, a trace reconciliation, and a filled post-automation card. This lab builds the SPLITTING muscle a specialist uses INSIDE exercise 01's step 7 (`delta-decomposition.md`) and inside every post-automation card they ever author — the ability to look at a gross delta plus narrative and resist rolling SHIFTED or DISAPPEARED minutes into SAVED.

## Why the decomposition reflex matters

The quarterly review from chapter 07 reads the three-category decomposition as the specialist's falsifiability signal. A post-automation card that reports only the gross delta ("we saved 7 minutes per instance") invites the sponsor's analyst to probe each category separately ("where did the 7 minutes go?"), and a specialist whose answer is "well, some of it is now in the human-review step, and some of it is a measurement-window change we did not disclose" has lost the room. The chapter's framing is that "the specialist's credibility compounds across disclosures, not across convenient omissions". The decomposition is the disclosure.

The three failure patterns the chapter names map onto the three categories respectively:

- **The author-to-reviewer shift absorbed into SAVED** — the dominant pattern on LLM-first workflows, where the workflow drafts and the human reviews; "shifted" minutes get silently rolled into "saved" because the review step feels like a smaller task than the authoring was.
- **The measurement window shrinking without disclosure** — "queue-to-200" instead of "mailbox-to-write", where real human minutes fell out of the window and the specialist reports the compressed delta as the saving.
- **The exception-path p90 being hidden by the median** — a primary-to-exception shift where the median dropped dramatically because easy cases are now fully automated and the p90 is unchanged or worse because the exception path is longer than the original end-to-end process; the specialist who reports only the median has hidden the p90 story.

Firing the reflex on three fixtures in forty-five minutes builds the vocabulary both the "The three categories of time change" section and the "Anti-patterns" section assume.

## Prerequisites

- Chapter 03 (specifically "The three categories of time change", "Confounders to control for", and "Anti-patterns") read at least once.
- Chapter 02's baseline-card skeleton read once; the "task boundary is a contract" section is referenced by every fixture.
- A desk repo you can commit to.
- A text editor you can open short files in.

No API keys, no cloud accounts, no code. This lab is markdown, three tables, and a short reflection.

## The three fixtures

Copy these verbatim into your working file. Each fixture is written as the specialist's first draft of the post-automation story, with the gross delta already computed. Your job is to split the gross delta into SAVED / SHIFTED / DISAPPEARED and defend the split against the narrative details.

**Fixture A — the invoice-triage author-to-reviewer story.**

> `invoice-triage v1.3` — Baseline card: median 7 min per instance, p90 23 min per instance, task boundary "from the moment an invoice email lands in the shared mailbox to the moment the triage outcome is written into the finance system". Instrument: diary study, N=42 over two weeks. Post-automation at 5 weeks post-launch, same instrument, N=48 over two weeks: median 2 min per instance, p90 11 min per instance. **The specialist's first-draft story**: "The workflow drafts the triage outcome end-to-end and then an AP operator reviews-and-confirms the draft before it posts to the finance system; the review-and-confirm step averages 1.5 min per instance on the median and 3 min per instance on the p90. The gross delta is 5 min per instance at median (71% reduction) and 12 min per instance at p90 (52% reduction). We saved 5 min per instance at median and 12 min per instance at p90. One of the three operators we interviewed said 'I still do most of the task, I just check what the workflow produced rather than typing it myself' — this sounds like the task has changed shape rather than disappeared, but the 5-minute delta is real and I am going to lead with that in the business case."

**Fixture B — the ticket-summariser 97% story.**

> `support-ticket-summariser v1.0` — Baseline card: median 4 hr per instance wall-clock on cycle time, task boundary "from the moment a customer email creates a support ticket to the moment the agent posts the first substantive reply", instrument: system-log trace, N=1,200 over three weeks. Post-automation at 4 weeks post-launch: the orchestration platform's own execution-duration metric reads a median of 7 min per instance from trigger-queue-entry to platform-API-200-response. **The specialist's first-draft story**: "Baseline median was 4 hr; post median on the platform's execution log is 7 min; the workflow saved 3 hr 53 min per instance, a 97% reduction. The weekly volume of 2,000 tickets × $0.95 fully-loaded-minute-rate-on-the-agent × 233 saved minutes per instance × 50 weeks = ~$22M annualised. I know the chapter 03 reading said not to equate execution-log duration with post-automation time, but the execution log is right there in the dashboard and the number is really compelling." The agents actually open the workflow's draft in their ticket tool, read it, correct the tone on about 40% of drafts, and post the corrected draft; the correction averages 6 min per instance on the drafts they correct. A trace-reconciliation query against the ticket SaaS shows that the time from ticket-open to agent-first-reply is now a median of 1 hr 30 min — down from 4 hr, but not down to 7 min.

**Fixture C — the vendor-onboarding primary-to-exception story.**

> `vendor-onboarding-pre-fill v1.1` — Baseline card: median 18 min per instance on the vendor-master-data creation task, p90 55 min per instance (driven by about 8% of instances that required a phone call to the vendor to clarify tax-ID format for non-US jurisdictions), task boundary "from the moment a candidate-vendor record is dropped into the onboarding intake queue to the moment the vendor-master-data record is marked clean in the ERP", instrument: observation over two weeks, N=60. Post-automation at 6 weeks post-launch, same instrument, N=55 over two weeks: median 4 min per instance (the workflow pre-fills the record from public-source data and the operator reviews-and-confirms), p90 62 min per instance (the 8% of non-US jurisdictions still need the phone call AND the workflow's pre-filled data has to be discarded on these cases because the public-source data is wrong for these jurisdictions; the operator has to re-do the work AND reconcile against the wrong pre-fill). **The specialist's first-draft story**: "Median dropped from 18 min to 4 min — a 78% reduction. The p90 is harder to summarise so I'll feature the median in the business case. The weekly volume is about 60 instances, so median × volume × loaded rate projects a six-figure annual saving. Operators confirm they have reinvested the saved median-case time into vendor-master-data cleanup on the existing records."

## Steps

### 1. Pick a working directory

```bash
mkdir -p ~/labs/mod-111/lab-02
cd ~/labs/mod-111/lab-02
```

**Expected output.** `pwd` prints the path.

### 2. Draft the three decomposition tables

Open a new file and author the three tables BEFORE writing the defence paragraphs. Each table has one row per measurement point (median, and p90 where available) and three columns for the three categories plus a total column.

```bash
cat > decompositions.md <<'EOF'
# Three-category decomposition — three post-automation fixtures

## Fixture A — invoice-triage v1.3

| Measurement | SAVED (min) | SHIFTED (min) | DISAPPEARED (min) | Gross delta (min) |
|---|---|---|---|---|
| Median | <min> | <min> | <min> | 5 |
| p90 | <min> | <min> | <min> | 12 |

## Fixture B — support-ticket-summariser v1.0

| Measurement | SAVED (min) | SHIFTED (min) | DISAPPEARED (min) | Gross delta (min) |
|---|---|---|---|---|
| Median (full task-boundary cycle time) | <min> | <min> | <min> | <compute: 4h = 240 min baseline minus latest cycle-time median vs. the platform's execution-log reading> |

## Fixture C — vendor-onboarding-pre-fill v1.1

| Measurement | SAVED (min) | SHIFTED (min) | DISAPPEARED (min) | Gross delta (min) |
|---|---|---|---|---|
| Median (easy-case path) | <min> | <min> | <min> | 14 |
| p90 (exception path) | <min> | <min> | <min> | -7 (p90 WORSENED) |
EOF
```

**Expected output.** The file exists with the three tables stubbed. Do NOT fill in the category columns until you have re-read each fixture's narrative details and decided which minutes went where.

> **What to check.** Chapter 03's three definitions are the test. SAVED requires anthropological verification — an interview answer that names concrete other work, concrete recovered margin, or a declared re-investment path. "I still do most of the task, I just check what the workflow produced rather than typing it myself" is NOT a SAVED answer — the chapter names it as exactly the shape of a SHIFTED answer. SHIFTED is work that moved to a different step or owner — the author-to-reviewer shift is the dominant pattern, and whether it is a net win is empirical. DISAPPEARED is NOT a saving — it is a measurement artefact where the workflow's clock redefined where the task starts and ends; disappeared minutes are DISCLOSED on the post card and never counted as saving.

### 3. Write a one-paragraph defence per fixture

For each fixture, write one paragraph defending the split. The paragraph must cite the specific narrative detail from the fixture that forced the split AND the chapter-03 category definition it maps to.

```bash
cat > defences.md <<'EOF'
# Decomposition defences

## Fixture A — one paragraph

<Paragraph. Why the review-and-confirm minutes are SHIFTED, not SAVED (cite the interview quote). What the net SAVED-against-baseline number looks like after SHIFTED is netted out. Whether the author-to-reviewer shift is a net win on this workflow given the review cost against the baseline cost.>

## Fixture B — one paragraph

<Paragraph. Why the "97% reduction" number is a DISAPPEARED-time artefact of swapping the task-boundary (mailbox-to-write on baseline, queue-to-200 on post). What the honest matched-pair measurement window produces (the 1 hr 30 min cycle-time trace from the ticket SaaS). Where the human correction-time on 40% of drafts lands (SHIFTED). What the business-case math should be after the decomposition — NOT $22M annualised.>

## Fixture C — one paragraph

<Paragraph. Why the median-driven 78% headline hides the primary-to-exception p90 story. What the SAVED minutes are on the easy-case path (verified against the master-data cleanup reinvestment). What the SHIFTED minutes are on the exception path (reconciling against the wrong pre-fill is new work that did not exist in the baseline). Whether the honest story for the business case leads with the median or with the median PLUS the p90.>
EOF
```

**Expected output.** Three paragraphs, each citing a specific narrative detail from the fixture ("I still do most of the task, I just check what the workflow produced", "the platform's execution-duration metric reads a median of 7 min from trigger-queue-entry to platform-API-200-response", "the operator has to re-do the work AND reconcile against the wrong pre-fill") and a named chapter-03 category definition.

> **Checkpoint — the anti-pattern test.** Each paragraph should name the specific chapter-03 anti-pattern the fixture's first-draft author was reaching for. Fixture A — "net saving that is not actually net" (shifted absorbed into saved); the dominant LLM-first-workflow anti-pattern chapter 03 names. Fixture B — "the workflow runs in 12 seconds, so we saved 7 minutes per instance" verbatim; the execution-log-equals-post-measurement anti-pattern chapter 03 names as "the classic". Fixture C — "taking the median saving and multiplying by the largest plausible volume" and "reporting only the median has hidden the p90 story the stakeholder needs to hear". If your paragraph does not name the fixture's anti-pattern by chapter-03 shape, re-read the chapter's "Anti-patterns" section — the pattern is the disclosure.

### 4. Reflect on which category each fixture's original author was tempted to over-report as SAVED

Chapter 03's warning is that over-reporting is almost never deliberate; it is the natural consequence of forgetting that the baseline card was a contract and of reaching for the most compelling headline. For each fixture, write ONE sentence naming which of the three categories (SAVED / SHIFTED / DISAPPEARED) the original author was tempted to over-report as SAVED, and ONE sentence naming the signal in the fixture that gave the over-reporting away.

```bash
cat >> defences.md <<'EOF'

## Reflection — what each fixture's author was tempted to over-report

- **Fixture A** — tempted to over-report <SAVED / SHIFTED / DISAPPEARED> as SAVED. Signal in the fixture: <one sentence quoting the specific phrase that gave it away>.
- **Fixture B** — tempted to over-report <SAVED / SHIFTED / DISAPPEARED> as SAVED. Signal: <one sentence>.
- **Fixture C** — tempted to over-report <SAVED / SHIFTED / DISAPPEARED> as SAVED. Signal: <one sentence; include the p90-hidden-by-median pattern>.
EOF
```

**Expected output.** Three populated bullets. Each should quote a specific phrase from the fixture ("I am going to lead with that in the business case", "I know the chapter 03 reading said not to equate execution-log duration with post-automation time", "The p90 is harder to summarise so I'll feature the median") as the signal — the fixture authors are SELF-REPORTING the temptation in the narrative, which is the pattern chapter 03's "Anti-patterns" section is written to make legible.

### 5. Commit the captured artefacts

```bash
cd ~/desk/workflow-specialist-desk   # or wherever your desk repo lives
mkdir -p mod-111/03-post-automation/lab-02
cp ~/labs/mod-111/lab-02/decompositions.md \
   ~/labs/mod-111/lab-02/defences.md \
   mod-111/03-post-automation/lab-02/

git add mod-111/03-post-automation/lab-02/
git commit -m "Capture mod-111 lab 02 three-category decomposition reflex"
```

**Expected output.** `git log -1 --stat` shows two committed files.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] The three decomposition tables are populated with specific numbers in the SAVED, SHIFTED, and DISAPPEARED columns. No `<min>` placeholders remain.
- [ ] Fixture A's decomposition reports SHIFTED minutes in the SHIFTED column — NOT rolled into SAVED. The interview quote "I still do most of the task, I just check what the workflow produced" is the hinge.
- [ ] Fixture B's decomposition reports the queue-to-200 vs mailbox-to-write boundary delta as DISAPPEARED minutes — NOT counted as saving. The "97% reduction" headline from the first-draft story is rejected in the paragraph defence.
- [ ] Fixture C's decomposition reports the p90 WORSENING on the exception path as a NEGATIVE SAVED number (or SHIFTED into new reconciliation work) — NOT hidden by the median story.
- [ ] Each fixture has a one-paragraph defence citing a specific narrative detail from the fixture AND the chapter-03 anti-pattern the fixture's first-draft author was reaching for.
- [ ] The reflection names, for each fixture, which category the author was tempted to over-report as SAVED and quotes the specific self-reporting phrase from the fixture that gave it away.
- [ ] You can state, in one sentence per fixture, the "honest story paragraph" the specialist would carry on the post-automation card (per chapter 03's post-card skeleton field "Honest story (one paragraph)").

## The decomposition key — do not read until you have completed steps 2–4

<details>
<summary>Click to reveal</summary>

- **Fixture A → SHIFTED, mostly, not SAVED.** The interview quote "I still do most of the task, I just check what the workflow produced rather than typing it myself" is a textbook SHIFTED answer in chapter 03's language — the task has moved from authoring to reviewing, which is the chapter's dominant pattern on LLM-first workflows ("The baseline measured time to draft; the post measurement measures time to review-the-draft"). The honest median decomposition is SAVED = 3.5 min (baseline 7 min minus post 2 min minus the 1.5 min review-and-confirm shift), SHIFTED = 1.5 min (review-and-confirm), DISAPPEARED = 0 (the task boundary did not reshape). The p90 decomposition is SAVED = 9 min, SHIFTED = 3 min, DISAPPEARED = 0. The net saving IS positive — the author-to-reviewer shift netted 3.5 min at median and 9 min at p90 — but the business case headline is 3.5 min net saved, not 5 min gross saved. The fixture's author was reaching for the "net saving that is not actually net" anti-pattern; chapter 03 names it as "a wash dressed up as automation" on workflows where review-time absorbs the authoring saving, which is NOT this fixture (the net here is genuinely positive) but which IS the risk if the author rolls the SHIFTED minutes into SAVED without disclosing them. The honest story paragraph the chapter 03 post-card skeleton asks for: "Median strong: net 3.5 min saved per instance after the 1.5 min human review-and-confirm step is netted against the 5 min gross. The task has shifted from authoring to reviewing — the reviewer is at the same seniority as the original author, so the labour-cost shift is neutral. P90 holds the same net pattern. No measurement-window reshape."
- **Fixture B → DISAPPEARED, massively, not SAVED.** The 97% headline is a DISAPPEARED-time artefact — the specialist has silently swapped the task boundary from "mailbox-to-write" (baseline: 4 hr median wall-clock cycle time from ticket-open to agent-first-reply) to "queue-to-200" (post: 7 min median from trigger-queue-entry to platform-API-200-response). Chapter 03 names exactly this pattern as "the dominant pattern" of DISAPPEARED time: "the queue-to-200 window silently EXCLUDES several things: the minutes between the email landing and someone (or something) deciding to drop it into the workflow's queue; the human review that still happens on the workflow's draft before the specialist considers the instance 'complete'; any downstream processing between the workflow's 200 response and the actual record appearing in the accounting system". The matched-pair honest number is the ticket SaaS's own trace: baseline median 4 hr cycle time, post-automation median 1 hr 30 min cycle time. The decomposition against that honest window is DISAPPEARED = 2 hr 30 min would have been reported had the specialist stayed on the queue-to-200 boundary (240 min baseline minus 7 min post equals 233 min gross apparent delta, of which 150 min (1 hr 30 min post cycle time minus 7 min platform execution time) is the human-review-and-queue time that fell out of the measurement window — disappeared, NOT saved). SAVED on the honest matched-pair is 2 hr 30 min of cycle time (240 min baseline minus 90 min post), which is still a strong number — down from 4 hr to 1 hr 30 min is a 62% cycle-time reduction. SHIFTED = the 6 min correction on 40% of drafts, which nets to 2.4 min per instance across the full volume, within the human-review-time inside the 1 hr 30 min post cycle-time number. The fixture's author was reaching for the "classic" anti-pattern chapter 03 names verbatim: "the workflow runs in 12 seconds, so we saved 7 minutes per instance". The business-case math should be built on the 62% cycle-time saving, NOT $22M annualised from the artefact delta; chapter 03's fourth anti-pattern ("taking the median saving and multiplying by the LARGEST plausible volume") compounds this one.
- **Fixture C → median is a mix of SAVED and SHIFTED; p90 is NEGATIVE on the exception path and that is the honest story.** Chapter 03's "primary-to-exception shift" pattern is this fixture verbatim: "the MEDIAN time per case drops dramatically because the median case is now fully automated; the P90 time per case may be unchanged or WORSE because the exception path is longer than the original end-to-end process". The median easy-case decomposition is SAVED = ~13 min (18 min baseline minus 4 min post minus a small ~1 min review-and-confirm on the easy-case path = ~13 min net), SHIFTED = ~1 min (review-and-confirm), DISAPPEARED = 0. The p90 exception-path decomposition is SAVED = -7 min (55 min baseline p90 vs 62 min post p90 — the exception cases are now WORSE), SHIFTED = the new reconciliation-against-wrong-pre-fill work that did not exist in the baseline (a new category of work for the operator that chapter 03 counts as SHIFTED minutes moved from "there was no such task" to "there is now a reconciliation task"), DISAPPEARED = 0. The business case headline is median strong at ~13 min saved per easy case against roughly 92% of volume, p90 worse by 7 min per exception case against roughly 8% of volume; the net at team scale is still positive but the stakeholder MUST hear both. A specialist who reports only the median has hidden exactly what chapter 03 names as "the p90 story the stakeholder needs to hear". The fixture's author was reaching for the chapter-03 anti-pattern of "reporting only the median has hidden the p90 story", compounded by the fourth anti-pattern of multiplying the median saving by total volume without the p90 counterweight.

</details>

## Where this lab fits

- **Feeds** chapter 03's "The three categories of time change" and "Anti-patterns" sections — the three fixtures are the shape of three of the dominant anti-patterns chapter 03 names, drilled on the specialist's own decomposition reflex rather than on recognition alone.
- **Primes** [exercise 01](../exercises/exercise-01-baseline-and-post-automation-time-measurement-drill.md) — step 7 of exercise 01 asks the learner to decompose the delta in `delta-decomposition.md`, "separate SAVED from SHIFTED from DISAPPEARED, for the median AND the p90", and the exercise's acceptance criteria reject a single-number headline without the three-category split. This lab builds that decomposition reflex on three fixtures first so exercise 01's decomposition step takes minutes rather than hours.
- **Does not duplicate** exercise 01 (which produces a full measurement log CSV, baseline card, post-automation card, and interview notes end-to-end on one real or synthetic task over two hours of effort). This lab is the 45-minute decomposition drill on fixed fixtures the learner does not get to measure.
- **Links forward to** [lab 03](lab-03-rewrite-three-benchmark-citations-from-attribution-to-reference-class.md) — once the honest decomposition is on the table, the natural next question is "how do I cite a benchmark report alongside this measurement without overclaiming or underclaiming", which lab 03 answers hands-on.
- **Links back to** [lab 01](lab-01-pick-the-right-baseline-instrument-across-four-task-fixtures.md) — the matched-pair discipline from chapter 03 requires the SAME instrument as the baseline, and a wrong instrument pick in lab 01 is almost always visible as a DISAPPEARED-time artefact in lab 02's post-automation decomposition.

## Stretch (optional)

- **Author a fourth fixture that sits ambiguously between SHIFTED and DISAPPEARED.** Write one plausible post-automation story where the task boundary MIGHT have reshaped (the workflow adds a compliance-pre-check step that was handled by a separate batch job before launch) and the specialist has to decide whether to report the delta against the OLD boundary (DISAPPEARED minutes fell out), the NEW boundary (SHIFTED minutes added to the task), or both side by side (chapter 03's recommended discipline). Defend the pick.
- **Pre-draft the "honest story (one paragraph)" field** from chapter 03's post-card skeleton for each fixture — the two-to-four sentences the stakeholder actually reads. The honest story is what the business case in [chapter 04](../04-the-business-case-the-sponsoring-vp-signs.md) will be built on; drafting three of them in forty-five minutes builds the muscle for exercise 01's step 9 and exercise 02's one-pager.
- **Compute the fully-loaded-cost delta the chapter-04 business case would use** for each fixture, with the honest SAVED number from the decomposition. Chapter 04's six-component fully-loaded cost framework applies; the SAVED minutes times the operator loaded rate times the weekly volume, minus the specialist maintenance hours, provider-API cost, and human-review labor from the SHIFTED bucket, is the business-case net. Compare against the fixture's first-draft projection and name where the shortfall comes from.
- **Draft the "confounders disclosed" bullet list** from chapter 03's post-card skeleton for each fixture — staffing deltas, policy changes, volume shifts, parallel initiatives, seasonality, review-time patterns. Each fixture gives the specialist at least two confounders to disclose honestly (fixture A — one operator was interviewed; fixture B — correction rate on 40% of drafts is not disclosed by the first-draft story; fixture C — the 8% non-US jurisdictions are deliberately mentioned to help the specialist disclose the exception-path confounder).
- **Author the trace-reconciliation section** from chapter 03's post-card skeleton for each fixture. Fixture B is the canonical trace-reconciliation example — the trace shows the honest 1 hr 30 min cycle time against the first-draft 7 min execution-log claim, and the reconciliation IS the finding. Fixtures A and C need invented but plausible coverage percentages (what fraction of eligible instances the workflow actually ran on in the measurement window) and a one-line explanation of any gap.
