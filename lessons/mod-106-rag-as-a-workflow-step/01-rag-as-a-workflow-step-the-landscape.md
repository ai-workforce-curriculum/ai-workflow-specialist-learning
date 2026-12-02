# RAG as a workflow step — the landscape

By the end of [`mod-105`](../mod-105-workflow-prompt-engineering) you could author a prompt that honours an upstream contract and a downstream contract, pack upstream data into its Context slot without blowing the context window, and ship it under a change log. The one thing that prompt could not yet do is answer a question whose answer is not already in the model's weights. The moment the business asks "answer this using OUR policy manual", or "draft this proposal using OUR win stories", or "summarise what OUR runbook says about this error", the Context slot has to be fed from an external knowledge store at run time. That feeding step — retrieval-augmented generation — is what this module makes concrete at the workflow-step altitude.

RAG is the single most-requested capability on an enterprise AI workflow backlog. Every department wants a "chat with our docs" surface. Most of them end up with something that demos well on a cherry-picked question and falls apart the moment a real user asks a question the knowledge base nearly but doesn't quite cover. The gap between the demo and the production workflow is not a modelling gap — it is a workflow-step gap. This module is the discipline that closes it from the specialist's seat, and names the boundary where the gap becomes deep retrieval engineering and has to leave the seat entirely.

## Motivation: failure modes this chapter prevents

A level-25 workflow specialist who skips this framing tends to land in one of four failure modes within the first RAG workflow they ship.

- **The "ask the model to know everything" shape.** The specialist hears "the model is wrong about our refund policy" and reaches for a bigger model or a longer prompt, not a knowledge workflow. Six months later the prompt is 3,000 tokens of pasted policy excerpts, the refund policy has been revised twice, nobody updated the prompt, and the model is quietly citing the old policy. The remedy is retrieval, which this module teaches — but only if the specialist frames the problem as a knowledge-source problem rather than a model problem from day one.
- **The demo that dies on ingestion.** The specialist builds a working retrieval chain against a handful of hand-uploaded PDFs, demos it to the stakeholder, and ships it. Three weeks after launch nobody has refreshed the index, SharePoint has moved on, access controls were never propagated from the source documents into the vector store, and a user with limited permissions is now reading a chunk from a document their role does not have access to. Chapter 04 is explicit about this; this chapter names it as the dominant launch-week failure.
- **Climbing into retrieval engineering.** The specialist hits a recall ceiling on the first real evaluation set, reads a blog post about hybrid dense-plus-sparse retrieval with a cross-encoder re-ranker, and starts standing up a retrieval evaluation harness, a chunk-size sweep, and a re-ranker fine-tune. That is `rag-engineer` (level 30, AI Engineering family) work. The specialist's lane is applied retrieval as a workflow step: pick the stock knobs, defend the trade-offs, and hand off when the problem becomes a retrieval-engineering problem rather than a workflow-configuration problem. The lane-boundary section below is explicit and chapter 07 is the deep dive.
- **The ungrounded answer.** The specialist's answer step reads the retrieved chunks and emits a confident, uncited paragraph. The user cannot verify a word of it. The compliance review asks "where did this sentence come from?" and the workflow has no answer. Chapter 06 fixes this — every answer step ships with citations and a "not in knowledge base" fallback — but the framing starts here.

Each failure mode has a concrete remedy later in the module, but every remedy depends on treating the retrieval workflow as a chain of workflow steps that a non-engineer stakeholder can read, rather than as a black-box "AI chatbot" the specialist tunes in a code notebook.

## The RAG-as-a-workflow-step mental model

RAG at the workflow-step altitude is NOT the same object as RAG inside a research notebook or inside a bespoke application. All three end up calling an embedding model, storing vectors, retrieving nearest neighbours, and generating an answer. But the authoring discipline, the artefacts, and the governance surface differ enough that the specialist cannot borrow the research-notebook habits wholesale.

A research-notebook RAG is a pipeline a single engineer wrote. The engineer picked the embedding model from a leaderboard, tuned the chunk size on a small eval set, stored vectors in whatever vector store is fastest to spin up, and pasted the top-k chunks into a prompt. The whole pipeline lives in one Jupyter notebook that the engineer can re-run end-to-end. If anything changes shape, the engineer rewrites the cells.

A workflow-step RAG sits inside a graph the specialist builds on a platform (n8n, Make, Zapier, Power Automate, Copilot Studio, Bedrock Agents, or equivalent — [`mod-103`](../mod-103-low-code-ai-orchestration-platforms) names the stack). Each stage of the retrieval chain is a node in that graph. The upstream edge of the retrieve node is a query — typically authored or extracted by a prior node from an incoming message, ticket, or form. The downstream edge is a set of chunks with metadata attached. The answer node reads that set, calls the model with a RTCCF prompt (the five-ingredient skeleton from [`mod-105`](../mod-105-workflow-prompt-engineering)) whose Context slot is filled from the retrieved chunks, and emits an answer the next node can route into the user-facing channel.

