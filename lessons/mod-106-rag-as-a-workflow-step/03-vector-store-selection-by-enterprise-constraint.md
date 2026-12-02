# Vector store selection by enterprise constraint

The output of the Embed stage (chapter 02) has to land somewhere the Retrieve stage can query. That somewhere is a vector store. The specialist's job in this chapter is to pick one — not by leaderboard, not by whichever store a vendor blog post champions this quarter, not by what the last open-source demo used, but by matching the enterprise constraint set. Cloud residency, scale, cost, existing stack. Six stock stores cover almost every enterprise decision the specialist will be asked to defend: Pinecone, Weaviate, Chroma, pgvector, Azure AI Search, Elasticsearch. This chapter walks each, lists what it is optimised for, and ends with the trade-off table a design review will accept.

## Motivation: failure modes this chapter prevents

Vector-store selection is the decision the specialist is most likely to make badly in their first production RAG workflow, because it is the decision where the research-notebook habits map worst onto the enterprise constraint set. Three dominant failure modes.

- **Choosing by benchmark.** The specialist reads an MTEB post or a vector-database comparison blog, picks the store with the headline recall numbers, ships it, and two months later finds out the security team will not approve it because the data crosses residency boundaries, or finds out the stakeholder's IT team will not stand up a new SaaS vendor because the procurement cycle is six months. The stock stores are close enough on retrieval quality for applied workflows that the deciding factor is almost always not retrieval quality; it is where the data can live and what the organisation already runs.
- **Choosing the shiny option because it demos well.** Chroma is fantastic for a notebook demo. The specialist ships it for a notebook demo, the stakeholder likes the demo, and then the specialist tries to run the same store in production and discovers Chroma's deployment story is a different shape to what the enterprise operations team will accept. The "notebook store" versus "production store" distinction is explicit in this chapter.
- **Ignoring the stack already on the floor.** The organisation already runs Elasticsearch for logs and already runs Postgres for application data. The specialist stands up a separate managed vector database anyway. Six months later the data-platform team asks why there are two sources of truth to query, and the specialist cannot defend the choice. Chapter 03 explicitly weights "what is already on the floor" as a first-class constraint.

Each failure mode maps back to picking without the constraint set. The constraint set is below.

## The enterprise constraint set — the five axes

Every selection decision in this chapter is defended against five axes. A design review that accepts the choice reads the memo and sees each axis addressed.

- **Cloud residency and data governance.** Where do the vectors physically live? Which jurisdictions can they cross? Is a hosted SaaS vector store on the vendor's cloud acceptable, or must the store run inside the organisation's own tenant / VPC? For regulated data (GDPR-scoped personal data, HIPAA-scoped health information, SOX-scoped financial records, OFFICIAL-tier public-sector data, FedRAMP-scoped US-government workloads) the residency constraint usually eliminates several options before retrieval quality enters the conversation.
- **Scale.** How many chunks will live in the store? Hundreds of thousands, millions, tens of millions, hundreds of millions? How many queries per second does the workflow need? The stock stores differ by two orders of magnitude on the "comfortable upper bound" and by another order of magnitude on cost at the upper bound.
- **Cost model.** Is pricing per vector stored, per query, per managed-cluster-hour, per index size, or a mix? Is embedding generation billed by the same vendor or a separate line? What is the production vs. sandbox pricing gap? The specialist defends the chosen model against the stakeholder's budget, not against a leaderboard.
- **Existing stack.** Does the organisation already run Postgres? Elasticsearch? Azure AI Search? A Microsoft-centric stack with Copilot Studio and Azure AI? An AWS-centric stack with Bedrock? What vector-store integrations does the chosen workflow platform have as first-class nodes? A store the platform already speaks and that the operations team already runs beats a store the specialist has to introduce.
- **Access control and permission propagation.** Can the store filter query results by metadata (document source, department, ACL tag)? Can those filters propagate the access controls of the underlying source documents so a user only sees chunks they are allowed to see? This is a hard filter, not a nice-to-have — chapter 04 draws this seam at ingestion and chapter 05 wires it at retrieve, but the store must support it or the whole workflow leaks.

With those axes named, here are the six stock stores.

## The six stock stores

### Pinecone — managed SaaS, hosted, pay-per-usage

Pinecone is a fully managed vector database. The specialist does not operate the cluster; the vendor does. Indexes can be serverless (pay-per-read-and-write plus per-GB-stored) or pod-based (reserved capacity at a fixed per-hour cost). <!-- needs-research: confirm Pinecone's current product tier naming (serverless, standard, enterprise) and pricing shape at date of use; the product has been reorganised more than once. --> Metadata filters at query time are first-class; the store supports hybrid dense+sparse retrieval on supported index types.

