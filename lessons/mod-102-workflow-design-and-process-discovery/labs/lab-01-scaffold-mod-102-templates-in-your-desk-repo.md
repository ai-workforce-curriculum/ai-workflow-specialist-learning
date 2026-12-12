# Lab 01 — Scaffold mod-102 templates in your desk repo

**Estimated effort:** 60 minutes · **Output:** a new `mod-102/` folder tree in your desk repo with reusable Markdown templates for every artefact in this module, plus a top-level index update

## Objective

Put the shelf on the wall before you put the books on it. By the end of this lab you have one Markdown template per artefact that this module's exercises will produce — intake, pain-point inventory, over-promise log, AS-IS/TO-BE delta walk-through, baseline, projection, savings split, backlog, sponsor one-pager, spike brief, step-classification. Each template is the *blank*, lifted from the chapters; you do not fill any of them in here — the exercises do that.

The payoff is that when exercise 01 starts in an hour, you open a copy of the intake template and type; you do not re-derive it from the chapter.

## Why a template library, not ad-hoc authoring

Three forces push against ad-hoc authoring:

1. **Consistency across artefacts.** Exercise 01's intake feeds exercise 02's AS-IS feeds exercise 03's baseline feeds exercise 04's backlog. If every exercise re-invents the column names, the chain breaks at the first join. Shared templates lock the column names in.
2. **Audit-friendliness.** A sponsor, finance partner, or `ai-governance-analyst` picking up any one of your artefacts should recognise the section headings from the chapter they already read. Reinvented structure costs a re-explanation every time.
3. **Speed under pressure.** When the Slack ping lands at 10:00, you have forty minutes to run the discovery intake. You do not have time to write the intake template from memory. Opening `templates/mod-102-intake.md` and typing into it is the difference between "I'll get back to you" and "here's the first pass".

## Prerequisites

- **Desk repo from mod-101 lab 01.** You should have a working git repo (defaults to `~/desk/workflow-specialist-desk`) with the mod-101 folder scaffold, the top-level `README.md`, and at least two commits on `main`. If you have not run mod-101 lab 01, run it first — this lab extends that repo.
- Chapters 01–06 of this module read at least once. You will not author artefact *content* here, but you will copy section headings and column names out of the chapters.
- Git installed locally. A terminal with a POSIX shell.

## Steps

### 1. Open the desk repo on a fresh branch

```bash
cd ~/desk/workflow-specialist-desk
git checkout -b mod-102-lab-01-templates
```

**Expected output.** `git branch --show-current` returns `mod-102-lab-01-templates`.

### 2. Create the mod-102 folder tree

The folders mirror the six chapters plus two cross-cutting folders (`maps/` for BPMN files, `backlogs/` for scored sheets). Create them in one go:

```bash
mkdir -p \
  mod-102/01-discovery \
  mod-102/02-notation \
  mod-102/03-as-is-to-be \
  mod-102/04-baseline \
  mod-102/05-backlog \
  mod-102/06-patterns \
  mod-102/maps \
  mod-102/backlogs
```

**Expected output.** `ls -1 mod-102/` lists all eight directories.

**Why these folders.**

- `01-discovery/` — the intake, interview notes, pain-point inventory, and over-promise log that exercise 01 produces per candidate.
- `02-notation/` — the BPMN reading-exercises, DMN snippets, and your own tiny worked examples from chapter 02 / lab 02.
- `03-as-is-to-be/` — the delta walk-throughs; the BPMN files themselves live in `mod-102/maps/`.
- `04-baseline/` — the baseline / projection / savings tables.
- `05-backlog/` — scored backlogs and spike briefs; the signed one-pagers live in `mod-102/backlogs/`.
- `06-patterns/` — step-classification tables and your own domain decision tree.
- `maps/` — BPMN files (`.bpmn`, `.png`) and any DMN (`.dmn`) you author.
- `backlogs/` — signed sponsor one-pagers, one file per quarter.

### 3. Author the chapter-01 discovery templates

Three templates: the intake, the pain-point inventory, and the over-promise log. Each mirrors the chapter-01 tables exactly — do not simplify.

