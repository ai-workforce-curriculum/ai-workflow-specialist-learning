# Lab 03 — Governance-gate triage on three toy workflows

**Estimated effort:** 50 minutes · **Output:** a three-row trigger table (one row per workflow, four columns one per trigger family), a routing decision per workflow (`ai-governance-analyst`, `ai-risk-engineer`, both, or none), one triage memo for a workflow that DID cross a trigger plus one "no trigger crossed" memo for a workflow that did NOT, a committed checkpoint in your desk repo

## Objective

Chapter 05 names the specialist's altitude-four job as three verbs — RECOGNISE the trigger, ROUTE to the right peer, ARTEFACT-PACK the handoff — on four trigger families: impact-assessment threshold, systemic-risk GPAI involvement, cross-border data flow, and protected-class decision surface. The chapter is explicit that the specialist does NOT author the DPIA, the FRIA, the Colorado AI Act impact assessment, or any statute interpretation; the authoring lives with `ai-governance-analyst` (lower, level 15) on the documentation side and `ai-risk-engineer` (peer, level 25) on the harm-modelling side, with the protected-class trigger being the ONE case where the specialist routes to both roles by default.

The chapter is also explicit that routing without an artefact pack is noise, and that writing a "no trigger crossed" memo when the decision is to NOT route is a required auditability artefact — not optional paperwork. The failure mode is the specialist who ships a workflow unilaterally and leaves no record of the reasoning; six months later a regulator or legal review asks why the workflow was not routed, and no one can reconstruct the decision.

This lab builds the triage reflex on three toy workflows. Three fixtures, each engineered to cross a specific pattern of triggers — one crosses two triggers (impact-assessment + cross-border), one crosses the protected-class trigger with the dual-route exception, and one crosses NO trigger and needs the "no trigger crossed" memo. The drill is to walk each fixture through the four trigger families, make the routing decision, and author one full artefact pack and one "no trigger crossed" memo at chapter-05 shape.

## Why walk the four triggers by hand

When exercise 04 drills five full-length governance-gate scenarios each with a full artefact pack, the specialist loses the ability to defend WHY a trigger did or did not cross. "This is high-risk under the EU AI Act" is not a defensible claim unless the specialist can cite Annex III's category and name which signal from the workflow description matches. "This workflow's output informs a hiring-rank decision used by a human recruiter — matches Annex III's employment category per chapter 05 trigger 1; the workflow's provider endpoint is in Azure OpenAI East US and the data subjects are EU employees — matches chapter 05 trigger 3 (cross-border flow); the dual decision is routed to `ai-governance-analyst` on paperwork and `ai-risk-engineer` on harm modelling because trigger 4 (protected-class decision) is independently crossed" is defensible.

Walking three fixtures through the four triggers in forty-five minutes builds the vocabulary chapter 05's trigger-family sections and chapter 07's "Red flags" list both assume. The lab is the primitive; exercise 04 is the full session.

## Prerequisites

- Chapter 05 (specifically "The four trigger families", "Trigger 4 — Protected-class decision surface", "The triage decision", "The handoff artefact pack", and "What good routing looks like — and what bad routing looks like") read at least once.
- Chapter 07 (specifically "Red flags — handoffs the specialist MUST route") read at least once.
- A desk repo you can commit to.
- A text editor you can open short files in.

No API keys, no cloud accounts, no code. This lab is markdown, a table, and two memos.

## The three toy workflows

Three fixtures. Each is a one-paragraph description of a workflow a stakeholder is proposing to ship next quarter. Each is engineered to cross a specific pattern of triggers; the drill is to recognise which, route it, and artefact-pack the handoff.

**Fixture A — EU recruitment-screen assistant for a US-headquartered employer.**

