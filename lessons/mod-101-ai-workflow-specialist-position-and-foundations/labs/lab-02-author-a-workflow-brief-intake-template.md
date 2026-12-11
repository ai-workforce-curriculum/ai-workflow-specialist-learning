# Lab 02 — Author a workflow-brief intake template

**Estimated effort:** 60 minutes · **Output:** one reusable template file in your desk repo, plus one worked example that uses it end-to-end

## Objective

Produce a single reusable Markdown template that walks you through the first fifteen minutes of every workflow brief that lands on you — disambiguate the ask (chapter 04), check for governance gates (chapter 05), name the owner for anything outside your lane (chapter 02). You will then exercise the template by filling it in for one brief, end to end, and commit both the template and the worked example into the desk repo from lab 01.

The point is not clever authoring. The point is that the intake step stops being improvised. When a Slack ping lands, you open this template, fill the fields, and the triage writes itself.

## Why a template, not a checklist in your head

Three forces push against ad-hoc triage:

1. **You will forget a gate under pressure.** The first six times you triage a brief, you remember the OWASP checks. The seventh time, with three Slack threads open, you miss *excessive agency* on a workflow that calls three tools. The template makes it a field, not a memory.
2. **Your teammates need to review your triages.** A file with named sections is reviewable in five minutes. A paragraph in Slack is not.
3. **Your future self needs to re-read them.** Six months on, when a similar brief lands, you will grep this folder for the earlier triage. Structured files grep; prose does not.

## Prerequisites

- Lab 01 complete — you have a desk repo with `templates/`, `briefs/`, and `04-gate-routing/`.
- Chapters 02, 04, and 05 read.
- A real or hypothetical brief you can process. If you have no live brief, use the one in the appendix to this lab.

## Steps

### 1. Open the desk repo on a fresh branch

Working on `main` is fine for a one-person repo, but the branch habit is cheap and pays later.

```bash
cd ~/desk/workflow-specialist-desk
git checkout -b lab-02-brief-intake-template
```

**Expected output.** `git branch --show-current` returns `lab-02-brief-intake-template`.

### 2. Create the template file

The template has six sections, each lifted from the chapters. Author it exactly once; reuse forever.

```bash
cat > templates/brief-intake.md <<'EOF'
# Workflow Brief Intake — {YYYY-MM-DD} — {short-slug}

> **Original ask (verbatim):**
>
> …paste the Slack / email / meeting-note ask here, exactly as it arrived…

## 1. Classification (chapter 04)

- **Topology at run time:** fixed / discovered / N/A (platform)
- **State across runs:** ephemeral / persistent / tenant-shared
- **Primary surface:** low-code canvas / bespoke UI / agent framework / control plane
- **Classification:** workflow / application / agent / platform / composition
- **Clarifying question I asked (chapter 04 triangulation):**
  - Who clicks the button that starts it?
  - What does the output look like?
  - Where does the state live?
- **If composition, write the stack:** e.g., "a workflow on Power Platform that calls a Bedrock Agent."

## 2. Ownership (chapter 02)

- **Primary owner (from my deferral contract):** …
- **My contribution:** own / configure / hand off / file ticket / none
- **Deferral-contract row cited:** `01-position-and-deferral-contract/deferral-contract.md` row …
- **Redirect (if not mine):** one or two sentences, names the owner, suggests the next step.

## 3. Data classes (chapter 05)

- Public / internal / confidential
- PII / PHI / EU personal data / financial / minor-involving / biometric
- Source systems: …
- Sink systems: …

## 4. Governance gates (chapter 05 cheat sheet)

| Framework | Triggered? | One-sentence why | Route to |
|---|---|---|---|
| NIST AI RMF (Govern / Map / Measure / Manage) | yes / no | … | `ai-governance-analyst` + `ai-risk-engineer` |
| NIST GenAI Profile risk (name it) | yes / no / N/A | … | `ai-risk-engineer` |
| ISO/IEC 42001 AIMS obligations | yes / no / N/A | … | AIMS owner + `ai-governance-analyst` |
| EU AI Act Article 14 (oversight, Annex III) | yes / no / unclear → legal | … | Legal + `ai-risk-engineer` |
| EU AI Act Article 50 (transparency) | yes / no / unclear → legal | … | Legal |
| OWASP LLM: prompt injection | yes / no | … | `ai-risk-engineer`, platform security |
| OWASP LLM: excessive agency | yes / no | … | `ai-risk-engineer`, design bounds |
| OWASP LLM: data / vector poisoning | yes / no | … | `ai-risk-engineer`, data stewards |
| OWASP LLM: unbounded consumption | yes / no | … | Platform / FinOps |

## 5. Platform placement (chapter 03)

- **Category:** low-code iPaaS / Microsoft enterprise stack / hyperscaler agent builder
- **Specific platform (candidate):** …
- **Axis I am optimising on:** residency / connector depth / model access / ALM / pricing / governance surface
- **One dismissed counter-argument:** …

## 6. My next concrete action

- The one next thing I will do today: … (file a ticket, book a meeting, write a short brief for legal, decline and redirect, accept and scope, …)
- Where I will log the outcome: `03-boundary-triage/…` or `04-gate-routing/…` or `briefs/…`

---

*Template authored in mod-101 lab 02. Keep each filled-in instance under one page.*
EOF
```

**Expected output.** `wc -l templates/brief-intake.md` returns roughly 60 lines; `head -1 templates/brief-intake.md` returns `# Workflow Brief Intake — {YYYY-MM-DD} — {short-slug}`.

### 3. Pick a brief and copy the template into `briefs/`

