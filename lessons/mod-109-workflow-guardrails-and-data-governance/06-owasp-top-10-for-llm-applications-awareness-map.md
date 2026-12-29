# OWASP Top 10 for LLM Applications — awareness map for workflow specialists

[Chapter 05](05-governance-gate-recognition-and-routing.md) installed the regulatory lens on the workflow. The specialist walks the shipped work through four gate triggers and when one fires routes the work to `ai-governance-analyst` or `ai-risk-engineer` with a memo, not an assessment. The posture is RECOGNISE, not AUTHOR.

This chapter installs the second lens — the engineering-risk lens. The OWASP Top 10 for LLM Applications is the industry's shared vocabulary for the ways an LLM-backed system fails in a security-relevant way. The specialist does not own deep mitigation for every entry — several land squarely in `ai-risk-engineer`, `ai-infra-security`, `agentic-ai-engineer`, `rag-engineer`, or `ai-eval-engineer` scope. What the specialist DOES own is the one-page awareness map: for each of the ten entries, say whether the workflow is exposed, name the mitigation already in place at the specialist altitude (from [chapter 02](02-input-and-output-guardrail-layer.md), [chapter 03](03-workflow-scope-data-handling.md), [chapter 04](04-non-human-identity-and-secrets.md), [mod-107 chapter 06](../mod-107-agent-configuration-in-workflows/06-agent-bounds-and-tool-allowlists.md), [mod-108 chapter 02](../mod-108-workflow-observability-and-evaluation/02-trace-attributes-and-span-schema.md)), and name the peer the deeper mitigation routes to.