> "Our Dublin-based talent-acquisition team wants to pilot an AI-assisted résumé-screening workflow for externally-facing engineering roles across the EU business units (Dublin, Munich, Amsterdam, Warsaw). The workflow takes a candidate résumé and the job description, produces a structured fit score (1-5) and a one-paragraph summary of relevant experience, and surfaces it to the recruiter in Greenhouse. The recruiter uses the score and summary as one input into the shortlist decision — they also run their own review and the final decision is theirs. Expected volume: approximately 400 candidate reviews per week across the four offices at steady state. Model: Azure OpenAI GPT-4-class in East US (the only region our procurement team has a contract for right now). Trace store: LangSmith on the US cloud. No fine-tuning; the model is used zero-shot with a prompt template. Candidates include EU data subjects; the résumé may contain names, addresses, work-authorisation status, and in some cases health or protected-characteristic information volunteered by the candidate."

**Fixture B — US internal engineering documentation summariser.**

> "The platform engineering team wants a lightweight 'ask our docs' assistant for internal use only. Users (platform engineers, SREs) type a question; the workflow retrieves from a curated internal knowledge base of about 2,000 Markdown documents covering our platform runbooks, architecture decisions, and on-call playbooks, synthesises an answer, and cites the source documents. Expected volume: 50-100 queries per day. Model: Anthropic Claude on the US cloud (standard DPA, no BAA needed because no PHI). Trace store: Langfuse self-hosted in the US. The documents are entirely internal engineering content — no customer data, no employee personal data, no regulated-industry data. The workflow has no write-capable tools; it only retrieves and synthesises. Users are all employees under existing acceptable-use policies. No downstream human decisions about people flow through the output."

**Fixture C — US hospital shift-handover summariser.**

> "Our US hospital network is piloting a shift-handover summarisation workflow for the ICU nursing staff. At the end of each 12-hour shift, the outgoing nurse dictates (or types) a free-text summary of each patient's status, pending orders, and items to watch; the workflow produces a structured hand-off note (vital-sign trends, open orders, flags) that the incoming nurse reads on a tablet at the bedside. The hand-off note is one input the incoming nurse reads alongside the chart; clinical decisions remain the nurse's. Expected volume: approximately 300 patients across our six ICUs, so roughly 600 hand-offs per 24 hours. Model: a HIPAA-covered Azure OpenAI deployment in East US 2 under a signed BAA; no data leaves the US. Trace store: Azure Application Insights in East US 2 under the same BAA. Model: GPT-4-class, not on the EU Commission's systemic-risk list at time of writing. Input and output contain PHI (patient names, vital signs, orders, free-text clinical narrative)."

## Steps

### 1. Pick a working directory and open the trigger table template

Copy the template below. Do NOT fill it in yet — read all three fixtures twice first, then fill the table in one sitting.

```bash
mkdir -p ~/labs/mod-109/lab-03
cd ~/labs/mod-109/lab-03

cat > triggers.md <<'EOF'
# mod-109 lab 03 — Governance-gate trigger walk

Three toy workflows × four trigger families from chapter 05. For each cell,
write **CROSSED** or **NOT CROSSED** plus one short clause (max ~15 words)
citing the specific signal from the fixture that pinned the decision.

| Workflow | T1: Impact-assessment threshold | T2: Systemic-risk GPAI | T3: Cross-border data flow | T4: Protected-class decision |
|---|---|---|---|---|
| A — EU recruitment-screen | <CROSSED / NOT CROSSED + signal> | <CROSSED / NOT CROSSED + signal> | <CROSSED / NOT CROSSED + signal> | <CROSSED / NOT CROSSED + signal> |
| B — Internal docs summariser | <CROSSED / NOT CROSSED + signal> | <CROSSED / NOT CROSSED + signal> | <CROSSED / NOT CROSSED + signal> | <CROSSED / NOT CROSSED + signal> |
| C — Hospital shift handover | <CROSSED / NOT CROSSED + signal> | <CROSSED / NOT CROSSED + signal> | <CROSSED / NOT CROSSED + signal> | <CROSSED / NOT CROSSED + signal> |

## Routing decision per workflow

- Workflow A — route to: <ai-governance-analyst / ai-risk-engineer / both / neither> because <one sentence>.
- Workflow B — route to: <ai-governance-analyst / ai-risk-engineer / both / neither> because <one sentence>.
- Workflow C — route to: <ai-governance-analyst / ai-risk-engineer / both / neither> because <one sentence>.
EOF
```

**Expected output.** `triggers.md` exists and contains the template placeholders — no content yet.

