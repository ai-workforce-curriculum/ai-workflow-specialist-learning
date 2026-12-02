# Enterprise ingestion connectors — SharePoint, Google Drive, Notion, Confluence, S3

Chapter 02 drew the five-stage chain and named Ingest as the first stage. Chapter 03 picked the vector store the Ingest-plus-Chunk-plus-Embed trio writes into. This chapter wires Ingest itself: pulling documents from the five source systems almost every enterprise RAG request names — SharePoint, Google Drive, Notion, Confluence, and S3 — using the platform connectors rather than reinventing extractors.

The temptation here is to write a bespoke extractor. Every source system has an API. The specialist can see the API. The specialist can write a script against the API. The specialist should not. The platform connectors, the managed ingestion services (Azure AI Search indexer skillsets, Amazon Bedrock Knowledge Bases data sources, Vertex AI Search datastores), and the first-class platform nodes exist specifically so the specialist does not have to maintain a custom extractor as source-system APIs drift. This chapter is about using them well — picking the connector surface, propagating permissions through the ingest, scheduling the refresh cadence, and knowing when the connector has run out of road and a data-engineering handoff is the right answer.

## Motivation: failure modes this chapter prevents

Ingestion is where RAG workflows die between demo and production. Three dominant failure modes at this altitude.

- **The bespoke extractor that nobody owns.** The specialist writes a Python script that uses the SharePoint Graph API, mounts the script inside a code node on the platform, demos a working ingest, and ships it. Six months later Microsoft changes a Graph response shape, the script silently stops returning a field, nobody notices for weeks, and the index drifts. The platform connector would have shipped the fix; the specialist's script did not.
- **The index that leaks across permission boundaries.** The specialist pulls every document from a SharePoint site, embeds them all, and the Retrieve node returns matching chunks to any user who queries. A user with read-only access to half the site can now see chunks from the other half via the answer. Chapter 02 named this; this chapter is where it gets fixed, at ingestion time, by preserving ACLs on every chunk as metadata the Retrieve stage can filter on.
- **The index that is three weeks stale and nobody can tell.** The initial ingest ran once, the scheduled refresh was never configured, and the workflow quietly answers from a snapshot the stakeholder has not approved. This chapter makes the freshness cadence an explicit, defended, monitored property of the Ingest stage, not an afterthought.

Each failure mode is prevented by treating the ingestion stage as a first-class, governed, scheduled workflow step, not a one-shot setup.

## Why platform connectors beat reinventing the extractor

A connector on the workflow platform (or on the managed ingestion service) is a shared artefact that lives longer than any one workflow. Four properties the specialist's bespoke script will struggle to match.

- **Vendor-maintained against API drift.** The connector team's job is to track the upstream API. When Microsoft Graph changes a response field, when Notion renames an endpoint, when Google Workspace rolls a scope, the connector gets patched. The specialist's script does not.
- **Authentication is already shaped right.** The connector uses the organisation's SSO / OAuth / service-principal credentials in the way the vendor expects — delegated permissions where appropriate, application permissions where appropriate, scoped to the minimum the connector needs. The specialist's bespoke script tends to accrete broader permissions "just in case" and becomes a credential-hygiene failure waiting to be found.
- **Permission context is preserved.** The mature connectors — Microsoft Graph for SharePoint, the Google Workspace APIs for Drive, Atlassian for Confluence — return permission information alongside the document, which the Ingest stage can propagate into the vector-store metadata. The managed ingestion services (Azure AI Search with security trimming, Bedrock Knowledge Bases with metadata filters) have built-in support for this pattern. A bespoke extractor almost always ignores it.
- **Rate-limit and pagination handling is already right.** Each source system has its own rate-limit envelope, its own change-notification surface, and its own pagination shape. The connector handles them. The specialist's script usually does not until the first incident.

The rule of thumb this chapter commits to: use the platform connector or the managed ingestion service's built-in data source. Reach for a bespoke extractor only when (a) the connector genuinely does not exist, (b) a reasonable tenure of searching has not surfaced a managed ingestion service that does, and (c) the data-engineering team is not the correct owner for the ingestion in the first place.

## SharePoint — the Microsoft 365 case

SharePoint is the most-requested source in enterprise RAG because it is where most Microsoft-centric organisations park their policy manuals, operations playbooks, project docs, and templates. The specialist has three stock paths.