That graph shape forces three constraints on the specialist's RAG that the notebook RAG does not have.

- **The chain is readable by a non-engineer.** A stakeholder who did not build the workflow can open it, see five labelled stages (Ingest, Chunk, Embed, Retrieve, Answer), and reason about where the behaviour they want tuned actually lives. If the stakeholder asks "why is the answer three weeks stale?", the answer is "the ingest node runs nightly — let's move it to hourly", and the stakeholder can see where. Chapter 02 is the deep dive on this shape.
- **The retrieval configuration is a set of defensible dials, not a tuned black box.** Chunk size, overlap, embedding model, top-k, metadata filters — each is a choice the specialist has to defend with a trade-off table, not a leaderboard screenshot. Chapter 05 is the discipline.
- **The answer is grounded and cited.** Every answer carries source links the end user can follow, and the workflow has an explicit "no answer in knowledge base" fallback. Chapter 06 is the discipline. The compliance review this module expects demands both.

## Three flavours of RAG in the specialist's lane

Not every RAG workflow looks the same. At this altitude three recurring shapes cover almost every request the specialist will receive.

### Q&A over an internal knowledge base

The canonical "chat with our docs" case. The stakeholder — IT, HR, Legal, Support Enablement — wants employees or external users to ask a question in natural language and get an answer grounded in a specific document corpus (policy manuals, runbooks, product documentation, onboarding guides). The workflow trigger is an inbound message (Slack, Teams, email, a widget). The answer is a paragraph plus citations. The fallback when the question is out of scope is explicit.

### Policy / document lookup inside a larger workflow

A step in a longer workflow that enriches an upstream event with policy-grounded context. A support-ticket triage workflow retrieves the relevant refund-policy snippet before the LLM decides the response template. A sales-outreach workflow pulls the latest case study for the target industry before the drafting step. The retrieval step is invisible to the end user; the answer step is not a chatbot but a drafter or classifier whose output is the workflow's actual deliverable. This is the shape the module treats as the default — not because it is the most glamorous, but because it is the one that most cleanly composes with everything `mod-105` and `mod-104` already taught.

### Retrieval-augmented drafting

An LLM step that generates long-form content (a proposal, a briefing note, a release summary) whose grounding comes from a retrieval step that pulls prior examples, product specs, or template fragments from a knowledge store. The retrieval is less about "answering a question" and more about "seeding the model with the right examples and constraints". The citation discipline from chapter 06 still applies — the human reviewer of the draft needs to see which stored artefacts shaped which paragraphs.

A specialist who can name which of the three flavours a request belongs to can hold the line on scope. "That's a Q&A workflow, not a drafting workflow — the fallback branch has to behave differently" is a defensible conversation in a design review. "It's a RAG thing" is not.

## Chapter preview

The remaining chapters in this module take the shape this chapter named and go to depth.

| # | Chapter | Objective covered |
|---|---|---|
| 02 | [The five-stage knowledge workflow](02-the-five-stage-knowledge-workflow.md) | Ingest → chunk → embed → retrieve → answer as a stakeholder-readable chain |
| 03 | [Vector store selection by enterprise constraint](03-vector-store-selection-by-enterprise-constraint.md) | Picking Pinecone / Weaviate / Chroma / pgvector / Azure AI Search / Elasticsearch by residency, scale, cost, existing stack |
| 04 | [Enterprise ingestion connectors](04-enterprise-ingestion-connectors.md) | SharePoint, Google Drive, Notion, Confluence, S3 via platform connectors; permission propagation; freshness |
| 05 | [Chunking, embedding, top-k, and metadata filters](05-chunking-embedding-top-k-and-metadata-filters.md) | The four tunable knobs, defended with the trade-off table |
| 06 | [Citation, source-link, and the no-answer fallback](06-citation-source-link-and-no-answer-fallback.md) | Grounded answers end-users can verify; an explicit "not in knowledge base" branch |
| 07 | [Lane boundary: `rag-engineer` and `context-engineer`](07-lane-boundary-rag-engineer-and-context-engineer.md) | Where the specialist stops and the two peer-level-30 roles pick up |

## Lane boundary: what this module owns and what it defers

This module is explicit about two boundaries that are easy to blur the first time the specialist's retrieval numbers start looking shaky.

