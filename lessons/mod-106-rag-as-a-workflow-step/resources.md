# Resources for mod-106-rag-as-a-workflow-step

Primary references for each chapter. Links point to official vendor documentation, standards bodies, or primary research repositories. Secondary writing (marketing landing pages, blogs, aggregators) is omitted.

Because this module covers managed vector stores, embedding models, ingestion connectors, and managed RAG services that vendors ship, revise, and reorganise on a near-monthly cadence — product pages are renamed, feature flags move between preview and GA, pricing shifts, model IDs come and go — every URL cited here should be re-verified against the live documentation before being quoted in a hand-off memo, review comment, or externally visible artefact. Any claim in the chapters that reads as time-sensitive carries a `needs-research` marker. Treat the marker as a required pre-flight check, not an optional one, for anything that will leave the specialist's own workspace.

## Chapter 01 — RAG as a workflow step: the landscape

The "RAG as a chain of workflow nodes" framing, the three RAG flavours in the specialist's lane, and the lane boundary to `rag-engineer` / `context-engineer` are curriculum-authored for this role. Supporting references:

- Internal `mod-101` — the role-scope and lane-boundary framing used across the track.
- Internal `mod-103` — the platform taxonomy whose vector-store and AI nodes this module wires together.
- Internal `mod-104` — the LLM provider primitives the Answer stage rides on.
- Internal `mod-105` — the RTCCF prompt skeleton the Answer stage is a specialisation of.
- Lewis et al. 2020, [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks](https://arxiv.org/abs/2005.11401) — the original RAG paper. The specialist is not expected to re-implement this, but it is the research anchor the pattern names come from.

## Chapter 02 — The five-stage knowledge workflow

The five-stage shape (Ingest / Chunk / Embed / Retrieve / Answer) is curriculum-authored for this role. Vendor documentation that maps most directly onto the stages:

- [Amazon Bedrock Knowledge Bases documentation](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base.html) — the managed RAG path that collapses Ingest / Chunk / Embed into a configured data-source-plus-ingestion-job object. <!-- needs-research: AWS has reorganised the Bedrock Knowledge Bases console and documentation multiple times; confirm the current page and API reference at date of use. -->
- [Azure AI Search "What is Azure AI Search" documentation](https://learn.microsoft.com/en-us/azure/search/search-what-is-azure-search) and [Azure AI Search indexer skillset documentation](https://learn.microsoft.com/en-us/azure/search/cognitive-search-concept-intro) — the indexer + skillset pipeline that encapsulates the first three stages for Azure-hosted workflows. <!-- needs-research: Microsoft has renamed this surface between "Azure Cognitive Search" and "Azure AI Search"; confirm current product name and documentation path at date of use. -->
- [Vertex AI Search documentation](https://cloud.google.com/generative-ai-app-builder/docs/introduction) — Google Cloud's managed RAG path. <!-- needs-research: confirm current product naming (Vertex AI Search / Agent Builder) and documentation path at date of use. -->
- [n8n AI / Vector Store node documentation](https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.vectorstoredefault/) — n8n's native AI / vector-store nodes that map to the five stages on an n8n workflow. <!-- needs-research: confirm current n8n documentation path for the AI cluster nodes at date of use. -->
- [LangChain RAG documentation](https://python.langchain.com/docs/tutorials/rag/) — the long-standing reference implementation of the five stages in code; useful for understanding what the managed services encapsulate.
- [LlamaIndex RAG documentation](https://docs.llamaindex.ai/en/stable/understanding/rag/) — the counterpart LlamaIndex reference. <!-- needs-research: confirm current documentation path at date of use. -->

## Chapter 03 — Vector store selection by enterprise constraint

The five enterprise constraint axes (residency, scale, cost, existing stack, access control) are curriculum-authored for this role. Vendor documentation per store:

- [Pinecone documentation](https://docs.pinecone.io/) — index types, metadata filter syntax, pricing. <!-- needs-research: Pinecone has reorganised its tiers (serverless, pod-based) and docs multiple times; confirm current pricing model and feature matrix at date of use. -->
- [Weaviate documentation](https://weaviate.io/developers/weaviate) — schema, hybrid search, filter syntax. <!-- needs-research: confirm current documentation path at date of use. -->
- [Chroma documentation](https://docs.trychroma.com/) — embedded / server deployment, filter syntax, Chroma Cloud. <!-- needs-research: confirm current product tiers and documentation path at date of use. -->
- [pgvector GitHub repository](https://github.com/pgvector/pgvector) — the canonical pgvector reference; index types (IVFFlat, HNSW), distance metrics, SQL usage. <!-- needs-research: confirm current index type options at date of use. -->
- [Azure AI Search vector search documentation](https://learn.microsoft.com/en-us/azure/search/vector-search-overview) — vector fields, indexer skillsets, hybrid search, security trimming. <!-- needs-research: confirm current documentation path and feature set at date of use. -->
- [Elasticsearch dense_vector field reference](https://www.elastic.co/guide/en/elasticsearch/reference/current/dense-vector.html) and [Elasticsearch knn query reference](https://www.elastic.co/guide/en/elasticsearch/reference/current/knn-search.html) — Elasticsearch's vector surface. <!-- needs-research: Elasticsearch has shipped multiple generations of the knn / dense_vector surface; confirm current API at date of use. -->
- [Amazon OpenSearch Service k-NN documentation](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/knn.html) — OpenSearch's k-NN plugin and Approximate k-NN. <!-- needs-research: confirm current page at date of use. -->

## Chapter 04 — Enterprise ingestion connectors

- [Microsoft Graph documentation](https://learn.microsoft.com/en-us/graph/overview) — the API surface the SharePoint and OneDrive paths ride on.
- [Microsoft Graph connectors documentation](https://learn.microsoft.com/en-us/graph/connecting-external-content-connectors-overview) — the "ingest external content into Microsoft Search / Copilot" connector surface. <!-- needs-research: confirm current documentation path at date of use. -->
- [Azure AI Search SharePoint indexer documentation](https://learn.microsoft.com/en-us/azure/search/search-howto-index-sharepoint-online) — the SharePoint-to-Azure-AI-Search indexer path. <!-- needs-research: this connector has moved between preview and GA; confirm current state at date of use. -->
- [Microsoft Copilot Studio knowledge sources documentation](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-overview) — Copilot Studio's knowledge-source surface. <!-- needs-research: confirm current documentation path at date of use. -->
- [Google Drive API documentation](https://developers.google.com/drive/api/guides/about-sdk) — the API surface the workflow platforms' Drive connectors speak.
- [Google Drive push notifications documentation](https://developers.google.com/drive/api/guides/push) — change-notification surface for event-driven ingestion. <!-- needs-research: confirm current documentation path at date of use. -->
- [Notion API documentation](https://developers.notion.com/) — Notion's integration API.
- [Atlassian Confluence REST API documentation](https://developer.atlassian.com/cloud/confluence/rest/v2/intro/) — Confluence Cloud's REST API. <!-- needs-research: v1 vs v2 API coexistence; confirm current recommendation at date of use. -->
- [Amazon S3 Event Notifications documentation](https://docs.aws.amazon.com/AmazonS3/latest/userguide/NotificationHowTo.html) — the `ObjectCreated` / `ObjectRemoved` event source for event-driven ingest from S3.
- [Amazon Bedrock Knowledge Bases data sources documentation](https://docs.aws.amazon.com/bedrock/latest/userguide/knowledge-base-ds.html) — the roster of data-source connectors Bedrock Knowledge Bases supports. <!-- needs-research: AWS has expanded this roster beyond the original S3-only surface; confirm current connector set at date of use. -->
- [Microsoft Presidio documentation](https://microsoft.github.io/presidio/) — PII detection framework if the specialist needs to redact before indexing. <!-- needs-research: confirm current documentation path at date of use. -->

## Chapter 05 — Chunking, embedding, top-k, and metadata filters

- [OpenAI embeddings documentation](https://platform.openai.com/docs/guides/embeddings) — `text-embedding-3-small`, `text-embedding-3-large`, the `dimensions` parameter. <!-- needs-research: confirm current embeddings documentation path and model lineup at date of use. -->
- [Anthropic embeddings guidance](https://docs.anthropic.com/en/docs/build-with-claude/embeddings) — Anthropic's recommendation surface for embeddings (Anthropic does not ship a first-party embedding model; they recommend partner vendors). <!-- needs-research: confirm current documentation path and recommended vendors at date of use. -->
- [Cohere Embed documentation](https://docs.cohere.com/docs/embeddings) — Embed v3, query / document asymmetric modes, Bedrock and Azure availability. <!-- needs-research: confirm current documentation path and model lineup at date of use. -->
- [Voyage AI documentation](https://docs.voyageai.com/) — `voyage-3` family and domain variants. <!-- needs-research: confirm current documentation path and model lineup at date of use. -->
- [Amazon Bedrock Titan Embeddings documentation](https://docs.aws.amazon.com/bedrock/latest/userguide/titan-embedding-models.html) — Titan v2 configurable dimensions. <!-- needs-research: confirm current documentation path and model lineup at date of use. -->
- [Google Vertex AI embeddings documentation](https://cloud.google.com/vertex-ai/generative-ai/docs/embeddings) — `text-embedding-005`, Gemini embedding variants. <!-- needs-research: confirm current documentation path and model lineup at date of use. -->
- [BAAI BGE documentation](https://huggingface.co/BAAI) — the BGE family of open-weight embeddings on the Hugging Face Hub.
- [Microsoft Research E5 documentation](https://huggingface.co/intfloat) — the E5 family of open-weight embeddings on the Hugging Face Hub. <!-- needs-research: confirm the current state of the E5 family at date of use. -->
- [MTEB (Massive Text Embedding Benchmark) leaderboard](https://huggingface.co/spaces/mteb/leaderboard) — the standing benchmark the specialist consults when a tiebreaker is needed, treating leaderboard position as a weak signal rather than a selection input.
- [LangChain text splitters documentation](https://python.langchain.com/docs/how_to/#text-splitters) — the reference implementation catalogue (`RecursiveCharacterTextSplitter`, `MarkdownHeaderTextSplitter`, token-based splitters). <!-- needs-research: confirm current documentation path at date of use. -->
- [LlamaIndex node parsers documentation](https://docs.llamaindex.ai/en/stable/module_guides/loading/node_parsers/node_parsers/) — LlamaIndex's chunking primitives. <!-- needs-research: confirm current documentation path at date of use. -->
- [Azure AI Search Text Split cognitive skill documentation](https://learn.microsoft.com/en-us/azure/search/cognitive-search-skill-textsplit) — the `#Microsoft.Skills.Text.SplitSkill` configuration surface. <!-- needs-research: confirm current documentation path and configurable parameters at date of use. -->
- [Azure AI Search AzureOpenAIEmbedding skill documentation](https://learn.microsoft.com/en-us/azure/search/cognitive-search-skill-azure-openai-embedding) — the embedding-skill configuration surface. <!-- needs-research: confirm current documentation path at date of use. -->
- [Amazon Bedrock Knowledge Bases chunking strategies documentation](https://docs.aws.amazon.com/bedrock/latest/userguide/kb-chunking-parsing.html) — the chunking-and-parsing configuration for the managed ingest. <!-- needs-research: confirm current documentation path at date of use. -->

## Chapter 06 — Citation, source-link, and the no-answer fallback

- [Amazon Bedrock RetrieveAndGenerate API reference](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent-runtime_RetrieveAndGenerate.html) — the managed RAG surface that returns `citations` with `retrievedReferences` and `generatedResponsePart` span information. <!-- needs-research: confirm the current response shape at date of use. -->
- [Azure AI Search "chat with your data" patterns](https://learn.microsoft.com/en-us/azure/ai-services/openai/concepts/use-your-data) — the Azure path that returns citation metadata when integrated with Azure OpenAI chat. <!-- needs-research: confirm current documentation path and citation output shape at date of use. -->
- [OpenAI structured outputs guide](https://platform.openai.com/docs/guides/structured-outputs) — the `response_format: json_schema` strict-mode surface the citation schema is enforced through.
- [Anthropic tool use guide](https://docs.anthropic.com/en/docs/build-with-claude/tool-use) — the idiomatic shape for structured citations on Anthropic (define a single tool whose `input_schema` is the citation schema).
- [Google Gemini structured output documentation](https://ai.google.dev/gemini-api/docs/structured-output) — `responseSchema` and `responseMimeType`. <!-- needs-research: confirm current documentation path at date of use. -->
- [AWS Bedrock Converse tool use documentation](https://docs.aws.amazon.com/bedrock/latest/userguide/tool-use-inference-call.html) — `toolConfig.tools`, `toolUse` and `toolResult` content blocks.
- [Slack Block Kit documentation](https://api.slack.com/block-kit) — the message surface the Slack channel-render emits. <!-- needs-research: confirm current documentation path at date of use. -->
- [Microsoft Teams Adaptive Cards documentation](https://learn.microsoft.com/en-us/microsoftteams/platform/task-modules-and-cards/cards/cards-reference) — the Teams-side render target. <!-- needs-research: confirm current documentation path at date of use. -->

## Chapter 07 — Lane boundary

The handoff to `rag-engineer` and `context-engineer` is curriculum-authored for this role. Supporting references:

- Internal role definitions — `rag-engineer` (level 30, AI Engineering family) and `context-engineer` (level 30, AI Engineering family).
- [RAGAS documentation](https://docs.ragas.io/) — the open-source retrieval-grounded evaluation framework the handoff to `rag-engineer` often standardises on. <!-- needs-research: confirm current documentation path at date of use. -->
- [TruLens documentation](https://www.trulens.org/) — an alternative evaluation framework for faithfulness / groundedness. <!-- needs-research: confirm current documentation path at date of use. -->
- [Cohere Rerank documentation](https://docs.cohere.com/docs/rerank-overview) — a stock cross-encoder re-ranker. <!-- needs-research: confirm current documentation path and model lineup at date of use. -->
- [Voyage AI Rerank documentation](https://docs.voyageai.com/docs/reranker) — an alternative stock re-ranker. <!-- needs-research: confirm current documentation path at date of use. -->
- [Jina Reranker documentation](https://jina.ai/reranker/) — an alternative stock re-ranker. <!-- needs-research: confirm current documentation path at date of use. -->
- Gao et al. 2022, [Precise Zero-Shot Dense Retrieval without Relevance Labels (HyDE)](https://arxiv.org/abs/2212.10496) — research anchor for the hypothetical-document-embedding query transformation; cited by chapter 07 as `rag-engineer` scope.
- Khattab et al. 2022, [Demonstrate-Search-Predict](https://arxiv.org/abs/2212.14024) — research anchor for multi-hop retrieval orchestration; cited as `rag-engineer` scope.

## Standards and specifications

Governance and interoperability references reused across the module:

- [NIST AI Risk Management Framework 1.0 (AI 100-1)](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf) — the baseline AI RMF; Govern, Map, Measure, Manage functions.
- [NIST AI RMF Generative AI Profile (AI 600-1)](https://airc.nist.gov/AI_RMF_Knowledge_Base/AI_RMF/Uses/GenAI-Profile) — GenAI-specific profile; the frame used for retrieval-hygiene and citation-discipline controls at this altitude.
- [ISO/IEC 42001:2023 — AI management systems](https://www.iso.org/standard/81230.html) — AIMS standard; the ingestion-governance and documentation requirements map to this.
- [Regulation (EU) 2024/1689 (EU AI Act)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) — transparency, documentation, and human-oversight obligations that apply when a RAG workflow materially shapes a high-risk system output.
- [OWASP Top 10 for LLMs (2025)](https://genai.owasp.org/llm-top-10/) — authoritative taxonomy; LLM02 "Sensitive Information Disclosure" and LLM01 "Prompt Injection" are the entries chapter 04 and chapter 06 anchor to.
- [JSON Schema specification](https://json-schema.org/specification.html) — the schema language the Answer-stage structured output speaks.
- [GDPR Regulation (EU) 2016/679](https://eur-lex.europa.eu/eli/reg/2016/679/oj) — the regulation that drives the residency and permission-propagation discipline in chapters 03 and 04 for European deployments.

## Companion repositories in this curriculum

- [`ai-workflow-specialist-solutions`](https://github.com/ai-workforce-curriculum/ai-workflow-specialist-solutions) — reference solutions for exercises and labs across the track.
- Adjacent modules in this track, in order:
    - [`mod-101-ai-workflow-specialist-position-and-foundations`](../mod-101-ai-workflow-specialist-position-and-foundations)
    - [`mod-102-workflow-design-and-process-discovery`](../mod-102-workflow-design-and-process-discovery)
    - [`mod-103-low-code-ai-orchestration-platforms`](../mod-103-low-code-ai-orchestration-platforms)
    - [`mod-104-llm-provider-apis-in-workflows`](../mod-104-llm-provider-apis-in-workflows)
    - [`mod-105-workflow-prompt-engineering`](../mod-105-workflow-prompt-engineering)
    - [`mod-106-rag-as-a-workflow-step`](./README.md)
    - [`mod-107-agent-configuration-in-workflows`](../mod-107-agent-configuration-in-workflows)
    - [`mod-108-workflow-observability-and-evaluation`](../mod-108-workflow-observability-and-evaluation)
    - [`mod-109-workflow-guardrails-and-data-governance`](../mod-109-workflow-guardrails-and-data-governance)
    - [`mod-110-workflow-deployment-and-lifecycle`](../mod-110-workflow-deployment-and-lifecycle)
    - [`mod-111-roi-and-productivity-measurement`](../mod-111-roi-and-productivity-measurement)
    - [`mod-112-change-management-and-enablement`](../mod-112-change-management-and-enablement)

## Lane-boundary roles referenced across the module

- `rag-engineer` (level 30, AI Engineering family) — owns deep retrieval engineering: eval harness, chunk and embedding sweeps, hybrid retrieval tuning, re-ranking, ANN index tuning, custom embedding fine-tune, groundedness evaluation. The specialist hands off with named artefacts; chapter 07 is the handoff shape.
- `context-engineer` (level 30, AI Engineering family) — owns context-window strategy and multi-turn memory. The specialist hands off when the workflow becomes multi-turn, when context-window pressure outruns the specialist's tuning, when a separate memory subsystem is needed, or when prompt-caching strategy becomes a budget line.
- `llm-application-developer` (level 20, AI Engineering family) — SDK primitives the Answer stage rides on (OpenAI, Anthropic, Gemini, Bedrock), inherited via `mod-104`.
- `prompt-engineer` (level 30, AI Workforce family) — enterprise prompt library and evaluation framework, inherited via `mod-105`.
- `ai-risk-engineer` (level 25, peer) — high-stakes workflow safety review for regulated surfaces; co-owned via `mod-109`.
- Data-engineering team (role varies by organisation) — co-owned ingestion when the ingest is really an ETL pipeline; chapter 04 draws the seam.