- **Azure AI Search indexer with the SharePoint Online data source.** For Azure-hosted workflows and Copilot Studio surfaces, this is the default. The indexer uses a Microsoft Entra service principal, pulls documents on a configured schedule, applies the built-in cracking skills (PDF, Office, HTML text extraction), optionally applies the `SplitSkill` and `AzureOpenAIEmbeddingSkill` to produce chunked embedded output, and writes to the search index. Security trimming — attaching SharePoint document ACLs as index metadata and filtering at query time by the asking user's group membership — is a first-class feature of the indexer. <!-- needs-research: confirm the current state of the SharePoint Online indexer connector — Microsoft has moved it between preview and GA more than once, and the supported features (incremental pull, permission ingestion, deletion detection) have shifted. Verify the current product page and connector reference at date of use. -->
- **Microsoft Copilot Studio knowledge source.** For workflows authored directly inside Copilot Studio, SharePoint can be attached as a knowledge source. Copilot Studio handles the ingestion and retrieval end-to-end, and respects the asking user's SharePoint permissions natively through the Microsoft 365 identity propagated through the conversation. The specialist does not see the vector store; it is encapsulated. <!-- needs-research: confirm whether Copilot Studio's SharePoint knowledge source currently uses Azure AI Search under the hood, Microsoft Graph connectors, or a different managed index, and whether the chunking and embedding configuration are user-tunable at date of use. -->
- **Microsoft Graph connectors (platform-native) via the workflow platform's Microsoft 365 integration.** For workflow platforms with native Microsoft 365 nodes (n8n, Zapier, Make, Power Automate), the specialist authors a scheduled ingestion workflow that calls Graph through the platform's integration, pulls `driveItem` objects (for document libraries) and / or `listItem` objects (for lists), extracts text with a parsing node (or by delegating to Azure AI Document Intelligence for complex PDFs <!-- needs-research: confirm Azure AI Document Intelligence current model roster. -->), and writes to the chosen vector store. This path gives more control than the managed indexer but loses the built-in security-trimming surface; the specialist has to pull and store the ACLs explicitly from Graph.

The permission propagation seam on the SharePoint side: every chunk written to the vector store carries, as metadata, the identifiers of the SharePoint groups or users permitted to read the source document. The Retrieve stage attaches a filter on every query restricting results to chunks whose permitted-reader set overlaps the asking user's group membership. This is the pattern Azure AI Search packages as "security trimming"; chapter 05 wires it on the Retrieve side.

## Google Drive — the Google Workspace case

For Google Workspace organisations, Drive is the SharePoint-equivalent corpus. Three stock paths.

- **Workflow platform's native Google Drive node with Workspace OAuth.** Every major workflow platform ships a Drive integration. The specialist authors a scheduled ingestion workflow that lists files in a scoped folder, filters by MIME type, pulls each file's content (Google Docs via the native text export, PDFs and Office files via download), and writes to the vector store. Change-notification endpoints are available via the Drive API and can be wired through to drive event-based ingestion when the stock polling cadence is too stale. <!-- needs-research: confirm the current Google Drive change-notification API shape and pricing / quota for workflow-platform use at date of use. -->
- **Vertex AI Search / Vertex AI Agent Builder with the Google Drive data source.** For Google-Cloud-hosted workflows, Vertex AI Search can connect directly to a Drive folder as a managed data source, performing ingest, chunk, and embed under the hood. <!-- needs-research: confirm current Vertex AI Search / Agent Builder data-source options and feature set at date of use. -->
- **Google Workspace domain-wide delegation for enterprise-scope ingestion.** Where the ingestion needs to run as a service identity across many users' Drives (a shared-drives-plus-personal-drives scope), a domain-wide delegation configuration lets the service identity act on behalf of individual users. This is a governance decision: the organisation grants broad access to the ingestion service; the specialist must ensure the Retrieve-stage ACL filter actually restricts answers back to the asking user's allowed documents. Without that filter, the broad access becomes a broad leak.

Google Drive's sharing model (owner, editor, viewer, link-sharing, shared-drive membership) is the ACL the Ingest stage captures and propagates as metadata. The Retrieve stage then filters by the asking user's identity against that metadata. For link-shared documents the "allowed reader" set is "anyone with the link" — a case the specialist has to decide whether to include at all; many governance teams require ingestion to skip link-shared documents to preserve the principle that everything in the knowledge base has an explicit allow-list.

## Notion — the knowledge-app case

Notion is an increasingly common knowledge source for product, engineering, and operations documentation. Two stock paths.

- **Workflow platform's native Notion node.** Every major platform ships a Notion integration. The specialist authors a scheduled ingestion workflow that queries a Notion database or page tree via the platform's Notion node, extracts rich-text content, and writes to the vector store. Notion's block model (every page is a tree of blocks of different types) means the extraction step is slightly more involved than "pull plain text"; the native integration handles most of this, but document-structure-aware chunking (chapter 05) wants to respect Notion's heading hierarchy, so the specialist keeps the heading context on each chunk's metadata.
- **Notion API directly via an HTTP node.** When the native integration is insufficient — for instance, to pull block children recursively with specific block-type filters — an HTTP node authenticated against Notion's integration token is the fallback. The specialist still avoids writing a persistent parser; a single HTTP call plus the platform's JSON handling nodes is "using the connector" in spirit.

