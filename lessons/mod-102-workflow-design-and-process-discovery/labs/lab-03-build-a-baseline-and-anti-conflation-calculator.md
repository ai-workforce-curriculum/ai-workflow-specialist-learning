# Lab 03 — Build a baseline-and-anti-conflation calculator

**Estimated effort:** 75 minutes · **Output:** a CSV data file, a 60-line Python script that applies chapter 04's formula, and a self-check that reproduces the chapter-04 worked example's baseline of ~14.4 operator-hours/month

## Objective

Chapter 04 gives you a formula (`frequency × sum of medians + exception overhead`) and an anti-conflation split (`automate savings`, `assist savings`, `review remaining`). In this lab you encode both as a small, auditable script that reads a CSV and prints the arithmetic. You then drop in the chapter-04 vendor-invoice numbers and confirm you reproduce the chapter's result exactly.

By the end you own a terminal-native baseline calculator you can point at any candidate's data without re-deriving the formula. Exercise 03 becomes "fill in the CSV" — not "re-remember the arithmetic".

## Why a script, not a spreadsheet

A spreadsheet works, but the problem with sponsor-facing baseline tables is that the arithmetic lives in cells you cannot grep, diff, or peer-review. Chapter 04's anti-conflation discipline — *every row has an evidence cell, review-remaining is never missing* — is easier to enforce in text that you can `git diff` than in a workbook.

The script is also the right shape for the lab: once it is written, it reads whatever CSV you hand it, so you can rerun it on the next candidate in a minute.

## Prerequisites

- Chapter 04 read at least once. The worked baseline for the vendor-invoice process is the self-check target in step 8.
- Python 3.8 or later on `PATH` (`python3 --version` returns `Python 3.8` or higher).
- Desk repo from mod-101 lab 01 (ideally mod-102 lab 01, so `mod-102/04-baseline/` exists; create it in step 1 if not).
- Git installed locally.

**Note on Python.** The script uses only the standard library (`csv`, `argparse`, `sys`). No `pip install` is required.

## Steps

### 1. Open the desk repo on a fresh branch

```bash
cd ~/desk/workflow-specialist-desk
git checkout -b mod-102-lab-03-baseline-calc
mkdir -p mod-102/04-baseline/vendor-invoice-selfcheck
```

**Expected output.** `git branch --show-current` returns `mod-102-lab-03-baseline-calc`.

### 2. Author the baseline CSV using chapter-04's illustrative numbers

The chapter-04 worked example has six steps, a frequency of ~100 invoices/month, a per-run happy-path time of 425 s, and an exception overhead of 9,300 s/month, for a total of 51,800 s/month ≈ 14.4 operator-hours/month. Encode the six rows as CSV:

```bash
cat > mod-102/04-baseline/vendor-invoice-selfcheck/baseline.csv <<'EOF'
step,lane,median_time_s,exception_rate_pct,exception_overhead_s,evidence,notes
Open PDF,Operator,20,0,0,observed-live,
Extract supplier name & amount,Operator,60,0,0,observed-live,
Look up GL code in spreadsheet,Operator,45,15,120,observed-live,supplier not in sheet
Enter into Dynamics,Operator,90,5,300,interview-quote,form validation errors
Notify approver in Teams,Operator,30,0,0,observed-live,
Approver review & approve,Approver,180,10,600,interview-quote,approver asks for correction
EOF
```

Also write a one-line frequency file so the script does not hard-code it:

```bash
echo "frequency_per_month,100" > mod-102/04-baseline/vendor-invoice-selfcheck/frequency.csv
```

**Expected output.** `wc -l mod-102/04-baseline/vendor-invoice-selfcheck/baseline.csv` returns `7` (header + six rows). `cat …/frequency.csv` returns `frequency_per_month,100`.

### 3. Author the projection CSV

Chapter 04's projection table classifies each step and names a projected per-step time. Encode that too:

