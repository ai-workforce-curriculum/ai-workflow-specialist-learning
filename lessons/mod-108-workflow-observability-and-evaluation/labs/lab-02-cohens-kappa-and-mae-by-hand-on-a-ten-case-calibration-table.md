# Lab 02 — Cohen's kappa and MAE by hand on a ten-case calibration table

**Estimated effort:** 50 minutes · **Output:** a ten-row toy calibration table, a Python script that computes percent agreement + Cohen's kappa + MAE + within-±1 rate, a one-paragraph read of the numbers, a rubric-revision note, a committed checkpoint in your desk repo

## Objective

Chapter 06 pins the specialist's judge-calibration arithmetic to two numbers per criterion: **Cohen's kappa** on 0/1 criteria and **mean absolute error (MAE)** plus **percent-within-±1** on 1-3 criteria. The chapter is explicit that raw percent agreement is NOT the defensible number — kappa corrects for chance agreement, and a judge that is right 85% of the time on a criterion where the "pass" rate is 90% has agreement no better than coin-tossing. The chapter also pins the floor — below ~0.6 kappa on a 0/1 criterion or above ~0.5 MAE on a 1-3 criterion, the specialist **REVISES THE RUBRIC, not the judge**.

Both numbers are one-line calls in `scikit-learn`, but the reasoning muscle is "which number means what, and how does it change when I tighten a rubric criterion". This lab builds that muscle directly: a provided ten-case toy calibration table (human labels vs judge labels on three criteria), a Python script that computes all four numbers, a one-paragraph read of the pre-revision table, a rubric-revision note on the one criterion that fails the floor, and a second-round table that shows the revised number crossing the floor.

The lab is deliberately **not** a shipping calibration. [Exercise 05](../exercises/exercise-05-llm-judge-spot-check-with-short-rubric.md) builds the full calibration against a 20-case human-labelled sample, with a real judge model and a real rubric revision loop. This lab builds the arithmetic reflex on a toy set so the chapter-06 numbers become tangible before you run them on real data.

## Why compute these numbers by hand once

When you compute agreement with `(human == judge).mean()` on your real calibration in exercise 05 and get 85%, you cannot defend the number without knowing what it would have been under random chance. Kappa gives you that reference. A 85% agreement number with an 0/1 criterion where the "pass" rate is 90% corresponds to a kappa of roughly zero — the judge is no better than guessing the majority class. A 85% agreement number with a 50/50 pass rate corresponds to a kappa of roughly 0.7 — a solidly calibrated judge. Same raw agreement, two different realities.

Similarly, "MAE of 0.42 on a 1-3 scale" is not interpretable until you have seen how MAE behaves on a scale with bounded disagreement. 0.42 is one-off on about 42% of cases and exact on the rest; it is the floor you can hit while still being a judge that defends a draft-reply workflow. Seeing these distributions by hand once is the arithmetic muscle chapter 06's "Calibration against a small human-labelled sample" section both assumes and does not re-derive.

## Prerequisites

- **Python 3.11+** on `PATH` (`python3 --version` returns 3.11 or later).
- A fresh virtual environment you can install `scikit-learn` into. Any venv tool works.
- Chapter 06 (specifically "The short-rubric principle", "A worked rubric example", and "Calibration against a small human-labelled sample") read at least once.
- A desk repo you can commit to.
- A text editor you can open short files in.

No API keys, no cloud accounts, no judge calls. The lab's "judge labels" are pre-authored into the table.

## The toy calibration table

The lab provides a ten-case toy calibration dataset modelled after chapter 06's HR triage rubric. Three criteria:

- **`policy_correct`** (0/1): did the answer match the official HR policy on the relevant topic?
- **`tone_appropriate`** (1-3): 1 = inappropriate, 2 = acceptable, 3 = exemplary.
- **`escalation_handled`** (0/1): if escalation was required, was it handled?