```bash
cat > templates/mod-102-intake.md <<'EOF'
# Process-Discovery Intake — {YYYY-MM-DD} — {short-slug}

> **Who filled this out:** sponsor (preferred) / specialist from sponsor interview
> **Signed-off by:** …

| Field | Answer |
|---|---|
| Business outcome being improved | … |
| Who performs the process today | … |
| Trigger | … (email arrives / schedule fires / user clicks / webhook posts) |
| Output | … (named artefact that exists at end of a run; "a better experience" is not an output) |
| Systems involved | … (one line per system) |
| Volume | … (range per week or per month; `unknown` if not yet counted) |
| Estimated time per occurrence | … (sponsor's estimate; expect 2–3× off either way) |
| Pain points named by the sponsor | … (sponsor's own words, in quotes) |
| Known constraints | … (compliance, residency, confidentiality, union, licensing) |
| What "done" looks like | … (one or two sentences) |

## To confirm in interviews

- …
- …

*Blank fields: mark `unknown`, never a filler phrase. See mod-102 chapter 01.*
EOF

cat > templates/mod-102-pain-points.md <<'EOF'
# Pain-point Inventory — {YYYY-MM-DD} — {short-slug}

| Pain point | Observable / Preference | Evidence (interview quote + role) | Severity (sponsor, 1–5) |
|---|---|---|---|
| … | … | … | … |

**Rules (from mod-102 chapter 01).**
- Observable pain is waste you could witness on video.
- Preference pain is "I wish it were faster".
- Only observable pain survives into the TO-BE (chapter 03) and the score (chapter 05).
- Severity is the sponsor's column. Do not argue them down.
EOF

cat > templates/mod-102-over-promise-log.md <<'EOF'
# Over-Promise Log — {YYYY-MM-DD} — {short-slug}

Three moments in the interviews where a junior specialist would have over-promised. For each row:

| # | Over-promise sentence (verbatim) | Downstream artefact it would corrupt | Honest redirect (as you would say it) |
|---|---|---|---|
| 1 | … | chapter 03 TO-BE / chapter 04 baseline / chapter 05 score | … |
| 2 | … | … | … |
| 3 | … | … | … |

**The four shapes (from mod-102 chapter 01).**
- "AI can read any PDF" → "high-confidence fields from consistent suppliers; long-tail needs review or retraining".
- "AI handles all edge cases" → "happy path plus top two or three exceptions; the long tail still routes to you".
- "We'll ship in two weeks" → "working demo in two weeks on sample data; production 6–10 weeks after governance gates".
- "The AI won't make mistakes" → "it errs at some measurable rate; the design is threshold + fallback + review for low-confidence cases".
EOF
```

**Expected output.** `ls -1 templates/mod-102-*.md` returns three files.

### 4. Author the chapter-03 delta walk-through template

The BPMN files themselves live in `mod-102/maps/`; the delta template captures the written reading of the pair.

```bash
cat > templates/mod-102-delta.md <<'EOF'
# AS-IS / TO-BE Delta — {YYYY-MM-DD} — {short-slug}

> **AS-IS file:** `mod-102/maps/{slug}-as-is.bpmn` (+ `.png`)
> **TO-BE file:** `mod-102/maps/{slug}-to-be.bpmn` (+ `.png`)
> **AS-IS signed off by operator:** … (link to Teams/email confirmation)

## Per-step delta

| AS-IS step | AS-IS lane | TO-BE state | Change label | Notes |
|---|---|---|---|---|
| … | … | … | `automated` / `eliminated` / `moved` / `unchanged` | … |

New TO-BE steps:

| New step | TO-BE lane | Pattern | Notes |
|---|---|---|---|
| … | … | `AI-assist` / `AI-automate` / `configured-agent` / `no AI` | … |

## Per-lane delta

| Lane | AS-IS | TO-BE | Verdict |
|---|---|---|---|
| … | … | … | shrank / grew / disappeared / appeared / unchanged |

**Growth-in-review callout.** Any lane that shrank but still has non-zero review work in the TO-BE must be named here; its review time is not zero (chapter 04).

## Per-handoff delta

- AS-IS handoff count (lane-boundary crossings): …
- TO-BE handoff count: …
- One-sentence read of the change: … (a handoff count that does not fall while automation is added is a signal that savings will be modest)

## Pattern labels — feeds exercise 05

List every new TO-BE step and its pattern label. Copy this block into `mod-102/06-patterns/{slug}-step-classification.md` when running exercise 05.
EOF
```