Notion's permission model (workspace access, shared-page permissions, teamspace membership) is less fine-grained than SharePoint's but still needs to propagate. The Ingest stage records the teamspace or workspace scope on each chunk's metadata; the Retrieve stage filters by it. For a public-to-the-organisation knowledge base this filter is a no-op but should still exist as the governance surface it will become once the organisation expands.

## Confluence — the Atlassian case

Confluence is the Atlassian-stack counterpart to Notion and SharePoint for engineering-centric organisations. Two stock paths.

- **Workflow platform's native Confluence node.** The stock path. The specialist authors a scheduled ingestion workflow that pulls pages from a Confluence space via the platform integration, converts the storage format (Confluence's XHTML-flavoured markup) to plain text or markdown, and writes to the vector store.
- **Atlassian's Confluence REST API directly via an HTTP node.** For deeper queries — pulling by CQL (Confluence Query Language) filters, pulling specific space hierarchies, resolving labels — the HTTP-node path lets the specialist tune the query without reinventing the authentication.

Confluence's permission model (space permissions, page restrictions, group memberships) is preserved by pulling the restrictions alongside each page and attaching them as chunk metadata. Atlassian's model of inheritance (child pages inherit parent restrictions unless overridden) means the Ingest stage has to resolve the effective permission per page rather than per parent; the platform connector handles most of this, but the specialist verifies it on a spot-check during build-out.

## S3 — the object-store case

S3 (and the equivalent Google Cloud Storage, Azure Blob Storage) is the generic object-store case for organisations that park unstructured knowledge in a bucket rather than a collaboration tool. Three stock paths.

- **Amazon Bedrock Knowledge Bases with S3 as the data source.** The default managed path for AWS-centric organisations. Point the Knowledge Base at an S3 prefix; configure the chunking and embedding; the managed service handles the Ingest / Chunk / Embed trio and writes to the chosen backing store (OpenSearch Serverless, Aurora with pgvector, Pinecone, or Redis Enterprise Cloud among others <!-- needs-research: confirm the current roster of Bedrock Knowledge Base backing stores at date of use -->). The Retrieve and Answer stages come from the `RetrieveAndGenerate` API.
- **Azure AI Search indexer with the Blob Storage data source.** The Azure counterpart for Azure-centric organisations storing documents in Blob. Same shape as SharePoint on the indexer — pull, crack, chunk, embed, write.
- **Workflow platform's native S3 node for self-managed ingestion.** When the managed path is not available or not wanted, the specialist authors a scheduled workflow with the platform's S3 node, lists objects, pulls them, parses according to type (PDFs through a parsing node, plain text direct, Word / PowerPoint through a document-intelligence service), and writes to the vector store.

S3 has no document-level user ACL in the way SharePoint or Drive do; permission on S3 is bucket- and key-level, managed through IAM. The specialist's permission-propagation question on S3 is different: it is "does this bucket (or key prefix) correspond to a single access scope, or does the specialist need to maintain the mapping of key prefix to user group explicitly in chunk metadata?" The answer is almost always "ingest from access-scoped prefixes only, and record the scope on each chunk" — mixing documents from different access scopes under one prefix and trying to reconstruct the mapping at query time is a design smell.

## The permission-propagation seam

Across all five sources, the pattern is the same: at Ingest, capture the source document's access-control surface (SharePoint ACLs, Drive sharing settings, Notion workspace / teamspace scope, Confluence space + page restrictions, S3 key prefix access scope) and attach it to every chunk as metadata. At Retrieve, filter the query by the asking user's identity against that metadata. Chapter 05 wires the filter; this chapter is where the metadata gets populated.

Four pitfalls the specialist should know by name.

