# Lab 01 — Pick the right baseline instrument across four task fixtures

**Estimated effort:** 45 minutes · **Output:** a four-row instrument-selection table, a one-paragraph defence per fixture, a reflection naming which chapter-02 failure mode a wrong pick would trigger, a committed checkpoint in your desk repo

## Objective

Chapter 02's "Four measurement instruments" section is explicit that the four instruments — time-and-motion observation, diary study, system-log trace, SME estimation — are not interchangeable and that the choice depends on what the task boundary makes system-visible, how adversarial the collection environment is, how much time the specialist has to collect, and how much fidelity the stakeholder has asked for. The "Choosing between instruments" table pins the fidelity / sample-scale / cost / primary-use tradeoff per instrument. The "Manager / SME estimation" subsection is uncompromising that SME estimation is "NEVER the specialist's primary instrument except in the one scenario where no manual baseline exists".

This lab builds the instrument-selection reflex on four fixtures. Each fixture is written to feel plausible as any of the four instruments on a first read, with one fixture engineered to be the one case where SME estimation genuinely is primary. The drill is to pick the primary instrument per fixture, defend the choice in a paragraph against at least one alternative, and name the chapter-02 failure mode a wrong pick would trigger.

The lab is deliberately **not** a shipping build. [Exercise 01](../exercises/exercise-01-baseline-and-post-automation-time-measurement-drill.md) walks the full baseline-and-post measurement on one task — picks the instrument, runs 30+ observations across a two-week window, computes median and p90, and signs a baseline card. This lab builds the picking reflex a specialist uses INSIDE exercise 01 (and inside every subsequent baseline the specialist ever runs) — the ability to look at a task's shape and pick the right instrument on day one rather than defaulting to whichever instrument the specialist used last time.

## Why the instrument-selection reflex matters

The baseline is collectible exactly once. Chapter 02 opens with the claim that "the moment the workflow is live, the manual process the baseline measures ceases to exist as a system you can observe" and that "memory degrades, in the specialist's experience, within weeks". A baseline collected with the wrong instrument is a baseline the post-automation card from chapter 03 cannot be matched against under the "same instrument" rule, and the ROI story for the life of the workflow depends on that matched-pair holding. The chapter also names six failure modes — unrepresentative single-afternoon sampling, Hawthorne inflation, self-report bias, desk-time-vs-task-time conflation, cycle-time-vs-handling-time confusion, and convenience sampling — and five of the six are downstream of an instrument choice that did not fit the task.

Firing the reflex on four fixtures in forty-five minutes builds the vocabulary the "Choosing between instruments" table and the "Failure modes" section both assume.

## Prerequisites

- Chapter 02 (specifically "Four measurement instruments", "Choosing between instruments", and "Failure modes") read at least once.
- A desk repo you can commit to. Any repo you own; the lab writes two small files.
- A text editor you can open short files in.

No API keys, no cloud accounts, no code. This lab is markdown, a table, and a short reflection.

## The four fixtures

Copy these verbatim into your working file. Do NOT look at the instrument key at the bottom of the lab until you have classified all four and written the defence paragraphs.

**Fixture A — the paper-and-phone exception triage.**

> "Our international-trade compliance team triages inbound export-licence requests. An incoming request arrives on company letterhead by courier or secure fax; a compliance specialist walks over to the shared cabinet, pulls the vendor-country's export-restriction binder, phones the designated authority at the destination country's trade desk if the item is on the grey list, and dictates the triage outcome to a records clerk who types it into the licensing system. The team's current volume is about 8 requests per working day across 4 operators; the request documents are not scanned into any digital system before the triage decision and no timestamp exists in the licensing system before the records clerk's keystroke. The team's director wants a defensible baseline before we try to put a workflow in front of this, and has agreed to fund an observer for up to five days."

**Fixture B — the service-ticket pre-close cycle.**