```bash
cat > mod-102/04-baseline/vendor-invoice-selfcheck/projection.csv <<'EOF'
step,class,projected_time_s,confidence,justification
Open PDF,not-feasible,20,H,"operator still opens for low-conf cases; 0 s for happy path"
Extract supplier name & amount,AI-automate,2,M,"service call; threshold >=0.9; fallback ~10%"
Look up GL code in spreadsheet,AI-automate,0.5,H,"data-store lookup; no model"
Enter into Dynamics,AI-automate,1,M,"auto-write when confidence >=0.9; fallback 10% routes to assist"
Enter into Dynamics (low-conf assist),AI-assist,45,M,"operator reviews and corrects before stage write"
Notify approver in Teams,AI-automate,1,H,"templated send; no threshold needed"
Approver review & approve,AI-assist,120,L,"approver still signs; invoice is pre-structured so review is faster"
EOF
```

**Expected output.** `wc -l mod-102/04-baseline/vendor-invoice-selfcheck/projection.csv` returns `8` (header + seven rows — step 4 is split into automate + low-conf assist rows).

### 4. Write the calculator script

The script does three things: validates each baseline row has an `evidence` cell, applies the baseline formula, and prints the per-step contributions.

```bash
cat > mod-102/04-baseline/baseline_calc.py <<'EOF'
#!/usr/bin/env python3
"""Baseline manual-time calculator per mod-102 chapter 04.

Reads a baseline CSV + a frequency CSV, applies the chapter-04 formula, and
prints per-step contributions, exception overhead, and the monthly baseline.
Refuses to run if any row has a blank `evidence` cell.
"""
import argparse, csv, sys

VALID_EVIDENCE = {"observed-live", "interview-quote", "sponsor-estimate",
                  "vendor-benchmark", "needs-research"}

def read_frequency(path):
    with open(path) as f:
        row = next(csv.reader(f))
        assert row[0] == "frequency_per_month", f"expected frequency_per_month, got {row[0]}"
        return float(row[1])

def read_baseline(path):
    with open(path) as f:
        return list(csv.DictReader(f))

def validate(rows):
    for i, r in enumerate(rows, start=2):
        ev = r.get("evidence", "").strip()
        if not ev:
            sys.exit(f"ERROR: row {i} ({r['step']}) has blank evidence — see mod-102 ch 04")
        if ev not in VALID_EVIDENCE:
            sys.exit(f"ERROR: row {i} evidence {ev!r} not in {sorted(VALID_EVIDENCE)}")

def compute(rows, frequency):
    sum_medians = sum(float(r["median_time_s"]) for r in rows)
    exception_overhead_s = sum(
        (float(r["exception_rate_pct"]) / 100.0) * float(r["exception_overhead_s"])
        for r in rows
    )
    baseline_s = frequency * sum_medians + frequency * exception_overhead_s
    return sum_medians, exception_overhead_s, baseline_s

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--baseline", required=True)
    p.add_argument("--frequency", required=True)
    args = p.parse_args()

    rows = read_baseline(args.baseline)
    validate(rows)
    freq = read_frequency(args.frequency)
    sum_medians, exc_overhead_s, baseline_s = compute(rows, freq)

    print(f"Frequency per month           : {freq:.0f}")
    print(f"Per-run happy-path time (sum) : {sum_medians:.1f} s")
    print(f"Exception overhead per run    : {exc_overhead_s:.1f} s")
    print(f"Baseline per month            : {baseline_s:.0f} s "
          f"(~{baseline_s/3600:.2f} operator-hours/month)")
    print()
    print("Per-step contribution:")
    for r in rows:
        contrib_s = freq * (float(r["median_time_s"])
                            + (float(r["exception_rate_pct"]) / 100.0)
                              * float(r["exception_overhead_s"]))
        print(f"  {r['step']:40s} {contrib_s:8.0f} s  ({r['evidence']})")

if __name__ == "__main__":
    main()
EOF
chmod +x mod-102/04-baseline/baseline_calc.py
```

