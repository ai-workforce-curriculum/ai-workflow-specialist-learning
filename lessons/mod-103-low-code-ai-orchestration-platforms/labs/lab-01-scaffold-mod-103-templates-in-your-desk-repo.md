# Lab 01 — Scaffold mod-103 templates in your desk repo

**Estimated effort:** 60 minutes · **Output:** a new `mod-103/` folder tree in your desk repo with reusable Markdown templates for every artefact this module's exercises will produce, plus a top-level index update

## Objective

Put the shelf on the wall before you put the books on it. By the end of this lab you have one Markdown template per artefact that the seven mod-103 exercises will produce — platform-selection memo, DLP posture note, "when this breaks the platform" migration memo, blueprint/export hand-off README, build-vs-buy matrix row, `agent-platform-engineer` hand-off memo. Each template is the *blank*, lifted from the chapters; you do not fill any of them in here — the exercises do that.

The payoff is that when exercise 01 starts in an hour, you open a copy of the platform-selection memo and type; you do not re-derive it from chapter 01.

## Why a template library, not ad-hoc authoring

Three forces push against ad-hoc authoring, the same three that justified mod-102 lab 01:

1. **Consistency across artefacts.** Exercise 01's n8n README, exercise 03's Make blueprint README, and exercise 05's Power Automate README all name the same things — trigger shape, secrets note, error-handling posture. Shared templates lock the fields in.
2. **Audit-friendliness.** A sponsor, `ai-governance-analyst`, or successor specialist picking up any one of your artefacts should recognise the section headings from the chapter they already read. Reinvented structure costs a re-explanation every time.
3. **Speed under pressure.** When a sponsor asks for a platform recommendation on Friday afternoon, you do not have time to re-derive the one-page decision memo structure from chapter 06. Opening `templates/mod-103-selection-memo.md` and typing into it is the difference between "I'll get back to you Monday" and "here's the first pass".

## Prerequisites

- **Desk repo from mod-101 lab 01 and mod-102 lab 01.** You should have a working git repo (defaults to `~/desk/workflow-specialist-desk`) with the mod-101 and mod-102 folder scaffolds, the top-level `README.md`, and the `v0.2-mod-102-scaffold` tag.
- Chapters 01–07 of this module read at least once. You will not author artefact *content* here, but you will copy section headings and field names out of the chapters.
- Git installed locally. A terminal with a POSIX shell.

## Steps

### 1. Open the desk repo on a fresh branch

```bash
cd ~/desk/workflow-specialist-desk
git checkout -b mod-103-lab-01-templates
```

**Expected output.** `git branch --show-current` returns `mod-103-lab-01-templates`.

### 2. Create the mod-103 folder tree

The folders mirror the four build-depth platforms (02–05), the selection-depth platforms (06), and the build-vs-buy capstone (07), plus a cross-cutting `selection-memos/` folder for signed sponsor-facing picks.

```bash
mkdir -p \
  mod-103/01-landscape \
  mod-103/02-n8n \
  mod-103/03-zapier \
  mod-103/04-make \
  mod-103/05-ms-copilot \
  mod-103/06-selection-depth \
  mod-103/07-build-vs-buy \
  mod-103/selection-memos
```

**Expected output.** `ls -1 mod-103/` lists all eight directories.

**Why these folders.**

- `01-landscape/` — the four-class taxonomy map and the nine-criterion walk-through you will produce the first time you apply chapter 01 to a real candidate.
- `02-n8n/` — exported `workflow.json` files, per-workflow READMEs, `secrets.md`, and the error-workflow JSONs. The output home for exercise 01.
- `03-zapier/` — Zap share links / screenshots, `zap-notes.md`, and the "when this breaks Zapier" migration memos from exercise 02.
- `04-make/` — exported blueprint JSON, per-scenario README, and the error-handler design notes from exercise 03.
- `05-ms-copilot/` — the Copilot Studio agent READMEs, Power Automate flow packages, and the DLP posture notes from exercises 04 and 05.
- `06-selection-depth/` — comparison matrices for Workato, Tray.io, Pipedream, and UiPath Agent Builder; raw material for selection memos. Output home for exercise 06.
- `07-build-vs-buy/` — build-vs-buy matrices, candidate briefs, and the `agent-platform-engineer` hand-off memos. Output home for exercise 07.
- `selection-memos/` — signed, one-page sponsor-facing platform picks; one file per workflow.

