# The five-stage knowledge workflow — ingest, chunk, embed, retrieve, answer

Chapter 01 framed RAG as a readable chain of workflow nodes. This chapter draws that chain. It names the five stages a specialist authors, draws the line between the stages that run ahead of time and the stages that run on every query, and gives the stakeholder-readable diagram a non-engineer can sign off in a design review. Every later chapter in the module elaborates one stage: chapter 03 picks the store that holds the output of the Embed stage; chapter 04 wires the source systems the Ingest stage pulls from; chapter 05 tunes Chunk, Embed, and Retrieve; chapter 06 shapes the Answer stage.

The one thing this chapter is NOT about is which embedding model, which chunk size, which top-k. Those are tuning knobs. This chapter is about the *shape* — the five labelled stages a stakeholder can read on a whiteboard, and the build-time versus run-time boundary that governs which stages run when.

## Motivation: why the five-stage shape matters for a workflow specialist specifically

A specialist who has not drawn the five stages tends to deliver a RAG workflow whose behaviour the stakeholder cannot reason about. The stakeholder asks "why is the answer stale?" and the specialist answers with "the embedding model's context window is too small" and the conversation ends because the stakeholder has no handle to grab. A specialist who has drawn the five stages answers with "the Ingest stage runs nightly; let's talk about the trade-off of moving it to hourly or event-driven" and the stakeholder can make that call.

The five-stage shape does four jobs the specialist's role depends on.

- **It gives the stakeholder a handle.** Every tuning decision the specialist defends — chunk size, top-k, which sources are in scope, how often ingestion refreshes — maps to exactly one stage on the diagram. The stakeholder can point.
- **It separates build-time from run-time.** Ingest, Chunk, and Embed run ahead of the first user question and refresh on a cadence. Retrieve and Answer run on every query. That boundary governs cost, latency, and freshness — three of the four things stakeholders complain about.
- **It gives the audit trail a backbone.** [`mod-108`](../mod-108-workflow-observability-and-evaluation) picks up each stage as a trace node. Observability is not "see what the RAG pipeline did"; it is "see what Ingest did last night, what Retrieve returned for this query, what Answer cited". The stages are the rows.
- **It maps to the platform.** Every low-code platform [`mod-103`](../mod-103-low-code-ai-orchestration-platforms) names the stages directly — a trigger node or scheduled job for Ingest, a chunking transform or built-in splitter for Chunk, an embedding node for Embed, a vector-store query node for Retrieve, an LLM node for Answer. The specialist does not invent new abstractions; they fit the stages onto the nodes the platform already exposes.

## The diagram a stakeholder can read

The diagram worth drawing on a whiteboard is this. Build it, hand it to a non-engineer, and watch whether they can predict where the stakeholder's complaint lives. If they can, the shape is right.

```
BUILD TIME (runs ahead of queries, on a cadence)
┌─────────┐   ┌───────┐   ┌───────┐   ┌──────────────┐
│ INGEST  │──▶│ CHUNK │──▶│ EMBED │──▶│ Vector store │
└─────────┘   └───────┘   └───────┘   └──────────────┘
    ▲                                        │
    │ pulls from SharePoint, Drive,          │
    │ Notion, Confluence, S3                 │
                                             ▼
RUN TIME (runs on every user question)
                                     ┌──────────┐   ┌────────┐
                 user question ────▶│ RETRIEVE │──▶│ ANSWER │──▶ answer + citations
                                     └──────────┘   └────────┘
                                                        │
                                                        └─ "not in KB" → fallback
```

The arrow from Vector store to Retrieve is the only arrow that crosses the build-time / run-time boundary. Everything else on the top row runs ahead of time; everything on the bottom row runs on every question. That boundary is the piece most stakeholders have never seen drawn, and it is the piece that matters most for cost and freshness conversations.

## Stage 1 — Ingest

