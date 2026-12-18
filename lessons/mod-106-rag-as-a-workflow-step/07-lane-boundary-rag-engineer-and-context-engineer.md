# Lane boundary — `rag-engineer` and `context-engineer`

Chapters 01 through 06 built an applied knowledge workflow — stakeholder-readable five-stage chain, store chosen against the enterprise constraint set, ingestion wired through platform connectors with permission context preserved, the four tuning knobs defended with trade-off paragraphs, and an Answer stage that cites every claim and routes to an explicit no-answer fallback. That is the scope the specialist owns. This final chapter names what the specialist does NOT own: the two peer-level-30 roles — `rag-engineer` and `context-engineer` — that pick up when the retrieval problem or the context-strategy problem is deeper than this altitude can carry, the signals that tell the specialist a handoff is due, and the artefacts the specialist delivers into that handoff conversation.

The chapter exists because the pull toward "just one more tuning iteration" is strong. Every retrieval failure feels like a prompt tweak away. The specialist's role at level 25 is to recognise when it is not, cite the peer role that is, and hand off cleanly.

## Why the boundaries matter for a specialist at this level specifically

Three reasons the boundary conversation is sharper at level 25 than it is one level up or down.

- **Retrieval numbers invite over-reach.** The feedback loop is seductive — try a chunk size, see a recall number, try another. A level-25 specialist who has read a paper on re-rankers at the weekend is tempted to stand one up on Monday. The failure mode is not a bad re-ranker; it is the slow drift of the role's output from "a defensible workflow" to "a half-built retrieval-engineering project without the harness or the review a real retrieval project would get".
- **The lane boundary is also the hiring boundary.** The organisation has (or does not have) a `rag-engineer` role, and (or does not have) a `context-engineer` role. The specialist's handoff names a role, not a person. If the role is unfilled, the specialist's handoff memo is also a hiring case. "We hit the limit of the applied-workflow lane on this surface; here is the handoff artefact and here is what the role we are handing to actually does" is a conversation the organisation benefits from the specialist having.
- **Observability inherits the boundary.** [`mod-108`](../mod-108-workflow-observability-and-evaluation) is going to trace retrieval quality, citation rate, and no-answer rate. The threshold at which those numbers trigger a `rag-engineer` conversation is set in this chapter and referenced from the observability module.

## `rag-engineer` — peer at level 30, AI Engineering family

The peer-level role whose work starts where this module stops. Roughly, the specialist tunes four stock knobs (chapter 05) within the stock range on stock stores (chapter 03); `rag-engineer` picks up when the retrieval problem is deeper than the stock-knob tuning solves.

### What the `rag-engineer` lane owns

