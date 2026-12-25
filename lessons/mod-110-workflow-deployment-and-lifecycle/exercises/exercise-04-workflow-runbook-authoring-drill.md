# Exercise 04: Workflow runbook authoring drill — write the artefact, then drill it

*__Estimated effort:__ 2 hours · __Output:__ completed runbook, drill log, antipattern self-audit*

## Objective

Author a `RUNBOOK.md` end-to-end against the section list from [chapter 05](../05-workflow-runbook-authoring.md), then DRILL it under simulated incident conditions and let the drill rewrite what the authoring step got wrong. The chapter-05 claim is uncompromising: the runbook that has never been read is a document; the runbook that has been drilled is an operational artefact. An untested runbook will not survive an incident — the on-call engineer who was not in the room when the workflow was built cannot unfold the specialist's tacit knowledge out of prose written for the author's own future-self. This exercise forces the drill before the specialist is allowed to call the runbook done, and it treats the gaps the drill exposes as the primary deliverable — not the clean document the specialist wishes they had written on first pass.

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 05](../05-workflow-runbook-authoring.md).
- A workflow to document. Pick ONE: the Git-backed workflow from `mod-110` exercise 01, the versioned workflow from `mod-110` exercise 02, OR the guarded workflow from `mod-109` exercise 01 — whichever has enough surface for the required subsections to carry real content.
- Access to the chosen workflow's [`mod-108`](../../mod-108-workflow-observability-and-evaluation) dashboards (health tile, cost tile, goldset / guardrail-trip tile) OR named placeholders if a tile has not been built yet — a placeholder is acceptable when it names the owner and a target-fill date.
- A colleague willing to play the on-call role for the drill is ideal; a Future-Self roleplay partner (the specialist's own thirty-minutes-from-now self, with the runbook closed and the pager open) works solo. The drill works either way; the colleague version is the honest one.

## Scenario

Pick ONE drill scenario to run the runbook against. All three are failures the runbook has to survive; the specialist picks the one that most stresses the gap they suspect the authoring step left.

- **Scenario A — the cron stopped firing.** The workflow has not run in forty-eight hours. The on-call engineer opens the runbook cold with the stakeholder's deputy on the phone asking why the Thursday close summary did not land. The drill tests the Trigger, Dashboards, and Common failure modes sections — can the on-call confirm "did the cron fire" from the runbook alone, and does the failure-mode table carry this symptom with a first action.
- **Scenario B — the moderation layer is blocking every input.** Users are complaining that every request is being refused. The drill tests the Dependencies, Dashboards, and Kill switch sections — can the on-call tell from the runbook whether the moderation vendor is in the loop, which tile shows the trip rate, and what the kill-switch sequence is when the fault is a policy regression rather than a crashed component.
- **Scenario C — the downstream Salesforce (or equivalent) API is returning 429s.** The workflow is queuing but not landing. The drill tests the Outputs, Dependencies, and Rollback sections — can the on-call tell from the runbook whether this fault is upstream of the workflow or inside it, and does the rollback path address the queue state as well as the workflow version.

## Deliverables

All deliverables live under `exercise-04/` in your exercise repo.

- `RUNBOOK.md` — the complete runbook matching chapter 05's section list end-to-end: Purpose, Ownership (primary + backup + three-level escalation, each individual carrying its role in an HTML comment), SLA (latency, availability, cadence), Trigger (pattern + concrete expression), Inputs (connector + schema + sensitivity + policy-card link), Outputs (connector + schema + downstream consumers), Dependencies (upstream + downstream + model-provider-and-version-and-region + gateway), Dashboards (three direct links to the `mod-108` tiles), Common failure modes (table, three to eight rows, symptom / likely cause / first action), Kill switch (exact numbered sequence + permission holders + confirm-disabled check), Rollback procedure (link to chapter 03 mechanics + named last-known-good tag), Credentials (vault path in `workflows/<workflow-id>/<credential>` form + rotation cadence + break-glass path — NO values), Change log pointer, Last reviewed date, Last drilled date. The runbook's header names the ONE canonical location it lives at — Git-backed repo alongside the workflow, a named wiki page, or the platform's own description surface — picked once per chapter 05 and defended against copies; the other two surfaces (if used) carry a one-line pointer back to the canonical artefact, not a second copy.
- `drill-log.md` — the record of the runbook drill. Shape, in order: (1) chosen scenario and why; (2) a time stamp — concrete minutes-and-seconds if measured, otherwise one of three buckets (`under 2 minutes`, `2-5 minutes`, `longer than 5 minutes`) — from "opening the runbook" to "kill switch executed"; (3) each gap discovered, one line per gap, naming the section the gap lived in and WHAT was wrong (incomplete, incorrect, outdated); (4) the runbook edits the drill produced — a short diff summary, not a re-paste of the whole file.
- `antipattern-self-audit.md` — a checklist the specialist walks against their own runbook looking for the chapter 05 antipatterns. One line per antipattern — `hit` or `not hit` — with the evidence (the section the antipattern lives in, or the specific line the audit cleared). Cover at minimum: `see-Slack` ownership, named-person escalation with no role, no kill switch, outdated screenshots embedded, inline credentials, one-giant-paragraph purpose, dashboards named without links, failure-mode table written from imagination, runbook-as-archaeology (a chronology of how the workflow came to be rather than present-tense operating instructions), and runbook-as-performance-review-checkbox (every subsection filled with `TBD`, `see owner`, or placeholder prose that passes review and fails the drill). A hit that persists post-edit is defended in the memo.
- `README.md` — the defence memo, paragraphs not bullets. Shape: (1) which workflow was documented and why, with a one-sentence nod to its blast radius; (2) three things the drill taught that the authoring step missed — specific gaps, not "we learned the runbook needs maintenance"; (3) the runbook's review cadence (quarterly vs monthly, defended against the workflow's criticality) and the next drill date; (4) the handoff — platform-scope incident playbook authoring is NOT the specialist's lane, name where it routes (`ai-infra-security` or the organisation's central incident-response team) and what from THIS runbook that playbook consumes as a leaf node.

