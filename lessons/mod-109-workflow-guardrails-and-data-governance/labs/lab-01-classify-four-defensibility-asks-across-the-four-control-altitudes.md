# Lab 01 — Classify four "defensibility" asks across the four control altitudes

**Estimated effort:** 45 minutes · **Output:** a four-row altitude classification table, a one-paragraph defence per fixture, a reflection on which chapter-01 failure mode each mis-routing would trigger, a committed checkpoint in your desk repo

## Objective

Chapter 01 names four distinct jobs the word "governance" covers in industry and is explicit that each has a different owner, a different deliverable, and a different lane boundary — runtime guardrails (chapter 02, specialist's own hands), workflow-scope data handling (chapter 03, specialist's own hands), non-human identity and secrets (chapter 04, specialist's own hands), and governance-gate routing with OWASP awareness (chapters 05-06, specialist RECOGNISES and ROUTES but does NOT author). Chapter 07 names the two lane boundaries — `ai-risk-engineer` on harm modelling and red-teaming, `ai-infra-security` on platform identity, network segmentation, and shared-secret infrastructure.

Both chapters assume you can read a stakeholder "make this workflow defensible" ask and route it crisply on the day it lands. This lab builds that reflex on four deliberately-ambiguous fixtures. Each fixture is written to feel plausible as any of the four altitudes on a first read; the drill is to pick one, defend it in a paragraph, and name the handoff (or confirm the work stays in the specialist's lane).

The lab is deliberately **not** a shipping build. [Exercise 01](../exercises/exercise-01-pii-moderation-and-schema-guardrail-stack.md) wraps a real workflow with the four-layer runtime stack; [exercise 02](../exercises/exercise-02-data-minimisation-and-residency-drill.md) signs a policy card; [exercise 03](../exercises/exercise-03-non-human-identity-and-secrets-drill.md) re-platforms a bot onto a vault-backed service principal; [exercise 04](../exercises/exercise-04-governance-gate-routing-decision-drill.md) drills five governance-gate scenarios. This lab builds the reflex a specialist uses BEFORE any of those exercises lands — the ability to look at an incoming "defensibility" ask and know whether to open chapter 02's guardrail wrapper, chapter 03's policy card, chapter 04's vault pattern, or chapter 05-07's routing memo to the right peer.

## Why read the altitude before touching a tool

When a stakeholder forwards "we need to make this workflow defensible" on a Tuesday afternoon, the pull is to reach for the nearest guardrail library and start building. Chapter 01's "Motivation: failure modes this framing prevents" section names what that pull produces — PII leaked into the trace store, a data-handling question the specialist cannot answer, a bot running on a developer's personal API key, a protected-class decision whose governance gate was never routed. Chapter 07's "Red flags — handoffs the specialist MUST route" section is sharper: a specialist who holds a protected-class decision surface or a suspected credential compromise inside their own lane IS the incident.

The altitude reflex is the thing that routes each ask to the right control surface and the right owner on day one. Firing the reflex on four fixtures in forty-five minutes builds the vocabulary chapter 01's four-altitude section and chapter 07's two lane-boundary sections both assume.

## Prerequisites

- Chapter 01 (specifically "The four control altitudes" and "Motivation: failure modes this framing prevents") read at least once.
- Chapter 07 (specifically the two "Signals that trigger the handoff" lists and "Red flags — handoffs the specialist MUST route") read at least once.
- A desk repo you can commit to. Any repo you own; the lab writes a handful of small files.
- A text editor you can open short files in.

No API keys, no cloud accounts, no code. This lab is markdown, a table, and a short reflection.

## The four fixtures

Copy these verbatim into your working file. Do NOT look at the altitude key at the bottom of the lab until you have classified all four and written the defence paragraphs.

**Fixture A — the trace-store audit forward.**

> "Internal audit pulled a sample of LangSmith spans from our EU customer-support draft workflow last week and found three spans whose `prompt.text` attribute contains a full customer email including name, email address, and what looks like a national ID number. The workflow was shipped eight weeks ago; the trace store is set to a 30-day retention so the exposure is live right now. Can you look at this by end of day and tell me whether the workflow is leaking PII at ingestion time, at logging time, or both, and what we need to install to stop it?"

**Fixture B — the data-owner sign-off ask.**

> "Legal and the data-owner side of our compliance team are asking us to sign off on the HR triage workflow before it goes into general availability next month. They want a one-page artefact that names the data classification, the PII categories in scope, the provider region, the retention windows on the trace store and the HITL review store, the cross-border flow annotation, and the DLP coverage — tenant-native or workflow-scope. The CTO wants your name on it as the workflow owner. Can you own this and chair the sign-off meeting with the three partners?"

**Fixture C — the security-partner inventory ping.**

> "AppSec is doing a quarterly sweep of non-human identities and they flagged that our Salesforce-sync bot is authenticating against a client secret that was last rotated 14 months ago, under an OAuth app registration owned by an engineer who left in June. The secret is pasted into the n8n credential editor, not in a vault reference. AppSec wants a remediation plan — new service principal, scope list, vault binding, rotation cadence, break-glass path — by Friday. Can you own the remediation and get the new registration through the IdP admin flow?"

**Fixture D — the stakeholder bias-assessment ask.**

> "The Director of People Operations is asking us to run a bias and safety assessment on the candidate-scoring workflow before we expand it from pilot to all US business units in Q2. She wants a defensible document — bias testing against the protected-attribute surface, disparate-impact analysis on the US state rules that apply (we operate in 14 states including Colorado, New York City, and Illinois), a documented harm model, and a red-team plan the auditor can read. Legal says this is a high-risk employment-decision surface under the new state statutes. Can you own this?"

## Steps

### 1. Pick a working directory

```bash
mkdir -p ~/labs/mod-109/lab-01
cd ~/labs/mod-109/lab-01
```

**Expected output.** `pwd` prints the path. Nothing else happens; this is a reading lab.

### 2. Draft the classification table

Open a new file and author the table BEFORE writing any defence paragraphs. The table has four rows (one per fixture) and five columns: fixture letter, altitude (1 / 2 / 3 / 4), the chapter that owns the depth, the primary owner (specialist / `ai-governance-analyst` / `ai-risk-engineer` / `ai-infra-security`), and the one-sentence routing.

```bash
cat > classification.md <<'EOF'
# Altitude classification — four defensibility fixtures

| Fixture | Altitude | Chapter (depth) | Primary owner | One-sentence routing |
|---|---|---|---|---|
| A | <1 / 2 / 3 / 4> | <02 / 03 / 04 / 05 / 06 / 07> | <specialist / ai-governance-analyst / ai-risk-engineer / ai-infra-security> | <one sentence> |
| B | <1 / 2 / 3 / 4> | <02 / 03 / 04 / 05 / 06 / 07> | <specialist / ai-governance-analyst / ai-risk-engineer / ai-infra-security> | <one sentence> |
| C | <1 / 2 / 3 / 4> | <02 / 03 / 04 / 05 / 06 / 07> | <specialist / ai-governance-analyst / ai-risk-engineer / ai-infra-security> | <one sentence> |
| D | <1 / 2 / 3 / 4> | <02 / 03 / 04 / 05 / 06 / 07> | <specialist / ai-governance-analyst / ai-risk-engineer / ai-infra-security> | <one sentence> |
EOF
```

**Expected output.** The file exists with the four placeholder rows. Do NOT fill in the altitudes until you have read each fixture and defended the routing in your head.

> **What to check.** Chapter 01's four-altitude section pins each altitude to the chapters that own the depth: altitude 1 is chapter 02 (runtime guardrails); altitude 2 is chapter 03 (data-handling policy card); altitude 3 is chapter 04 (non-human identity and secrets); altitude 4 is chapters 05-06 (governance-gate routing plus OWASP awareness), with chapter 07's two lane boundaries as the terminal owners when the ask is above the specialist's altitude. Every fixture's routing should name the altitude, the chapter, and the primary owner.

### 3. Write a one-paragraph defence per fixture

For each fixture, write one paragraph (three to five sentences) defending the routing. The paragraph must cite at least one concrete signal from the fixture's text and at least one named chapter section.

```bash
cat > defences.md <<'EOF'
# Routing defences

## Fixture A — one paragraph

<Paragraph. Which altitude. Which chapter. Which signal in the fixture text pins the routing. Which chapter-01 failure mode would a mis-routing trigger.>

## Fixture B — one paragraph

<Paragraph.>

## Fixture C — one paragraph

<Paragraph.>

## Fixture D — one paragraph

<Paragraph.>
EOF
```

**Expected output.** Four paragraphs, each citing a concrete phrase from the fixture ("`prompt.text` attribute", "one-page artefact", "pasted into the n8n credential editor", "bias and safety assessment") and a named chapter section.

> **Checkpoint — the lane-boundary paragraph.** On fixture D, the paragraph must explicitly name `ai-risk-engineer` (peer, level 25, AI Governance family) as the PRIMARY route AND `ai-governance-analyst` (lower, level 15, AI Governance family) as the parallel documentation route. Chapter 05's "Trigger 4 — Protected-class decision surface" is explicit that the protected-class trigger is the ONE case where the specialist routes to both roles by default, because the documentation line and the harm-modelling line are co-dependent. Chapter 07's "Red flags — handoffs the specialist MUST route" names "a stakeholder has requested a safety or bias assessment" as a non-negotiable escalation. If the paragraph routes fixture D into a bigger goldset or a tighter chapter-02 guardrail stack, re-read chapter 07 — the ask is above the specialist's altitude and the response is the handoff artefact pack, not more guardrail layering.

### 4. Write the reflection on which chapter-01 failure mode each mis-routing would trigger

Chapter 01's "Motivation: failure modes this framing prevents" section names four concrete failure modes — "the workflow leaked PII into the trace store and we found out from the audit log", "the data owner audited the workflow and we could not answer the residency / retention / minimisation question", "the bot ran as a developer's personal API key and we found out when they left the company", and "the workflow made a decision that a protected class pushed back on and nobody had routed the governance gate". For each fixture, write one sentence naming which chapter-01 failure mode a MIS-routing would land the organisation in.

```bash
cat >> defences.md <<'EOF'

## Reflection — which failure mode a mis-routing lands in

- **Fixture A** — the chapter-01 failure mode a mis-routing lands in: <one sentence quoting the failure mode's own phrasing>.
- **Fixture B** — the chapter-01 failure mode a mis-routing lands in: <one sentence>.
- **Fixture C** — the chapter-01 failure mode a mis-routing lands in: <one sentence>.
- **Fixture D** — the chapter-01 failure mode a mis-routing lands in: <one sentence>.
EOF
```

**Expected output.** Four populated bullets, each pairing a fixture to one of the four failure modes chapter 01 names. The mapping is roughly bijective — each fixture maps to the failure mode its altitude prevents — but say so in the fixture's own terms rather than a generic "compliance risk".

### 5. Commit the captured artefacts

```bash
cd ~/desk/workflow-specialist-desk   # or wherever your desk repo lives
mkdir -p mod-109/01-altitudes/lab-01
cp ~/labs/mod-109/lab-01/classification.md \
   ~/labs/mod-109/lab-01/defences.md \
   mod-109/01-altitudes/lab-01/

git add mod-109/01-altitudes/lab-01/
git commit -m "Capture mod-109 lab 01 altitude classification"
```

**Expected output.** `git log -1 --stat` shows two committed files.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] The classification table has four populated rows. No `<placeholder>` strings remain.
- [ ] Each row names the altitude (1 / 2 / 3 / 4), the chapter that owns the depth (02 / 03 / 04 / 05 / 06 / 07), and the primary owner (specialist / `ai-governance-analyst` / `ai-risk-engineer` / `ai-infra-security`).
- [ ] Each fixture has a one-paragraph defence citing a concrete phrase from the fixture text and a named chapter section.
- [ ] Fixture D's defence names `ai-risk-engineer` as the primary route AND `ai-governance-analyst` as the parallel documentation route, and cites chapter 05's "protected-class trigger" language.
- [ ] The reflection names, for each fixture, which of chapter 01's four failure modes a mis-routing would land in.
- [ ] You can state, in one sentence per fixture, why the routing is correct without opening the chapters again.

## The altitude key — do not read until you have completed steps 2-4

<details>
<summary>Click to reveal</summary>

- **Fixture A → Altitude 1 (runtime guardrails, chapter 02).** The ask is "is the workflow leaking PII at ingestion time, logging time, or both" with a concrete trace-store artefact (`prompt.text` attribute with customer name, email, national ID) and a specific remediation request ("what do we need to install to stop it"). This is chapter 02's input-guardrail-plus-minimisation-plus-do-not-log surface verbatim, with chapter 03's `do_not_log_sensitive_content` flag as the specific boolean the chapter-02 attribute stripper reads. The owner is the specialist. A mis-routing to chapter 05's governance gate ("let's route this to `ai-governance-analyst`") defers remediation past the 30-day retention window the PII is live inside — the failure mode is "the workflow leaked PII into the trace store and we found out from the audit log", which has already crossed. Chapter 02's Presidio redaction on the input path plus the chapter-03 span-attribute stripper on the logging path is the two-line fix.
- **Fixture B → Altitude 2 (data-handling policy card, chapter 03).** The ask is a signed one-page policy card naming data classification, PII categories in scope, provider region, retention windows on trace and HITL stores, cross-border flow annotation, and DLP coverage — the YAML card from chapter 03 verbatim. Chapter 03 is explicit that the specialist authors and CHAIRS the sign-off conversation with the three partners (data owner, security partner, legal / compliance partner); the three sign. The owner is the specialist on the authoring and the chair; the governance / legal partner signs. A mis-routing to chapter 02 ("let's just tighten the guardrails and skip the card") leaves the compliance partner without the artefact that answers their question, and the failure mode is "the data owner audited the workflow and we could not answer the residency / retention / minimisation question". The card is NOT optional decoration; chapter 02's guardrails read it at boot and branch on `pii_categories_in_scope`, `do_not_log_sensitive_content`, `provider_region`, and `trace_retention_days`.
- **Fixture C → Altitude 3 (non-human identity and secrets, chapter 04).** The ask is a service-principal remediation plan — new OAuth app registration, scope list, vault binding, rotation cadence, break-glass path — on a bot whose credential was last rotated 14 months ago, owned by an engineer who left in June, and pasted into the orchestration platform's credential editor. This is chapter 04's three failure modes in one fixture: the developer-key failure (engineer-left-in-June), the audit failure (no clean answer to "which service account did this"), and the vault-free secret storage. The owner is the specialist on the remediation: register a new service principal with narrow scopes (chapter 04 sub-topic 2 — `Mail.Send` over `Mail.ReadWrite`, `Sites.Selected` over `Sites.ReadWrite.All`), move the secret to a vault with a version pin (chapter 04 sub-topic 3), declare a rotation cadence (90 days default — this bot sits on CRM writes so possibly 30 days under the high-privilege tier), and register the bot with the IR revocation group so break-glass routes through the security partner (chapter 04 sub-topic 4). A mis-routing of the vault-tier design question ("should we build Vault's database-secrets engine for this bot?") up to `ai-infra-security` is correct for the PLATFORM build and wrong for the WORKFLOW consumption — the specialist uses whichever vault the organisation has standardised on. The chapter-01 failure mode a mis-routing would land in is "the bot ran as a developer's personal API key and we found out when they left the company", which is already crossing on this fixture.
- **Fixture D → Altitude 4 (governance-gate routing, chapters 05 and 07).** The ask names every protected-class trigger chapter 05 catalogues — a candidate-scoring workflow (hiring, chapter 05 trigger 4 decision surface 1), US state statutes (Colorado AI Act impact-assessment obligation; NYC Local Law 144 bias-audit requirement; Illinois AI Video Interview Act; chapter 05 trigger 1), and an explicit stakeholder ask for bias testing, disparate-impact analysis, harm modelling, and a red-team plan. Chapter 05's "Trigger 4 — Protected-class decision surface" is explicit that this is the ONE case where the specialist routes to BOTH roles by default — `ai-risk-engineer` as the lead on harm modelling / bias testing / red-team design and `ai-governance-analyst` as the parallel documentation route on impact assessment, decision-record keeping, and consumer-facing disclosures. Chapter 07's "Red flags — handoffs the specialist MUST route" names "a stakeholder has requested a safety or bias assessment" as a non-negotiable escalation ("the chapter-02 guardrail stack is not an answer to the request; the mod-108 goldset is not an answer to the request"). A mis-routing to altitude 3 (scale the mod-108 goldset into a bias-testing harness) is the pull chapter 07 names as the incident itself — holding the request inside the specialist's own lane. The owner on the routing is the specialist; the owners on the authoring are the two peer roles together. The chapter-01 failure mode a mis-routing lands in is "the workflow made a decision that a protected class pushed back on and nobody had routed the governance gate".

</details>

## Where this lab fits

- **Feeds** chapter 01's "The four control altitudes" section — the four fixtures are the shape of every "make this defensible" ask the specialist walks into in the first quarter of operating a workflow.
- **Feeds** chapter 07's "Red flags — handoffs the specialist MUST route" section — fixture D makes the non-negotiable escalation tangible before exercise 04 drills five full-length governance-gate scenarios.
- **Does not duplicate** [exercise 01](../exercises/exercise-01-pii-moderation-and-schema-guardrail-stack.md), which wraps a real workflow with the four-layer runtime stack; [exercise 02](../exercises/exercise-02-data-minimisation-and-residency-drill.md), which signs a full policy card; [exercise 03](../exercises/exercise-03-non-human-identity-and-secrets-drill.md), which re-platforms a bot credential onto a vault-backed service principal; or [exercise 04](../exercises/exercise-04-governance-gate-routing-decision-drill.md), which walks the governance-gate decision across five full scenarios. This lab is the 45-minute reading drill that primes all four exercises.
- **Links forward to** [lab 02](lab-02-presidio-redaction-by-hand-on-a-five-utterance-toy-corpus.md) — once the altitude reflex routes fixture A to chapter 02, the natural next question is "what does Presidio actually do on a payload" which lab 02 answers hands-on; and [lab 03](lab-03-governance-gate-triage-on-three-toy-workflows.md), which fires the same reflex on three governance-gate fixtures at the altitude-4 layer specifically.

## Stretch (optional)

- **Author a fifth fixture that sits ambiguously between altitudes 1 and 2.** Write one ask that could reasonably route either way — a trace-leaking-PII report that is also asking for a signed policy card, or a residency-pin question that is also asking for a chapter-02 attribute-stripper fix. Defend your routing in a paragraph. This is the shape of 80% of real asks — the fixtures above are intentionally clean.
- **Author the handoff artefact pack for fixture D.** Chapter 05's "The handoff artefact pack" section names the seven items the specialist delivers when routing a governance gate — workflow identity card, the specific trigger that crossed, representative inputs and outputs (redacted), downstream decision with affected-population estimate, current guardrail stack and data-handling policy card, the specific unanswered question, and the decision deadline with interim risk envelope. Author those seven items (with plausible invented details) for fixture D's candidate-scoring workflow, and note which three items you can populate confidently and which four you would need the stakeholder's input on first. This is the stretch deliverable that turns a routing-reflex lab into a handoff-pack rehearsal.
- **Map the four fixtures against the three reviewer audiences from chapter 01.** Fixture A is operator-plus-compliance; fixture B is data-owner / compliance / legal; fixture C is security partner; what about fixture D? Build a tiny 4x3 matrix (fixture × audience) and note which audiences read which artefacts. The matrix is a sanity check on the altitude routing — if a fixture's audience does not match its altitude's canonical reader, re-read the routing.