> "Our tier-1 support workflow runs on a popular ticket-management SaaS that already instruments open-timestamp, first-response-timestamp, resolved-timestamp, and closed-timestamp on every ticket, plus internal state-transition events that fire when a ticket moves between agents. The team handles about 1,400 tickets a week across 18 agents. The sponsoring VP's question is specifically about cycle time — time-to-first-response against the published 1-hour SLA and time-to-resolved against the 24-hour SLA — not handling time inside the ticket. The past six months of ticket history are available through the SaaS's reporting API with no new instrumentation required. The agents have not been told a measurement is coming."

**Fixture C — the intermittent proposal-review task.**

> "Our mid-market sales desk reviews inbound RFP responses from vendors before the account executive forwards them to the prospect. The task is intermittent — anywhere from zero to five instances per operator per day, concentrated in the late afternoon — and the operators are remote across three time zones. The RFP review itself happens inside a document-collaboration tool whose audit log does not reliably capture the start-and-stop boundary we need; the operators sometimes open the document to glance, close it, and come back later. The sponsor has asked for a baseline and has given us three weeks of calendar time. The operators are willing to help and have prior art with lightweight self-reported collection from a previous workforce study."

**Fixture D — the brand-new cross-functional ask.**

> "Legal and finance have asked us to automate the drafting of a new quarterly disclosure-package summary that will be mandatory under a regulatory requirement landing next fiscal year. The task has NEVER been done manually at this organisation — the regulation is new, no team currently owns it, and the two SMEs with domain depth (one from corporate finance, one from legal) can only estimate what the manual version would take if we built it first and then measured it. The sponsor wants an initial baseline estimate in two weeks to inform the business case, with the explicit understanding that the real baseline cannot be measured retrospectively because no manual process exists."

## Steps

### 1. Pick a working directory

```bash
mkdir -p ~/labs/mod-111/lab-01
cd ~/labs/mod-111/lab-01
```

**Expected output.** `pwd` prints the path. Nothing else happens; this is a reading lab.

### 2. Draft the instrument-selection table

Open a new file and author the table BEFORE writing any defence paragraphs. The table has four rows (one per fixture) and five columns: fixture letter, chosen primary instrument, (optional) cross-check instrument, chapter-02 failure mode that a wrong pick would trigger, and the one-sentence routing rationale.

```bash
cat > instrument-selection.md <<'EOF'
# Instrument-selection table — four baseline fixtures

| Fixture | Primary instrument | Cross-check (optional) | Chapter-02 failure mode a wrong pick triggers | One-sentence rationale |
|---|---|---|---|---|
| A | <observation / diary / system-trace / SME-estimation> | <none / observation / diary / system-trace / SME-estimation> | <one failure mode from ch 02 "Failure modes"> | <one sentence> |
| B | <observation / diary / system-trace / SME-estimation> | <none / …> | <one failure mode> | <one sentence> |
| C | <observation / diary / system-trace / SME-estimation> | <none / …> | <one failure mode> | <one sentence> |
| D | <observation / diary / system-trace / SME-estimation> | <none / …> | <one failure mode> | <one sentence> |
EOF
```

**Expected output.** The file exists with the four placeholder rows. Do NOT fill in the instruments until you have read each fixture and defended the choice in your head against at least one alternative.

> **What to check.** Chapter 02's "Choosing between instruments" table pins each instrument to its primary use: observation → non-system-visible boundary plus discovery value; diary → remote / intermittent / cognitive-load; system trace → system-visible boundary plus cycle-time story; SME estimation → floor and sanity check, never primary if another is viable. Every row should pick the instrument whose primary-use description matches the fixture's shape, and the cross-check column (when populated) should pick an instrument whose weaknesses are different from the primary's.

### 3. Write a one-paragraph defence per fixture

For each fixture, write one paragraph (three to five sentences) defending the pick against AT LEAST ONE alternative. The paragraph must cite at least one concrete signal from the fixture's text and at least one named chapter-02 instrument subsection.

```bash
cat > defences.md <<'EOF'
# Instrument-choice defences

## Fixture A — one paragraph

<Paragraph. Which instrument. Which alternative it beats. Which signal in the fixture text pins the choice (system-visibility of the boundary, operator pool, time budget, stakeholder fidelity ask). Which chapter-02 "Failure modes" entry a wrong pick would trigger.>

## Fixture B — one paragraph

<Paragraph.>

## Fixture C — one paragraph

<Paragraph.>

## Fixture D — one paragraph

<Paragraph.>
EOF
```

