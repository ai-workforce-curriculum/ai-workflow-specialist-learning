# Quiz 01 — RAG as a Workflow Step: Knowledge Workflows

**Covers:** all seven chapters of `mod-106-rag-as-a-workflow-step`.

**Format:** 12 multiple-choice questions, one correct answer each. Try the whole quiz before reading the answer key at the bottom. Each explanation points back to the chapter it comes from so you can re-read the relevant section when you miss a question.

**How to use this quiz.** Treat a miss as a *reading cue*, not a score. The questions probe understanding of how the seven chapters compose into a knowledge workflow a specialist can defend — the three RAG flavours and the lane-boundary preview, the five-stage chain with its build-time / run-time boundary, vector-store selection by enterprise constraint set, ingestion-connector wiring with permission propagation, the four tuning knobs defended on the trade-off table, the structured-citation Answer stage with its three-branch fallback, and the handoff signals to `rag-engineer` and `context-engineer`.

---

## Question 1 — what a workflow-step RAG actually is

Chapter 01 is explicit that RAG at the workflow-step altitude is NOT the same object as RAG inside a research notebook or a bespoke application. Which statement matches the chapter's framing?

- **A.** They are the same object — all three call an embedding model, store vectors, and retrieve nearest neighbours — so the specialist can borrow the notebook habits wholesale.
- **B.** A workflow-step RAG is a graph the specialist builds on a platform. That graph shape forces three constraints the notebook RAG does not have: the chain is **readable by a non-engineer** (five labelled stages a stakeholder can point at), the retrieval configuration is a **set of defensible dials** (chunk size, top-k, embedding model — each defended with a trade-off paragraph, not a leaderboard screenshot), and the answer is **grounded and cited** (every claim carries a source link and the workflow has an explicit "not in KB" fallback).
- **C.** A workflow-step RAG is always weaker than a notebook or SDK pipeline because the platform strips features; the specialist should move to a code-step implementation the moment the chain gets complex.
- **D.** Workflow-step RAG only differs from notebook RAG in which vector store is used — pick a managed one and the distinction disappears.

## Question 2 — holding the line on which flavour of RAG

Chapter 01 names three flavours of RAG in the specialist's lane — Q&A over an internal knowledge base, policy / document lookup inside a larger workflow, and retrieval-augmented drafting — and argues that naming the flavour is a design-review discipline. Which statement matches?

- **A.** "It's a RAG thing" is a defensible answer in design review; naming the flavour is implementation detail nobody reads.
- **B.** The three flavours differ in trigger, in what the Answer stage emits, and in how the no-answer fallback behaves. A specialist who can name which flavour a request belongs to can hold the line on scope ("that's a Q&A workflow, not a drafting workflow — the fallback branch has to behave differently" is a defensible paragraph). "It's a RAG thing" is not.
- **C.** All three flavours are internally identical; naming one is useful to stakeholders but makes no difference to the chain the specialist builds.
- **D.** The specialist should always build the retrieval-augmented drafting flavour — it subsumes the other two and lets one workflow cover every request.

## Question 3 — the build-time versus run-time boundary

Chapter 02 draws the five-stage chain and names the boundary between the top row (build time) and the bottom row (run time). Which statement matches the chapter's framing?

- **A.** All five stages run on every user query; the "cadence" discussion is relevant only to the Ingest connector's rate-limit budget.
- **B.** Ingest, Chunk, and Embed run at build time on a cadence; Retrieve and Answer run at run time on every user question. The one arrow that crosses the boundary is Vector store → Retrieve. The boundary governs four conversations with the stakeholder — freshness (Ingest cadence), per-query cost (dominated by Retrieve embedding + Answer LLM call; Ingest amortises), latency (the user sees Retrieve + Answer, not Ingest), and failure-mode diagnosis (is Retrieve missing the chunk, is the chunk absent from the index, is Answer ignoring a retrieved chunk).
- **C.** Ingest runs at run time per query (fresh pull from the source); Chunk, Embed, Retrieve, and Answer all run at build time ahead of the first question.
- **D.** The boundary is a diagramming convenience; there is no operational difference between the stages.

