# Lab 01 — Route three documentation fixtures to SOP, runbook, or playbook

**Duration:** 45 minutes.

**Pairs with:** chapter [02](../02-the-sop-users-actually-read.md) (the SOP), chapter [03](../03-the-runbook-the-operator-opens-when-it-breaks.md) (the runbook), chapter [04](../04-the-playbook-override-escalate-retire.md) (the playbook).

**Objective.** Build the AUDIENCE-FIRST READING REFLEX before exercise 01 asks the specialist to author full SOP / runbook / playbook documents end-to-end. The three artefacts share a workflow but have three different readers, three different physical homes, and three different structures; collapsing them into one document is the module's single most common failure mode (the "42-page Confluence page" from chapter 01). This lab trains the reflex that recognises the collapse in somebody else's document before it shows up in the specialist's own.

**Prerequisites.** Read chapters 02, 03, and 04. Have the three chapters open in the browser or editor so you can cite section names in your defence. Know the composite vendor-invoice-triage workflow those chapters use.

## Steps

### 1. Set up the workbench (3 min)

Create a working file `lab-01-worked.md` in your personal notes directory. At the top, write a one-line reminder of the three audiences and three artefacts:

- END USER → SOP → fixed seven-section template, one click from the trigger, PULL target.
- OPERATOR / ON-CALL → runbook → symptom-indexed triage with five columns, lives in operator surfaces.
- SPECIALIST + SPONSOR (and USER for the OVERRIDE and ESCALATE sections) → playbook → three verbs, one to three pages total, retirement criteria PUBLISHED at ship time.

You will cite this reminder when you defend each routing decision.

### 2. Read fixture A (4 min)

Fixture A, verbatim, is a twelve-section wiki page a specialist sent to their launch cohort a week after shipping a customer-support-first-draft workflow:

```
# customer-support-first-draft — operations guide v1.0

## 1. Background
Rolled out on {{date}}. Sponsor: VP Customer Success. Business case lives at {{link}}.

## 2. Architecture overview
The workflow reads inbound tickets from Zendesk, drafts a reply via {{provider}},
posts the draft as an internal comment, and updates a custom field with
`workflow_confidence`.

## 3. Prerequisites
- Zendesk role `agent` or higher.
- Approved for the pilot cohort in {{identity-system}}.

## 4. How to invoke
Open the ticket. Click the "Draft with AI" button in the right-hand sidebar.
Wait ~30 seconds. The internal comment appears. Review the draft. Edit as
needed. Send as normal.

## 5. What good output looks like
Example draft (anonymised) …

## 6. What bad output looks like
- Hallucinated product name from the model.
- Wrong language if the ticket is bilingual.
- Confidently wrong on ticket types outside the pilot scope.

## 7. Operator triage — provider 5xx
First: check {{status-page}}. Second: flip `fallback-model.enabled=true`.
Escalate to platform-ops if the status page is green.

## 8. Operator triage — provider 429
Reduce concurrency to 5 via {{flag}}. File quota increase at {{support}}.
Escalate to specialist if backlog grows for > 30 min.

## 9. Operator triage — auth failure
Verify credential in secret manager. Rotate per platform runbook.
Escalate to platform-ops.

## 10. Override the workflow
Users can click "Skip AI draft" on the ticket. The override is logged with
a reason tag chosen from: `ambiguous-input`, `high-stakes-outlier`,
`policy-exempt-case`, `known-workflow-gap`, `other-see-note`.

## 11. Escalation
First-line reviewer: `@cs-senior-queue`. Senior reviewer: `@cs-manager`.
Exception queue: `#cs-exceptions`. SLA: 4h, 24h, per-policy respectively.

## 12. When to retire
We'll revisit at the next quarterly review.
```

In your working file, answer:

- Which SECTIONS of fixture A belong in the SOP? Which in the runbook? Which in the playbook? Enumerate by section number.
- Which specific chapter-01 FAILURE MODE does fixture A fire (the 42-page Confluence page, the merged user-and-operator document, the missing playbook, or the invocation-volume-as-adoption failure)?

### 3. Defend fixture A's routing in one paragraph (4 min)

Write one paragraph (≤ 150 words) that:

- NAMES the chapter 01 failure mode fixture A instances (the merged user-and-operator document from chapter 03's "Motivation" section).
- CITES the specific signals in fixture A that make it the wrong artefact for every audience — operator at 3am cannot reach the triage rows past six sections of SOP content (chapter 03's "merged user-and-operator document" composite); end user looking at section 7 at the moment of invocation is being shown triage content that will degrade their trust in the workflow unnecessarily (chapter 02's "section 6 is the single most protective section" logic inverted — bad-output guidance for the user should be in the SOP's section 6, not in a shared triage table with an operator audience).
- NAMES chapter 04's "RETIREMENT criteria PUBLISHED" rule and points at fixture A section 12 as an UNPUBLISHED criterion ("we'll revisit"), which the chapter is explicit is NOT a criterion.

### 4. Read fixture B (4 min)

Fixture B is a one-page document a specialist drafted BEFORE shipping a vendor-invoice-triage workflow, labelled "SOP":

```
# SOP — vendor-invoice-triage

