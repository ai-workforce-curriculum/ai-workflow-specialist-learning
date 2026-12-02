# Exercise 04: Chunking, Embedding, Top-k, and Metadata Configuration

*__Estimated effort:__ 3 hours · __Output:__ configured Retrieve stage, four-knobs defence memo, metadata filter wired against the ACL schema, ten-query evidence table__*

## Objective

Configure the four tuning knobs — chunking strategy, embedding model, top-k, metadata filters — on the Retrieve stage of the knowledge workflow you have been building, defend every one of them with a trade-off paragraph, wire the ACL filter against the schema exercise 03 produced, and demonstrate the behaviour on ten representative queries. The exercise is the "working depth" discipline from chapter 05 operationalised; the output is a workflow whose retrieval choices a design review can accept.

This is the exercise that's most likely to tempt you into retrieval-engineering territory. Resist. Pick stock knobs within the chapter's stock range, defend them, and note explicitly where you would hand off to `rag-engineer` if the numbers were worse.

Solutions live in the paired `ai-workflow-specialist-solutions` repo.

## Prerequisites

- Completed [chapter 05](../05-chunking-embedding-top-k-and-metadata-filters.md) and [chapter 03](../03-vector-store-selection-by-enterprise-constraint.md) of this module.
- Exercise 03 complete — you have a working ingestion with a permission-metadata schema and a populated vector store.
- A git repo where you commit artefacts under `exercise-04/`.

## Deliverables

All under `exercise-04/`.

- `retrieve-workflow.*` — the workflow export for the Retrieve stage (plus its upstream query-embedding step, since the Retrieve stage embeds the question at run time). This may be a separate workflow from the ingestion workflow in exercise 03, or an extension of exercise 01's skeleton.
- `four-knobs-memo.md` — one defence paragraph per knob (chunking strategy, chunk size + overlap, embedding model, embedding dimensionality, embedding hosting, top-k, each metadata filter dimension). See the chapter 05 trade-off table for the paragraph structure.
- `metadata-filter-config.md` — the exact filter predicate on the Retrieve stage: syntax (Pinecone `$in`, Weaviate `where`, pgvector SQL `WHERE`, Azure AI Search OData, Elasticsearch filter DSL, Chroma `where`), the fields it filters on, and how the asking user's identity is resolved per query against the ACL schema from exercise 03.
- `query-evidence/queries.md` — the ten representative queries you tested against, organised by category (see Steps).
- `query-evidence/runs/` — the raw retrieval output for each of the ten queries: top-k chunks with scores and metadata. Trace format is platform-native.
- `query-evidence/evidence-table.md` — a filled table mapping each query to its category, top-k hits' expected-vs-actual relevance, filter-correctness, and a one-line observation.
- `handoff-signal-memo.md` — a one-page memo on the specific signals YOU would watch for in this workflow that would trigger a `rag-engineer` conversation. Chapter 07 lists the signals; this exercise makes them concrete for your workflow.
- `README.md` — the per-exercise memo tying it together.

## The ten representative queries

Your query set is NOT randomly sampled. It is designed. Four categories, totalling ten queries:

- **Category A — clearly in-scope, fact-lookup (3 queries).** Questions whose answer is clearly in the knowledge base and is a specific fact. Example: "what's the maximum reimbursement for a domestic flight under the T&E policy?" The Retrieve stage must surface the chunk that contains the specific fact.
- **Category B — clearly in-scope, inferential (3 queries).** Questions whose answer is in the knowledge base but requires synthesising across more than one chunk. Example: "can I expense a dinner with a prospective client in a foreign currency?" Multiple chunks (T&E policy, foreign-currency policy, client-entertainment policy) may contribute.
- **Category C — out-of-scope (2 queries).** Questions whose answer is NOT in the knowledge base. Example: "how do I reset my Windows password?" in an HR-policy KB. The Retrieve stage should return either low-score hits or hits that are off-topic; exercise 05 wires the no-answer fallback that notices this.
- **Category D — permission-scoped (2 queries).** Questions that would be answerable for one user but not another, under the ACL schema. Example: in a sales-enablement KB with region-scoped content, a question that only EMEA-region reps should see the answer to. The Retrieve stage must filter out the restricted chunk when the query runs as a user without the required group membership and include it when the query runs as a user who does.

Commit the ten queries in `query-evidence/queries.md` BEFORE running them. The categories are known in advance; the retrieval behaviour you'll observe is not.

## Steps