**Expected output.** `wc -l templates/mod-102-delta.md` returns roughly 30 lines; `head -1` returns the title line.

### 5. Author the chapter-04 baseline templates

Three templates: baseline table, projection table, and savings split. The column names must match `exercise-03`'s acceptance criteria exactly, so later exercises do not drift.

```bash
cat > templates/mod-102-baseline.md <<'EOF'
# Baseline Manual-Time Measurement — {YYYY-MM-DD} — {short-slug}

> **Frequency per month:** … (counted source: mailbox count / ticket count / billing record / `needs-research`)
> **AS-IS map referenced:** `mod-102/maps/{slug}-as-is.bpmn`

| # | Step (AS-IS) | Lane | Median per-run time (s) | Exception rate (%) | Exception overhead (s) | Evidence | Notes |
|---|---|---|---|---|---|---|---|
| 1 | … | … | … | … | … | `observed-live` / `interview-quote` / `sponsor-estimate` / `vendor-benchmark` / `needs-research` | … |

## Totals

- Per-run happy-path time (sum of medians): … s
- Exception overhead per month: `frequency × sum(exception_rate × exception_overhead_s)` = … s
- Baseline per month: `frequency × sum(medians) + exception_overhead_per_month` = … s ≈ … operator-hours/month

**Rules (from mod-102 chapter 04).**
- Median, not mean. Exceptions on their own line.
- Every row has an evidence cell. No blank evidence.
- Round sensibly. 30 s is a step; 15 s is noise.
EOF

cat > templates/mod-102-projection.md <<'EOF'
# Projected Savings — {YYYY-MM-DD} — {short-slug}

| # | Step | Class | Projected per-step time (s) | Confidence (H/M/L) | Justification |
|---|---|---|---|---|---|
| 1 | … | `AI-automate` / `AI-assist` / `not-feasible` / `no-AI` | … | … | … |

**Required justifications (from mod-102 chapter 04).**
- `AI-automate` rows: name the confidence threshold and the implied fallback rate.
- `AI-assist` rows: name a non-zero projected review time.
- `not-feasible` rows: name the reason. "Too hard" is not a reason.

## Projected totals

- Happy-path high-confidence per-run: … s
- Happy-path low-confidence per-run (routes through review): … s
- Weighted per-run average: `p_high × t_high + p_low × t_low` = … s
- Projected exception overhead: … s/month (size separately; do not assume it disappears)
- Projected total per month: … s ≈ … operator-hours/month
EOF

cat > templates/mod-102-savings-split.md <<'EOF'
# Savings Split — {YYYY-MM-DD} — {short-slug}

> **Baseline per month:** … operator-hours
> **Projected per month:** … operator-hours
> **Raw delta:** … operator-hours

## Anti-conflation split (required deliverable)

| Savings term | Definition | Rows | Hours/month |
|---|---|---|---|
| Automate savings | Time saved because an AI-automate step replaced a human step entirely, with no review remaining | … | … |
| Assist savings | Time saved because an AI-assist step reduced a human step but did not remove it | … | … |
| Review remaining | Time that STAYS on the human lane as review of AI output; NOT savings | … | … |

**Sanity check.** `Automate savings + Assist savings + Review remaining ≈ Baseline − Projected + Review remaining`. The `Review remaining` row is non-zero whenever there is any AI-assist row above.

## Low-confidence rows flagged

Rows with `Confidence = L` or `vendor-benchmark` evidence without personally reviewed methodology:
- … → spike candidate (see mod-102 chapter 05 and `templates/mod-102-spike-brief.md`)
EOF
```

**Expected output.** `ls -1 templates/mod-102-*.md | wc -l` returns 7 so far (3 from step 3 + 1 from step 4 + 3 from step 5).

### 6. Author the chapter-05 backlog templates

