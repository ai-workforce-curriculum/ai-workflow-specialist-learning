# The process-discovery conversation

Before you touch a modeller, before you draw a swim lane, before you score a backlog, you have one conversation with a sponsor. The outcome of that conversation is a short document. If the document is honest, the rest of this module becomes mechanical. If the document over-promises, every artefact downstream inherits the lie.

## Motivation: discovery is the specialist's first artefact

A level-25 `ai-workflow-specialist` is hired to put workflows in front of users, not to generate briefs. The temptation is to skip the conversation and start drawing the TO-BE. Three things go wrong when you do.

1. You commit to a scope the sponsor did not ask for, and when you deliver it, it is not what they wanted.
2. You skip the operator interview and the AS-IS map is a sanitised version of what actually happens — which means your baseline (chapter 04) is wrong and your TO-BE (chapter 03) is a cartoon.
3. You over-promise what AI can do for this process, and the sponsor repeats the over-promise to their boss. You now owe something you cannot deliver.

The discovery conversation exists to prevent all three. The artefact it produces is a one-page intake plus 2–4 interview transcripts plus a pain-point inventory. That is the input to every other chapter in this module.

## The intake template

The intake is a one-page form the sponsor fills out *before* the first interview. If they will not fill it out, you have no sponsor and the candidate is not ready.

Keep the template short. Every field is load-bearing.

| Field | Why it is there |
|---|---|
| **Business outcome being improved** | Forces the sponsor to name an outcome ("faster invoice approval", "fewer SLA breaches on support tickets") rather than a tool. Anchors chapter 05's Impact score. |
| **Who performs the process today** | Names the operator — the person you will interview next. Without them there is no AS-IS. |
| **Trigger** | Email arrives, schedule fires, user clicks a button, upstream system posts a webhook. Trigger shape maps directly to BPMN start-event type in chapter 02. |
| **Output** | What exists at the end of a run that did not exist at the start. "A row in Salesforce", "a Teams message", "a PDF in SharePoint". Vague outputs ("a better experience") are not outputs. |
| **Systems involved** | Named systems in the AS-IS. Each is a potential integration cost and a potential governance gate (data-residency, SSO, auditability). |
| **Volume** | Per day / week / month. Range, not a point estimate. Volume is the frequency term in chapter 04's baseline formula. |
| **Estimated time per occurrence** | The sponsor's estimate, which you will verify against the operator in the interview. Expect the sponsor to be off by 2–3x in either direction. |
| **Pain points named by the sponsor** | The sponsor's own words. Keep them in quotes. These are hypotheses, not facts. |
| **Known constraints** | Compliance, data residency, confidentiality, union agreements, licensing. One line each. A constraint missed here becomes a late-stage blocker. |
| **What "done" looks like** | One or two sentences. If the sponsor cannot define "done", you cannot ship and the candidate goes back to defer in chapter 05. |

If a field comes back blank or "I don't know", mark it `unknown` and schedule the question for the interview. A blank field in the intake is a flag, not a failure — a blank field hidden behind a filler phrase is a failure.

## The stakeholder interview

The intake tells you who performs the process. You interview the four roles that touch it:

- **Sponsor** — the person asking for the workflow. Owns the business outcome. Does not necessarily know what the operator actually does.
- **Operator** — the person doing it today. The AS-IS map is their lived experience, not the sponsor's model of it.
- **Consumer** — the person or system that receives the output. Can tell you what "good" output looks like. Can also tell you about outputs that are technically correct but useless.
- **Upstream system owner** — the person who owns the system the trigger comes from. Can tell you the realistic shape of the input (format drift, schema changes, access controls, rate limits).

Thirty minutes each is usually enough on the first pass. Longer only buys more rope.

### The shape of the conversation

Three stages, in order. Do not skip ahead.

1. **Listen.** The first ten minutes are for them, not you. Ask the opening question, shut up, take notes.
2. **Map.** The next ten minutes are for drawing — on paper, on a whiteboard, or with them watching you type. Read it back. "So you receive the email, you check the attachment, you type the amount into the ERP, you flag Jane in Teams. Did I miss anything?" Correct in real time.
3. **Scope.** The last ten minutes are for honest trade-offs. "The classification step looks like something we could automate. The approval step is an authority call and will stay with you. Which of those two would hurt less if we got it wrong?"

