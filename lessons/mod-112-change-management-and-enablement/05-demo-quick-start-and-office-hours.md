# Demo, quick-start, and office hours as the enablement loop

Chapters [02](02-the-sop-users-actually-read.md), [03](03-the-runbook-the-operator-opens-when-it-breaks.md), and [04](04-the-playbook-override-escalate-retire.md) installed the three documents a level-25 specialist OWNS at workflow scope — the SOP the end user actually reads, the runbook the operator opens at 3am, and the playbook that names when to override, escalate, and retire. Those three documents are REFERENCE SURFACES. They sit somewhere canonical and wait for the user, the operator, or the sponsor to pull from them. A reference surface that is never pulled from decays silently — the SOP goes stale because the workflow has drifted and nobody has re-read the "what good output looks like" section in six months, the runbook's observability links point to a dashboard that was renamed, the playbook's retirement criteria sit untouched because nobody is comparing them against current adoption data. The three documents pay off only if something keeps PUSHING attention onto them and keeps FEEDING revisions back into them. This chapter installs the push-and-feedback mechanism.

The mechanism is a single loop with three artefacts — a short recorded demo, a one-page quick-start, and a running office-hours cadence. The specialist who treats the three as independent deliverables ends up with three dead artefacts by month four: a Loom link in a launch email nobody opens, a quick-start PDF in a shared drive nobody searches, and a recurring calendar invite nobody accepts. The specialist who treats them as ONE loop — demo pulls attention to the quick-start, quick-start lands the user at first successful invocation, office hours capture the next messy case and feed the question back into the SOP — gets an enablement surface that compounds. The loop is the unit. The three artefacts are the loop's instrumentation.

## Motivation: three failure modes this loop prevents

The enablement work is one of those surfaces where failure looks like success for the first six weeks. Launch-week attendance is healthy, the demo gets watched, the quick-start gets shared, office hours fill up. Then the curve bends and nobody notices until the quarterly review surfaces an adoption number that does not match the sponsor's expectation. Three failure modes recur across level-25 specialists in their first year.

