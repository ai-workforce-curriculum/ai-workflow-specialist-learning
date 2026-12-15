# Workflow prompts — the landscape

By the end of [`mod-104`](../mod-104-llm-provider-apis-in-workflows) you could reason about the HTTP call a workflow node makes on your behalf — provider surface, structured output, tool-use, tier selection, routing. The one field in that call you did not yet own was the prompt itself. That field is where this module lives. Over the next seven chapters we tune it: anatomy, chaining, context packing, few-shot, chain-of-thought, versioning. This opening chapter does the framing work. It names what a prompt inside a workflow actually is (different object to a prompt inside an application), where that prompt physically lives, and where the lane stops before it becomes `prompt-engineer` territory.

The distinction that holds the whole module together is this: a workflow-step prompt has upstream and downstream contracts that a standalone SDK prompt does not. It sits between two other nodes in a graph. The node before it hands it a shape, and the node after it reads a shape back. Everything in this module — the five-ingredient anatomy, the chain patterns, the schema-shaped outputs, the version log — exists to protect those two contracts.

## Motivation: failure modes this chapter prevents

A level-25 workflow specialist who skips the framing in this chapter tends to land in one of four failure modes within a few weeks of a prompt-heavy workflow going live.

- **The form-field prompt that works until upstream drifts.** The specialist authored a prompt that reads `{{ticket.body}}` and `{{customer.tier}}` and depended, implicitly, on the trigger giving those fields the shapes they had on the day the workflow was built. Weeks later, an upstream Salesforce view changes, `customer.tier` arrives as `null`, and the model quietly starts inventing a tier. Nothing errored. The downstream routing node happily consumed garbage. A prompt authored with explicit input contracts (chapter 02) and defensive pre-extract steps (chapter 03) would have failed loudly instead of silently.
- **The prompt that cannot be re-run deterministically.** The specialist cannot reproduce last Tuesday's output because the prompt field was edited in-platform without a changelog, the model version floated, and the context template pulled from a knowledge base whose contents have shifted. There is no artefact to diff against. Chapter 07 teaches the prompt-plus-model-plus-template version log that makes this reproducible; this chapter names the anti-pattern.
- **Climbing into prompt-library governance.** The specialist starts building an organisation-wide prompt library with evaluation harnesses, A/B infrastructure, and adversarial red-team suites. That is `prompt-engineer` (level 30, AI Workforce family) work. The specialist's lane is applied prompts inside workflow steps — authored, reviewed, versioned, and retired against concrete workflows the specialist owns. The lane-boundary section below is explicit.
- **The prompt that lives only in a screenshot.** The specialist pastes the prompt into the platform UI, ships it, and the only record of what was shipped is a Slack screenshot in `#ai-launches`. There is no Git history, no review, no reviewable diff when the prompt is edited. Chapter 07 fixes this; chapter 01 names it as the dominant governance failure specific to prompts (distinct from the credential failures `mod-104` named).

Each failure mode has a concrete remedy later in the module, but every remedy depends on treating the prompt as a first-class, graph-aware artefact rather than a free-text form field.

## The workflow-step prompt mental model

A prompt inside a workflow step is NOT the same object as a prompt inside an application built with the provider SDK. Both end up as strings in a `messages` array, but the surrounding context is different enough that the authoring discipline is different too.

An application prompt (what an `llm-application-developer` writes) typically runs inside code the same developer also wrote. The developer controls what gets interpolated into the prompt, controls the output parser, and controls the error path when the model returns something unexpected. The prompt and the code around it co-evolve in the same pull request. If the prompt changes shape, the parser changes with it.

A workflow-step prompt sits inside a node whose upstream and downstream edges are owned by the graph, not by the prompt's author. The field values interpolated into the prompt arrive from a node the specialist may not have written and may not control (an HTTP trigger, a connector pulling from a SaaS system, a prior AI step). The output of the prompt is consumed by another node that will attempt to read specific fields out of it. The prompt has two contracts it must honour:

- **The upstream contract.** The prompt must survive upstream shape drift. When `customer.tier` arrives as `null`, or when the ticket body arrives empty, or when a translation step silently omitted a field, the prompt must still produce an output the downstream node can parse. This is why chapter 03 insists on an explicit pre-extract / validate step in front of the LLM call rather than trusting the trigger's shape.
- **The downstream contract.** The prompt must produce output the downstream node can parse without heuristics. If the downstream node is reading `.priority` out of a JSON object, the prompt must not emit free prose, must not emit a markdown fence around the JSON, must not hallucinate extra fields that break strict parsing. This is why chapter 05 treats structured output as the default and prose output as the exception that needs justification.

Both contracts push the authoring style away from "write it like a chat message" and toward "write it like a function signature". The function has typed inputs, typed outputs, and documented failure modes. The body of the function happens to be a natural-language instruction to a model.

## Three places a prompt actually lives

A prompt in a workflow does not have one home. It has three, and the trade-offs differ. A specialist who cannot name which of the three a given prompt lives in cannot reason about its governance or its reviewability.

