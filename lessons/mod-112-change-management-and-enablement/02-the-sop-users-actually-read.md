# Chapter 02 — The SOP the users actually read

[Chapter 01](01-change-management-landscape-and-adoption-surfaces.md) named the three adoption surfaces the specialist installs on top of the mod-111 ROI substrate — documentation, enablement, signal — and placed the SOP as surface 1, artefact 1. This chapter installs the SOP itself. The SOP is for one audience only: the END USER whose desk the workflow lives on. Not the on-call engineer who opens the laptop at 3am when it breaks (that is the runbook in [chapter 03](03-the-runbook-the-operator-opens-when-it-breaks.md)); not the sponsor who reviews adoption numbers in the quarterly ([chapter 07](07-adoption-signal-capture-and-churn.md)); not the auditor who wants the policy card (that is mod-109); not the next specialist on the team who inherits the workflow (that is the operator surface plus mod-110's release notes). One document, one audience, one job to do — and if the specialist mixes the audiences, the SOP becomes the forty-two-page page nobody opens and the users invent a shadow path around it. Everything that follows in this module — the runbook, the playbook, the demo, the quick-start, the office hours, the adoption dashboard, the shape-of-job memo — degrades fast when the SOP is unread.

The specialist OWNS the SOP for one workflow. The specialist writes it, names themselves as owner on the header, revises it on cadence, binds every revision to a mod-110 release tag, co-signs every revision with a specific office-hours entry or incident, and retires it when the workflow retires. The specialist DOES NOT own the organisation's documentation standard (which wiki, which template-of-record, which review-governance policy belongs to the organisation and surfaces in `ai-enablement-lead`'s lane at level 45 — see [chapter 10](10-lane-boundary-to-ai-enablement-lead.md)); the specialist does NOT own the user's job description or the training programme the user went through to be eligible to invoke the workflow (that is the team manager at level 40 and HR's lane — see [chapter 08](08-hr-people-and-ld-coordination-handoff.md)); the specialist does NOT own the product manuals for the underlying orchestration platform, the LLM provider, or the vector database (those belong to the vendors and the platform-ops partner). The SOP lives inside those boundaries — it is scoped to ONE workflow and written for ONE role that invokes it.

## Motivation: three failure modes this discipline prevents

The specialist who skips this chapter produces one of the three documents described below. Each has been observed enough times across the composite workflows in this track — vendor-invoice triage, support-ticket first-draft, sales-lead summarisation — that they deserve names and remedies.

### The 42-page Confluence page

A specialist authors a comprehensive reference manual at launch — background, architecture, prompt design, evaluation methodology, every edge case the specialist encountered during build, every historical decision the team debated and resolved, every screenshot of every surface. The document is forty-two pages long and lives at a Confluence URL. The URL is sent once in a launch-week email; nobody bookmarks it; the users who clicked through on launch day did not finish reading; the users who joined the team after launch day do not know the URL exists. Three months later the specialist looks at the adoption dashboard (chapter 07) and discovers invocation volume held flat for the first six weeks and then decayed — the people who ran it at launch stopped, and the new joiners never started. The specialist's response, usually, is to add more pages to the SOP. The correct response is to recognise that the document was never a reference manual the user wanted; it was a comfort artefact for the specialist who was anxious about shipping. A readable SOP is one to three pages, not forty-two, and lives one click from where the user is already sitting.

### The video-only SOP

A specialist, reacting against the 42-page failure, records a twelve-minute Loom walking through the workflow and sends the link as the SOP. The video is good — the specialist is on-camera, the demonstration is faithful, the audio is clean. The user cannot SKIM a video. When the trigger fires at 10:47 on a Tuesday and the user needs to verify one detail — "wait, do I invoke this before or after I log the ticket?" — the user has to scrub through the video to find the one twenty-second segment that answers the question. The user usually gives up and either guesses or pings the specialist, which bottlenecks on the specialist's inbox. The remedy is not to delete the video; the video is a good artefact for ONBOARDING to the workflow (and belongs in [chapter 05](05-demo-quick-start-and-office-hours.md)'s demo surface). The remedy is to treat the SOP as a SKIMMABLE TEXTUAL artefact whose job is to answer the one question the user has WHEN THE TRIGGER FIRES, in under a minute, without playback controls. Text first; video alongside, not instead of.

