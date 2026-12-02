# mod-103-low-code-ai-orchestration-platforms: Low-Code and No-Code AI Orchestration Platforms

**Estimated effort:** 20 hours

By the end of `mod-102` you had a TO-BE process diagram, a measured baseline, and a workflow backlog item scored against the three-pattern vocabulary (AI-assist, AI-automate, AI-agent). This module is the first decision after that: *which platform does the TO-BE actually run on?* Mod-103 walks the platforms a level-25 `ai-workflow-specialist` is realistically asked to pick between — build depth on the four most common, selection depth on the enterprise-adjacent rest — and closes with the build-vs-buy call against the enterprise copilots the organisation may already be paying for.

Everything downstream in the track (`mod-104` through `mod-112`) inherits from the platform decision made here. Pick wrong and every later module — observability, guardrails, deployment, ROI, change — fights the platform instead of leveraging it.

## Learning objectives

- Ship a working AI workflow on n8n end-to-end — trigger, LLM node, data-shaping nodes, branching, error handling, workflow-level secrets, version control of the workflow definition.
- Ship a working AI workflow on Zapier with AI Actions — including Zapier Tables and Interfaces where they shorten the path — and know when a Zapier limit forces a move to a heavier platform.
- Ship a working AI workflow on Make (Integromat) with the OpenAI module and Make's scenario-templating patterns.
- Ship a working Microsoft Copilot Studio agent — topics, knowledge, plugins, Power Automate connector actions — and a Power Automate cloud flow that uses the AI Builder GPT action, respecting Microsoft Purview DLP policies for AI.
- Know Workato, Tray.io, Pipedream, and UiPath Agent Builder at a selection-and-compare depth — enough to choose the right platform for a candidate workflow and defend the choice.
- Compose a build-vs-buy matrix against enterprise copilots (Microsoft 365 Copilot, Google Workspace Gemini / Duet, Salesforce Agentforce, ServiceNow Now Assist) — know when the in-product copilot already solves the candidate workflow and when a bespoke AI workflow is the right call.
- Cite the boundary to `agent-platform-engineer` (level 40, AI Engineering) on *building* the platforms themselves — this module *uses* them.

## Lecture chapters

| # | Chapter | Objective covered |
|---|---|---|
| 01 | [The low-code AI orchestration landscape](01-the-low-code-ai-orchestration-landscape.md) | Platform taxonomy (four classes), selection criteria, lane boundary to `agent-platform-engineer`, chapter preview. |
| 02 | [n8n end-to-end](02-n8n-end-to-end.md) | n8n trigger shapes, LLM nodes, data shaping, branching, error handling, credentials/secrets, workflow-JSON version control. |
| 03 | [Zapier with AI Actions, Tables, and Interfaces](03-zapier-ai-actions-tables-interfaces.md) | Zap shape, AI Actions, Zapier Tables, Zapier Interfaces, and the limits that push a workflow off Zapier. |
| 04 | [Make: OpenAI module and scenario templating](04-make-openai-scenario-templating.md) | Make vocabulary, routers, iterators + aggregators, OpenAI module, error handlers, blueprint export and templating. |
| 05 | [Microsoft Copilot Studio and Power Automate AI Builder](05-copilot-studio-and-power-automate-ai-builder.md) | Topics, Knowledge, Plugins/Actions, cloud flows, the AI Builder GPT prompt action, Purview DLP for AI. |
| 06 | [Workato, Tray.io, Pipedream, UiPath Agent Builder: selection depth](06-workato-tray-pipedream-uipath-selection-compare.md) | Per-platform selection profiles, comparison matrix, defend-the-choice discipline. |
| 07 | [Build-vs-buy against enterprise copilots](07-build-vs-buy-against-enterprise-copilots.md) | Capstone — profiles of M365 Copilot, Google Workspace Gemini, Salesforce Agentforce, ServiceNow Now Assist; build-vs-buy matrix; closing lane boundary to `agent-platform-engineer`. |

Chapters are designed to be read in order. Chapter 01 frames the taxonomy and the selection criteria; chapters 02–05 go to build depth on the four platforms a specialist is asked to ship on most often; chapter 06 compresses the next tier into selection depth; chapter 07 is the capstone that closes the "do not build what the organisation already owns" loop.

## Exercises

| # | Exercise | Pairs with chapter |
|---|---|---|
| 01 | [n8n Workflow Build Drill](exercises/exercise-01-n8n-workflow-build-drill.md) | 02 |
| 02 | [Zapier AI Actions Build Drill](exercises/exercise-02-zapier-ai-actions-build-drill.md) | 03 |
| 03 | [Make OpenAI Scenario Drill](exercises/exercise-03-make-openai-scenario-drill.md) | 04 |
| 04 | [Copilot Studio Agent Build Drill](exercises/exercise-04-copilot-studio-agent-build-drill.md) | 05 |
| 05 | [Power Automate AI Builder Cloud Flow Drill](exercises/exercise-05-power-automate-ai-builder-cloud-flow-drill.md) | 05 |
| 06 | [Workato and Tray.io Selection and Compare](exercises/exercise-06-workato-and-tray-io-selection-compare.md) | 06 |
| 07 | [Platform Selection and Build-vs-Buy Matrix](exercises/exercise-07-platform-selection-and-build-vs-buy-matrix.md) | 07 |

Exercises 01–05 are hands-on build drills (actually stand up the platform, publish a workflow, export the artefact, commit the JSON). Exercises 06 and 07 are research + defensible-decision exercises — the deliverable is a comparison matrix and a written recommendation with cited drivers. Exercise 07 is the capstone and expects the learner to recommend "do not build" on at least one of its three candidate workflows.

Several exercises chain cleanly with artefacts from `mod-102`: you can reuse the AS-IS/TO-BE you drew in `mod-102` exercise 02 as the candidate for any of exercises 01–05 here.

## Structure

- `01-…md` … `07-…md`: lecture chapters.
- `exercises/`: per-exercise prompts. Solutions live in the paired `ai-workflow-specialist-solutions` repository, not here.
- `labs/`: long-form hands-on labs (populated later in the track).
- `quizzes/`: knowledge checks (populated later in the track).
- `resources.md`: primary-source external references cited across the chapters.

## When you have finished

You should be able to:

1. Ship a working AI workflow on n8n, Zapier, Make, or the Microsoft stack — one you could hand to a successor specialist on Monday with a one-page README and a committed workflow artefact.
2. Sit through a Workato or Tray.io demo and leave with a defensible one-paragraph answer to "would this platform have beaten your pick for the workflow you shipped last month, and why?".
3. Walk a sponsor through a build-vs-buy matrix for three candidate workflows and arrive at at least one "we are not building this — the in-product copilot already solves it" recommendation without feeling like you lost.
4. Recognise the signals that a sponsor is asking for a platform rather than a workflow, and write the hand-off memo to `agent-platform-engineer` (level 40) instead of trying to build the platform yourself.
5. Explain where each platform's secrets live, how its workflow definition is versioned, how its DLP or governance posture lines up with `mod-109`, and which of its capabilities would survive a routine audit — well enough that `ai-risk-engineer` (peer, level 25) or `ai-governance-analyst` (level 15) nods along.

The next module, [`mod-104-llm-provider-apis-in-workflows`](../mod-104-llm-provider-apis-in-workflows), is where the LLM calls inside each of these platforms stop being a black box and start being a tuneable, observable, cost-controlled step.