```bash
cat > templates/mod-102-backlog.md <<'EOF'
# Workflow Backlog — {YYYY-QN} — {team-slug}

| # | Candidate | Description | Baseline (hrs/month) | Impact (1–5) | Likelihood (1–5) | Effort (1–5, inverted) | Score | Routing | Hand-off target |
|---|---|---|---|---|---|---|---|---|---|
| A | … | … | … | … | … | … | `=I×L×E` | `build` / `spike` / `defer` / `hand-off` | `agentic-ai-engineer` / `applied-ai-engineer` / `ai-augmented-analyst` / `ai-augmented-consultant` / `agent-platform-engineer` / `ai-enablement-lead` / — |

## Justifications

For each row, one sentence per factor (chapter 05 rule: "if you can't justify a factor in one sentence, you haven't understood the candidate yet").

- **A — Impact:** … (cites chapter-04 baseline number)
- **A — Likelihood:** … (cites which of the six Likelihood-5 conditions are satisfied)
- **A — Effort:** … (cites sprint count and new integrations)

## Anti-pattern checks (from mod-102 chapter 05)

- [ ] No row scores exactly `3 × 3 × 3 = 27` without a defended "why not 2 or 4" per factor.
- [ ] No "strategic" bump on a 2-2-2 candidate; strategic overrides are a separate column, not a score fudge.
- [ ] No low-Likelihood row buried without a `spike` routing.
- [ ] Every row has a baseline or a flag that it is pre-score.
EOF

cat > templates/mod-102-sponsor-summary.md <<'EOF'
# Sponsor Summary — {YYYY-MM-DD} — {team-slug}

> **To:** {sponsor name}
> **From:** {specialist name}
> **Purpose:** prioritisation sign-off for the quarter

## Top candidates

| # | Candidate | Score | Routing |
|---|---|---|---|
| A | … | … | build / spike / defer / hand-off (→ {peer}) |

## One sentence per factor per candidate

- **A — Impact:** …
- **A — Likelihood:** …
- **A — Effort:** …
- (repeat for each top-N candidate)

## Routing decisions

- **A — Build:** proceed, next milestone on {date}.
- **D — Spike:** see attached brief; 5 days; decision criterion is {condition}.
- **F — Hand off to {peer}:** intake + AS-IS/TO-BE sent on {date}.

## Signing line

"I agree with this prioritisation and routing. Candidate A proceeds to build; candidate D proceeds to spike with the brief attached; candidate F is handed off to {peer}."

Signed: ____________________   Date: __________

*Collect the signature in writing — Teams message, email reply, or signed printout. Vague `hand off to engineering` is a signal the peer has not been identified; replace with a specific peer role.*
EOF

cat > templates/mod-102-spike-brief.md <<'EOF'
# Spike Brief — {YYYY-MM-DD} — {candidate-slug}

- **Question (one sentence):** … (e.g., "Can we obtain a counted source for close-exception frequency within one week?")
- **Evidence to gather:**
  - … (specific artefact — a mailbox count, a sample of 50 anonymised PDFs, a signed sponsor availability)
  - …
- **Decision criterion (one sentence, checkable at timebox end):** … (e.g., "If the mailbox count returns a number within 20% of the sponsor's estimate AND a sponsor is signed, Likelihood moves to 4.")
- **Timebox:** … calendar days (default 3; maximum 5)
- **If the criterion is not met at timebox end:** defer with return condition `{condition}`. Second spikes become stalled builds; do not run one.
EOF
```

**Expected output.** `ls -1 templates/mod-102-*.md | wc -l` returns 10 (adds backlog, sponsor summary, spike brief).

### 7. Author the chapter-06 step-classification template

```bash
cat > templates/mod-102-step-classification.md <<'EOF'
# Step Classification — {YYYY-MM-DD} — {slug}

For every step in the TO-BE, run the chapter-06 four-question decision tree (deterministic? → human sign-off? → auto-approvable with threshold? → agent-shaped?) and record:

| # | Step | Pattern | Reason (one sentence) | Named risk | Named control |
|---|---|---|---|---|---|
| 1 | … | `no AI` / `AI-assist` / `AI-automate` / `configured-agent-in-step` | … | … | … |

**Control requirements (from mod-102 chapter 06).**
- Every `AI-automate` row names a confidence threshold in the control cell.
- Every `AI-assist` row names a non-zero review step as its control.
- Every `configured-agent-in-step` row names its budget or stop condition as its control.

**Hand-off trigger.** If a step fails the tool-authoring test or the UI test (chapter 06), note the step here and raise a hand-off in `mod-102/backlogs/`:

- To `agentic-ai-engineer`: novel tool authoring, multi-agent orchestration, state-graph work.
- To `applied-ai-engineer`: bespoke UI not already an admin canvas, message channel, or output surface.
EOF
```

