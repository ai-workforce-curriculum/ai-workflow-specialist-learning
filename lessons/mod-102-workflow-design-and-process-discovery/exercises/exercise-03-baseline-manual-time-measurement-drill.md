# Exercise 03: Baseline manual-time measurement drill

**Estimated effort:** 2 hours · **Output:** baseline table, projected savings table, anti-conflation savings split

## Objective

Produce a defensible baseline for the process you mapped in exercise 02 and project its automation-feasible savings without conflating AI-assist with AI-automate. By the end of the drill you should have an artefact a finance partner could read and either accept or argue about — not one they could dismiss as unsourced.

## Prerequisites

- Chapter 04 (baseline formula, three-class automation share, the anti-conflation split, routing low-confidence rows).
- Exercise 02 output (AS-IS and TO-BE BPMN files, delta walk-through).
- Chapter 06 vocabulary for the three patterns.

## Deliverables

Produce three files in the same directory as this exercise.

- **`baseline.csv`** (or `baseline.md` with a table) — one row per AS-IS step. Required columns:
    - `step` — the AS-IS step name (matches the BPMN label from exercise 02).
    - `lane` — the AS-IS lane that owns the step.
    - `median_time_s` — median per-run time in seconds (not mean).
    - `exception_rate_pct` — percentage of runs that hit the exception branch for this step. `0` if the step has no exceptions.
    - `exception_overhead_s` — additional seconds per exception occurrence.
    - `evidence` — one of `observed-live`, `interview-quote`, `sponsor-estimate`, `vendor-benchmark`, or `needs-research`. No unsourced numbers.
    - `notes` — free text, one sentence.
- **`projection.md`** — a table listing the same step rows, with new columns:
    - `class` — one of `AI-automate`, `AI-assist`, `not-feasible`, `no-AI` (deterministic / already automated).
    - `projected_time_s` — projected per-run time after automation.
    - `confidence` — `H` / `M` / `L`.
    - `justification` — one sentence per row. For `AI-automate` rows, this must name a confidence threshold (e.g., "auto-approve when ≥0.9") and the implied fallback rate. For `AI-assist` rows, this must name a non-zero review time.
- **`savings.md`** — a short write-up with four sections:
    - **Baseline total per month** — the sum, using your measured frequency from exercise 02's process.
    - **Projected total per month** — the sum using the projection table.
    - **Delta** — the raw difference.
    - **Anti-conflation split** — a three-row breakdown: `automate savings`, `assist savings`, `review remaining`. The split is the required deliverable. `review remaining` must be non-zero if there is any AI-assist row.

## Steps

1. Copy the AS-IS step list from exercise 02 into the baseline table. One row per step.
2. For each step, write the median per-step time. Use the measurement hierarchy from chapter 04: live-observed > interview quote > sponsor estimate > vendor benchmark > `needs-research`. Mark the evidence column honestly.
3. For each step that has an exception path (per your BPMN), fill the `exception_rate_pct` and `exception_overhead_s` columns. Zero out the columns for steps with no exceptions.
4. Compute the baseline total per month: `frequency_per_month × sum(median_time_s) + frequency_per_month × sum(exception_rate × exception_overhead_s)`. Convert to hours and record it in `savings.md`.
5. Classify each step in `projection.md`. For `AI-automate` rows, write the confidence threshold and fallback rate into the justification. For `AI-assist` rows, write the non-zero review time into the projected time.
6. Compute the projected total per month. For `AI-automate` rows with a split by confidence (e.g., 90% auto, 10% fallback to AI-assist), weight the two paths.
7. Fill in the anti-conflation split in `savings.md`. For each AI-assist row, the review-remaining term is the projected per-step time multiplied by the frequency. That number does NOT count as savings.

## Acceptance criteria

- Every baseline row has an `evidence` cell populated with one of the five allowed values. No blank evidence cells.
- At least one row is marked `needs-research` and is called out in `savings.md` as a known uncertainty, OR a one-sentence note explains why every row has strong evidence.
- Median, not mean. If you used a mean for any row, note it explicitly and justify.
- Exception overhead is on its own line, not folded into the median.
- Every `AI-automate` row in the projection names a confidence threshold and a fallback rate.
- Every `AI-assist` row in the projection has a non-zero projected review time.
- The anti-conflation split in `savings.md` has three distinct rows. The `review remaining` row is non-zero whenever there is any AI-assist row above.
- At least one row is marked `not-feasible` with a reason, OR a one-sentence note defends why every step is in scope.

## What good looks like

- The baseline arithmetic is clearly shown — a finance reviewer can trace every subtotal.
- The projected total is 30–70% lower than the baseline, not 95% lower. A projection that eliminates almost all human time is a conflation failure; re-check the AI-assist rows.
- The `review remaining` row of the anti-conflation split is at least 10% of the projected total, unless every projected step is genuinely AI-automate with no human review path.

## Stretch goals

- **Sensitivity analysis.** Recompute the projected total with the AI-assist review time doubled across all assist rows. Note how much of the stated savings survives. If total savings drops by more than 40%, the baseline is heavily leveraged on the assist assumption and should be spiked (see chapter 05).
- **Confidence-threshold table.** For every `AI-automate` row, add a column `fallback_rate_pct` with the implied percentage of runs that fall back to AI-assist or to the operator. Make the fallback cost explicit in the projection.
- **Cross-check with sponsor source data.** If your frequency came from a sponsor estimate, replace it with a counted source (mailbox count, ticket count, billing record) and recompute. Note how far the two numbers diverged.
- **Share with a peer specialist** for a one-pass review focused on anti-patterns from chapter 04. Record their feedback and your response in an appended section of `savings.md`.