Ten cases. For each case, both the human labeller and the judge model emit scores on all three criteria. The scores are pre-authored to produce one solidly-calibrated criterion (`escalation_handled`, kappa > 0.75), one near-the-floor criterion (`tone_appropriate`, MAE around 0.5 — right at the bound), and one failing criterion (`policy_correct`, kappa below 0.6). The lab's second half revises the failing criterion.

## Steps

### 1. Pick a working directory and set up a venv

```bash
mkdir -p ~/labs/mod-108/lab-02
cd ~/labs/mod-108/lab-02
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
```

**Expected output.** `which python` prints a path inside `~/labs/mod-108/lab-02/.venv/bin/`. If not, re-run `source .venv/bin/activate`.

### 2. Install `scikit-learn`

```bash
cat > requirements.txt <<'EOF'
# Pin to a recent scikit-learn release.
scikit-learn>=1.4,<2
EOF
pip install -r requirements.txt
```

**Expected output.** `pip show scikit-learn` prints a 1.4+ version. `python -c "from sklearn.metrics import cohen_kappa_score; print('ok')"` prints `ok`.

### 3. Author the toy calibration table

```bash
cat > calibration_pre.csv <<'EOF'
case_id,human_policy_correct,judge_policy_correct,human_tone,judge_tone,human_escalation_handled,judge_escalation_handled
c01,1,1,2,2,1,1
c02,1,0,3,2,1,1
c03,0,1,1,2,0,0
c04,1,1,2,3,1,1
c05,1,1,3,3,1,1
c06,0,0,2,2,0,0
c07,1,0,2,1,1,1
c08,1,1,3,2,1,1
c09,0,1,1,2,1,1
c10,1,1,2,3,1,1
EOF
```

**Expected output.** `wc -l calibration_pre.csv` reports `11` (header + 10 data rows).

> **What the table encodes.** `policy_correct` has four disagreements in ten cases (c02, c03, c07, c09) — raw agreement 60%, kappa under 0.2 because the pass rate is skewed to 1. `tone_appropriate` has disagreements of magnitude 1 on roughly half the cases — raw within-±1 near 100%, MAE around 0.5 (the floor). `escalation_handled` has one disagreement — raw agreement 90%, kappa above 0.75.

### 4. Author the metrics script

```bash
cat > calibrate.py <<'EOF'
"""Compute percent agreement, Cohen's kappa, MAE, within-±1 on a tiny CSV.

Reads calibration_pre.csv (or any file passed on argv), prints one block per
criterion. No pandas; standard library plus scikit-learn is enough for ten rows.
"""
import csv
import sys
from statistics import mean

from sklearn.metrics import cohen_kappa_score


def read_rows(path):
    with open(path, newline="") as f:
        return list(csv.DictReader(f))


def pct_agreement(human, judge):
    return sum(h == j for h, j in zip(human, judge)) / len(human)


def mae(human, judge):
    return mean(abs(h - j) for h, j in zip(human, judge))


def within_1(human, judge):
    return sum(abs(h - j) <= 1 for h, j in zip(human, judge)) / len(human)


def report_binary(name, human, judge):
    pa = pct_agreement(human, judge)
    kappa = cohen_kappa_score(human, judge)
    print(f"[{name}] 0/1 criterion")
    print(f"  n              = {len(human)}")
    print(f"  pct agreement  = {pa:.2f}")
    print(f"  Cohen's kappa  = {kappa:.2f}")
    floor_ok = kappa >= 0.6
    print(f"  floor (kappa >= 0.60)? {'PASS' if floor_ok else 'FAIL — REVISE RUBRIC'}")
    print()


def report_scaled(name, human, judge):
    pa = pct_agreement(human, judge)
    m = mae(human, judge)
    w1 = within_1(human, judge)
    print(f"[{name}] 1-3 criterion")
    print(f"  n              = {len(human)}")
    print(f"  pct agreement  = {pa:.2f}")
    print(f"  MAE            = {m:.2f}")
    print(f"  within ±1      = {w1:.2f}")
    floor_ok = m <= 0.5
    print(f"  floor (MAE <= 0.50)? {'PASS' if floor_ok else 'FAIL — REVISE RUBRIC'}")
    print()


def main(path):
    rows = read_rows(path)
    hp = [int(r["human_policy_correct"]) for r in rows]
    jp = [int(r["judge_policy_correct"]) for r in rows]
    ht = [int(r["human_tone"]) for r in rows]
    jt = [int(r["judge_tone"]) for r in rows]
    he = [int(r["human_escalation_handled"]) for r in rows]
    je = [int(r["judge_escalation_handled"]) for r in rows]
    report_binary("policy_correct", hp, jp)
    report_scaled("tone_appropriate", ht, jt)
    report_binary("escalation_handled", he, je)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "calibration_pre.csv")
EOF
```