**Expected output.** `ls -1 templates/mod-102-*.md | wc -l` returns 11.

### 8. Add short READMEs to each `mod-102/` folder

Each folder gets a one-paragraph README naming what lives there and which template to copy in when you fill it.

```bash
cat > mod-102/01-discovery/README.md <<'EOF'
# Discovery artefacts (mod-102 chapter 01)

One folder per candidate process: `YYYY-MM-DD-{slug}/` containing `intake.md`,
`interview-notes.md`, `pain-points.md`, `over-promise-log.md`.
Copy templates from `templates/mod-102-intake.md`,
`templates/mod-102-pain-points.md`, and `templates/mod-102-over-promise-log.md`.
EOF

cat > mod-102/02-notation/README.md <<'EOF'
# Notation drills (mod-102 chapter 02)

Reading exercises on BPMN 2.0 and DMN 1.4 — small worked examples,
diffed BPMN XML, DMN snippets. Lab 02's output lands here.
BPMN files themselves live in `mod-102/maps/`.
EOF

cat > mod-102/03-as-is-to-be/README.md <<'EOF'
# AS-IS / TO-BE deltas (mod-102 chapter 03)

One `delta.md` per candidate, generated from `templates/mod-102-delta.md`.
The BPMN files the delta references live in `mod-102/maps/{slug}-as-is.bpmn`
and `mod-102/maps/{slug}-to-be.bpmn`.
EOF

cat > mod-102/04-baseline/README.md <<'EOF'
# Baseline / projection / savings (mod-102 chapter 04)

One folder per candidate: `baseline.md`, `projection.md`, `savings-split.md`,
all generated from the three mod-102 chapter-04 templates. The savings-split
is the anti-conflation deliverable — `review remaining` is never missing.
EOF

cat > mod-102/05-backlog/README.md <<'EOF'
# Backlog working notes (mod-102 chapter 05)

Draft scoring tables and spike briefs. The signed sponsor one-pagers get
promoted to `mod-102/backlogs/{YYYY-QN}-sponsor-summary.md` at sign-off.
EOF

cat > mod-102/06-patterns/README.md <<'EOF'
# Step classification and your own decision tree (mod-102 chapter 06)

One `step-classification.md` per candidate (from `templates/mod-102-step-classification.md`),
plus `decision-tree.md` — your domain-specific one-page version of chapter 06's four-question tree.
EOF

cat > mod-102/maps/README.md <<'EOF'
# BPMN and DMN files (mod-102 chapter 02, 03)

Filename convention: `{YYYY-MM-DD}-{slug}-as-is.bpmn`,
`{YYYY-MM-DD}-{slug}-to-be.bpmn`, `{YYYY-MM-DD}-{slug}.dmn`. Export PNG
alongside each BPMN for sponsor-facing viewing.
EOF

cat > mod-102/backlogs/README.md <<'EOF'
# Signed backlogs (mod-102 chapter 05)

One sponsor-signed one-pager per quarter: `{YYYY-QN}-sponsor-summary.md`.
Only promote a draft here once the signature is captured in writing.
EOF
```

**Expected output.** `find mod-102 -name README.md | wc -l` returns 8.

### 9. Update the top-level README index

The top-level index exists from mod-101 lab 01. Add a mod-102 row so the shelf is discoverable.

Open `README.md` and add this row to the `## Layout` table, just below the mod-101 row for `decisions/`:

```markdown
| `mod-102/` | Working artefacts for the mod-102 pipeline — discovery, AS-IS/TO-BE maps, baselines, scored backlogs, step classifications. |
```

Then append a short note at the bottom of the file so the convention is captured:

```markdown
## mod-102 templates

- Reusable blanks for every artefact in mod-102 live in `templates/mod-102-*.md`.
- The six chapter folders under `mod-102/` plus `mod-102/maps/` and `mod-102/backlogs/` hold filled-in instances.
- Chain: `01-discovery/` feeds `03-as-is-to-be/` feeds `04-baseline/` feeds `05-backlog/`. `06-patterns/` reads off the TO-BE.
```