Picks itself when: the organisation is cloud-forward and happy to send data to a managed vendor; scale is in the millions-to-hundreds-of-millions of vectors; the operations team does not want to stand up new infrastructure; the workflow platform (every major one) already has a first-class Pinecone connector or node.

Rules itself out when: the data cannot leave the organisation's own cloud tenant; procurement will not add a new SaaS vendor; cost at large scale has to be fixed rather than usage-metered; there is a strong existing-stack mandate (see below).

### Weaviate — open source, offered as both self-hosted and managed cloud

Weaviate is an open-source vector database available as a self-hosted deployment (Docker, Kubernetes) or a managed service (Weaviate Cloud). Rich schema model with named classes, properties, and references. First-class hybrid search (dense + BM25). Strong metadata filtering.

Picks itself when: the organisation wants an open-source core it can self-host inside its own cloud or data centre; the team is comfortable operating a stateful service (or using the managed cloud offering); the data model benefits from Weaviate's object-schema shape (useful when the chunks have rich relational metadata).

Rules itself out when: the operations team will not take on another stateful service and the managed cloud offering does not satisfy residency; the existing-stack mandate points at something else.

### Chroma — embedded / lightweight, Python-first

Chroma is an open-source embedding database optimised for developer ergonomics and for running embedded inside a Python process or as a lightweight server. Excellent for prototyping, for small corpora, and for notebook / single-process scenarios. Chroma also offers a hosted cloud service, but the store's cultural centre of gravity is "the fastest way to a working RAG prototype on a laptop".

Picks itself when: the corpus is small (thousands to low hundreds of thousands of chunks); the workflow is a small pilot or an internal tool; the deployment target is a single process or a small container; the specialist is validating the five-stage shape before committing to a larger-scale store.

Rules itself out when: the workflow is going to production with enterprise-scale corpora; the operations team wants a store with a clustered, replicated, multi-tenant operational story; the stakeholder's scale projections push past the "comfortable" limits of an embedded store.

### pgvector — Postgres extension

`pgvector` is a Postgres extension that adds a vector column type and ANN index support (HNSW, IVFFlat) to an existing Postgres database. The organisation's existing Postgres — whether self-managed, Amazon RDS, Azure Database for Postgres, Google Cloud SQL, or Supabase — becomes the vector store. <!-- needs-research: confirm pgvector's currently available index types (HNSW has been added since IVFFlat; verify both still ship and remain the supported options). -->