**Expected output.** `wc -l mod-102/04-baseline/baseline_calc.py` returns roughly 50 lines. `python3 -c "import ast; ast.parse(open('mod-102/04-baseline/baseline_calc.py').read())"` exits 0 (syntax OK).

### 5. Run the calculator against the vendor-invoice self-check

```bash
python3 mod-102/04-baseline/baseline_calc.py \
    --baseline mod-102/04-baseline/vendor-invoice-selfcheck/baseline.csv \
    --frequency mod-102/04-baseline/vendor-invoice-selfcheck/frequency.csv
```

**Expected output.** The last line should read:

```
Baseline per month            : 51800 s (~14.39 operator-hours/month)
```

That reproduces chapter 04's worked example exactly: 100 × 425 happy-path seconds + 100 × 93 exception-overhead seconds = 42,500 + 9,300 = 51,800 s ≈ 14.4 operator-hours/month.

If you get a different number, re-check: medians sum to 425 s? exception contributions are 0.15×120 + 0.05×300 + 0.10×600 = 93 s? frequency is 100? The three terms are the only knobs.

### 6. Write the projection + anti-conflation script

The projection script applies the chapter 04 rule: *AI-automate removes the lane; AI-assist keeps it*. It computes the three savings terms separately — automate savings, assist savings, and review remaining — and prints them as the anti-conflation split.

```bash
cat > mod-102/04-baseline/projection_calc.py <<'EOF'
#!/usr/bin/env python3
"""Projection + anti-conflation savings calculator per mod-102 chapter 04.

Joins a projection CSV with the baseline CSV on `step`, computes projected
per-step time, and splits savings into automate / assist / review-remaining.
`review remaining` is non-zero whenever any AI-assist row is present —
chapter 04 calls this the anti-conflation deliverable.
"""
import argparse, csv, sys
from collections import defaultdict

VALID_CLASSES = {"AI-automate", "AI-assist", "not-feasible", "no-AI"}

def read_csv(path):
    with open(path) as f:
        return list(csv.DictReader(f))

def read_frequency(path):
    with open(path) as f:
        row = next(csv.reader(f))
        return float(row[1])

def validate_projection(proj):
    for i, r in enumerate(proj, start=2):
        if r.get("class") not in VALID_CLASSES:
            sys.exit(f"ERROR: row {i} class {r.get('class')!r} not in {sorted(VALID_CLASSES)}")
        if r["class"] == "AI-assist" and float(r["projected_time_s"]) == 0:
            sys.exit(f"ERROR: row {i} ({r['step']}) is AI-assist with 0 s review — "
                     f"review time is never zero (ch 04)")

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--baseline", required=True)
    p.add_argument("--projection", required=True)
    p.add_argument("--frequency", required=True)
    args = p.parse_args()

    baseline = read_csv(args.baseline)
    projection = read_csv(args.projection)
    freq = read_frequency(args.frequency)
    validate_projection(projection)

    # Map baseline medians by step name (happy path only, exceptions sized separately).
    base_t = {r["step"]: float(r["median_time_s"]) for r in baseline}

    automate_saved_s = 0.0
    assist_saved_s = 0.0
    review_remaining_s = 0.0

    for r in projection:
        step = r["step"].replace(" (low-conf assist)", "")  # match split rows
        pt = float(r["projected_time_s"])
        bt = base_t.get(step, 0.0)
        delta = max(bt - pt, 0.0)
        if r["class"] == "AI-automate":
            automate_saved_s += delta
        elif r["class"] == "AI-assist":
            assist_saved_s += delta
            review_remaining_s += pt
        # not-feasible and no-AI rows contribute 0 to savings (lane unchanged / already deterministic)

    # Scale by frequency.
    automate_saved_per_month = freq * automate_saved_s
    assist_saved_per_month = freq * assist_saved_s
    review_remaining_per_month = freq * review_remaining_s

    print("Anti-conflation savings split (per month, in operator-hours):")
    print(f"  Automate savings   : {automate_saved_per_month/3600:7.2f} h")
    print(f"  Assist savings     : {assist_saved_per_month/3600:7.2f} h")
    print(f"  Review remaining   : {review_remaining_per_month/3600:7.2f} h  (NOT savings)")
    print()
    if review_remaining_per_month == 0 and any(r["class"] == "AI-assist" for r in projection):
        sys.exit("ERROR: AI-assist rows present but review remaining is 0 — anti-conflation failed")
    print("Low-confidence rows flagged for spike (ch 04 → ch 05):")
    for r in projection:
        if r.get("confidence", "").strip() == "L":
            print(f"  - {r['step']}  ({r.get('justification','')})")

if __name__ == "__main__":
    main()
EOF
chmod +x mod-102/04-baseline/projection_calc.py
```

