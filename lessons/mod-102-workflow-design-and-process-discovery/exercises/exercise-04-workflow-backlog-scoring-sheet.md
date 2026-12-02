# Exercise 04: Workflow backlog scoring sheet

**Estimated effort:** 2 hours · **Output:** scored backlog, sponsor one-pager, spike brief

## Objective

Produce a prioritised backlog of five candidate workflows and route each to one of **build**, **spike**, **defer**, or **hand-off**. The deliverable is not the scoring table alone — it is the full artefact a sponsor could sign, including the spike brief for the top-ranked low-confidence candidate.

By the end of the drill you should be able to hand this to a sponsor and have a conversation that ends in either their signature or a specific argument you can address.

## Prerequisites

- Chapter 05 (the score, sponsor sign-off, spike routing, hand-off rules, anti-patterns).
- Exercise 03 output — at least one candidate has a real baseline you built. The other four can be plausible candidates whose baselines you estimate.
- Chapter 06 vocabulary for the AI-assist / AI-automate / configured-agent patterns.
- Mod-101 chapter 02 (deferral contract) — useful for identifying the correct hand-off recipient when a candidate falls out of your lane.

## Deliverables

Produce three files in the same directory as this exercise.

- **`backlog.csv`** (or `backlog.md` with a table) — five rows. Required columns:
    - `candidate` — short name.
    - `description` — one sentence. What triggers it, what it outputs.
    - `baseline_hrs_per_month` — from exercise 03 for the one you measured; a defensible estimate for the other four.
    - `impact` — 1–5.
    - `likelihood` — 1–5.
    - `effort` — 1–5 (inverted; 5 = easy).
    - `score` — `impact × likelihood × effort`.
    - `routing` — one of `build`, `spike`, `defer`, `hand-off`.
    - `justification_impact` — one sentence.
    - `justification_likelihood` — one sentence.
    - `justification_effort` — one sentence.
    - `handoff_target` — if `routing = hand-off`, the specific peer role: `agentic-ai-engineer`, `applied-ai-engineer`, `ai-augmented-analyst`, `ai-augmented-consultant`, `agent-platform-engineer`, or `ai-enablement-lead`. Blank otherwise.
- **`sponsor-summary.md`** — a one-page summary intended for the sponsor to sign. Must fit on one screen. Contents:
    - A compact table of your top 3 candidates with score and routing.
    - For each: the one-sentence justification per factor.
    - A clear "routing decision" line per candidate, including hand-off target where applicable.
    - A closing line stating the condition under which the sponsor is signing — e.g., "I agree with this prioritisation and routing. Candidate A proceeds to build; candidate D proceeds to spike with the brief attached; candidate F is handed off."
    - No jargon the sponsor would not know. In particular, no role names in kebab-case unless the sponsor is already familiar with them — translate to a human description if needed.
- **`spike-brief.md`** — a half-page spike brief for the top-ranked candidate routed to spike. If more than one is spike-routed, pick the highest-scoring one. Four fields:
    - `question` — one sentence. The question the spike will answer.
    - `evidence_to_gather` — bullet list of specific artefacts.
    - `decision_criterion` — one sentence stating the condition under which `likelihood` moves to 4+.
    - `timebox` — number of calendar days (max 5).

## Steps

1. List five candidate workflows. One must be the process from exercise 03 (with its real baseline). The other four can be:
    - Other plausible candidates from the same domain (e.g., other finance processes).
    - Candidates from exercise 01's canned list that you did not pick.
    - Candidates you have seen or can plausibly see at your current / target employer.
2. For each, draft a one-sentence description. Confirm the trigger and the output.
3. Score `impact` (1–5) and write a one-sentence justification anchored in the baseline. No "strategic" fudges.
4. Score `likelihood` (1–5) against the six conditions in chapter 05. Drop a point for each condition that is not clearly satisfied.
5. Score `effort` (1–5, inverted) against the chapter 05 rubric. Score pessimistically — specialists overestimate how cheap builds will be.
6. Compute the score. Sort. Decide routing: `build` for a small number of top rows that are high across all three factors; `spike` for low-`likelihood` rows; `defer` for high-evidence low-impact rows; `hand-off` for rows that are out of lane.
7. Write `sponsor-summary.md` for the top 3.
8. Write `spike-brief.md` for the top-ranked spike candidate.

## Acceptance criteria

- No candidate has the exact score `3 × 3 × 3 = 27`. If a factor is a 3, its justification sentence explains why not 2 or 4.
- At least one candidate routes to `spike`; at least one routes to `hand-off`; at most two route to `build`.
- Every `hand-off` row names a specific peer role, not "an engineer" or "someone else". If you cannot pick a peer, the hand-off is premature — route to `spike` instead.
- `sponsor-summary.md` fits on one screen (roughly one printed page). It is readable to someone who has not read chapters 01–06.
- `spike-brief.md` has a decision criterion that is checkable at the end of the timebox. "We'll know more" is not a decision criterion. "If the sponsor cannot produce 100 example inputs within 48 hours, defer" is.
- The spike timebox is 5 days or fewer. Longer-than-5-day investigations are not spikes.

## What good looks like

- The scored backlog is defensible to a sceptical reader. Each factor's one-sentence justification cites a chapter-04 baseline number, a chapter-03 lane change, or a specific piece of evidence from exercise 01.
- The sponsor summary is boring to read. Boring is the sign that the specialist has stripped out the interesting-to-me-but-not-to-them details.
- The spike brief is specific enough that a peer specialist could execute it without asking you follow-up questions.

## Stretch goals

- Put the backlog into a shared spreadsheet (Google Sheets, Excel, Airtable) or ticket tracker (Jira, Linear) and have a sponsor or peer annotate it in-tool rather than in the markdown. Note the comments you received and how they changed the ranking.
- **Sensitivity line per candidate.** For each build or spike candidate, add a line: "if effort is actually 2 not 4, does the ranking change?" Walk through the recomputation. Any candidate whose ranking changes under a one-point effort swing is more fragile than it looks.
- **Re-score three weeks later.** Score your backlog once now, save it, score it again three weeks later without looking at the first score, and diff. Note which factor drifted most. Repeat drift on the same factor across multiple rescorings is a signal that your rubric for that factor needs tightening.
- **Draft the three-week check-in.** Write the one-paragraph update you would send the sponsor three weeks into the top-ranked build. What evidence would you be reporting? What score would you be defending or revising?