### 3. Author the chapter-01 platform-selection memo template

Chapter 06's "one-page decision memo" and chapter 01's nine-criterion walk converge into a single template. Create it in `templates/`.

```bash
cat > templates/mod-103-selection-memo.md <<'EOF'
# Platform Selection Memo — {YYYY-MM-DD} — {workflow-slug}

> **Sponsor:** …
> **AI Workflow Specialist:** …
> **Workflow one-line business outcome:** …

## 1. AS-IS / TO-BE reference

- AS-IS: `mod-102/maps/{slug}-as-is.bpmn`
- TO-BE: `mod-102/maps/{slug}-to-be.bpmn`
- Pattern (from mod-102): `AI-assist` / `AI-automate` / `AI-agent`

## 2. Intake constraints (one bullet each)

- Data classification: …
- Regulatory scope: …
- SSO / audit requirements: …
- Latency expectation: …
- Budget envelope: …
- Maintenance population (who owns it after launch): …

## 3. Nine-criterion walk (from mod-103 chapter 01)

| # | Criterion | Finding | Eliminates? |
|---|---|---|---|
| 1 | Governance posture vs data class | … | disqualifier |
| 2 | Existing enterprise-copilot coverage | … | disqualifier |
| 3 | Connector catalogue depth for systems in scope | … | weight |
| 4 | Agent primitive maturity (only if pattern is AI-agent) | … | weight |
| 5 | Pricing shape vs expected volume (model at 1x and 10x) | … | weight |
| 6 | Where secrets live | … | weight |
| 7 | Version-control and promotion story | … | weight |
| 8 | Team skill fit | … | weight |
| 9 | TO-BE shape fit (branching, transformation, waits, concurrency) | … | weight |

**Rule (from chapter 01).** Criteria 1 and 2 are disqualifiers — they can eliminate a platform outright. Criteria 3–9 are weight contributions on the shortlist that survives.

## 4. Platforms considered

One paragraph per platform considered, including the platforms *not* picked. Name the specific property that ruled each out — vague answers invite re-litigation.

- **n8n:** …
- **Zapier:** …
- **Make:** …
- **Copilot Studio + Power Automate:** …
- **Workato:** …
- **Tray.io:** …
- **Pipedream:** …
- **UiPath + Agent Builder:** …
- **Enterprise copilot (M365 / Workspace Gemini / Agentforce / Now Assist):** …

## 5. Selection and discriminator

- **Platform picked:** …
- **Single property that drove the pick (one sentence):** …

## 6. Risks and mitigations

| Risk | Mitigation | Links to |
|---|---|---|
| … | … | mod-108 monitoring / mod-109 governance / mod-110 rollback |

## 7. Owners (named, not role-only)

- **Build:** …
- **Day-two maintenance:** …
- **Governance review:** …
EOF
```

**Expected output.** `ls -1 templates/mod-103-selection-memo.md` returns the file.

### 4. Author the chapter-02 / 04 export README template

The n8n `workflow.json` and the Make blueprint JSON share a near-identical hand-off README shape — a one-page note that the on-call engineer can read at 2 a.m.

