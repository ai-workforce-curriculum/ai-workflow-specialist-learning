# Exercise 03: Enterprise Ingestion Connector Wiring

*__Estimated effort:__ 3 hours · __Output:__ a scheduled ingestion workflow, permission-propagation evidence, cadence memo, refresh run artefacts__*

## Objective

Wire a real ingestion workflow for one of the five enterprise source systems covered in chapter 04 — SharePoint, Google Drive, Notion, Confluence, or S3 — using the platform's native connector (not a bespoke extractor), with permissions preserved onto every chunk's metadata, scheduled on a defended cadence, and running against a small real corpus. This is the first hands-on build exercise in the module; the output is a working ingestion step with evidence.

Solutions live in the paired `ai-workflow-specialist-solutions` repo.

## Prerequisites

- Completed [chapter 04](../04-enterprise-ingestion-connectors.md) of this module.
- Exercise 01 complete (you have a skeleton workflow this exercise's ingestion node replaces the Ingest placeholder on).
- Standing on a workflow platform with a native connector for AT LEAST ONE of the five source systems. The exercise assumes you have access to a test tenant or a sandbox account you can ingest from safely.
- A small real corpus — 20 to 200 documents in the chosen source system. "Real" means has real permission context (at least two access scopes among the documents); not sample PDFs you downloaded off the internet.
- A git repo where you commit artefacts under `exercise-03/`.

## Choose ONE source system and ONE path

Pick the source system that MATCHES your scenario from exercise 01. If scenario 01 was HR-over-SharePoint, do SharePoint here. If it was Engineering-runbook-over-Confluence, do Confluence. If it was Sales-over-Drive, do Drive. If none match (you picked a scenario and a different source now makes sense for your available tenant), explain the scenario shift in a one-paragraph `scenario-shift.md`.

Within the chosen source, pick ONE of the paths chapter 04 named — e.g., for SharePoint: Azure AI Search indexer skillset, Copilot Studio knowledge source, or workflow-platform Microsoft Graph integration. Name the path in the memo's first paragraph.

## Deliverables

All under `exercise-03/`.

- `ingest-workflow.*` — the workflow export (JSON / blueprint / solution / YAML) of the scheduled ingestion workflow. The workflow pulls documents from the source, chunks them (placeholder chunk settings are fine; chunk tuning is exercise 04), embeds them (placeholder is fine; embedding tuning is exercise 04), and writes to a vector store with the chunk metadata including permission context.
- `connector-config.md` — documentation of the connector's authentication shape (OAuth app, service principal, API token, domain-wide delegation), the scopes requested, the identity the ingestion runs as, and where the credential is stored (platform secret store, not inline in the workflow).
- `permission-schema.md` — the exact metadata schema the Ingest stage writes to each chunk for permission propagation. A reviewer can read this and know how the Retrieve-stage ACL filter would query it (exercise 04 will wire the filter itself).
- `cadence-memo.md` — the defence of the ingestion cadence (scheduled / event-driven / hybrid). Shape below.
- `runs/` — raw trace artefacts from at least two ingestion runs: one initial full ingest plus one incremental refresh. Trace format is platform-native (n8n execution log JSON, Make run detail, Power Automate run history, Azure AI Search indexer run history, Bedrock Knowledge Base ingestion-job detail).
- `permission-propagation-evidence/` — spot-check artefacts showing that at least two chunks from two differently-permissioned source documents carry the right `allowed_reader_ids` (or equivalent) metadata in the vector store. Screenshots of the vector-store record or query output are acceptable.
- `README.md` — the per-exercise memo tying it all together.

## Steps

1. **Pick your source system and path.** First paragraph of `README.md`.
2. **Set up the credential.** The connector authenticates against the source using the platform's native credential surface, NOT by pasting a token into the workflow body. Document the credential storage in `connector-config.md`. If your platform does not externalise credentials for the chosen connector, document the workaround and flag it as a governance concern.
3. **Scope the ingest to your small corpus.** Point the connector at a specific SharePoint document library, a specific Drive folder, a specific Notion database, a specific Confluence space, or a specific S3 prefix. Do NOT ingest the whole tenant.
4. **Author the ingestion workflow** as the Ingest + Chunk + Embed segment of your five-stage chain. Each stage is a node (or one managed-service object encapsulating all three if you picked a managed path — Azure AI Search indexer skillset, Bedrock Knowledge Bases, Vertex AI Search datastore).
5. **Design the permission-propagation metadata schema.** Decide which fields capture the source document's access scope (`allowed_reader_ids`, `source_system`, `source_folder`, `confidentiality_tier`, etc.). Commit the schema as `permission-schema.md`.
6. **Run the initial ingest.** Capture the trace. Check the vector store. Spot-check two chunks from two differently-permissioned source documents. Capture evidence under `permission-propagation-evidence/`.
7. **Run an incremental refresh.** Make a small change in the source (modify one document, add one document, delete one document — whichever your connector supports deletion-detection for). Trigger the incremental refresh. Capture the trace. Verify the change propagated. For deletes, explicitly verify the deleted document's chunks are no longer in the store; stale chunks after a source delete is a common failure mode worth catching.
8. **Write the cadence memo.** Shape below.
9. **Write the README** tying together path, scope, schema, cadence, and runs.
10. **Commit the lot** and tag the commit `mod-106-ex-03`.

## Cadence memo shape

- **Paragraph 1** — the freshness SLO your scenario actually needs, named with a number (e.g., "answers from the HR policy KB should not be more than 24 hours stale; a policy change that landed yesterday evening should be answerable today").
- **Paragraph 2** — the cadence you picked (scheduled nightly / scheduled hourly / event-driven / hybrid) and the specific schedule.
- **Paragraph 3** — the cost argument. How many documents refresh per cycle, how many chunks re-embed, what that costs per cycle under your embedding-model choice. Order-of-magnitude is fine; name the assumptions.
- **Paragraph 4** — the rate-limit / fair-use argument. What is the connector's rate limit? Will your cadence approach it under scale growth?
- **Paragraph 5** — the re-open signal. What would cause you to tighten or loosen the cadence later? (Freshness complaint? Cost pressure? A scale shift? An incident where a stale chunk was retrieved?)

## Acceptance criteria

- The ingestion workflow exports as a legible chain. A reviewer can open it and see the connector-pull, the chunking (even if default), the embedding, and the write-to-vector-store.
- The connector is the NATIVE platform connector or a managed-service data source — not a bespoke code-node extractor. If you wrote any code, it is for narrowly-scoped transformation, not for API access to the source.
- `permission-schema.md` names an explicit `allowed_reader_ids` field (or source-system-equivalent). The schema is documented so Exercise 04 can wire the Retrieve-stage filter against it without archaeology.
- `permission-propagation-evidence/` shows at least two chunks from two differently-permissioned source documents with DIFFERENT `allowed_reader_ids` values. A reviewer can see the propagation happened.
- `runs/` contains at least one initial-ingest trace and one incremental-refresh trace. The refresh trace shows the change (add / modify / delete).
- Credentials are stored in the platform secret store, not in the exported workflow. Reviewer will grep the export.
- `cadence-memo.md` covers all five paragraphs. The cadence is defensible against freshness, cost, and rate limits.
- No plaintext credentials or PII in any committed artefact.

## What good looks like

- The ingestion is scoped. "I pointed it at a 50-document document library, not the whole SharePoint site" is the right conservative discipline.
- The permission propagation is spot-checked honestly. The reviewer can see that Document A (owned by Group Finance) produced chunks tagged with the Finance group identifier, and Document B (owned by Group Engineering) produced chunks tagged with the Engineering group identifier. Not "trust me they're different".
- The incremental refresh actually tested a delete. Deletion detection is the single most common failure in enterprise ingestion; catching it now is worth more than catching a modification.
- The cadence memo quotes numbers, not adjectives. "20k documents × 500 tokens per chunk × $0.00002 per 1k tokens = $0.20 per nightly refresh" is defensible; "cheap enough" is not.
- The managed-service path (Azure indexer skillset / Bedrock Knowledge Base / Vertex AI Search) is treated as the real path when you pick it. "The indexer skillset is Ingest + Chunk + Embed collapsed into one configured object" is in the memo, not glossed over.

## Stretch goals

- Wire the SECOND cadence pattern (if you built scheduled, add an event-driven path; if you built event-driven, add a weekly reconcile). Document the hybrid shape in `cadence-memo.md`.
- Add a "what breaks when the source API changes" paragraph: identify the one or two response fields your workflow depends on and document how you would notice if the connector started returning them differently.
- Run a deliberate permission REVOCATION test: un-share one document in the source, let the next refresh run, verify the chunks are removed OR that the permission metadata is updated so the retrieve-side filter would exclude them. Document the lag window.
- Build the same ingestion via a SECOND path on the same source system (e.g., if you built Azure AI Search indexer for SharePoint, also sketch a workflow-platform-native Graph integration) and write a one-paragraph comparison memo.
- Write the data-engineering handoff note: given your current ingestion, what would make it "no longer a workflow step" and who would own it then? One page.
