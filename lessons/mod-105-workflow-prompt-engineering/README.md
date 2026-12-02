# mod-105-workflow-prompt-engineering: Workflow Prompt Engineering and Chaining Patterns

**Estimated effort:** 14 hours

By the end of [mod-104](../mod-104-llm-provider-apis-in-workflows) you had opened the LLM-call black box: you knew the request body for OpenAI Responses, Anthropic Messages, Gemini, Azure OpenAI, and Bedrock; you knew the tool-use handshake, the structured-output surface, the streaming decision, and the tier-selection dial. What you have NOT yet designed is the text that goes INTO that step. The same model, called through the same SDK, with the same temperature, will produce a brittle draft or a reviewable artefact depending entirely on the prompt you put in front of it. This module makes the prompt itself a tuneable, parameterised, versioned asset of the workflow — authored against Anthropic's prompt engineering overview and OpenAI's prompt engineering guide, composed into chains that keep every step auditable from the platform trace, and shipped under the same lifecycle discipline you give the rest of the workflow.

Everything downstream in the track inherits from the primitives this module makes concrete. [mod-106](../mod-106-rag-as-a-workflow-step) adds a retrieval step whose output lands directly in the context slot of a prompt you have written here; [mod-107](../mod-107-agent-configuration-in-workflows) extends the chain pattern from chapter 03 into an agent loop with its own system prompt; [mod-108](../mod-108-workflow-observability-and-evaluation) traces every prompt variant chapter 07 has you version; [mod-109](../mod-109-workflow-guardrails-and-data-governance) adds the semantic guardrails on top of the prompt-layer hygiene — injection discipline, structured-output shape, self-check — this module teaches; [mod-110](../mod-110-workflow-deployment-and-lifecycle) versions and ships the prompt as part of the workflow artefact.

## Learning objectives

- Author short, parameterised prompts for workflow steps — role / task / context / constraints / format shape — using Anthropic's prompt engineering overview and OpenAI's prompt engineering guide as the working references
- Design prompt chains — pre-process → extract → validate → post-process — that keep each step auditable from the workflow trace
- Pack context from upstream workflow data into prompts without blowing the context window; use prompt templates and variables as the primary reuse mechanism
- Apply high-leverage patterns — few-shot with 3-5 well-chosen examples, chain-of-thought with a fallback path, self-check prompts for high-stakes steps, structured-output prompts for machine-parsable results
- Version prompts inside the workflow platform; author a lightweight change log that captures why each version was taken
- Cite the boundary to `prompt-engineer` (peer, level 30, AI Workforce) on systematic prompt-library governance, prompt A/B at enterprise scale, and adversarial prompt eval — this curriculum stops at applied workflow prompts and links out for depth

## Lecture chapters

| # | Chapter | Objective covered |
|---|---|---|
| 01 | [Workflow prompts — the landscape](01-workflow-prompts-the-landscape.md) | Workflow-step prompt mental model, five-ingredient preview, lane boundary to `prompt-engineer`, chapter preview. |
| 02 | [Role, task, context, constraints, format — the workflow prompt skeleton](02-role-task-context-constraints-format.md) | RTCCF skeleton in depth, Anthropic and OpenAI guide alignment, parameterisation preview. |
| 03 | [Prompt chains — pre-process, extract, validate, post-process](03-prompt-chains-pre-extract-validate-post.md) | Four-stage chain, each stage its own node, audit-trace discipline. |
| 04 | [Context packing and prompt templates](04-context-packing-and-prompt-templates.md) | Context budget, platform template syntaxes, variable hygiene, injection hygiene at the context seam. |
| 05 | [Few-shot and structured-output prompts](05-few-shot-and-structured-output-prompts.md) | 3-5 example coverage, XML example formatting, native structured-output surfaces paired with schema-side semantics. |
| 06 | [Chain-of-thought and self-check prompts with a fallback path](06-chain-of-thought-and-self-check-with-fallback.md) | CoT shapes, auditable `<reasoning>` demarcation, self-check seat in the chain, three-branch fallback graph. |
| 07 | [Prompt versioning and the change log](07-prompt-versioning-and-change-log.md) | Platform versioning mechanisms, adapted SemVer, change-log shape, review and rollback discipline. |

