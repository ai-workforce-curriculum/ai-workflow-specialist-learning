# Exercise 03: Workflow vs. App vs. Agent vs. Platform Boundary Drill

**Estimated effort:** 2 hours · **Output:** classifications, clarifying questions, and short redirect scripts for 8 briefs

## Objective

Train the reflex that tells a workflow from an application from an agent from a platform. You will take eight realistic-sounding one-sentence briefs, classify each, write the one question you would ask to confirm, and — when the brief is not actually a workflow — draft the one- or two-sentence redirect you would send.

The goal is speed and confidence. A specialist who takes forty minutes to decide whether a brief is theirs loses the brief; a specialist who decides in two minutes earns the reputation that gets the right briefs in future.

## Prerequisites

- Chapter 04 of this module.
- Chapters 01 and 02 (for the deferral contract you will cite in your redirects).

## Deliverables

`classifications.md` with eight entries, one per brief. Each entry must contain:

1. The brief, quoted verbatim.
2. Your classification: **workflow**, **application**, **agent**, **platform**, or **composition** (a stack that spans multiple).
3. The one clarifying question you would ask to confirm (chapter 04 gives you the template: who clicks the button, what does the output look like, where does the state live).
4. Which role on the level ladder is the primary owner.
5. If you reclassify as something that is not a workflow in your lane, the one- or two-sentence redirect you would reply with. Reference the row in the deferral contract (from exercise 01) that supports the redirect.

## Steps

1. For each brief, read it twice. Resist the first-pass instinct.
2. Pick the single most informative clarifying question you could ask to resolve the classification. "Where does the state live?" is sometimes stronger than "who clicks the button?" and sometimes weaker — think about which one carries more signal for *this* brief.
3. Classify. If the brief is genuinely a composition (a workflow calling an agent, an application that triggers a workflow), say so and write out the stack.
4. Draft the redirect only for briefs that are not owned by the AI Workflow Specialist. The redirect must (a) name the correct owner, (b) make the sender feel heard rather than bounced, and (c) suggest the next concrete step.
5. After all eight, write a three-sentence reflection on the brief you found hardest, and what made it hard.

## The eight briefs

1. "Build us an AI workflow that reviews every customer-support ticket before it reaches a human and suggests a draft reply right inside Zendesk."
2. "We want an AI workflow for our sales team — something they can open in a browser, type a question about a prospect into, and get back a one-page briefing."
3. "Stand up an internal AI workflow that reads our weekly P&L export and emails a one-paragraph commentary to the CFO every Monday at 7am."
4. "We need an AI workflow that can autonomously handle onboarding emails — read what the new hire sends, decide whether to schedule a meeting, send an IT ticket, or escalate, and do whatever's needed."
5. "Can you own the AI workflow where the data engineering team's dbt model builds are summarised in Slack when they fail?"
6. "Build us the AI workflow that the whole marketing org will run their campaigns through next quarter — so all their copy flows through one review step."
7. "Set up an AI workflow for our policy team to pull all the state-insurance-regulator notices into a weekly digest. The digest has to cite each notice."
8. "We need an AI workflow that will decide — on its own — when to pause ad spend across our ad accounts based on live performance signals from four ad platforms."

## Acceptance criteria

- Every brief has a classification chosen from {workflow, application, agent, platform, composition}.
- Every classification is accompanied by one clarifying question and a named primary owner from the level ladder.
- Redirects are written only for non-workflow briefs. Each redirect names the correct peer, cites a row in your deferral contract, and suggests the next step.
- The reflection names one specific technique (from chapter 04) that would have resolved the hardest brief faster.

## What good classifications look like

- **Workflow** is the right answer when the topology is enumerable in a diagram you could hand to an auditor, state does not persist across runs beyond a log, and the output is a fixed artifact.
- **Application** is the right answer when there is a user interface built for an audience and a product backlog behind it.
- **Agent** is the right answer when the topology is *discovered* at run time and the input space cannot plausibly be enumerated.
- **Platform** is the right answer when the brief, read literally, is about building the substrate many workflows will run on — not any particular workflow.
- **Composition** is the right answer when the brief genuinely spans layers. Name the stack: *workflow calling an agent on a platform*, not a vague "it's multiple things."

## Stretch goals

- **Add two briefs of your own.** Write two one-sentence briefs you have actually seen (or could plausibly see) at your current or target employer and classify them with the same five-field format.
- **Reverse-engineer the redirect templates.** For each role you redirect to in the drill (e.g., `llm-application-developer`, `agentic-ai-engineer`, `agent-platform-engineer`), extract a reusable redirect template with one blank — `{specific-brief}` — so you can respond to future briefs in under a minute.
- **Score your redirects.** Ask a peer to grade each redirect on three axes: *correctness of the routing*, *politeness*, *clarity of the next step*. Re-write any that score below 4/5 on any axis.