```bash
cat > templates/mod-103-export-readme.md <<'EOF'
# {Platform} Workflow Export — {workflow-slug}

> **Platform:** n8n / Make / Zapier / Power Automate
> **Artefact in this folder:** `workflow.json` / `blueprint.json` / `flow-package.zip` / Zap share link
> **Workflow owner:** …
> **Error-workflow (if separate):** …

## What this workflow does

One paragraph. Trigger, decision, side effect. A reader with no prior context should know in thirty seconds whether to page the owner or not.

## Trigger

- Shape: webhook / schedule / app signal (`Email (IMAP)` / `Gmail` / `Zendesk New Ticket` / …)
- Endpoint or schedule: …
- Sample input payload (minimum viable example):

```json
{ "...": "..." }
```

## Decision points

- IF / Switch / Path / Router: what it branches on, in one sentence per branch.

## Downstream side effects

- System, action, identity under which it runs.
- Idempotency notes (what happens on replay?).

## Secrets this workflow needs

Point to `secrets.md` — not to this README. Secret VALUES must never land here.

## Error-handling posture

- Retry policy per external-call node: …
- Expected-failure routing (which branch handles it): …
- Unexpected-failure routing (error-workflow name): …

## Run it yourself in fifteen minutes

Numbered steps a successor would follow to import the artefact, create the credentials, and get a test run.

1. …
2. …
3. …

## Known gotchas

- …
EOF
```

**Expected output.** `ls -1 templates/mod-103-*.md | wc -l` returns 2.

### 5. Author the chapter-02 / 03 / 04 / 05 secrets note template

Shared across every build exercise. Chapter 02's credentials section and chapter 05's DLP section converge into one artefact.

```bash
cat > templates/mod-103-secrets.md <<'EOF'
# Secrets — {workflow-slug}

> **Rule.** No secret VALUE appears in this file, in any committed `workflow.json` / blueprint JSON / flow package, or in any screenshot. Reviewers will grep.

## Credentials this workflow references

| # | Credential name (as it appears in the platform) | Secret type | Where the value lives | Rotation owner |
|---|---|---|---|---|
| 1 | `openai-prod` | API key | n8n Credentials (env-var-backed via `$env.OPENAI_API_KEY`) | … |
| 2 | … | OAuth2 | … | … |

## Environment variables the host needs

| Env var | Purpose | Who sets it |
|---|---|---|
| `OPENAI_API_KEY` | … | … |

## Grep check performed

- [ ] Ran `grep -i -E '(sk-|xoxb-|ghp_|bearer |password)' {artefact}` on every committed artefact and found nothing.
- [ ] Opened the artefact in a text editor and confirmed credential fields contain IDs or references, not values.
EOF
```

### 6. Author the chapter-03 "when this breaks the platform" migration memo

Chapter 03's five-signal checklist and chapter 04's blueprint pain-points converge into the memo you write the day a Zap starts creaking (and, by analogy, the day a Make scenario or an n8n workflow does).

```bash
cat > templates/mod-103-migration-memo.md <<'EOF'
# Migration Memo — {YYYY-MM-DD} — {workflow-slug}

> **From platform:** …
> **To platform (recommended):** …
> **Author:** …

## Which signals fired

Check all that apply (from mod-103 chapter 03's five-signal checklist, generalised):

- [ ] Branching depth — nested branches with near-duplicate tail logic that cannot be deduplicated.
- [ ] Long-running / polling steps — step routinely exceeds the platform's per-step timeout.
- [ ] Per-run cost at volume — modelled at 1x and 10x, cost curve breaks the ROI case.
- [ ] Code-step gravity — the escape-hatch code step is doing more real work than any no-code step around it.
- [ ] Complex data transformation — reshaping / joining / enriching across many sources.

**Chapter 03 rule.** When any two fire at once, write this memo. One alone is not enough.

## Specific evidence

- Branch depth today: …
- Step that times out: …
- Tasks/operations per month today: …; projected at 10x: …
- Lines of code in the heaviest code step: …
- Number of distinct data sources being joined inside the platform: …

## Target platform rationale

One paragraph. Cite the discriminator (chapter 06's "defend the choice" discipline).

## Estimated effort to port

- Build: … specialist-weeks
- Parallel-run window: … weeks
- Cutover date: …

## Rollback plan (feeds mod-110)

- Trigger for rollback: …
- Who can authorise: …
- Data reconciliation: …
EOF
```

