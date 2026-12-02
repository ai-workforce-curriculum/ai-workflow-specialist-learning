# Exercise 04: CrewAI or AutoGen — multi-agent bounded step (or a defended NO)

*__Estimated effort:__ 3 hours · __Output:__ either a bounded multi-agent step with a defence memo OR a single-agent implementation with a defended rejection of multi-agent*

## Objective

Face chapter 04's central question honestly: when does multi-agent earn its cost, and when is the right answer to say "no, a single agent is better here"? This exercise lets you reach EITHER conclusion, but you have to defend it with a measured comparison, not a preference. The honest default is a single agent; the stretch is to find the shape where multi-agent beats single-agent on a metric you actually care about.

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 04](../04-crewai-and-autogen-multi-agent-steps.md) and chapter 02 (for the single-agent baseline).
- Completed exercise 02 (you have a single-agent LangGraph baseline) OR be prepared to build one at the top of this exercise.
- Python 3.11+ with the current CrewAI or AutoGen release pinned. Pick ONE; the exercise does not require you to build on both.
- A model-provider key. Budget at most $8 of real spend for the whole exercise; multi-agent burns tokens faster than single-agent.

## Scenario — research-and-draft or drafter-and-critic

Pick ONE of two. Both are explicitly one of chapter 04's four defensible multi-agent shapes; pick whichever matches a task from your real backlog if you have one.

- **Scenario A — Research-and-draft.** Input is a target customer segment (industry + rough company profile). Output is a two-paragraph outreach note grounded in up to three prior case studies. The multi-agent shape is a researcher agent (retrieves case studies, summarises each) plus a drafter agent (writes the note grounded in the researcher's output). Sequential process. The single-agent baseline is one LangGraph agent with `search_case_studies` and a drafting prompt.
- **Scenario B — Drafter-and-critic.** Input is a technical proposal brief. Output is a 300-500 word proposal section the specialist could hand to a sales engineer. The multi-agent shape is a drafter agent plus a critic agent that reviews the draft against a rubric; the drafter revises once based on the critic's feedback. Group chat process (round-robin). The single-agent baseline is one agent with the drafter prompt plus a self-critique instruction.

## Deliverables

All deliverables live under `exercise-04/` in your exercise repo.

- `single-agent/` — the single-agent baseline. `agent.py`, `prompts/`, `requirements.txt`. If you completed exercise 02, you can reuse its scaffold.
- `multi-agent/` — the CrewAI OR AutoGen implementation. `crew.py` or `group.py`, `prompts/`, `requirements.txt`. Pick ONE framework; the deliverable is one shape, not two.
- `smoke-tests/inputs.jsonl` — eight to twelve inputs you ran against BOTH implementations.
- `smoke-tests/results-single.md` and `smoke-tests/results-multi.md` — the structured outputs from each.
- `measurements.md` — the comparison table. For each input: wall-clock time, total tokens, estimated cost, qualitative quality score (1-5 against a simple rubric you commit as `rubric.md`).
- `rubric.md` — the one-paragraph rubric you used to score quality. "Clarity, grounding, length appropriateness" with a scale; nothing fancy.
- `decision.md` — the defence memo. Shape below.
- `.env.example`.

## The defence memo shape

`decision.md` lands at one of three honest answers; pick the one your measurements actually support.

- **"Multi-agent earns its cost here."** The memo names the specific metric (quality lift, decomposed debugging surface, measurable critic-induced revision rate) and shows the measurement. The specialist ships the multi-agent version.
- **"Single-agent is better here."** The memo names the specific reason (quality parity at lower cost, simpler debugging, faster wall-clock) and shows the measurement. The specialist ships the single-agent version and flags the multi-agent prototype as a documented experiment, not a shipping artefact.
- **"Multi-agent could earn its cost with X change."** The memo names the one or two concrete changes (longer inputs, stricter rubric, a second parallel specialist role) that would move the trade-off and why those changes are or are not reasonable in this organisation. The specialist ships the single-agent version today with a tagged follow-up.

Whichever answer you land on, the memo structure is the same:

- **Paragraph 1 — the scenario and the two implementations.** One paragraph.
- **Paragraph 2 — the measurement summary.** Average cost, latency, and quality for each implementation. Include the delta.
- **Paragraph 3 — the honest reading of the measurements.** What do the numbers say, and what does your judgement say? Name the gap if they disagree.
- **Paragraph 4 — the decision.** Which implementation ships, or neither, and why.
- **Paragraph 5 — the handoff signals.** Which parts of your exploration suggest `agentic-ai-engineer` would be needed to take this further (novel coordination patterns, labelled eval, memory across invocations).

## Steps

1. **Pre-register your prediction** in `prediction.md`. Which implementation do you expect to win on cost, latency, and quality? Re-read after you measure.
2. **Build (or reuse) the single-agent baseline.** This is the control. Resist the temptation to over-engineer it; use chapter 02's defaults.
3. **Build the multi-agent implementation.** Two agents maximum. Each agent's tool list is minimal. The process is sequential (CrewAI) or round-robin (AutoGen); no auto / hierarchical speaker selection.
4. **Write the rubric BEFORE scoring.** Scoring criteria after seeing the outputs is score-rationalising.
5. **Run eight to twelve inputs against both.** Record tokens, time, and rubric scores.
6. **Write `measurements.md`.** The table is the first thing in the file; the paragraphs after it defend the numbers.
7. **Write `decision.md`** and re-read `prediction.md`. Note surprises in a postscript.
8. **Commit the lot** and tag the commit `mod-107-ex-04` or equivalent.

## Acceptance criteria

- Both implementations are runnable end-to-end from a cold clone.
- The multi-agent implementation is bounded: per-agent step cap (`max_iter` on CrewAI, `max_consecutive_auto_reply` on AutoGen), group-level step cap (`Crew` iterations, `max_round` on `GroupChat`), shared cost accumulator across agents, wall-clock timeout, deterministic speaker selection. If any of these is missing, revisit chapter 06 and wire them before shipping.
- `measurements.md` contains per-input rows for both implementations with tokens, time, and rubric scores. The aggregate at the bottom computes average cost, average latency, and average quality for each.
- `decision.md` names the honest answer. "Both are fine" is not an acceptable answer; the drill is to pick.
- The rubric is committed BEFORE the scores were recorded (check the git log — the commit order matters here, and a reviewer will look).

## What good looks like

- The rubric is boring and specific. Clarity, grounding, length-appropriateness, no-fabrication. A rubric that mentions "innovativeness" or "elegance" is a rubric that will not survive a second reviewer.
- The measurements are intellectually honest. If the multi-agent version produces better outputs on three inputs and worse on five, the decision memo says so — it does not round to "multi-agent is better".
- The handoff-signals paragraph is specific. "If we wanted to measure the quality lift with statistical confidence, we would need `agentic-ai-engineer` to stand up a labelled eval set" is the shape.
- The exercise ends with you knowing — in your gut, not just on paper — how often the honest answer in production is "single-agent".

## Stretch goals

- **Run the same comparison on a LONGER input shape.** Longer inputs disproportionately reward research-and-draft decomposition because context pressure grows on the single-agent side. Does the delta flip?
- **Add a second critic persona to scenario B.** Two critics with different lenses (clarity reviewer, technical-accuracy reviewer) voting on whether the draft needs revision. Observe what the cost and quality do.
- **Draft the handoff memo to `agentic-ai-engineer` if the answer became "we need a labelled eval".** One page, five paragraphs, naming the artefacts the specialist would deliver.