### Inside a platform LLM node's Prompt field

The default home. The specialist opens the platform's OpenAI / Anthropic / Gemini node, pastes the prompt into the Prompt or System or Messages field, references upstream fields with the platform's templating syntax (`{{ticket.body}}` in n8n, `{{15.content}}` in Make, `@{outputs('Compose')}` in Power Automate), and ships. The prompt is part of the workflow definition and travels with it through export/import.

Pros: the prompt ships with the workflow, which means it ends up in the workflow export (JSON for n8n, blueprint for Make, solution zip for Power Automate, YAML for Copilot Studio topics and actions — see [Microsoft Learn: Create and edit topics](https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-create-edit-topics)), which can be committed to Git. One artefact, one review.

Cons: the prompt is edited through a web form. Multi-line editing is awkward. Diffs are less friendly than a `.md` or `.txt` file in a repository would be. Reuse across workflows is manual copy-paste unless the platform offers a central prompt-template object (next bullet).

### Inside a code step's string literal

The prompt is a string literal (or an f-string / template literal) inside a code node — n8n's Code node, Make's custom function, Zapier's Code by Zapier, Power Automate's Office Scripts or Python actions where available. The prompt is assembled in code and passed to an SDK call or a `fetch` call.

```python
# Inside a platform code step.
prompt = f"""You classify support tickets. Respond with JSON matching the schema below.

Ticket body:
{ticket_body}

Customer tier: {customer_tier or 'unknown'}

Return: {{"priority": "high" | "medium" | "low"}}
"""
```

Pros: full control over assembly logic — conditional sections, defensive handling of null fields, loops over few-shot exemplars (chapter 05). The code sits in the workflow export too, so the prompt still travels with the workflow.

Cons: the prompt is buried inside code a non-developer successor has to read. Reviewability drops. The temptation to inline platform secrets alongside the prompt climbs. This style is the right answer when the prompt genuinely needs assembly logic and the wrong answer when a template field would have sufficed.

### Inside a platform-managed prompt-template object

Several platforms now offer first-class, reusable prompt-template objects separate from any single workflow. Microsoft Copilot Studio exposes **prompt actions** backed by templates that can be versioned and reused across topics; Power Automate's AI Builder exposes **GPT prompts** as named, reusable resources; n8n has a **Prompt** node whose output composes into downstream AI nodes; Zapier has an **AI Actions prompt library**. Feature parity across these template objects (whether each supports version history, parameterised inputs, and import/export) varies by platform and release — check the current vendor docs before you depend on a given capability.

Pros: one prompt, many consumers. A single edit propagates. The template object typically has its own metadata (owner, description) and, where supported, a version history tied to the platform's audit log.

Cons: the prompt now lives outside the workflow export. Reviewing a workflow no longer means reviewing one artefact; it means reviewing the workflow and the templates it references. Governance rules (who can edit a template, who authorises a new version) have to be explicit in the platform's RBAC or they become a soft underbelly. In regulated contexts, the template store itself needs to be in scope for the audit that `mod-109` sets up.

The short trade-off: inline prompts are the right default for single-use prompts owned by one workflow; template-managed prompts are the right answer when the same prompt is reused across workflows and the organisation is willing to govern the template store as its own artefact.

## The five-ingredient model (preview)

Chapter 02 is the deep-dive. For orientation, a workflow-step prompt that honours its two contracts tends to carry five ingredients.

- **Role.** One sentence naming who the model is for this step. `"You classify incoming support tickets by priority."` This grounds the model and sets the vocabulary for everything that follows.
- **Task.** One or two sentences naming what the model must produce. `"For each ticket, output a single JSON object with a priority field."` Concrete, singular, verifiable.
- **Context.** The upstream inputs the task depends on — ticket body, customer tier, prior interaction summary, retrieved policy snippets. This is where upstream contract validation shows up (chapter 03) and where retrieval ends up pasted in once `mod-106` is live.
- **Constraints.** The non-goals and the boundaries. `"Do not request more information. Do not restate the ticket. Do not output anything other than the JSON object."` Constraints are where safety, scope, and format-compliance get enforced in natural language.
- **Format.** The exact output shape the downstream node will read. Ideally a JSON schema enforced by the provider's structured output feature (chapter 05 of `mod-104`), reinforced by a natural-language description in the prompt itself as belt-and-braces.

Named this way, a prompt stops looking like a chat message and starts looking like a typed function. Chapter 02 walks each ingredient with its own section.

## Chapter preview

The remaining chapters in this module take each primitive this chapter named and go to depth.

