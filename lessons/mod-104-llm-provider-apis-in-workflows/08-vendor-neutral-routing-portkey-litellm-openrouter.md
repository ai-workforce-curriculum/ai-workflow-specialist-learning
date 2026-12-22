# Vendor-neutral routing with Portkey, LiteLLM, and OpenRouter

[Chapter 07](07-model-tier-selection-per-workflow-step.md) picked a model tier per step. This chapter is about the layer that sits between the step and the provider: a thin router that gives the specialist fail-over across providers, cost-shopping across providers at the same tier, and per-tenant policy routing — all as *configuration*, not code.

A level-25 specialist is almost never the right person to *build* an internal LLM gateway at scale. That is `agent-platform-engineer` (level 40) work. This chapter teaches the specialist to *use* the three off-the-shelf routers most often encountered on the job — Portkey, LiteLLM, and OpenRouter — and, crucially, when NOT to add a router at all.

## Motivation: failure modes this chapter prevents

- **Adding a router nobody asked for.** The specialist drops OpenRouter in front of a single-provider workflow because routers "feel like best practice". Latency goes up, debugging gets harder, and there is now a third party in the data path for no gain.
- **Treating the router as a magic quality lever.** The specialist expects the router to improve outputs by routing dynamically to "the best model". Routing picks a provider; it does not pick a prompt or a tier. Quality is still a prompt (`mod-105`) and tier (chapter 07) problem.
- **Letting the router become the source of truth the specialist cannot read.** A/B behaviour is baked into router config; a quality regression appears in production; the specialist cannot explain which provider served which request because the router is a black box to them.
- **Shipping a third-party router into regulated data flow by accident.** OpenRouter is a hosted service. Sending regulated data through it is a `mod-109` decision that the sponsor must make consciously, not one the specialist slips through because the router was convenient.
- **Reimplementing the organisation's own gateway.** Platform engineering already runs an internal LLM gateway. The specialist does not know and adds a second one in the workflow, creating a parallel control plane that observability and policy do not cover.

## Why vendor-neutral routing shows up at all

A specialist encounters routing for one of four reasons:

1. **Fail-over.** Provider A returns a 429 or a 5xx. The workflow needs to keep running. A router with a fallback chain retries the same request against Provider B automatically.
2. **Cost-shopping.** Two providers host the same tier at different prices. A router can pick the cheaper one for cost-sensitive steps.
3. **Policy routing.** Some workflows touch regulated data and must run on a specific provider or deployment (an Azure OpenAI Private Endpoint, a Bedrock-in-VPC endpoint). The router inspects a per-call hint (`tenant_id`, `data_class`) and routes accordingly.
4. **Experiment routing.** An A/B test across two models on the same workflow step. The router splits traffic and emits structured logs that `mod-108` can correlate with quality metrics.

The specialist's job is to recognise which of these is driving the ask and whether a router is the right answer. Fail-over for a workflow that runs 50 times a day may not justify the added hop; fail-over for a workflow that runs 50,000 times a day usually does.

## The three products a level-25 specialist is most likely to meet

### Portkey

Portkey is an API gateway + config layer that sits in front of the providers. The call surface is OpenAI-shaped — the workflow's LLM step calls Portkey's endpoint using the OpenAI client (SDK or raw HTTP) with the model id and provider specified via config or request headers.

What Portkey adds (verify specifics against current Portkey docs when quoting):

- **Routes and virtual keys.** A named route (`ticket-classifier-cheap`) maps to a specific provider and model, with fallback chains, retry policy, and per-route observability. The workflow references the route by name instead of the provider-specific model id.
- **Observability.** Structured call logs — latency, tokens, cost, provider, route — emitted to a dashboard or an export sink.
- **Guardrails hooks.** Portkey's [guardrails library](https://portkey.ai/docs/product/guardrails) bundles deterministic checks (regex, JSON-schema validation, PII detection/redaction, code detection, length limits) and LLM-based checks (prompt-injection and gibberish detection), plus named integrations with third-party guardrail platforms (Aporia, SydeLabs, Pillar Security). Guardrails AI is not currently listed among the named integrations — confirm before assuming a direct bridge from chapter 05's examples.
- **Cost tracking.** Per-virtual-key, per-route, per-tenant cost aggregation.

Portkey is appropriate when the workflow needs more than failover (observability + policy routing + cost tracking in one layer) and the organisation does not already run an internal gateway.

### LiteLLM

LiteLLM is primarily a Python SDK that unifies the provider APIs behind an OpenAI-shaped interface. The SDK is `llm-application-developer`'s territory. What the *workflow specialist* cares about is LiteLLM's **proxy mode** — a standalone HTTP service that exposes the same OpenAI-shaped unification over the wire.

The workflow step calls the LiteLLM proxy's endpoint using the OpenAI client; the proxy translates to the underlying provider (OpenAI, Anthropic, Gemini, Azure, Bedrock, more). Routes, fallbacks, retry, observability, and cost tracking are configured in the proxy's YAML config.