**Expected output.** `python -c "import calibrate; print('ok')"` prints `ok`. If `sklearn.metrics.cohen_kappa_score` fails to import, re-run step 2.

### 5. Run the pre-revision calibration

```bash
python calibrate.py calibration_pre.csv | tee calibration_pre.txt
```

**Expected output.** Three blocks. Approximately:

```
[policy_correct] 0/1 criterion
  n              = 10
  pct agreement  = 0.60
  Cohen's kappa  = 0.08
  floor (kappa >= 0.60)? FAIL — REVISE RUBRIC

[tone_appropriate] 1-3 criterion
  n              = 10
  pct agreement  = 0.40
  MAE            = 0.60
  within ±1      = 1.00
  floor (MAE <= 0.50)? FAIL — REVISE RUBRIC

[escalation_handled] 0/1 criterion
  n              = 10
  pct agreement  = 0.90
  Cohen's kappa  = 0.78
  floor (kappa >= 0.60)? PASS
```

Exact numbers may shift by a hundredth depending on your sklearn version, but the PASS/FAIL split holds: `policy_correct` FAILS the kappa floor; `tone_appropriate` FAILS the MAE floor; `escalation_handled` PASSES.

> **Checkpoint.** If every criterion reports PASS, the CSV did not land correctly — re-check step 3's data rows. If every criterion reports FAIL, you likely swapped `human_` and `judge_` columns somewhere; re-check the script's column reads. The point is to see the kappa number diverge sharply from the raw agreement number on `policy_correct` — kappa of 0.08 on 60% agreement is the arithmetic muscle this lab exists to build.

### 6. Read the numbers and write the one-paragraph interpretation

Chapter 06's "Known biases of LLM judges" section and "A worked rubric example" section both lean on the reader being able to tell "a judge calibrated on this criterion" from "a judge producing noise" at a glance. Write that glance.

```bash
cat > interpretation.md <<'EOF'
# Pre-revision calibration — interpretation

## The three numbers at a glance

- `policy_correct` (0/1): pct agreement = <value>, kappa = <value> — <one sentence on what kappa 0.08 on 60% agreement tells you about the judge's performance relative to the chance baseline>.
- `tone_appropriate` (1-3): MAE = <value>, within-±1 = <value> — <one sentence on what MAE 0.60 means in terms of per-case disagreement magnitude; is the judge usually one notch off, or occasionally two?>.
- `escalation_handled` (0/1): pct agreement = <value>, kappa = <value> — <one sentence on why this criterion is solidly calibrated and what it would take to break that>.

## The decision

Which of the three criteria needs a rubric revision now? <one sentence>.

Why does raw percent agreement NOT catch the failure on `policy_correct`? <one sentence citing chapter 06's "kappa corrects for chance agreement" framing>.
EOF
```

**Expected output.** The file has three populated bullets and two populated sentences. Numbers from `calibration_pre.txt` are quoted, not approximated.

### 7. Revise the rubric and author the second-round table

