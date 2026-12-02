# Baseline manual-time measurement

Every claim your workflow will ever make about savings starts here. If the baseline is honest, the ROI narrative in mod-111 is defensible. If the baseline inflates the current cost or conflates AI-assist with AI-automate, every downstream artefact — the backlog score in chapter 05, the deployment plan in mod-110, the enablement rollout in mod-112 — inherits an overpromise that eventually collides with a finance partner.

This chapter is the formula, the reading, and the three-way split that keeps the baseline honest.

## Motivation: a baseline the finance partner will sign

A level-25 `ai-workflow-specialist` is routinely asked, "what's the ROI?" before a line of code is written. The question is not the problem — the vague answer is. A baseline that reads "we save a lot of time" does not survive a finance review. A baseline that reads "we save 68 operator-hours per month, measured against a 320-hour current spend, with 48 of the 68 hours coming from AI-automate steps and 20 from AI-assist steps after accounting for review time" does.

The baseline is also what feeds chapter 05's Impact score. "Impact" without a number behind it is theatre; impact with a baseline attached is a defensible 1–5 rating that a sponsor can sign.

## The formula

The core is simple:

```
Baseline manual time per period
  = Frequency per period
    × (sum over AS-IS steps of per-step time)
  + Exception overhead
```

Each term has a rule.

### Frequency

How many times the process runs per period. Period is whatever matches the sponsor's cadence — per week, per month, per quarter. Prefer per month: it is long enough to average out day-of-week effects and short enough to be legible.

Frequency should come from a **counted source**, not a sponsor estimate, whenever possible. Counted sources include:

- The trigger system (mailbox count, scheduler run log, ticket count).
- Billing records.
- Outputs produced in the destination system (new rows in the ERP, new tickets in the queue).

If no counted source is available, use the sponsor's estimate and mark it `<!-- needs-research: frequency from sponsor estimate only -->`. Expect the real number to be off by 20–50% in either direction.

### Steps

Steps come directly from the AS-IS map (chapter 03). One row per step. If the AS-IS has twelve steps, the baseline has twelve rows. Do not collapse steps into "process the invoice" — the whole point is to see where the time actually goes.

### Per-step time: use the median

Use the **median** observed time, not the mean. The mean is dragged by exceptions; the median reflects the typical run.

Measurement options, in order of preference:

1. **Observed live.** You timed the operator doing it. Best signal, lowest confidence interval, most expensive in your time.
2. **Operator's answer to "last time you did this".** Chapter 01's interview question. Good signal, often within 30% of observed.
3. **Sponsor estimate.** Often wrong. Use only when nothing else is available, and flag with `needs-research`.
4. **Vendor benchmark.** A vendor's claim about a comparable workflow. Treat with scepticism; if used, cite the source and flag with `needs-research` unless you have personally reviewed the benchmark methodology.

Round sensibly. Thirty seconds is a step; fifteen seconds is noise.

### Exception overhead

Exceptions do not belong in the median per-step time. Pull them out into a separate line.

```
Exception overhead = Frequency × Exception rate × Average exception overhead per occurrence
```

- **Exception rate** is the proportion of runs that hit the exception path (say, 15% of invoices are long-tail suppliers needing special handling).
- **Overhead per occurrence** is the additional time the exception consumes beyond the median happy path.

Keep exceptions visible. A baseline that hides exception time inside the mean is the baseline that gets argued down in finance review — the reviewer will find the mean-vs-median issue and the whole number loses credibility.

## A worked baseline table

The vendor-invoice process from chapter 01, with illustrative numbers. Note "illustrative" — these are not sourced benchmarks. In practice every row needs its own evidence citation.

| # | Step (AS-IS) | Lane | Median per-run time | Exception rate × overhead | Evidence |
|---|---|---|---|---|---|
| 1 | Open PDF | Operator | 20 s | — | Observed live |
| 2 | Extract supplier name & amount | Operator | 60 s | — | Observed live |
| 3 | Look up GL code in spreadsheet | Operator | 45 s | 15% × +120 s (supplier not in sheet) | Observed live + interview |
| 4 | Enter into Dynamics | Operator | 90 s | 5% × +300 s (form validation errors) | Interview quote |
| 5 | Notify approver in Teams | Operator | 30 s | — | Observed live |
| 6 | Approver review & approve | Approver | 180 s | 10% × +600 s (approver asks for correction) | Interview quote |

Frequency: ~100 invoices/month, from mailbox count (counted source).

Per-run happy-path time = 20 + 60 + 45 + 90 + 30 + 180 = **425 seconds** (~7.1 minutes).