### 7. Author the chapter-05 DLP posture template

Chapter 05's governance section and exercises 04 and 05 converge here.

```bash
cat > templates/mod-103-dlp-posture.md <<'EOF'
# DLP Posture — {workflow-slug}

> **Tenant / environment:** …
> **DLP policy in force:** classic three-bucket (Business / Non-business / Blocked) / Advanced Connector Policies (allowlist) / both layers
> **Author:** …
> **Date:** …

## Connector inventory

Every connector the agent AND its Power Automate flows AND its Knowledge sources touch. Miss a connector and the flow blocks at publish time.

| # | Connector | Used by | Current DLP group | Proposed group (if no policy exists) | Justification |
|---|---|---|---|---|---|
| 1 | Microsoft Outlook (Office 365) | agent channel / flow trigger | Business | Business | Microsoft-first; tenant default |
| 2 | HTTP (to {domain}) | flow action | … | … | … |
| 3 | SharePoint | Knowledge source | … | … | … |

## Cross-group check

- [ ] No single flow uses connectors from **both** Business and Non-business groups. If one does, a Purview DLP violation is guaranteed — the flow will not save, publish, or run.
- [ ] No Blocked connector is referenced anywhere.

**Chapter 05 rule.** The specialist's lane is to build *inside* the compliance envelope. If the workflow genuinely needs a cross-group connector, raise the governance-gate conversation (mod-109) instead of looking for an implementation workaround.

## Knowledge-source oversharing check (Copilot Studio agents only)

- Each Knowledge source is scoped as tightly as the UI allows (specific SharePoint site / library / folder, not the whole tenant).
- Named audience for the agent: …
- Each Knowledge source is permissioned for that audience and no broader.

## DSPM for AI posture

- Agent is / is not covered by a Purview DSPM policy: …
- Prompt and response logging: on / off, retention: …
EOF
```

### 8. Author the chapter-06 comparison-matrix template

```bash
cat > templates/mod-103-comparison-matrix.md <<'EOF'
# Platform Comparison Matrix — {YYYY-MM-DD} — {workflow-slug or portfolio}

> **Workflows in scope:** …
> **Date fetched from vendor docs:** …

| Axis | Workato | Tray.io | Pipedream | UiPath Agent Builder |
|---|---|---|---|---|
| Governance posture (audit, environments, SSO) | … | … | … | … |
| Pricing shape | … | … | … | … |
| Developer vs business-user ergonomics | … | … | … | … |
| Agent primitive maturity | … | … | … | … |
| Connector catalogue depth | … | … | … | … |
| When to pick it (one-phrase thesis) | … | … | … | … |

Where a cell cannot be sourced from primary vendor docs within roughly five minutes, use `<!-- needs-research: {specific question} -->` rather than guessing.

## What I could not verify

Collect every `<!-- needs-research: ... -->` cell here, grouped by platform, with a one-line note on where you looked and why the answer was not conclusive. Leaving this empty is evidence of unjustified confidence, not thoroughness.
EOF
```

### 9. Author the chapter-07 build-vs-buy matrix template