Choose one real brief you have received, or use the appendix brief at the bottom of this file. For this lab's commands we use the appendix brief and the slug `claims-note-triage`.

```bash
cp templates/brief-intake.md briefs/2026-12-11-claims-note-triage.md
```

**Expected output.** `ls briefs/` lists `README.md` and `2026-12-11-claims-note-triage.md`.

### 4. Fill in sections 1 through 6 for the chosen brief

Open `briefs/2026-12-11-claims-note-triage.md` in your editor and work the sections in order. The order matters:

- **Section 1 (classification) first** — if the ask is an application or an agent, your deferral contract routes it away before you waste time on gates.
- **Section 2 (ownership) second** — if it is not yours, the redirect goes into section 2 and the rest is optional.
- **Section 3 (data classes) third** — gate triggers key off data classes more than off intent.
- **Sections 4–5 (gates + platform) fourth** — the matrix and the trade-off axis.
- **Section 6 (next action) last** — one concrete thing you will do today.

If you use the appendix brief, your filled file will land on *workflow* in section 1, *AI Workflow Specialist owns, configures prompts and PII redaction, hands off any A/B at scale to `prompt-engineer`* in section 2, *PII + internal + inbound customer email* in section 3, *NIST RMF Map/Measure active (consequential-to-person decisions borderline; depends on downstream claim action), ISO/IEC 42001 in scope if the enterprise is certified, EU AI Act Articles 14/50 not clearly triggered for a U.S. deployment but flag if the insurer also serves EU policyholders, OWASP prompt-injection + improper output handling active because user-controlled email content feeds the prompt* in section 4, *Microsoft enterprise stack (Power Automate + AI Builder + Purview), optimising for data residency and in-tenant processing* in section 5, and *file a ticket to `ai-governance-analyst` to inventory the workflow and book a 30-minute scoping call with `ai-risk-engineer`* in section 6.

### 5. Sanity-check against the chapter cheat sheets

Open chapter 05 side-by-side with your filled template. For every row in the chapter 05 gate-routing cheat sheet, confirm your file either (a) marks the gate active with a one-sentence trigger or (b) explicitly says *no* with a one-sentence why. Do not leave a row blank.

Open chapter 04 side-by-side. For the classification in section 1, confirm you can answer all three triangulation questions (who clicks, what output, where state) without hedging. If you hedge, the classification is not ready.

Open chapter 02 side-by-side. For the ownership row, confirm you cited the specific row of your deferral contract — not a vague "the contract says so."

**Expected output.** Every table row in sections 4 and 5 has a non-empty "one-sentence why" or an explicit N/A with a reason. No cell reads "TBD."

### 6. Commit the template and the worked example separately

Two commits keep the template reusable by future-you without requiring you to diff through example data.

```bash
git add templates/brief-intake.md
git commit -m "Add workflow-brief intake template per mod-101 lab 02"

git add briefs/2026-12-11-claims-note-triage.md
git commit -m "Triage claims-note brief using intake template"
```

**Expected output.** `git log --oneline` on `lab-02-brief-intake-template` shows two new commits on top of the scaffold commit from lab 01.

### 7. Merge back to `main` (fast-forward is fine)

```bash
git checkout main
git merge --ff-only lab-02-brief-intake-template
git branch -d lab-02-brief-intake-template
git tag v0.1-brief-intake
```

**Expected output.** `git tag` now lists `v0.0-empty-desk` and `v0.1-brief-intake`; `git log --oneline` shows three commits on `main`.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `templates/brief-intake.md` exists, has six numbered sections (classification, ownership, data classes, gates, platform placement, next action), and names every framework from chapter 05 by name in section 4.
- [ ] One file in `briefs/` is fully filled in (no `TBD`, no empty "why" cells).
- [ ] Every gate row in the filled file either states the trigger in one sentence or is marked N/A with a one-sentence why.
- [ ] Section 2 of the filled file cites a specific row in your deferral contract.
- [ ] `main` has at least three commits and a `v0.1-brief-intake` tag.

If any check fails, redo the step that produces it. The template will not pay off unless the first worked example proves it survives contact with a real-looking brief.

## Where this lab fits

- **Feeds** every subsequent module. Every workflow spec you write in mod-102 onwards opens with the intake template filled in.
- **Reuses** the desk-repo scaffold from lab 01 (`templates/`, `briefs/`).
- **Does not duplicate** exercise 03 (open-ended classification of eight briefs) or exercise 04 (gate-routing worksheet on six briefs + escalation email). The lab builds the *tool*; the exercises *use* it on wider sets of inputs.

## Stretch (optional)

- **Thin it.** Remove the two sections you believe you will never skip. A leaner template gets filled in more often. (The one section you cannot remove: *data classes* — every other section keys off it.)
- **Convert to a GitHub PR template.** Copy `templates/brief-intake.md` into `.github/PULL_REQUEST_TEMPLATE/workflow-brief.md`. Every future PR that opens a new workflow gets the template pre-populated for review.
- **Pair-triage a second brief.** Hand the filled file to a peer. Ask them which cell they would contest. The cell they push back on is a hint at either a chapter-05 blind spot or a deferral-contract gap; fix whichever applies.

## Appendix — brief to use if you have no live one

> **Slack ping from the VP of Claims, 09:47:** "We get a ton of adjuster emails every day with claim notes. Can you build us an AI workflow that reads them from Outlook, pulls out the claim ID, adjuster name, severity rating, and the requested next action, and files a row into Guidewire? It needs to stay inside our M365 tenant — security has been very clear on that. Oh and Purview labels should carry through. If you can have something to show by end of month that'd be great."

Treat this as the "original ask (verbatim)" at the top of your worked example file. The hints in step 4 above correspond to this brief.
