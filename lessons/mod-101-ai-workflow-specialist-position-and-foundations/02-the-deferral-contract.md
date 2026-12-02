# The deferral contract: a one-pager that keeps you in your lane

A deferral contract is a short, public artifact that names, for each category of work that can land on an AI Workflow Specialist, who the primary owner is. You publish it once (team wiki, repo README, Confluence page), you link to it in every workflow spec, and you reference it when a stakeholder asks for something that is not yours to deliver.

It is not a passive document. It is the single most useful political tool a level-25 specialist carries.

## Motivation: ambiguity is the tax

Without a deferral contract:

- A product manager asks you to "set up an eval." You spend three days building a harness. The `ai-eval-engineer` later rebuilds it because yours does not integrate with their platform.
- A security reviewer asks you to "do the risk assessment." You produce a risk matrix. The `ai-risk-engineer` ignores it because theirs is the system of record.
- A VP asks you to "lead the enablement rollout for the department." You schedule twelve demos. The `ai-enablement-lead` has already scheduled a program across the division and your demos muddle the message.

Every one of these is a time cost *and* a political cost. The deferral contract pre-empts them. When the ask arrives, you point at the contract, re-brief the ask onto the correct owner, and your day keeps moving.

## The structure of a good deferral contract

A deferral contract has three columns and one footer.

1. **Category** — the kind of work that lands on the role.
2. **Primary owner** — who runs point.
3. **What the AI Workflow Specialist contributes** — your supporting role, if any.

The footer names the **two escalation lanes**: who to go to when the primary owner is unavailable or disagrees, and who signs off on exceptions.

A category should be concrete enough that a stakeholder can match their ask to exactly one row. "AI stuff" is not a category. "Prompt A/B testing at >2 variants with statistical significance" is a category.

## Example: a deferral contract for this role

The table below is a working example. Treat it as a template you adapt to the roles that exist in your company — it may not use `ai-eval-engineer` but have a Director of AI Quality, for instance.

| Category of work | Primary owner | AI Workflow Specialist contribution |
|---|---|---|
| Design the workflow (AS-IS, TO-BE, swimlane, step-by-step) | AI Workflow Specialist (you) | Own. |
| Build the workflow on a low-code or enterprise platform (n8n, Zapier, Make, Workato, Power Automate, Copilot Studio) | AI Workflow Specialist | Own. |
| Call an LLM provider API from a workflow step | AI Workflow Specialist | Own. |
| Write prompts for workflow steps | AI Workflow Specialist | Own the per-step prompt. |
| Run prompt A/B at scale, adversarial prompt eval, prompt library curation across the org | `prompt-engineer` | Hand off the prompt as a candidate; consume their recommended variant. |
| Wire a vector store into a workflow step (basic chunking, top-k, citations) | AI Workflow Specialist | Own at *working* depth. |
| Build the retrieval pipeline (chunking strategy, re-ranking, hybrid search, retrieval eval) | `rag-engineer` | Hand off the use case + dataset; consume their retrieval endpoint. |
| Configure an agent with named tools, state, and bounding inside a workflow | AI Workflow Specialist | Own. |
| Author a new agent framework / state-graph abstraction / custom multi-agent orchestrator | `agentic-ai-engineer` | Hand off the pattern; consume their framework. |
| Spot-check workflow outputs with a golden set + LLM judge in CI | AI Workflow Specialist | Own at *working* depth. |
| Design the eval harness, calibrate the judge, operate online eval, gate CI/CD on eval | `ai-eval-engineer` | Hand off the golden set; consume their pipeline. |
| Add PII redaction, moderation, schema validation at workflow-step granularity | AI Workflow Specialist | Own. |
| Model harm, red-team the workflow, add it to the enterprise AI risk register | `ai-risk-engineer` | Hand off the workflow spec + data map; implement the controls they require. |
| Register the workflow in the enterprise AI inventory | `ai-governance-analyst` | Hand off the workflow metadata. |
| Compute per-run cost, publish an observability dashboard, instrument tracing | AI Workflow Specialist | Own. |
| Operate the platform the workflow runs on (SSO, tenant admin, DLP policy, Dataverse schema) | `agent-platform-engineer` | File a platform ticket. |
| Promote the workflow across dev → stage → prod, version prompts + flow together, author the runbook | AI Workflow Specialist | Own. |
| Hire, mentor, performance-manage AI-augmented analysts or specialists | `ai-augmented-team-manager` | Not yours. |
| Run an enterprise enablement program (learning architecture, change portfolio, cross-functional rollout at program scope) | `ai-enablement-lead` | Author the SOP + demos + office hours for *your* workflow; link into their program. |
| Give a legal opinion on whether a given use is permitted | Legal counsel | Not yours. Route. |
| Give a security-operations opinion (SIEM, SOAR, incident response) | SOC / `ai-infra-security` | Not yours. Route. |
| Sign off on an exception to any governance gate | Engineering management + risk + legal | You are the escalator, not the signer. |

### Footer

**Escalation path when the primary owner is unavailable or disagrees:**

1. Document the disagreement in the workflow spec (what was asked, what was recommended, what was done).
2. Raise it in the weekly AI review forum (or the equivalent in your org).
3. If unresolved, route to engineering management and the primary owner's manager jointly.

**Exception sign-off:** engineering management + the primary owner's director + legal (if a compliance gate is in play).

## How to publish and use it

A deferral contract is only useful if stakeholders can find it in the moment they need it. Four practices make it stick:

1. **One link, one page.** Put it in one place — team wiki or `CONTRIBUTING.md` of your workflows repo — and link every workflow spec to it. If stakeholders have to hunt, they stop looking.
2. **Refresh quarterly.** Roles drift. A peer team hires an `ai-eval-engineer`, and the "LLM-judge spot checks" row loses its *you own this at working depth* caveat. Quarterly review beats annual rewrite.
3. **Reference it in every brief.** When you reply to a Slack ask, paste the relevant row. People learn the map faster when they are shown it in context.
4. **Negotiate, do not announce.** First draft gets reviewed by every primary owner named in it. A deferral contract you wrote unilaterally is a political landmine. A deferral contract that every named owner co-signed is a tool.

## Chapter summary

- A deferral contract is a public one-page artifact mapping every category of work that lands on you to its primary owner, with a short note on your contribution.
- It exists to save your time and to reduce the political cost of ambiguous asks.
- Co-sign it with named owners, link it from every workflow spec, refresh it quarterly, and quote it in context.
- Exercise 01 of this module walks you through authoring your own.