### The SOP that lives in the specialist's head

A specialist shipped the workflow months ago; there is no written SOP; the workflow still runs because the specialist is in the room, answers questions on Slack within minutes, fixes problems personally when they come up, and has personally onboarded every user who currently invokes it. Adoption looks healthy. Then the specialist goes on parental leave, or changes teams, or takes a two-week holiday, and invocation drops to near zero within a fortnight because the dependency on the specialist was the actual enablement surface and nothing was installed to replace them. The specialist's failure here is not laziness — the specialist worked very hard — it is the failure to convert personal knowledge into an artefact that survives their absence. The test for this failure mode is the "two-week vacation test": if the specialist went on a two-week unplanned leave starting tomorrow, could a new team member figure out how to invoke the workflow from the documents alone? If the answer is no, the SOP does not exist yet, regardless of what is on the wiki.

## What a workflow SOP is — and what it is not

The SOP is a one-to-three-page user-facing document that answers five questions, in order: who am I, when do I invoke this, how do I invoke it, how do I tell whether it worked, and what do I do when it didn't. Everything else is somebody else's artefact.

The SOP is NOT the workflow's source code — that lives in version control and is the specialist's and the platform-ops partner's territory. The SOP is NOT the prompt library — prompts live with the workflow code, not in user documentation; a user who sees the system prompt in their SOP has been handed a maintenance liability (if the prompt changes, the user's SOP is stale) and a security hazard (if the prompt is proprietary, it has now leaked to every user). The SOP is NOT the evaluation suite — eval cases are an mod-108 artefact and belong next to the trace store, not in user-facing documents. The SOP is NOT the runbook — the runbook is for the operator who responds when it breaks, not for the user whose invocation produced the break ([chapter 03](03-the-runbook-the-operator-opens-when-it-breaks.md) makes this boundary crisp). The SOP is NOT the policy card — compliance surfaces its own artefact (mod-109) which may cite the SOP but is not the SOP. The SOP is NOT the release notes — those are mod-110's artefact and describe what changed between versions; the SOP describes the current steady state.

The SOP IS the one document a user pulls up when the trigger fires and they need to remember how to run the workflow. It is also the document a brand-new user reads front to back on day one and then never reads cover to cover again. It is designed to be skimmed on day fifty, searched on day one hundred, and re-read in full only on day one when onboarding and on day N when something changed. If the specialist designs it for any other reading posture, it will fail at the ones that actually happen.

## The seven-section authoring template

The SOP has seven sections, in a fixed order. Fixed order compresses the user's reading effort across SOPs — the user who learned where "how to invoke" lives in one SOP finds it in the same place in every other SOP the specialist authors. Fixed order also compresses the specialist's authoring effort — the template is a cognitive scaffold that prevents the specialist from launching into the fun parts (how it works internally, why the prompt is clever) and skipping the boring-but-load-bearing parts (who to escalate to, what the next-review date is).

### Section 1 — Header