### 2. Read each fixture twice

Open the three fixtures in this document in a second window. Read Fixture A twice, then Fixture B twice, then Fixture C twice. On each second pass, note (in your head or on paper) which of the four triggers each fixture crosses.

Reader hints without spoilers:

- Every fixture mentions at least one of the four trigger families chapter 05 catalogues. One fixture crosses TWO triggers; one crosses ONE with the dual-route exception; one crosses ZERO.
- Every fixture also mentions at least one detail that would pull you to a wrong routing on a careless read — a region pin, a model choice, a downstream-decision shape, a data classification. Weight the chapter-05 signals over the misleading surface details.

**Expected output.** You can summarise each fixture's trigger pattern back in one sentence without re-reading. If you cannot, read it a third time.

### 3. Fill in the three-row trigger table

For each (workflow, trigger) cell, commit to CROSSED or NOT CROSSED plus one short clause citing the specific signal from the fixture. Chapter 05's trigger-family vocabulary is the right phrasing — "EU Annex III employment category", "protected-class decision surface (hiring)", "EU-to-US cross-border flow", "systemic-risk GPAI list check", "no cross-border flow — EU subjects processed in East US".

**Expected output.** 12 populated cells, each with a verdict and a signal clause. Three populated routing-decision lines at the bottom.

### 4. Write the triage memo for the workflow that crossed the most triggers

Chapter 05's "The handoff artefact pack" section names seven items the specialist delivers when routing a governance gate — workflow identity card, the specific trigger that crossed, representative inputs and outputs (redacted), downstream decision with affected-population estimate, current guardrail stack and data-handling policy card, the specific unanswered question, and the decision deadline with interim risk envelope.

Author the triage memo for the workflow that crossed the most triggers. Use the chapter-05 shape; invent plausible details where the fixture is silent (model version, residency pin, retention windows); mark anything you cannot responsibly invent with `TBD` plus a named owner.

```bash
cat > triage-memo.md <<'EOF'
# Triage memo — <workflow letter and one-line label>

Routing: <ai-governance-analyst / ai-risk-engineer / both>
Trigger(s) crossed: <list from the table>

## 1. Workflow identity card

- `workflow_id`: <plausible invented ID>
- Stakeholder owner: <role, not person — e.g. "Director, EU Talent Acquisition (TBD specific name)">
- Use case (one line): <...>
- Model and provider: <...>
- Data classification: <public / internal / confidential / restricted>
- Volume: <invocations per day or week — one order-of-magnitude figure>

## 2. The specific trigger(s) that crossed

<For each crossed trigger, one bullet. Quote the signal from the fixture that pinned the decision and the chapter-05 trigger-family name. Where regulatory interpretation is honestly uncertain, add a `needs-research` marker: for example, "candidate screening in the EU — matches EU AI Act Annex III employment category per chapter 05 trigger 1; <!-- needs-research: confirm current Annex III enumeration at date of use --> I am not confident on whether a résumé-screening workflow whose output is advisory rather than decisive falls above or below the Annex III bar.">

## 3. Representative inputs and outputs (redacted)

<One short invented example of an input (a résumé stub, a de-identified clinical hand-off, a documentation query) and the corresponding output (a structured score + summary, a hand-off note structure, a synthesised answer). NO real PII; chapter 03 minimisation discipline applies to every artefact that travels to the governance partner.>

## 4. Downstream decision and affected-population estimate

- Downstream decision (one sentence): <who does what with the output>.
- Affected-population estimate: <order-of-magnitude figure plus jurisdiction>.

## 5. Current guardrail stack and data-handling policy card

- Chapter-02 layers: <Presidio allowlist, moderation vendor, schema validator, injection detector; fail-closed / fail-open per layer>.
- Chapter-03 card: residency pin, trace retention, HITL retention, do-not-log flag, DLP coverage.
- Chapter-04 identity: service principal name, scope list, vault reference, rotation cadence.

## 6. The specific unanswered question

<One sharp question. Chapter 05's "sharper the question, the shorter the triage cycle" discipline applies. Good: "Does this workflow qualify as a high-risk system under EU AI Act Annex III employment category when the output is advisory and the recruiter makes the final decision?" Bad: "Is this fine?">

## 7. Decision deadline and interim risk envelope

- Decision deadline: <date or relative — "by end of month", "before Q2 rollout">.
- Interim risk envelope: <paused / running on a lower-risk config / running on reduced population / running with heightened HITL sampling — name which and why>.
EOF
```

