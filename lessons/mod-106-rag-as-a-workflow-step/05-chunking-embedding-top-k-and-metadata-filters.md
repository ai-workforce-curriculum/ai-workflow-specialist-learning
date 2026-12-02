# Chunking, embedding, top-k, and metadata filters — the four tunable knobs

Chapters 02, 03, and 04 locked down the shape. The chain has five stages, the vector store is chosen against the enterprise constraint set, and the Ingest stage is wired through the platform connector with permission context preserved. What remains are the four tuning knobs on the Chunk / Embed / Retrieve stages that the specialist actively configures: **chunking strategy**, **embedding model**, **top-k**, and **metadata filters**. This chapter walks each at working depth — enough that the specialist can pick a defensible default, defend it with a trade-off table, and recognise the point at which deeper tuning leaves the lane and goes to `rag-engineer`.

The chapter's governing phrase is "working depth". The specialist tunes the four knobs well enough to ship a RAG workflow that answers the stakeholder's real questions. The specialist does NOT run a chunk-size sweep across a labelled eval set, does NOT A/B-test embedding models on a retrieval harness, does NOT fine-tune an embedding on in-domain data. Those are the activities on the `rag-engineer` side of the lane. The deeper the retrieval problem, the clearer the handoff — chapter 07 is explicit.

## Motivation: why "defend each choice with the trade-off table" is the discipline

A specialist who ships a RAG workflow without a documented trade-off table has nothing to say when the first retrieval complaint lands. "Why 500-token chunks?" is a question the specialist will be asked by the stakeholder, by the compliance reviewer, and by the successor who inherits the workflow. "Because the tutorial said so" is not a defensible answer. "Because the corpus is mixed policy prose and PDFs, 500 tokens fits a typical policy paragraph plus heading context, overlap is 20% to preserve sentence-boundary context across the chunk boundary, and we re-visit this once we have 200 real queries on the workflow" is.

The discipline this chapter installs is: for every one of the four knobs, the specialist writes a one-paragraph defence in the workflow's design memo. The paragraph names the choice, names the two or three alternatives considered, names the trade-off, and names the signal that would re-open the decision. Chapter 07 cites this memo as a handoff artefact to `rag-engineer` when the retrieval problem deepens.

## Knob 1 — Chunking strategy

Chunking turns a document into retrieval units. The choice has two sub-dials: *how* the document is split, and *how big* each chunk is (plus overlap).

### How to split — four stock strategies

- **Fixed-size token chunks.** Split every N tokens with an optional overlap of M tokens. The default of last resort — fast, dumb, works for most generic prose. Blind to document structure. Typically used when the corpus is uniform (notes, chat logs, transcripts) and structure-aware splitting has no signal to exploit.
- **Recursive character splitting.** Try to split on paragraph breaks first, fall back to sentence breaks, fall back to word breaks, fall back to characters — all while targeting the chunk-size budget. This is the long-standing default in several frameworks (LangChain's `RecursiveCharacterTextSplitter` is the reference implementation; LlamaIndex, Haystack, and most platforms' chunking nodes have their own equivalents <!-- needs-research: confirm the current default splitter names and parameters across LangChain, LlamaIndex, Haystack, and managed services (Bedrock Knowledge Bases, Azure AI Search, Vertex AI Search) at date of use -->). Respects paragraph and sentence boundaries without needing per-document structure metadata. The sensible default when the document class is mixed.
- **Structure-aware splitting.** Split on known document structure — markdown headings, HTML section tags, PDF pages or extracted bookmarks, slide boundaries in a deck, Word heading styles, Notion block types. Produces chunks whose semantic unit is a section rather than an arbitrary paragraph window. Requires a parser that can expose the structure to the splitter; many platform chunking nodes and all the managed ingestion services provide this for common formats.
- **Semantic / content-aware splitting.** Split based on semantic similarity between adjacent sentences — stay in the same chunk as long as sentences are "about the same thing" by embedding similarity, then start a new chunk at a semantic break. More expensive at Ingest time. Produces semantically coherent chunks. This is the newest of the four strategies and the one most likely to be worth the investment on long-form narrative content; it is also the one most likely to be worth deferring to `rag-engineer` if the retrieval problem is deep enough to justify re-evaluation.

### How big — chunk size and overlap

Generic enterprise RAG lands most workflows in the **500–1,000 tokens per chunk** range with **10–20% overlap** as the applied-workflow default. Vendor documentation and managed ingestion services converge on this range — Azure AI Search's default `SplitSkill` configuration, Bedrock Knowledge Bases' default chunking configuration, LangChain's recommended defaults, LlamaIndex's defaults, and Pinecone's reference guides all land in or near this window. <!-- needs-research: confirm the current default chunk sizes advertised by each managed service and framework at date of use; these defaults have shifted as embedding models' context windows and quality have improved. -->