## Question 4 — the same-model-on-both-sides rule

Chapter 02 (and reinforced by chapter 05) commits to a specific invariant about the embedding model. A specialist tunes the Ingest pipeline to use `text-embedding-3-small` and later points the Retrieve stage at `text-embedding-3-large` "because it ranks higher on leaderboards". Which description matches the chapter?

- **A.** The two models can be mixed because embedding spaces are interoperable; retrieval quality may vary slightly but the vectors remain comparable.
- **B.** The embedding used at Ingest (over documents) and the embedding used at Retrieve (over the user query) MUST be the same model and the same dimensionality. Mixing is not "slightly worse retrieval"; it is incoherent vectors — the query vector and the chunk vectors live in different spaces. Changing the embedding model is therefore a **re-index operation**: every chunk has to be re-embedded, and the version log records the embedding model AND version alongside the vector-store contents.
- **C.** The models have to match only when the dimensionality differs; same-dimensionality models from different vendors can be swapped freely.
- **D.** The rule is advisory — the specialist can hot-swap the embedding model whenever a better leaderboard entry appears.

## Question 5 — vector-store selection by constraint, not benchmark

Chapter 03 commits to a specific framing for how the specialist picks a vector store. Which statement matches the chapter?

- **A.** Pick by benchmark. Read the latest MTEB leaderboard and the most recent vector-database comparison blog; choose the store with the headline recall numbers.
- **B.** Pick by matching the enterprise constraint set across five axes: **cloud residency and data governance**, **scale**, **cost model**, **existing stack** (what is already on the floor), and **access control / permission propagation** (can the store filter by metadata and support security-trimming). Benchmark numbers are tiebreakers at best, not primary inputs. The trade-off table is a *filter* — read the stakeholder's constraints, strike through rows that fail a hard constraint (residency usually eliminates two or three on the spot), and defend the remaining choice on the axes that remain.
- **C.** Pick whichever store the chosen agent framework recommends in its documentation; it will be aligned with current best practice.
- **D.** Pick the store with the newest release; the vector-database space moves fast and recency is a reliable proxy for quality.

## Question 6 — which store "picks itself" for a Microsoft-centric enterprise

Chapter 03's decision shortcuts cover the typical cases. A 40,000-employee professional-services firm on Microsoft 365, Azure, and Copilot Studio wants retrieval over its SharePoint corpus; security trimming is a hard requirement. Which description matches the chapter's shortcut?

- **A.** Pinecone — the default of last resort is always the right pick when scale is in the millions of vectors.
- **B.** Azure AI Search picks itself. The indexer pipeline (SharePoint data source + `SplitSkill` + `AzureOpenAIEmbeddingSkill`) collapses Ingest / Chunk / Embed into one configured object; security trimming at query time propagates document-level ACLs natively; the Azure tenant is the governance boundary; and the first-class integration with Copilot Studio and Power Automate is already on the floor. The "we're a Microsoft shop" shortcut is one of the chapter's explicit tiebreakers.
- **C.** Chroma — ship on the notebook store first and migrate later once the shape is proven.
- **D.** pgvector — vectors live next to source rows, so any Microsoft-stack organisation can bolt it onto Azure Database for PostgreSQL.

## Question 7 — the permission-propagation seam at Ingest

Chapter 04 is explicit about where access-control propagation lives. A specialist pulls every document from a SharePoint site, embeds them all, and the Retrieve node returns matching chunks to any user who queries. Which description matches the chapter's diagnosis and remedy?

- **A.** Permission propagation is the vector store's responsibility; the specialist does not need to populate anything specific at Ingest.
- **B.** Permission propagation lives at the **Ingest** stage. For every one of SharePoint, Google Drive, Notion, Confluence, and S3, the pattern is the same: capture the source document's access-control surface (SharePoint ACLs, Drive sharing settings, Notion workspace / teamspace scope, Confluence space + page restrictions, S3 key prefix access scope) and attach it to every chunk as metadata (an `allowed_reader_ids` field or source-equivalent). The Retrieve stage then applies a per-query filter restricting results to chunks the asking user is allowed to see. Omit the ingest-time metadata and the Retrieve filter has nothing to filter against. Over-broad ingestion is a secondary breach surface in its own right — minimise ingestion scope to only what any downstream user might legitimately see.
- **C.** Permission propagation is a UI-layer concern; the frontend filters the chunks after the workflow returns them.
- **D.** Permission propagation only applies to SharePoint via security trimming; Drive, Notion, Confluence, and S3 are out of scope because their ACL models differ.

