# Exercise 03: Copilot Studio and Semantic Kernel — configuration drill

*__Estimated effort:__ 3 hours · __Output:__ Copilot Studio agent export, Semantic Kernel plan, side-by-side comparison memo*

## Objective

Configure the same bounded business task on both Microsoft-stack agent surfaces — Copilot Studio (the low-code conversational-agent product) and Semantic Kernel (the code-first SDK) — and defend the choice of surface per workflow context. The point is NOT that one surface is better; the point is to internalise the shared four-lever framing from chapter 03 so that when a stakeholder asks "should we put this in Copilot Studio or build it with Semantic Kernel?", the specialist answers with a design-review paragraph rather than a preference.

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 03](../03-microsoft-stack-copilot-studio-and-semantic-kernel.md) and chapter 02 (configuration surface fluency).
- Access to a Microsoft 365 tenant (a developer / trial tenant is fine) with Copilot Studio enabled. If your organisation does not permit Copilot Studio access, consult the current trial / developer-tenant options on the [Copilot Studio overview](https://learn.microsoft.com/en-us/microsoft-copilot-studio/fundamentals-what-is-copilot-studio) and its linked billing / licensing pages, or request a sandbox tenant from your IT team before starting.
- Python 3.11+ (or .NET 8 if you prefer; the exercise is language-agnostic) with the current Semantic Kernel release pinned in `requirements.txt` (or equivalent).
- A model-provider connection usable from Semantic Kernel. Azure OpenAI is the default for the SK path; OpenAI direct is acceptable if Azure is not available. Budget at most $5 of real spend.
- A small knowledge source you control (10-20 markdown / PDF files is enough) hosted on a SharePoint site or a local folder.

## Scenario — HR policy triage, both surfaces

The task is the same for both surfaces: an employee asks an HR question ("how much PTO carries over at year-end?"), the agent searches an HR knowledge base, answers with citations when possible, and opens a ticket when the question is out of scope. You will build it twice.

### The Copilot Studio shape

- **Topics:** "PTO question", "Benefits question", and a "Fallback" topic. Trigger each with 8-12 utterances.
- **Knowledge source:** the SharePoint site (or uploaded files) hosting the HR policies.
- **Action:** a Power Automate flow that opens a ticket in a ticket system (ServiceNow / Jira / GitHub Issues — pick what you can reach). If you cannot reach a ticket system, substitute an action that posts to a Teams channel the HR team monitors.
- **Channel:** Microsoft Teams (publish the agent, add it to a test team).

### The Semantic Kernel shape

- **Plugins:** an `HrPolicyPlugin` (wraps the knowledge-source lookup — you can use a simple Azure AI Search index, a local vector store, or stub it with file-system search for the exercise), and a `TicketingPlugin` (imported from an OpenAPI spec, or a hand-written thin plugin).
- **Planner:** the function-calling planner (the default).
- **Prompt:** the same RTCCF system prompt driving the chat, adapted to the SK invocation shape.
- **Hosting:** an Azure Function or local Python script that invokes the kernel. You do not need to ship a chat front-end — a CLI that reads a question and prints the structured output is sufficient.

## Deliverables

All deliverables live under `exercise-03/` in your exercise repo.

- `copilot-studio/` — the solution export (ZIP) of the Copilot Studio agent plus its Power Automate flow. Add a `manifest.md` describing what is inside. If you cannot export (trial tenants sometimes restrict this), substitute with annotated screenshots of each topic, the knowledge-source configuration, and the action configuration.
- `copilot-studio/screenshots/` — a handful of screenshots: the topic list, one topic's dialogue, the knowledge-source configuration, the publish-to-Teams page. These are the artefacts a reviewer who does not have Copilot Studio access can read.
- `semantic-kernel/` — the SK code (Python or .NET), `requirements.txt` (or `.csproj`), the RTCCF prompt file, and a simple CLI that runs the agent.
- `smoke-tests/` — the same six to ten questions run against BOTH surfaces, with the responses captured in `copilot-studio.md` and `semantic-kernel.md`. At least one question hits the escalation branch; at least one hits the answered-with-citations branch.
- `comparison.md` — the side-by-side comparison memo. Shape below.
- `README.md` — the defence memo. Shape below.
- `.env.example` — illustrating the required environment variables (no secrets).

## The comparison memo shape

`comparison.md` is the artefact that proves you internalised the chapter. Structure:

- **The four-lever table.** One row per lever (tool list, state shape, termination, cost cap). One column each for Copilot Studio and Semantic Kernel. In each cell, the concrete configuration you made on that surface for that lever.
- **A "where does each surface win" paragraph.** Two to three sentences per surface, naming the specific case where you would choose that surface over the other. Not generic — specific to this HR triage task and to your organisation's constraints.
- **An "what I would hand off" paragraph per surface.** If the request grew (new topic, deeper eval, multi-agent handoff), which role picks it up on each stack.
- **A "where the surfaces agree" paragraph.** The four levers are the same; this is where you show the shared framing survives the terminology differences.

## The defence memo shape

`README.md` reads as a design-review handover:

- **Paragraph 1 — the task and the two surfaces.** One paragraph. The business problem, the two stacks, why both earn a build in this exercise.
- **Paragraph 2 — the Copilot Studio surface summary.** Topics, knowledge source, action, channel. One lever per sentence.
- **Paragraph 3 — the Semantic Kernel surface summary.** Plugins, planner, prompt, invocation shape.
- **Paragraph 4 — the smoke-test comparison.** Where did the two surfaces give the same answer? Where did they diverge? Divergence is interesting — note it rather than hide it.
- **Paragraph 5 — the handoff shape.** The one thing you would NOT configure on either surface and why.

## Steps

1. **Read chapter 03 carefully** — in particular the "four concepts" lists for each surface.
2. **Pre-register your prediction.** Before you build, write one paragraph in `prediction.md` predicting which surface will land faster, which will cost less, and which will be easier to defend in a design review. Re-read it after the build.
3. **Build the Copilot Studio agent first.** The low-code surface is faster to prototype; use it to establish the behaviour target. Topics, knowledge source, action, channel.
4. **Build the Semantic Kernel equivalent.** Target the same structured output and the same smoke-test behaviour. Resist the temptation to add complexity on the SK side just because you can.
5. **Run the smoke-test set against both.** Capture the responses verbatim.
6. **Write `comparison.md`.** This is the core deliverable; do not shortcut it.
7. **Write `README.md`** and re-read `prediction.md`. Note surprises (if any) in a two-sentence postscript on `prediction.md`.
8. **Commit the lot** and tag the commit `mod-107-ex-03` or equivalent.

## Acceptance criteria

- `copilot-studio/` contains either the exported solution or screenshots covering every topic, the knowledge-source configuration, the Power Automate action, and the publish-to-Teams step. A reviewer who has never seen your work can read the manifest and predict the agent's behaviour.
- `semantic-kernel/` is runnable end-to-end from a cold clone (install deps, set env vars from `.env.example`, run the CLI, get a structured response).
- The two surfaces produce structured answers to all six to ten smoke-test questions. At least one question hits the escalation branch on both surfaces.
- `comparison.md` has the four-lever table filled in with CONCRETE values (not "configured", not "set appropriately"). A reviewer can compare row by row and see what was actually done.
- The defence memo ends with a one-sentence recommendation: if this organisation ships only one of the two surfaces, which one and why?

## What good looks like

- The Copilot Studio export reads as a design-review artefact a non-engineer HR director could absorb. The topic names map directly to the HR policy categories.
- The Semantic Kernel code is boring. The plugins are thin wrappers; the planner is the default function-calling planner; the prompt file is the interesting artefact. If the SK code is clever, the specialist has probably crossed into application-altitude work.
- The `comparison.md` memo names real trade-offs the organisation would feel. Licensing, governance surface, distribution via Teams, extensibility, time-to-first-ship.
- The deliverables respect secrets discipline. No PATs, no API keys, no hard-coded tenant IDs in any committed file.

## Stretch goals

- **Wire a Power Automate flow from the Copilot Studio agent that in turn invokes the Semantic Kernel agent as an action.** This is the "Copilot Studio as a user-facing shell over a code-first agent backend" shape many enterprises land on in practice. Observe what moves between the two surfaces at that seam.
- **Run the Copilot Studio agent's analytics for one day of smoke tests.** The Power Platform admin centre exposes topic-completion and action-use metrics. Compare against the hand-logged SK CLI runs; note the gap in observability.
- **Draft the hiring case.** If your organisation did NOT have a Microsoft 365 licence, how would the HR triage story change? One paragraph.
