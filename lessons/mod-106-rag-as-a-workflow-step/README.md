# mod-106-rag-as-a-workflow-step: RAG as a Workflow Step — Knowledge Workflows

**Estimated effort:** 14 hours

By the end of [mod-105](../mod-105-workflow-prompt-engineering) you could author a workflow-step prompt against the role / task / context / constraints / format skeleton, compose prompts into pre-process → extract → validate → post-process chains, pack upstream data into the Context slot inside an explicit context budget, and version the prompt under a change log. The one thing that prompt could not yet do is answer a question whose answer is not already in the model's weights. The moment a stakeholder says "answer this using OUR policy manual" or "draft this using OUR win stories", the Context slot has to be fed from an external knowledge store at run time. This module is the discipline for designing, wiring, and shipping that feeding step — retrieval-augmented generation — as a chain of workflow steps the specialist owns at applied depth.

Everything downstream in the track inherits from the primitives this module makes concrete. [mod-107](../mod-107-agent-configuration-in-workflows) wraps the retrieve stage this module teaches in a `search_knowledge_base` tool; [mod-108](../mod-108-workflow-observability-and-evaluation) traces retrieval hit rate, citation rate, and no-answer rate as first-class observability metrics; [mod-109](../mod-109-workflow-guardrails-and-data-governance) adds the semantic guardrails on top of the ACL-propagation and citation hygiene this module installs; [mod-110](../mod-110-workflow-deployment-and-lifecycle) versions the ingestion + vector-store + prompt artefact as one deployable unit.

## Learning objectives

- Design a knowledge workflow — ingest → chunk → embed → retrieve → answer — as a chain of workflow steps that a non-engineer stakeholder can read
- Choose an off-the-shelf vector store (Pinecone / Weaviate / Chroma / pgvector / Azure AI Search / Elasticsearch) by matching the enterprise constraint set (cloud residency, scale, cost, existing stack) — not by chasing the newest benchmark
- Wire document ingestion from the common enterprise knowledge stores — SharePoint, Google Drive, Notion, Confluence, S3 — using the platform connectors rather than reinventing extractors
- Configure chunking strategy, embedding model, top-k retrieval, and metadata filters at a working depth — defending each choice with the trade-off table
- Add citation / source-link to the answer step so the end user can verify; wire a "no answer in knowledge base" fallback
- Cite the boundary to `rag-engineer` (peer, level 30, AI Engineering) on deep retrieval engineering (chunk sweeps, re-rankers, hybrid dense + sparse, retrieval eval harness, custom embedding fine-tune); this curriculum stops at workflow-step depth and links out
- Cite the boundary to `context-engineer` (peer, level 30, AI Engineering) on context-window strategy and multi-turn memory

## Lecture chapters

| # | Chapter | Objective covered |
|---|---|---|
| 01 | [RAG as a workflow step — the landscape](01-rag-as-a-workflow-step-the-landscape.md) | Framing, failure modes, the workflow-step mental model, the three RAG flavours, lane-boundary preview. |
| 02 | [The five-stage knowledge workflow](02-the-five-stage-knowledge-workflow.md) | Ingest → chunk → embed → retrieve → answer as a stakeholder-readable chain; build-time vs run-time boundary; mapping onto the platform. |
| 03 | [Vector store selection by enterprise constraint](03-vector-store-selection-by-enterprise-constraint.md) | Pinecone / Weaviate / Chroma / pgvector / Azure AI Search / Elasticsearch defended against residency, scale, cost, existing stack, and ACL / permission-filter axes. |
| 04 | [Enterprise ingestion connectors](04-enterprise-ingestion-connectors.md) | SharePoint, Google Drive, Notion, Confluence, S3 via platform connectors; permission propagation at Ingest; freshness cadence; data-engineering handoff. |
| 05 | [Chunking, embedding, top-k, and metadata filters](05-chunking-embedding-top-k-and-metadata-filters.md) | The four tunable knobs at working depth; defence-paragraph discipline; the trade-off table; the ACL filter at Retrieve. |
| 06 | [Citation, source-link, and the no-answer fallback](06-citation-source-link-and-no-answer-fallback.md) | Structured-citation prompt pattern; per-channel source-link rendering; three-branch fallback; smoke-test discipline. |
| 07 | [Lane boundary: `rag-engineer` and `context-engineer`](07-lane-boundary-rag-engineer-and-context-engineer.md) | What the specialist does NOT own; the signals that trigger a handoff; the handoff artefacts; the cases where NOT to hand off. |

Chapters are designed to be read in order. Chapter 01 frames the territory and sets the lane boundary to `rag-engineer` and `context-engineer`; chapter 02 draws the five-stage chain every later chapter elaborates; chapter 03 picks the vector store the chain writes into; chapter 04 wires the Ingest stage with permission context preserved; chapter 05 tunes the four knobs on Chunk / Embed / Retrieve; chapter 06 fixes the Answer stage with grounded citations and a no-answer fallback; chapter 07 names the two peer roles the specialist hands off to when the retrieval or context-strategy problem is deeper than this altitude can carry.