- **Deep retrieval engineering is `rag-engineer` territory (level 30, AI Engineering family).** Chunk-size sweeps against a labelled eval set, re-ranker selection and fine-tune, hybrid dense-plus-sparse retrieval with a tuned score combination, a retrieval evaluation harness that computes recall@k and MRR against a golden question set, custom embedding fine-tune on in-domain data — that is the `rag-engineer` lane. This module stops at applied workflow-step retrieval: pick a stock embedding model, pick a chunk size against the well-known defaults, pick a top-k against the context budget, defend each choice with a trade-off table, and hand off when the retrieval problem is deeper than a stock-knob-tuning problem. Chapter 07 names the handoff explicitly.
- **Context-window strategy and multi-turn memory are `context-engineer` territory (level 30, AI Engineering family).** How the retrieved context fits inside the model's working window across a multi-turn conversation, how prior turns get summarised or evicted, how working memory is distinguished from knowledge retrieval, how a long-running agent's scratchpad is managed — that is the `context-engineer` lane. This module treats the retrieved chunks as a packed block inside a single-turn RTCCF prompt. The moment a workflow becomes a multi-turn conversational agent with its own memory manager, that is not elaborated inside this module; chapter 07 names the handoff, and [`mod-107`](../mod-107-agent-configuration-in-workflows) names where agent configuration — including the context-engineer-supplied strategy — lands.
- **Enterprise data engineering is co-owned with the data-engineering team.** When the ingestion step is no longer "pull nightly from SharePoint using the platform connector" and becomes "join three warehouse tables, de-duplicate across sources, apply a retention policy, and emit to the vector store on a scheduled Airflow DAG", that is an ETL pipeline, not a workflow step. The specialist's lane is to describe the shape the knowledge workflow needs; the data-engineering team owns the pipeline that feeds it. Chapter 04 is explicit about the seam.

Keeping these boundaries honest matters because retrieval numbers are the most inviting place in the whole track for the specialist to over-reach. The temptation to "just add a re-ranker" or "just build an eval set" is strong the moment a stakeholder complains about recall. Resist it, cite the boundary, and route the request to the role that owns it.

## How this chapter connects

- **Builds on [`mod-105`](../mod-105-workflow-prompt-engineering).** The answer step in every RAG workflow this module teaches is a RTCCF prompt whose Context slot is filled from the retrieve node. The context-packing hygiene from chapter 04 of `mod-105` is the primitive this module reuses; the injection-hygiene discipline at the context seam carries over directly because retrieved document content is exactly the kind of untrusted upstream input that chapter warned about.
- **Builds on [`mod-104`](../mod-104-llm-provider-apis-in-workflows).** The embedding call is an API call like any other; the answer call uses the structured-output surface so citations and source IDs come back in a machine-readable shape; model-tier selection applies to the answer step as much as to any other LLM step.
- **Feeds [`mod-107`](../mod-107-agent-configuration-in-workflows).** An agent that calls a `search_knowledge_base` tool is wrapping the retrieve step this module teaches in a tool-use surface. The retrieve configuration survives unchanged.
- **Feeds [`mod-108`](../mod-108-workflow-observability-and-evaluation).** Every stage of the chain this module authors is a trace node observability picks up. Retrieval-quality metrics (hit rate, citation rate, fallback rate) are the handles [`mod-108`](../mod-108-workflow-observability-and-evaluation) grabs.
- **Feeds [`mod-109`](../mod-109-workflow-guardrails-and-data-governance).** The access-control propagation at ingestion time and the citation discipline at answer time are both governance surfaces. `mod-109` adds the semantic guardrails on top (PII detection, policy compliance, prompt-injection filtering of retrieved content).

## Chapter summary

- RAG at the workflow-step altitude is a chain of nodes a non-engineer stakeholder can read, not a tuned black box inside a notebook. The chain shape is what the rest of the module makes concrete.
- Four dominant failure modes at this level: asking the model to "know" what belongs in retrieval, demo-mode ingestion that dies on launch week, climbing into retrieval engineering, and ungrounded uncited answers.
- Three flavours of RAG in the specialist's lane: Q&A over an internal knowledge base, policy / document lookup inside a larger workflow, and retrieval-augmented drafting. The fallback behaviour differs across the three; naming the flavour is a design-review discipline.
- Deep retrieval engineering — chunk sweeps, re-rankers, hybrid retrieval, eval harnesses, custom embedding fine-tune — is `rag-engineer` territory (level 30). Context-window strategy and multi-turn memory are `context-engineer` territory (level 30). This module stops at applied workflow-step retrieval and names both handoffs.
- The answer step is a RTCCF prompt from `mod-105` whose Context slot is filled from the retrieve node; everything downstream — agents, observability, guardrails — inherits the chain shape this module builds.