This chapter uses the [2025 OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/) roster; OWASP published a 2026 revision in August 2026 that re-ranks several entries (notably Excessive Agency rising to #3 and System Prompt Leakage renamed Hidden Context Exposure) — confirm the roster against OWASP's project page at date of use.

## How to use this chapter

Once the workflow is shipped, the specialist walks it through the ten entries in order, exactly once, and produces a one-page awareness map with three columns per row: (1) applies / does not apply, with a one-sentence exposure note; (2) the specialist-scope mitigation already in place, cited to a chapter; (3) the peer the deeper mitigation routes to, with the single reason that routing is defensible. Exercise 05 is this drill. The map is a living artefact — every time the workflow adds a new tool, a new data source, or a new downstream consumer, the specialist re-runs the ten entries. The map is not a security audit; it is an awareness-level routing table that lets the peer on the other end of a Jira ticket ramp up in minutes instead of days.

### LLM01 — Prompt Injection

Prompt injection is any input text that smuggles instructions into the model and causes it to deviate from the intended task — directly, through the user's own message, or indirectly, through text that the workflow retrieved and pasted into the prompt. The attacker's goal is usually to exfiltrate data from context, invoke a tool that should not have been invoked, or take over the output channel downstream.

**Typical workflow exposure.** An agent step with a write-capable tool consuming retrieved text. The retrieval source — a shared drive, a ticketing system, a scraped web page — contains an attacker-authored document, and the retrieved text instructs the agent to ignore its system prompt and call `send_email` with attacker-controlled arguments. Indirect retrieval-mediated injection is the surface specialists forget.

**Specialist-scope mitigation.** [Chapter 02](02-input-and-output-guardrail-layer.md) Layer 4 prompt-injection detection on any text that crossed an untrusted boundary, plus input moderation on the user turn. [Mod-107 chapter 06](../mod-107-agent-configuration-in-workflows/06-agent-bounds-and-tool-allowlists.md) bounds the blast radius — tool allowlist, max-step bound, human-in-the-loop on irreversible actions.

**Deeper mitigation routed to** `ai-risk-engineer` for red-team and jailbreak-fuzzing campaigns that stress the detector; `rag-engineer` for retrieval-side defences — source provenance checks, sanitisation of retrieved content, and chunking that preserves attribution.

### LLM02 — Sensitive Information Disclosure

Sensitive information disclosure covers any path by which personal, confidential, or regulated data reaches an unintended audience. The common paths are three: the model emits data in a response that should have been redacted; the trace store captures prompt or completion attributes that contain the same data; or the prompt itself pastes more data into context than the task required.

**Typical workflow exposure.** A customer-support workflow receives a message containing a national ID and a credit-card number. The guardrail stack redacts the response, but the raw prompt is also written as a `prompt.text` attribute on the trace span and retained for ninety days — a disclosure path that cleanly bypasses the output-side guardrail.

**Specialist-scope mitigation.** [Chapter 02](02-input-and-output-guardrail-layer.md) Layer 1 Presidio redaction on input and on logged payloads; [chapter 03](03-workflow-scope-data-handling.md) do-not-log flag on the span attributes that would otherwise carry sensitive content, combined with the data-minimisation pass on the prompt itself.

**Deeper mitigation routed to** `ai-risk-engineer` for membership-inference and extraction-attack defence against the model itself; `ai-infra-security` for platform-wide DLP coverage (Microsoft Purview for AI, Zscaler GenAI, equivalents) that catches exfiltration paths the workflow cannot see from inside its own trace surface.

### LLM03 — Supply Chain

Supply-chain risk on an LLM workflow covers every third-party component — the model provider, the SDK, the embeddings provider, the vector store, the orchestration platform, and the pip / npm packages that link them. A compromise in any of these can inject behaviour the workflow did not author.

**Typical workflow exposure.** The workflow pins its model provider through a shared gateway, but the orchestration platform allows arbitrary pip packages in a custom step, and one of those packages ships a malicious post-install script that reads environment variables and exfiltrates secrets.

**Specialist-scope mitigation.** Route all model calls through the sanctioned gateway so the provider and region are enforced ([mod-108 chapter 04](../mod-108-workflow-observability-and-evaluation/04-cost-attribution-and-gateway-integration.md)); pin SDK versions; verify provider DPA coverage for the residency pin ([chapter 03](03-workflow-scope-data-handling.md)); refuse ad-hoc pip installs in favour of vetted platform runtimes.

**Deeper mitigation routed to** `ai-infra-security` for supply-chain attestation at vendor scope (SBOM review, vendor security questionnaires, SOC 2 Type II checks); `agent-platform-engineer` for the shared-gateway allowlist of sanctioned models and SDK versions.

### LLM04 — Data and Model Poisoning

Data and model poisoning cover an attacker contaminating training or tuning data such that the model behaves adversarially on a chosen trigger, or contaminating a retrieval corpus such that a workflow pulls attacker-authored content as if it were canonical.

**Typical workflow exposure.** Usually LOW on the model side — the specialist uses hosted models and does not touch weights. HIGHER on the retrieval side if the workflow uses RAG: a source that any employee can write into (a wiki, a ticketing system, an uploaded-document bucket) is a corpus any employee can poison, deliberately or by accident.

**Specialist-scope mitigation.** [Chapter 03](03-workflow-scope-data-handling.md) data minimisation plus retrieval source provenance from [mod-106](../mod-106-rag-as-a-workflow-step/README.md) — know which source a chunk came from, prefer sources with controlled write access, log the source identifier on the trace span so poisoned content is traceable after the fact.

**Deeper mitigation routed to** `rag-engineer` for retrieval corpus integrity — write-path controls, embedding anomaly detection, canary queries that probe for known-good answers; `ai-risk-engineer` for model-level poisoning defence if the workflow ever moves onto a fine-tuned surface.

### LLM05 — Improper Output Handling

Improper output handling is what happens when a downstream consumer of the model's output treats that output as trusted and executes it, renders it, or forwards it without defensive coding. The model is the untrusted source; anything it emits that lands in a SQL query, an HTML page, a shell command, or an `eval()` call is a classic injection path wearing a new hat.

**Typical workflow exposure.** A reporting workflow asks the model to emit a SQL `WHERE` clause and concatenates it into a query. A customer-facing workflow renders the completion directly in the browser without HTML escaping, and attacker-smuggled HTML fires a stored XSS. An agent returns tool arguments that a downstream tool passes to a shell command without quoting.

**Specialist-scope mitigation.** [Chapter 02](02-input-and-output-guardrail-layer.md) Layer 3 schema validation and structured-output coercion so the output is a typed object rather than free text; Layer 2 output moderation; a documented contract with the downstream consumer that model output is untrusted and must be escaped, parameterised, or validated at the consumer boundary.

**Deeper mitigation routed to** `ai-infra-security` for downstream-system hardening — HTML / SQL / shell escaping policies, content-security-policy headers, parameterised-query enforcement; `agentic-ai-engineer` for tool-call output coercion so tool arguments are type-checked before the tool runs.

### LLM06 — Excessive Agency

Excessive agency is the condition of an agent having more capability, permission, or autonomy than the task requires. The three usual axes are too many tools, tools whose scopes are too broad, and too few guards on how many steps the agent can take before a human is in the loop.

**Typical workflow exposure.** A triage agent shipped with `search_tickets` and `read_customer`. A feature extension adds `update_ticket_status`. Three weeks later another extension adds `refund_order` because the business case was good and the OWASP lens was never re-run.

**Specialist-scope mitigation.** [Mod-107 chapter 06](../mod-107-agent-configuration-in-workflows/06-agent-bounds-and-tool-allowlists.md) tool allowlist, max-step bound, max-cost bound, structured-output coercion on tool calls; human-in-the-loop sampling on irreversible actions ([mod-108 chapter 07](../mod-108-workflow-observability-and-evaluation/07-human-in-the-loop-and-review-sampling.md)); a discipline that every new tool triggers a fresh walk of the OWASP map.

**Deeper mitigation routed to** `ai-risk-engineer` for high-stakes workflow safety review — any agent whose tools can move money, modify production data, or affect protected-class populations; `agentic-ai-engineer` for agent-trajectory evaluation and safer-default system prompts.

### LLM07 — System Prompt Leakage

System prompt leakage is the exposure of the hidden instructions that configure the model — role, tool list, persona, rules — to an adversary who extracts them through injection. The risk is not that the prompt is secret; it is that the prompt sometimes contains things that SHOULD be secret, like API keys pasted inline, internal business rules the organisation did not want public, or the exact phrasing of a safety filter an attacker can now route around.

**Typical workflow exposure.** A specialist writes a system prompt containing "the connector password is X so do not share it", or "customers in state Y get a different refund rule, do not mention this", and an injection payload later extracts both lines verbatim.

**Specialist-scope mitigation.** [Chapter 02](02-input-and-output-guardrail-layer.md) prompt-injection detection reduces successful extraction; the stronger mitigation is discipline — NEVER put credentials in the system prompt (secrets belong in the [chapter 04](04-non-human-identity-and-secrets.md) vault), NEVER put hidden business rules whose secrecy is load-bearing. Treat the system prompt as if a motivated attacker will eventually read it.

**Deeper mitigation routed to** `ai-risk-engineer` for a red-team pass on system-prompt exfiltration — adversarial prompts targeting the extraction surface — on workflows where the system prompt contains sensitive routing logic by business necessity.

### LLM08 — Vector and Embedding Weaknesses

Vector-store and embedding weaknesses cover the attack surface around the retrieval component of a RAG workflow — the embedding model, the vector-store access controls, and the metadata model that attaches to each chunk. Risks include poisoned chunks (covered under LLM04), embedding inversion attacks that recover text from vectors, unauthorised cross-tenant retrieval in a shared store, and chunking that loses attribution.

**Typical workflow exposure.** A RAG workflow uses a shared vector store across multiple business lines without per-tenant filters, and a query from line A returns chunks from line B's documents because the metadata filter was never wired.

**Specialist-scope mitigation.** Retrieval source provenance on every chunk (from [mod-106](../mod-106-rag-as-a-workflow-step/README.md)); chunking strategy that preserves the source identifier, document identifier, and tenant identifier through retrieval; per-tenant or per-role access control on the embedding store wired at the query layer; the do-not-log posture from [chapter 03](03-workflow-scope-data-handling.md) extended to vector-store query logs that may themselves be sensitive.

**Deeper mitigation routed to** `rag-engineer` for embedding-store security, retrieval hardening, embedding-inversion defence, and tenant isolation design; `ai-infra-security` for embedding-store access control at platform scope, including network segmentation and audit logging.

### LLM09 — Misinformation

Misinformation covers model output that is confidently wrong — the hallucination surface, dressed in the authority of a well-formatted response. For most specialists this is the most-frequent production incident on the list. A confidently wrong output that drives a downstream decision IS a security-relevant failure mode when the decision affects people.

**Typical workflow exposure.** A policy-advice workflow answers a question the retrieval corpus does not cover, the model generates a plausible-sounding citation to a non-existent section of a real policy document, and the response goes to a frontline agent who repeats it to a customer.

**Specialist-scope mitigation.** Retrieval grounding and a citation requirement in the prompt (from [mod-106](../mod-106-rag-as-a-workflow-step/README.md) and [mod-105](../mod-105-workflow-prompt-engineering/README.md)); [mod-108 chapter 05](../mod-108-workflow-observability-and-evaluation/05-goldset-regression-testing.md) goldset regression against known-answer cases; [mod-108 chapter 06](../mod-108-workflow-observability-and-evaluation/06-llm-as-judge-and-evaluation-rubrics.md) LLM-judge rubric with an explicit hallucination criterion.

**Deeper mitigation routed to** `ai-eval-engineer` for statistical measurement of hallucination rates at scale — calibrated judge panels, confidence intervals, stratified sampling by query type; `ai-risk-engineer` when the misinformation surface is safety-adjacent (health, legal, financial advice, and so on).

### LLM10 — Unbounded Consumption

Unbounded consumption is the risk that a workflow consumes more resources — tokens, requests, compute, dollars — than it was budgeted for, whether through a denial-of-wallet attack, a runaway agent loop, or a genuine traffic spike. The failure mode is operational first and security-relevant second: an attacker who can trigger unbounded consumption has a cheap availability attack.

**Typical workflow exposure.** An agent with a poorly bounded loop that re-invokes a web-search tool forty times on a confusing query; a public-facing form that lets any visitor fire off a chain-of-thought summarisation; a batch job that crashes in a retry loop against a rate-limited provider.

**Specialist-scope mitigation.** [Mod-107 chapter 06](../mod-107-agent-configuration-in-workflows/06-agent-bounds-and-tool-allowlists.md) max-step and max-cost bounds on every agent run; [mod-108 chapter 04](../mod-108-workflow-observability-and-evaluation/04-cost-attribution-and-gateway-integration.md) cost attribution per workflow and per tenant so an anomaly fires on the dashboard before the invoice arrives; gateway-tier rate limits on the model surface.

**Deeper mitigation routed to** `agent-platform-engineer` for shared-gateway rate limits, per-tenant quotas, and the budget-cutoff policy at the platform scope; `ai-infra-security` when the consumption attack is part of a broader denial-of-service posture on the workflow's public surface.

## The one-page awareness map template

The deliverable from Exercise 05 is a one-page Markdown table with one row per OWASP entry and five columns. The shape:

| Entry | Applies? | Exposure note | Specialist mitigation in place | Deeper mitigation routed to |
|---|---|---|---|---|
| LLM01 Prompt Injection | Yes | Agent step consumes retrieved wiki content, indirect injection surface | ch02 Layer 4 injection detection; mod-107 ch06 tool allowlist + HITL on `send_email` | `ai-risk-engineer` — red-team of retrieval-mediated injection |
| LLM02 Sensitive Information Disclosure | Yes | Customer messages contain PII; trace store retains prompt attributes | ch02 Layer 1 Presidio; ch03 do-not-log flag on `prompt.text`; prompt minimisation | `ai-infra-security` — platform DLP for exfiltration paths outside the workflow |
| LLM03 Supply Chain | Partial | All model calls through sanctioned gateway; custom pip steps disallowed | mod-108 ch04 gateway pin; pinned SDK versions; no ad-hoc pip | `ai-infra-security` — vendor SBOM review |
| LLM04 Data and Model Poisoning | Partial | Hosted models only (model surface LOW); RAG corpus is a shared wiki (retrieval surface MEDIUM) | ch03 minimisation; mod-106 retrieval provenance on every chunk | `rag-engineer` — corpus write-path controls and canary queries |
| LLM05 Improper Output Handling | Yes | Output renders in an internal web UI | ch02 Layer 3 schema validation; Layer 2 output moderation; contract with UI team on escaping | `ai-infra-security` — downstream XSS / CSP hardening |
| LLM06 Excessive Agency | Yes | Agent with 3 tools, one write-capable | mod-107 ch06 tool allowlist, max-steps=6, max-cost=$0.50; HITL on write tool | `ai-risk-engineer` — safety review before any 4th tool |
| LLM07 System Prompt Leakage | Yes | System prompt contains tool-use rules; no secrets | ch02 injection detection; discipline: no credentials, no load-bearing hidden rules | `ai-risk-engineer` — red-team only if sensitive routing later added |
| LLM08 Vector and Embedding Weaknesses | Yes | RAG against shared vector store; per-tenant filter wired | mod-106 provenance; metadata filter on tenant_id; store access control | `rag-engineer` — embedding-store tenant isolation review |
| LLM09 Misinformation | Yes | Policy-advice workflow, citation-sensitive | mod-105 citation requirement; mod-106 grounding; mod-108 ch05 goldset; ch06 judge hallucination criterion | `ai-eval-engineer` — statistical hallucination-rate measurement |
| LLM10 Unbounded Consumption | Yes | Public-facing intake; agent loop | mod-107 ch06 max-step / max-cost; mod-108 ch04 cost attribution + anomaly alert; gateway rate limit | `agent-platform-engineer` — gateway tenant quotas |

The map lives in the workflow repository alongside the chapter 05 governance-gate memo, the chapter 03 data-handling policy card, and the chapter 04 non-human-identity registration. Together they are the defensibility pack.

## Three entries most commonly missed by workflow specialists

**LLM02 Sensitive Information Disclosure via trace storage.** The chapter 02 guardrails catch the response. Specialists then forget that the prompt, the retrieved context, and the tool arguments are all written to span attributes on the trace, and the trace store retains them. A workflow that is response-clean can still be trace-leaky. The fix is a disciplined use of [chapter 03's](03-workflow-scope-data-handling.md) do-not-log flag on any attribute that MIGHT carry sensitive content, combined with [mod-108 chapter 02's](../mod-108-workflow-observability-and-evaluation/02-trace-attributes-and-span-schema.md) attribute-strip pass. When in doubt, log the length and the hash, not the payload.

**LLM06 Excessive Agency on tool additions.** The specialist ships an agent with two tools and runs the OWASP map once. Three weeks later a feature extension adds a third tool. Every new tool is a new LLM06 check — the walk is NOT a one-time artefact. The workflow's change log should include a "OWASP map re-walked" line on every PR that touches the tool allowlist, and the team should treat an unreviewed tool addition as a blocker, not a nit. Link back to [mod-107 chapter 06](../mod-107-agent-configuration-in-workflows/06-agent-bounds-and-tool-allowlists.md) for the bounds the agent already has, and add the extension's blast radius to the map before the extension ships.

**LLM07 System Prompt Leakage treated as pure prevention.** Specialists sometimes read LLM07 as "stop the prompt from leaking". The stronger posture is both prevention AND acceptance — assume the system prompt WILL eventually leak, and engineer so a leaked system prompt is not catastrophic. That means no credentials ever (they belong in [chapter 04](04-non-human-identity-and-secrets.md) vaults), no business rules whose secrecy is load-bearing (if the rule needs to be secret, it belongs in a sealed policy service the model calls into, not in the prompt). Leakage prevention via injection detection is the ceiling; leakage tolerance via discipline is the floor.

## What this chapter does NOT cover

- Deep exploit development on LLM endpoints — jailbreak chain construction, novel prompt-injection techniques, adversarial-ML attack development. That is `ai-risk-engineer` and pen-test scope, not workflow-specialist scope. The specialist RECOGNISES exposure and routes; the peer AUTHORS the attack campaign.
- Vulnerability research against model-provider APIs — bugs in the vendor's endpoint, their rate-limiting surface, their tokeniser, or their moderation API. This is joint `ai-risk-engineer` plus `ai-infra-security` scope, often with the vendor's own security team in the loop via a coordinated-disclosure process.
- Supply-chain attestation at vendor scope — SBOM collection, SOC 2 Type II review, DPA negotiation, and vendor risk management. The specialist VERIFIES that a sanctioned-vendor gateway is being used; `ai-infra-security` owns the attestation work that put the vendor on the sanctioned list in the first place.
- Statistical measurement of guardrail performance. The specialist installs guardrails and routes the measurement question to `ai-eval-engineer` — hallucination rates, false-positive rates on moderation, injection-detection recall.

## Chapter summary

- Chapter 05 was the regulatory routing lens; this chapter is the engineering-risk routing lens. Both run on the same workflow and both expect RECOGNISE-not-AUTHOR behaviour from the specialist.
- The OWASP Top 10 for LLM Applications is the industry's shared vocabulary for LLM security failure modes. The 2025 roster includes LLM01 Prompt Injection, LLM02 Sensitive Information Disclosure, LLM03 Supply Chain, LLM04 Data and Model Poisoning, LLM05 Improper Output Handling, LLM06 Excessive Agency, LLM07 System Prompt Leakage, LLM08 Vector and Embedding Weaknesses, LLM09 Misinformation, LLM10 Unbounded Consumption — confirm the exact roster at date of use because the list revises.
- For each entry the specialist produces a one-row answer: applies / does not apply, specialist-scope mitigation already in place (cited to a chapter), and peer the deeper mitigation routes to.
- The three entries specialists most often miss are LLM02 via trace storage, LLM06 on tool additions, and LLM07 when treated as pure prevention without the discipline of acceptance.
- The map is a living artefact — every new tool, data source, or downstream consumer triggers a re-walk.
- Peer routing targets: `ai-risk-engineer` on harm modelling, red-team, adversarial ML, high-stakes safety review; `ai-infra-security` on platform security, DLP infrastructure, supply-chain attestation; `agentic-ai-engineer` on agent-trajectory hardening; `rag-engineer` on retrieval-side injection and poisoning defence and embedding-store security; `ai-eval-engineer` on statistical measurement of guardrail performance; `agent-platform-engineer` on shared gateway rate limits and tenant quotas.
- Deliver the map alongside the chapter 03 data-handling policy card, the chapter 04 non-human-identity registration, and the chapter 05 governance-gate memo. Together they are the defensibility pack.
- Exercise 05 is this drill. [Chapter 07](07-lane-boundaries-ai-risk-engineer-and-ai-infra-security.md) names the two lane-boundary roles that pick up the deepest routing targets from this map and the handoff artefacts that compress their ramp-up time.