Exception overhead per month = `100 × (0.15 × 120 + 0.05 × 300 + 0.10 × 600)` seconds = `100 × (18 + 15 + 60)` = `100 × 93` = **9,300 seconds** (~155 minutes).

Baseline per month = `100 × 425 + 9,300` = `42,500 + 9,300` = **51,800 seconds** (~14.4 operator-hours/month).

That is a defensible baseline. Every term has a source. A finance partner can argue the exception rates up or down; they cannot argue that the number is made up.

## The automation-feasible share

The baseline tells you what you spend today. The automation-feasible share tells you what you can plausibly save. The share is not a single percentage; it is a per-step classification into three classes.

### The three classes

- **AI-automate** (human-out-of-loop). The step runs end-to-end with no synchronous human. The AI service does the work and writes the result. Example: field extraction from a well-structured PDF with a confidence threshold.
- **AI-assist** (human-in-loop). A human does the step with AI assistance — a draft, a suggestion, a summary — and the human signs off before the output moves on. Example: an AI-generated reply to a support ticket that the agent reviews and edits before sending.
- **Not feasible** (yet). The step requires judgement, context, or authority that cannot reasonably move to an AI step today. Example: a legal sign-off on a non-standard clause.

Mark each AS-IS step with exactly one class.

### Why the distinction matters

An AI-assist step reduces per-step time but **keeps the lane**. The operator still exists in the TO-BE; they review the AI draft instead of generating it from scratch.

An AI-automate step **removes the lane** for that step. The operator does not touch it (except in the exception path).

Conflating the two is the single most common over-claim in baseline artefacts. A specialist treats an AI-assist row as an AI-automate row and declares 90 seconds saved when the honest number is 60 seconds saved (because 30 seconds of review remain). Multiply across a dozen steps and the stated savings are roughly 50% too high.

A rule of thumb to test yourself: if the TO-BE map still has a human lane touching this step, it is AI-assist. If the TO-BE map has the step crossing the AI service lane without any human touch, it is AI-automate.

### Estimating the share honestly

**For AI-automate steps.** You must name:

- A **confidence threshold** below which the step falls back to the human lane (e.g., "auto-approve only when classifier confidence >= 0.9"). Any AI-automate step without a stated threshold is secretly an AI-assist step.
- An **implied fallback rate** — what fraction of runs will hit the fallback. Early estimate is fine; refine as you spike (chapter 05) or evaluate (mod-108).
- An **evidence source** for the projected per-step time post-automation. Interview quote, measured prototype, or vendor benchmark (flag with `needs-research` if the vendor benchmark is not personally verified).

**For AI-assist steps.** You must name:

- A **projected per-step time with the assist**. Err high on the first pass. The common failure mode is "reviewing the draft is free"; it is not — a reviewer reads the draft, checks it, often edits it, and only then approves. On the first pass assume the review takes 30–50% of the original step time, and tighten later with measurement.
- An **evidence source**.

**For not-feasible steps.** You must name a **reason**. "Requires regulatory sign-off" is a reason. "Too hard" is not a reason.

## The projected savings table

Build a second table on top of the baseline table. Same step list. New columns.

| # | Step | Class | Projected per-step time (automate / assist / unchanged) | Confidence |
|---|---|---|---|---|
| 1 | Open PDF | Not feasible (operator still opens for low-conf cases) | 20 s (unchanged for exceptions; 0 s for happy path) | H |
| 2 | Extract supplier & amount | AI-automate (threshold 0.9) | 2 s (service call) | M |
| 3 | GL-code lookup | AI-automate (data-store lookup, no model) | 0.5 s | H |
| 4 | Enter into Dynamics | AI-automate for high-conf; AI-assist for low-conf | 1 s (automate) / 45 s (assist review) | M |
| 5 | Notify approver | AI-automate | 1 s | H |
| 6 | Approver review | AI-assist (approver still signs) | 120 s (reduced because invoice is pre-structured) | L |

Confidence levels (H / M / L):

- **High** — measured on this process, or on a directly comparable prior process you ran.
- **Medium** — strong analogy to a prior process or a widely-cited vendor claim with methodology available.
- **Low** — an educated guess or a vendor claim without accessible methodology.

### Compute the projected baseline

Carry the classes through the formula. Walk the automate rows to their new (small) numbers. Walk the assist rows to their reduced-but-not-zero numbers. Leave not-feasible rows unchanged. Re-sum.

Using the illustrative numbers above and assuming a 90% high-confidence rate on step 4:

- Happy path per-run (high-confidence): 2 + 0.5 + 1 + 1 + 120 = **124.5 seconds** (~2.1 minutes).
- Happy path per-run (low-confidence, which routes through operator review): 20 + 2 + 0.5 + 1 + 45 + 1 + 120 = **189.5 seconds** (~3.2 minutes). Includes the operator's PDF open and review time.
- Weighted: `0.9 × 124.5 + 0.1 × 189.5` = `112.05 + 18.95` = **131 seconds** per run average.
- Exception overhead will also change (fewer form-validation errors because the extraction is more consistent) — size it separately; do not assume it disappears.

Compared against the baseline's 425 seconds per run, that is a drop from ~7.1 to ~2.2 minutes per run on the happy path alone. The sponsor can read the arithmetic.

## The anti-conflation split

The projected-savings table hides a critical distinction. Expose it explicitly. Break the delta into three terms.

| Savings term | Definition | Example (from the table above) |
|---|---|---|
| **Automate savings** | Time saved because an AI-automate step replaced a human step entirely, with no review remaining | Steps 2, 3, 5 (fully gone from the human lane) |
| **Assist savings** | Time saved because an AI-assist step reduced a human step but did not remove it | Step 6 (approver still reviews but reviews a pre-structured invoice) |
| **Review remaining** | Time that *stays* on the human lane as review of AI output. This is NOT savings. | The 120 s per run in the assist row |

Writing this split out is the anti-conflation deliverable. A baseline artefact without it will be argued down. One with it is signable.

## Routing low-confidence rows

Any row where confidence is **Low** — or where the automation-feasible classification rests on an unverified vendor benchmark — is a **spike candidate**, not a build candidate. Chapter 05's backlog score multiplies likelihood into the ranking, and low-confidence rows score low on likelihood by design. The right next step for them is a 1–5 day spike to move the number, not a commitment to build.

Do not hide low-confidence rows. Mark them. The sponsor and the finance partner both value a candid baseline with explicit uncertainty over a confident baseline that gets argued down later.

## Handoff notes

Two peers can productively sanity-check a baseline.

- `ai-augmented-analyst` (peer, level 30, AI Workforce) is a useful second reader when the process is analyst-heavy — a lot of judgement steps, a lot of data pulls, a lot of synthesis. They can tell you whether the "90 seconds per data pull" estimate is ambitious, realistic, or soft.
- `ai-augmented-consultant` (peer, level 30, AI Workforce) is a useful second reader when the process is consulting-style — bespoke, client-specific, with a lot of context loaded in the operator's head. They often own the baseline in their own lane for consulting deliverables and can co-author the baseline on a shared process.

Governance partners (`ai-governance-analyst`, level 15; `ai-risk-engineer`, peer, level 25) typically do not need the baseline arithmetic — they need the AS-IS/TO-BE pair and the steps that trigger governance gates. But they will cite the baseline back at you during impact assessments, so make sure the version they get matches what you handed to the sponsor.

## Common anti-patterns

- **Averages instead of medians.** The mean is dragged by exceptions; the median reflects the typical run. If you must report a mean, report the median alongside it and explain the gap.
- **Unsourced per-step times.** Every row needs an evidence column. "Observed live", "interview quote", "vendor benchmark", or `needs-research` — one of these, on every row.
- **Hidden exception overhead.** Exceptions baked into the mean are the easiest way to overstate savings, because automation often improves the happy path and barely touches exceptions. Keep them separate.
- **Assist-as-automate conflation.** Already covered above. This is the most common over-claim.
- **Review-is-free fallacy.** Reviewing an AI draft is not zero time. Estimate the review time; measure it in mod-108; adjust.

## Chapter summary

- Baseline manual time = Frequency × sum of median per-step times + Exception overhead. Each term has a rule.
- Use the median, not the mean. Pull exceptions into their own line.
- Classify each AS-IS step as AI-automate, AI-assist, or not-feasible. AI-automate removes the lane; AI-assist keeps it. Conflation is the most common over-claim in baselines.
- Every AI-automate step must name a confidence threshold and an implied fallback rate. Every AI-assist step must name a non-zero projected review time.
- The savings delta splits into three terms: automate savings, assist savings, and review-remaining. The split is the anti-conflation deliverable.
- Low-confidence rows are spike candidates, not build candidates (chapter 05).
- `ai-augmented-analyst` and `ai-augmented-consultant` (peers, level 30) are useful co-authors on baselines when the process is analyst- or consulting-style.