**Expected output.** Four paragraphs, each citing a concrete phrase from the fixture ("no timestamp exists in the licensing system before the records clerk's keystroke", "the agents have not been told a measurement is coming", "intermittent — anywhere from zero to five instances per operator per day", "the task has NEVER been done manually at this organisation") and a named chapter-02 instrument subsection.

> **Checkpoint — the SME-estimation paragraph.** On fixture D, the paragraph must explicitly cite the one scenario chapter 02 names where SME estimation is legitimate as primary ("the workflow where no manual baseline exists because the task was never done manually") AND must name the two disciplines the chapter imposes on that case: (i) declare the absence explicitly on the baseline card and use SME estimation as an EXPLICIT FLOOR labelled as such, not as "the baseline", and (ii) commit to a re-measurement after the automation ships (the first quarterly review from chapter 07 revisits the number with a measured post-automation time per instance). If your fixture-D paragraph proposes using SME estimation without those two disciplines, re-read chapter 02's "When the baseline cannot be measured directly" section — the specialist who presents the SME-floor number as a measured baseline has fabricated the baseline in a way the quarterly review will surface.

### 4. Write the reflection on which chapter-02 failure mode each wrong pick would trigger

Chapter 02's "Failure modes" section names six concrete failure modes — "we measured one afternoon, it was unusually slow, the baseline is now too generous"; "Hawthorne effect inflating diary or observation numbers"; "self-report bias: 'I remember it taking an hour — the trace says 14 minutes'"; "'time at desk' conflated with 'time on task'"; "cycle time vs handling time confusion"; and "convenience sampling — only the SMEs, not the new-hires". For each fixture, write ONE sentence naming which failure mode a wrong instrument pick would land the specialist in. On fixture D, name the "SME estimation as primary when another instrument was viable" variant that chapter 02's "Manager / SME estimation" subsection names as the "tell that the specialist did not want to do the work".

```bash
cat >> defences.md <<'EOF'

## Reflection — which failure mode a wrong instrument pick lands in

- **Fixture A** — the chapter-02 failure mode a wrong pick lands in: <one sentence quoting the failure mode's own phrasing>.
- **Fixture B** — the chapter-02 failure mode a wrong pick lands in: <one sentence>.
- **Fixture C** — the chapter-02 failure mode a wrong pick lands in: <one sentence>.
- **Fixture D** — the chapter-02 failure mode a wrong pick lands in: <one sentence — note that on D the failure mode is specifically "SME estimation would be legitimately primary here; picking observation or diary against a task that was never done manually produces an inflated or deflated number against no comparator, and the specialist's credibility compounds poorly across the first two quarterly reviews">.
EOF
```

**Expected output.** Four populated bullets, each pairing a fixture to one of the chapter-02 failure modes. State the mapping in the fixture's own terms, not a generic "wrong instrument".

### 5. Commit the captured artefacts

```bash
cd ~/desk/workflow-specialist-desk   # or wherever your desk repo lives
mkdir -p mod-111/02-baseline/lab-01
cp ~/labs/mod-111/lab-01/instrument-selection.md \
   ~/labs/mod-111/lab-01/defences.md \
   mod-111/02-baseline/lab-01/

git add mod-111/02-baseline/lab-01/
git commit -m "Capture mod-111 lab 01 instrument-selection reflex"
```

**Expected output.** `git log -1 --stat` shows two committed files.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] The instrument-selection table has four populated rows. No `<placeholder>` strings remain.
- [ ] Each row names the primary instrument (observation / diary / system-trace / SME-estimation) and the chapter-02 failure mode a wrong pick would trigger.
- [ ] Each fixture has a one-paragraph defence citing a concrete phrase from the fixture text, a named chapter-02 instrument subsection, and at least one alternative instrument the pick was defended against.
- [ ] Fixture D's defence explicitly cites "the workflow where no manual baseline exists because the task was never done manually" from chapter 02 AND names the two disciplines the chapter imposes on that case (explicit-floor labelling, committed re-measurement at first quarterly review).
- [ ] The reflection names, for each fixture, which chapter-02 failure mode a wrong instrument pick would land in — in the failure mode's own terms, not "wrong instrument".
- [ ] You can state, in one sentence per fixture, why the instrument is correct without opening chapter 02 again.