| # | Chapter | Objective covered |
|---|---|---|
| 02 | [Role / task / context / constraints / format](02-role-task-context-constraints-format.md) | The five-ingredient anatomy of a workflow-step prompt |
| 03 | [Prompt chains — pre-extract, validate, post](03-prompt-chains-pre-extract-validate-post.md) | Decomposing one LLM step into a chain that honours upstream and downstream contracts |
| 04 | [Context packing and prompt templates](04-context-packing-and-prompt-templates.md) | Interpolating upstream fields and retrieval snippets safely into the prompt body |
| 05 | [Few-shot and structured-output prompts](05-few-shot-and-structured-output-prompts.md) | Exemplars and schema-shaped outputs that the downstream node can parse |
| 06 | [Chain-of-thought and self-check with fallback](06-chain-of-thought-and-self-check-with-fallback.md) | Reasoning scaffolds, self-verification, and the fallback branch when the self-check fails |
| 07 | [Prompt versioning and change log](07-prompt-versioning-and-change-log.md) | Treating the prompt as a reviewable artefact with a Git history and a release note |

## Lane boundary: what this module owns and what it defers

This module is explicit about two boundaries that are easy to blur the moment the specialist's prompts start working well enough that the organisation asks for more.

- **Systematic prompt-library governance is `prompt-engineer` territory (level 30, AI Workforce family).** Running A/B tests at organisational scale, maintaining a prompt-evaluation harness with golden datasets, authoring adversarial test suites, leading red-team exercises against the enterprise's prompt surface — that is the `prompt-engineer` lane. This module stops at applied workflow prompts: prompts the specialist authors for workflows the specialist owns, versioned in the specialist's own change log, reviewed by the specialist's own peers. When the request becomes "stand up a central prompt library for the organisation", the hand-off is to `prompt-engineer`, not an elaborated workflow module.
- **SDK primitives and provider API shape are inherited from `llm-application-developer` (level 20, AI Engineering).** Everything in this module assumes the specialist already knows what `mod-104` taught: how structured output works on each provider, what tool-use looks like, how to pick a model tier. The chapters here do not re-teach those primitives; they build the prompt-authoring discipline that sits on top of them.
- **High-stakes prompt safety review is co-owned with `ai-risk-engineer` (level 25 peer).** When a prompt is going into a regulated or high-stakes surface — anything touching customer-facing legal, medical, financial, or HR decisions — the specialist does not sign off the prompt alone. `ai-risk-engineer` is the partner who co-reviews. The specialist still owns authoring; the risk engineer owns the formal safety assessment. `mod-109` sets up the hand-off.

Keeping these boundaries honest matters because prompt work is the most inviting place in the whole track for the specialist to over-reach. The prompt field feels like a creative surface. The discipline is narrow.

## How this chapter connects

- **Builds on [`mod-104`](../mod-104-llm-provider-apis-in-workflows).** Every prompt this module teaches rides on provider primitives the previous module taught — structured output as the default output shape, tool-use as the idiom for compound steps, per-step model tier selection as a knob the prompt author now owns. Without `mod-104` the prompt is just a string; with it, the prompt is a typed function call whose signature the specialist can reason about.
- **Feeds [`mod-106`](../mod-106-rag-as-a-workflow-step).** A RAG step is a retrieval node whose output ends up pasted into the Context ingredient of the prompt five-ingredient model. Chapter 04 of this module (context packing) is the last thing you want solid before `mod-106` adds a new upstream source.
- **Feeds [`mod-107`](../mod-107-agent-configuration-in-workflows).** An agent is a specialised prompt chain where the model also gets to call tools and loop. The chain patterns in chapter 03 and the self-check pattern in chapter 06 generalise directly into agent configuration.
- **Feeds [`mod-108`](../mod-108-workflow-observability-and-evaluation).** Every prompt variant the specialist ships needs a trace. The version log in chapter 07 is the handle `mod-108` grabs when it attaches evaluation runs to prompt versions.
- **Feeds [`mod-109`](../mod-109-workflow-guardrails-and-data-governance).** The prompt is where prompt injection enters the system and where data leakage begins. The constraints ingredient and the structured-output discipline in this module are the first layer of defence; `mod-109` adds the semantic guardrails on top.

## Chapter summary

- A workflow-step prompt is a graph-aware artefact with two contracts: an upstream contract (survive the previous node's shape drift) and a downstream contract (produce output the next node can parse without heuristics).
- The four dominant failure modes at this level are the form-field prompt that works until upstream drifts, the non-reproducible prompt with no version log, the specialist climbing into prompt-library governance, and the prompt that lives only in a screenshot.
- A prompt physically lives in one of three places: a platform LLM node's Prompt field (default), a code step's string literal (for assembly logic), or a platform-managed prompt-template object (for reuse across workflows); governance differs across the three.
- The five-ingredient model — role, task, context, constraints, format — is the anatomy that makes a prompt look like a typed function rather than a chat message; chapter 02 is the deep-dive.
- Systematic prompt-library governance, enterprise A/B, adversarial eval, and red-teaming sit with `prompt-engineer` (level 30); this module stops at applied workflow prompts.
- SDK and provider primitives are inherited from `llm-application-developer` (level 20) via `mod-104`; high-stakes prompt safety review is co-owned with `ai-risk-engineer` (level 25 peer) via `mod-109`.
- Everything downstream in the track — RAG, agents, observability, guardrails — inherits the prompt discipline this module builds.