The job: pull documents from the enterprise source systems — SharePoint, Google Drive, Notion, Confluence, S3, and the long tail of CMSes most organisations also run — into a staging form the next stage can process. The output is a stream of raw documents plus their metadata (source system, source URL, author, created and modified timestamps, folder or space, permission context, document type).

This is a connector-shaped stage. The specialist does NOT write document extractors. The low-code platform's native connector pulls the document; the workflow records what came through. Chapter 04 catalogues the connectors, the permission-propagation discipline (the ACLs on the source document have to survive the ingest or the whole workflow leaks), and the freshness choice (scheduled, event-driven, or hybrid).

Ingest runs on a cadence — nightly is the default in most workflow platforms, hourly when the corpus turns over fast, event-driven (on a SharePoint `onFileChanged` webhook, a Google Drive change notification, or an S3 `ObjectCreated` event) when the stakeholder needs near-real-time. The specialist defends the cadence against three constraints: cost of embedding re-generation per cycle, the freshness SLO the stakeholder actually needs, and the connector's rate limits. Chapter 04 walks through the trade-off.

## Stage 2 — Chunk

The job: break each document into retrieval units — chunks — that are small enough to be semantically coherent and small enough that a handful of them fits in the Answer stage's context window at the same time. The output is a stream of chunks, each carrying the metadata of its source document plus a chunk-local identifier so the retrieve stage can attribute a hit back.

Chunking is the first tuning decision the specialist defends. Too-small chunks fragment a single answer across many retrieval hits and the model loses the connective tissue; too-large chunks dilute the embedding's representation of what the chunk is actually about and reduce retrieval precision. The stock choices — fixed-token with overlap, recursive character-based, structure-aware (split on markdown headings, HTML sections, slide boundaries, PDF pages) — are what chapter 05 names explicitly. The stock defaults from vendor documentation (something near 500-1,000 tokens per chunk with 10-20% overlap for the generic case) are a fine starting point; they are also the point past which the specialist stops and hands off to `rag-engineer` if the retrieval numbers still look wrong.

Chunking usually runs as part of the same scheduled job that triggers Ingest, not as its own separately scheduled stage. The two usually share a code node, a platform-native splitter, or (increasingly) a managed ingestion service on the vector store side that encapsulates both.

## Stage 3 — Embed

The job: convert each chunk into a dense vector by calling an embedding model. The output is a stream of `(chunk_id, vector, metadata)` tuples ready to be written to the vector store.

Three choices the specialist defends here: which embedding model, at which dimensionality, and where it is hosted. OpenAI's `text-embedding-3-small` and `text-embedding-3-large` are the default for most enterprise deployments; Cohere's Embed v3, Voyage AI's `voyage-3` family, Amazon Bedrock's Titan Embeddings, Azure-hosted OpenAI embeddings, and the open-weight BGE / E5 family are the other stock choices. <!-- needs-research: embedding-model lineup and dimensionality options churn quarterly; confirm the current roster against each vendor's model page at date of use. --> Chapter 05 walks the trade-off table; the short version is that the choice is dominated by three constraints — cost per million tokens, residency / hosting (can the vectors leave the tenant?), and compatibility with the vector store's supported dimensionalities.

Embed also runs at build time, as the step immediately after Chunk. The same stage runs again on every retrieve — at run time — to embed the user question into the same vector space. This is the one place where the stage shows up on both sides of the build-time / run-time line: the *same embedding model* must be used at Embed (over documents) and inside Retrieve (over the user query), or the vectors are not comparable. The specialist's version log has to record the embedding model AND version alongside the vector store contents, because changing the model orphans every vector already in the store.

## Stage 4 — Retrieve

The job: given a user question, embed it, query the vector store for the top-k most similar chunks (optionally filtered by metadata), and return the hits with their metadata. The output is a bounded set of `(chunk, score, metadata)` records the Answer stage will read.