**Expected output.** `grep -c mod-102 README.md` returns at least 4.

### 10. Commit template library and scaffold separately

Two commits keep the template library reusable without diffing through folder-structure noise.

```bash
git add templates/mod-102-*.md
git commit -m "Add mod-102 template library per mod-102 lab 01"

git add mod-102/ README.md
git commit -m "Scaffold mod-102 folder tree and index per mod-102 lab 01"
```

**Expected output.** `git log --oneline` shows two new commits on top of the mod-101 lab commits.

### 11. Merge back to `main` and tag

```bash
git checkout main
git merge --ff-only mod-102-lab-01-templates
git branch -d mod-102-lab-01-templates
git tag v0.2-mod-102-scaffold
```

**Expected output.** `git tag` now includes `v0.2-mod-102-scaffold` alongside the mod-101 tags. `git log --oneline main` shows the two new commits.

### 12. Verify the final shape

```bash
ls -1 templates/mod-102-*.md | sort
find mod-102 -maxdepth 2 -type f | sort
```

**Expected output.** Eleven template files; eight folder READMEs. The template list reads:

```
templates/mod-102-backlog.md
templates/mod-102-baseline.md
templates/mod-102-delta.md
templates/mod-102-intake.md
templates/mod-102-over-promise-log.md
templates/mod-102-pain-points.md
templates/mod-102-projection.md
templates/mod-102-savings-split.md
templates/mod-102-sponsor-summary.md
templates/mod-102-spike-brief.md
templates/mod-102-step-classification.md
```

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `templates/` contains exactly eleven `mod-102-*.md` files, matching the list above.
- [ ] Each template's column names and section headings match the chapter it came from. (Spot-check: open `templates/mod-102-baseline.md` and confirm it has columns `Median per-run time`, `Exception rate`, `Exception overhead`, and `Evidence` — these are the chapter-04 names.)
- [ ] `mod-102/` has eight subdirectories, each with a `README.md` of one short paragraph.
- [ ] Top-level `README.md` references `mod-102/` and names the chain: discovery → AS-IS/TO-BE → baseline → backlog.
- [ ] `git tag` lists `v0.2-mod-102-scaffold`.
- [ ] No template is filled in with example content. Templates are blanks; content belongs in `mod-102/{chapter}/{candidate}/…`.

If any check fails, redo the step that produces it. The templates will not pay off unless they are consistent across the chain.

## Where this lab fits

- **Feeds** every exercise in mod-102. Exercise 01 opens `templates/mod-102-intake.md`; exercise 02 opens `templates/mod-102-delta.md`; exercises 03–05 open the baseline, backlog, and step-classification templates in turn.
- **Reused by** every subsequent module in the track. mod-103's platform spec, mod-104's API wiring, mod-108's evaluation plans — all of them will add templates alongside the mod-102 ones under the same convention.
- **Does not duplicate** exercise 01 (which authors the intake *content* for a candidate), exercise 02 (which authors AS-IS/TO-BE maps for one process), exercise 03 (which fills the baseline for that process), exercise 04 (which scores five candidates), or exercise 05 (which classifies eight steps). The lab is the shelf; the exercises are the books.

## Stretch (optional)

- **Thin the templates.** Pick the one template you believe you will never fill in all fields of (likely the backlog, which has many columns) and remove the two columns you are least likely to use on every candidate. A leaner template gets reused more often. The one column you cannot remove from the baseline: `evidence` — every other row's credibility keys off it.
- **Script the copy step.** Add a `Makefile` target: `make new-candidate slug=foo` that creates `mod-102/01-discovery/{YYYY-MM-DD}-foo/` and copies the chapter-01 templates in with the date and slug pre-filled. Wire it after you have used the templates on one real candidate; premature automation here is not useful.
- **Lift the backlog template to a spreadsheet.** CSV is fine; Google Sheets or Excel works too. Keep the Markdown copy as the source of truth and export to the spreadsheet for scoring. The scoring arithmetic is a formula-friendly workload; see lab 03 for how to encode similar arithmetic in a sheet.
- **Diff mod-102 scaffolding against mod-101 scaffolding.** Note which conventions carried over (filename pattern, folder README style) and which did not. Converging on one convention across the track is a small ergonomic win.
