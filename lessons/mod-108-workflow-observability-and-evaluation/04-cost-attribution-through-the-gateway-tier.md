# Cost attribution through the gateway tier — Portkey, Helicone, OpenAI Traces

[`mod-104`](../mod-104-llm-provider-apis-in-workflows) taught the raw provider API and the basic tokens-times-unit-price arithmetic. That arithmetic is correct and useless on its own — it gives a single bill at the end of the month with no idea which workflow, which team, or which user caused it. The specialist whose CFO asks "did the HR triage workflow pay back this month?" cannot answer with a provider dashboard; it can answer by API key at best, and the API-key grouping is almost never aligned with the business question. This chapter installs the missing plane: a gateway tier that tags every model call with the business context the stakeholder actually asks questions in.

The frame the chapter installs: in production, every model call needs a tag that names the workflow, the team, and the (hashed) user that triggered it. The gateway tier is where that tag reliably lives, because the gateway sits in the one place every call must pass through. Framework-native tracing (chapter 02) captures the workflow shape; the gateway captures the billing ground truth. The specialist wires both and makes the tags match.

## What a gateway is and is not

A gateway is a thin reverse proxy sitting between the workflow and one or more LLM providers. The workflow sends its usual OpenAI / Anthropic / Bedrock SDK calls to the gateway instead of to the provider directly; the gateway forwards the call to the actual provider, logs the request and response, enriches with metadata tags the workflow passed through, and optionally caches responses, enforces rate limits, routes between providers, or applies guardrails. The gateway returns the provider's response as if it had come from the provider. From the workflow's perspective the only thing that changed is the base URL and (sometimes) the SDK import.

What it is not: a replacement for framework-native tracing. The two surfaces answer different questions.

| Question | Framework-native tracing (LangSmith / Langfuse / Phoenix / Weave) | Gateway tier (Portkey / Helicone / OpenAI Traces) |
| --- | --- | --- |
| Which steps ran in this workflow invocation? | Yes — this is its core surface | No |
| Which tools did the agent call and in what order? | Yes | Partial — sees the model calls but not the tool dispatch |
| What did this workflow cost this month? | Approximate — depends on usage captured from the SDK | Authoritative — reads directly from the provider response |
| Did a direct-SDK call bypass the framework? | No — invisible to it | Yes — if the call went through the gateway, it was logged |
| What is the exact token count the provider billed? | Approximate — some SDKs estimate | Authoritative — the provider returned it |
| Prompt diff between v2 and v3 of the system prompt? | Yes — this is its core surface | Partial — stores the prompt but not the workflow graph |

Framework-native tracing captures the workflow's shape; the gateway captures the provider-side ground truth of every model call. Specialists running serious production stacks keep both.

## Per-platform coverage

Four options the specialist will realistically evaluate. Each has a tagging surface, a honest pricing model, and a collection of specifics that move faster than this chapter can track.

### Portkey

A multi-provider gateway with a virtual-key abstraction (one Portkey key fronts many provider keys), per-call metadata tags, workspaces for team-level isolation, routing and fallback across providers, and a guardrails layer. The metadata-tag surface is the primary hook for workflow / team / user attribution; tags pass as a header or as an SDK argument and roll up in the dashboard.

- Docs: <https://portkey.ai/docs>
- Pricing model: tiered SaaS (a free developer tier capped on log volume, a paid production tier, and a custom-priced enterprise tier with SSO / RBAC / SOC 2 / HIPAA) with a self-hosted enterprise option; re-check current limits at https://portkey.ai/pricing before planning around them.
- Tagging surface: per-call metadata attached either as an SDK argument or as the `x-portkey-metadata` header; the dashboard groups, filters, and exports (including OTel export) by any tag.

### Helicone

Similar shape: proxy or async-logging variants, custom-property tags, user-tracking primitives, project-level organisation, self-hostable from day one. The custom-property surface plays the role of metadata; the user-tracking primitives are a dedicated hook for per-user attribution and quotas.

- Docs: <https://docs.helicone.ai/>
- Pricing model: free Hobby tier (capped request volume and short log retention) plus paid Pro / Team tiers and custom-priced Enterprise; open-source self-hosted option. Worth noting that Helicone's hosted SaaS entered maintenance mode in 2026, so a new deployment should verify active development status and consider self-hosting if the product is on the critical path.
- Tagging surface: custom properties via header (`Helicone-Property-<Name>: <value>`) and a dedicated `Helicone-User-Id` header for per-user attribution and quotas; see https://docs.helicone.ai/features/advanced-usage/custom-properties.

