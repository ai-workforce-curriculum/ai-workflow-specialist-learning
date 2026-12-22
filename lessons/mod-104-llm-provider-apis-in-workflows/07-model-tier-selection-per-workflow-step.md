# Model tier selection per workflow step

[Chapter 06](06-streaming-vs-request-response-in-workflow-steps.md) closed out the output-shape decisions. This chapter covers the single biggest cost lever in the module: *which model does each step actually need?* Every LLM step has three dials — cost, latency, quality — and the specialist tunes them by picking the smallest model tier that solves the step and composing steps so that the expensive tier only runs when it must.

This is where the workflow becomes defensible to a finance partner. A specialist who can explain per-step tier selection with a concrete cost table beats a specialist who shrugs and says "we used the big one because quality". It is also where `mod-108`'s telemetry and `mod-111`'s ROI work start paying dividends.

## Motivation: failure modes this chapter prevents

- **Running every step on the frontier model.** The specialist picks the biggest model licensed and never revisits it. Classification steps that would have been fine on a small/fast tier run on a reasoning tier; cost per invocation is 20-100× what it needed to be, and the sponsor eventually asks why the AI budget overran.
- **Running every step on the cheap model.** The opposite failure. The classifier and extractor are fine; the synthesis step produces plausible-but-wrong summaries. Quality regressions do not show up in the structural validator and only surface weeks later in `mod-108` evaluations.
- **Long-context as a stand-in for retrieval.** The specialist discovers a model with a very long context window and pastes the entire knowledge base into the prompt on every call. Cost per step balloons; the real problem was that retrieval was broken. Retrieval is `mod-106`'s subject; the long context here is the wrong fix.
- **Reasoning-tier models on non-reasoning jobs.** The specialist sees that reasoning-tier models score higher on benchmarks and reaches for them for every step, including classification and extraction. Reasoning tiers spend tokens on hidden chain-of-thought; the classifier does not benefit, and the extra tokens are pure spend.
- **Static tier choice on a dynamic workload.** The specialist picks a tier for the step and never revisits it. The provider ships a better-and-cheaper small-tier model; the specialist's workflow keeps running on last year's choice because there is no process for tier review.

## The four dimensions the specialist trades off

Every tier choice is a point on four axes:

1. **Reasoning vs. non-reasoning.** Reasoning-tier models spend additional tokens generating hidden chain-of-thought before producing visible output. OpenAI has historically exposed them as a separate family (the o-series: `o1`, `o3`, `o4-mini`) and more recently as a `reasoning_effort` parameter on main models; Anthropic exposes extended thinking as a per-request `budget_tokens` setting on Claude models; Gemini exposes "thinking" variants alongside standard models. Reasoning-tier calls are slower (seconds-to-tens-of-seconds) and more expensive (per-token pricing is higher AND they produce more tokens). In return they are materially better at planning, decomposition, multi-step logic, and problems with hidden structure. Non-reasoning models answer directly; they are faster and cheaper. The specialist confirms the current naming and exposure (separate model id vs. flag on a standard model) against each provider's pricing/API page.
2. **Context size.** Small-context models (a few thousand to ~128k tokens) are cheaper per call but cap the amount of prompt and retrieved context you can ship. Large-context models (hundreds of thousands to millions of tokens) handle long documents but cost proportionally more per call. A small-context model with disciplined retrieval beats a large-context model with sloppy retrieval on both cost and quality.
3. **Cost tier.** Every provider has a family with at least three tiers — frontier / mid / small — at different price points. Pricing figures move frequently; always verify at the provider's current pricing page and mark in a cost table with `needs-research` when quoting.
4. **Latency.** Small and mid-tier non-reasoning models typically reply in sub-second-to-low-single-digit-seconds. Reasoning-tier models take tens of seconds. Large-batch calls add queue time. The workflow step's step-level timeout (chapter 06) and the sponsor's UX expectation both constrain the latency budget.

The four dimensions compose. A reasoning-tier large-context model is the most expensive and slowest option; a non-reasoning small-tier small-context model is the cheapest and fastest. Most workflow steps live in the mid of this matrix.

## The per-step framework

The specialist decomposes the workflow into its LLM-bearing steps and asks of each: *what is this step's job?*

| Step job | Default tier |
|---|---|
| Classification (a small set of labels) | Small, non-reasoning |
| Extraction (a few named fields from text) | Small-to-mid, non-reasoning |
| Reformatting / normalisation | Small, non-reasoning |
| Summarisation (short paragraph from a short-to-mid input) | Mid, non-reasoning |
| Synthesis (combining multiple inputs into a new artefact) | Mid-to-frontier, non-reasoning |
| Planning (what steps to take, in what order) | Reasoning tier |
| Multi-hop reasoning (combining facts across retrieved documents) | Reasoning tier or mid with good retrieval |
| Drafting human-visible writing | Mid or mid-to-frontier |
| Tool arguments (chapter 04) | Small-to-mid |
| Repair step (chapter 05) | Same tier as the step whose output it repairs |

