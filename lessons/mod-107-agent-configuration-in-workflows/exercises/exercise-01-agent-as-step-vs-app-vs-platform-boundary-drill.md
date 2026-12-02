# Exercise 01: Agent-as-step vs app vs platform — boundary drill

*__Estimated effort:__ 2 hours · __Output:__ three classification memos, one aggregated decision table, one hiring-signal note*

## Objective

Internalise the three-altitude framing from chapter 01 by classifying real-shaped stakeholder requests against it. The point is NOT to write any code — chapters 02 through 06 are the hands-on drills. The point is to hold the altitude line in a design-review-style memo so that when the actual request lands later in the module, the specialist does not accidentally accept an application-altitude scope as a workflow-step job.

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 01](../01-agent-configuration-landscape-and-three-altitudes.md).
- A git repo (or equivalent versioned store) where you commit exercise artefacts under `exercise-01/`.

## Scenarios — classify ALL THREE

Three stakeholder requests. Each one is deliberately ambiguous at first read; the drill is to classify the altitude, defend the classification, and name the handoff (or the hiring signal, if the handoff target does not exist in your organisation yet).

### Scenario A — "An agent in Teams to answer HR questions"

HR director: "Our employees ask the same ten PTO and benefits questions in Teams every week. Can we have an agent that answers in Teams, pulls from our HR SharePoint, and opens a ServiceNow ticket for anything it cannot answer? We expect maybe 200 conversations a day across the org, ramping to 500 by Q3."

### Scenario B — "An autonomous coding assistant for our platform team"

Engineering manager: "We want an agent our platform engineers can use day-to-day. It should read our monorepo, understand our custom build system, run tests, propose PRs, and iterate on failures. We want it to feel like a senior engineer who knows our codebase. Budget is open; we think this is a six-month investment."

### Scenario C — "A shared agent runtime for the organisation"

CTO office memo: "We now have twelve workflow teams running their own agents on their own infrastructure. We have no view of what any of them can do, no cost attribution, no shared guardrails, and the audit team is asking us for an agent inventory. We want to stand up an internal agent platform that every team ships onto."

## Deliverables

All deliverables live under `exercise-01/` in your exercise repo.

- `scenario-a.md` — classification memo for scenario A. Shape described below.
- `scenario-b.md` — classification memo for scenario B. Same shape.
- `scenario-c.md` — classification memo for scenario C. Same shape.
- `decision-table.md` — one compact table (markdown) comparing all three scenarios across the three altitudes, the primary lever that drove the classification, the deliverable shape, and the owning role.
- `hiring-signal.md` — one-page note on what happens when the handoff role does not exist in your real-or-imagined organisation. For scenarios that are NOT agent-as-step, what does the specialist do? Where does the signal go?

## The classification memo shape

Each `scenario-X.md` reads like a design-review one-pager a successor specialist can absorb in five minutes. Paragraphs, not bullets. Structure:

- **Paragraph 1 — the request in one paragraph.** Audience, surface, scale, trigger, deliverable shape as the stakeholder described it.
- **Paragraph 2 — the altitude classification.** Which of agent-as-step / agent-as-application / agent-as-platform this is, and the two or three concrete signals from chapter 01 that drive the classification. Be specific; "it's at the step altitude" without a reason is not a defence.
- **Paragraph 3 — what would change the classification.** Name the one or two concrete changes to the request that would move it up or down an altitude. "If the scale shifts to 100k per day, the governance surface alone makes this platform work" is specific; "scope creep" is not.
- **Paragraph 4 — the deliverable the specialist would (or would not) ship.** If step altitude, what is the specialist's deliverable (chain diagram, agent configuration, bounds, smoke-test set)? If NOT step altitude, what is the specialist's role (handoff with artefacts, consume the shipped capability, operate as tenant)?
- **Paragraph 5 — the handoff or hiring signal.** Which role picks up (`agentic-ai-engineer`, `agent-platform-engineer`, or neither if step altitude)? If the role is unfilled in your organisation, what is the specialist's compensating control today and what is the signal the specialist files up?

## Steps

1. **Read chapter 01 carefully before classifying**, in particular the "three altitudes" and "configuration surface — and what it does not include" sections.
2. **Classify each scenario in isolation.** Write the memo for A before reading B. Do not let the three memos converge their language; that erases the drill.
3. **Write the decision table LAST.** Comparing the three in a single table only works once each memo has committed to its classification.
4. **Write the hiring-signal note last.** Scenarios B and C are the ones most likely to be unfilled role conversations.
5. **Commit the lot** under `exercise-01/` and tag the commit `mod-107-ex-01` or equivalent.

## Acceptance criteria

- Each of `scenario-a.md`, `scenario-b.md`, `scenario-c.md` has all five paragraphs and names at least two concrete chapter-01 signals that drive the classification.
- The classifications land as: A is an agent-as-step (specialist owns it), B is agent-as-application (`agentic-ai-engineer` owns it), C is agent-as-platform (`agent-platform-engineer` owns it). A memo that lands elsewhere is only acceptable if the defence paragraph names the specific signal that moves the altitude; otherwise the classification is wrong.
- `decision-table.md` has at minimum columns for scenario, altitude, primary signal, deliverable shape, owning role. A reviewer can read it without the memos and still predict the specialist's response per scenario.
- `hiring-signal.md` names a concrete compensating control per scenario where the handoff role is unfilled. "We don't have an `agentic-ai-engineer`" without a next step is not a compensating control.
- No memo uses the word "autonomously" without a specific bounded behaviour behind it. Vague autonomy language is the chapter-01 failure mode this drill exists to prevent.

## What good looks like

- Each memo is a shippable design-review artefact. A level-30 peer reading your scenario A classification should agree with the deliverable paragraph without needing to ask clarifying questions.
- The "what would change the classification" paragraph for each scenario is the most useful part. A reviewer should be able to say "yes — that specific change is the pivot point".
- The decision table fits on one screen. If it sprawls, the memos are hiding complexity the table should surface.
- The hiring-signal note reads like a conversation with the organisation's engineering leader, not a complaint. The specialist's role is to make the signal visible; the organisation's job is to decide what to do with it.

## Stretch goals

- Add a FOURTH scenario of your own — a request from your current role's actual backlog, or one you expect to see in the next six months. Classify it in the same memo shape. Observe whether it was easy or hard; the hard ones are the ones the drill was for.
- Role-play the design review. Walk a colleague who has NOT read `mod-107` through scenario B, asking them to defend the classification based only on your memo. Iterate the memo until they can.
- Draft the first email the specialist would send to the `agentic-ai-engineer` handing off scenario B. The email is not asking permission; it is naming the altitude, the signal, and the artefacts the specialist will deliver. Check that the email is shorter than two paragraphs.