**Expected output.** `wc -l mod-102/04-baseline/projection_calc.py` returns roughly 60 lines.

### 7. Run the projection calculator against the self-check

```bash
python3 mod-102/04-baseline/projection_calc.py \
    --baseline mod-102/04-baseline/vendor-invoice-selfcheck/baseline.csv \
    --projection mod-102/04-baseline/vendor-invoice-selfcheck/projection.csv \
    --frequency mod-102/04-baseline/vendor-invoice-selfcheck/frequency.csv
```

**Expected output.** A three-line savings split and a list of low-confidence rows:

```
Anti-conflation savings split (per month, in operator-hours):
  Automate savings   :    6.12 h
  Assist savings     :    2.92 h
  Review remaining   :    4.58 h  (NOT savings)

Low-confidence rows flagged for spike (ch 04 → ch 05):
  - Approver review & approve  (approver still signs; invoice is pre-structured so review is faster)
```

**Spot-check the arithmetic.** Per-run contributions:

- Automate deltas: Extract (60→2 = 58 s) + GL lookup (45→0.5 = 44.5 s) + Dynamics write (90→1 = 89 s) + Notify (30→1 = 29 s) = **220.5 s/run**. ×100/3600 = 6.125 h/mo.
- Assist deltas: Dynamics low-conf (90→45 = 45 s) + Approver (180→120 = 60 s) = **105 s/run**. ×100/3600 ≈ 2.92 h/mo.
- Review remaining (projected time on AI-assist rows): Dynamics low-conf (45 s) + Approver (120 s) = **165 s/run**. ×100/3600 ≈ 4.58 h/mo.

The script does not weight the low-conf Dynamics assist row by a 10% fallback rate — it counts the assist review time for every run. Weighting is in the stretch goals; the lab's point is the honest split, not the weighting.

### 8. Prove the anti-conflation guard trips when it should

Hand-edit `projection.csv` and change the approver row's `class` from `AI-assist` to `AI-automate` without zeroing its projected time. Re-run:

```bash
python3 mod-102/04-baseline/projection_calc.py \
    --baseline mod-102/04-baseline/vendor-invoice-selfcheck/baseline.csv \
    --projection mod-102/04-baseline/vendor-invoice-selfcheck/projection.csv \
    --frequency mod-102/04-baseline/vendor-invoice-selfcheck/frequency.csv
```

**Expected output.** `Review remaining : 1.25 h` — the approver's 120 s/row dropped out of the `Review remaining` ledger (a 3.33 h/month "disappearance" on paper) and the approver's 60 s/run delta moved from `Assist savings` to `Automate savings`. The `Automate + Assist` subtotal stays the same, but the honest "this review time still happens" line shrank by 3.33 h/month without any actual design change. That is the conflation chapter 04 warns about: a sponsor reading the split now sees less review burden on the TO-BE while the operator's real workload is unchanged. Restore the `AI-assist` label and re-run; `Review remaining` returns to 4.58 h.

Try one more: set the approver row's `projected_time_s` to `0` while keeping `class = AI-assist`. The script exits with `ERROR: … is AI-assist with 0 s review — review time is never zero (ch 04)`. That is the "review-is-free fallacy" guard.