Workflow name (canonical, matches the mod-109 identity and the mod-110 release artefact). One-sentence purpose (what this workflow does for the user, not what it does internally — "drafts a first-pass categorisation for inbound vendor invoices" not "runs a GPT-4-class extraction prompt over the invoice body"). Owner (a NAMED PERSON, not a team address — the specialist's name on the SOP is the single most load-bearing credibility signal because the user knows who to chase if the document is wrong). Version number (matches the mod-110 release tag on the current production version; see "Versioning" below). Last-reviewed date and next-review date (dates, not "quarterly" — a concrete date is actionable, a cadence word is deferrable). Optional: a link to the runbook (chapter 03) and the playbook (chapter 04), because the user who hits a bad case should be able to hop one click to the escalation mechanic without reading an SOP they already know.

### Section 2 — Who this SOP is for

The role of the end user, named concretely ("operations analyst on the finance-operations team", "customer-support agent in tier-one queue", "sales-development representative on the inbound team"). The system or surface the user is sitting in when they invoke the workflow (the triage inbox, the ticketing system, the CRM lead view, the Slack channel where the slash command fires). The prerequisite access (the user is logged into the finance system, the user has the role assigned to invoke the slash command, the user is on the approved list in the mod-109 identity surface). If the user does not clear the prerequisites, the SOP should say so explicitly and name the person to contact for access — this is the first place many SOPs leak users who could have become adopters but got stuck at the access step.

### Section 3 — When to invoke it

The exact trigger condition in plain English, not in BPMN notation and not as a code snippet. The user is at their desk; the user has to decide, in under a minute, whether this case is one the workflow handles or one they should just handle manually. A plain-text decision rule the user can apply by eyeballing the case. For a vendor-invoice-triage workflow: "Invoke this when a new invoice email lands in the shared triage mailbox AND the invoice is from a vendor already on the master vendor list AND the invoice amount is under the manual-review threshold. Do not invoke it on international-currency invoices or on vendors new to the master list this quarter." The rule names what qualifies, what disqualifies, and the disqualifying cases are the user's cue to take the manual path or escalate (and section 7 tells them where). If the workflow is automatically triggered (a webhook, a schedule, an upstream event), this section becomes "What you should expect to see when it fires" — the user's role shifts from invocation to recognition, and the section describes the signal the user will see when the workflow runs.

### Section 4 — How to invoke it

The steps. Numbered. Plain language. Written at the level of "click the triage menu, select 'Run categorisation', paste the invoice text into the field, click 'Run'" — not at the level of "POST to /api/workflow/v1/invoke with the following payload". If the workflow is invoked through a slash command or a button, the section shows the exact text or screenshot. Screenshots alongside the text, not instead of the text — a screenshot goes stale when the UI changes and the specialist does not update it, and a text description is the fallback the user can lean on when the screenshot does not match the current UI. A short Loom link may live in this section as an optional alternative, but the Loom does not REPLACE the text — the text remains the primary artefact. If the workflow is auto-triggered, this section describes what the user should EXPECT to see when it fires (a Slack message appearing in a channel, a ticket moving to a new queue, an email draft materialising in the sent folder) and what the user does in response (review and approve, review and override, flag for escalation).

### Section 5 — What good output looks like

A concrete example of a valid result. This is the user's primary tool for calibrating whether to trust what the workflow returns, and it is the section most SOPs omit entirely. The example should be realistic — a real-looking vendor invoice and a real-looking categorisation; a real-looking support ticket and a real-looking draft reply; a real-looking sales lead and a real-looking summary. The example should NOT be a cherry-picked best case; it should be an unambiguous typical case so the user calibrates against the median, not the tail. Two or three examples are better than one. Prose in the example should use `{{placeholder}}` for anything that would otherwise be a real customer name or a real dollar amount — the SOP is often shared across teams that do not all have access to the same data, and leaking a real customer's name into a broadly-shared SOP is a governance incident the specialist does not want to cause.

### Section 6 — What bad output looks like, and what to do

The named failure modes the user is likely to see. For each one, a concrete example of the bad output, a short diagnosis ("the model hallucinated a vendor name that is not in the master list"; "the model categorised a capex invoice as a standard-goods invoice"; "the model returned an empty response"), and the exact next action — retry, override and log, escalate, abandon. This section points to the playbook from [chapter 04](04-the-playbook-override-escalate-retire.md) for the override and escalate mechanics but does NOT reproduce them; the playbook is one click away and lives in its own document precisely so the SOP does not grow a playbook section that drifts out of sync. The section also names the failure modes the specialist has seen enough times to call them KNOWN failures — if the user encounters an unknown failure, the section tells them how to report it (which channel, which template, what to include). KNOWN failures are the user's shield against the fear of using the workflow; the absence of this section is the single most common reason users stop invoking a workflow after they hit their first bad case.

### Section 7 — Escalation, feedback, and ownership

Who to ping and how. The specialist's Slack handle or team address for routine questions. The team channel for group questions (`{{org-ops-slack}}` or similar — placeholder in the SOP, real value filled in at publication). The office-hours calendar link from [chapter 05](05-demo-quick-start-and-office-hours.md) for "I want to talk through a case" questions. The bug-report mechanic (the ticket template, the queue, the severity rubric if the specialist uses one). The feedback mechanic for "this is working, I have a small suggestion" — usually a lightweight form or a dedicated channel, something lower friction than a bug ticket. The specialist's name is in section 1 as the owner; section 7 is where the user finds the mechanical paths for every kind of contact that is not "this is on fire" (which is the runbook's and the operator's lane, not the user's). The section closes with the SOP's own metadata: version, last-reviewed, next-review date, and a link to the release notes (mod-110) for the user who wants to know what changed since they last read.

## The SOP's physical home

A well-written SOP that lives at a URL nobody can find is operationally equivalent to an unwritten one. The physical home matters as much as the content — three loci cover almost every workflow the specialist will ship.

The first locus is inside the orchestration platform surface the user already sees. If the workflow is invoked from a Slack slash command, the bot's response includes a one-line summary and a link to the SOP — not the full SOP (which bloats the Slack surface) but a persistent SOP link in the invocation response. If the workflow is invoked from a CRM button, the button's hover text or the post-click confirmation carries the SOP link. If the workflow is invoked from a ticketing system, the ticket's workflow-status comment carries the link. The principle is: the user who invoked the workflow is already looking at the surface where it fired; the SOP link should be reachable from that surface without opening a new tab, searching the wiki, or knowing the SOP exists at all.

The second locus is one click from the trigger. If the trigger is a Slack slash command, the command's help text (what the user sees when they type the command name) names the SOP URL. If the trigger is an auto-run webhook, the Slack notification or email that announces a fire carries the SOP link in the first line. The user who is new to the workflow and does not yet know the SOP exists should DISCOVER the SOP by following the breadcrumb from the trigger.

The third locus is a canonical URL in the team's wiki — Confluence, Notion, Slab, Google Sites, whichever the organisation uses — that is CITED from the other two loci by hard link. The wiki URL is the single source of truth; the Slack bot response and the trigger help text LINK to the wiki URL, they do not duplicate it. If the wiki URL changes (the team migrates platforms, the page is moved under a new tree), the specialist updates the hard links in the orchestration surface so the breadcrumb continues to resolve. Redirects at the wiki layer are an acceptable fallback, but they are not a substitute for maintaining the links — a redirect that works today may break at the next wiki migration, and the Slack link going dead is a silent adoption-decay signal the specialist will not catch immediately.

The anti-pattern in this section is "Confluence-only location". A specialist who writes a careful SOP, publishes it to a Confluence page, and sends the URL in a launch-week email will discover six weeks later that the users who were at the launch email know the URL and the users who joined after do not; the URL does not surface at the moment the user needs it. The three loci above are the remedy — the wiki page remains canonical, but the user reaches it via the surface they are already in.

## Versioning, review cadence, and the co-sign with mod-110 release notes

Every SOP has a version number. The version number matches the mod-110 release tag of the workflow version the SOP describes. A new workflow version does NOT ship to production until the SOP revision is drafted — the specialist's release checklist from [`../mod-110-workflow-deployment-and-lifecycle`](../mod-110-workflow-deployment-and-lifecycle/) includes "SOP revision drafted and reviewed" as a release gate. This co-sign protects against the common drift pattern where the workflow quietly evolves — a new output format, a new input validation step, a new failure mode — and the SOP continues to describe the prior behaviour; the user who reads the SOP believes the workflow does X when the current version does Y, and the first time the user hits the mismatch they lose confidence in both the SOP and the workflow.

Review cadence is a date, not a word. The default is a 90-day review for stable workflows — once a quarter the specialist opens the SOP, re-reads it against the current workflow behaviour, confirms the examples in section 5 and section 6 are still accurate, and either signs off on "no changes needed" or drafts a revision. For workflows in the first two quarters after launch, the cadence is 30 days — these workflows are still evolving quickly, their failure modes are still being discovered, and a quarterly review window lets drift accumulate for three months before anyone catches it. Immediate review is triggered by any incident classed as `INC-OWNER-SOP-GAP` or similar (see [chapter 03](03-the-runbook-the-operator-opens-when-it-breaks.md) for the incident taxonomy) — if an incident post-mortem concludes "the user did X because the SOP did not say Y", the SOP revision is not deferrable to the next scheduled review; it ships with the incident resolution.

The specialist writes the next-review date on the SOP header. The specialist also puts a calendar reminder on their own calendar for that date, because an SOP whose next-review date is in the past is a stale SOP, and a stale SOP is an SOP users have started to not trust. The review log — a short append-only entry per review, with the reviewer's name, the date, and the decision ("no changes"; "revised section 5 for new output format"; "added failure mode F3") — lives at the bottom of the SOP and travels with it across revisions. A reader six months later can see what changed and when; the audit trail is cheap to maintain because each entry is a one-liner, and it pays off at the first incident post-mortem that asks "when did we last look at this?"

## The SOP as a pull target, not a push broadcast

The specialist does not send the SOP in a daily email. The specialist does not DM the link to each user on their first day. The specialist does not pin the SOP to the top of the Slack channel and expect users to notice. The SOP is a PULL target — the user who needs it discovers it through the breadcrumb at the trigger, pulls it up at the moment of need, reads the section they need, and closes the tab.

The PUSH mechanism for the workflow is the enablement loop in [chapter 05](05-demo-quick-start-and-office-hours.md) — the demo that goes out at launch and at each major release, the quick-start that lives next to the demo, the office hours the specialist runs on cadence. These are the PUSH; the SOP is the PULL. Mixing the two is a common authoring mistake — the specialist, anxious that users are not reading the SOP, bloats the launch-week email with the whole SOP inline, the user skims the first paragraph and nothing else, and the SOP's actual URL now fights for attention against the inlined excerpt. The remedy is the discipline of separate surfaces: push lives in the demo and office hours and release notes; pull lives at the SOP URL; the two reference each other but do not try to substitute.

The quarterly release note (mod-110 chapter 03 or the equivalent artefact in that module) is the PUSH surface for SOP revisions — a user who reads the release note sees "SOP section 5 revised to reflect new output format" and knows to re-read the relevant section before their next invocation. The specialist does NOT separately email the user every time the SOP changes; the release note is the channel, and it already exists for other reasons (change log for the workflow as a whole).

## A worked SOP example — vendor-invoice triage

The composite workflow used across this track is vendor-invoice triage, following [`../mod-111-roi-and-productivity-measurement/02-baseline-manual-time-measurement.md`](../mod-111-roi-and-productivity-measurement/02-baseline-manual-time-measurement.md)'s worked example. The specialist authored the baseline, shipped the workflow, and now authors the SOP. All seven sections, filled in, as the specialist would publish them. Placeholders in `{{double-braces}}` are organisation-specific values filled in at publication; `<!-- needs-research -->` markers flag items the specialist cannot confirm from the current state of the workflow.

```markdown
# SOP — vendor-invoice-triage

**Workflow:** vendor-invoice-triage
**Purpose:** Produces a first-pass categorisation and routing suggestion for inbound vendor
invoices, so the operations analyst can confirm-or-override rather than categorise from scratch.
**Owner:** J. Doe (ai-workflow-specialist, finance-operations)
**Version:** 1.4.0 (matches release tag `vendor-invoice-triage@1.4.0`)
**Last reviewed:** 2026-09-15   **Next review:** 2026-12-15
**Related documents:** Runbook `{{runbook-url}}`; Playbook `{{playbook-url}}`; Release notes `{{release-notes-url}}`.

## 1. Who this SOP is for

Operations analyst on the finance-operations team. You are sitting in the shared vendor-invoice
triage mailbox (`{{triage-mailbox}}`) with the finance system (`{{finance-system}}`) open in a
second tab. You have the `invoice-triage-operator` role assigned in `{{identity-surface}}`
(if the menu described in section 4 is not visible, you do not have the role yet — ping the
specialist in `{{org-ops-slack}}` to request access).

## 2. When to invoke it

Invoke this workflow when ALL of the following are true for an incoming invoice:

- The invoice arrived as an email attachment in the shared triage mailbox.
- The vendor is on the current master vendor list (visible in the finance system under
  `{{vendor-list-path}}`).
- The invoice amount is under `{{manual-review-threshold}}` in the invoice's local currency.
- The invoice is in a supported currency (`{{supported-currencies}}`).

Do NOT invoke this workflow when any of the following are true — take the manual path instead
and route to the senior-reviewer queue per section 6:

- International-currency invoice outside the supported currency list.
- Vendor new to the master list this quarter (no categorisation history for the workflow to
  anchor against).
- Invoice amount above the manual-review threshold.
- Invoice is marked urgent or escalated by the vendor in the email body.

## 3. How to invoke it

1. Open the invoice email in the triage mailbox.
2. In the finance system, open the invoice-ingestion menu and select **Run categorisation**.
3. Paste the invoice body text (or attach the invoice PDF if it is a scanned invoice —
   the workflow accepts both; the PDF path is slower) into the categorisation field.
4. Click **Run**. The categorisation returns within `{{expected-latency}}` typically; if
   it takes longer than `{{timeout-threshold}}`, see section 6.
5. Review the returned categorisation against the invoice. Confirm or override per section 5
   and section 6.
6. Click **Save** to write the categorisation back to the finance system and route the
   invoice to the downstream approval queue.

A short demo video showing steps 1–6 end-to-end is at `{{demo-url}}` (3 minutes 20 seconds).
The demo is a supplement, not a replacement — the numbered steps above are the authoritative
instructions.

## 4. (merged into section 3 above for this workflow — no separate automation-firing section)

## 5. What good output looks like

The workflow returns a structured object with four fields: `category`, `routing_queue`,
`confidence`, and `rationale`. A typical good output for a standard-goods invoice looks like:

- `category`: "standard-goods"
- `routing_queue`: "finance-ap-standard"
- `confidence`: "high"
- `rationale`: "Vendor `{{vendor-example}}` is on the master vendor list with consistent
   standard-goods history across the last `{{lookback-window}}`. Line items match the
   master catalogue."

A typical good output for a capex invoice:

- `category`: "capex"
- `routing_queue`: "finance-ap-capex"
- `confidence`: "medium"
- `rationale`: "Line items include `{{capex-example}}` which the master catalogue classifies
   as capex. Vendor history includes both capex and standard-goods invoices, so the
   confidence is medium."

Calibration rule: if the returned category matches what you would have chosen manually, and
the rationale cites evidence consistent with the invoice, click Save. If either fails, see
section 6.

## 6. What bad output looks like — and what to do

Known failure modes:

- **Category mismatch — the workflow chose standard-goods, the invoice is clearly capex.**
  This is the most common failure, especially on vendors who sell both categories.
  Action: override via the **Change category** button, log the reason as
  `category-mismatch`, Save. Overrides are logged automatically — you do not need to file a
  separate ticket. See the playbook `{{playbook-url}}` for the override mechanic.

- **Hallucinated vendor name — the rationale cites a vendor name that is not on the master
  list.** Action: do NOT save. The workflow is confused about which vendor this invoice is
  from. Re-run the workflow with the vendor-name field explicitly set to the correct vendor
  (menu option **Re-run with hint**). If the re-run still fails, abandon the workflow for this
  invoice and take the manual path; log the incident per the escalation path in section 7.

- **Empty or truncated response.** Action: retry once (click **Run** again). If the second
  attempt also returns empty, the workflow is likely experiencing a provider-side issue —
  take the manual path for this invoice; the specialist and the on-call operator are
  notified automatically by the observability stack.

- **High-stakes outlier the workflow processed anyway — invoice amount near the threshold,
  vendor with inconsistent history, borderline case.** Action: when `confidence` is marked
  "low" OR when you would not have been confident doing this manually, escalate to the
  senior-reviewer queue via **Escalate for review**. The escalation is logged and feeds the
  specialist's review of the escalation rate.

- **The workflow returned something, but you cannot tell whether it is right.** Action:
  bring the case to office hours (section 7, `{{office-hours-calendar}}`). This is exactly
  the kind of case office hours exists for.

## 7. Escalation, feedback, and ownership

- Routine questions: `{{org-ops-slack}}` (team channel) or DM `@j.doe`.
- "I want to talk through a case": office hours `{{office-hours-calendar}}`, biweekly
  on `{{day-and-time}}`.
- Bug reports: filed through `{{bug-queue}}` with the template at `{{bug-template-url}}`.
  Severity rubric: see `{{severity-rubric}}` <!-- needs-research: confirm current severity
  rubric lives at that path in the team wiki -->.
- Feedback (not a bug, not a question): `{{feedback-channel}}` or the Loom reaction thread
  on the demo video.
- Access requests (you cannot see the categorisation menu): `{{access-request-queue}}`
  with the specialist CC'd.

**Review log**
- 2026-09-15: J. Doe — revised section 5 to reflect new `confidence` field added in v1.4.0;
  updated section 6 to add the "Re-run with hint" action, which is new in v1.4.0.
- 2026-06-17: J. Doe — added the "high-stakes outlier" failure mode to section 6 after
  three office-hours sessions surfaced it.
- 2026-03-20: J. Doe — initial publication alongside v1.0.0 release.
```

The example above is a composite — the specific placeholders are the work the specialist does at publication time, when the real Slack channel name, the real office-hours time, the real bug queue URL get filled in. The specialist publishes the SOP once per release and maintains it on the cadence declared in the header.

## Anti-patterns

A list of the specialist's most common SOP authoring failures, each named so the specialist can recognise them in their own drafts:

- **The SOP treated as a reference manual.** The specialist authors everything they know about the workflow; the user cannot find the one thing they need; adoption decays. The SOP is a point-of-need artefact, not a reference manual; the reference material lives in the operator surface (mod-108, mod-110) and the architecture docs.
- **The system prompt inlined in the SOP.** The user sees the prompt; the prompt is now a maintenance liability (if it changes, the SOP is stale) and possibly a security liability (if it is proprietary, it has now leaked). The prompt lives with the workflow code; the SOP describes the workflow's BEHAVIOUR, not its internals.
- **No named owner.** The SOP says "owned by the finance-automation team"; the user does not know who to ping; questions go into a team inbox that nobody reads. A named person on the SOP is the single most load-bearing credibility signal — put a name on it.
- **No review cadence.** The SOP has no next-review date; drift accumulates silently; the user discovers at the moment of a bad case that the SOP's section 6 does not describe the actual failure mode. Dates, not cadence words. Dates go on a calendar; the specialist actually reviews when the calendar fires.
- **Missing section 6.** The SOP describes the happy path; failure modes are absent; the user who hits a bad case has no guidance and either escalates to the specialist or abandons the workflow silently (and the abandonment shows up in chapter 07 as unexplained churn). The "what bad output looks like" section is the single most protective section in the SOP.
- **Video-only or video-primary.** The SOP is a Loom; the user cannot skim it at the moment of need. Text first; video alongside.
- **Lives only in Confluence.** The SOP exists at a URL the user cannot discover from the trigger; the breadcrumb from the surface the user is in to the SOP is broken. Three loci, the wiki page is one of them and not the only one.
- **Pushed in email instead of pulled from the trigger.** The specialist, anxious about adoption, sends the SOP link in an email once at launch; three months later the users who joined after launch do not know it exists. Push is the demo and office hours and release notes; pull is the SOP URL discoverable from the surface.
- **No version number, or a version number that does not match the mod-110 release tag.** The SOP says v1.2 and the workflow is on 1.4.0; the user following the SOP's section 5 expects an output that the current workflow does not produce. SOP version and workflow release tag are co-signed; a workflow release without an SOP revision is a release that shipped a known gap.

## How this chapter connects

- Back to [chapter 01 — change management landscape and the three adoption surfaces](01-change-management-landscape-and-adoption-surfaces.md): this chapter is surface 1, artefact 1 — the end-user facing document in the documentation surface.
- Forward to [chapter 03 — the runbook the operator opens when it breaks](03-the-runbook-the-operator-opens-when-it-breaks.md): the operator document is intentionally DISTINCT from the SOP; chapter 03 draws the boundary in detail.
- Forward to [chapter 04 — the playbook: override, escalate, retire](04-the-playbook-override-escalate-retire.md): section 6 of the SOP points to the playbook's override and escalate mechanics; the playbook is referenced from the SOP, not inlined.
- Forward to [chapter 05 — demo, quick-start, and office hours as the enablement loop](05-demo-quick-start-and-office-hours.md): the office-hours log is where SOP revision triggers come from; the demo and quick-start are the PUSH surfaces the SOP's PULL complements.
- Forward to [chapter 07 — adoption signal capture and churn](07-adoption-signal-capture-and-churn.md): adoption signals (invocation volume, override rate, step funnel) tell the specialist which SOP sections are under-read or under-written.
- Lateral to [`../mod-110-workflow-deployment-and-lifecycle`](../mod-110-workflow-deployment-and-lifecycle/): the SOP version number co-signs with the mod-110 release tag; the release checklist includes "SOP revision drafted" as a gate.
- Lateral to [`../mod-108-workflow-observability-and-evaluation`](../mod-108-workflow-observability-and-evaluation/): incident classes defined there trigger immediate SOP review when an incident post-mortem concludes "SOP gap".
- Lateral to [`../mod-109-workflow-guardrails-and-data-governance`](../mod-109-workflow-guardrails-and-data-governance/): the SOP references the workflow's identity and the access-request path from the mod-109 identity surface; it does not restate the policy card.

## Chapter summary

- The SOP is for ONE audience: the end user whose desk the workflow lives on. It is NOT for the operator (runbook), the sponsor (dashboard), the auditor (policy card), or the next specialist (release notes). Mixing audiences produces the 42-page page nobody reads.
- The SOP is one to three pages, text-first, skimmable at the moment of invocation. Video is an alongside artefact, not a replacement; forty-two-page reference manuals are a specialist's anxiety artefact, not a user's document.
- Seven fixed sections in fixed order — header, who it is for, when to invoke, how to invoke, what good output looks like, what bad output looks like and what to do, escalation and feedback. Fixed order compresses the user's reading effort across SOPs.
- Section 1 names a PERSON as owner, not a team address. Section 5 shows good output concretely. Section 6 is the most protective section in the SOP — named failure modes with exact next actions — and the most commonly omitted.
- Three physical loci for the SOP: inside the orchestration surface the user is already in, one click from the trigger, and a canonical wiki URL cited from both. Confluence-only is an adoption-decay anti-pattern.
- Version number matches the mod-110 release tag. A new workflow version does NOT ship until the SOP revision is drafted. Review cadence is a DATE on the calendar — default 90 days, 30 days for the first two post-launch quarters, immediate on any `INC-OWNER-SOP-GAP`-class incident.
- The SOP is a PULL target reached via the breadcrumb at the trigger, not a push broadcast. Push lives in the demo, the quick-start, the office hours (chapter 05), and the release notes (mod-110).
- The specialist OWNS the workflow-scope SOP. The specialist DOES NOT own the organisation's documentation standard (that is `ai-enablement-lead`'s lane at level 45, chapter 10), the user's job description (team manager and HR, chapter 08), or the underlying platform's product manuals.
- The two-week vacation test: if the specialist went on unplanned leave tomorrow, could a new team member figure out how to invoke the workflow from the documents alone? If not, the SOP does not exist yet, regardless of what is on the wiki.