**Owner:** finance-automation team (DL: finance-automation@{{org}})
**Version:** latest
**Last reviewed:** quarterly

When the on-call engineer sees provider 5xx cluster (> 5 in 10m), likely
cause is a provider incident or overload. First action: check
{{provider-status-url}}. Second action: flip `fallback-model.enabled=true`.
Escalate to platform-ops if the status page is green.

When the on-call engineer sees provider 429 rate limit, likely cause is
quota exhausted. First action: reduce concurrency. Second action: file
quota increase. Escalate to specialist if backlog > 30 min drain.

Observability pointers:
- Trace dashboard: {{dashboard-url}}
- Cost tile: {{cost-url}}
- Eval harness: {{eval-url}}

Mitigation ladder:
1. Retry.
2. Degrade to fallback model.
3. Disable workflow.
4. Fail-open on disable.
```

In your working file, answer:

- Is fixture B actually an SOP? If not, what is it?
- Which chapter-02 anti-patterns does fixture B fire? Enumerate by name.
- Which chapter-03 anti-patterns does fixture B fire? Enumerate by name.

### 5. Defend fixture B's routing in one paragraph (4 min)

Write one paragraph (≤ 150 words) that:

- NAMES fixture B as a RUNBOOK mis-labelled as an SOP.
- CITES chapter 02's "no named owner" anti-pattern (fixture B names a team address, not a person; chapter 02's "A named person on the SOP is the single most load-bearing credibility signal" rule), the "no review cadence" anti-pattern (fixture B says "quarterly" rather than a DATE), the "no version number, or a version number that does not match the mod-110 release tag" anti-pattern (fixture B says "latest"), the "missing section 6" anti-pattern (there is no user-facing failure-mode guidance — the failure-mode content is operator-facing 5xx / 429 triage), and the structural problem that fixture B is written in OPERATOR voice for an OPERATOR audience.
- CITES chapter 03 — fixture B is a runbook (symptom-indexed triage, mitigation ladder, observability pointers) that is content-correct but lives at the wrong label; the on-call engineer looking for it under "SOP" will not find it, and the end user who opens the "SOP" at the moment of invocation is being shown triage content that is actively confusing.

### 6. Read fixture C (4 min)

Fixture C is a three-row log a specialist dropped into Slack after a quarterly review, meant to capture the current override-escalate-retire discipline:

```
Decisions from the Q3 review on vendor-invoice-triage v2.3:

1. Analysts can "skip the workflow" when the invoice looks weird. Some examples
   from the last quarter: foreign-currency invoices, invoices from vendors
   added this quarter, invoices with multi-line vendor names, invoices above
   $25k. The specialist will review the override list monthly.

2. If an analyst thinks the workflow's draft is wrong, they can either edit
   it (preferred) or send it to the senior analyst queue. We haven't decided
   what SLA the senior queue has.

3. If this workflow stops making money, we'll retire it. The sponsor and I
   agreed on this verbally at Q2 review but we haven't written down the
   threshold.
