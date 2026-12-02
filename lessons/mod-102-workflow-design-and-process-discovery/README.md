# mod-102-workflow-design-and-process-discovery: Workflow Design, Process Discovery, and Before-and-After Mapping

**Estimated effort:** 14 hours

This is the module where you start building. Mod-101 placed you on the level ladder, drew the boundary around a workflow, and taught you to recognise the governance gates a workflow brief can trigger. Mod-102 turns a candidate ask into the artefacts you ship against: a discovery intake, a pair of BPMN AS-IS/TO-BE maps, a defensible baseline, a scored backlog, and a per-step pattern decision.

Everything downstream in the track inherits from the artefacts you produce here. If the baseline is honest and the pattern decisions are correct, mod-103 through mod-110 become mechanical. If the discovery was rushed, every later module inherits the drift.

## Learning objectives

- Run a process-discovery conversation — intake template, stakeholder interviews, pain-point inventory — that surfaces candidate workflows without over-promising automation.
- Author AS-IS and TO-BE maps in BPMN 2.0 and swim-lane notation; read OMG BPMN 2.0 + DMN 1.4 + the Camunda learning materials as working references.
- Compute the baseline manual-time measurement for a candidate workflow — frequency × steps × per-step time — and estimate the automation-feasible share without conflating AI-assisted (human-in-loop) with AI-automated (human-out-of-loop).
- Prioritise a workflow backlog with a defensible score — impact × likelihood × effort — that a sponsoring stakeholder can sign and that routes low-confidence items to a spike rather than straight to build.
- Distinguish AI-assist, AI-automation, and AI-agent patterns at the design stage — noting which pattern this role owns and when to hand a candidate to `agentic-ai-engineer` (peer, level 30) or `applied-ai-engineer` (peer, level 30) for application-depth engineering.
- Coordinate with `ai-augmented-analyst` and `ai-augmented-consultant` (peers, level 30, AI Workforce) on the analyst / consulting context for the workflows.

## Lecture chapters

| # | Chapter | Objective covered |
|---|---|---|
| 01 | [The process-discovery conversation](01-the-process-discovery-conversation.md) | Discovery intake, stakeholder interviews, pain-point inventory, and the over-promising failure mode. |
| 02 | [BPMN 2.0 and swim-lane fundamentals](02-bpmn-and-swim-lane-fundamentals.md) | Notation primer — flow objects, connecting objects, pools and lanes, artifacts — and when to reach for each. |
| 03 | [AS-IS and TO-BE mapping](03-as-is-and-to-be-mapping.md) | Authoring both maps honestly and reading the delta per-step, per-lane, per-handoff. |
| 04 | [Baseline manual-time measurement](04-baseline-manual-time-measurement.md) | The baseline formula, the three-class automation share, and the anti-conflation split. |
| 05 | [Workflow backlog prioritisation](05-workflow-backlog-prioritisation.md) | Impact × Likelihood × Effort, sponsor sign-off, routing to spike / defer / hand-off. |
| 06 | [Assist, automate, agent — pattern boundaries](06-assist-automate-agent-patterns.md) | Design-stage pattern decision, lane-ownership rule, hand-off to `agentic-ai-engineer` / `applied-ai-engineer`, coordination with `ai-augmented-analyst` / `ai-augmented-consultant`. |

Chapters are designed to be read in order. Later chapters cite earlier ones directly.

## Exercises

| # | Exercise | Pairs with chapter |
|---|---|---|
| 01 | [Process discovery intake and interview drill](exercises/exercise-01-process-discovery-intake-and-interview-drill.md) | 01 |
| 02 | [BPMN AS-IS and TO-BE mapping for one process](exercises/exercise-02-bpmn-as-is-to-be-mapping-for-one-process.md) | 02, 03 |
| 03 | [Baseline manual-time measurement drill](exercises/exercise-03-baseline-manual-time-measurement-drill.md) | 04 |
| 04 | [Workflow backlog scoring sheet](exercises/exercise-04-workflow-backlog-scoring-sheet.md) | 05 |
| 05 | [Assist vs. automate vs. agent boundary drill](exercises/exercise-05-assist-vs-automate-vs-agent-boundary-drill.md) | 06 |

The exercises chain: exercise 01's output feeds exercise 02; exercise 02's output feeds exercise 03; exercise 03's output feeds exercise 04. Exercise 05 is standalone but reuses the TO-BE from exercise 02 for its stretch goal.

## Structure

- `01-…md` … `06-…md`: lecture chapters.
- `exercises/`: per-exercise prompts.
- `labs/`: long-form hands-on labs (populated later in the track).
- `quizzes/`: knowledge checks (populated later in the track).
- `resources.md`: external references cited across the chapters.

## When you have finished

You should be able to:

1. Run a one-hour discovery conversation with a sponsor and leave with an intake, an operator interview, a consumer interview, and a pain-point inventory — none of which over-promises what AI can do.
2. Open Camunda Modeler (or bpmn.io) and author a pair of BPMN AS-IS/TO-BE diagrams for the discovered process, including at least one exception branch and at least one AI-labelled step.
3. Hand a finance partner a baseline table they could argue with — not one they could dismiss as unsourced — with the automate / assist / review-remaining split made explicit.
4. Hand a sponsor a one-page scored backlog with routing decisions (build / spike / defer / hand-off) and leave with either their signature or a specific argument you can address.
5. Classify any candidate step as `no AI`, `AI-assist`, `AI-automate`, or `configured-agent-in-step` in under ten seconds, and route any out-of-lane candidate to the correct peer — `agentic-ai-engineer`, `applied-ai-engineer`, `ai-augmented-analyst`, or `ai-augmented-consultant` — with a one-paragraph handoff note.

The next module, [mod-103-low-code-ai-orchestration-platforms](../mod-103-low-code-ai-orchestration-platforms), is where you pick the platform your TO-BE actually runs on.