### OpenAI Traces and the OpenAI Usage API

OpenAI's own native surface: project-scoped API keys for coarse attribution, a per-request metadata parameter for finer tagging, an admin-oriented Usage API for aggregated reporting, and a Traces surface for request-level inspection. The strength is zero extra hop — no third-party gateway to run or trust. The constraint is that it only sees OpenAI traffic; a multi-provider stack still needs a gateway.

- Docs: <https://platform.openai.com/docs/>
- Pricing model: no separate gateway fee — the feature is bundled with provider usage. The Usage and Costs APIs require an Admin API key (minted at `platform.openai.com/settings/organization/admin-keys`, distinct from the standard `sk-…` project key); organisation-level tier may still gate individual features such as the Traces surface, so verify on the current pricing page at date of use.
- Tagging surface: a `metadata` parameter on Chat Completions and Responses API endpoints, capped at 16 key-value pairs per request (keys up to 64 characters, values up to 512 characters) and only persisted when `store: true` is set; project-scoped keys as a coarse cut.

### Vercel AI Gateway

Mentioned for completeness — a gateway native to Vercel-hosted stacks that routes across providers, logs usage, and integrates with the AI SDK. Specialists shipping on Vercel get it as a near-zero-config surface; outside Vercel it is less common.

- Docs: <https://vercel.com/docs/ai-gateway>. The hosted gateway offers request logging, provider failover, BYOK, budgets, and a Custom Reporting surface that supports spend queries by user, tag, or provider (see <https://vercel.com/docs/ai-gateway/observability-and-spend/custom-reporting>); verify current feature set and pricing at date of use.

The specialist picks one gateway, not all four. The choice is driven by (a) the provider mix (single-provider OpenAI shops lean toward OpenAI-native; multi-provider shops need Portkey / Helicone / Vercel), (b) data-residency and compliance posture (self-hostable Helicone / Langfuse become attractive), and (c) whether the organisation already runs one of these for another team (align with it).

## The tagging taxonomy

Every tag the specialist adds is a tag the specialist commits to populating on 100% of calls. Partially-tagged corpora are worse than untagged — they lie by omission. Four to six tags is the right discipline.

```yaml
# The defensible tag set — set on every model call, every environment.
workflow_id:      "hr-triage"           # stable; names the workflow
workflow_version: "v3"                  # or prompt_version; ties to mod-110 versioning
team_id:          "people-ops"          # the business team the workflow belongs to
user_id:          "sha256:3f9a…"        # HASHED; see PII section below
environment:      "prod"                # prod / staging / dev
```

`workflow_id` names the workflow and never changes once published. `workflow_version` (or `prompt_version`) is the identifier [`mod-110`](../mod-110-workflow-deployment-and-lifecycle) assigns at deploy time; it lets the specialist answer "did v3 cost more than v2?" without rerunning anything. `team_id` is the chargeback dimension; it must match whatever the organisation's finance plane already uses, not an ad-hoc string the specialist invented. `environment` separates production spend from staging / dev evaluation spend — without it, offline eval runs pollute the "did we pay back?" number.

Resist the urge to add `model_name`, `temperature`, `region`, etc. — the provider already logs those and the gateway already captures them. The taxonomy is for the business dimensions the provider does not know.

## PII and the user_id tag

The user_id tag is useful. It answers "did user Z hit the quota?" (quota enforcement) and "which user drove the most value from this workflow?" (per-user ROI stories). It is also a data-handling concern the specialist must handle before switching it on.

The discipline: hash the raw user id (email, SSO sub, internal user id) with a per-tenant secret before it ever reaches the gateway's log store. Store the hash-to-identity mapping in a separately-governed system the gateway cannot read. Treat the hash as a pseudonym — it is stable enough to count and group, but it is not an identifier someone with gateway-log access can reverse. If the workflow ships into a regulated environment (healthcare, finance), confirm the pseudonymisation approach with the organisation's privacy function before switching tagging on.

[`mod-109`](../mod-109-workflow-guardrails-and-data-governance) owns the full governance discipline — classification, retention, access control. This chapter's rule is narrower: never send a raw user id through the gateway.

## Three canonical attribution questions

The gateway plus the taxonomy is designed to answer three questions. Each has a shape in the gateway's UI, in SQL against an exported log store, or in the vendor's API.

**(a) "What did workflow X cost this month?"** Group by `workflow_id`, sum `tokens_in * input_price + tokens_out * output_price` per model, convert to USD at the pinned per-model unit price.

