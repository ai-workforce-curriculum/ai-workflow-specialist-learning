# Exercise 05: Assist vs. automate vs. agent boundary drill

**Estimated effort:** 2 hours · **Output:** step classifications, handoff decisions, your own decision tree

## Objective

Lock in the design-stage pattern reflex on two fronts: step-level (classify eight candidate steps as `no AI`, `AI-assist`, `AI-automate`, or `configured-agent-in-step`) and workflow-level (decide whether three candidate workflows belong in your lane or hand off to a peer). Then write the compact decision tree you will actually use at work.

By the end of the drill you should be able to do the step classification in under ten seconds per step and the workflow routing in under two minutes per workflow.

## Prerequisites

- Chapter 06 (the three patterns, the lane-ownership rule, the decision tree, the coordination rules with `ai-augmented-analyst` and `ai-augmented-consultant`).
- Mod-101 chapter 04 (workflow vs application vs agent vs platform).
- Mod-101 chapter 02 (deferral contract) — useful for the handoff notes.

## Deliverables

Produce three files in the same directory as this exercise.

- **`step-classification.md`** — a table classifying the eight candidate steps below. Required columns: `#`, `step`, `pattern`, `reason`, `risk`, `control`. `pattern` is one of `no AI`, `AI-assist`, `AI-automate`, `configured-agent-in-step`. `reason` is one sentence. `risk` is the single most likely failure mode this pattern introduces. `control` is the mitigating control you would place in the TO-BE (confidence threshold, review step, audit log, rate limit, etc.).
- **`handoff-decisions.md`** — for each of the three candidate workflows below, a short entry with:
    - `classification` — one of `workflow-in-my-lane`, `application → applied-ai-engineer`, `agent-framework → agentic-ai-engineer`, `analyst-work → ai-augmented-analyst`, or `consulting-work → ai-augmented-consultant`.
    - `clarifying_question` — the one question you would ask the sponsor first (see mod-101 chapter 04 for the who-clicks / what-output / where-state template).
    - `handoff_note` — a one-paragraph handoff message you would send to the peer, or a one-paragraph intake-confirmation you would send back to the sponsor if it stays in your lane.
- **`decision-tree.md`** — a one-page compact decision tree for choosing a pattern at the design stage, adapted from chapter 06 but customised to your domain (finance, customer success, people ops, whatever you work in). Must include the "deterministic → no AI" step and the write-to-system-of-record governance check.

## The eight candidate steps (classify in `step-classification.md`)

1. Classify incoming support emails into `{bug, billing, sales, other}`.
2. Draft a reply to a customer asking about a return.
3. Post a line in a Teams channel saying "the nightly ETL failed; trace ID X".
4. Decide whether to refund a customer up to $200 without a human touching the row.
5. Summarise a 20-page vendor contract into five bullet points for a lawyer to review.
6. Choose which of a dozen internal APIs to call to answer an ad-hoc analyst question like "how many EU customers churned last month".
7. Extract the supplier VAT number from a PDF invoice and populate an ERP field.
8. Approve or reject a travel expense report under $500.

## The three candidate workflows (classify in `handoff-decisions.md`)

A. "Give sales reps a one-click button on every Salesforce opportunity that generates a one-page briefing combining CRM data, news search, and prior emails."

B. "Build the internal agent that can read any analyst request on Slack, decide which database or tool to query, run the query, and return the answer."

C. "Write us a weekly automation that picks the top ten competitor-pricing changes from the scraped-prices store and emails the merchandising team."

## Steps

1. Run the chapter 06 decision tree on each of the eight steps. For each: pattern, one-sentence reason, named risk, named control.
2. Re-read the three candidate workflows. For each: apply the mod-101 chapter 04 disambiguation (who clicks the button, what does the output look like, where does the state live). Decide whether it is a workflow in your lane, an application, an agent framework, or analyst/consulting work.
3. For each candidate workflow, draft the one clarifying question that would confirm your classification.
4. Write the handoff note or the intake confirmation per candidate.
5. Draft your own decision tree in `decision-tree.md`. Keep it on one page. Make it your domain's version — if you work in finance, bake in the write-to-ERP governance check; if you work in customer success, bake in the external-message review step.

## Acceptance criteria

- Every step in `step-classification.md` has a pattern, a reason, a named risk, and a named control. "Unknown" is not a valid value for any of the four.
- At least one of the eight steps is classified as `no AI` (deterministic beats stochastic whenever both can do the job). If every step is AI-something, the specialist is over-reaching.
- Every `AI-automate` row names a confidence threshold in its control cell. Every `AI-assist` row names a non-zero review step as its control. Every `configured-agent-in-step` row names the budget or stop-condition as its control.
- Every handoff decision names the specific peer role from the deferral contract — not "an engineer" or "someone on the other team". If you cannot pick a peer, write "need to disambiguate further" and route to a spike (chapter 05).
- At least one of the three candidate workflows is classified as NOT a workflow-in-my-lane, with the handoff note written out. (If you classified all three as in-lane, re-read mod-101 chapter 04 and try again — at least one of A, B, or C is not a workflow.)
- `decision-tree.md` fits on one page and does not contradict chapter 06. It may add constraints specific to your domain; it may not relax chapter 06's constraints.

## What good looks like

- The step-classification table is boring on the easy rows and interesting on the two or three ambiguous rows. The interesting rows are where the drill pays off — surface the reasoning explicitly.
- The handoff notes are specific enough that the peer could act on them without a follow-up. They name the deferral-contract row they correspond to (from mod-101 exercise 01 or a close equivalent).
- The decision tree is one you could actually use in a real conversation. Test it by walking one of the eight steps through it and checking that you get the same pattern you assigned in step 1.

## Stretch goals

- **Peer calibration.** Have a peer specialist classify the same eight steps without seeing your answers. Diff the two tables. For every disagreement, write a short note on which classification is correct and why — or whether both are defensible under different assumptions (and note the assumptions).
- **Extend to ten.** Add a ninth and tenth step from your current work, classify them with the same five-field format, and have a peer review your reasoning.
- **Decline template.** Draft a one-paragraph decline template for workflow briefs that are clearly out of lane. Fields to parameterise: the peer role you are redirecting to, the specific capability the peer owns, the next concrete step. Keep it polite — the sender is a stakeholder, and you want them to send you the next brief too.
- **Reverse the drill.** Take a workflow you have already built (or exercise 02's TO-BE) and re-classify every step in it. Note any step whose pattern label in the TO-BE does not match what this drill would assign. Correct it.
