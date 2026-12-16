# Workflow-scope data handling — minimisation, residency, retention, do-not-log, and platform DLP

[Chapter 02](02-input-and-output-guardrail-layer.md) installed the runtime guardrail stack — Presidio on the way in, moderation and Llama Guard on untrusted input and open-ended output, Guardrails AI or a plain JSON Schema validator on structured output, and a prompt-injection detector on any text that crossed an untrusted boundary. Those guardrails are the enforcement surface; they fire at request time and emit trip events onto the trace from [mod-108](../mod-108-workflow-observability-and-evaluation). What they are NOT is the policy. A Presidio pipeline that redacts credit-card numbers only runs because someone signed off that credit-card numbers are not allowed into the prompt and that the redacted payload is what the trace store should see. Chapter 03 is that layer — the artefact the specialist commits alongside the workflow (a data-handling policy card) and the four knobs (minimisation, residency, retention, do-not-log) plus one platform question (does the organisation's native DLP already cover this surface?) that the card encodes. The chapter-02 guardrails READ the card to decide what to redact, what to log, what to fail closed on, and where to route the request.

The policy card is signed with three partners, and the signatures matter because each catches a different class of mistake. The **data owner** — the business stakeholder accountable for the data — signs for the business use: is the classification correct, are the in-scope PII categories the ones the customer base actually contains, is the retention window operationally defensible? The **security partner** — an application-security or data-protection engineer, not the deep platform-security role from [chapter 07](07-lane-boundaries-ai-risk-engineer-and-ai-infra-security.md) — signs for the control plane: is the trace store hardened, is the secret store vault-backed, does the residency pin match the identity-provider region? The **legal or compliance partner** — privacy counsel, a compliance analyst, or an `ai-governance-analyst` from [chapter 05](05-governance-gate-recognition-and-routing.md) — signs for the regulatory surface: is the cross-border flow annotated, does the provider have the right DPA, does this workflow trip an impact-assessment threshold? The specialist authors the card and chairs the conversation; the three partners sign.

## The data-handling policy card — the artefact

The card is a short YAML file, committed alongside the workflow graph, the prompt files, and the eval set. It is the source of truth the chapter-02 guardrails read at boot, the file the chapter-05 governance-gate review opens first, and the artefact the data owner points at when customer-success asks "what are we allowed to send to this workflow?". A sign-off date and a next-review date ensure a stale card raises a review ticket before the regulator does. A representative card for a confidential-tier customer-support draft workflow looks like this.

```yaml
# workflow-support-draft/policy-card.yaml
workflow_id: wf.support.draft.v3
data_classification: confidential         # public | internal | confidential | restricted
pii_categories_in_scope:
  - PERSON
  - EMAIL_ADDRESS
  - PHONE_NUMBER
  - CUSTOMER_ACCOUNT_ID
provider_region:
  vendor: azure_openai
  region: sweden_central                  # EU pin; matches customer base
trace_retention_days: 30                  # LangSmith workspace; see mod-108 ch.02
hitl_review_retention_days: 365           # regulatory-driven; see mod-108 ch.07
do_not_log_sensitive_content: true        # original PII never logged; redacted only
cross_border_flow: false
cross_border_destinations: []
dlp_coverage: workflow_scope              # platform_native | workflow_scope | none
data_owner: support-ops-director@acme.example
security_partner: appsec-review@acme.example
legal_partner: privacy-counsel@acme.example
sign_off_date: 2026-10-14
next_review_date: 2027-10-14
```

The card is not decoration. The chapter-02 guardrails load it at boot and branch on it: `pii_categories_in_scope` is the Presidio entity list; `do_not_log_sensitive_content` gates the trace-span attribute stripper; `provider_region` pins the gateway route from [mod-108 chapter 04](../mod-108-workflow-observability-and-evaluation/04-cost-attribution-through-the-gateway-tier.md); `trace_retention_days` is what the trace store is configured to enforce. A workflow whose code says "EU pin" and whose card says `region: us_east_2` is a workflow that will not boot. Fail-closed on policy-code drift is the whole point of committing the card.

## Knob 1 — Data minimisation

The classic failure mode is a prompt template that reaches for a whole object when it needed two fields. A support-draft workflow is wired to the CRM, the engineer pulls the full customer record because "the model might need the context", and the next thing LangSmith is logging is a span whose input attribute contains the customer's full address, date of birth, payment-method last four, support-case history, open-invoice amounts, and internal risk flags — on every invocation, retained for thirty days. The model used the customer's name and their account tier. The rest of the record is pure liability.

Minimisation is the discipline that a field not referenced by the prompt template does not go into the prompt. The rule is mechanical: open the prompt, list the variables it interpolates, project the source record down to exactly those keys, and pass the projection. The Format slot techniques from [mod-105](../mod-105-workflow-prompt-engineering) make this painless because the template already names its slots.

```python
# Before — unredacted. Entire CRM record pasted into the prompt.
customer = crm.get_customer(customer_id)
prompt = draft_template.format(customer=customer)      # customer has 40+ fields
response = llm.invoke(prompt)
```

```python
# After — minimised. Project the record down to exactly what the prompt reads.
customer = crm.get_customer(customer_id)
prompt_input = {
    "name": customer["display_name"],
    "account_tier": customer["account_tier"],
}
prompt = draft_template.format(**prompt_input)
response = llm.invoke(prompt)
```

The minimised version has a second-order benefit beyond the privacy one. The span attributes the chapter-02 trace captures now contain two fields instead of forty, so the retention window on the trace store matters less and the incident-review path the operator from [mod-108 chapter 02](../mod-108-workflow-observability-and-evaluation/02-trace-instrumentation-langsmith-langfuse-phoenix-weave.md) walks is shorter. Catalogue the prompt variables in the card's review and treat any field present in the source object but absent from the prompt as a bug.

## Knob 2 — Data residency

Residency is the choice of where, physically, the provider's inference call happens, the trace of that inference is written, and the secret used to authenticate it lives. It is a decision tree with three branches the specialist walks on every new workflow.

The first branch is personal-data jurisdiction. If the workflow processes personal data of EU data subjects, the provider endpoint MUST pin to an EU region. Azure OpenAI exposes Sweden Central and France Central as EU-resident deployments; AWS Bedrock exposes `eu-central-1` (Frankfurt) and `eu-west-1` (Ireland); Vertex AI exposes `europe-west1` (Belgium) and `europe-west4` (Netherlands) among its [generative-AI locations](https://cloud.google.com/vertex-ai/docs/general/locations). Pinning the vendor is necessary but not sufficient. The trace store writing those spans, the HITL review store holding the samples from [mod-108 chapter 07](../mod-108-workflow-observability-and-evaluation/07-human-in-the-loop-sampling-for-high-stakes.md), and the secret store holding the provider credential ALL have to pin to the same region class. A workflow that routes inference to `eu-central-1` and streams its traces to a US-hosted LangSmith workspace has broken residency. The weak link is the one the auditor finds first.

The second branch is regulated-industry data. US healthcare data covered by HIPAA requires the provider to sign a Business Associate Agreement; Azure OpenAI, AWS Bedrock, and Vertex AI each offer [BAA coverage](https://aws.amazon.com/compliance/hipaa-eligible-services-reference/) as a procurement artefact, so the signature has to be in place before the workflow processes PHI. Financial-services, government, and data-localisation jurisdictions each have their own analogues. The specialist does not interpret the statute — the legal partner's seat — but DOES own the question "is the right agreement in place with the right vendor at the right region before this workflow ships?" and answers it on the card.

The third branch is cross-border flow. Even when the workflow pins to one region, a downstream component may re-export. A workflow pinned to `europe-west1` whose moderation call goes to OpenAI's US endpoint has an EU → US flow on every invocation. The card's `cross_border_flow` boolean and `cross_border_destinations` list record this; a `true` routes the card into [chapter 05](05-governance-gate-recognition-and-routing.md)'s review before the workflow goes live.

The table below is the specialist's one-page residency lookup. Treat the regions as starting points; the authoritative list for the week the workflow ships comes from the provider's own residency documentation.

| Provider | EU regions (common) | US regions (common) | Notes |
|---|---|---|---|
| Azure OpenAI | Sweden Central, France Central | East US, East US 2 | [BAA](https://learn.microsoft.com/en-us/azure/compliance/offerings/offering-hipaa-us) available for HIPAA workloads |
| AWS Bedrock | `eu-central-1`, `eu-west-1` | `us-east-1`, `us-west-2` | BAA available; [region-by-region](https://docs.aws.amazon.com/bedrock/latest/userguide/models-region-compatibility.html) model availability varies |
| Vertex AI | [`europe-west1`, `europe-west4`](https://cloud.google.com/vertex-ai/docs/general/locations) | `us-central1`, `us-east4` | BAA available via Google Cloud |
| OpenAI (first-party) | [EU data residency](https://openai.com/index/introducing-data-residency-in-europe/) programme on supported tiers | US default | Data-processing agreement is procurement-side; confirm on current tier |
| Anthropic | [Regional routing](https://docs.anthropic.com/en/docs/build-with-claude/data-residency) varies by plan | US default | Confirm DPA and regional coverage on current plan |

## Knob 3 — Retention policies

Retention is three clocks, not one. Running all three on "the platform default" is a defensible choice exactly once — the first review — and a red flag after that.

The first clock is the **trace store** — the LangSmith, Langfuse, or Phoenix workspace from [mod-108 chapter 02](../mod-108-workflow-observability-and-evaluation/02-trace-instrumentation-langsmith-langfuse-phoenix-weave.md). Defaults vary by product and plan — LangSmith Plus starts at a fourteen-day window with paid extended tiers, [Langfuse Cloud](https://langfuse.com/faq/all/data-retention-per-organization) ranges from thirty days on the free tier to years on paid plans with a configurable floor, and self-hosted Phoenix defaults to unlimited unless you set `PHOENIX_DEFAULT_RETENTION_POLICY_DAYS` — so specialists pick a window on the order of weeks that matches the typical incident-review cycle without leaving an auditor reading last year's prompts. Restricted-classification workflows tighten to seven days on the operator-facing plane, with a separately-retained minimised audit tier (redacted inputs, model identity, outcome flags) on a longer clock.

The second clock is the **HITL review record** from [mod-108 chapter 07](../mod-108-workflow-observability-and-evaluation/07-human-in-the-loop-sampling-for-high-stakes.md). HITL reviews are retained longer than operator traces because they are the audit material — "did a human sign off on this draft?" is a question the regulator asks eighteen months after the fact. Three hundred and sixty five days is a common default; regulated surfaces push it to seven years. The card's `hitl_review_retention_days` is the business-defensible number, bounded above by the classification tier and the legal partner's reading of the applicable statute.

The third clock is the **gateway cost ledger** from [mod-108 chapter 04](../mod-108-workflow-observability-and-evaluation/04-cost-attribution-through-the-gateway-tier.md). Portkey, Helicone, LiteLLM Proxy, or a provider's own metering endpoint record request-level cost, token counts, latency, and routing tags. The ledger retains metadata only — `workflow_id`, `team_id`, `user_id`, model identity, token counts, cost. The window is shorter (ninety days for operational cost, a monthly aggregate for finance) because per-request detail is low-value after the invoice reconciles. A gateway that logs full prompts has turned itself into a second trace store and inherits the first's retention problem.

Signals that the default retention is wrong, worth catching before the auditor does:

- The incident-review window exceeded retention. The stakeholder reports an issue thirty-five days after the fact and the trace is already gone.
- The auditor asked for records beyond retention. The thirty-day window does not satisfy the request; either HITL review covers it, the audit tier does, or retention has to extend.
- A deletion request landed and the specialist cannot verify erasure across the trace store, HITL review store, and gateway ledger. GDPR-style deletion rights apply to all three, not just the primary system of record.

## Knob 4 — Do-not-log sensitive content

The `do_not_log_sensitive_content` flag is a single boolean on the card that the chapter-02 guardrails read. When the flag is true, Presidio runs its detection pass and the span attribute written to the trace contains the REDACTED payload, never the original; moderation (OpenAI Moderation, Llama Guard) still runs but the trace logs the category score and verdict, not the raw text; Guardrails AI or the JSON-schema validator still validates but a failure is logged as the validator name and a boolean pass/fail, not the offending field's content. The flag does not disable the guardrails — enforcement runs regardless — it gates what the trace surface SEES from the enforcement.

A span-attribute stripper that honours the flag is small and specific. Write it once, bind it to the trace client, forget it exists.

```python
# trace_stripper.py
SENSITIVE_ATTRS = {
    "gen_ai.prompt",
    "gen_ai.completion",
    "workflow.input",
    "workflow.output",
    "guardrail.failing_field_value",
}

def strip_sensitive(span_attributes: dict, policy: dict) -> dict:
    """Return a copy of span_attributes with sensitive fields stripped
    when the policy card sets do_not_log_sensitive_content=True.
    Redacted/minimised attributes (already-redacted PII, category scores,
    validator names, boolean flags) are retained; raw payloads are not."""
    if not policy.get("do_not_log_sensitive_content", False):
        return span_attributes
    cleaned = {}
    for key, value in span_attributes.items():
        if key in SENSITIVE_ATTRS:
            cleaned[key] = "<redacted:do_not_log>"
        else:
            cleaned[key] = value
    return cleaned
```

The stripper runs on every span before export. The trace stays diagnosable — span structure, latencies, token counts, tool-call names, guardrail verdicts all remain — and the sensitive payload never crosses the trace-store boundary. A workflow that claims `do_not_log_sensitive_content: true` and whose LangSmith workspace nonetheless shows a raw prompt is a card-code drift bug worth catching in exercise 02.

## When the platform's native DLP covers it

For some workflows the organisation already owns a tenant-wide data-handling plane. Recognising when platform-native DLP covers the surface is as much of a skill as building controls from scratch, because duplicate controls add cost, latency, trace clutter, and age at a different cadence to the real control plane.

[**Microsoft Purview DSPM for AI**](https://learn.microsoft.com/en-us/purview/ai-m365-copilot) — the AI-specific posture-management and policy surface inside Microsoft Purview — applies at the Microsoft 365 and Copilot Studio tenant scope. A workflow built inside M365 Copilot Studio inherits the tenant's Purview classifications, sensitivity labels, and DLP policies without the specialist wiring Presidio or Guardrails AI inside the Copilot graph. The data-owner conversation becomes "which sensitivity labels apply to the data this workflow reads, and are the tenant's DLP policies configured to cover the AI surface?". The answer lives in the Purview admin console, not the workflow repository.

**Zscaler GenAI Protection** — the AI controls inside Zscaler Internet Access — applies at the network egress tier. It catches generative-AI usage from browser sessions and any egress that routes through the Zscaler plane, inspects prompts, redacts or blocks on policy. Netskope AI and Palo Alto Prisma AI (within Prisma SASE) provide similar egress-tier controls. The common pattern is "employee pastes a confidential document into ChatGPT or Claude in a browser"; the egress tier is the right place to catch that because the traffic crosses the network perimeter and there is no workflow-scope code to install guardrails into.

The specialist's checklist is short and the first question routes the rest.

- Where does the workflow run — inside a tenant-managed productivity platform (M365 Copilot, Google Workspace AI, a vendor's embedded assistant) or on engineering-owned infrastructure (a Python service, a LangGraph graph, a standalone agent)? Tenant-managed productivity typically inherits tenant DLP; engineering-owned infrastructure does not without explicit wiring.
- Does the tenant DLP policy apply to this surface? Confirm with the security partner. A Purview policy that covers OneDrive and Outlook does not automatically cover a Copilot Studio agent calling a custom connector; a Zscaler policy that covers browser traffic does not cover a server-side Python workflow bypassing the egress tier.
- If the platform DLP covers the surface, does the workflow still need its own guardrails? Usually yes; the burden shifts. The tenant catches egress — "did this data cross the network boundary with the wrong sensitivity label?" — and the workflow catches input and output inside its own boundary — "did the model see a payload that minimisation should have stripped?". The card's `dlp_coverage` field names which regime the workflow sits under; chapter-02 guardrails are scoped accordingly. `platform_native` runs a thinner stack; `workflow_scope` runs the full one; `none` is a signal the data owner is told about in plain terms.

## The sign-off conversation with the data owner

The policy card is the prop and the conversation is short. The specialist opens with the classification and in-scope PII ("confidential; name, email, phone, account ID"), names the four knobs ("minimised to two fields on the prompt, pinned to Azure OpenAI Sweden Central because the customer base is EU, trace retention thirty days with a 365-day HITL review tier, do-not-log on so the trace sees redacted payloads only"), names the DLP coverage ("workflow scope — the tenant Purview policy does not extend to this surface"), and walks the residency rationale ("EU customer base, legal partner signed off on the EU pin, no cross-border flow because the moderation call is also EU-resident"). Retention windows get one sentence of justification per clock so the next specialist, a year later, can reconstruct the reasoning. The three partners sign, the card gets the sign-off date, and the next-review date goes on the team's calendar.

## What this chapter does NOT cover

Three adjacent surfaces are explicitly out of lane. Deep legal interpretation of the applicable statute — regulatory article mapping, state AI-decision law reading, sector-specific regulation — is `ai-governance-analyst`'s seat (lower, level 15, AI Governance), and for the harder calls, external legal counsel. The specialist authors the card and flags the triggers; the legal partner interprets. Platform-wide DLP infrastructure selection — "should the organisation buy Purview or Zscaler, and how is the tenant configured?" — is `ai-infra-security`'s seat (level 35, AI Infrastructure), scoped in [chapter 07](07-lane-boundaries-ai-risk-engineer-and-ai-infra-security.md). Harm modelling driven by the classification — "given this workflow handles restricted data and produces protected-class decisions, what is the harm surface and the red-team plan?" — is `ai-risk-engineer`'s seat (peer, level 25, AI Governance), also scoped in chapter 07. Chapter 05 is the routing table that recognises when a card's contents trip one of those handoffs.

## Chapter summary

- The data-handling policy card encodes the four workflow-scope knobs (minimisation, residency, retention, do-not-log) plus the platform-DLP question. It is committed alongside the workflow and read by the chapter-02 guardrails at boot.
- The card is signed by three partners: the data owner for business use, the security partner for the control plane, the legal or compliance partner for the regulatory surface. The specialist authors and chairs; the three sign.
- Minimisation is the mechanical rule that a field not referenced by the prompt template does not go into the prompt. It shortens every downstream surface — prompt, trace, retention, deletion.
- Residency is a three-branch decision: personal-data jurisdiction pins the provider region, regulated-industry data requires the right agreement (BAA, DPA), cross-border flow is annotated on the card because it routes into chapter 05's governance-gate review.
- Retention is three clocks — trace store (default thirty days), HITL review store (longer, regulatory-driven), gateway cost ledger (shorter, metadata only). Setting all three on "platform default" is defensible exactly once.
- `do_not_log_sensitive_content` is a per-workflow boolean: when true, redacted payloads reach the trace but original PII does not, moderation logs scores not text, schema failures log validator names not field values. A small span-attribute stripper enforces it.
- Platform-native DLP (Microsoft Purview for AI at the M365 tenant scope; Zscaler GenAI, Netskope AI, Palo Alto Prisma AI at the egress tier) can cover the surface when the workflow runs inside a tenant-managed productivity platform. Set `dlp_coverage` correctly; run a thinner chapter-02 stack when the tenant does the work.
- The specialist does NOT interpret statutes, does NOT select platform DLP infrastructure, and does NOT model harms. Those handoffs land with `ai-governance-analyst`, `ai-infra-security`, and `ai-risk-engineer`; chapter 05 is the routing table.