- **Retrieval evaluation harness.** A labelled set of representative queries (with the right answers' chunk IDs, or with the known-correct answers) plus an evaluator that computes recall@k, MRR, and NDCG over the retrieval pipeline. Standing this up is `rag-engineer` work; running one the organisation has already stood up is something the specialist can consume.
- **Chunk-size sweep.** Re-embedding the corpus at several chunk sizes and overlaps, measuring retrieval quality against the harness, picking the best. The experiment plus its reproducibility artefacts.
- **Embedding-model A/B.** Same shape — re-embed at a candidate embedding model, measure against the harness, decide. Includes negotiating the vector-store re-index.
- **Hybrid dense + sparse retrieval score fusion.** Tuning the combination of BM25 / sparse scores and dense scores on stores that support it (Elasticsearch / OpenSearch, Weaviate, Azure AI Search, Pinecone — which supports single-index sparse + dense hybrid on its vector-index surface and offers reciprocal-rank fusion between dense-vector and sparse-vector fields on its newer document-index surface). Picking the combination weights, tuning the threshold, A/B-ing against pure dense.
- **Cross-encoder re-ranking.** Standing up a re-ranker on top of the first-pass retrieval (stock models like [Cohere Rerank](https://docs.cohere.com/docs/rerank-overview), [Voyage Rerank](https://docs.voyageai.com/docs/reranker), [Jina Reranker](https://jina.ai/reranker/), BGE Reranker, or self-hosted equivalents). Deciding how many first-pass hits to re-rank, how to blend scores, latency and cost budget.
- **ANN index parameter tuning.** HNSW `M` / `efConstruction` / `efSearch`, IVF `nlist` / `nprobe`, scalar-quantisation and product-quantisation choices past the vendor defaults. Measuring the precision / recall / latency / memory trade-off.
- **Custom embedding fine-tune on in-domain data.** Firmly outside the specialist's lane. Includes building the training set, choosing the fine-tune target (contrastive pairs vs triplets), running the training, benchmarking against the base model, and the ongoing re-fine-tune cycle as the corpus drifts.
- **Retrieval-grounded evaluation (faithfulness, groundedness, citation-coverage) harness.** Standing up a framework like [RAGAS](https://docs.ragas.io/) (faithfulness = share of response claims supported by retrieved context), [TruLens](https://www.trulens.org/) (groundedness as part of the RAG triad: context relevance / groundedness / answer relevance), or a bespoke LLM-as-judge pipeline that measures whether the Answer stage's claims are actually grounded in the cited chunks.
- **Query transformation and multi-hop retrieval.** Query rewriting (expand abbreviations, rewrite ambiguous questions to multiple candidate questions), HyDE (hypothetical document embedding), multi-hop retrieval chains that retrieve against multiple sub-questions. Composition choices beyond the single-shot retrieve this module teaches.

The specialist does none of these. The specialist recognises the signal that triggers them.

### The signals that trigger a `rag-engineer` conversation

A handful of concrete signals the specialist watches for. Any of them being sustained — not a one-off — is the moment to open the handoff conversation.

- **No-answer fallback rate above a threshold on real queries.** Working rule of thumb: if the Branch A / Branch B fallback is firing on more than 15–20% of real user queries for a workflow whose scope the stakeholder believes the KB covers, chunking and top-k tuning have not fixed it, and the retrieve stage is missing chunks that are present in the corpus. This is a retrieval-quality problem; the harness-and-tuning conversation belongs with `rag-engineer`.
- **High citation rate but low user-reported helpfulness.** The workflow cites, but users report the answers do not actually address their question. The retrieve is returning chunks that are similar-to-the-question-topic but not actually answer-bearing. This is the "semantic similarity ≠ answer relevance" gap re-rankers were designed for.
- **Known-correct answer not retrieved on a known question.** The specialist asks a question whose answer lives at a known chunk ID; the Retrieve stage returns a top-k that does not include that chunk. The specialist can confirm the chunk is in the index. Stock chunking / top-k / embedding-model tuning do not fix it. This is a retrieval-engineering problem.
- **The stakeholder asks for a quality number.** "What is our recall at 5?" or "What is the faithfulness rate?" is a question the specialist cannot answer rigorously without an evaluation harness. The specialist can give an impression from the smoke-test set; a rigorous number requires the harness `rag-engineer` would stand up.
- **The organisation is deploying a RAG workflow into a regulated surface and the audit asks for an evaluation methodology.** The audit does not accept "we smoke-tested four questions" as a methodology. The retrieval-evaluation harness and the groundedness evaluation become compliance surfaces; `rag-engineer` owns the methodology.
- **Scaling signal: workflow is going from pilot (hundreds of queries per day) to enterprise (tens or hundreds of thousands per day).** The scale shift is also a tuning-maturity shift. Latency, cost, and quality become measured properties with budgets. `rag-engineer` owns the tuning that holds those budgets.

### The handoff artefacts the specialist delivers

When the specialist opens the `rag-engineer` conversation, these are the artefacts that compress the ramp-up time. Deliver all of them; the role can start from a hot ground.

- **The five-stage chain diagram (chapter 02)** with the specialist's annotations on each stage — what is wired, what cadence, which connector.
- **The vector-store selection memo (chapter 03)** — which store, why, which of the five constraint axes drove the decision, what is still open.
- **The ingestion-wiring memo (chapter 04)** — which connectors, which cadence, which ACL propagation shape, which de-duplication / retention concerns are in flight.
- **The four-knobs design memo (chapter 05)** — chunk strategy, chunk size, overlap, embedding model, dimensionality, hosting, top-k value, each metadata-filter dimension and its predicate. One defence paragraph per choice.
- **The Answer prompt and the citation-schema contract (chapter 06).**
- **The smoke-test set.** The 4-to-20 question set the specialist has been running on every version. Each question with its expected classification (confident-cited vs fallback-branch).
- **The in-production trace sample.** A reasonably-sized sample of real user queries, with the retrieve-stage output (top-k chunks and their scores), the Answer stage output (full structured output), and the user-facing render. Observability (`mod-108`) is the primitive; the sample is a snapshot.
- **The retrieval-quality signal that triggered the handoff.** Which of the signals above fired, over what window, with what evidence.

The handoff is a conversation, not a wall-throw. The specialist stays close enough to the engagement to feed in context and absorb the retrieval decisions back into the workflow-level design. `rag-engineer` tunes the retrieval; the specialist re-tunes the workflow to consume the retuned retrieval.

## `context-engineer` — peer at level 30, AI Engineering family

The peer-level role whose work covers the context-window strategy and the multi-turn memory surface this module did not touch. Roughly, the specialist treats the retrieved chunks as a packed block inside a single-turn RTCCF prompt (chapter 06 of this module, chapter 04 of `mod-105`); `context-engineer` picks up when the workflow becomes multi-turn, when the context window has to be actively managed over a long interaction, or when retrieval has to co-exist with a separate memory subsystem.

### What the `context-engineer` lane owns

- **Multi-turn conversational context strategy.** How prior turns are summarised, which turns stay in the window verbatim and which are compressed, how user-provided context (an uploaded document mid-conversation, a referenced prior answer) is integrated with retrieved context from the vector store, how the context budget is allocated across system prompt / retrieval block / conversation history / user turn.
- **Agent scratchpad and working-memory management.** The agent patterns `mod-107` will teach — tool-use loops, ReAct, multi-step plans — require a scratchpad that accumulates intermediate results. Deciding what goes on the scratchpad, how it is pruned, when to summarise it, is context-engineering work.
- **Memory stores separate from retrieval stores.** When a system has to remember user preferences, prior-conversation highlights, or ongoing task state across sessions, that memory is a different object from the knowledge-retrieval vector store. Designing the memory surface (what gets written, when, by whom, with what ACL) is `context-engineer` territory.
- **Context compaction and summarisation strategies.** Picking summarisation points, rolling summaries, hierarchical summarisation, pruning criteria. The policies that keep a long interaction inside the context window without catastrophic forgetting.
- **Long-context model trade-offs.** When to reach for a long-context model (hundreds of thousands of tokens) vs. when to retrieve and summarise instead. The cost / latency / quality trade-off per model family.
- **Prompt caching strategy at the context seam.** Which prefixes to mark cacheable, how to structure the context block so the cache is reused effectively, how to re-order the ingredient sequence to maximise cache hits. The primitive is named in `mod-105` chapter 04; the enterprise strategy across many workflows is `context-engineer`'s.

### The signals that trigger a `context-engineer` conversation

- **The workflow is becoming multi-turn.** The stakeholder asks for a follow-up-question surface — "the user will ask one question, then ask a refinement, then ask a different question" — and the workflow's single-turn Answer stage can no longer resolve references like "the first citation" or "that policy you mentioned earlier". This is the canonical trigger.
- **Context-window pressure in the Answer stage.** The retrieve-plus-conversation-history-plus-system-prompt block is approaching the model's effective context limit, and the specialist's tuning (shrink top-k, tighter chunks, smaller history window) has run out of room without losing quality. `context-engineer` has budgeting strategies the specialist does not.
- **The workflow is becoming an agent.** Once the surface is "the model calls tools in a loop and accumulates a scratchpad", the context-window surface is no longer a packed Context slot — it is a working memory the agent updates. `mod-107` is the module; `context-engineer` is the role.
- **A memory subsystem is being added.** The stakeholder wants "the assistant remembers Jane prefers concise answers across sessions". That is not a retrieval problem; it is a memory-system problem. `context-engineer` owns the design.
- **Prompt caching costs are a budget line.** Once the organisation is paying enough for LLM calls that cache hit rate is a budget metric, optimising the prefix structure across many workflows is a standing concern `context-engineer` holds.

### The handoff artefacts the specialist delivers

- **The Answer prompt in full** (chapter 06) — the RTCCF skeleton, the Constraints, the Format schema.
- **The context-pack shape** — the specific ordering of ingredients, the context-budget allocation (how many tokens reserved for retrieved chunks, for history if any, for the user turn), the current observed context-size distribution over real queries.
- **The use-case for the handoff** — multi-turn, agent, memory subsystem, caching. Specific stakeholder need, not just "we might need context work later".
- **The observed failure case.** "A user asks 'what does the refund policy say about international orders?' then asks 'and what about if the order was damaged in transit?' — the second question loses the policy context from the first." A concrete trace that shows the failure.

## When `rag-engineer` and `context-engineer` both get called in

Some workflows stretch both boundaries at once — a multi-turn conversational RAG assistant on a large regulated corpus, for instance. The specialist's lane is still clear: describe the workflow shape, deliver the artefacts named above, and consume the peer roles' output back into the workflow design. The two peer roles own retrieval engineering and context engineering respectively; coordination between them is a concern of theirs and of the engineering lead above both. The specialist does not try to mediate the peer-to-peer design.

## When to NOT hand off

Four cases where the pull to "escalate" is wrong and the specialist should stay in the lane.

- **The stakeholder complaint is not about retrieval at all; it is about scope.** "The assistant is answering questions it shouldn't be answering" is a scope problem — fix at ingestion (chapter 04) by narrowing what is ingested, or at retrieve (chapter 05) by adding metadata filters. Not a `rag-engineer` problem.
- **The answer is wrong because the Answer prompt is wrong.** The retrieve returned the right chunks and the model still confabulated. Fix the Constraints in the Answer prompt (chapter 06) and tighten the structured-output schema. Not a `rag-engineer` problem; a `mod-105` problem.
- **Ingestion staleness.** The answer is three weeks old. Fix the Ingest cadence (chapter 04). Not a `rag-engineer` problem.
- **Citation rendering looks broken in Slack.** Fix the per-channel render node (chapter 06). Not a `rag-engineer` problem, not a `context-engineer` problem, not a model problem.

The discipline the specialist needs: before opening a handoff, run the diagnostic chapter 02's five-stage shape invites. Which stage is failing? Is the failure inside the specialist's working-depth tuning range, or past it? The handoff is for the past-it case.

## How this chapter connects

- **Closes the module.** Every chapter has pointed at this one for the boundary conversation; this chapter is where the boundary is explicit.
- **Feeds [`mod-107`](../mod-107-agent-configuration-in-workflows).** Agent configuration is where `context-engineer`'s work lands in the workflow directly. The agent's prompt, the agent's scratchpad, and the agent's tool-call loop are shaped by context-engineering decisions.
- **Feeds [`mod-108`](../mod-108-workflow-observability-and-evaluation).** The signals this chapter names — no-answer rate, citation rate, context-window pressure — are retrieval-and-context observability metrics. Observability is where the signals become numbers.
- **Feeds [`mod-109`](../mod-109-workflow-guardrails-and-data-governance).** When the organisation's governance framework demands retrieval-evaluation methodology, groundedness evaluation, or multi-turn memory ACL policy, these are the handoff surfaces.

## Chapter summary

- The specialist's lane stops at applied workflow-step retrieval (chapters 02–06). Deeper retrieval engineering and context-strategy work belong with two peer-level-30 roles: `rag-engineer` (AI Engineering family) and `context-engineer` (AI Engineering family).
- `rag-engineer` owns the retrieval evaluation harness, chunk-size and embedding-model sweeps, hybrid retrieval score fusion, cross-encoder re-ranking, ANN index parameter tuning, custom embedding fine-tune, groundedness-evaluation harnesses, and query transformation / multi-hop retrieval.
- `context-engineer` owns multi-turn conversational context strategy, agent scratchpad and working-memory management, memory stores separate from retrieval stores, context compaction and summarisation, long-context model trade-offs, and prompt-caching strategy at the context seam.
- The specialist watches for concrete signals — sustained high no-answer rate, citation-without-helpfulness, missed-known-chunk, audit methodology demand, scaling from pilot to enterprise — and opens the handoff with named artefacts (chain diagram, store memo, ingestion memo, four-knobs memo, Answer prompt, smoke-test set, in-production trace sample, the specific signal that triggered the conversation).
- Four cases where the handoff is NOT the right move: stakeholder complaint is really about scope, Answer prompt is really the bug, ingestion is really stale, citation render is really broken in a specific channel. Diagnose inside the five-stage shape before escalating.
- The specialist stays close to the engagement through the handoff — the peer role tunes retrieval or designs the context strategy; the specialist re-consumes the output back into the workflow and keeps the workflow-shape honest.