The intuition the specialist defends in the memo:

- **Too-small chunks** (sub-200 tokens) lose the connective tissue between claim and evidence. The model sees a single sentence of a policy without the surrounding paragraph it depends on. Retrieval recall for specific facts goes up, but answer quality on inferential questions goes down.
- **Too-large chunks** (multi-thousand tokens) dilute the embedding's representation. The chunk is "about" too many things, the vector sits in an average position in embedding space, and specific queries do not retrieve it strongly. Retrieval precision goes down, context-window pressure goes up (fewer chunks fit).
- **Overlap** (10–20% of the chunk size) is the hedge against the "the answer straddles a chunk boundary" failure. Without overlap, a paragraph that starts in chunk N and finishes in chunk N+1 will be found only by queries that hit one half well; with overlap, both halves can hit.

The specialist's defence paragraph names the choice (say, "800 tokens, recursive splitter, 15% overlap"), the alternative considered (say, "structure-aware splitting on markdown headings, decided against because half the corpus is PDFs where the headings are unreliable"), and the re-open signal (say, "if the no-answer fallback rate exceeds 10% on real queries, revisit chunking with a representative query set").

## Knob 2 — Embedding model

The embedding model defines the vector space every chunk and every query lives in. The choice has three sub-dials: *which model*, *which dimensionality*, *where it is hosted*.

### The stock embedding models

As of this writing, the stock enterprise choices cluster around four lanes. <!-- needs-research: embedding-model lineup churns at least every six months; verify this roster against each vendor's current embedding-model page at date of use before quoting in a design memo. -->

- **OpenAI text-embedding-3-small / text-embedding-3-large.** The default for most organisations with OpenAI access. `text-embedding-3-small` is the budget option; `text-embedding-3-large` is the stronger retrieval option at higher cost. Both support dimensionality reduction via the `dimensions` parameter — useful when the chosen vector store benefits from smaller vectors.
- **Cohere Embed v3 (English + multilingual).** Strong retrieval quality, deployable through Cohere directly, through Amazon Bedrock, and through Azure. Supports query / document asymmetric embedding (different modes for the query side and the document side), which several vendor evaluations suggest improves retrieval over symmetric embedding.
- **Voyage AI voyage-3 family.** Specialist embedding vendor whose models rank strongly on the MTEB retrieval leaderboard and whose domain-specific variants (voyage-code, voyage-finance, voyage-law <!-- needs-research: confirm the current roster of Voyage domain variants at date of use -->) are a working option when the corpus is heavily in-domain.
- **Cloud-provider hosted options.** Amazon Bedrock's Titan Embeddings, Azure-hosted OpenAI embeddings, Google's Vertex AI embeddings (`text-embedding-005` and the Gemini embedding variants <!-- needs-research: confirm the current roster of Vertex embedding models and their context-window support at date of use -->). The "hosted inside the enterprise's existing cloud tenant" lane; the right default when residency pins the choice.
- **Open-weight embeddings.** The BGE family (BAAI general embeddings), the E5 family (Microsoft Research), SentenceTransformers models hosted on the Hugging Face Hub. Picks itself when the embeddings must run on infrastructure the organisation fully controls — air-gapped environments, or settings where even metadata residency is a constraint.

### Dimensionality

Vectors are typically 256 to 3072 dimensions. The default for each vendor's flagship model is a specific value (OpenAI `text-embedding-3-large` defaults to 3072; `text-embedding-3-small` defaults to 1536; Bedrock Titan v2 supports configurable 256 / 512 / 1024 <!-- needs-research: verify current defaults and configurable dimensions for each model at date of use -->). The vector store's ANN index cost (memory, query latency) scales with the dimensionality; smaller vectors are cheaper to store and faster to query, at some quality cost that is usually small for the dimensionality-reduction-friendly models (the OpenAI v3 models explicitly support quality-preserving dimensionality reduction; some other models do not).

The specialist's default: take the model's default dimensionality unless there is a specific reason to shrink. The reason is usually "the store's indexed dimensions have an upper bound we are nearing" or "we care about per-query latency more than marginal quality".

### Where the embedding runs

Three deployment patterns:

- **Direct vendor API.** Call OpenAI / Cohere / Voyage from the workflow platform's HTTP or embedding node. Data traverses the vendor's network. Operationally simplest; residency decision has to accept it.
- **Cloud-provider hosted.** Call Bedrock / Azure OpenAI / Vertex AI from a tenant-scoped endpoint. Data stays inside the cloud tenant. The right default when the cloud is already approved and the organisation wants the residency boundary.
- **Self-hosted open-weight.** Deploy a BGE or E5 model on the organisation's own GPU (or CPU for smaller variants) infrastructure. Data never leaves. Operationally most expensive; residency most strict.

### Rules the specialist must honour

