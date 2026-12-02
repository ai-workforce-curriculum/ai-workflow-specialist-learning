# Exercise 01: Process discovery intake and interview drill

**Estimated effort:** 2 hours · **Output:** intake, simulated interview notes, pain-point inventory, over-promise log

## Objective

Train the discovery conversation reflex end-to-end. You will pick a candidate process, fill out the intake template from chapter 01, run a simulated set of stakeholder interviews (playing both sides if you have no live counterpart), consolidate pain points, and log the over-promises a junior specialist would have made along the way.

The point of the drill is not to produce a workflow — it is to produce the artefact that a workflow decision will be *made from* in exercises 02–04.

## Prerequisites

- Chapter 01 (the intake template, the stakeholder interview, the pain-point inventory, the over-promising failure modes).
- Mod-101 chapter 04 (workflow vs application vs agent vs platform) — useful because one of the three canned candidates below is only partially a workflow.

## Pick one candidate

Pick exactly one of the three. Use a real process at work if you have one available and can pilot the drill with a live sponsor; otherwise use one of the three canned candidates and play both sides.

- **Finance:** "The accounts-payable team triages vendor invoices arriving in a shared mailbox and types them into the ERP. Volume is 80–120/week. They want to shorten invoice-to-pay and reduce late-payment fees."
- **People Ops:** "The recruiting coordinator receives candidate requests from hiring managers via email, schedules interview loops across 4–6 interviewer calendars, sends candidate confirmations, and tracks the loop in a spreadsheet. Volume is 15–25 loops/week. The coordinator is a bottleneck during hiring surges."
- **Customer Success:** "The customer-success team reads product-telemetry alerts about accounts at risk of churn, pulls recent usage data, drafts a personalised outreach message, and logs the outreach in the CRM. Volume is 20–40 alerts/week. The team wants faster response and consistent messaging."

## Deliverables

Produce four files in the same directory as this exercise.

- **`intake.md`** — the full intake template filled out for your chosen candidate. All ten fields answered. Fields where you genuinely do not know yet are marked `unknown` and listed in a "to confirm in interview" sub-section.
- **`interview-notes.md`** — simulated interview notes covering sponsor, operator, consumer, and upstream system owner. Two to three short turns per interviewee is enough. Each turn is labelled with the role. Do NOT prettify — write the ugly parts (hesitation, contradictions, system names the operator forgets, side spreadsheets).
- **`pain-points.md`** — the pain-point inventory in the chapter 01 format: a markdown table with columns `Pain point | Observable / Preference | Evidence | Severity (1–5)`. At least five rows. At least two must be observable; at least two must be preference.
- **`over-promise-log.md`** — three moments in your simulated interviews where a junior specialist would have over-promised. For each: the over-promise sentence verbatim, the risk it creates downstream (which chapter 03/04/05 artefact it would corrupt), and the honest redirect sentence as you would actually say it.

## Steps

1. Pick the candidate and read the one-line brief twice. Decide one business outcome you think the sponsor is after; you will test this against their actual answers.
2. Fill out the intake template from chapter 01. For every field you cannot answer from the brief, write `unknown` and schedule the question for the interviews.
3. Simulate the sponsor interview. Open with "walk me through the last time you did this" even if the sponsor is the wrong person for that question — notice what you learn from the mismatch.
4. Simulate the operator interview. This is the richest source for the AS-IS. Resist the urge to redesign while taking notes. Capture ugly steps: the laptop spreadsheet, the Slack DM, the undocumented workaround.
5. Simulate the consumer interview. Ask what "good" output looks like and what "technically correct but useless" would look like. Note at least one answer that surprises you.
6. Build the pain-point inventory. Classify each row as observable or preference. Cite each row to a specific sentence in the interview notes.
7. Re-read the four interview transcripts and spot three moments a junior specialist would have over-promised. Write the over-promise log.

## Acceptance criteria

- Every intake field is answered. `unknown` is a valid answer; blank is not.
- The interview notes contain at least two specific, named system names (e.g., "Dynamics", "SharePoint", "Workday", "Slack", "SmartRecruiters") and at least one specific time estimate (e.g., "about 3 minutes per invoice").
- The pain-point inventory has at least five rows. Each row cites a specific sentence from the interview notes as evidence. The observable / preference column is populated for every row.
- The over-promise log has exactly three entries. Each entry includes the over-promise sentence verbatim, the downstream risk it creates, and the honest redirect sentence as you would say it.
- The pain-point inventory does not include the operator's preference pain as if it were observable waste, and vice versa.

## What good looks like

- The intake reads like it was filled out by the sponsor, not the specialist. The sponsor's own words are in the "pain points named" field, in quotes.
- The operator interview contains at least one detail the sponsor got wrong. (This is the signal that the interview was useful — if everyone agrees on every detail, someone was not listening.)
- The over-promise log contains at least one over-promise that is *specifically* about timeline ("we can ship in two weeks"), one about edge cases ("the AI will handle everything"), and one about accuracy or data access.

## Stretch goals

- Run the intake and interview on a real process at your current or target employer, with the sponsor's consent. Diff the real intake against your canned-candidate intake and note which fields were easier or harder on the real one.
- Add a field to the intake template (e.g., "incident history", "SLA", "frequency of regulatory audit") and defend why. Use it on a second candidate and report whether it earned its place.
- Convert the pain-point inventory into an importable CSV with the same columns. This file becomes an input to exercise 04's backlog, so keep the column names consistent with chapter 01.
- Record one of the simulated interviews as spoken audio (your voice on both sides, or with a peer). Transcribe it and compare the written interview notes you would have produced from the audio against the ones you wrote in step 4. Note what the audio surfaced that the written notes missed.