## Question 8 — freshness cadence and the data-engineering handoff

Chapter 04 pins ingestion cadence as a defensible choice and names four patterns that signal the ingestion has outgrown the specialist's lane. Which description matches the chapter?

- **A.** Cadence is a default — always nightly — and the specialist does not need to defend it. Any ingestion a workflow platform can schedule belongs with the specialist regardless of volume or complexity.
- **B.** Cadence is one of scheduled (polling, nightly is the overwhelming default; hourly for high-churn corpora), event-driven (source-side change notifications — SharePoint `onFileChanged`, Drive push notifications, S3 `ObjectCreated` — re-embed only the changed document), or hybrid (event-driven day-to-day plus scheduled full-reconcile). The specialist defends it against the stakeholder's freshness SLO, the per-refresh embedding cost, and the connector's rate limits. The ingestion leaves the specialist's lane and becomes a **data-engineering** job when it joins across multiple source systems, performs de-duplication or master-data reconciliation, applies a retention or legal-hold policy, or when ingestion volume outruns the workflow platform's scheduler.
- **C.** Event-driven is always correct; scheduled polling is a legacy pattern the specialist should refuse.
- **D.** The specialist owns every ingestion regardless of scale; data engineering is only relevant once the workflow is multi-turn.

## Question 9 — chunk size and overlap, defended with a paragraph

Chapter 05 commits to a specific applied-workflow default range for chunking size and overlap and an explicit discipline for how the choice is written up. Which description matches?

- **A.** Always chunk at 128 tokens with zero overlap; smaller chunks maximise retrieval precision.
- **B.** Always chunk at 8,000 tokens; larger chunks capture more context and let one retrieval cover the whole answer.
- **C.** Generic enterprise RAG lands most workflows in the **500–1,000 tokens per chunk** range with **10–20% overlap**. Too-small chunks (sub-200 tokens) lose the connective tissue between claim and evidence; too-large chunks (multi-thousand tokens) dilute the embedding's representation and reduce retrieval precision. Overlap is the hedge against the "answer straddles a chunk boundary" failure. The specialist's defence paragraph in the design memo names the choice, names the alternative considered, names the trade-off, and names the **signal that would re-open the decision** (e.g., "no-answer fallback rate exceeds ~10% on real queries → revisit chunking"). Chapter 07 cites this memo as a handoff artefact to `rag-engineer` when the retrieval problem deepens.
- **D.** The number does not matter; chunk size is irrelevant once native structured output is turned on at the Answer stage.

## Question 10 — top-k defence and where metadata filters get designed

Chapter 05 pins top-k and metadata filters as tuning knobs the specialist defends at working depth. Which description matches the chapter?

- **A.** Top-k defaults to 100 "to maximise recall"; metadata filters are added at the Retrieve stage without touching Chunk / Embed, so new dimensions can be added freely at any time.
- **B.** The stock default range is **k = 3 to k = 10**, starting around 5. The specialist defends against context-budget math (`k × avg_chunk_size` is the floor for the Answer stage's Context slot), diminishing returns (beyond a threshold the next chunks don't change the answer), a noise floor (low-similarity chunks actively hurt the Answer stage by filling the slot with chunks the model has to ignore), and the "answer straddles chunks" hedge. The **ACL filter is mandatory** (populated from source ACLs at Ingest, enforced at Retrieve per query). Source / recency / classification filter dimensions are picked at Chunk time — adding a new filter dimension later means re-chunking or a backfill, so the specialist designs the schema up front.
- **C.** Top-k can be set after Answer-stage tuning is complete; the two choices are independent.
- **D.** Metadata filters are a nice-to-have the specialist adds only when a stakeholder complains; the ACL filter is optional in internal-only workflows.