- **Same model on both sides.** The embedding used at Ingest (over documents) and the embedding used at Retrieve (over the user query) MUST be the same model and the same dimensionality. Mixing is not "slightly worse retrieval" — it is incoherent vectors.
- **Changing the embedding is a re-index operation.** Moving from `text-embedding-3-small` to `voyage-3` is not a hot-swap. Every chunk in the store has to be re-embedded. The specialist's version log (chapter 07 of `mod-105` is the primitive; this module extends it) records the embedding model AND version alongside the vector-store contents.
- **Asymmetric embeddings.** If the chosen model offers separate document-side and query-side modes (Cohere, Voyage), use both; most workflow platforms and managed services expose the mode as a configuration option.

## Knob 3 — Top-k retrieval

Top-k is how many chunks Retrieve returns on each query. It governs two things: the Answer stage's context budget (chapter 02's run-time cost and latency) and the recall ceiling (if the right chunk is not in the top-k, the Answer stage cannot ground on it).

The stock default range at this altitude is **k = 3 to k = 10**. Lower bound when the chunks are large (800+ tokens) and the Answer-stage context budget is tight; upper bound when the chunks are small (300 tokens) and the Answer stage can afford to see more. The specialist defends the choice against four things.

- **Context-budget math.** `k × average_chunk_size` is the floor of what the Answer stage needs in its Context slot. Plus the question itself, plus any system-prompt framing, plus the structured-output schema if present. `mod-105` chapter 04 named the context budget; this is where the number gets filled in.
- **Diminishing returns.** Beyond a threshold the next few chunks are usually not the ones that change the answer. Vendor studies and public retrieval evaluations suggest the useful k is often lower than instinct suggests; the specialist leans small and widens only in response to evidence from observed queries.
- **Noise floor.** Beyond a threshold the next few chunks are noise — their similarity scores are low, and their presence actively hurts the Answer stage by filling the Context slot with chunks the model has to actively ignore. This is the failure mode "my Retrieve brought back something irrelevant and the Answer dutifully cited it".
- **Hedge for the "answer straddles chunks" case.** If the chunking strategy produces small chunks, the right answer sometimes spans two or three chunks in sequence. k has to be at least as large as the sequence.

The specialist's defence paragraph: "k = 5. Lower would risk missing adjacent chunks that cover different aspects of multi-part policy questions; higher would push the Context slot over 60% of the Answer-stage model's effective context, and the no-answer fallback (chapter 06) relies on the Answer-stage model actually reading each chunk."

## Knob 4 — Metadata filters

Metadata filters are the scoping surface on the Retrieve stage. Every chunk in the store carries metadata; every Retrieve call can restrict results by that metadata. Four categories of filter the specialist typically wires.

- **Access-control filters (the ACL filter).** The non-negotiable one. Restrict results to chunks the asking user's identity is allowed to see. Chapter 04 populates the metadata at Ingest; the filter at Retrieve enforces it. The exact predicate depends on the ACL shape — set-membership against the chunk's `allowed_reader_ids` is the common shape.
- **Source filters.** Restrict by source system, source folder / space / bucket. Useful when the workflow is scoped to a subset of the knowledge base (an HR-only knowledge workflow filters to HR sources even though the vector store has more).
- **Recency filters.** Restrict to chunks whose source document was created or modified within the last N days. Useful for workflows where stale information is worse than no information — a "what is the current pricing" workflow filters to chunks modified within the last 60 days and relies on the no-answer fallback (chapter 06) when older chunks are the only hits.
- **Classification filters.** Restrict by document-type, confidentiality tier, department, product line. Useful for workflows that need hard scope boundaries — a "customer-facing" workflow filters out any chunk marked `confidentiality: internal-only` even if that chunk is retrieval-strong.

The filter design is a schema decision the specialist makes at the Chunk stage. Every metadata field the Retrieve filter will use has to be populated during Chunk / Embed; adding a new filter dimension later means re-chunking or re-indexing a backfill job. The specialist picks the filter dimensions before the first production ingest and documents them.

### Where filters live in the store

Each stock store speaks its own filter syntax. The specialist picks the predicate shape the store supports; chapter 03's store choice has already made the first-order decision.

- **Pinecone** — `filter` on the query with MongoDB-style operators (`$eq`, `$in`, `$gte`, etc.). <!-- needs-research: confirm Pinecone's current filter operator set at date of use -->
- **Weaviate** — `where` clause with its own operator vocabulary.
- **pgvector** — a plain SQL `WHERE` over the chunk row's relational metadata. The most expressive filter surface of the six stores.
- **Azure AI Search** — OData-style filter expressions. First-class security-trimming support via `security_filter` fields.
- **Elasticsearch** — Elastic Query DSL `filter` clauses combined with the `knn` query.
- **Chroma** — a `where` clause with a reduced operator set, oriented at simpler filters.

## The trade-off table