```sql
SELECT model,
       SUM(prompt_tokens)     AS in_toks,
       SUM(completion_tokens) AS out_toks,
       SUM(cost_usd)          AS cost_usd
FROM   gateway_requests
WHERE  metadata->>'workflow_id' = 'hr-triage'
  AND  metadata->>'environment' = 'prod'
  AND  request_ts >= date_trunc('month', now())
GROUP  BY model;
```

Most gateways compute `cost_usd` from a pricing table they maintain per provider / per model; before trusting the dashboard for billing-grade questions, spot-check the gateway's pricing table against the provider's published prices on the current pricing page.

**(b) "What did team Y cost this month?"** Same shape, group by `team_id`. Feed this to finance's chargeback plane — or report it as a single line.

```sql
SELECT metadata->>'workflow_id' AS workflow, SUM(cost_usd) AS cost_usd
FROM   gateway_requests
WHERE  metadata->>'team_id'     = 'people-ops'
  AND  metadata->>'environment' = 'prod'
  AND  request_ts >= date_trunc('month', now())
GROUP  BY 1
ORDER  BY cost_usd DESC;
```

**(c) "Did user Z hit the quota?"** Filter by hashed user_id, sum over the quota window, compare to the per-user policy.

```sql
SELECT SUM(cost_usd)   AS cost_usd,
       SUM(prompt_tokens + completion_tokens) AS tokens
FROM   gateway_requests
WHERE  metadata->>'user_id'   = :hashed_user_id
  AND  metadata->>'workflow_id' = 'hr-triage'
  AND  request_ts >= now() - interval '1 day';
```

