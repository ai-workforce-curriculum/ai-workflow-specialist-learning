# Exercise 02: Vector Store Selection Drill

*__Estimated effort:__ 2 hours · __Output:__ constraint-set document, filled trade-off table, selection memo for three distinct scenarios__*

## Objective

Choose the right vector store for three distinct enterprise scenarios by matching the constraint set — residency, scale, cost, existing stack, access control — not by chasing benchmark numbers. The exercise is deliberately a decision drill rather than a build drill: the output is a reviewable memo per scenario that a stakeholder, a security reviewer, and a successor specialist can read and understand the choice from. Running three distinct scenarios in one pass is what forces you off the "default to Pinecone / default to pgvector" instinct and into actually weighing the axes.

Solutions live in the paired `ai-workflow-specialist-solutions` repo.

## Prerequisites

- Completed [chapter 03](../03-vector-store-selection-by-enterprise-constraint.md) of this module.
- Open access to the current vendor documentation for Pinecone, Weaviate, Chroma, pgvector, Azure AI Search, and Elasticsearch — you WILL need to re-verify pricing, scale, and feature claims against the live documentation.
- A git repo where you commit exercise artefacts under `exercise-02/`.

## The three scenarios (run all three)

- **Scenario A — Regulated financial services.** A European retail bank wants a RAG workflow over its internal compliance policy corpus (~250k chunks, growing ~15% / year). GDPR applies. Data must remain inside the bank's AWS tenant in the eu-west-1 region. The bank already runs Postgres (Aurora) for core banking metadata and runs Elasticsearch for logs. The workflow platform is n8n hosted self-managed in the bank's VPC. Expected query load: 2,000 queries / day at launch, 20,000 / day at 12 months. ACL on source documents is Active Directory group based.
- **Scenario B — Microsoft-centric enterprise.** A 40,000-employee professional-services firm on Microsoft 365, Azure, and Copilot Studio. Corpus is 1.2M chunks spread across SharePoint sites, growing ~25% / year. Data stays in the firm's Azure tenant. Workflow platform is Copilot Studio with Power Automate for scheduled ingest. Expected query load: 30,000 queries / day at launch. ACL on source documents is Entra ID group based; security trimming is a hard requirement.
- **Scenario C — Startup building an external customer-facing assistant.** A 50-person startup wants a RAG workflow over its public product documentation (~10k chunks today; could grow to 50k in a year) powering a customer-facing in-product help widget. Data is public already (product docs). The engineering team is small; "fewest things to operate" is a strong weight. Workflow platform is Zapier for the ingest side and a bespoke Next.js app for the retrieve + answer side. Expected query load: 5,000 queries / day at launch, 50,000 / day plausible in 12 months.

## Deliverables

All under `exercise-02/`.

- `constraint-set.md` — a short section per scenario naming, explicitly, the value of each of the five constraint axes (residency, scale at 12 months, cost sensitivity, existing stack, access control). Each axis is one or two sentences. This is the input to the decision.
- `trade-off-table.md` — the trade-off table from chapter 03 filled in WITH YOUR CURRENT RESEARCH against the live vendor docs. Every claim in the table (scale comfort zone, cost model, feature availability, ACL / security-trimming support) is footnoted with a link to the vendor doc you consulted and a `last-verified: YYYY-MM-DD` date. The table will shift as vendors change their offerings; the discipline is to write it off the current documentation, not the chapter.
- `memo-scenario-a.md`, `memo-scenario-b.md`, `memo-scenario-c.md` — one memo per scenario. Shape below.
- `references.md` — the consolidated list of vendor documentation pages you consulted, each with a last-verified date. This is the audit surface.

## Steps

1. **Fill `constraint-set.md`.** One section per scenario, explicit per axis. Do this BEFORE you look at the stores — otherwise you will retro-fit the constraints to the store you already had in mind.
2. **Fill `trade-off-table.md`.** Re-verify every row against the vendor's current documentation. When a claim has changed since chapter 03 was written, mark `<!-- was-X; now-Y; verified YYYY-MM-DD -->`. When you cannot verify a claim within a reasonable search, mark `<!-- needs-research: X -->` and note why. Do NOT invent facts.
3. **For each scenario, write the memo in `memo-scenario-{a,b,c}.md`.** The three memos are NOT a ranking; they are independent decisions. Resist the urge to pick the same store across all three "because it is the best".
4. **Write `references.md`** consolidating the vendor documentation pages you consulted.
5. **Have a colleague (or a reviewer) read ONE of the memos cold** and tell you which store they would have picked for the scenario. If they pick the same store, you have communicated the constraints and the choice. If they pick a different store, that is the useful finding — write the follow-up in a `review-notes.md` and decide whether to re-open the memo.
6. **Commit the lot** and tag the commit `mod-106-ex-02` or equivalent.