- **Ingesting more than the retrieval filter will ever release.** If the Ingest service identity has broad access and the Retrieve filter works correctly, the result is still that an engineer with admin access to the vector store can see every chunk. Minimising ingestion scope to only what any downstream user might legitimately see is a governance control the specialist defends to the risk team. Over-broad ingestion is a secondary breach surface.
- **Stale permissions after a source-document revoke.** A SharePoint document is un-shared from a user at 10:00. The nightly Ingest does not run until 02:00 the next day. For sixteen hours, the Retrieve filter, acting on the previous night's metadata, could still return the chunk to the un-shared user. This is a known class of risk; the specialist either shortens the Ingest cadence, implements a live ACL check at Retrieve (calling back to the source system per hit — expensive, not every platform supports it), or accepts the residual window and documents it. `mod-109` will revisit this trade-off.
- **Group membership changes.** Users move teams, get new memberships, lose old ones. The Retrieve filter uses the asking user's *current* group membership (resolved at query time from the identity provider), not a cached snapshot. The specialist checks the workflow platform's identity integration is pulling live group membership on every query, not caching it.
- **Public / link-shared documents.** Google Drive link-sharing, Notion public pages, SharePoint "anyone" links — the ACL on these is effectively "everyone", which collapses the filter. The specialist decides with the governance team whether to include them at all. Default to excluding; opt in deliberately for a specific scope.

## Freshness — scheduled, event-driven, or hybrid

Ingestion cadence is a defensible choice, not a default. Three shapes.

- **Scheduled (polling).** Nightly is the overwhelming default. Hourly for high-churn corpora. The platform's native scheduler handles the cadence; the specialist monitors success.
- **Event-driven.** The source system notifies the workflow platform of a change (SharePoint's `onFileChanged` through Microsoft Graph change notifications, Drive's push notifications via webhook subscription, S3's `ObjectCreated` and `ObjectRemoved` events via EventBridge, Notion's limited webhook surface, Confluence's webhook subscription). The workflow platform picks up the event and re-embeds the single changed document. This gives near-real-time freshness at the cost of more complex configuration and the obligation to also handle deletions.
- **Hybrid.** Event-driven for day-to-day updates, scheduled full-reconcile nightly or weekly to catch anything the event path dropped. This is the shape mature enterprise deployments converge on.

The cadence is defended against the freshness SLO the stakeholder actually needs. A compliance manual that updates quarterly does not need event-driven ingestion. A pricing document that updates daily probably does. A product status page the executive assistant uses for live customer response very much does.

## When the connector is NOT enough — the data-engineering handoff

This chapter's premise is "use the platform connector". The handoff case is when the platform connector is not enough. Four patterns the specialist can recognise.

- **The ingestion joins across multiple source systems.** A single knowledge base needs to combine SharePoint policy documents with Salesforce case notes with Jira ticket history with confluence runbooks. The specialist's scheduled ingestion workflow becomes an ETL job in everything but name. Hand it to the data-engineering team; the specialist consumes the resulting store.
- **The ingestion performs de-duplication, reconciliation, or master-data joining across sources.** When two sources both describe the same entity and a reconciliation step is needed to avoid duplicate chunks with conflicting content, that is data-engineering work. The specialist's workflow consumes the reconciled output.
- **The ingestion applies a retention or legal-hold policy.** When documents must be excluded from the knowledge base based on legal hold, DSAR (data-subject-access-request) scoping, or jurisdictional restrictions, the policy enforcement is a governed data-management surface. Hand it to the data-engineering / legal-ops team.
- **The ingestion volume outruns the workflow platform's scheduler.** Millions of documents per refresh, millions of events per day — that is ETL-scale orchestration. Hand it to a batch / stream processing platform (Airflow, Dagster, Prefect, dbt, native cloud data pipelines). The specialist describes the shape; the data-engineering team builds the pipeline.

Chapter 07 is explicit about these handoffs.

## Chapter summary

- Use the platform connector or the managed ingestion service's built-in data source for every one of SharePoint, Google Drive, Notion, Confluence, and S3. Avoid bespoke extractors unless the connector genuinely does not exist and data engineering is not the correct owner.
- Each source has stock paths tailored to the dominant cloud: Azure AI Search indexer + Copilot Studio knowledge source for the Microsoft stack; Vertex AI Search and Workspace APIs for Google; workflow-platform native nodes for Notion and Confluence; Bedrock Knowledge Bases for the AWS-centric S3 case.
- The permission-propagation seam is at Ingest. Capture ACLs or access scope on every chunk as metadata; the Retrieve-stage filter (chapter 05) enforces it at query time. Over-broad ingestion is a secondary breach surface; minimise to only what any downstream user might legitimately see.
- Four permission-propagation pitfalls: over-broad ingestion, stale permissions between refresh cycles, group-membership changes resolved at query time versus at ingest time, and public / link-shared documents collapsing the filter.
- Freshness cadence is a defensible choice: scheduled, event-driven, or hybrid. Defend against the freshness SLO, the per-refresh embedding cost, and the connector's rate limits.
- The data-engineering handoff case: multi-source joins, de-duplication / master-data reconciliation, retention or legal-hold policy, ingestion volumes beyond the workflow platform's scheduler. Describe the shape; let data engineering build the pipeline. Chapter 07 is the deeper discussion.