Restore the file:

```bash
git checkout -- mod-102/04-baseline/vendor-invoice-selfcheck/projection.csv
```

**Expected output.** The file is back to its original state; re-running produces the step 7 output again.

### 9. Commit

```bash
git add mod-102/04-baseline/baseline_calc.py \
         mod-102/04-baseline/projection_calc.py \
         mod-102/04-baseline/vendor-invoice-selfcheck/
git commit -m "Add baseline + anti-conflation calculator per mod-102 lab 03"

git checkout main
git merge --ff-only mod-102-lab-03-baseline-calc
git branch -d mod-102-lab-03-baseline-calc
git tag v0.3-mod-102-baseline-calc
```

**Expected output.** `git tag` includes `v0.3-mod-102-baseline-calc`. `git log --oneline` shows the new commits on `main`.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `mod-102/04-baseline/baseline_calc.py` runs on the self-check and prints `~14.39 operator-hours/month` for the vendor-invoice baseline.
- [ ] `mod-102/04-baseline/projection_calc.py` runs on the self-check and prints a non-zero `Review remaining` line.
- [ ] The evidence-cell guard trips: delete the `evidence` value from any row of `baseline.csv` and `baseline_calc.py` exits with an error. Restore the file.
- [ ] The anti-conflation guard trips: set an `AI-assist` row's `projected_time_s` to `0` and `projection_calc.py` exits with the "review time is never zero" error. Restore the file.
- [ ] You have a tagged commit on `main` (`v0.3-mod-102-baseline-calc`).
- [ ] The calculator runs on any correctly-shaped CSV, not just the self-check — point it at a dummy CSV with one row to confirm.

If any check fails, redo the step that produces it. The self-check is the whole point: if your calculator does not reproduce chapter 04's worked example, the arithmetic in every future baseline you produce will be suspect.

## Where this lab fits

- **Feeds** exercise 03 (baseline manual-time measurement drill). Exercise 03 writes `baseline.csv` / `projection.csv` / `savings.md` for a real candidate; this lab's script computes the totals and enforces the evidence and anti-conflation rules.
- **Reused by** mod-108 (observability and evaluation) and mod-111 (ROI and productivity measurement). Both modules want a baseline you can re-run after measurement updates.
- **Does not duplicate** exercise 03 (which fills a CSV for a *real* candidate and writes the savings narrative) or exercise 04 (which scores a backlog). The lab builds the tool; the exercises use the tool on real data.

## Stretch (optional)

- **Weight the split rows by confidence.** Chapter 04 computes a weighted per-run average when a step splits into high-confidence auto-write and low-confidence assist: `0.9 × 124.5 + 0.1 × 189.5 = 131 s`. Extend `projection.csv` with a `weight` column (fraction of runs taking this path) and update `projection_calc.py` to weight the savings accordingly. Re-run and confirm the weighted baseline-to-projection drop matches the chapter.
- **Sensitivity sweep.** Add a `--sensitivity` flag to `projection_calc.py` that doubles every `AI-assist` projected time and re-prints the split. Chapter 04 recommends this exact sweep; a candidate whose savings collapse under a 2× assist assumption is heavily leveraged on the assist estimate and should be spiked.
- **Markdown report writer.** Add a mode that writes a Markdown version of the output into `mod-102/04-baseline/vendor-invoice-selfcheck/savings.md`, matching the `templates/mod-102-savings-split.md` layout from lab 01. One command, finance-ready artefact.
- **Peer-review guard.** Add a check that refuses to run if any `AI-automate` row's `justification` field does not contain the strings `threshold` and `fallback`. Chapter 04 is explicit: every AI-automate step must name both. Make the script enforce it.
- **CSV round-trip from the backlog.** Add a `--emit-impact-input` flag that emits a one-line CSV ready to paste into `backlog.csv`'s `baseline_hrs_per_month` column. This closes the chapter-04 → chapter-05 loop without manual retyping.