## The instrument key — do not read until you have completed steps 2–4

<details>
<summary>Click to reveal</summary>

- **Fixture A → Observation (primary).** The boundary is NOT system-visible — the request arrives on letterhead by courier, the triage decision is made via a paper binder and a phone call, no timestamp exists in the licensing system before the records clerk's keystroke. Chapter 02's "Time-and-motion observation" subsection names this as its canonical fit ("the right primary instrument when the task boundary is NOT system-visible — the operator reads a paper form, makes a phone call, walks over to another desk"). The director has funded an observer for up to five days, which matches the observation instrument's 20–40 instances across 5–10 sessions typical sample size (8 requests/day × 5 days × 4 operators would produce roughly 160 observable instances, more than enough). The Hawthorne effect is a real risk and the specialist discloses it on the baseline card; chapter 02 notes that observation's cross-check is usually a system trace, which here is unavailable, so the specialist softens Hawthorne by observing across more days rather than concentrating it. A wrong pick to system-trace would trigger the "cycle time vs handling time confusion" failure mode because the licensing-system timestamp arrives AFTER the triage decision and misses the entire manual process; a wrong pick to SME estimation would trigger the "tell that the specialist did not want to do the work" failure the chapter names on that instrument.
- **Fixture B → System-log trace (primary).** The boundary IS system-visible — open-timestamp, first-response-timestamp, resolved-timestamp, closed-timestamp are already instrumented in the SaaS, six months of history are available through the reporting API, and the agents have not been told a measurement is coming (so no Hawthorne effect). Chapter 02's "System log trace" subsection names exactly this fit ("the right primary instrument when the task boundary is cleanly system-visible, when the stakeholder cares about cycle time rather than handling time, when the organisation already has the timestamps"). The sponsoring VP's question is specifically about cycle time against the published SLAs, which is the system trace's strength. The handling-time weakness is acknowledged but not relevant here because the sponsor's question is about cycle time. A wrong pick to observation would be expensive overkill at 1,400 tickets/week across 18 agents and would introduce Hawthorne contamination the chapter names explicitly; a wrong pick to diary would introduce self-report bias on short-duration instances where system timestamps are objective; a wrong pick to SME estimation would be the "tell" failure.
- **Fixture C → Diary study (primary).** The task is intermittent ("zero to five instances per operator per day, concentrated in the late afternoon") and the operators are remote across three time zones, which chapter 02's "Diary study / self-report" subsection names as the instrument's canonical fit ("the right primary instrument when observation is impractical — remote operators, intermittent tasks, politically sensitive observation"). The document-collaboration tool's audit log does NOT reliably capture the start-and-stop boundary, which rules out system trace (the boundary is not reliably system-visible even though it looks digital at first glance — the operators open the document to glance and close it, which the audit log cannot distinguish from a real review). The three-week calendar window and the operators' prior art with lightweight self-reported collection match diary's 2–3 week typical window. The self-report bias on short-duration instances is disclosed on the baseline card. A wrong pick to observation would be impractical (an observer cannot wait all day for the next instance) and would compound Hawthorne risk on remote operators; a wrong pick to system trace would silently miss the operators' glance-then-come-back-later pattern and treat glance-time and real-review-time as indistinguishable; a wrong pick to SME estimation would be the "tell" failure.
- **Fixture D → SME estimation (primary), but with the two chapter-02 disciplines applied.** This is the one case chapter 02 names where SME estimation is legitimately primary: "the workflow is new. The task the automation addresses was never done at the organisation — nobody was triaging incoming competitive-intelligence emails because nobody had the budget for a person to do it, and the workflow is being proposed precisely to make the task economically feasible". Fixture D is structurally the same shape — the regulation is new, no team currently owns the task, and the two SMEs with domain depth can only estimate. The two disciplines chapter 02 imposes on this case are (i) declare the absence explicitly on the baseline card and label the SME number as an EXPLICIT FLOOR — "SME-floor estimate: X–Y minutes per instance, triangulated from two domain experts; not a measured baseline" is defensible, "Baseline: Z minutes per instance" is not, because no baseline was measured — and (ii) commit to a re-measurement after the automation ships, with the first quarterly review from chapter 07 revisiting the number with a MEASURED post-automation time per instance plus the admission that the pre-automation number was an SME-floor estimate. The specialist watches for the drift ("the SME-floor estimate silently becoming 'the baseline' in later artefacts") and corrects it each time. A wrong pick to observation or diary here would be fabricating the manual process to measure it (asking an operator to do something no operator has ever done) and would produce a Hawthorne-saturated onboarding-time measurement, not a baseline; the chapter's framing is that "a specialist who shipped one impressive ROI story built on an invented baseline, and then failed to ship a comparable ROI story on the next workflow, loses the stakeholder's trust for the entire programme".