1. **Pick the knob values.** Author `four-knobs-memo.md` with one defence paragraph per knob. Use chapter 05's defaults as the starting point; defend any departure.
2. **(Re-)run ingestion if a knob change requires it.** Changing chunk strategy, chunk size, or embedding model requires re-chunking / re-embedding the corpus from exercise 03. This is the "same-model-on-both-sides" rule — if you change embedding model here, the vectors in the store are not comparable unless you re-embed. Document the re-index in the memo.
3. **Wire the Retrieve stage** against the chosen vector store. The stage reads the user question, embeds it (SAME model as ingestion), queries top-k, applies metadata filters.
4. **Wire the ACL filter** against the permission schema from exercise 03. Decide how the asking user's identity is resolved at query time (the platform's identity-passthrough surface, an explicit user-group lookup node, a simulated identity if you don't have a real identity provider available). Document the resolution in `metadata-filter-config.md`.
5. **Commit the ten queries** in `query-evidence/queries.md`.
6. **Run the queries.** For Category A, B, and C queries, run each once as an identity with full access. For Category D queries, run each TWICE — once as a user with the required group membership and once as a user without.
7. **Capture the raw output** for each query under `query-evidence/runs/`. For each run, the artefact includes the top-k chunks with their similarity scores and their metadata.
8. **Fill the evidence table** in `query-evidence/evidence-table.md`. Columns: query ID, category, query text, expected behaviour (what you predicted BEFORE running), observed behaviour (what actually happened), delta, observation.
9. **Write `handoff-signal-memo.md`.** Based on the ten queries, which chapter-07 signals would fire on your workflow? What rate of Category A failure would trigger a handoff? What rate of Category D failure would be a security issue rather than a tuning issue?
10. **Write the README** tying all of the above together.
11. **Commit the lot** and tag the commit `mod-106-ex-04`.

## Acceptance criteria

- `four-knobs-memo.md` has one defence paragraph per knob, each naming the choice, the trade-off, and the re-open signal. Generic "500 tokens seems good" is not acceptable; "500 tokens because the corpus is mostly 2-3 paragraph policy sections and this keeps one section plus heading context in a chunk" is.
- The ACL filter is wired against the schema from exercise 03. `metadata-filter-config.md` names the exact predicate shape the vector store speaks and shows the query-time identity resolution.
- `query-evidence/queries.md` commits ten queries across the four categories BEFORE the runs. Reviewer will check the commit timestamp of the file against the earliest run artefact.
- `query-evidence/runs/` contains the raw output for every query (12 runs total — 8 single-identity plus 2×2 Category D).
- `query-evidence/evidence-table.md` has an observation line per query. For Category D, the two rows for the same query show different results between the privileged and unprivileged identity. Reviewer will check.
- `handoff-signal-memo.md` names at least three concrete signals YOU would watch for on this specific workflow, with thresholds. Generic "high no-answer rate" is not sufficient; "Category C fallback rate below 80% on expansion of the query set" is.
- No plaintext credentials or PII in any committed artefact.

## What good looks like

- The defence memo is specific to the corpus. "Chunk size 800 because the policy documents are long-form with Markdown headings, and the Azure AI Search indexer's `SplitSkill` with `maximumPageLength=800` plus a 10% overlap maps to this" is specific. "Chunk size 500" is not specific enough on its own.
- The ACL filter was tested. Category D's two-identity runs produce visibly different top-k outputs — the restricted chunk is present in one run and absent in the other. The table makes the delta obvious.
- The evidence table is honest. When Category B retrieval missed a necessary chunk, the observation column says so, not "the retrieval was fine".
- The handoff memo quotes thresholds. "If the Category A fact-lookup rate drops below 75% once the workflow is live on real queries, I would open the `rag-engineer` handoff conversation — specifically, I would hand over the four-knobs memo, this evidence table, and the production-trace sample."
- The `needs-research` markers from chapter 05 are either re-verified (default values re-confirmed against the current vendor docs on the date of the exercise) or carried forward with a date stamp.

## Stretch goals

- Add a FIFTH category to the query set — a "deliberately ambiguous" query whose correct behaviour is unclear. Note what you learn about the system's edges from how the retrieve + answer chain handles it.
- Re-run the top-k dial at two alternative values (one lower, one higher) on the same ten queries. Produce a before / after mini-table showing which queries changed outcome. This builds the muscle for the "defend the top-k choice" conversation without crossing into a formal eval.
- Wire a SECOND metadata filter dimension (recency or classification). Design a Category E "filter stress" query that exercises the new dimension and run it.
- Have a colleague who has NOT read the module open the Retrieve configuration and the `four-knobs-memo.md`. Ask them to defend each knob choice back to you. Note where the memo was not self-sufficient and patch the memo.
- Write a one-paragraph `embedding-swap-cost.md` documenting what it would take — operationally — to move from your chosen embedding model to a different one. This is the artefact you'd want on hand when a residency decision or a cost pressure forces the swap later.