## Steps

1. **Pick the workflow to document.** Write the Purpose sentence first — if you cannot state the business purpose in one clause, you are documenting the wrong unit of work.
2. **Author `RUNBOOK.md` end-to-end** against chapter 05's section list. Every required subsection filled. A `TBD` is acceptable ONLY when it names the owner responsible for filling it and a target-fill date; a bare `TBD` fails acceptance.
3. **Pick the drill scenario** from the three above. Write a one-line hypothesis in `drill-log.md` naming which section of the runbook you expect the drill to stress most.
4. **Open the runbook cold and follow it top to bottom under time pressure.** Start a timer when you (or your colleague) open the file; stop it when the kill-switch sequence has been executed (or walked, if running against stage or paper). Do NOT improve the runbook in flight — the point of the drill is to see what the artefact alone carries.
5. **Log gaps as they appear** in `drill-log.md`. One line per gap. Name the section, name what was wrong. If a dashboard link 404s, that is a gap. If the kill-switch step references a UI element that has moved, that is a gap. If the escalation chain names an individual who has changed teams, that is a gap. Do not pre-sort by severity; the sort happens after.
6. **Edit the runbook from the gap list.** Every gap from step 5 produces a specific edit in `RUNBOOK.md`. Record the edit in `drill-log.md` so the diff between pre-drill and post-drill is legible.
7. **Walk the antipattern self-audit.** Open `antipattern-self-audit.md` and work through the chapter 05 antipattern list against the post-edit runbook. Any `hit` post-audit is defended in the memo or edited out of the runbook before you consider the exercise done.
8. **Write the memo** in `README.md`. Three paragraphs minimum, one per numbered shape item.
9. **Commit the lot and tag `mod-110-ex-04`.**