### The three questions that always appear

- **"Walk me through the last time you did this."** Not "how do you normally do it" — that produces an edited version. The last actual run surfaces the ugly parts.
- **"What do you do when it goes wrong?"** Produces the exception path, which is where most of the real time lives.
- **"What would you spend the saved hour on?"** Produces the Impact score for chapter 05. If the answer is "nothing in particular", the sponsor's business case is weaker than they think.

### A good transcript versus a bad one

A bad interview transcript reads like a sales pitch. The operator says "oh yes it's painful" and the specialist says "AI could definitely handle that". No concrete step is named, no exception is explored, no time estimate is given.

A good interview transcript has specific objects in it. Specific files, specific system names, specific timings, specific exception types. You should be able to draw an AS-IS directly from the transcript without asking a follow-up.

Example of the difference:

- *Bad:* "Operator: 'I spend hours on invoices every week.' Specialist: 'That sounds like a great workflow candidate.'"
- *Good:* "Operator: 'Last Tuesday I had 28 invoices. 22 came in as PDF attachments, 6 came as email bodies with no attachment. For PDFs I open each, copy the supplier name into search, find the GL code in a spreadsheet Jane maintains on her laptop, type it into Dynamics. Took about 3 minutes per PDF. The email-body ones take longer because I have to guess the supplier.'"

The second is boring to read. It is also the only one you can draw an AS-IS from.

## The pain-point inventory

As you run the interviews, keep a running list of pain points. At the end, split each entry into two columns: **observable** or **preference**.

- **Observable pain** is waste you could witness on video: rework, waiting, duplicated data entry, re-keying, context-switching between systems, chasing people for approvals.
- **Preference pain** is "I wish it were faster". Preference pain is real, but it is a wish, not a measurable waste.

The split matters because the TO-BE map (chapter 03) and the backlog score (chapter 05) can only be grounded in observable pain. You can improve preference pain as a bonus, but you cannot score it defensibly.

Format:

| Pain point | Observable / Preference | Evidence | Severity (sponsor, 1–5) |
|---|---|---|---|
| Re-key supplier name from PDF into Dynamics | Observable | Operator interview: "about 3 minutes per PDF, 22/week" | 4 |
| Chase Jane in Teams for GL-code lookups | Observable | Operator interview: "2–3 chases a week, delays approval by half a day each" | 3 |
| Approvals feel slow | Preference | Sponsor interview: "I wish we could turn invoices around in a day" | 3 |
| Dynamics UI is clunky | Preference | Operator interview: "I hate the Dynamics form" | 2 |

The sponsor's severity column is theirs. Do not argue them down. Their severity ranking tells you what they are willing to fund.

## The over-promising failure mode

The over-promising failure mode is the most common way a junior specialist burns a candidate before it reaches chapter 05. Four flavours, with the honest redirect for each.

| Over-promise | What a junior specialist says | What you say instead |
|---|---|---|
| "AI can read any PDF" | "Yes, we can extract any field from any invoice." | "We can extract high-confidence fields from a consistent supplier's invoices. For long-tail suppliers we will need either a human review step or a retraining cadence. Which do you prefer?" |
| "AI handles all edge cases" | "Yes, the workflow will handle everything." | "The workflow will handle the happy path and the top two or three exception types we identify together. The long-tail exceptions will route to you, same as today. We will measure the exception rate and expand coverage in the next iteration." |
| "We'll ship in two weeks" | "Yes, we can have this in production by end of month." | "We can have a working demo in two weeks on sample data. Production requires the governance gates (see mod-101 chapter 05) and the baseline sign-off (chapter 04). Realistic production is 6–10 weeks depending on how many of those gates are new to this process." |
| "The AI won't make mistakes" | "The model is really good, it won't get it wrong." | "The model will get it wrong at some measurable rate. The workflow is designed around that rate — confidence threshold, fallback path, and human review for low-confidence cases. The question is not 'will it err' but 'what happens when it does'." |