```

In your working file, answer:

- Is fixture C a playbook? If so, which of the three verbs (OVERRIDE, ESCALATE, RETIRE) is each numbered item addressing?
- Which chapter-04 anti-patterns does fixture C fire? Enumerate by name.
- For the RETIRE item specifically — does fixture C's "we'll retire it" statement satisfy chapter 04's DECLARE / REVISE / OBEY rule? Why or why not?

### 7. Defend fixture C's routing in one paragraph (4 min)

Write one paragraph (≤ 150 words) that:

- NAMES fixture C as a partial playbook — three items addressing the three verbs — that fails chapter 04's quality bar on every one.
- CITES the chapter 04 anti-patterns: **"Override log in an un-grep-able mailbox"** (free-text examples with no CONTROLLED VOCABULARY — fixture C lists four example situations but does not install the five-tag vocabulary chapter 04 installs); **"Escalation ladder that points only to the specialist"** (fixture C names one rung — the senior analyst queue — but no SLA, no rung 2, no rung 3 for the compliance-flagged case; the specialist is implicitly the fallback, which is the single-point-of-failure anti-pattern); **"Retirement criteria that live only in the sponsor's head"** (fixture C explicitly admits the threshold is not written — a verbal agreement at Q2 is not a published criterion).
- NAMES chapter 04's DECLARE / REVISE / OBEY rule: fixture C's "we'll retire it when it stops making money" is a CONVERSATION-OPENER, not a criterion; the DECLARE move should have landed at the workflow's SHIP point and produced a specific numeric threshold with a specific measurement window.

### 8. The cross-fixture synthesis (8 min)

Write one short paragraph (≤ 200 words) that:

- LINES UP the three fixtures against the three documentation surfaces from chapter 01: fixture A is the MERGED document that tries to be SOP + runbook + playbook and fails all three (chapter 03 failure mode #1); fixture B is a RUNBOOK labelled as SOP and failing chapter 02's authoring discipline (chapter 02's "no named owner", "no review cadence", "no version number", and "missing section 6" anti-patterns); fixture C is a PARTIAL playbook that fails chapter 04's quality bar on all three verbs.
- NAMES the common mechanism: each fixture confused the AUDIENCE of its artefact. Fixture A confused "everyone" for "nobody"; fixture B confused "end user" with "operator"; fixture C confused "informal Slack note after a review" with "the published playbook that OBEYS at trigger time". The remedy in every case is the chapter 02 "Who this SOP is for" discipline generalised: name the audience first, let the structure follow.
- NAMES the single next action the specialist would take for each fixture to repair it: fixture A → split into three documents and retire the merged page; fixture B → re-label as runbook, add a named owner and release-tag version, move to operator surfaces (chapter 03's "alert payload, ops Slack pin, PagerDuty metadata, dashboard annotation"), and author a SEPARATE SOP; fixture C → convert to a chapter-04-shape playbook with a controlled override vocabulary, a pre-declared escalation ladder with SLAs per rung, and a published numeric retirement threshold with a measurement window.

### 9. Expected output (self-check) (6 min)

Open `lab-01-worked.md` and verify your working file has:

- One routing decision per fixture (which sections go where).
- One failure-mode citation per fixture, naming the specific chapter 01 / 02 / 03 / 04 anti-patterns by their chapter-names rather than paraphrasing.
- One ≤150-word defence paragraph per fixture that cites sections of the actual chapters.
- One ≤200-word synthesis paragraph.
- At least ONE `<!-- needs-research: ... -->` marker on any fixture claim you could not verify from the chapter text alone (the chapters do not name an explicit SLA for the fail-open-on-disable rung and do not specify a numeric retirement threshold for vendor-invoice-triage beyond the chapter 04 worked example's `$50,000` figure — if you reached for numbers from either, flag the research item).

### 10. Checkpoint (8 min)

Pick ONE of your three defence paragraphs — the one you found hardest to write — and re-read the specific chapter section you cited. If the paragraph would not survive a careful read by the chapter's author ("would this specialist read my paragraph and say I am citing them correctly?"), rewrite it until it does. The three-fixture reflex is cheap; the specialist's credibility on the first real SOP / runbook / playbook pair is what the reflex protects.

Then in `lab-01-worked.md`, write one two-sentence META-REFLECTION: which of the three fixtures did you find easiest to route, and which was hardest? The easy one is often the one whose anti-pattern the specialist has seen in their own drafts and already recognised; the hard one is the chapter-01 failure mode the specialist's own first drafts are MOST likely to produce. Carry that META-REFLECTION into exercise 01's full authoring drill.

## Checkpoint criteria (specialist self-check before moving on)

- You can NAME, without re-reading the chapters, the three audiences and three artefacts from chapter 01.
- You can CITE at least one chapter 02 anti-pattern by name, one chapter 03 anti-pattern by name, and one chapter 04 anti-pattern by name.
- You can state the DECLARE / REVISE / OBEY rule in one sentence and point at the retirement cascade's two mod-109-anchored load-bearing steps (identity revocation per mod-109 ch 04; policy-card archival per mod-109 ch 03).
- Your defence paragraphs read like the chapter author would recognise them as faithful citations rather than paraphrased reframings — the chapter-06 "acknowledge in the objector's own words" discipline applied to the chapters themselves.

## How this lab connects

- Pairs with [exercise-01](../exercises/exercise-01-sop-runbook-and-playbook-authoring-drill.md) — this lab builds the routing reflex before the exercise asks you to AUTHOR the three documents end-to-end. The exercise assumes you already know which content goes where; this lab is where you practise that reflex on three deliberately-broken fixtures before you need it on your own first draft.
- Pairs with the chapter 05 `../05-demo-quick-start-and-office-hours.md` loop — the office-hours log's "question asked twice" trigger produces SOP revisions, which need the same audience-first discipline this lab installs on the initial authoring.