These are starting points, not rules. The specialist tunes based on actual quality measurements from `mod-108`. A classifier that hits 95% accuracy on a small tier does not need the mid tier; a synthesis step whose outputs the business rejects needs either a better prompt (`mod-105`), better retrieval (`mod-106`), or a bigger tier.

## The cheap-then-escalate composition pattern

The real cost lever is not just per-step tier choice — it is composing steps so the expensive tier runs only on the cases that need it.

Three patterns:

### Cheap classifier gates expensive synthesis

The small-tier classifier runs on every incoming item. The mid-tier synthesis step runs only on items the classifier flagged. If the classifier flags 20% of items, you spend 20% of the frontier-tier cost compared to running synthesis on everything. The shape:

```
input → [small-tier classifier] →── flagged? ──yes──→ [mid-tier synthesis] → output
                                           │
                                           no
                                           │
                                           ▼
                                      [skip / log only]
```

### Small model drafts; large model verifies

The small-tier model drafts an answer; the frontier-tier model is given the draft and asked only "is this right, and if not, what is wrong?". Verification is a shorter and more focused task than generation — it costs less and is often reliable at a smaller tier than full generation would need. The shape:

```
input → [small-tier draft] → [frontier verify] →── ok? ──yes──→ output
                                            │
                                            no
                                            │
                                            ▼
                                       [frontier redo]
```

### Reasoning plans; mid-tier executes

A reasoning-tier model generates a plan — a list of steps the workflow will take. The plan feeds a series of non-reasoning mid-tier steps that execute each plan step in parallel. The expensive reasoning cost is paid once per workflow run; the executed-step cost is amortised across the plan.

This pattern crosses toward agent design; keep an eye on the boundary to `mod-107`. If the plan is dynamic — the plan step's output changes the shape of the workflow — you are in agent-loop territory.

## The cost table

The specialist's working artefact is a per-step cost table. One row per LLM step; one artefact per workflow. Live-maintained once the workflow is deployed by subscribing to `mod-108`'s token telemetry.

Suggested columns:

| step name | intent | chosen model id | avg in tokens | avg out tokens | calls/day | $/day | latency target | rationale |
|---|---|---|---|---|---|---|---|---|
| classify_ticket | classify | `<small-tier>` <!-- needs-research --> | 300 | 20 | 1,500 | <!-- needs-research --> | < 2s p95 | Three-way categorical; small tier is fine. |
| extract_header | extract | `<mid-tier>` <!-- needs-research --> | 1,200 | 150 | 1,500 | <!-- needs-research --> | < 4s p95 | Multi-field extraction with strict schema; mid tier matches observed quality. |
| draft_exception_summary | draft | `<mid-tier>` or `<reasoning>` <!-- needs-research --> | 1,500 | 400 | 60 (volume × 4% exception) | <!-- needs-research --> | < 15s p95 | Written for humans; escalates to reasoning only on low-confidence exceptions (see below). |

Three rules for the cost table:

1. **Never assert a price you have not verified.** Insert a `needs-research` marker if the figure is cold. Pricing moves.
2. **Compute at expected volume and again at 10× volume.** The ordering of steps by cost often changes at 10× — a cheap step with huge volume can dominate a frontier-tier step with trivial volume.
3. **Include a rationale column.** One sentence per row. "Three-way categorical, small tier works" ages better than a bare model id.

## The escalation rule

In a cheap-then-escalate composition, the escalation decision is itself a design artefact. The specialist writes it as a single, machine-checkable predicate attached to a specific upstream signal:

- `extract.confidence < 0.7` → escalate the downstream draft step to reasoning tier.
- `classifier.priority == "high"` → escalate the downstream draft step to a frontier tier.
- `tool_result.contains_unresolved_entity == true` → escalate to a reasoning tier for a second pass.

Writing the predicate explicitly in the workflow (not implicit in a prompt) gives the specialist two things: an auditable decision the sponsor can review, and a knob they can tune when quality or cost drifts.

## Decision heuristics (that do not expire)

Specific model names and prices expire quickly; these heuristics do not:

- **Start on the smallest tier that could plausibly work. Measure. Escalate deliberately.** The default is "small until proven insufficient", not "big to be safe".
- **A reasoning tier on a non-reasoning job is wasted spend.** If the step is classification, extraction, or reformatting, do not reach for reasoning.
- **Fixed-schema structured output usually works on mid tiers.** Chapter 05's schema-enforced output does not need the biggest model.
- **Long-context is the wrong answer when the real problem is retrieval.** Before raising context size to fit more documents, fix the retrieval step upstream (`mod-106`).
- **The specialist revisits tier choice when the provider ships new models.** Set a review cadence in the workflow's README — quarterly is reasonable.
- **Verify the escalation actually helps.** It is possible to compose steps that *look* like the cheap-then-escalate pattern but where the escalation triggers so often that the composition saves nothing. `mod-108`'s per-step metrics show this; use them.

## Observability hook (previewing `mod-108`)

The cost table is a live artefact once the workflow is running. `mod-108` instruments:

- Per-step token counts (input, output, cached).
- Per-step latency percentiles.
- Per-step repair-attempt rate (from chapter 05).
- Per-step model id (useful when the specialist A/B tests tiers).

The actual cost figures replace the estimated ones in the cost table; the escalation rule's trigger rate shows whether the composition is paying off. `mod-111` turns this into the ROI story the sponsor sees — but it starts here, with per-step tier decisions and a table.

## Worked example — three-step document intake

Scenario (reused from `mod-102`'s vendor-invoice intake and sized for 300 invoices/business day):

**Step 1 — `classify_invoice_type`.**
- Job: assign the invoice to a known category (`capex`, `opex`, `services`, `other`).
- Tier: small / non-reasoning. Three-way-plus-other classification.
- Latency target: < 2s.
- Cost row (estimates): 300 in / 10 out tokens × 300/day. Pricing TBD at time of use — look up current per-token list price for the chosen small-tier model before quoting a $/day figure.

**Step 2 — `extract_header`.**
- Job: pull vendor_name, invoice_number, invoice_date, total_amount, currency with a strict schema (chapter 05).
- Tier: mid / non-reasoning. Multi-field extraction benefits from a stronger model than classification but does not need reasoning.
- Latency target: < 4s.
- Cost row: 1,200 in / 150 out tokens × 300/day; pricing to be filled in from the chosen mid-tier model's current list price.

**Step 3 — `draft_exception_summary`.**
- Job: when extraction confidence is low or the vendor is not in the master (`mod-102`'s exception path), draft a short human-readable summary for the AP analyst's queue.
- Tier: mid by default; escalate to reasoning tier when `extract.confidence < 0.7`.
- Latency target: < 15s.
- Volume: ~4% of invoices hit the exception path -> ~12/day. Of those, ~25% are low-confidence -> ~3/day on reasoning tier.
- Cost row: 1,500 in / 400 out tokens × 12/day on mid tier; same tokens × 3/day on reasoning tier. Pricing on both lines to be filled in from the current list prices of the chosen mid-tier and reasoning-tier models.

Reading the composition:

- 300/day on small tier for classification.
- 300/day on mid tier for extraction.
- 12/day on mid tier for exception draft.
- 3/day on reasoning tier for the hardest exceptions.

At 300 invoices/day, even if each step's per-unit cost is uncertain, the specialist can state with confidence that the reasoning-tier spend is a rounding error against the classifier and extractor spend. At 3,000/day, the ratios hold and the dominant cost driver is still the small-tier classifier (because volume) — a result that is non-obvious from looking at per-call pricing alone, and exactly why the 10× row matters.

## Chapter summary

- Every LLM step has three dials: cost, latency, quality. Model tier is the main lever.
- Four dimensions matter: reasoning vs. non-reasoning, context size, cost tier, latency. They compose; most workflow steps live in the middle of the matrix.
- Pick the smallest tier that solves the step. Classification and extraction almost always land on small or mid non-reasoning tiers; synthesis on mid or mid-to-frontier; planning and multi-hop reasoning on reasoning tiers.
- Three composition patterns multiply the savings: cheap classifier gates expensive synthesis; small model drafts and large model verifies; reasoning plans and mid-tier executes.
- Keep a per-step cost table. Mark every price figure `needs-research`. Compute at expected volume and 10× volume. Include a rationale column.
- Make the escalation rule an explicit, machine-checkable predicate the sponsor can audit.
- Long-context is almost never the right fix for a retrieval problem (`mod-106`). Reasoning-tier is almost never the right fix for a prompt problem (`mod-105`).
- The cost table is a live artefact once the workflow runs; `mod-108` fills in the real numbers and `mod-111` turns them into the ROI story.
- Vendor-neutral routing ([chapter 08](08-vendor-neutral-routing-portkey-litellm-openrouter.md)) does not pick the tier — it routes the chosen tier across providers for fail-over, cost-shopping, and policy.

Next: [chapter 08](08-vendor-neutral-routing-portkey-litellm-openrouter.md) covers Portkey, LiteLLM, and OpenRouter — the routers that sit in front of the providers and turn the tier choice into a configuration decision.