The table a design-review memo quotes for the four knobs together.

| Knob | Sub-dial | Working default | Alternative to consider | Signal that re-opens the decision |
|---|---|---|---|---|
| Chunking | Strategy | Recursive character splitting | Structure-aware when the corpus is cleanly structured; semantic when narrative-heavy | Retrieval recall complaints or no-answer rate > ~10% on real queries |
| Chunking | Size + overlap | 500–1,000 tokens, 10–20% overlap | 200–400 tokens for fact-lookup; 1,500+ for narrative/argumentation | Answers that feel "half-cited"; fact-lookup questions missing the specific fact |
| Embedding | Model | Cloud-provider hosted flagship (OpenAI 3-large, Cohere Embed v3, Titan, Vertex) | Open-weight (BGE / E5) when residency demands self-host; domain specialist (Voyage domain variants) when corpus is heavily in-domain | Retrieval quality complaints that chunking tuning did not resolve |
| Embedding | Dimensionality | Model default | Reduce when the store's indexed-dimension budget is tight | Store cost or latency pressure |
| Embedding | Hosting | Follow the residency decision from chapter 03 | — | Residency decision changes |
| Top-k | k value | 3 to 10, start at 5 | Higher when chunks are small or answers span many chunks; lower when the Answer-stage context budget is tight | Context-slot pressure in the Answer stage; or no-answer fallback firing when the chunk was present but ranked outside top-k |
| Metadata filter | ACL filter | Mandatory, populated from source ACLs at Ingest | — | — (not optional) |
| Metadata filter | Source / recency / classification | Pick at Chunk time based on scoping needs | Add new fields later only via re-chunk + backfill | Workflow needs a filter dimension the metadata does not carry |

<!-- needs-research: the specific numeric defaults in this table shift as embedding-model context and quality improve; re-verify the defaults against each vendor's current ingestion-service documentation before quoting in an externally visible design memo. -->

## The boundary: where this chapter ends

A specialist who has tuned the four knobs against the trade-off table has done the lane's work. What the specialist does NOT do, and what belongs with `rag-engineer`:

- **Chunk-size sweep against a labelled eval set.** Running an experiment that embeds the same corpus at five chunk sizes and measures recall@k and MRR against a golden question set is a retrieval-engineering project, not a workflow-configuration task.
- **Embedding-model A/B.** Same shape. Standing up a harness that compares embeddings fairly is a retrieval-engineering project.
- **Cross-encoder re-ranking.** Adding a re-ranker on top of the first-pass retrieval — stock models (Cohere Rerank, Voyage Rerank, Jina Reranker <!-- needs-research: confirm current re-ranker vendor roster at date of use -->) exist, and the workflow platform can call one — but tuning the pipeline (how many first-pass hits to re-rank, how to blend scores, whether to re-rank at all) is retrieval engineering.
- **Hybrid dense + sparse retrieval score fusion.** Chapter 03 said the specialist turns on hybrid where the store supports it; tuning the combination lands here.
- **Custom embedding fine-tune on in-domain data.** Firmly outside the lane.

The specialist's job is to use the stock knobs well, defend the choices in the design memo, and hand off when the retrieval problem is deeper than stock-knob tuning. Chapter 07 names the handoff artefacts.

## How this chapter connects

- **Chapter 02** named the four knobs as the stages' configuration surface. This chapter sets the defaults.
- **Chapter 03** picked the store; this chapter honours the store's metadata-filter syntax and its supported embedding dimensionalities.
- **Chapter 04** populated the metadata at Ingest; this chapter wires the filters at Retrieve.
- **Chapter 06** reads the top-k chunks into the Answer stage's Context slot and relies on the retrieval quality this chapter tunes.
- **Chapter 07** cites this chapter's design memo as a handoff artefact to `rag-engineer`.

## Chapter summary

- Four tuning knobs at this altitude: chunking strategy, embedding model, top-k, metadata filters. The specialist defends each with a trade-off-table paragraph in the design memo.
- Chunking: recursive character splitting is the default, 500–1,000 tokens with 10–20% overlap is the stock size range; structure-aware when the corpus is cleanly structured, semantic when narrative-heavy.
- Embedding: pick a cloud-provider hosted flagship by default (OpenAI v3, Cohere Embed v3, Bedrock Titan, Vertex); same model at Ingest and Retrieve; same-model constraint makes model change a re-index.
- Top-k: start at 5, defend against context-slot budget, diminishing returns, noise floor, and the "answer straddles chunks" hedge.
- Metadata filters: ACL filter is mandatory, source / recency / classification filters are chosen at Chunk time, filter dimensions you want later require a re-chunk or a backfill — pick them up front.
- Deeper tuning — chunk sweeps, re-ranking, hybrid score fusion, custom embedding fine-tune — is `rag-engineer` territory. Chapter 07 is the handoff.