- **The one-and-done launch demo.** A specialist — call her B — recorded a 45-minute webinar the day the workflow launched. Two hundred people watched it in the first week; by week six the watch-count had plateaued at 214 and the specialist declared the demo "done". At the three-month review the adoption curve was flatter than the sponsor expected, and when the sponsor's analyst asked the two newest users how they had learned to invoke the workflow, both said they had asked a colleague on Slack. Neither had seen the webinar. It was too long to re-watch, lived at a URL nobody could find once the launch email had fallen off the inbox, and had no shorter counterpart a new hire landing six months post-launch could consume in their first morning. The one-and-done demo is an EVENT, not a LOOP.
- **The quick-start that is actually a 32-page document.** A specialist C wrote what they called a quick-start, but what was actually a user manual — introductions, prerequisites, FAQ, screenshots, troubleshooting tree, glossary. Users opened it, scanned the length, closed it, and asked the specialist in Slack. The specialist spent two hours a day fielding "how do I invoke this" questions and did not notice the structural problem: "quick-start" names a GOAL (first-successful-invocation inside ten minutes of a user's time) that no 32-page document can structurally deliver on. A quick-start is a GENRE, not a title.
- **Office hours with no feedback channel into the SOP.** A specialist D held biweekly office hours for seven months. Attendance was fine. Three distinct users asked variants of the same question over a quarter — "when the invoice has a two-line vendor name, the workflow is picking only the first line; what do I do?" — and the specialist answered three times. The SOP's "what bad output looks like" section said nothing about multi-line vendor names. Six months later a new user hit the same case, did not come to office hours, did not know to ask, and silently started handling multi-line vendor names manually off-platform. The information to fix this had been in the specialist's working memory for months; the office-hours log had no path back into the SOP revision cycle, so it decayed there.

Each failure mode has the same shape: the artefact was authored once, treated as finished, and failed to feed back into the rest of the surface. The remedy is to treat the three as one instrumented loop whose output is a steady stream of revisions to the chapter-02 SOP, bounded by named trigger and termination rules.

## The loop, in one picture

The DEMO is the PUSH — what a user watches before they ever invoke. Its last ten seconds point at the QUICK-START, which carries the user from "I just watched the demo" to "I just got a result". When the user hits a case the quick-start does not cover — the messy case, the half-interpretable output — they bring it to OFFICE HOURS, where the specialist walks the trace with them. Office hours produce a LOG that feeds the SOP (chapter 02), runbook (chapter 03), and playbook (chapter 04) revision cycles. A question asked twice triggers a draft SOP revision before the third session. That is the closing arc: office-hours log → SOP revision → demo re-recorded at the next major release → quick-start updated → users arrive at the next session with a fresher reference surface. The loop is a FEEDBACK loop, not a broadcast loop; a specialist who designs the three artefacts without each pointing at the next has built three dead deliverables rather than one living surface.

## The demo: 90 seconds to 5 minutes, recorded, searchable

The demo is the loop's PUSH artefact — what the specialist sends to a new user, embeds in the SOP header, and references from the wiki and the orchestration platform's user surface. The demo is NOT a launch webinar, NOT a product-marketing video, NOT a conference talk. It is the four- or five-minute piece of recorded content that answers "what is this workflow and how do I use it" for a user who has roughly ten minutes to decide whether to try it. Four discipline rules carry it:

- **Length is bounded.** 90 seconds for the shortest workflows, five minutes for the most complex. Anything longer is a tutorial. A user who has to budget ten minutes watches zero times; a user who sees a 2:14 timestamp watches before their next meeting.
- **Structure is fixed.** The user's problem (10s) → invocation (20–40s) → good output (10s) → a failure case and the override path (20–40s) → pointer at SOP and quick-start (10s). The failure-case clip is non-negotiable; a happy-path-only demo teaches the user to trust the workflow more than it deserves. The override demonstration carries the chapter 04 playbook's authority into the demo's narrative.
- **Hosted on a canonical URL.** Loom, Vidyard, Guidde, Scribe, or whichever screen-capture platform the specialist's organisation has standardised on. <!-- needs-research: current Loom / Vidyard / Guidde pricing tiers and whether Loom's SSO-protected sharing is included in the organisation's seat --> The URL lives in the SOP header, in the orchestration-platform user surface, and in the wiki, and the user can grep for it from Slack by workflow name. A demo URL that drifts because the specialist re-recorded without updating the canonical link is no longer the demo.
- **Re-recorded on each major release, annotated on each minor release.** Major releases (prompt rewrite, model change, new UI touchpoint) trigger a full re-record; minor releases get a one-line diff comment in the demo description. The demo is NOT a durable asset; it is a durable PROCESS that produces a fresh asset at each major release.

The demo's narration script is a short artefact in its own right — one the specialist writes BEFORE the recording, revises against the SOP from chapter 02, and keeps in version control alongside the SOP. A specimen for the vendor-invoice-triage composite workflow used across this module:

```markdown
# Demo narration script — vendor-invoice-triage-workflow v3.2

[0:00 — 0:10] "AP processes about 600 invoices a week. The old flow —
read the invoice, pull vendor and PO, kick back anything that doesn't
match — takes about 7 minutes per invoice. This workflow pulls the same
fields in under a minute."

[0:10 — 0:40] "When an invoice lands in the AP mailbox, the workflow
tags it with vendor id, PO number, and extracted line totals. You'll
see the tag appear on the row in the AP queue within 45 seconds —
I'll fast-forward here. Click the row to see what the workflow pulled."

[0:40 — 0:55] "This is what good output looks like — vendor id matches
the PO vendor, the amount matches within a $0.01 tolerance, no
exceptions flagged. You approve from here as usual."

[0:55 — 1:30] "Here's a messy one. Two-line vendor name — 'Acme Supply
Co, Northwest Division'. The workflow picked only the first line.
You can see the override button at the top right. Click override,
pick 'ambiguous input' from the reason tag, and type the correct
vendor. The override is logged and the AP supervisor sees it in the
weekly review — you don't need to email anyone."

[1:30 — 1:45] "Full SOP and quick-start are linked below this video.
Office hours are every other Thursday at 10am — the calendar link is
also below. Bring any messy case you're not sure about."
```

The specimen clocks at roughly 95 seconds. The failure-case segment (0:55 to 1:30) is the longest because it does the most teaching — it carries the chapter 04 override pattern into the user's working memory and gives them mental rehearsal for the first time they hit the same case.

## The quick-start: one page or less, under ten minutes from read to first invocation

The quick-start is the loop's HANDOFF artefact — what a user who just watched the demo opens to invoke the workflow for the first time. Its GENRE is distinct from both: the SOP is a reference the user pulls from when the workflow is already running, the demo is a push the user watches once, and the quick-start is a transient scaffold the user consults ONCE during first invocation and never opens again. A quick-start designed as a persistent reference has been confused with the SOP. Four discipline rules carry it:

- **Length is bounded, hard.** One page or less — roughly 300 words excluding screenshots. If it cannot fit on a single scrollable laptop screen, it is a user manual, and the user manual is what the chapter 02 SOP already is.
- **Structure follows the first-invocation trajectory.** Prerequisite access check first, then three to five numbered steps of the happy path, then one line on how to tell it worked, then one line on what to do if it did not. The last line points at the SOP's "what bad output looks like" section and at the office-hours calendar — the quick-start's exit back into the loop.
- **One click from the demo.** The quick-start lives on the same wiki page or platform surface as the demo. A quick-start living in a different system than the demo does not get read.
- **Owns its own version pin.** The quick-start's version matches the workflow's mod-110 release tag. A quick-start referencing a UI the workflow no longer has actively misdirects. Regenerate alongside every major release.

A specimen for the vendor-invoice-triage composite:

```markdown
# Quick-start — vendor-invoice-triage-workflow v3.2

Prereq: You need the "AP Processor" role in {{ap-system}}. Check:
open the AP queue — if you see the "Workflow Tag" column, you're in.

1. Drop the vendor invoice PDF into the {{ap-intake-mailbox}} inbox,
   or confirm a carrier email auto-forwards there.
2. Wait ~45 seconds. The invoice row in the AP queue gets a
   "Workflow Tag" with vendor id, PO number, and line totals.
3. Click the row. Compare the pulled fields to the PDF.
4. If the pulled fields are correct, approve as normal.
5. If anything looks wrong — ambiguous vendor name, mismatched PO,
   amount off by more than $0.01 — click "Override" at the top
   right, pick a reason tag, and type the correction.

Worked? You should see the invoice move to "Approved" or
"Overridden — AP review" within 60 seconds of your action.

Didn't work? Check the SOP's "What bad output looks like" section at
{{sop-url}}, or bring the case to Thursday office hours at
{{office-hours-calendar}}.
```

The specimen is under 200 words. The prerequisite check is first because a user without the required role will fail at step one regardless of how good the rest is; discovering the gap at step one wastes less attention than at step four. The final two lines exit the quick-start cleanly into the rest of the loop — SOP for the self-serve case, office hours for the ambiguous one — so the user who gets stuck has a next step that is NOT "Slack the specialist directly". That boundary is what keeps office hours from being eaten by one-on-one support tickets.

## Office hours: biweekly, bring-your-messy-case format

Office hours are the loop's FEEDBACK artefact. The demo pushes attention, the quick-start carries the user through first invocation, and office hours capture the messy cases the first two artefacts cannot cover. A specialist who runs them as a lecture — slides, prepared agenda, scheduled demo — has turned them into another broadcast event. A specialist who runs them as a BRING-YOUR-MESSY-CASE forum gets the raw material the SOP revision cycle needs. Four discipline rules carry them:

- **Cadence is bounded at both ends.** Biweekly for the first two quarters after launch, monthly after that. Biweekly too long becomes a standing meeting with no fresh material; monthly too early misses the initial burst of cases and the reference surfaces harden around a half-formed mental model.
- **Format is responsive, not prepared.** No slides, no prepared demo. The specialist opens with "what did you bring this week" and walks the attendee's actual case — a trace, a wrong output, an ambiguous output, a case they skipped — while the attendee watches. The specialist's screen is the trace surface from `../mod-108-workflow-observability-and-evaluation/`, the relevant SOP section, and whichever runbook or playbook section is load-bearing. The format teaches users what the specialist does when THEY look at a case.
- **Capture mechanism is single and named.** One log, one place, one format. A GitHub issue thread, a Linear issue with per-session comments, or a shared document with session-dated headings — pick one, name it, link it from the office-hours calendar event. Columns: session date, case summary, resolution, and the SOP / runbook / playbook section updated (or "no update — single-incident, parked").
- **Termination criterion is pre-committed.** Pre-commit the threshold at launch — e.g. "if fewer than three cases arrive across two consecutive sessions, re-evaluate cadence or retirement at the next quarterly review". The decision then happens against a declared threshold rather than against a specialist's exhaustion, and reads to the sponsor as a disciplined off-ramp rather than an abandonment.

A specimen entry from a running log the specialist maintains for the vendor-invoice-triage composite:

```markdown
## 2026-07-16 — Office hours session

Attendees: 3 (AP processor J., AP processor K., AP supervisor M.)

### Case 1 — two-line vendor name (K.)
Invoice from "Acme Supply Co, Northwest Division" — workflow picked
only the first line. Walked the trace at
{{langfuse-trace-url}}. Confirmed: this is the same case as
2026-06-04 session's Case 2. SECOND occurrence. Drafting SOP
revision — new row in "What bad output looks like" section, new
override reason tag option. SOP PR: {{sop-pr-url}}. Playbook
override section (chapter 04) referenced — no change needed; the
override path already covers this cleanly.

### Case 2 — PO prefix mismatch on intercompany invoice (M.)
Intercompany vendor uses "IC-" PO prefix; workflow stripped the
prefix and matched to the wrong PO family. Walked the trace.
First occurrence — logged; no SOP update yet. Will escalate to
SOP revision if it recurs. Added row to runbook's symptom table
with "likely cause" and "first action" pointers.

### Case 3 — the output looked right but I'm not sure (J.)
Invoice amount matched to 2 cents; J. was unsure if the tolerance
was intentional. Confirmed: workflow's tolerance is $0.01 exactly;
the 2-cent case was a rounding artefact in the vendor's PDF. SOP
"What good output looks like" section has the tolerance but J.
had not read that paragraph. No workflow change needed; added a
callout in the demo's narration script for v3.3 so the tolerance
is spoken aloud.
```

The specimen does three load-bearing things. It CITES the previous session's log ("same case as 2026-06-04 Case 2") because the twice-asked trigger depends on recurrence being detectable. It names the specific artefact revisions resulting from the session — SOP PR, runbook row, demo narration callout — so the log is an active driver, not a dead transcript. And it notes a case that did NOT trigger a revision (Case 2); single-occurrence cases get logged-and-parked until they recur.

## The closing arc: office-hours log → SOP revision

The loop closes on a specific trigger. The TWICE-ASKED RULE: a question asked at office hours twice triggers a DRAFT SOP revision before the third session. Twice is the signal that the question is not a one-user misunderstanding but a surface the SOP is under-covering. The specialist's docs-as-code pipeline — the SOP lives in version control, revisions go through pull requests — treats the twice-asked log entry as the revision's linked evidence, so the PR cites the office-hours log entries that drove the change and the audit trail runs both ways.

The chapter 02 default revision cadence (90 days, 30 for new workflows) is the floor-of-last-resort — the specialist WILL review the SOP at that cadence regardless of log activity, to catch drift the users have adapted to without complaint. The office-hours log drives EARLY revisions against that baseline, not instead of it. The SOP revision rarely stands alone: it frequently implies a runbook row addition (chapter 03), a playbook reason-tag update (chapter 04), a demo narration update, and a quick-start version bump. The specialist authors the four together — one PR, one shared version pin — rather than letting the SOP drift ahead of the runbook or the playbook drift ahead of the demo. The chapter 02 discipline of matching the SOP version to the mod-110 release tag is what makes this possible.

The twice-asked rule has a corollary: it bounds revision work to cases that are ACTUALLY RECURRING. Reacting to every first-occurrence case produces an SOP whose "what bad output looks like" section grows unboundedly; revising only on the twice-asked trigger produces an SOP that tracks the empirical messy-case distribution.

## The loop is a LIVING artefact, not a launch-week event

The failure mode worth re-stating is the ROADSHOW anti-pattern. A specialist does a week-long push-tour at launch — demo, quick-start, kick-off office hours, Slack announcement, email to stakeholders — then declares the enablement surface shipped and moves on. The adoption curve rises for four weeks, plateaus, then decays as new users arrive without the launch-week context and the SOP hardens against user feedback that is no longer being captured. The roadshow is the natural instinct of a specialist who is also the builder — the launch feels like a milestone, and milestones feel like endpoints. The loop is the counter-discipline. Its cost is bounded: demo re-record per major release is well under an hour; a biweekly office-hours session with log entry is at most two hours a week; the quick-start update per release is ten minutes. A specialist carrying three or four workflows can hold the loop for all of them without the enablement work consuming build time. The loop pays off in the signals it feeds — [chapter 07](07-adoption-signal-capture-and-churn.md)'s adoption dashboard reads office-hours log size as an engagement signal, and the mod-111 chapter 07 quarterly review draws on the log as evidence that the workflow is being actively tended rather than passively running.

## Anti-patterns

- **Demo too long.** A 20-minute demo is a tutorial; a 45-minute demo is a webinar; neither is the loop's push artefact. If it cannot fit under five minutes, the specialist is trying to teach something the SOP should carry — ship the SOP revision instead and re-record the demo against the shortened scope.
- **Quick-start that re-teaches the SOP.** The quick-start is for first invocation only. A quick-start with troubleshooting trees, FAQ sections, or background context has silently become a second SOP.
- **Office hours with no capture mechanism.** A specialist who answers three cases in a session and writes nothing down has done three private favours instead of one piece of loop work. No log, no loop.
- **Office hours with no termination criterion.** A biweekly session drifted to one attendee and zero cases for six weeks consumes specialist attention with no return. The pre-committed threshold converts the drop from a quiet failure into an auditable decision to retire the cadence.
- **Demo URLs that drift.** A specialist who re-records at a new URL without updating the SOP header, the orchestration-platform surface, the wiki, and the quick-start's pointer is building broken links into the loop. Retire old URLs with redirects or re-record in place under the same canonical URL. <!-- needs-research: confirm Loom supports in-place replacement of a recording at the same URL; confirm whether Vidyard and Guidde preserve URL on re-upload -->
- **Treating the three artefacts as three separate deliverables.** The surest sign is three different owners, three different schedules, and three different canonical homes. One specialist owns the loop; one wiki page carries all three links. The loop is the unit.

## How this chapter connects

- Back to [chapter 02 — the SOP the users actually read](02-the-sop-users-actually-read.md). The SOP is the reference the demo and quick-start point at; the office-hours log is the primary driver of SOP revisions between the 90-day default review cycles.
- Lateral to [chapter 03 — the runbook the operator opens when it breaks](03-the-runbook-the-operator-opens-when-it-breaks.md) and [chapter 04 — the playbook — override, escalate, retire](04-the-playbook-override-escalate-retire.md). The demo's failure-case segment demonstrates the chapter 04 override path; the office-hours log drives runbook row additions and playbook reason-tag updates alongside the SOP revisions.
- Forward to [chapter 06 — objection handling at specialist altitude](06-objection-handling-at-specialist-altitude.md). Office hours is the primary surface where objections are raised informally before they become formal.
- Forward to [chapter 07 — adoption signal capture and churn](07-adoption-signal-capture-and-churn.md). Office-hours attendance, log size, and revision rate are adoption signals feeding the chapter-07 dashboard.
- Lateral to `../mod-108-workflow-observability-and-evaluation/` for the trace surface the office-hours session walks through, and `../mod-110-workflow-deployment-and-lifecycle/` for the release-tag discipline the demo and quick-start version pins match against.

## Chapter summary

- The enablement surface for a workflow is a LOOP of three artefacts — demo, quick-start, office hours — not three independent deliverables. The loop is the chapter's unit.
- The demo is the push artefact: 90 seconds to 5 minutes, fixed structure (problem, invocation, good output, failure case with override, pointer at SOP and office hours), canonical URL, re-recorded at each major release.
- The quick-start is the handoff artefact: one page or less, under 10 minutes from read to first invocation, one click from the demo, versioned alongside the SOP.
- Office hours are the feedback artefact: biweekly in the first two quarters then monthly, bring-your-messy-case format, one named log, pre-committed termination criterion.
- The loop closes with the twice-asked rule — a question asked at office hours twice triggers a DRAFT SOP revision before the third session, and the SOP PR cites the log entries as evidence.
- The revision pack revises together — SOP, runbook, playbook, demo, quick-start — one PR, one shared version pin, matched to the mod-110 release tag.
- The loop's total cost is bounded (two to three hours per workflow per week in the first two quarters, roughly one thereafter), small enough for a portfolio-carrying specialist to hold across three or four workflows.
- The roadshow anti-pattern — launch-week push-tour, zero cadence after — is the specific trap the loop is designed to prevent.
- The specialist OWNS one loop per workflow in their portfolio. Program-scope enablement patterns belong to `ai-enablement-lead` (level 45) and are picked up in [chapter 10](10-lane-boundary-to-ai-enablement-lead.md).
