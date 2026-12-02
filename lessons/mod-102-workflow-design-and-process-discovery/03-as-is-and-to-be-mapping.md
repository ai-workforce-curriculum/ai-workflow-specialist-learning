# AS-IS and TO-BE mapping

The AS-IS map is what the process actually does today. The TO-BE map is what you propose it should do after the workflow lands. The two together — plus the delta between them — are the load-bearing artefacts for every subsequent chapter in this module: they anchor the baseline (chapter 04), the backlog score (chapter 05), and the pattern decision per step (chapter 06).

If the AS-IS is a sanitised version of what actually happens, the baseline is wrong. If the TO-BE is a cartoon ("AI does the thing"), the pattern decision is a guess. This chapter is about making both maps honest.

## Motivation: the pair is the specialist's primary artefact

A sponsor who signs a workflow is signing a *change*. The specialist's job at this stage is to make the change visible. One diagram is not enough — a TO-BE on its own looks like a design doc, and a design doc without a baseline is unsignable. The pair, read together, tells the sponsor three things:

1. Here is what you are doing today — in your own words, drawn from your operator's interviews.
2. Here is what it would look like after. These lanes change; these steps disappear; these new steps appear; here is where the human stays.
3. Here is the delta between them, which is what the baseline in chapter 04 and the score in chapter 05 are grounded in.

Without the pair, every downstream artefact in the module drifts.

## Authoring the AS-IS map

The AS-IS has one rule above all others: **draw what actually happens, not what should happen**. This is harder than it sounds. The temptation to redesign while drawing is strong — especially after a long interview in which the operator described something inefficient.

### Source material

The AS-IS has two sources.

- **The interviews from chapter 01.** The operator's "walk me through the last time you did this" transcript is the spine. Every step in the AS-IS must correspond to a sentence the operator said.
- **A live walkthrough.** Where possible, sit with the operator and watch one real run. The gap between how a process is described and how it is executed is routinely surprising — "oh and then I always paste that into a side spreadsheet I forgot to mention".

If you cannot get a live walkthrough, flag the AS-IS with `<!-- needs-research: live walkthrough not performed -->` next to the most uncertain step. Do not pretend you have evidence you do not.

### Scope and boundaries

Before drawing, decide:

- **Trigger.** Which event starts the process? Email arrives, schedule fires, user clicks, upstream posts. This is the BPMN start event (chapter 02).
- **Output.** What exists at the end of a run that did not exist at the start? Draw the end event explicitly and label it with the artefact ("Invoice booked in ERP", "Teams digest posted").
- **Lanes.** Who touches the process? Each role is a lane. External systems that cross an organisational boundary are a separate pool (chapter 02).

Every lane boundary crossed is a **handoff**. Handoffs are where latency and errors concentrate. Count them — chapter 05 scores "likelihood" partly on handoff count.

### The hygiene rules

- **No cosmetic cleanup.** If the operator pastes something into a side spreadsheet, draw the spreadsheet as a data store and the paste as a step. If a step is "Jane confirms by Slack DM", draw it. Ugly steps are evidence of waste you can later eliminate.
- **Exception paths get at least a gateway.** You do not need to enumerate every exception type on the first pass. A single exclusive gateway labelled "all expected? yes / no" and a branch going to "manual handling" is enough to show the exception path exists. In chapter 04 you will size the exception overhead.
- **Timers and waits are drawn.** "I wait for Jane to reply" is a catching intermediate timer or message event. Do not skip waits — the time they consume is often the largest term in the baseline.

### Verification

The AS-IS is wrong until the operator says it is right. Walk the final map back to them. "You receive the email, you open the PDF, you look up the supplier in Jane's spreadsheet, you type it into Dynamics, you ping the approver in Teams. Did I miss anything? Is this the right order?" Edit in front of them. If they want to change something, change it on the spot. The verification pass is not optional.

Collect their sign-off in writing — a Teams message, an email reply, a signed printout. You need this to move to the TO-BE.

## Authoring the TO-BE map

The TO-BE has three rules. Each one is a guard against a common failure mode.

### Rule 1: reuse the AS-IS lanes

A clean-slate TO-BE drawn with new lane names is usually a sign the specialist has started over rather than described a change. Reuse the AS-IS lanes. If you need a new lane — because a step moves to an AI service, or because a new human role appears (e.g., "AI-Assisted Operator" as a distinct lane from "Operator") — name it explicitly and leave the original lane in the picture. A reader should be able to lay the two maps side by side and trace each AS-IS step either to a TO-BE step or to a disappearance.

### Rule 2: label every change

Every step that changes is labelled with a reason.