LiteLLM is appropriate when the organisation is comfortable self-hosting a thin Python service — it is open source, docker-deployable, and easy to put behind an internal load balancer — and wants the vendor-neutral abstraction without a third-party hosted service in the data path.

### OpenRouter

OpenRouter is a hosted router — a third party that provides a single OpenAI-shaped endpoint fronting many providers, with per-model pricing surfaced to the caller. The workflow step calls OpenRouter's endpoint; OpenRouter dispatches to the underlying provider.

OpenRouter is the lowest-friction option. Sign up, get an API key, pick a model from OpenRouter's catalogue, point the workflow at `https://openrouter.ai/api/v1/chat/completions`. That simplicity is its main appeal — and its main governance risk. Sending data through a third party adds the third party to the compliance perimeter.

OpenRouter is appropriate for prototype and non-sensitive workloads, or where the organisation is explicitly comfortable with a managed router in the data path.

## Common capabilities worth naming

All three routers offer some version of these. Specifics vary — mark any claim you have not personally verified with `needs-research`.

- **Route configuration (named routes).** The workflow references a route by name; the route config holds the provider/model/fallbacks/retry.
- **Fallback chains.** Primary, secondary, tertiary. Triggered on 429, 5xx, or timeout.
- **Retry with backoff.** Per-route retry policy.
- **Response caching.** Hash the request; return a cached response if the hash matches within a TTL. Useful for deterministic classification-shaped workflows; dangerous for workflows with sensitive input.
- **Cost and token accounting.** Per-call cost emitted as structured telemetry.
- **PII redaction / content filter hooks.** Pre-call filters that scrub or block sensitive input.
- **Per-tenant rate limiting.** When a single router fronts many workflows, a noisy tenant can throttle itself without affecting others.

## When NOT to add a router

The specialist does NOT need vendor-neutral routing when:

- **The workflow talks to exactly one provider and will keep doing so.** No fail-over requirement, no cost-shopping requirement, no policy requirement. Adding a router adds latency and a failure surface for no benefit.
- **The organisation already runs its own gateway.** `agent-platform-engineer` (level 40) has built or acquired an internal LLM gateway. The specialist USES the gateway. Adding a second router in the workflow creates a parallel control plane the platform team does not observe.
- **The platform's own LLM node abstracts the provider adequately.** Zapier AI Actions, Make's OpenAI module, Power Automate's AI Builder GPT action — these already provide a thin abstraction over the underlying provider. The specialist asks: what does adding a router buy that the platform's node does not? If the answer is "nothing concrete", skip the router.

Routing is a tool; the specialist's job is to know when the tool pays for its cost in the added complexity it introduces.

## The risks