This is the first stage that runs on every user query. The specialist's tuning knobs are top-k (how many chunks to return — chapter 05 covers the trade-off between recall and context budget), the metadata filters (restrict by source, date, department, access scope, document type — chapter 05 covers how to design them), and the similarity metric (cosine is the default across every store this module names, but the store's query surface is the authority — chapter 03 catalogues the stores).

Retrieve is also the stage where access control gets enforced on a per-query basis. Even if ingestion propagated ACLs into the vector-store metadata, Retrieve has to apply a per-query filter restricting results to chunks the asking user is allowed to see. Omit that filter and the specialist ships a workflow that leaks across permission boundaries — a line item compliance will flag the moment they look. Chapter 04 draws the seam at ingestion; chapter 05 wires the filter at retrieve.

## Stage 5 — Answer

The job: take the user question plus the retrieved chunks, call the LLM with a RTCCF prompt from [`mod-105`](../mod-105-workflow-prompt-engineering) whose Context slot is filled from the chunks, and emit an answer that cites each claim back to its source chunk. The output is a structured object the next workflow node reads — minimally an answer field and a citations array; usually also a confidence or `"answer_in_knowledge_base"` flag so the downstream fallback branch can route.

Everything the specialist already knows from `mod-105` applies here: Role names the model as a knowledge assistant grounded in the retrieved chunks; Task is an imperative to answer the user's question using the chunks; Context is the pack of retrieved chunks with their IDs; Constraints forbid answering from outside the chunks and require a citation per claim; Format is a structured output whose schema the downstream node can parse without heuristics. Chapter 06 is the deep dive — the exact prompt pattern, the structured-output surface, the citation convention, and the no-answer fallback.

Answer is the stage most stakeholders think of as "the AI". It is not. It is the LAST stage, and its quality is bounded by every stage before it. A well-tuned Answer prompt sitting on top of a badly-chunked index returns confidently wrong answers; a badly-tuned Answer prompt sitting on top of a well-chunked index returns answers that hedge the right facts.

## Build-time versus run-time — the boundary that matters

The single most important thing the specialist can name on this diagram is the boundary between the top row (build time) and the bottom row (run time). Four conversations with the stakeholder depend on it.

- **Freshness.** How stale can the answers be? The answer is governed by the Ingest cadence, not by the model. Moving Ingest from nightly to hourly cuts worst-case staleness from 24 hours to 1 hour, at the cost of more embedding spend and more connector load.
- **Cost per query.** Embedding at Ingest happens once per chunk per refresh. Embedding at Retrieve happens once per user query. The dominant per-query cost is almost always the Answer-stage LLM call plus the Retrieve-stage embedding call; the Ingest-stage embedding spend amortises across every query between refreshes. Stakeholders who worry about "will embeddings bankrupt us?" are usually confusing build-time and run-time cost.
- **Latency.** The user sees Retrieve plus Answer. They do not see Ingest, Chunk, or build-time Embed. A workflow that answers in 2 seconds on a well-cached vector store does not get faster by changing the embedding model — the answer step is dominated by the LLM call.
- **Failure mode.** When Answer is wrong, the question is whether it is wrong because Retrieve missed the right chunk (improve chunking, embedding, top-k, or metadata filters), because Retrieve brought back the right chunk but Answer ignored it (improve the Answer prompt and tighten the Constraints), or because the right chunk is not in the knowledge base at all (fix Ingest, or route to the no-answer fallback). The diagnostic depends on where in the chain you look.

A stakeholder who can see the boundary stops asking about "the AI" and starts asking about Ingest cadence, Retrieve filters, and Answer citations. That is the design-review conversation this module exists to make possible.

## Mapping onto the platform

The five stages map cleanly onto the platform taxonomy [`mod-103`](../mod-103-low-code-ai-orchestration-platforms) named.

