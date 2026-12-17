# Lab 03 — Classify three "agent" blurbs across the three altitudes

**Estimated effort:** 45 minutes · **Output:** a three-row altitude classification table, one paragraph per row, one committed checkpoint in your desk repo

## Objective

Chapter 01 is explicit that every "build us an agent" conversation the specialist walks into resolves to one of three altitudes — agent-as-step (configuration depth, this role), agent-as-application (`agentic-ai-engineer`, peer at level 30, engineering depth), or agent-as-platform (`agent-platform-engineer`, higher at level 40, infrastructure depth) — and that *naming the altitude on day one is what prevents the specialist from accepting an application-altitude scope as a workflow-step job*. Chapter 07 then names the two lane boundaries and the handoff artefacts.

Both chapters assume you can read a short stakeholder blurb and *route* it: step, application, or platform, with two or three concrete signals naming the routing. This lab builds that reading muscle on three deliberately-ambiguous fixtures. Each fixture is written to feel like any of the three altitudes on a first read; the drill is to pick one, defend it in a paragraph, and name the handoff (or confirm the work stays in the specialist's lane).

The lab is deliberately **not** a classification-and-defence memo project. [Exercise 01](../exercises/exercise-01-agent-as-step-vs-app-vs-platform-boundary-drill.md) is the two-hour deliverable that writes three full altitude memos plus an aggregated decision table plus a hiring-signal note against three *different* fixtures. This lab is a 45-minute reading drill: three fresh blurbs, a one-paragraph classification each, and a short reflection on which signal from chapter 01 you weighted most.

## Why read-route-defend by hand

When a real stakeholder request lands, the specialist has (at most) a design-review half-hour to route it before the organisation starts committing people. If the only time you have exercised the altitude framing is on the frameworks in chapters 02-06, you will route by framework fit ("this feels like a LangGraph job") rather than by the chapter-01 signals. Reading three blurbs with no framework in front of you and routing them by altitude *first* is what separates "I can configure a LangGraph agent" from "I can hold the line in a design review before any framework lands".

## Prerequisites

- Chapter 01 read at least once — specifically the "Motivation: failure modes this framing prevents", "The three altitudes", and "What the specialist configures — and what they do not" sections.
- Chapter 07 read at least once — specifically the "What the `agentic-ai-engineer` lane owns", "What the `agent-platform-engineer` lane owns", and "When to NOT hand off" sections.
- A desk repo you can commit to.
- 45 minutes without notifications. This is a reading / writing drill; the output quality drops sharply if you context-switch out of it mid-fixture.

**Cost note.** Zero spend. The lab is reading, routing, and writing.

## The three fixtures

Read each fixture twice before writing anything. Each one is written to feel plausible as any of the three altitudes on a first read; the specific signals that force a particular routing are embedded, not highlighted.

### Fixture A — "A ServiceNow-grounded troubleshooter in Teams"

> IT operations director: "We have about 80 common incident categories — printer, VPN, mailbox, M365 licensing, laptop hardware. Every week our Tier-1 queue gets flooded with first-touch tickets that could be resolved by pointing the user at the right runbook and (when the runbook does not resolve it) opening a correctly-categorised Tier-2 ticket on their behalf. We already have the runbooks in ServiceNow Knowledge, we already have Teams as the user's chat surface, and we already run Power Automate for the ticket-creation flows. I would like an assistant in Teams that reads the user's description, pulls the right runbook, walks them through it, and — if they still need help after the runbook — opens the Tier-2 ticket with the fields pre-filled from the conversation. Expected volume: 400 conversations per day at launch, maybe 1,500 by end of year as we expand to more categories. The CISO's team needs to be able to answer *what SharePoint content can this agent see* and *what ServiceNow tables can this agent write to* with a single document."

### Fixture B — "An autonomous internal-tools engineer"

> Platform engineering manager: "I want an agent our platform team runs that, when given a GitHub issue, autonomously drafts a PR that fixes the issue. It should read the relevant code, write the patch, run the tests, iterate until the tests pass, open the PR with a summary, respond to review comments by updating the branch, and close the issue when the PR merges. The agent needs its own planning loop, its own scratchpad across multiple hours of work, and its own evaluation harness — we expect to measure first-pass test-pass rate on a labelled set of issues as the primary quality metric and we want to be able to A/B test prompts and tools against that set weekly. Early target volume: ten active issues at once. The agent's output quality has to be measured, not vibed, because this is going into our team's PR firehose."

### Fixture C — "Shared agent runtime for our five internal copilots"

> Director of AI engineering: "We have five internal workflow copilots in various states of shipment (HR, finance, legal, engineering, support) and three more in the pipeline for next quarter. Each one is currently running on the workflow team's laptops or on a shared VM a specialist stood up. That shape stops scaling the day the finance copilot has a cost spike nobody can attribute, or the day legal asks us for a quarterly audit of every agent action, or the day our model provider has an incident and all five copilots retry at the same backoff and deepen the outage. I want an organisation-wide plane that runs agent invocations with cost allocation per workflow, cross-workflow observability, a shared MCP server fleet, a model router, and a central audit stream. Each copilot's team keeps owning their configuration bundle; the plane owns the runtime and the governance. We need this for the Q2 compliance review."

## Steps

### 1. Pick a working directory and open the table template

Copy the three-row template below into a new file. Do NOT fill it in yet — the point is to read all three fixtures twice first, then write the three rows in one sitting.

```bash
mkdir -p ~/labs/mod-107/lab-03
cd ~/labs/mod-107/lab-03

cat > classification.md <<'EOF'
# mod-107 lab 03 — Altitude classification

| Fixture | Altitude | Owner | Two or three signals from chapter 01 |
|---|---|---|---|
| A — ServiceNow-grounded troubleshooter | <step \| application \| platform> | <specialist \| agentic-ai-engineer \| agent-platform-engineer> | <two or three concrete signals> |
| B — Autonomous internal-tools engineer | <step \| application \| platform> | <specialist \| agentic-ai-engineer \| agent-platform-engineer> | <two or three concrete signals> |
| C — Shared agent runtime | <step \| application \| platform> | <specialist \| agentic-ai-engineer \| agent-platform-engineer> | <two or three concrete signals> |

## Paragraph defence per fixture

### Fixture A — <altitude>

<one paragraph of 60-120 words that names the altitude, the owner, the two or three chapter-01 / chapter-07 signals that force the routing, and the handoff shape if the altitude is not "step".>

### Fixture B — <altitude>

<one paragraph.>

### Fixture C — <altitude>

<one paragraph.>

## Reflection

- Which fixture was the hardest to classify? One sentence on why — which signals pulled in two directions?
- Which chapter-01 failure mode would a mis-routed Fixture A trigger? Which for Fixture B? Which for Fixture C?
- If the organisation does NOT have the role your routing hands off to (chapter 07's "the boundary is also the hiring boundary"), what is your next move? One sentence per fixture.
EOF
```

**Expected output.** `classification.md` exists and contains the template placeholders — no content yet.

### 2. Read each fixture twice

Open the three fixtures in this document in a second window. Read Fixture A twice, then Fixture B twice, then Fixture C twice. On each second pass, note (in your head or on paper) the one or two phrases that pull the altitude in a specific direction.

Reader hints without spoilers:

- Every fixture mentions at least one of the chapter-01 signals that matters most for *its* correct altitude. Look for the governance question, the autonomy claim, the scope word ("agent runs", "agent reads code", "runtime plane"), and the volume number together — not any one of them in isolation.
- Every fixture *also* mentions at least one phrase that would pull you to the wrong altitude on a careless read. The drill is to weight the correct signals over the misleading ones.

**Expected output.** You can summarise each fixture back in one sentence without re-reading. If you cannot, read it a third time.

### 3. Fill in the three-row classification table

For each fixture, commit to one altitude, the owning role, and two or three signals from chapter 01 (or chapter 07) that force the routing. Use the vocabulary the chapters use — "bounded loop inside a workflow node", "state graph the prebuilt agent does not expose", "shared agent-serving plane", "cost allocation across workflows", "identity federation", "MCP server fleet hosting".

**Expected output.** Every row has a non-empty altitude, a non-empty owner, and two or three signals — not a laundry list.

### 4. Write the one-paragraph defence per fixture

60-120 words per paragraph. Every paragraph names:

- the altitude you picked;
- the owner (specialist, `agentic-ai-engineer`, or `agent-platform-engineer`);
- the two or three concrete chapter-01 / chapter-07 signals that force the routing (volume and scope, governance question shape, autonomy claim, cross-workflow concern);
- the handoff shape if the altitude is not "step" — which artefacts from chapter 07's lists you would deliver to compress the receiving role's ramp.

Do NOT write more than 120 words per paragraph. If you cannot defend the routing in that window, you are hedging — commit to the altitude and defend it crisply. Chapter 01 is explicit that "it's agent-shaped" is not a defensible phrase in design review.

**Expected output.** Three paragraphs, 60-120 words each, each naming altitude + owner + signals + handoff shape. A reviewer who has read chapter 01 and chapter 07 can read one paragraph and route the stakeholder without needing the original fixture.

### 5. Write the reflection

Three short questions at the bottom of the template.

- Which fixture was the hardest to classify, and which signals pulled you in two directions? This is the signal that, in the real engagement, would be the one the specialist has to defend most firmly.
- Which chapter-01 failure mode would a mis-routed fixture trigger? ("Buying the 'agent' marketing without naming the altitude", "over-promising autonomous behaviour with no bound", "climbing into agent engineering without the harness", "ignoring the platform plane".) Mapping a fixture to a specific failure mode is the chapter's test of whether the framing is internalised.
- If the organisation does NOT have the role your routing hands off to (chapter 07's "the boundary is also the hiring boundary"), what is your next move? "Write the hiring case" is an answer; "do it myself anyway" is the failure mode this lab exists to prevent.

**Expected output.** Three sentences of reflection that treat the lab as the design-review rehearsal it is.

### 6. (Optional) Self-check against chapter 07's "when NOT to hand off"

For every fixture you routed *away* from the specialist, re-read chapter 07's "When to NOT hand off" section and re-ask: is this complaint actually a noisy-tool-list, slow-agent, drifting-cost, or edge-case problem a specialist could fix with the chapter 02-06 diagnostic? If a fixture flips under this re-ask, your first routing was too eager. Chapter 07 is explicit that the pull to escalate is often wrong.

**Expected output.** If any routing flips, update the table and the paragraph before committing. Record the flip in the reflection with one sentence on which chapter-07 signal you had missed.

### 7. Commit the artefact

```bash
cd ~/desk/workflow-specialist-desk     # or wherever your desk repo lives
mkdir -p mod-107/01-altitudes/lab-03
cp ~/labs/mod-107/lab-03/classification.md mod-107/01-altitudes/lab-03/

git add mod-107/01-altitudes/lab-03/
git commit -m "Capture mod-107 lab 03 altitude classification drill"
```

**Expected output.** `git log -1 --stat` shows `classification.md` committed. A reviewer who opens the file can read the three rows and the three paragraphs and tell whether each routing is defensible — not whether it is the "right" answer, but whether the paragraph a specialist would carry into a design review is defensible.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `classification.md` has three non-empty rows, each with an altitude, an owner, and two or three signals.
- [ ] Each paragraph of defence is between 60 and 120 words.
- [ ] Each paragraph names at least one chapter-01 "three altitudes" signal and (if the routing is not "step") at least one chapter-07 handoff artefact you would deliver.
- [ ] The reflection section names which fixture was hardest, which chapter-01 failure mode each mis-routing would trigger, and (if applicable) what the next move is when the receiving role is unfilled.
- [ ] You can defend each routing out loud in one sentence to a colleague who has not read the fixture.

If a checkpoint fails, re-read chapter 01's "The three altitudes" section and chapter 07's "What the … lane owns" sections, and rewrite the weakest row. This is a drill; the second pass is cheap.

## Where this lab fits

- **Feeds** chapter 01's "The three altitudes" section — the altitude vocabulary is lived after you have routed three fixtures, not just one.
- **Feeds** chapter 01's "Motivation: failure modes this framing prevents" section — mapping a fixture to a specific failure mode in the reflection is the chapter's internal-check for whether the framing has landed.
- **Feeds** chapter 07's "When to NOT hand off" section — the optional step 6 self-check is the chapter-07 discipline made tangible on three fresh fixtures.
- **Does not duplicate** [exercise 01](../exercises/exercise-01-agent-as-step-vs-app-vs-platform-boundary-drill.md), which asks for three full altitude memos plus an aggregated decision table plus a hiring-signal note on *different* fixtures at twice the length. This lab is the 45-minute reading drill that primes the exercise.
- **Links forward to** [lab 01](lab-01-trip-graph-recursion-error-on-a-looping-langgraph-agent.md) and [lab 02](lab-02-speak-mcp-to-a-filesystem-server-by-hand.md) — once the altitude is correctly routed, labs 01 and 02 are the tangible configuration muscle for the step altitude.

## Stretch (optional)

- **Swap a fixture.** Rewrite Fixture A so that the correct altitude is now agent-as-application (hint: add a scope phrase like "its own labelled evaluation set" and "its own scratchpad across multiple hours" and remove the "already in Teams, already in Power Automate" shape). Re-classify your rewritten fixture and note which specific phrase changed the altitude. This builds the editorial reflex for recognising scope creep in a real stakeholder email.
- **Write the handoff-artefact bundle for Fixture C.** Imagine the organisation does not yet have an `agent-platform-engineer`. Draft the one-page hiring case chapter 07's "the boundary is also the hiring boundary" argument expects: the capability gap, the observed pain, the specialist's compensating control today, the reporting line the role would plug into. Not a résumé — a business case. One page.
- **Steel-man the "just do it myself" answer for Fixture B.** For 10 minutes, write the strongest possible paragraph defending the specialist shipping Fixture B as a workflow step. Then, without looking at chapter 01, write the counter-paragraph. Which signals did the steel-man paragraph have to ignore? This surfaces the exact sentences the specialist is most at risk of letting slide in a real design review.