## Question 11 — the structured-citation Answer prompt and the no-answer fallback

Chapter 06 fixes the Answer stage with a specific structured-output shape and a specific fallback-graph shape. Which description matches?

- **A.** The Answer prompt emits a paragraph of prose with inline markdown links; the frontend parses the prose to extract citations; the no-answer case is handled by having the model politely refuse in the same prose body.
- **B.** The Answer stage's structured output carries `answer`, `citations[]` (each with `chunk_id`, `source_title`, `source_url`, `quoted_excerpt`), and `answer_in_knowledge_base` (plus optionally `confidence`). The downstream router reads `answer_in_knowledge_base` and branches; the downstream renderer reads `citations[]` and formats per channel (Slack `mrkdwn`, Teams adaptive cards, email, widget). The no-answer path is a **first-class branch** with three canonical shapes: Branch A (visibly-different "I don't know, here's what I can see"), Branch B (human escalation / handoff with an SLO), Branch C (alternate-source fallback, used with care and always visibly labelled). The specialist's design memo names which branches are wired.
- **C.** The no-answer path is a special case of Branch C — the workflow should always try an unconstrained-model fallback and only escalate to a human if that also fails.
- **D.** Branch rendering should be hard-coded in the Answer prompt itself ("Format your answer with markdown links to the sources"); authoring the citations as structured data is over-engineering.

## Question 12 — when NOT to hand off to `rag-engineer` or `context-engineer`

Chapter 07 is explicit that the pull to escalate is often wrong. A stakeholder complains "the assistant is answering questions it shouldn't be answering". A specialist's first instinct is to open a `rag-engineer` conversation about retrieval quality. Which description matches the chapter?

- **A.** Always escalate — any complaint about retrieval or answer behaviour belongs with `rag-engineer` or `context-engineer`.
- **B.** The complaint is almost certainly NOT a retrieval-engineering problem. "Answering questions it shouldn't be" is a **scope problem**: fix at Ingest (narrow what is ingested) or at Retrieve (add metadata filters that exclude out-of-scope chunks). The chapter names four cases where the pull to escalate is wrong and the specialist should stay in the lane: (1) complaint is really about scope — fix with chapter 04 / 05; (2) the Answer prompt is really the bug (retrieve returned the right chunks and the model confabulated) — tighten Constraints with chapter 06 and `mod-105`; (3) ingestion is really stale — fix the cadence (chapter 04); (4) citation rendering looks broken in a specific channel — fix the per-channel render node (chapter 06). The specialist runs the five-stage diagnostic before opening a handoff.
- **C.** Scope complaints belong with `context-engineer`, because scope is a context-strategy problem.
- **D.** The specialist should rebuild the workflow from scratch rather than try to fix an existing scope leak at Ingest / Retrieve.

---

## Answer key