- **Zapier** — Ingest via a trigger on the source connector (SharePoint, Drive, Notion) plus an AI Action for Embed, writing to a vector-store integration. Retrieve + Answer typically sit in a second Zap triggered by the inbound question channel.
- **n8n** — Ingest and Chunk as a scheduled workflow with an HTTP Request node or dedicated connector feeding a code node for chunking, followed by an Embeddings node and a Vector Store node (n8n has native nodes for Pinecone, Weaviate, Chroma, Qdrant, Supabase / pgvector, and others). <!-- needs-research: confirm the current n8n Vector Store node roster at date of use. --> Retrieve + Answer typically sit in a parallel workflow triggered by the question channel.
- **Make** — Each stage is a module. Native modules exist for the common connectors and for the Pinecone store; others reach them via HTTP. <!-- needs-research: confirm Make's current native vector-store modules at date of use. -->
- **Microsoft Copilot Studio / Power Automate + Azure AI Search** — Ingest is handled by the Azure AI Search indexer pulling from SharePoint, Blob storage, or other sources; Chunk and Embed are performed by the indexer skillset (`SplitSkill` + `AzureOpenAIEmbeddingSkill`). <!-- needs-research: confirm skill names and parent/child relationship at date of use. --> Retrieve and Answer live in the Copilot Studio topic that references the index as a knowledge source.
- **Amazon Bedrock Knowledge Bases** — The whole Ingest / Chunk / Embed trio is encapsulated by the managed Knowledge Base ingestion job pulling from S3 (or SharePoint, Confluence, Salesforce, or a web crawl connector). <!-- needs-research: confirm the current roster of Bedrock Knowledge Base data-source connectors at date of use. --> Retrieve + Answer come from the `RetrieveAndGenerate` API or an Agent that wraps it.

The managed-service path (Bedrock Knowledge Bases, Azure AI Search indexer skillsets, Vertex AI Search) collapses Ingest + Chunk + Embed into one configured object. The specialist still has to defend the chunk size, the embedding model, and the ingestion cadence — they are configuration fields on the managed object, not code — but the five-stage diagram is what the specialist draws for the stakeholder. The platform chooses how many visible nodes it takes to implement the stages.

## What this chapter does NOT cover

This chapter is deliberately shape-focused. The tuning knobs, the trade-off tables, and the per-stage specific technique land in the later chapters.

- **Which vector store.** Chapter 03.
- **Which connectors and how to wire permissions.** Chapter 04.
- **Chunk size, overlap, embedding model, top-k, metadata filters, their defaults, and their trade-off tables.** Chapter 05.
- **The Answer prompt pattern, the citation shape, and the no-answer fallback branch.** Chapter 06.
- **When the chain is the wrong shape for the problem and `rag-engineer` or `context-engineer` needs to come in.** Chapter 07.

If a stakeholder asks a question this chapter cannot answer, the shape is doing its job — the question has routed to the right chapter.

## Chapter summary

- Five stages: Ingest, Chunk, Embed, Retrieve, Answer. The first three run at build time on a cadence; the last two run at run time on every user question. One arrow — vector store to Retrieve — crosses the boundary.
- The shape is readable by a non-engineer. Every tuning decision the specialist defends — freshness, cost, latency, failure mode — maps to exactly one stage. Stakeholders can point.
- Ingest pulls from source systems with the platform's native connectors; chapter 04 is the deep dive and the governance surface.
- Chunk breaks documents into retrieval units; chunking choices are tuning knobs chapter 05 defends.
- Embed vectorises the chunks at build time and the user question at run time; the same model must be used on both sides or the vectors are not comparable.
- Retrieve queries the vector store with top-k and metadata filters; this is also where per-query access-control filters land.
- Answer is a RTCCF prompt from `mod-105` whose Context slot is filled from retrieved chunks; chapter 06 fixes the prompt pattern, the citations, and the no-answer fallback.
- The build-time / run-time boundary governs freshness, cost, latency, and failure-mode diagnosis. A stakeholder who can see the boundary stops asking about "the AI" and starts asking about ingest cadence, retrieve filters, and answer citations.