Picks itself when: the organisation already runs Postgres for application data and does not want a separate store; the data model benefits from storing vectors next to their source rows (so metadata filters are first-class SQL `WHERE` clauses against the chunk's full relational metadata); scale is up to the low millions of vectors on a well-tuned instance.

Rules itself out when: scale pushes past what a single Postgres can comfortably serve; the organisation does not already run Postgres (standing one up to serve vectors alone is almost never the cheapest or simplest answer); the operations team is not comfortable adding a stateful workload to the existing Postgres box.

### Azure AI Search — Microsoft stack, hybrid vector + keyword

Azure AI Search (formerly Azure Cognitive Search) is Microsoft's managed search service with first-class vector-field support alongside its existing lexical search surface. Hybrid query combining BM25 and vector similarity is first-class. Native indexer pipelines pull from SharePoint, OneDrive, Blob storage, SQL, Cosmos DB, and other Azure sources, and the indexer skillset — `SplitSkill` for chunking plus `AzureOpenAIEmbeddingSkill` for embedding — collapses the Ingest / Chunk / Embed trio into one configured pipeline. <!-- needs-research: confirm the current list of indexer data-source connectors, the current built-in skill set, and the current pricing tier structure at date of use. -->

Picks itself when: the organisation runs Microsoft 365 (SharePoint, OneDrive, Teams) and wants retrieval over those sources with minimal custom ingestion code; the workflow platform is Copilot Studio or Power Automate; the Azure tenant is the governance boundary; hybrid vector+keyword retrieval is a requirement (search-engine lineage means lexical semantics are available for free).

Rules itself out when: the organisation is not on Azure and has no appetite to add it; the workflow platform's integration story for Azure AI Search is weak; cost at scale is prohibitive compared with a plain vector-only store.

### Elasticsearch — existing Elastic stack, hybrid vector + keyword

Elasticsearch (and Elastic Cloud) added `dense_vector` fields and ANN search (HNSW-backed `knn` query) alongside its existing BM25 lexical search. For organisations already running Elastic for logs, observability, or site-search, Elastic becomes a vector store without introducing a new system. OpenSearch — the AWS-maintained fork — has an equivalent k-NN plugin and the same shape of trade-off. <!-- needs-research: confirm current `dense_vector` field options, ANN index type names, and the current `knn` / `rank` query surface at date of use; Elasticsearch has shipped multiple generations of this surface. -->

Picks itself when: the organisation already runs Elastic (or OpenSearch) and the operations team is comfortable adding vector workloads to the existing cluster; hybrid vector + BM25 retrieval is a requirement; the specialist wants to stand on the mature governance, backup, and monitoring tooling the existing Elastic stack has.

Rules itself out when: Elastic / OpenSearch is NOT already on the floor (standing up a cluster solely to serve vectors is rarely the cheapest answer); the retrieval workload would disrupt the existing cluster's SLOs; the data model does not benefit from the search-engine lineage.

## The trade-off table

The table a design-review memo quotes. Every row is a store; every column is one of the five enterprise constraint axes.

| Store | Residency / hosting | Scale comfort | Cost model | Existing-stack fit | Metadata filter / ACL filter |
|---|---|---|---|---|---|
| Pinecone | Managed SaaS; vendor-side only (regions selectable, but vendor-hosted) | Millions to hundreds of millions | Per-usage (serverless) or per-pod-hour (reserved) | None required; a first-class SaaS vendor | Metadata filters first-class |
| Weaviate | Open-source self-host OR Weaviate Cloud | Millions to tens of millions on standard self-host; larger on tuned clusters | Infra cost (self-host) or per-usage (cloud) | None required; adds a new stateful service if self-hosting | Metadata filters first-class |
| Chroma | Open-source embedded / server OR hosted Chroma cloud | Thousands to low hundreds of thousands (comfort zone) | Negligible for embedded; per-usage for hosted | Python-first, laptop-friendly; prototype shape | Metadata filters first-class |
| pgvector | Wherever the existing Postgres lives (self-host, RDS, Azure DB for Postgres, Cloud SQL, Supabase) | Up to the low millions on a well-tuned instance | Marginal cost on top of existing Postgres spend | Strong if Postgres is already on the floor | SQL `WHERE` over the chunk's full relational metadata |
| Azure AI Search | Microsoft Azure only; tenant-scoped | Millions to tens of millions on standard tiers; higher on dedicated | Per-service-unit + per-storage + per-query | Native fit for Microsoft 365 / SharePoint / Copilot Studio | Metadata filters first-class; integrates with indexer-level security trimming via document-level ACL fields |
| Elasticsearch / OpenSearch | Wherever the existing cluster lives (self-host, Elastic Cloud, Amazon OpenSearch) | Millions to hundreds of millions on well-sized clusters | Infra cost (self-host) or per-usage (cloud) | Strong if Elastic / OpenSearch is already on the floor | Metadata filters + security roles / field-level permissions |

<!-- needs-research: scale, cost model, and feature flags in this table shift at least once per year across all six vendors; re-verify each row against the vendor's current documentation before quoting in an externally visible memo or design-review deck. -->

The table is not a ranking. It is a filter. The specialist reads the stakeholder's constraints across the five axes, strikes through rows that fail a hard constraint (residency usually eliminates two or three on the spot), and defends the remaining choice on the axes that remain.

## Decision shortcuts the specialist can use in practice

A few patterns the specialist can lean on when the constraints are unambiguous — not because any single pattern is universal, but because each covers a large fraction of the real decisions a level-25 specialist will be asked to make.

- **"We're a Microsoft shop" → Azure AI Search.** SharePoint, OneDrive, and Teams as the corpus; Copilot Studio or Power Automate as the workflow platform; Azure AD for identity and ACLs. The indexer pipeline collapses Ingest / Chunk / Embed into one configured object; security trimming at query time propagates document-level ACLs natively. Chapter 04 is explicit about the SharePoint-to-Azure-AI-Search path.
- **"We're an AWS shop with S3-centred data" → Bedrock Knowledge Bases backed by OpenSearch Serverless (default) or Aurora PostgreSQL + pgvector.** <!-- needs-research: confirm the current Bedrock Knowledge Base backing-store options at date of use; AWS has expanded the roster beyond the initial OpenSearch Serverless default. --> The managed ingestion story covers the five-stage top row; the specialist tunes rather than builds.
- **"We already run Postgres and the corpus is small" → pgvector.** Vectors live next to the source rows. Metadata filters are SQL `WHERE` clauses. No new system to operate.
- **"We already run Elasticsearch" → Elasticsearch's `dense_vector` + `knn` query.** Same reasoning as pgvector but on the Elastic side; the lexical search story is a free upside for hybrid retrieval.
- **"We're validating the shape, not the scale" → Chroma.** Prototype, demo, decide what the real store should be with the five-stage shape already proven on a working chain. Explicitly re-pick the production store once the pilot graduates.
- **"We want a managed vendor and none of the above fits" → Pinecone (or Weaviate Cloud).** Managed, mature, well-integrated with every workflow platform, default of last resort for the vendor-agnostic shop.

Every shortcut is a tiebreaker when the constraints are clear. When they are not — when the stakeholder cannot say where the data is allowed to live, cannot forecast scale within an order of magnitude, cannot say which platform the workflow will run on — that ambiguity is itself the diagnostic. Resolve it with the stakeholder before picking the store, not after.

## Common anti-patterns

- **"We'll start with Chroma and migrate later."** Possible, but migrations of vector data across stores are not free — re-embedding may be required if the embedding dimensionality or the metric differs, metadata shapes may not round-trip, and the workflow's Retrieve node has to be reconfigured. Prefer picking the production store once the pilot has proven the shape. If Chroma is genuinely the right pilot store, name the migration path in the design memo.
- **"We'll run two stores and sync them."** Almost never the right answer at this altitude. Two stores is two sources of truth, two cost lines, two sets of permission propagation, two freshness clocks. If the organisation genuinely has two use-cases with disjoint stacks, author them as two separate RAG workflows against two separate stores — not a multi-store chain.
- **"We'll pick the store after we tune the retrieval."** Reversed order. The store's query surface, metadata-filter semantics, and ANN index options constrain the tuning choices. Pick the store, then tune. If a later retrieval problem demands a store the specialist did not pick — hybrid retrieval not supported by the chosen store, for instance — that is the moment to re-open the selection conversation.
- **"We'll use whatever the agent framework recommends."** Agent frameworks (LangChain, LlamaIndex, Semantic Kernel, Bedrock Agents, Vertex AI Agents) ship store integrations in alphabetical order on their docs site. That is not a recommendation. The specialist's constraint set is.

## Boundary: this chapter ends at applied store selection

A specialist who has defended the selection against the five axes has done the lane's work. What this chapter does NOT cover, and what the `rag-engineer` role (chapter 07 is the deep-dive on the boundary) owns on the other side:

- Hybrid dense + sparse retrieval score fusion tuning. The specialist can turn on hybrid in a store that supports it (Azure AI Search, Weaviate, Elasticsearch, Pinecone with sparse-dense indexes <!-- needs-research: confirm Pinecone's current sparse-dense index availability -->); tuning the score combination lands with `rag-engineer`.
- Cross-encoder re-ranking on top of the store's first-pass retrieval. Standing up and tuning a re-ranker is `rag-engineer` work.
- Choosing ANN index parameters (HNSW `M`, `efConstruction`, `efSearch`; IVF `nlist`, `nprobe`) past the vendor's defaults. The specialist takes the vendor defaults; `rag-engineer` tunes.
- Benchmarking across stores on a curated eval set. This is a retrieval-engineering project, not a workflow-configuration project.

Chapter 07 names the handoff artefacts the specialist carries into that conversation.

## Chapter summary

- Vector-store selection is a decision defended against five enterprise constraint axes: cloud residency, scale, cost, existing stack, and access control. Benchmark numbers are tiebreakers at best, not primary inputs.
- Six stock stores cover almost every enterprise selection decision the specialist will face: Pinecone, Weaviate, Chroma, pgvector, Azure AI Search, Elasticsearch / OpenSearch. Each has a "picks itself when" sentence and a "rules itself out when" sentence.
- Several decision shortcuts cover the typical cases: Microsoft shop → Azure AI Search; AWS S3-centred shop → Bedrock Knowledge Bases; already on Postgres → pgvector; already on Elastic → Elasticsearch; prototype → Chroma; vendor-agnostic default → Pinecone.
- Common anti-patterns: starting on Chroma and planning to migrate later without naming the path; running two stores in parallel; picking the store after tuning retrieval; outsourcing the decision to an agent-framework docs site.
- Deep retrieval engineering — hybrid-score tuning, re-ranking, ANN index parameter tuning, cross-store benchmarking — is `rag-engineer` territory; the specialist takes the vendor defaults and defends the applied choice.