1. **B.** Chapter 01's "RAG-as-a-workflow-step mental model" section is explicit that a workflow-step RAG sits inside a graph the specialist builds on a platform and that this shape forces three constraints the notebook RAG does not have: readability by a non-engineer (five labelled stages), defensible retrieval dials (not a tuned black box), and grounded + cited answers with an explicit no-KB fallback. A collapses the distinction; C and D invert the lane direction.
2. **B.** Chapter 01's "Three flavours of RAG in the specialist's lane" section pins the three flavours (Q&A over a KB, policy / document lookup inside a larger workflow, retrieval-augmented drafting) and is explicit that naming the flavour is a design-review discipline — the fallback behaviour differs across the three, and the "it's a RAG thing" phrasing is called out as not defensible. A and C deny the distinction; D collapses the three into one shape, which the chapter explicitly argues against.
3. **B.** Chapter 02's "Build-time versus run-time — the boundary that matters" section names all four conversations the boundary governs (freshness, per-query cost, latency, failure-mode diagnosis) and the single arrow (Vector store → Retrieve) that crosses the line. A, C, and D either collapse the boundary, invert it, or deny its operational meaning — all of which the chapter addresses head-on.
4. **B.** Chapter 02's Stage 3 — Embed section (and the same-model rule in chapter 05) is explicit: the same embedding model (and dimensionality) must be used at Ingest and at Retrieve or the vectors are incoherent, and changing the model is a re-index operation. The version log records the embedding model and version alongside the vector-store contents. A and C relax the invariant; D treats it as advisory, which the chapter does not.
5. **B.** Chapter 03's "enterprise constraint set — the five axes" section names residency, scale, cost, existing stack, and ACL / permission-filter capability as the axes the specialist defends against. The chapter is explicit that benchmark numbers are tiebreakers at best and that "choosing by benchmark", "choosing the shiny option because it demos well", and "ignoring the stack already on the floor" are the three dominant failure modes this chapter prevents. The table is a filter, not a ranking.
6. **B.** Chapter 03's decision shortcuts list "we're a Microsoft shop → Azure AI Search" verbatim and chapter 04's SharePoint section names the indexer pipeline (SharePoint data source + `SplitSkill` + `AzureOpenAIEmbeddingSkill`) with built-in security trimming as the default for Copilot Studio / Microsoft-365-centric workflows. A, C, and D all ignore the existing-stack axis — the chapter is explicit that the store the platform already speaks and the operations team already runs beats any vendor-agnostic alternative.
7. **B.** Chapter 04's "Permission-propagation seam" section commits to the pattern across all five sources: capture ACLs at Ingest, attach to every chunk as metadata, filter at Retrieve by the asking user's identity. The chapter also names four pitfalls — over-broad ingestion, stale permissions between refresh cycles, group-membership changes resolved at query time, and public / link-shared documents collapsing the filter. A and C offload the seam to the wrong layer; D ignores that chapter 04 catalogues the Google / Notion / Confluence / S3 variants explicitly.
8. **B.** Chapter 04's "Freshness" section lists scheduled, event-driven, and hybrid as the three shapes and pins the three constraints the cadence is defended against (freshness SLO, per-refresh embedding cost, connector rate limits). The "When the connector is NOT enough" section names all four data-engineering handoff patterns verbatim — cross-source joins, de-duplication / master-data reconciliation, retention / legal-hold policy, ETL-scale volume. A, C, and D either flatten the cadence choice, deny the handoff, or over-extend the specialist's lane.
9. **C.** Chapter 05's "How big — chunk size and overlap" section commits to the 500–1,000 tokens + 10–20% overlap range as the applied-workflow default, names the specific failure modes of too-small and too-large chunks, and prescribes the defence-paragraph discipline with a named re-open signal. The chapter also pins this memo as the handoff artefact to `rag-engineer` referenced in chapter 07. A and B invert the range; D confuses the Answer-stage structured-output surface with the Chunk-stage tuning knob.
10. **B.** Chapter 05's Knob 3 (top-k) section names the k = 3–10 default range, the four constraints the choice defends against (context-budget math, diminishing returns, noise floor, straddled-answer hedge), and Knob 4 (metadata filters) is explicit that the ACL filter is mandatory and that filter dimensions must be designed at Chunk time because adding one later means re-chunking or a backfill. A inverts the default; C and D downgrade the ACL filter or decouple metadata design from the ingest schema.
11. **B.** Chapter 06's "The structured-citation prompt pattern" section pins the exact schema (`answer`, `citations[]` with `chunk_id` / `source_title` / `source_url` / `quoted_excerpt`, `answer_in_knowledge_base`, optional `confidence`) and names the three canonical fallback branches (A visible-to-user, B human escalation, C alternate-source used with care) plus the design-memo discipline of naming which branches are wired. The "Rendering the source-link in the channel" section is explicit that hard-coding the render in the Answer prompt is the common mistake; structured citation data plus per-channel render nodes is the right shape. A, C, and D each adopt one of the chapter's named anti-patterns.
12. **B.** Chapter 07's "When to NOT hand off" section names all four cases verbatim (scope → fix with chapter 04 / 05, Answer-prompt bug → fix with chapter 06 / `mod-105`, ingestion staleness → fix the cadence, channel render → fix the per-channel node) and explicitly pins the discipline: run the five-stage diagnostic from chapter 02 to localise the failure before opening a handoff. A inverts the chapter's thesis; C misassigns the scope problem; D over-reacts to a tunable issue with a rebuild.