Chapters are designed to be read in order. Chapter 01 frames the territory and sets the lane boundary to `prompt-engineer`; chapter 02 builds the single-prompt skeleton — role, task, context, constraints, format — that every later chapter assumes; chapter 03 composes those skeletons into pre-process → extract → validate → post-process chains whose steps show up as discrete nodes in the workflow trace; chapter 04 is the data-flow discipline — context budget, templates, variable hygiene, injection hygiene — that those chains depend on; chapters 05 and 06 are the high-leverage patterns (few-shot, structured output, chain-of-thought, self-check) applied inside the slots chapters 02 and 03 have opened up; chapter 07 wraps the lifecycle — versioning, change log, rollback — around everything the earlier chapters have you author.

## Exercises

| # | Exercise | Pairs with chapter |
|---|---|---|
| 01 | [Role / Task / Context / Constraints / Format Drill](exercises/exercise-01-role-task-context-constraints-format-drill.md) | 02 |
| 02 | [Pre, Extract, Validate, Post — Chain Drill](exercises/exercise-02-pre-extract-validate-post-chain-drill.md) | 03 |
| 03 | [Context Packing from Upstream Workflow Data](exercises/exercise-03-context-packing-from-upstream-workflow-data.md) | 04 |
| 04 | [Few-Shot Example Selection Drill](exercises/exercise-04-few-shot-example-selection-drill.md) | 05 |
| 05 | [Self-Check and Fallback Pattern Drill](exercises/exercise-05-self-check-and-fallback-pattern-drill.md) | 06 |
| 06 | [Prompt Versioning and Change Log Drill](exercises/exercise-06-prompt-versioning-and-change-log-drill.md) | 07 |

Exercises 01, 02, 03, and 06 are hands-on build drills — you actually author the prompt, wire the chain, export the workflow, and show the version diff in the trace. Exercises 04 and 05 are research-plus-decision drills whose deliverable is a defensible written memo paired with a small eval set — the few-shot selection drill demands an example-coverage matrix, and the self-check-and-fallback drill demands a branch-coverage table showing which failure classes flow down which path. Taken together, the six exercises cover the full set of learning objectives.

## Structure

- `01-…md` … `07-…md`: lecture chapters.
- `exercises/`: per-exercise prompts. Solutions live in the paired `ai-workflow-specialist-solutions` repository, not here.
- `labs/`: long-form hands-on labs (populated later in the track).
- `quizzes/`: knowledge checks (populated later in the track).
- `resources.md`: primary-source external references cited across the chapters.

## When you have finished

You should be able to:

1. Author a workflow-step prompt against the role / task / context / constraints / format skeleton, parameterise it with explicit variable slots, and defend each of the five ingredients to a reviewer who has not read the chapter.
2. Decompose a single long prompt into a pre-process → extract → validate → post-process chain whose four stages appear as discrete nodes in the workflow trace, and explain why the chain is more auditable than the monolith.
3. Pack upstream workflow data into the context slot inside an explicit context budget, use the platform's native template and variable syntax as the reuse mechanism, and draw the injection-hygiene boundary at the seam between untrusted context and trusted instructions.
4. Select 3-5 few-shot examples against a coverage matrix that names the failure classes each example is in the prompt to cover, and pair native structured-output surfaces with schema-side semantics rather than prose constraints.
5. Decide when a step warrants chain-of-thought, demarcate the reasoning span so the trace stays reviewable, and seat a self-check prompt in the chain with a three-branch fallback graph (pass, repair, escalate) for high-stakes steps.
6. Version a prompt inside the workflow platform under an adapted SemVer scheme, keep a lightweight change log that captures the "why" of each version, and rehearse a rollback from the trace.
7. Name the boundary to `prompt-engineer` precisely — systematic prompt-library governance, enterprise-scale prompt A/B, adversarial prompt eval — and route those requests out of this role rather than attempting them inside the workflow.

The next module, [mod-106-rag-as-a-workflow-step](../mod-106-rag-as-a-workflow-step), adds a retrieval step whose output lands in the prompts this module has taught you to shape.
