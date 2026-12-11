# Lab 01 — Stand up your Workflow Specialist desk repo

**Estimated effort:** 90 minutes · **Output:** a local git repository you keep for the rest of the track

## Objective

Scaffold the persistent working repository ("your desk") where every artifact this role produces — deferral contract, landscape map, brief triages, gate-routing notes, platform reconnaissance — will live from here on. The lab is pure setup and ergonomics: you leave with a clean git repo, a folder layout that matches the chapters, placeholder files you will fill in throughout mod-101 to mod-112, and an index you can read in thirty seconds.

This is not an exercise in authoring content. The content comes from the module exercises. The lab is the *shelf you put that content on*.

## Why bother with a repo

Two reasons.

1. **Everything you produce in this role is text.** Deferral contracts, briefs, cheat sheets, decision trees, SOPs, runbooks. A git repo is the right primitive — it diffs, it versions, it reviews, and it survives the laptop you are issued at your next job.
2. **A specialist who cannot show their desk looks like a generalist.** When a hiring manager asks "what do you carry into day one?", pointing at a folder structure is a stronger answer than a résumé bullet.

## Prerequisites

- Git installed locally (`git --version` returns a version number).
- A terminal on macOS, Linux, or Windows with a POSIX shell (WSL, Git Bash, or similar).
- Chapters 01 and 02 of this module read at least once — you will not fill the deferral contract here, but you will scaffold the file for it.

## Steps

### 1. Pick a parent directory and create the repo

Pick any parent directory you own; this lab uses `~/desk` as the placeholder. Substitute whatever path you prefer.

```bash
mkdir -p ~/desk/workflow-specialist-desk
cd ~/desk/workflow-specialist-desk
git init
```

**Expected output.** `git init` prints `Initialized empty Git repository in …/workflow-specialist-desk/.git/`. `ls -a` shows a single `.git` directory.

### 2. Create the folder scaffold

The folders mirror the five chapters, plus a couple of cross-cutting folders you will use every week. Create them in one go:

```bash
mkdir -p \
  01-position-and-deferral-contract \
  02-landscape-map \
  03-boundary-triage \
  04-gate-routing \
  templates \
  briefs \
  decisions
```

**Expected output.** `ls -1` lists all seven directories:

```
01-position-and-deferral-contract
02-landscape-map
03-boundary-triage
04-gate-routing
briefs
decisions
templates
```

**Why these folders.**

- `01-position-and-deferral-contract/` — the artifact from chapter 02 / exercise 01.
- `02-landscape-map/` — the artifact from chapter 03 / exercise 02.
- `03-boundary-triage/` — ongoing log of classifications from chapter 04 / exercise 03.
- `04-gate-routing/` — ongoing log of governance triages from chapter 05 / exercise 04.
- `templates/` — reusable blanks (brief-intake template, triage row template, redirect snippets).
- `briefs/` — one file per real-or-hypothetical brief that lands on you; a working archive.
- `decisions/` — one file per architectural decision record (ADR) you write (platform choice, composition call, promotion criteria).

### 3. Drop placeholder files into each folder

The repo should not have empty folders — git does not track them. Each folder gets a `README.md` naming what will live there, plus the first deliverable file as a stub.

```bash
cat > 01-position-and-deferral-contract/README.md <<'EOF'
# Deferral contract

The one-page deferral contract for my current (or target) role.
Co-sign with named primary owners; refresh quarterly.
See mod-101 chapter 02 and exercise 01.
EOF

cat > 01-position-and-deferral-contract/deferral-contract.md <<'EOF'
# Deferral contract — DRAFT

<!-- Fill in per mod-101 exercise 01. Three columns + footer. -->
EOF

cat > 02-landscape-map/README.md <<'EOF'
# Landscape map, 2026-12 baseline

Platform landscape organised by category (low-code iPaaS,
Microsoft enterprise stack, hyperscaler agent builders).
Refresh every quarter. See mod-101 chapter 03 and exercise 02.
EOF

cat > 02-landscape-map/landscape-map.md <<'EOF'
# Landscape map — DRAFT

<!-- Fill in per mod-101 exercise 02. Category table + six-axis summary. -->
EOF

cat > 03-boundary-triage/README.md <<'EOF'
# Boundary triage log

One entry per ambiguous "build us an AI workflow" ask.
Classify: workflow / application / agent / platform / composition.
See mod-101 chapter 04.
EOF

cat > 04-gate-routing/README.md <<'EOF'
# Gate-routing log

One entry per workflow brief that triggers a governance gate.
See mod-101 chapter 05.
EOF

cat > templates/README.md <<'EOF'
# Templates

Reusable blanks. Keep each template short enough that filling it
in a Slack reply takes under five minutes.
EOF

cat > briefs/README.md <<'EOF'
# Briefs archive

One file per real-or-hypothetical brief. Filename pattern:
YYYY-MM-DD-short-slug.md. Keep the original ask verbatim at the top.
EOF

cat > decisions/README.md <<'EOF'
# Decision records

One ADR per architectural decision. Lightweight format:
context, options considered, decision, consequences, date.
EOF
```