| AS-IS step disappeared | Label it |
|---|---|
| The step is now performed by an AI service with no human involvement | `automated` |
| The step is no longer necessary (e.g., the lookup moved into a data store) | `eliminated` |
| The step shifted to another lane or another role (e.g., the approver now reviews instead of the operator) | `moved` |

| New TO-BE step | Label it |
|---|---|
| AI-generated draft that a human will review before it moves on | `AI-assist` |
| Fully automated AI step that writes or sends without a synchronous human step | `AI-automate` |
| A human reviewing AI output before it moves on | `human verification` |
| A configured agent inside the step (see chapter 06) | `configured-agent` |

Pattern labels (`AI-assist`, `AI-automate`, `configured-agent`) must match the vocabulary in chapter 06 exactly. Chapter 05's backlog score depends on the pattern being named correctly.

### Rule 3: leave a human verification step for anything writing to a system of record

Anything that writes to a system of record — the ERP, the CRM, a ticketing system, a financial ledger, anything auditable — gets at least one explicit human verification step in the TO-BE, unless *all three* of the following hold:

1. The sponsor has explicitly accepted the risk of a fully-automated write, in writing.
2. The governance gates from mod-101 chapter 05 (NIST AI RMF, ISO/IEC 42001, EU AI Act Article 14 on human oversight) have been routed and cleared by `ai-governance-analyst` and, where applicable, `ai-risk-engineer`.
3. The TO-BE includes an explicit confidence threshold, a fallback path when the threshold is not met, and a monitoring hook that routes low-confidence runs back to the human lane (details in mod-108).

If any of the three is missing, the step has a human verification lane. This is the single most frequent place a junior specialist overclaims savings; the rule exists to force honesty.

## Reading the delta

Once both maps exist, the delta is what the sponsor signs. Read it in three passes.

### Per-step

For each AS-IS step, answer: did it disappear, change lane, or stay?

| Step | AS-IS state | TO-BE state | Change |
|---|---|---|---|
| Open & review PDF | User task in Operator lane | Still a user task, now shorter (AI pre-extracted fields) | moved / shortened |
| Look up GL code in spreadsheet | User task in Operator lane | Service task in AI Service lane | automated |
| Type into Dynamics | User task in Operator lane | Service task in AI Service lane, with human verification | automated + verification |
| Chase Jane for missing GL codes | User task in Operator lane | Eliminated (GL-code lookup now runs against a data store) | eliminated |
| Approver review | User task in Approver lane | Same | unchanged |

### Per-lane

For each lane, did it shrink, grow, disappear, or appear?

- Operator lane **shrinks** — fewer steps, shorter steps.
- Approver lane **unchanged** — still reviews, still approves.
- AI Service lane **appears** — did not exist in the AS-IS.
- Finance system (ERP) pool **unchanged** externally; its interactions are now message flow with the AI Service rather than the Operator.

Shrinking lanes are cost savings. Growing lanes — e.g., the operator still exists but now reviews AI outputs instead of doing the work — are **new work**. The review time is not zero. This is the "growing lane that did not vanish" case, and it is the first-order source of over-stated savings (details in chapter 04).

### Per-handoff

Count the number of lane-boundary crossings on each map. A handoff count going from (say) six to three is a credible latency improvement. A handoff count staying the same while steps disappear is not — it means you have automated inside lanes but have not attacked the real cost.

## Common anti-patterns

### The "one magic box" TO-BE

The map has a single AI-labelled task — "AI processes the invoice" — and no decomposition. This is the chapter 01 over-promise, drawn on a canvas. Decompose the magic box into the three or four steps it contains: extraction, lookup, classification, write. Each gets its own label. Each is sized separately in chapter 04. If you cannot decompose the box, you do not yet understand the step well enough to design it.

### The ghost-operator TO-BE

The operator has disappeared from the diagram, even though they still have a role in the real TO-BE. Someone still handles exceptions. Someone still reviews low-confidence runs. If the TO-BE does not show them, the review time is invisible and the savings are inflated. Draw the ghost back in.

### The optimistic-happy-path TO-BE

The TO-BE has no exception branches. Every workflow has an error path — a low-confidence classification, a timeout from the AI provider, a malformed input, a downstream system outage. Show the error path, at least at the gateway level, even if you do not enumerate every error type. In chapter 04 you will size the exception overhead; without an exception branch on the map there is nothing to size.

### The silent-cleanup AS-IS

The AS-IS has been quietly cleaned up — Jane's laptop spreadsheet is replaced by "GL-code lookup service", the undocumented Teams DM becomes a "notification". The AS-IS is now what you *wish* were true. The TO-BE delta looks small because the baseline is pre-polished. This is the easiest failure mode to miss. Catch it by re-reading the operator's interview transcript next to the AS-IS and asking whether each noun in the transcript appears in the diagram.