- **Added latency.** Every router adds a hop. Milliseconds in the single-digit range for self-hosted routers; longer for hosted routers depending on the egress path.
- **Routing opacity.** When quality regresses, the specialist must correlate against the router's telemetry *and* the provider's. If the router is a hosted service and its telemetry is a black box, root-cause analysis slows down.
- **Lock-in to the router's config DSL.** Portkey's YAML shape, LiteLLM's proxy config, OpenRouter's model catalogue — moving between them is non-trivial. The specialist is trading provider lock-in for router lock-in.
- **Policy drift.** The router's config lives in one place; the organisation's data-handling policy lives in another. Keeping them in sync is a governance process (`mod-109`), not an automatic property.
- **Third-party data path.** For hosted routers (OpenRouter and Portkey's hosted mode), every request and response transits a third party. Compliance teams will ask about this; the specialist must have an answer.

## Workflow-step integration pattern

The clean shape:

- The workflow's LLM step calls the router's OpenAI-shaped endpoint, not the provider.
- The platform's Credentials UI holds the router's API key only — the provider keys live in the router's config, where provider keys can be rotated independently of workflow redeployment.
- The router emits structured call logs; those logs feed `mod-108`'s observability stack (via export, webhook, or pull).
- The workflow's design doc names the routes it references and the provider fallback chain each route uses. A successor specialist opens the workflow, sees `route: ticket-classifier-cheap`, opens the router's config, and knows exactly what runs.

In HTTP-node form (for OpenRouter as the example because it is the easiest to see):

```http
POST /api/v1/chat/completions HTTP/1.1
Host: openrouter.ai
Authorization: Bearer {{credentials.openrouter_api_key}}
HTTP-Referer: https://example.org/workflow-name
X-Title: Ticket classifier
Content-Type: application/json
```

```json
{
  "model": "<provider>/<model-id>",
  "messages": [
    {"role": "system", "content": "You classify tickets."},
    {"role": "user",   "content": "{{ticket.body}}"}
  ],
  "response_format": {"type": "json_object"}
}
```

OpenRouter's OpenAI-shaped endpoint accepts a top-level `models` array for per-call fallback (attempted in priority order; see [Model Routing](https://openrouter.ai/docs/features/model-routing)) and a `provider` object for per-call provider preferences — `order`, `only`, `ignore`, `allow_fallbacks`, `sort`, `data_collection`, and others (see [Provider Routing](https://openrouter.ai/docs/features/provider-routing)). The Anthropic-shaped `/api/v1/messages` endpoint uses a `fallbacks` array instead of `models`.

For Portkey, the surface is OpenAI-shaped; the config/route is referenced via the `x-portkey-config` header (or the SDK's `config` parameter) — see Portkey's [configs docs](https://portkey.ai/docs/product/ai-gateway/configs). For LiteLLM proxy, the surface is also OpenAI-shaped; the client passes a `model` value that the proxy matches against its YAML `model_list` entries (each `model_name` maps to a specific `litellm_params.model` + credentials) — see LiteLLM's [proxy configs docs](https://docs.litellm.ai/docs/proxy/configs).

## Worked example — routing the chapter-07 workflow

Take the three-step document intake from [chapter 07](07-model-tier-selection-per-workflow-step.md): classifier, extractor, exception-draft. Reshape it so the cheap classifier is routed through Portkey with a two-provider fallback chain, and the exception-draft step is pinned to a specific Azure OpenAI deployment because its outputs touch a regulated data class.

Conceptual Portkey route config (illustrative, not a specific release's schema):

```yaml
# Illustrative only — field names shift between Portkey releases.  <!-- needs-research -->
routes:
  - name: ticket-classifier-cheap
    strategy:
      mode: fallback
    targets:
      - virtual_key: openai-small
        override_params: { model: "<small-tier-openai>" }
      - virtual_key: anthropic-small
        override_params: { model: "<small-tier-anthropic>" }
    retry: { attempts: 2, backoff: exponential }
    timeout_ms: 5000

  - name: exception-draft-regulated
    strategy:
      mode: single
    targets:
      - virtual_key: azure-openai-private
        override_params:
          deployment: "<deployment-name>"
          api_version: "<api-version>"
    retry: { attempts: 1 }
    timeout_ms: 20000
```

Three observations:

1. The workflow's LLM nodes reference routes by name. Switching providers is a config change in Portkey, not a workflow redeployment. The workflow's JSON definition does not change.
2. The `exception-draft-regulated` route has no fallback and a longer timeout — because the step must land on the regulated deployment and failing over to a non-regulated path would be a policy violation. Routing is enforcing a policy here, not optimising cost.
3. The virtual keys abstract the actual provider credentials. The workflow platform's Credentials UI holds only the Portkey API key; Portkey holds the OpenAI, Anthropic, and Azure OpenAI keys. Rotating any provider key does not require touching the workflow.

Failover demonstration pattern:

- Invalidate the `openai-small` virtual key in Portkey (or revoke the underlying provider key).
- Run the workflow.
- Observe in Portkey's call log: primary attempt → 401, fallback to `anthropic-small` → 200. The workflow succeeds end-to-end despite the primary failure.
- `mod-108`'s telemetry (if it is subscribing to Portkey's exported logs) shows the fallback firing.

## The boundary to `agent-platform-engineer` (level 40)

A specialist knows they have crossed a lane boundary when the ask is:

- "Build us an internal LLM gateway everyone in the org calls."
- "Rewrite Portkey to fit our control plane."
- "We need the gateway to enforce our custom auth / audit / policy model."

That is platform engineering work. The specialist's lane is to **use** the gateway the platform team provides — exactly the way this chapter teaches them to use Portkey / LiteLLM / OpenRouter. When the organisation's gateway exists, the specialist points the workflow at *it* instead of a third-party router.

## Chapter summary

- Vendor-neutral routing turns provider choice into configuration. The specialist encounters it for fail-over, cost-shopping, policy routing, and experiment routing.
- Three products are most likely to show up: **Portkey** (gateway + config DSL, hosted or self-hosted), **LiteLLM** (SDK + self-hosted proxy mode), **OpenRouter** (hosted router, lowest friction, third-party data path).
- Common capabilities — named routes, fallback chains, retry+backoff, response caching, cost tracking, PII hooks, per-tenant rate limits — exist in all three in some shape. Verify specifics against the current docs.
- Do NOT add a router when the workflow is single-provider with no fail-over need, when the organisation already runs its own gateway (reference `agent-platform-engineer` level 40), or when the platform's own LLM node is a sufficient abstraction.
- Risks: added latency, routing opacity, config-DSL lock-in, policy drift, third-party data path for hosted routers.
- Clean integration: platform Credentials UI holds the router's key only; provider keys live in router config; routes are named and documented in the workflow's design doc; router telemetry feeds `mod-108`.
- Routing does not pick the tier or the prompt. Tier is chapter 07; prompt is [`mod-105`](../mod-105-workflow-prompt-engineering). Routing sits at a different layer of the stack.

Next: [chapter 09](09-rest-webhook-oauth-and-saas-connectors-at-the-workflow-step.md) covers the non-LLM REST / webhook / OAuth / SaaS-connector surface the workflow has to talk to on either side of its LLM steps.
