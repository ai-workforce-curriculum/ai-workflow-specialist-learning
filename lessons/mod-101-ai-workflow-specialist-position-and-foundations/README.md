# mod-101-ai-workflow-specialist-position-and-foundations: The AI Workflow Specialist Position and Foundations

**Estimated effort:** 10 hours

This module is the foundations primer for the AI Workflow Specialist track. It places the role on the level ladder, gives you the deferral contract you will publish on day one, maps the 2026-12 workflow landscape, draws the boundary between a workflow and its three closest cousins (application, agent, platform), and teaches you to recognise the governance gates that a workflow brief can trigger.

Nothing in this module teaches you to *build* a workflow — that is the job of mod-102 through mod-110. This module teaches you to stay in the right lane while you build.

## Learning objectives

- Position the AI Workflow Specialist on the level ladder — what this role owns vs. what `ai-assisted-software-engineer` (level 20) already owns, what `prompt-engineer` (peer, level 30), `rag-engineer` (peer, level 30), `agentic-ai-engineer` (peer, level 30), `ai-eval-engineer` (peer, level 30), and `ai-risk-engineer` (peer, level 25) own sideways, and what `ai-augmented-team-manager` (level 40), `ai-enablement-lead` (level 45), and `agent-platform-engineer` (level 40) inherit above.
- Author the role's deferral contract — a one-pager that names who to route each kind of work to, so the role operates without duplicating peers.
- Map the AI workflow landscape as of 2026-12 — low-code / no-code platforms (n8n, Zapier, Make, Workato, Tray.io, Pipedream, UiPath Agent Builder) alongside the Microsoft enterprise stack (Copilot Studio + Power Automate + AI Builder + Dataverse + Purview) alongside hyperscaler agent builders (Azure AI Foundry, Google Vertex AI Agent Builder, AWS Bedrock Flows + Agents).
- Establish the role's definition of 'workflow' — distinct from an application (owned by `llm-application-developer`), an agent framework (owned by `agentic-ai-engineer`), or a platform (owned by `agent-platform-engineer`).
- Read NIST AI RMF 1.0, ISO/IEC 42001, EU AI Act Articles 14 (human oversight) + 50 (transparency), and OWASP Top 10 for LLM Applications at an *awareness* level — enough to recognise when a workflow triggers a governance gate and route the gate correctly.

## Lecture chapters

| # | Chapter | Objective covered |
|---|---|---|
| 01 | [Position on the level ladder](01-position-on-the-level-ladder.md) | Where you sit; the ownership rule; who owns what down, sideways, and up. |
| 02 | [The deferral contract](02-the-deferral-contract.md) | A one-page artifact mapping categories of work to primary owners. |
| 03 | [The 2026-12 workflow landscape](03-the-2026-12-workflow-landscape.md) | Low-code iPaaS, Microsoft enterprise stack, and hyperscaler agent builders. |
| 04 | [Workflow vs. app vs. agent vs. platform](04-workflow-vs-app-vs-agent-vs-platform.md) | The definition of "workflow" and how to tell it from its three closest cousins. |
| 05 | [Governance awareness and gate routing](05-governance-awareness-and-gate-routing.md) | NIST AI RMF, ISO/IEC 42001, EU AI Act Articles 14/50, OWASP LLM Top 10 at awareness depth. |

Each chapter stands alone and can be read in order (recommended) or referenced on demand.

## Exercises

| # | Exercise | Pairs with chapter |
|---|---|---|
| 01 | [Role scope and deferral contract](exercises/exercise-01-role-scope-and-deferral-contract.md) | 01, 02 |
| 02 | [AI workflow landscape map, 2026-12](exercises/exercise-02-ai-workflow-landscape-map-2026-12.md) | 03 |
| 03 | [Workflow vs. app vs. agent vs. platform boundary drill](exercises/exercise-03-workflow-vs-app-vs-agent-vs-platform-boundary-drill.md) | 04 |
| 04 | [Governance awareness and gate routing drill](exercises/exercise-04-governance-awareness-and-gate-routing-drill.md) | 05 |

## Structure

- `01-…md` … `05-…md`: lecture chapters.
- `exercises/`: per-exercise prompts.
- `labs/`: long-form hands-on labs (not populated in this foundations module).
- `quizzes/`: knowledge checks (not populated in this foundations module).
- `resources.md`: external references cited across the chapters.

## When you have finished

You should be able to:

1. Introduce yourself as an AI Workflow Specialist in one sentence that names what you own and names one level-30 peer.
2. Hand a hiring manager a one-page deferral contract and defend every row of it.
3. Place an unknown platform into one of the three landscape categories and name the trade-off axis you would evaluate first.
4. Disambiguate an ambiguous "build us an AI workflow" ask into workflow, app, agent, or platform in under five minutes.
5. Read a workflow brief and route each governance gate it triggers to the correct owner.

The next module, [mod-102-workflow-design-and-process-discovery](../mod-102-workflow-design-and-process-discovery), is where you start building.