## Exercises

| # | Exercise | Pairs with chapter |
|---|---|---|
| 01 | [Knowledge Workflow Shape Sketch](exercises/exercise-01-knowledge-workflow-shape-sketch.md) | 02 |
| 02 | [Vector Store Selection Drill](exercises/exercise-02-vector-store-selection-drill.md) | 03 |
| 03 | [Enterprise Ingestion Connector Wiring](exercises/exercise-03-enterprise-ingestion-connector-wiring.md) | 04 |
| 04 | [Chunking, Embedding, Top-k, and Metadata Configuration](exercises/exercise-04-chunking-embedding-top-k-metadata-configuration.md) | 05 |
| 05 | [Citation and No-Answer Fallback Drill](exercises/exercise-05-citation-and-no-answer-fallback-drill.md) | 06 |

Exercises 01, 03, 04, and 05 are hands-on build drills — you actually wire the chain, export the workflow, run the smoke tests, and show the artefacts. Exercise 02 is a research-plus-decision drill whose deliverable is three defensible vector-store memos (one per scenario) paired with a live-documentation-verified trade-off table. Taken together, the five exercises compose into a single working knowledge workflow — exercise 01 builds the skeleton, exercise 03 fills in the Ingest stage, exercise 04 configures the Retrieve stage, exercise 05 closes the Answer stage with citations and the no-answer fallback. The exercise-01 scenario you pick governs the stack for the later exercises.

## Structure

- `01-…md` … `07-…md`: lecture chapters.
- `exercises/`: per-exercise prompts. Solutions live in the paired `ai-workflow-specialist-solutions` repository, not here.
- `labs/`: long-form hands-on labs (populated later in the track).
- `quizzes/`: knowledge checks (populated later in the track).
- `resources.md`: primary-source external references cited across the chapters.

## When you have finished

You should be able to:

1. Draw the five-stage knowledge-workflow chain — Ingest → Chunk → Embed → Retrieve → Answer — on a whiteboard so a non-engineer stakeholder can read it, explicitly mark the build-time / run-time boundary, and predict where a given freshness, cost, latency, or failure-mode question maps on the diagram.
2. Select a vector store from Pinecone / Weaviate / Chroma / pgvector / Azure AI Search / Elasticsearch by filtering against the five enterprise constraint axes (residency, scale, cost, existing stack, ACL / permission filter), rather than by chasing a benchmark, and defend the choice in a design-review memo.
3. Wire an ingestion workflow for SharePoint, Google Drive, Notion, Confluence, or S3 using the platform's native connector or the managed ingestion service's data-source, preserve the source document's access-control context onto every chunk's metadata, defend the ingestion cadence (scheduled / event-driven / hybrid) against freshness, cost, and rate-limit constraints, and recognise the point at which the ingestion is an ETL pipeline that belongs with the data-engineering team.
4. Configure chunking strategy and size, embedding model and dimensionality, top-k, and metadata filters at working depth, defend each choice with a paragraph that names the alternative considered and the re-open signal, wire the ACL filter at the Retrieve stage against the ingestion-time metadata schema, and recognise where the four-knobs tuning leaves the lane and `rag-engineer` picks up.
5. Author an Answer-stage prompt whose structured output carries `answer`, `citations[]` with `source_url` and `quoted_excerpt`, and `answer_in_knowledge_base`; render the citations correctly in two distinct user-facing channels; wire a visible "I don't know — this isn't in the knowledge base" fallback (plus an optional human-escalation branch); and smoke-test the fallback on a deliberately-out-of-KB question before shipping.
6. Name the lane boundary to `rag-engineer` (deep retrieval engineering — chunk sweeps, re-rankers, hybrid retrieval, eval harnesses, custom embedding fine-tune) and `context-engineer` (context-window strategy and multi-turn memory) precisely, recognise the concrete signals that trigger a handoff, and deliver the handoff artefacts (chain diagram, store memo, ingestion memo, four-knobs memo, Answer prompt, smoke-test set, in-production trace sample) that compress the peer role's ramp-up time.
7. Recognise the cases where the pull to escalate is wrong — the complaint is about scope, the Answer prompt is really the bug, ingestion is really stale, the channel render is really broken — and diagnose inside the five-stage shape before opening a handoff conversation.

The next module, [mod-107-agent-configuration-in-workflows](../mod-107-agent-configuration-in-workflows), wraps the retrieve stage this module teaches into a `search_knowledge_base` tool that an agent loop calls — the retrieval configuration this module defended carries over unchanged.