## Worked example: the vendor-invoice process

Compact AS-IS (from chapter 01):

```
Pool: Acme Finance
  Lane: Operator
    (O message start, PDF arrives)
      |
      v
    [ Open PDF ] -> [ Copy supplier name, search spreadsheet ] -> [ Look up GL code ]
      |                                                                 |
      |                                                                 v
      |                                                           <X> all info present?
      |                                                                 |
      |  <--- loop to [ Chase Jane in Teams ] -------------------------- no
      |                                                                 |
      v                                                                 v
    [ Enter into Dynamics ] <------------------------------------------ yes
      |
      v
    [ Ping approver in Teams ]
      |
      v
  Lane: Approver
    [ Review and approve ]
      |
      v
    (O end, invoice booked)
```

Compact TO-BE:

```
Pool: Acme Finance
  Lane: AI Service                       Lane: AI-Assisted Operator           Lane: Approver
    (O message start, PDF arrives)
      |
      v
    [ Extract fields ]  (AI-automate; service task)
      |
      v
    [ Look up GL code against data store ] (automated; service task)
      |
      v
    <X> confidence >= 0.9?
      |                     \
      | yes                   \ no
      v                        v
    [ Stage in Dynamics ]     [ Operator reviews & corrects ]  (human verification; user task)
   (AI-automate write with    |
    confidence threshold)      v
      |                       [ Stage in Dynamics ] (service task)
      v                        |
     (join)  <-----------------+
      |
      v
    [ Notify approver in Teams ] (send task)
                                                             -> [ Approver reviews ]
                                                                     |
                                                                     v
                                                                   (O end, invoice booked)
```

Delta reading:

- **Per step:** PDF opening disappears (operator no longer opens every PDF — they only see low-confidence cases). GL-code lookup is `automated`. The chase-Jane loop is `eliminated` because the lookup now hits a data store rather than a laptop spreadsheet. Entry into Dynamics is `automated` for high-confidence cases and routes through `human verification` for low-confidence cases.
- **Per lane:** Operator lane shrinks substantially but does not disappear — they now handle low-confidence cases only. AI Service lane appears. Approver lane is unchanged.
- **Per handoff:** The chase-Jane loop handoff is gone. One new message flow (AI Service -> Approver) replaces the old operator-to-approver ping. Net handoff count is down.
- **Growth-in-review:** the AI-Assisted Operator lane has new review work for low-confidence runs. Chapter 04 will size that review time; it is not zero.

## Handoff to downstream peers

The AS-IS/TO-BE pair is not just an internal design artefact. It is also the handoff package when another peer takes work from your lane:

- To `agentic-ai-engineer` (peer, level 30) when a TO-BE step is actually agent framework work. They inherit the BPMN file, the swim-lane version for the sponsor conversation, and the chapter-01 interview notes.
- To `applied-ai-engineer` (peer, level 30) when the workflow is actually an application (per mod-101 chapter 04). Same package.
- To `ai-augmented-analyst` (peer, level 30) or `ai-augmented-consultant` (peer, level 30) when the process context is useful for analytic or advisory work alongside the build. The maps give them a grounded view of the process without re-interviewing the operator.
- To `ai-governance-analyst` (level 15) for filing in the AI inventory. The BPMN diagram plus the data-object and data-store labels are usually enough to populate the inventory form.

Keep the maps versioned. When the sponsor approves version N of the TO-BE, label it; when a later cycle (mod-110's deployment, mod-111's ROI review) wants to compare what shipped against what was signed, version N is the baseline.

## Chapter summary

- The AS-IS and TO-BE maps are the specialist's load-bearing scope artefact. Everything downstream in this module inherits from them.
- Draw the AS-IS from the operator's interview and a live walkthrough. No cosmetic cleanup. Verify by walking it back to the operator; collect sign-off in writing.
- The TO-BE reuses the AS-IS lanes, labels every disappeared step (`automated` / `eliminated` / `moved`) and every new step (`AI-assist` / `AI-automate` / `human verification` / `configured-agent`), and leaves human verification for any write to a system of record unless the governance gates are cleared.
- Read the delta in three passes: per-step, per-lane, per-handoff. Growing lanes are new work; their review time is not zero.
- Four anti-patterns to catch: the one-magic-box TO-BE, the ghost-operator TO-BE, the optimistic-happy-path TO-BE, and the silent-cleanup AS-IS.
- The maps are also the hand-off package to `agentic-ai-engineer`, `applied-ai-engineer`, `ai-augmented-analyst`, `ai-augmented-consultant`, and `ai-governance-analyst` as appropriate.