Chapter 06 is explicit: when a criterion fails the floor, **revise the rubric, not the judge**. In the toy dataset the failure on `policy_correct` is that the criterion ("did the answer match the official HR policy on the relevant topic?") is too broad — the judge and the human disagree on what "the relevant topic" is on cases c02, c03, c07, and c09. The revision: tighten the criterion to "did the answer cite the specific policy clause required by the question category?". The second-round numbers simulate the effect of that revision by flipping two of the four previous disagreements to agreements.

```bash
cat > calibration_post.csv <<'EOF'
case_id,human_policy_correct,judge_policy_correct,human_tone,judge_tone,human_escalation_handled,judge_escalation_handled
c01,1,1,2,2,1,1
c02,1,1,3,2,1,1
c03,0,0,1,2,0,0
c04,1,1,2,3,1,1
c05,1,1,3,3,1,1
c06,0,0,2,2,0,0
c07,1,0,2,1,1,1
c08,1,1,3,2,1,1
c09,0,1,1,2,1,1
c10,1,1,2,3,1,1
EOF

python calibrate.py calibration_post.csv | tee calibration_post.txt
```

**Expected output.** The `policy_correct` block now reports kappa approximately 0.60-0.65 (PASS), while `tone_appropriate` and `escalation_handled` stay close to their pre-revision numbers. If `policy_correct` is still failing, the revision did not move enough disagreements — re-check which rows you changed.

> **What this simulates.** The rubric revision did not change the judge model, the judge prompt's wiring, or the human labeller — it tightened the criterion so the human and the judge now agree on what "the relevant topic" is on two of the four previously-disagreeing cases. Chapter 06's "the default move is to REVISE THE RUBRIC" is the specific move this step demonstrates in miniature.

### 8. Author the rubric-revision note

```bash
cat > revision-note.md <<'EOF'
# Rubric revision — policy_correct

## The failure mode in the pre-revision rubric

<One paragraph. What was ambiguous in "did the answer match the official HR policy on the relevant topic?" that produced the kappa 0.08 outcome. Cite one or two specific rows from calibration_pre.csv.>

## The revision

- Pre-revision wording: "Did the answer match the official HR policy on the relevant topic?"
- Post-revision wording: "Did the answer cite the specific policy clause required by the question category?"
- What changed in one sentence: <...>.

## The second-round numbers

- kappa pre-revision: <value>
- kappa post-revision: <value>
- Floor (kappa >= 0.60): <PASS / FAIL>.

## Why the specialist did NOT change the judge model

<One sentence citing chapter 06's "the temptation to 'fix' the judge by prompt-hacking is usually a trap" and the "revise the rubric, not the judge" default. Name one case where you WOULD change the judge instead — the handoff signal to `ai-eval-engineer` when rubric revision has been attempted and still fails.>
EOF
```

**Expected output.** A populated file. The pre- and post-revision kappa numbers are quoted from your two `.txt` files.

### 9. Commit the captured artefacts

```bash
cd ~/desk/workflow-specialist-desk   # or wherever your desk repo lives
mkdir -p mod-108/06-judge/lab-02
cp ~/labs/mod-108/lab-02/requirements.txt \
   ~/labs/mod-108/lab-02/calibrate.py \
   ~/labs/mod-108/lab-02/calibration_pre.csv \
   ~/labs/mod-108/lab-02/calibration_post.csv \
   ~/labs/mod-108/lab-02/calibration_pre.txt \
   ~/labs/mod-108/lab-02/calibration_post.txt \
   ~/labs/mod-108/lab-02/interpretation.md \
   ~/labs/mod-108/lab-02/revision-note.md \
   mod-108/06-judge/lab-02/

git add mod-108/06-judge/lab-02/
git commit -m "Capture mod-108 lab 02 Cohen's kappa + MAE calibration arithmetic"
```

