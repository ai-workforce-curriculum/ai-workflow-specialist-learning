# mod-104-llm-provider-apis-in-workflows: LLM Provider APIs and Integration Patterns in Workflows

**Estimated effort:** 16 hours

By the end of [`mod-103`](../mod-103-low-code-ai-orchestration-platforms) you had picked an orchestration platform and shipped a working workflow on it. The LLM call inside that workflow was a black box: a node you configured through a form, whose latency, cost, failure modes, and output shape you took on trust. This module opens the black box. The LLM call is a tuneable, observable, cost-controlled step — and the specialist who understands its contract, its failure modes, and its tier choice can defend a workflow that the specialist who only configured the node cannot.

Everything downstream in the track inherits from the primitives this module makes concrete. [`mod-105`](../mod-105-workflow-prompt-engineering) tunes the prompt that goes INTO this step; [`mod-106`](../mod-106-rag-as-a-workflow-step) adds a retrieval step before it; [`mod-107`](../mod-107-agent-configuration-in-workflows) extends the tool-use pattern from chapter 04 into an agent loop; [`mod-108`](../mod-108-workflow-observability-and-evaluation) measures the latency and token counts chapters 06 and 07 make you reason about; [`mod-109`](../mod-109-workflow-guardrails-and-data-governance) adds a semantic guardrail layer on top of the structural one chapter 05 teaches; [`mod-110`](../mod-110-workflow-deployment-and-lifecycle) deploys and versions the resulting step; [`mod-111`](../mod-111-roi-and-productivity-measurement) turns chapter 07's cost table into the ROI story; [`mod-112`](../mod-112-change-management-and-enablement) rolls it out to people.

## Learning objectives

- Call the LLM provider APIs (OpenAI Responses + Chat Completions, Anthropic Messages, Google Gemini, Azure OpenAI, AWS Bedrock runtime) from workflow steps — noting the SDK fundamentals this curriculum consumes from `llm-application-developer` (level 20, AI Engineering family) rather than re-teaches
- Design function-calling / tool-use patterns at the workflow step — JSON-schema inputs, explicit tool list, result-shape contracts, retry on malformed tool use, compound-step chaining
- Design structured-output patterns at the workflow step — JSON-schema response format, repair loops, validator in-the-loop with Guardrails AI
- Handle streaming output in workflows — when the platform supports it and when the workflow has to fall back to request-response
- Select the model tier per workflow step — reasoning vs non-reasoning, large vs small context, cost / latency / quality trade-off; apply vendor-neutral routing patterns (Portkey, LiteLLM, OpenRouter) when needed
- Wire REST API, webhook, and OAuth patterns — reading OpenAPI specs and configuring SaaS connectors (Slack, MS Teams, Salesforce, HubSpot, ServiceNow, Jira, Notion, Asana, Google Workspace, M365) without re-authoring auth from first principles
- Cite the boundary to `llm-application-developer` (level 20, AI Engineering) on SDK walkthroughs this curriculum assumes, and to `agent-platform-engineer` (level 40) on the platforms that abstract these APIs at scale

## Lecture chapters

| # | Chapter | Objective covered |
|---|---|---|
| 01 | [LLM provider APIs in workflow steps — the landscape](01-llm-provider-apis-in-workflow-steps.md) | Workflow-step mental model, provider matrix, auth per provider, lane boundary to `llm-application-developer` and `agent-platform-engineer`, chapter preview. |
| 02 | [Calling OpenAI Responses + Chat Completions and Anthropic Messages from workflow steps](02-calling-openai-and-anthropic-from-workflow-steps.md) | OpenAI Chat Completions and Responses API, Anthropic Messages API, three call styles (platform node, HTTP, code step), retry and timeout at the step level. |
| 03 | [Calling Google Gemini, Azure OpenAI, and AWS Bedrock from workflow steps](03-calling-gemini-azure-openai-and-bedrock-from-workflow-steps.md) | Gemini `generateContent` and parts-based content, Azure deployment-name routing and API-version pinning, Bedrock Converse vs. InvokeModel and SigV4 at the step. |
| 04 | [Function calling and tool use at the workflow step](04-function-calling-and-tool-use-at-the-workflow-step.md) | Schema contract, tool-use handshake across compound steps, retry on malformed tool use, explicit-tool-list discipline. |
| 05 | [Structured output and repair loops at the workflow step](05-structured-output-and-repair-loops.md) | Provider structured-output surfaces, the mandatory validator step, repair loops with bounded retries, Guardrails AI as validator-in-the-loop. |
| 06 | [Streaming vs. request-response in workflow steps](06-streaming-vs-request-response-in-workflow-steps.md) | When streaming pays off, platform support snapshot, SSE at the HTTP level, fallback UX for buffered steps. |
| 07 | [Model tier selection per workflow step](07-model-tier-selection-per-workflow-step.md) | Reasoning vs. non-reasoning, context-size trade-off, per-step cost table, cheap-then-escalate composition patterns. |
| 08 | [Vendor-neutral routing with Portkey, LiteLLM, and OpenRouter](08-vendor-neutral-routing-portkey-litellm-openrouter.md) | Failover, cost-shopping, policy routing, the three products a level-25 specialist is most likely to meet, and when NOT to add a router. |
| 09 | [REST, webhook, OAuth, and SaaS connectors at the workflow step](09-rest-webhook-oauth-and-saas-connectors-at-the-workflow-step.md) | Platform connectors vs. Generic HTTP, OpenAPI reading, OAuth 2.0 grants for the specialist, webhook signature verification, connector depth across the named ten SaaS systems. |