Many gateways expose a "user" view in the UI (Helicone's `Helicone-User-Id` primitive is explicit about this surface) that renders this without SQL, but coverage varies by vendor — the SQL shape is the one the specialist falls back to when the UI does not slice by the dimension needed.

## A worked example

The HR triage workflow from the earlier chapters, re-wired to send its model calls through Portkey with the full tag set. SDK details are illustrative — the specialist re-verifies against the pinned vendor docs.

```python
# Pseudo-shape; verify exact SDK calls against vendor docs before use.
import os, hashlib
from portkey_ai import Portkey  # <!-- needs-research: confirm SDK name / import path at date of use -->

def hash_user(email: str) -> str:
    secret = os.environ["USER_ID_HASH_SECRET"].encode()
    return "sha256:" + hashlib.sha256(secret + email.encode()).hexdigest()[:16]

client = Portkey(
    api_key=os.environ["PORTKEY_API_KEY"],
    virtual_key=os.environ["PORTKEY_VIRTUAL_KEY_OPENAI"],
    metadata={
        "workflow_id":   "hr-triage",
        "prompt_version":"v3",
        "team_id":       "people-ops",
        "user_id":       hash_user(ticket.requester_email),
        "environment":   os.environ["APP_ENV"],  # "prod" / "staging" / "dev"
    },
)

response = client.chat.completions.create(
    model="gpt-4o-mini",
    messages=[{"role":"system","content":system_prompt},
              {"role":"user","content":ticket.body}],
)
```

Portkey's docs show metadata can be attached per-call via `client.with_options(metadata=…)` or the `x-portkey-metadata` header; the client-init shape above is illustrative — re-verify against the pinned release at <https://portkey.ai/docs>.

The invocation now has every dimension the three canonical questions need. The monthly roll-up query from the previous section answers "what did hr-triage cost this month?" without a single provider-dashboard screenshot. The dashboard panel the specialist publishes to the people-ops stakeholder has three numbers on it: invocations this month, cost this month, cost-per-invocation — all sourced from the gateway, all filterable by `workflow_version` so the v2-to-v3 cutover shows up as a step change.

## The ROI question

"Did this workflow pay back this month?" is the question the stakeholder actually asks. It is a ratio, not a cost. The numerator (value saved — hours of labour, tickets deflected, revenue attributed) is [`mod-111`](../mod-111-roi-and-productivity-measurement)'s discipline; the denominator (cost incurred) is this chapter's deliverable. Neither one alone answers the stakeholder's question; together they produce the payback multiple that does.

The hand-off: this chapter promises the specialist can produce a defensible, per-workflow, per-month cost number — down to the user if needed — straight out of the gateway. `mod-111` builds the value-saved side of the ratio and wires both together into a single ROI narrative. A specialist who ships this chapter without `mod-111` has half a story; a specialist who ships `mod-111` without this chapter has an unsupported denominator.

## Framework-native vs gateway — both, usually

In a mature stack both surfaces run. LangSmith / Langfuse / Phoenix / Weave (chapter 02) captures workflow-shape traces — which nodes ran, which tools fired, which decisions the agent made. The gateway captures the provider-side billing ground truth — exact token counts, exact dollars, and crucially any model call the framework missed (a direct-SDK call from a sidecar script, a webhook handler that bypassed the orchestrator, an evaluation job that reused the production API key).

The honest cost: two observability surfaces to run, two dashboards to look at, two places the tags must be set consistently. The honest benefit: when something breaks, one surface explains the workflow shape and the other explains the billing reality, and the overlap between the two is where production bugs live. The specialist makes the two surfaces joinable by using the same `workflow_id`, `workflow_version`, and `team_id` tags on both sides — a single workflow_id joined across the two stores produces a complete picture.

## Build vs buy

**Hosted.** Portkey, Helicone, and OpenAI Traces as hosted SaaS are the fastest way to get attribution running. Minutes to a tagged dashboard, no infrastructure, vendor handles schema evolution. The trade-offs are the usual SaaS ones: request / response bodies traverse the vendor's plane, pricing scales with volume, data residency is whatever the vendor offers.

**Self-hosted.** Helicone and Langfuse (framework-native but overlapping here) both ship self-hostable builds. The compliance and data-residency wins are real — prompts and completions never leave the organisation's network — and the per-request cost at high volume collapses toward the underlying compute bill. The cost is that someone now operates a database, a log store, and an upgrade cadence. That someone is `agent-platform-engineer` (level 40), not the specialist. The specialist's lane boundary: pick the deployment model with the platform team; do not run the fleet.

## Lane boundary callouts

- **Per-workflow cost attribution.** The specialist's lane. One workflow, one defensible monthly number, one stakeholder answer.
- **Cross-workflow, whole-organisation cost attribution.** Platform-engineering lane. Rolling up every workflow's gateway data into an organisation-wide spend view, aligning tag taxonomies across teams, and reconciling against the provider's master invoice is a platform plane, not a per-workflow activity.
- **FinOps-grade chargeback and budget enforcement.** Platform-engineering lane. Hard budgets that block over-budget workflows, formal chargeback to cost centres, and reconciliation with the finance team's general ledger are platform responsibilities. The specialist reports the per-workflow number; the platform enforces the policy.
- **Running the self-hosted gateway fleet.** Platform-engineering lane (`agent-platform-engineer`, level 40). The specialist chooses the gateway and sets the tags; the platform operates the service.

The frame: the specialist attributes cost **per workflow** defensibly. The platform attributes cost **across the estate**. A specialist who produces one trustworthy workflow-level number has shipped; a specialist who tries to produce the whole-org roll-up has climbed out of the lane.

## Chapter summary

- The gateway tier is where every model call gets tagged with workflow / team / user so the specialist can answer "did this workflow pay back this month?" — the provider dashboard alone cannot do this.
- A gateway is a thin reverse proxy that speaks the provider's SDK, enriches with metadata tags, and logs with provider-side ground-truth usage. It is complementary to framework-native tracing (chapter 02), not a replacement — tags must match on both surfaces so they join.
- Four realistic options: Portkey (multi-provider, virtual keys, metadata), Helicone (custom properties, user tracking, self-hostable), OpenAI Traces + Usage API (native, OpenAI-only), Vercel AI Gateway (Vercel-hosted stacks). Pick one; align with provider mix, compliance posture, and the organisation's existing tooling.
- The defensible tag set is four to six tags: `workflow_id`, `workflow_version` / `prompt_version`, `team_id`, hashed `user_id`, `environment`. Every tag is a 100%-populate commitment.
- The user_id tag is a PII concern. Hash with a per-tenant secret; store the mapping separately; treat the hash as a pseudonym. `mod-109` owns the full governance discipline.
- Three canonical questions the gateway answers: what did workflow X cost this month, what did team Y cost this month, did user Z hit the quota. Each is a group-by-and-sum on the tag.
- Cost is one side of ROI; `mod-111` is the other. Together they produce the payback multiple the stakeholder actually asked for.
- Build vs buy: hosted gets attribution running in minutes; self-hosted wins on compliance and residency but is `agent-platform-engineer`'s operational lane.
- Lane boundary: the specialist attributes cost per workflow; cross-workflow roll-ups, FinOps-grade chargeback, and gateway-fleet operations are platform-engineering concerns.