```bash
cat > templates/mod-103-build-vs-buy.md <<'EOF'
# Build-vs-Buy Matrix — {YYYY-MM-DD} — {portfolio-slug}

> **Organisation profile (one paragraph):** licences owned, SaaS footprint, regulatory scope, data-residency constraints.

## Pre-checks (from mod-103 chapter 07)

- [ ] Inventoried existing Copilot entitlements with IT finance (per-user, actually assigned — not the brochure).
- [ ] Hands-on-tried each candidate copilot against two or three representative inputs for each candidate workflow; evidence attached.

## Candidate briefs

One paragraph per candidate workflow. Fix the trigger, the user, the "done" definition, and the risk tier before scoring.

- **Candidate 1 — {slug}:** …
- **Candidate 2 — {slug}:** …
- **Candidate 3 — {slug}:** …

## Matrix

| Axis | M365 Copilot | Workspace Gemini | Agentforce | Now Assist | Bespoke on {platform picked in selection memo} | Hand off to `agent-platform-engineer` |
|---|---|---|---|---|---|---|
| Does it already cover the outcome today? | | | | | | |
| Marginal gain of a bespoke build | | | | | | |
| Cost of buy (licence × *actually active* users + enablement) | | | | | | |
| Cost of build (build + ≥ 1 year maintenance) | | | | | | |
| Governance fit (data residency, DLP, audit) | | | | | | |
| Latency (user-perceived response time) | | | | | | |
| Who owns it after launch (named person or team) | | | | | | |

**Rules (from chapter 07).**

- Fill in evidence, not opinion.
- Cost of buy is per-seat × *actually active* users, not approved users.
- Cost of build is build-plus-first-year-maintenance, not just build.
- Governance fit is binary before it is quantitative — a hard DLP or residency fail eliminates a column regardless of other axes.
- "Who owns it" names an actual team or person. "The AI team" is not an answer.

## Recommendation per candidate

- **Candidate 1:** primary driver, chosen option, governance-gate implication.
- **Candidate 2:** …
- **Candidate 3:** …

**Sanity check.** At least one recommendation across the portfolio should be "do not build — the in-product copilot already solves it." If none did, re-examine the "already covers it" row.
EOF
```

### 10. Author the chapter-07 `agent-platform-engineer` hand-off memo template

```bash
cat > templates/mod-103-platform-handoff.md <<'EOF'
# Platform Hand-off Memo — {YYYY-MM-DD} — {sponsor-slug}

> **To:** `agent-platform-engineer` (level 40, AI Engineering family)
> **From:** `ai-workflow-specialist` — …
> **Status:** conversation-starter between peers; not a pre-committed architecture.

## 1. Context (2–3 sentences)

What the sponsor said, what they actually seem to want, and why this looks like a platform ask rather than a workflow ask (which chapter-07 signal fired — central registry, self-service builder, AI gateway, hosting/vendor decision).

## 2. Current state

- Existing specialist-built workflows that will need to live on the platform (named, with mod-108 volume numbers where available): …
- Orchestration platforms currently in use (from mod-103 chapters 02–06): …
- Enterprise copilots currently in play (from mod-103 chapter 07): …

## 3. Scale targets

- Workflows: today → 12 months
- Users: today → 12 months
- Requests/day: today → 12 months
- Source for the numbers: mod-108 observability data for … ; sponsor estimate for …

## 4. Integrations (top five)

| System | Current access pattern (REST / event bus / SaaS connector) | Owned by |
|---|---|---|
| … | … | … |

## 5. Governance non-negotiables (from mod-109)

- Data residency: …
- DLP: …
- Audit: …
- Sector-specific rules: …

## 6. Open questions (for the platform engineer to decide)

- …
- …

> **The specialist stays in the conversation as a stakeholder.** Chapter 07 is explicit that this hand-off is not "throw it over the wall" — it is a lane boundary about who *owns* platform design and operation, not about who gets excluded from the room.
EOF
```

### 11. Add short READMEs to each `mod-103/` folder

Each folder gets a one-paragraph README naming what lives there and which template to copy in.