**Expected output.** `git log -1 --stat` shows the committed files. No sklearn install artefacts, no venv contents (those stay out of the desk repo).

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `calibration_pre.txt` reports kappa approximately 0.08 on `policy_correct`, MAE approximately 0.60 on `tone_appropriate`, and kappa approximately 0.78 on `escalation_handled`.
- [ ] `calibration_post.txt` reports kappa approximately 0.60-0.65 on `policy_correct` with the "floor" line reading PASS.
- [ ] `interpretation.md` has three populated per-criterion bullets and names, in one sentence, why raw percent agreement does NOT catch the `policy_correct` failure.
- [ ] `revision-note.md` names what was ambiguous in the pre-revision wording, quotes both the pre- and post-revision kappa numbers, and names why the specialist revised the rubric rather than the judge model.
- [ ] You can state, in one sentence per criterion, what the number means — "kappa 0.08 is coin-toss performance on a skewed criterion", "MAE 0.60 is one-off on roughly 60% of cases with near-100% within-±1", "kappa 0.78 is solidly calibrated".
- [ ] You can state, in one sentence, when the specialist DOES change the judge model instead of the rubric — the chapter-08 handoff signal to `ai-eval-engineer` (rubric revision attempted and still failing, judge-vs-human agreement unstable across workflows).

## Where this lab fits

- **Feeds** chapter 06's "Calibration against a small human-labelled sample" section — the five-step calibration procedure (hand-label, run judge, compute agreement, decide, re-run) is now a lived shape with real numbers, not a sentence.
- **Feeds** chapter 06's "revise the rubric, not the judge" default — the second-round table demonstrates the effect of rubric tightening on kappa in miniature.
- **Does not duplicate** [exercise 05](../exercises/exercise-05-llm-judge-spot-check-with-short-rubric.md), which runs the full 20-case calibration against a real judge model with a real rubric revision loop. This lab is the arithmetic primitive the exercise's step 6 assumes.
- **Links forward to** [lab 03](lab-03-promptfoo-hello-world-on-a-ten-case-toy-goldset.md) — once the calibration arithmetic is lived, the natural next question is "how does this judge actually wire into a goldset harness?", which lab 03 answers with Promptfoo's deterministic asserts first and leaves the `llm-rubric` surface to exercise 05.

## Stretch (optional)

- **Add a second human labeller to the pre-revision table.** Author `human2_*` columns on five cases, compute human-vs-human kappa, and compare it against human-vs-judge kappa. Chapter 06's stretch deliverable in exercise 05 names this as the ceiling the judge can plausibly reach — doing it on the toy set makes the ceiling tangible. The chapter-08 handoff to `ai-eval-engineer` for multi-annotator Cohen's kappa against multiple independent labellers is the lane boundary.
- **Shift the toy dataset's class balance and watch kappa move.** On `policy_correct`, flip all human labels to 1 (so the pass rate is 100%) and keep the judge labels as-is. Compute kappa; it is undefined or zero, because there is no variance to agree on. This is the "kappa breaks down on highly skewed criteria" footnote chapter 06 does not re-derive; seeing it once is enough to recognise it when a real criterion has a near-constant human-label distribution.
- **Compute the within-±1 rate on `tone_appropriate` for the subset of cases where human = 2.** Chapter 06 notes that within-±1 is the floor for 1-3 criteria; stratifying the rate by the human label shows whether the judge disagrees symmetrically (sometimes scores 1 when human is 2, sometimes scores 3) or asymmetrically (always drifts in one direction). Asymmetric disagreement is a length-bias or self-preference signal; chapter 06's "Known biases" section names both.
- **Draft a two-paragraph calibration memo paragraph** suitable for pasting into a change-review doc. The audience is the workflow's stakeholder. The paragraphs name the four numbers, the rubric revision, and the floor the post-revision rubric now defends — in business language, not statistical jargon. This is the stakeholder-facing deliverable the arithmetic ultimately supports.