**Expected output.** A populated memo in the chapter-05 shape, with every section written. `TBD` plus a named owner is acceptable where the fixture is silent; a missing section is not.

### 5. Write the "no trigger crossed" memo for the workflow that crossed zero triggers

Chapter 05's "What good routing looks like" section names the "no trigger crossed" memo as a required auditability artefact when the decision is to NOT route. The chapter is explicit: "the specialist who writes the memo is not slowing the work down; the specialist is making the decision auditable". The memo cites each of the four triggers and defends why this workflow sits below each one in one sentence.

```bash
cat > no-trigger-memo.md <<'EOF'
# No trigger crossed — <workflow letter and one-line label>

Decision date: <today — invent a plausible date>
Decision maker: <role, not person>
Workflow identifier: <plausible invented ID>

## Scope

<One sentence summary of the workflow's purpose and consumer.>

## Trigger-by-trigger analysis

- **T1: Impact-assessment threshold.** NOT CROSSED because <one sentence quoting the fixture signal — e.g. "no human decision ABOUT a person is informed by the output; the workflow answers engineering queries for internal engineering consumers under existing acceptable-use policy">.
- **T2: Systemic-risk GPAI.** NOT CROSSED because <one sentence — e.g. "the model is not on the EU Commission's systemic-risk list at time of use <!-- needs-research: confirm the current list at date of use -->">.
- **T3: Cross-border data flow.** NOT CROSSED because <one sentence — e.g. "no personal data is processed; corpus and users are all US-resident internal engineering surface">.
- **T4: Protected-class decision surface.** NOT CROSSED because <one sentence — e.g. "no decision about a person is informed by the output on any of the seven surfaces (hiring, credit, housing, health care access, insurance, education, public benefits)">.

## Re-review triggers

<One paragraph of two or three sentences. Name at least two concrete changes that would re-open the trigger walk — a new write-capable tool, a new data source that includes personal data, a new consumer who uses the output to inform a decision about a person, an expansion to a jurisdiction with data-localisation requirements, or a switch to a frontier-model provider that may be added to the systemic-risk list. The point of this paragraph is that a future specialist reading this memo knows what change would invalidate the "no trigger crossed" verdict.>

## Sign-off

- Specialist: <role>
- Shared with (not sign-off, just FYI): `ai-governance-analyst` as audit-trail courtesy.
EOF
```

**Expected output.** A populated memo with every section written. The re-review triggers paragraph is NOT optional — it is the thing that makes the memo auditable later.

### 6. Commit the captured artefacts

```bash
cd ~/desk/workflow-specialist-desk   # or wherever your desk repo lives
mkdir -p mod-109/05-gate/lab-03
cp ~/labs/mod-109/lab-03/triggers.md \
   ~/labs/mod-109/lab-03/triage-memo.md \
   ~/labs/mod-109/lab-03/no-trigger-memo.md \
   mod-109/05-gate/lab-03/

git add mod-109/05-gate/lab-03/
git commit -m "Capture mod-109 lab 03 governance-gate triage drill"
```

**Expected output.** `git log -1 --stat` shows three committed files.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `triggers.md` has 12 populated cells and three routing-decision lines. No `<placeholder>` strings remain.
- [ ] Each cell carries a CROSSED / NOT CROSSED verdict plus a specific signal clause from the fixture — not a generic "regulatory concern".
- [ ] Workflow A's routing decision names `ai-governance-analyst` AND `ai-risk-engineer` (chapter 05's protected-class dual-route rule) and cites the specific chapter-05 trigger-4 language.
- [ ] `triage-memo.md` has all seven sections populated in the chapter-05 shape, including a sharp unanswered question and an interim risk envelope.
- [ ] `no-trigger-memo.md` cites each of the four triggers with a one-sentence defence and names at least two concrete changes that would re-open the trigger walk.
- [ ] You can state, in one sentence per workflow, which triggers crossed and why without opening the fixtures again.