## The memo shape (per scenario)

- **Paragraph 1 — the constraints.** Rehearse the scenario's constraint-set row as a paragraph. A reviewer who has NOT read `constraint-set.md` can pick up this memo and understand the decision context.
- **Paragraph 2 — the shortlist.** Which two or three stores survive the hard-constraint filter? Which stores were eliminated on which axis (residency, existing-stack-disjoint, scale too low for comfort, etc.)?
- **Paragraph 3 — the choice.** Which of the shortlist was picked, with the specific deciding axes. "pgvector wins over Elasticsearch here because the corpus is small enough that pgvector's comfort zone covers it, the organisation does not need Elastic's search-engine lineage for this workflow, and the Postgres operations team has more capacity than the Elastic team."
- **Paragraph 4 — what the choice CANNOT do.** Where does the chosen store hit its ceiling, and what is the re-open signal? "pgvector will struggle past ~3M vectors on a single-instance tier; the re-open signal is a projected growth that crosses that line, or a hybrid-retrieval need we don't currently have."
- **Paragraph 5 — the handoff shape.** Which stage of the five-stage chain (chapter 02) binds to this store choice? Which later exercises or chapters depend on it (chapter 05 for the metadata-filter syntax, chapter 04 for the ingestion connector's compatibility)?

## Acceptance criteria

- `constraint-set.md` has one section per scenario, each with explicit values for all five axes. A reviewer can quote them.
- `trade-off-table.md` has every claim footnoted or marked `needs-research`. No row is left to the chapter's phrasing alone — the discipline is current research.
- The three memos defend three potentially different stores. If the memos pick the same store for all three, the memo for the second and third scenario must explicitly explain why no axis separates them (and reviewers will press on this).
- Each memo covers paragraphs 1–5. A reader who has never seen chapter 03 can read any one memo and understand the choice.
- `references.md` has at least one vendor-documentation link per store you evaluated, with `last-verified` dates.
- No vendor claim in the memos is uncited. If you quote a scale number, a price, a feature, it has a reference. "Pinecone handles 100M vectors comfortably" is not acceptable without a link to the current Pinecone scale documentation.

## What good looks like

- The memos are different in content, not just in which store wins. Scenario B's memo should lean hard on Azure AI Search's indexer skillset integration with Copilot Studio and the native security-trimming surface; Scenario A's memo should lean hard on residency, the Postgres-already-on-the-floor case, and the scale comfort at 20k queries / day; Scenario C's memo should lean hard on "fewest things to operate" and the elasticity question.
- The research is honest. When a vendor's documentation has shifted since chapter 03's text was written, the memo reflects the current documentation, not the chapter. The `<!-- was-X; now-Y -->` markers are visible.
- The eliminated stores are named explicitly. "Pinecone is ruled out for Scenario A because residency can't leave AWS eu-west-1" is explicit; silently not mentioning Pinecone is not.
- The re-open signals in Paragraph 4 are concrete. "Projected growth past 3M vectors" is testable; "if scale increases" is not.

## Stretch goals

- Write a short memo on the ANTI-PATTERN scenario — the fourth memo named `memo-anti-pattern.md`. Pick one of the three scenarios, pick the WRONG store for it, and write a one-page memo explaining WHY it is wrong. This forces you to articulate the trade-off in the opposing direction.
- Add a cost spreadsheet per scenario: estimate annual cost under the chosen store, using the vendor's current pricing. Explicitly flag which numbers are directly quoted vs. estimated.
- For Scenario B, draw the specific indexer + skillset configuration (SharePoint data source + `SplitSkill` + `AzureOpenAIEmbeddingSkill`) in a one-paragraph sketch and name the handoff seam to Copilot Studio.
- Add a "what changes in 12 months" paragraph to each memo: what would a specialist re-verify in a year, and what should the stakeholder watch for that would force a store migration.
