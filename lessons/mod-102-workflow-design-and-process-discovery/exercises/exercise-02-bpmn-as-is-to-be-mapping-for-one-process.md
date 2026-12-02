# Exercise 02: BPMN AS-IS and TO-BE mapping for one process

**Estimated effort:** 3 hours · **Output:** AS-IS and TO-BE BPMN files (XML + rendered PNG), delta walk-through

## Objective

Translate the discovery output from exercise 01 (or an equivalent real process) into two BPMN 2.0 diagrams: an honest AS-IS of what happens today, and a TO-BE that labels every change by pattern. You will read the delta and surface the places where "nothing actually changed" is hiding under cosmetic rework.

The point is to leave this drill with a signable pair of maps — not just the diagrams, but the sign-off conversation you would have.

## Prerequisites

- Chapter 02 (BPMN 2.0 and swim-lane fundamentals).
- Chapter 03 (AS-IS and TO-BE mapping — authoring rules, delta reading, anti-patterns).
- Exercise 01 output (intake, interview notes, pain-points) — or an equivalent real process with the same artefacts.
- Chapter 06 vocabulary (`AI-assist`, `AI-automate`, `configured-agent`, `no AI`) for TO-BE labels.

## Tooling (pick one)

- **Camunda Modeler** (desktop, free). First choice if you can install local software. Exports BPMN 2.0 XML natively and validates the diagram.
- **bpmn.io** (web, free). Second choice. Runs in the browser; exports BPMN 2.0 XML and PNG.
- **draw.io / diagrams.net** (web or desktop, free), using the BPMN 2.0 shape set. Third choice. Not as strict about valid BPMN XML as the first two; use it only if the others are not an option.

Do not use a generic diagram tool without the BPMN shape set — the point is to learn the notation.

## Deliverables

Produce five files in the same directory as this exercise.

- **`as-is.bpmn`** — the AS-IS BPMN 2.0 XML file exported from your modeller.
- **`as-is.png`** — a rendered image of the AS-IS, legible at screen size, suitable for sharing with a non-technical sponsor.
- **`to-be.bpmn`** — the TO-BE BPMN 2.0 XML file.
- **`to-be.png`** — rendered TO-BE image.
- **`delta.md`** — a written walk-through of the delta (template below).

## Steps

1. Pick the process from exercise 01 (or a real process with equivalent artefacts). Confirm the trigger, the output, and the lanes. Each role that touches the process is a lane in a single pool; any external organisation is a separate pool with message flow between them.
2. Set up your chosen modeller. Create an empty diagram. Place the pool and lanes first — do not start with the activities.
3. Draw the AS-IS from the operator's interview transcript. Walk the transcript sentence by sentence. Every system, spreadsheet, chase, and wait becomes a shape. Resist editing while drawing.
4. Add at least one exclusive gateway with an exception branch. Use a catching intermediate event (timer or message) if the process genuinely waits. If the operator's transcript names a "when it goes wrong" case, draw that branch.
5. Walk the AS-IS back to the operator — or, in a simulated drill, re-read the exercise 01 transcript next to the diagram and strike through any line of the transcript that does not appear as a shape. The strike-through list is your evidence that you did not sanitise.
6. Draw the TO-BE. Reuse the AS-IS lanes. Add new lanes only with explicit names ("AI Service", "AI-Assisted Operator"). Label every new step with one of `AI-assist`, `AI-automate`, `configured-agent`, or `no AI`. Label every disappeared step with one of `automated`, `eliminated`, `moved`.
7. Write the delta walk-through in `delta.md` using the template below.

## `delta.md` template

Structure your delta walk-through in three sections.

- **Per-step delta.** A table with columns `AS-IS step | TO-BE state | Change label | Notes`. Every AS-IS step must have a row. If it stayed, write "unchanged".
- **Per-lane delta.** For each lane, one sentence describing whether it shrank, grew, disappeared, or appeared. Explicitly call out any lane that "shrank" but still has non-zero review work in the TO-BE — that is the growth-in-review case.
- **Per-handoff delta.** Count the lane-boundary crossings on the AS-IS and on the TO-BE. Explain the change in one sentence. A handoff count that does not fall while automation is added is a signal that savings will be modest.

Add a final section — "pattern labels" — listing every new TO-BE step and its pattern label. This feeds exercise 05's step-classification drill.

## Acceptance criteria

- The AS-IS has a start event, at least two lanes in a single pool, at least one exclusive gateway with an explicit exception branch, and an end event. Sequence flow stays within pools; any cross-pool edge is message flow (dashed).
- The AS-IS includes at least one "ugly" real-world step named explicitly: a manual re-key, a side spreadsheet on someone's laptop, an undocumented Slack / Teams / email handoff, or a wait for a human reply. If none of these exist in your process, the AS-IS is probably over-cleaned — re-examine the interview transcript.
- The TO-BE reuses every AS-IS lane that has not disappeared. New lanes are explicitly named.
- Every disappeared AS-IS step is labelled `automated`, `eliminated`, or `moved` in the delta.
- Every new TO-BE step is labelled `AI-assist`, `AI-automate`, `configured-agent`, or `no AI`.
- At least one lane that shrank is explicitly identified in the delta as having non-zero review time remaining (growth-in-review), OR you write one sentence defending why no shrunk lane has residual review work.
- The TO-BE has at least one explicit exception branch. A workflow with no exception branch does not exist in reality; if yours does not have one, keep drawing.
- Both PNGs are legible at screen size (shapes are not overlapping; labels are not cut off).

## What good looks like

- The AS-IS looks slightly worse than you expected — more boxes, more arrows, more lanes. That is the shape of real processes.
- The TO-BE has at most two "new" lanes. If it has more than that, you have redesigned the organisation, not the process.
- The delta `per-handoff` count drops by at least one — otherwise the automation is shrinking steps without attacking the real latency. If your count does not drop, note the design implication in the delta.

## Stretch goals

- Add a DMN 1.4 decision table for your main exclusive gateway's condition. Export it (`.dmn`) and reference it from the business-rule task in the BPMN. Treat the DMN rules as the source of truth; the BPMN diagram just invokes it.
- Produce a one-page sponsor-facing swim-lane version of the TO-BE — stripped of BPMN gateway types and event markers, with the shapes converted to plain rectangles and the labels rewritten in the sponsor's vocabulary. Compare it to the engineering BPMN and note what you removed.
- Use Camunda Modeler's validation feature (or bpmn.io's equivalent) on the BPMN file and resolve every warning before submitting.
- Have a peer specialist review the AS-IS without seeing the operator's transcript. Ask them to guess which step is the biggest time sink. Compare their guess to chapter 04's baseline when you build it in exercise 03. Note the gap.