```bash
cat > mod-103/01-landscape/README.md <<'EOF'
# Landscape and selection notes (mod-103 chapter 01)

Per-workflow applications of the four-class taxonomy and the nine-criterion
walk. Generated from `templates/mod-103-selection-memo.md`. One file per
candidate workflow: `{YYYY-MM-DD}-{slug}-selection-memo.md`. Signed memos get
promoted to `mod-103/selection-memos/`.
EOF

cat > mod-103/02-n8n/README.md <<'EOF'
# n8n workflows (mod-103 chapter 02, exercise 01)

One folder per workflow: `{YYYY-MM-DD}-{slug}/` containing `workflow.json`,
`error-workflow.json`, `README.md` (from `templates/mod-103-export-readme.md`),
`secrets.md` (from `templates/mod-103-secrets.md`), and `screenshots/`.
EOF

cat > mod-103/03-zapier/README.md <<'EOF'
# Zapier zaps (mod-103 chapter 03, exercise 02)

One folder per Zap: `zap-notes.md`, migration memo if the Zap has outgrown
Zapier (from `templates/mod-103-migration-memo.md`), and either a share link or
screenshots covering every step.
EOF

cat > mod-103/04-make/README.md <<'EOF'
# Make scenarios (mod-103 chapter 04, exercise 03)

One folder per scenario: `blueprint.json`, `README.md`, `secrets.md`, and the
two run screenshots (success + error-handler-fired).
EOF

cat > mod-103/05-ms-copilot/README.md <<'EOF'
# Copilot Studio + Power Automate (mod-103 chapter 05, exercises 04 and 05)

One folder per agent or flow: `README.md`, `dlp-posture.md`
(from `templates/mod-103-dlp-posture.md`), exported flow package `.zip` where
applicable, and a conversation / run screenshot.
EOF

cat > mod-103/06-selection-depth/README.md <<'EOF'
# Workato / Tray.io / Pipedream / UiPath (mod-103 chapter 06, exercise 06)

Comparison matrices (from `templates/mod-103-comparison-matrix.md`) and the
per-candidate selection paragraphs that cite matrix rows by axis name.
EOF

cat > mod-103/07-build-vs-buy/README.md <<'EOF'
# Build-vs-buy artefacts (mod-103 chapter 07, exercise 07)

Three-candidate build-vs-buy matrices (from
`templates/mod-103-build-vs-buy.md`) plus any
`agent-platform-engineer` hand-off memos (from
`templates/mod-103-platform-handoff.md`).
EOF

cat > mod-103/selection-memos/README.md <<'EOF'
# Signed selection memos (mod-103 chapter 01 and chapter 06)

Signed, one-page sponsor-facing platform picks promoted from
`mod-103/01-landscape/`. Convention:
`{YYYY-MM-DD}-{slug}-selection-memo.md`. Only promote once the signature is
captured in writing.
EOF
```

**Expected output.** `find mod-103 -name README.md | wc -l` returns 8.

### 12. Update the top-level README index

Open `README.md` at the repo root and add this row to the `## Layout` table, just below the mod-102 row:

```markdown
| `mod-103/` | Working artefacts for the mod-103 platform-selection pipeline — selection memos, exported workflow artefacts (n8n, Make, Zapier, Power Automate), DLP postures, comparison matrices, build-vs-buy matrices, platform hand-off memos. |
```

Then append a short note at the bottom so the convention is captured:

```markdown
## mod-103 templates

- Reusable blanks for every artefact in mod-103 live in `templates/mod-103-*.md`.
- Chain: `01-landscape/` (selection memo) → one of `02-n8n/` / `03-zapier/` / `04-make/` / `05-ms-copilot/` (build artefacts) → `06-selection-depth/` or `07-build-vs-buy/` (when the pick questions whether to build at all).
- Platform pricing, connector catalogues, and agent primitives change frequently — verify against current vendor docs at selection time (chapter 01 rule).
```

**Expected output.** `grep -c mod-103 README.md` returns at least 4.

### 13. Commit template library and scaffold separately

Two commits keep the template library reusable without diffing through folder-structure noise.