Chapters are designed to be read in order. Chapter 01 frames the workflow-step mental model and the provider matrix; chapters 02–03 give the per-provider call shape at depth; chapters 04–06 cover the three cross-cutting output patterns (tool use, structured output, streaming); chapters 07–08 handle the cost/latency/quality dial and how to route it across providers; chapter 09 closes with the non-LLM REST/connector surface the workflow has to talk to on either side of its LLM steps.

## Exercises

| # | Exercise | Pairs with chapter |
|---|---|---|
| 01 | [OpenAI Responses + Anthropic Messages in a workflow step](exercises/exercise-01-openai-responses-and-anthropic-messages-in-a-workflow-step.md) | 02 |
| 02 | [Function calling pattern with schema contract](exercises/exercise-02-function-calling-pattern-with-schema-contract.md) | 04 |
| 03 | [Structured output with a repair loop](exercises/exercise-03-structured-output-with-repair-loop.md) | 05 |
| 04 | [Streaming vs. request-response selection drill](exercises/exercise-04-streaming-vs-request-response-selection-drill.md) | 06 |
| 05 | [Model tier selection and a cost table](exercises/exercise-05-model-tier-selection-and-cost-table.md) | 07 |
| 06 | [OAuth, webhook, and SaaS connector wiring drill](exercises/exercise-06-oauth-webhook-and-saas-connector-wiring-drill.md) | 09 |
| 07 | [Vendor-neutral routing with Portkey or LiteLLM](exercises/exercise-07-vendor-neutral-routing-with-portkey-or-litellm.md) | 08 |

Exercises 01 through 03 and 06 are hands-on build drills — you actually wire the call, export the workflow, and show failure paths. Exercises 04 and 05 are research-plus-decision drills whose deliverable is a defensible written artefact (a selection table, a cost table). Exercise 07 is a short capstone that stands a router in front of the exercise 01 workflow and shows failover plus per-tenant policy routing. Taken together, the seven exercises cover the full set of learning objectives.

## Structure

- `01-…md` … `09-…md`: lecture chapters.
- `exercises/`: per-exercise prompts. Solutions live in the paired `ai-workflow-specialist-solutions` repository, not here.
- `labs/`: long-form hands-on labs (populated later in the track).
- `quizzes/`: knowledge checks (populated later in the track).
- `resources.md`: primary-source external references cited across the chapters.

## When you have finished

You should be able to:

1. Pick between a platform LLM node, a Generic HTTP node, and a code step for a given workflow step, and defend the choice in one paragraph that cites governance, maintainability, and latency.
2. Author a request body for OpenAI Chat Completions, OpenAI Responses, Anthropic Messages, Google Gemini `generateContent`, an Azure OpenAI deployment, and an AWS Bedrock Converse call — enough to review a workflow a peer built without needing their SDK walkthrough.
3. Design a two-step function-calling handshake with JSON-schema-validated arguments and a bounded repair loop, and explain why it is more predictable than a single-node agent loop.
4. Design a structured-output step whose validator is a dedicated downstream node and whose repair loop hard-fails after a bounded number of attempts, and use Guardrails AI to implement one of them.
5. Make the streaming-vs-buffered call per step from an explicit decision rule rather than copying the SDK default, and defend the choice to a sponsor who wants "fast".
6. Build a per-step cost table that reflects reasoning-vs-non-reasoning tier choice, mark the time-sensitive cells with `needs-research`, and stand up a vendor-neutral router to failover a tier between two providers.
7. Wire a workflow against the named-ten SaaS systems through platform connectors with least-privilege scopes, fall back to a Generic HTTP node with a hand-authored OAuth 2.0 Client Credentials flow when a connector is missing, and verify inbound webhook signatures before the AI call fires.

The next module, [`mod-105-workflow-prompt-engineering`](../mod-105-workflow-prompt-engineering), tunes what goes INTO the LLM step this module made concrete.