**Expected output.** `find . -type f -not -path './.git/*' | sort` returns exactly nine files (one `README.md` per folder plus two stub deliverables).

### 4. Write the top-level README index

The index is the file a hiring manager reads first. Keep it under a screen.

```bash
cat > README.md <<'EOF'
# Workflow Specialist Desk

Working repository for an AI Workflow Specialist. Everything I produce
in this role is text; this is where the text lives.

## Layout

| Folder | What lives here |
|---|---|
| `01-position-and-deferral-contract/` | The one-page deferral contract for my role (co-signed, refreshed quarterly). |
| `02-landscape-map/` | The 2026-12 platform landscape map plus the six-axis trade-off summary. |
| `03-boundary-triage/` | Log of "workflow vs. app vs. agent vs. platform" classifications. |
| `04-gate-routing/` | Log of governance-gate recognitions and routings. |
| `templates/` | Reusable blanks (intake template, triage row, redirect snippets). |
| `briefs/` | Archive of briefs that have landed on me. One file per brief. |
| `decisions/` | Architectural decision records. One file per decision. |

## Conventions

- Dates in file names: `YYYY-MM-DD-short-slug.md`.
- Every brief keeps the original ask verbatim at the top of the file.
- Every decision follows a lightweight ADR (context, options, decision, consequences, date).
- Refresh the deferral contract and the landscape map quarterly.

## Where this repo came from

Scaffolded during mod-101 lab 01 of the AI Workflow Specialist track.
EOF
```

**Expected output.** `cat README.md` prints the index above.

### 5. Add a `.gitignore` for the cruft that WILL appear

You will paste in artifacts from exercises and labs. Shield the repo from the junk that slips in with them.

```bash
cat > .gitignore <<'EOF'
# Editor / OS cruft
.DS_Store
Thumbs.db
*.swp
*.swo
.idea/
.vscode/

# Secrets — never in a desk repo
.env
.env.*
*.pem
*.key

# Local scratch
scratch/
tmp/
EOF
```

**Expected output.** `git status` shows an untracked `.gitignore` (and no files inside the two scratch folders — those are intentional).

### 6. Make the first commit

```bash
git add .
git commit -m "Scaffold Workflow Specialist desk per mod-101 lab 01"
```

**Expected output.** Git reports `10 files changed` (eight READMEs — one top-level, seven folder-level — two stub deliverables, and a `.gitignore`), with the master/main branch now at one commit. `git log --oneline` shows a single line.

### 7. Rename `main` if needed and set an initial tag

Some installs default to `master`. Pick `main`, then tag the empty-desk state.

```bash
git branch -M main
git tag v0.0-empty-desk
```

**Expected output.** `git branch --show-current` returns `main`; `git tag` lists `v0.0-empty-desk`. The tag is your anchor for "what the desk looked like before I filled it in" — useful when quarterly refreshes drift the files around.

### 8. Verify the final shape

Run the acceptance check:

```bash
tree -L 2 -a -I '.git' . || find . -maxdepth 2 -not -path './.git*' -not -path '.' | sort
```

**Expected output** (one of these shapes, depending on whether you have `tree` installed):

```
.
├── .gitignore
├── 01-position-and-deferral-contract
│   ├── README.md
│   └── deferral-contract.md
├── 02-landscape-map
│   ├── README.md
│   └── landscape-map.md
├── 03-boundary-triage
│   └── README.md
├── 04-gate-routing
│   └── README.md
├── README.md
├── briefs
│   └── README.md
├── decisions
│   └── README.md
└── templates
    └── README.md
```

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `git log --oneline` shows exactly one commit on `main`.
- [ ] `git tag` includes `v0.0-empty-desk`.
- [ ] `find . -type f -not -path './.git/*' | wc -l` returns `10` (seven folder READMEs + top-level README + two stubs + `.gitignore`).
- [ ] Every folder listed in the top-level `README.md` exists on disk.
- [ ] Opening the repo in a browser-rendered Markdown viewer makes the layout legible from the top-level `README.md` alone.

If any check fails, redo the step that produces it. Do not continue to lab 02 with a broken desk.

## Where this lab fits

- **Feeds** every exercise in mod-101: the deliverables from exercises 01–04 drop into the folders you just scaffolded.
- **Reused by** every subsequent module in the track. mod-102 onwards will ask you to save SOPs, runbooks, and specifications; they all land here.
- **Does not duplicate** exercise 01 (which authors the contract) or exercise 02 (which authors the map) — the lab is the shelf, the exercises are the books.

## Stretch (optional)

- Point the repo at a remote you control (`git remote add origin …` + `git push -u origin main`). Private is fine; the repo can contain client-shaped notes.
- Add a `CONTRIBUTING.md` that names one convention per folder (e.g., "every file in `briefs/` opens with the original ask verbatim"). Future-you will thank present-you.
- Add a `Makefile` with one target: `make new-brief slug=some-slug` that creates `briefs/YYYY-MM-DD-some-slug.md` with the intake template pre-filled. Stub it today; wire it up after lab 02.