```bash
git add templates/mod-103-*.md
git commit -m "Add mod-103 template library per mod-103 lab 01"

git add mod-103/ README.md
git commit -m "Scaffold mod-103 folder tree and index per mod-103 lab 01"
```

**Expected output.** `git log --oneline` shows two new commits on top of the mod-102 lab commits.

### 14. Merge back to `main` and tag

```bash
git checkout main
git merge --ff-only mod-103-lab-01-templates
git branch -d mod-103-lab-01-templates
git tag v0.3-mod-103-scaffold
```

**Expected output.** `git tag` now includes `v0.3-mod-103-scaffold` alongside the earlier mod-101 and mod-102 tags.

### 15. Verify the final shape

```bash
ls -1 templates/mod-103-*.md | sort
find mod-103 -maxdepth 2 -type f | sort
```

**Expected output.** Seven template files; eight folder READMEs. The template list reads:

```
templates/mod-103-build-vs-buy.md
templates/mod-103-comparison-matrix.md
templates/mod-103-dlp-posture.md
templates/mod-103-export-readme.md
templates/mod-103-migration-memo.md
templates/mod-103-platform-handoff.md
templates/mod-103-secrets.md
templates/mod-103-selection-memo.md
```

(That is eight files. If `ls` returns seven, the `secrets` or `migration-memo` template is missing — re-run the step that produces it.)

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `templates/` contains exactly eight `mod-103-*.md` files, matching the list above.
- [ ] Each template's column names and section headings match the chapter it came from. (Spot-check: open `templates/mod-103-selection-memo.md` and confirm it has a row for each of the nine chapter-01 criteria, with criteria 1 and 2 labelled as disqualifiers.)
- [ ] `mod-103/` has eight subdirectories, each with a `README.md` of one short paragraph.
- [ ] Top-level `README.md` references `mod-103/` and names the chain: selection memo → build artefact → selection-depth or build-vs-buy.
- [ ] `git tag` lists `v0.3-mod-103-scaffold`.
- [ ] No template is filled in with example content. Templates are blanks; content belongs in `mod-103/{chapter-folder}/{workflow}/…`.

If any check fails, redo the step that produces it. The templates will not pay off unless they are consistent across the chain.

## Where this lab fits

- **Feeds** every exercise in mod-103. Exercises 01, 03, and 05 open `templates/mod-103-export-readme.md` and `templates/mod-103-secrets.md`; exercises 04 and 05 open `templates/mod-103-dlp-posture.md`; exercise 06 opens `templates/mod-103-comparison-matrix.md`; exercise 07 opens `templates/mod-103-build-vs-buy.md` and — on any workflow that turns out to be a platform ask — `templates/mod-103-platform-handoff.md`.
- **Reused by** every subsequent module in the track. mod-108 observability plans sit next to the n8n / Make / Power Automate exports in `mod-103/0X-…/`; mod-109 DLP reviews read the DLP-posture files; mod-110 deployment plans read the migration memos.
- **Does not duplicate** any of the seven mod-103 exercises. The lab is the shelf; the exercises are the books. Exercise 01 authors the `workflow.json` *content* for a real n8n workflow; the lab authors the `README.md` *blank* that goes next to it.

## Stretch (optional)

- **Thin the templates.** Pick the one template you believe you will never fill all fields of (likely the build-vs-buy matrix, which has seven columns) and trim one column that your organisation will never use (for example, Workspace Gemini if there is zero Workspace footprint). A leaner template gets reused more often.
- **Script the copy step.** Add a `Makefile` target: `make new-mod-103-workflow slug=foo platform=n8n` that creates `mod-103/02-n8n/{YYYY-MM-DD}-foo/` and copies the export README and secrets templates in with the date and slug pre-filled.
- **Diff mod-103 scaffolding against mod-102 scaffolding.** Note which conventions carried over (filename pattern, folder-README style, grep-check on secrets) and which did not. Converging on one convention across the track is a small ergonomic win.