Memorise the four redirects. They are the shortest version of the specialist's deferral contract, applied in real time.

## Worked example: the vendor-invoice process

A finance manager asks you to look at the vendor-invoice triage process. You run the intake and two short interviews. Here is a redacted version of what lands on your desk.

### Intake (filled by the sponsor)

- **Business outcome:** "Shorten invoice-to-pay by one business day; reduce late-payment fees."
- **Who performs the process today:** Mika (operator), finance team.
- **Trigger:** PDF invoices arriving in `ap-invoices@example.com` and a smaller stream arriving as email bodies.
- **Output:** A new row in Dynamics (ERP) with supplier, GL code, amount, due date; a Teams message to the approver.
- **Systems involved:** Outlook mailbox, Dynamics 365 Finance, a GL-code lookup spreadsheet (SharePoint), Teams.
- **Volume:** 80–120 invoices/week.
- **Estimated time per occurrence:** "A couple of minutes each — maybe 10 minutes for the ugly ones."
- **Pain points named:** "Mika is drowning"; "approvers chase us for status"; "we occasionally pay late and that costs us".
- **Known constraints:** SOX-adjacent audit requirements on write-to-ERP steps; no customer PII expected but supplier contact info is present.
- **What "done" looks like:** "Invoice-to-pay down from an average of 4.5 business days to 3.5, with the same error rate or lower."

### Interview snippet (operator)

> **You:** Walk me through the last time you did this.
> **Mika:** Tuesday morning. I had 28 in the queue. For the PDFs I open each, read off the supplier name, check Jane's spreadsheet for the GL code, type it all into Dynamics, then ping the approver in Teams. Each PDF is maybe 2–3 minutes. The email-body ones are slower because I have to guess the supplier, that's more like 5–7 minutes.
> **You:** What do you do when it goes wrong?
> **Mika:** Usually the supplier is a new one, so Jane has to add a GL code. That takes half a day if she's in meetings. Or the attachment is a photo of an invoice from a phone — then I have to retype the whole thing.
> **You:** What would you spend the saved hour on?
> **Mika:** Vendor-master cleanup. I have a backlog I never touch.

That is a good transcript. Every object is named. Every time estimate is anchored. The exception path is on the table.

### Pain-point inventory

| Pain point | Observable / Preference | Evidence | Severity |
|---|---|---|---|
| Re-keying PDF fields into Dynamics | Observable | Operator: 2–3 min per PDF, ~100/week | 4 |
| GL-code lookup in spreadsheet | Observable | Operator: half a day of delay when supplier is new | 4 |
| Email-body invoices with no attachment | Observable | Operator: 5–7 min each, ~20/week | 3 |
| Photo-of-invoice attachments | Observable | Operator: "retype the whole thing" | 2 |
| Approver chases for status | Observable | Sponsor: "approvers chase us" (no count yet — `unknown`) | 3 |
| Dynamics form is clunky | Preference | Operator: "hate the form" | 2 |

Six rows, four observable and two preference. The observable rows carry the TO-BE map. The preference rows are noted but do not get a redesign.

### What this unlocks

The intake plus these interviews are enough to draw the AS-IS (chapter 03), compute the baseline (chapter 04), and rough the TO-BE pattern per step (chapter 06). You have not promised anything yet. You have a one-pager that any auditor or finance partner could read and agree is grounded.

## Chapter summary

- The discovery conversation is the specialist's first artefact. Skipping it is the shortest path to a failed quarter.
- The intake template has ten fields. Every one is load-bearing. Blank fields are flagged, not hidden.
- Interview four roles: sponsor, operator, consumer, upstream system owner. Three questions always appear.
- The pain-point inventory splits observable waste from preference. Only observable waste survives into the TO-BE and the backlog score.
- The over-promising failure mode has four common shapes. Each has an honest redirect; memorise them.
- The output of this chapter feeds directly into chapter 02 (notation), chapter 03 (AS-IS/TO-BE), chapter 04 (baseline), and chapter 05 (score).