## Acceptance criteria

- `RUNBOOK.md` carries EVERY section from chapter 05, filled in with specifics drawn from the chosen workflow. A `TBD` is acceptable only with a named owner AND a target-fill date; a bare `TBD`, a `see owner`, or a placeholder paragraph fails.
- The Kill switch section names the EXACT sequence of actions and the role(s) with permission to execute it, plus the confirm-disabled check. A missing kill switch, or a kill switch written in prose rather than as a numbered sequence, fails the exercise outright.
- NO inline credentials anywhere in the artefacts — grep the commit for likely credential patterns and confirm nothing leaks. NO embedded screenshots in `RUNBOOK.md` — text instructions only, so UI drift does not silently invalidate the artefact. NO PII in any test input or trace sample referenced from the runbook.
- The runbook LINKS rather than RESTATES the prior-module artefacts chapter 05 names as its inputs — the `mod-109` policy card is linked from the Inputs and Outputs subsections rather than paraphrased; the `mod-109` vault reference is linked from Credentials rather than the rotation cadence re-asserted; the `mod-108` tiles are linked from Dashboards rather than described. A runbook that restates these artefacts inline will drift the next time any canonical artefact is updated; the drill log flags any restatement the audit discovered and the edit pass converts it to a link.
- `drill-log.md` names a concrete time (minutes-and-seconds OR the three-bucket approximation) and at least TWO specific gaps the drill found. "No gaps" is not a passing drill log — every honest drill finds something; a zero-gap log reads as a drill the specialist ran on autopilot.
- The antipattern self-audit returns zero `hit` entries post-edit, OR any residual `hit` is explicitly defended in the memo with a reason the specialist stands behind (not "we will fix it later").

## What good looks like

- A colleague who has NEVER seen the workflow could open `RUNBOOK.md` cold and execute the kill switch inside five minutes — the drill proves this, not the specialist's confidence.
- The Dashboards subsection links to REAL URLs (or named placeholders carrying an owner and a target-fill date), not `the Grafana` or `the LangSmith project`.
- The common-failure-modes table has three rows rooted in real observed failures — pulled from the `mod-108` alert history, from a post-mortem, or from a known class of failure the workflow has actually shown — not generic `the model might be slow` or `an API might return an error`.
- The drill log reads like a real incident write-up — specific, slightly uncomfortable, naming things the specialist wishes had been there — not a self-congratulatory walkthrough confirming the author already knew what they were doing.
- The memo's handoff paragraph routes platform-scope incident playbook authoring to `ai-infra-security` or the central incident-response team by name, with a sentence on what the platform playbook consumes from this workflow's runbook as a leaf node.

## Stretch goals

- **Run the drill with a real colleague playing the on-call role** — a teammate who has never seen this workflow — time it, and let their questions during the walk become additional rows in the gap list. The partner-drill is the honest version of this exercise; running it solo is the floor.
- **Wire the runbook's `Last reviewed` date into a quarterly reminder** — a calendar invite, a Jira / Linear recurring ticket, or whatever ticketing-automation surface the team uses — so the review cadence is not held by the specialist's memory.
- **Write a one-page "inherited-this-workflow-from-someone-on-leave" memo** asking the only question that matters: would the runbook alone get the covering specialist to a safe operating state, or would they still need a conversation with the outgoing owner? If the answer is "still needs a conversation", name the specific section the handoff drill exposed as insufficient and add it to the backlog.
- **Add a one-page summary card** the on-call engineer would physically take to a war room — the kill switch, the three dashboard links, the escalation chain, and nothing else — so the single most-consulted subset of the runbook is portable without opening the full artefact.
- **Run a lightweight chaos drill** — introduce a controlled fault into a stage copy (an expired credential binding, a renamed input field, a provider endpoint flipped region) — and run the on-call rotation against the broken state with only the runbook. A runbook that survives a chaos drill is one the specialist can stake a Thursday 18:00 close on.