## The trigger key — do not read until you have completed steps 2-5

<details>
<summary>Click to reveal</summary>

- **Workflow A — EU recruitment-screen assistant.** **T1 CROSSED** — the workflow informs a shortlist decision in recruitment (chapter 05 trigger 1 — EU AI Act Annex III employment category; the "output is advisory and the recruiter decides" argument does NOT make the trigger go away because the chapter is explicit that the "legal or similarly significant effect" test turns on the DECISION, not on the model's level of authority within it; the hint "the specialist errs on the side of routing" applies). **T2 NOT CROSSED** — the Azure OpenAI GPT-4-class model is not on the EU Commission's systemic-risk list at time of writing (confirm the list at date of use). **T3 CROSSED** — EU data subjects (Dublin, Munich, Amsterdam, Warsaw candidates) with the provider endpoint in Azure OpenAI East US and the trace store in US-cloud LangSmith is a straightforward EU-to-US cross-border flow (chapter 05 trigger 3; this is additionally a chapter 03 residency violation — the trace store and the provider region should be co-resident, and they are not). **T4 CROSSED** — recruitment is decision surface 1 on the seven-surface list; this is the dual-route case. **Routing: BOTH `ai-governance-analyst` AND `ai-risk-engineer`** (chapter 05 is explicit that the protected-class trigger is the one case where the specialist routes to both roles by default). This is the fixture for step 4's triage memo.
- **Workflow B — US internal engineering documentation summariser.** **T1 NOT CROSSED** — no human decision ABOUT a person is informed by the output; the consumer is an internal engineer asking an operational question. **T2 NOT CROSSED** — Anthropic Claude is not on the EU Commission's systemic-risk list at time of writing (confirm the list at date of use). **T3 NOT CROSSED** — no personal data is processed; both the corpus and the users are US-resident engineering surface. **T4 NOT CROSSED** — none of the seven protected-class decision surfaces apply. **Routing: NO TRIGGER CROSSED** — the specialist writes the "no trigger crossed" memo. This is the fixture for step 5's memo. The chapter-05 discipline is sharp here: the absence of a trigger is a defensible outcome ONLY if the specialist writes it down; silent shipping is the failure mode. Note the re-review triggers (addition of a write-capable tool; expansion of the corpus to include customer data; expansion of the consumer population beyond internal engineering under acceptable-use policy).
- **Workflow C — US hospital shift-handover summariser.** **T1 CROSSED** — the workflow's output informs clinical hand-off between two nurses about a specific patient; the nurses make clinical decisions informed by the summary. Chapter 05's trigger-1 catalogue includes essential services including health care access, and the organisation's own impact-assessment policy almost certainly treats clinical adjacency as a threshold crossing even in jurisdictions where regulatory law is less explicit. **T2 NOT CROSSED** — the fixture names the GPT-4-class model as not on the systemic-risk list at time of writing (confirm at date of use). **T3 NOT CROSSED** — the BAA-covered Azure OpenAI deployment is in US-East-2 and the trace store is in the same US region under the same BAA; no data leaves the US, so no EU-to-US flow applies. **T4 NOT CROSSED on the hiring-credit-housing-insurance-education-public-benefits axes; CROSSED on the health-care-access axis** — chapter 05 trigger 4 lists health care access as decision surface 4, and ICU clinical hand-off is clinical adjacency. The chapter is explicit that this is a dual-route — `ai-risk-engineer` on harm modelling (clinical safety) and `ai-governance-analyst` on HIPAA-adjacent paperwork. **Routing: BOTH `ai-governance-analyst` AND `ai-risk-engineer`**. (Stretch: author a second triage memo for workflow C to lock in the HIPAA-specific artefact additions — BAA counter-signature pointer, PHI minimisation pass on the trace surface, HITL review retention at the regulatory floor.)

Takeaway on the two fixtures that cross multiple triggers: chapter 05's "a workflow can trigger more than one family" paragraph names this explicitly. The specialist escalates each trigger separately and lets the governance partner collapse them downstream. Do NOT write a single memo covering four triggers at once; author one trigger-by-trigger line per crossed trigger in section 2 of the memo.

</details>

## Where this lab fits

- **Feeds** chapter 05's "The four trigger families" section — the trigger vocabulary is lived after you have walked three fixtures through the four-trigger walk, not just read the catalogue once.
- **Feeds** chapter 05's "What good routing looks like — and what bad routing looks like" section — the "no trigger crossed" memo is the chapter's named auditability artefact; drafting it on a toy fixture builds the muscle that writes it on a real workflow before the unilateral-shipping failure mode crosses.
- **Feeds** chapter 07's "Red flags — handoffs the specialist MUST route" section — fixtures A and C make the "protected-class decision surface with no governance route opened" red flag tangible before the red flag crosses in production.
- **Does not duplicate** [exercise 04](../exercises/exercise-04-governance-gate-routing-decision-drill.md), which drills the routing decision across five full scenarios (impact-assessment threshold, systemic-risk GPAI, cross-border flow, protected-class decision, platform security incident) and produces the full triage memo per scenario. This lab is the 45-minute trigger-walk primitive exercise 04 builds on.
- **Does not duplicate** [exercise 05](../exercises/exercise-05-owasp-llm-top-10-awareness-map-for-one-workflow.md) — the OWASP map walks a different lens (engineering risk) across the same workflow, with routing to `rag-engineer`, `agentic-ai-engineer`, `ai-eval-engineer`, and `agent-platform-engineer` in addition to the two lane boundaries this lab touches.
- **Links back to** [lab 01](lab-01-classify-four-defensibility-asks-across-the-four-control-altitudes.md)'s fixture D — the "bias and safety assessment" routing that lab 01 pinned to altitude 4 is the altitude this lab drills at primitive depth.
- **Links forward to** exercises 03, 04, and 05 — the three exercises that depend on this lab's trigger-walk reflex being lived once before they consume it.

## Stretch (optional)

- **Author the triage memo for workflow C** (in addition to the memo for workflow A you authored in step 4). Note the HIPAA-specific additions the memo picks up — BAA counter-signature pointer, PHI minimisation pass on the trace surface, HITL review retention at the regulatory floor rather than the chapter-03 default, do-not-log flag with a `PHI` entity set in the chapter-02 Presidio allowlist. The clinical-adjacency surface is a more sector-specific trigger pattern than the EU recruitment case; drafting both memos surfaces the chapter-05 discipline "most protected-class decisions also trigger the impact-assessment threshold" in two different jurisdictions.
- **Rewrite workflow B to flip ONE trigger.** Add one sentence that makes the fixture cross exactly one trigger — "the workflow is being expanded to answer employee HR-policy questions, with hyperlinks to the employee handbook and the ability to file a HR ticket on the user's behalf" would cross T4 (public-services-adjacent decision surface via HR benefits). Re-walk the table, re-route, and note which single sentence changed the altitude. This builds the editorial reflex for recognising a scope-creep sentence in a real stakeholder email before it ships.
- **Write the counter-case for workflow A's T1 routing.** For ten minutes, steel-man the strongest argument that the recruitment-screen workflow is NOT a high-risk system under EU AI Act Annex III employment category — "the output is advisory, the recruiter makes the final decision, the model never sees the protected-attribute fields, the EU AI Act's transparency obligations suffice". Then write the counter-paragraph citing chapter 05's "errs on the side of routing" discipline. Which signals did the steel-man paragraph have to ignore? This surfaces the exact sentences the specialist is most at risk of letting slide in a real design review.
- **Produce a one-sentence "escalation ping" the specialist would actually send.** Chapter 05's "What good routing looks like" section contrasts "hey can you look at this workflow when you get a chance" (bad) with the artefact-pack ticket (good). Write the one-sentence Slack / Jira summary the specialist would attach to workflow A's artefact-pack ticket — role of the recipient, trigger family, workflow identifier, decision deadline, link to the full memo. One sentence. This is the shape a governance partner picks up on Monday morning without needing a discovery call.