</details>

## Where this lab fits

- **Feeds** chapter 02's "Four measurement instruments" and "When the baseline cannot be measured directly" sections — the four fixtures are the shape of every baseline-instrument-choice conversation the specialist walks into in the first quarter of running ROI measurements.
- **Primes** [exercise 01](../exercises/exercise-01-baseline-and-post-automation-time-measurement-drill.md) — exercise 01 step 2 asks the learner to "pick ONE instrument from the four in chapter 02 and defend the choice in `methodology-note.md`" against the specific task they chose; this lab builds that reflex on four fixtures first, under forty-five minutes, so exercise 01's picking step takes two minutes rather than twenty.
- **Does not duplicate** exercise 01 (which walks the FULL baseline AND post-automation measurement end-to-end on one task with a 30+ observation sample, a filled baseline card, a filled post-automation card, a measurement log CSV, and a three-category decomposition), exercise 02 (business case), exercise 03 (OKR / KPI alignment), exercise 04 (benchmark critical read), or exercise 05 (quarterly review authoring). This lab is the 45-minute reading drill that primes exercise 01's instrument step.
- **Links forward to** [lab 02](lab-02-decompose-three-post-automation-fixtures-into-saved-shifted-disappeared.md) — once the instrument reflex produces a credible baseline, the natural next question is "how do I classify the three categories of time change on the post-automation card", which lab 02 answers hands-on.

## Stretch (optional)

- **Author a fifth fixture that sits ambiguously between two instruments.** Write one task that could reasonably route to either diary OR system trace (a remote-team task whose SaaS has partial but unreliable timestamps), or to either observation OR diary (a shared-office task with willing operators but a politically sensitive observer dynamic). Defend your pick in a paragraph. This is the shape of most real instrument decisions — the four above are intentionally clean.
- **For each fixture, name the cross-check instrument chapter 02 would recommend** (e.g., observation primary with a diary cross-check, system trace primary with a short observation cross-check to spot-check handling time against wall-clock). Chapter 02 notes "the specialist picks ONE primary instrument and optionally a second as a cross-check; mixing three or four produces an unresolvable baseline whose numbers no longer agree with each other and whose confounders no longer compose". The cross-check is cheap and the specialist uses it to validate the primary; naming the cross-check pair sharpens the primary pick.
- **Pre-draft the "known limitations" section of the baseline card** for each fixture — the one-paragraph plain-language block that chapter 02's baseline card skeleton names. What this baseline will NOT support (handling-time on a cycle-time trace; new-hire cohort on a seasoned-only diary sample; the particular tail cases the window excluded). The limitations paragraph is where the specialist's credibility compounds; drafting four of them in forty-five minutes builds the habit.
- **Map the four fixtures against the "task boundary is a contract" section of chapter 02.** For each fixture, write the start sentence and the stop sentence the baseline card would carry — the one-sentence declaration that the post-automation card from chapter 03 will co-sign. If the start / stop sentence requires more than one sentence to defend, the boundary has not been chosen yet. This is a sanity check on the instrument pick — if the system trace's timestamps do not line up with the start / stop sentences, the pick is wrong.
