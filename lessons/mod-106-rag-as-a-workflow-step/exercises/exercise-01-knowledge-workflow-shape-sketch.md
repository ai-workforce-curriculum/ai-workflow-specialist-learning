# Exercise 01: Knowledge Workflow Shape Sketch

*__Estimated effort:__ 2 hours · __Output:__ five-stage diagram, labelled chain export, defence memo__*

## Objective

Produce the stakeholder-readable five-stage sketch — Ingest → Chunk → Embed → Retrieve → Answer — for a concrete knowledge workflow of your choosing, build the corresponding skeleton chain on a workflow platform, and defend each stage to a non-engineer reviewer. The point is NOT to ship a fully tuned RAG workflow in two hours — chapter 05's knob tuning and chapter 06's citations land in later exercises. The point is to internalise the shape so that when a stakeholder points at any stage you can say what it does, when it runs, and which later exercise touches it.

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 02](../02-the-five-stage-knowledge-workflow.md) of this module.
- Completed `mod-103` — you have standing on at least one workflow platform (n8n, Zapier, Make, Power Automate, Copilot Studio, or equivalent) and can author on it.
- A git repo (or equivalent versioned store) where you commit exercise artefacts under `exercise-01/`.

## Scenario — pick ONE and commit to it in the memo's first paragraph

- **HR policy Q&A over SharePoint.** A Teams-side chatbot that answers employee questions about PTO, benefits, remote-work policy, and expense rules by grounding in the HR SharePoint site. Audience is "all employees". Data is internal-only.
- **Engineering-runbook lookup over Confluence.** A Slack-side lookup assistant that answers "how do I rotate the credentials on service X" or "what is the incident procedure for region Y" by grounding in the engineering Confluence space. Audience is "the engineering org". Data is internal-only.
- **Sales-enablement research over Google Drive.** A Slack-side assistant that answers "what is our latest pricing for industry X" or "pull the most recent case study on use case Y" by grounding in the sales enablement Drive folder. Audience is "the sales org". Data is internal-confidential.

Pick one. All three deliberately use different stacks so your choice forces a different connector and permission-propagation shape later in the module.

## Deliverables

All deliverables live under `exercise-01/` in your exercise repo. Nothing is "trust me, the whiteboard looked fine".

- `sketch.jpg` (or equivalent hand / whiteboard image) — the pre-platform five-stage sketch described in Step 2. Reviewers value seeing the shape you drew BEFORE you let the platform's node palette narrow your thinking.
- `diagram.md` (or `diagram.png` committed alongside a Mermaid source) — the five-stage diagram for your chosen scenario. Every stage is labelled with (a) what it does for THIS scenario, (b) which cadence it runs on (build-time vs run-time), and (c) one concrete decision you have taken for the stage (connector name, cadence value, placeholder for chunk size, placeholder for embedding model, retrieve top-k placeholder). Placeholders are fine; this exercise is shape, not tuning.
- `workflow-skeleton.*` — the workflow export (JSON for n8n, blueprint for Make, solution zip for Power Automate, screenshots plus YAML for Copilot Studio, etc.) of a skeleton chain where each of the five stages exists as a node — even if several of them are placeholders (an HTTP node that would be replaced by the real connector, a code node that logs "chunk stage would run here"). The skeleton must be structurally the shape of the final workflow; it does not have to be functional end-to-end.
- `runs/` — at least one end-to-end execution trace of the skeleton against a stubbed question, in the platform-native trace format (n8n execution log JSON, Make run detail, Power Automate run history export, Copilot Studio session log, etc.). The stubbed question is committed verbatim alongside the trace as `runs/question.txt` or inline in the trace filename.
- `README.md` — the defence memo. Shape described below.
- `followups.md` — a per-stage table naming which later exercise (02, 03, 04, or 05) resolves each placeholder, and whether the placeholder blocks end-to-end running. Shape described below. This file is what prevents the "I forgot to tune the chunk size before launch" failure.

## Steps

1. **Pick your scenario** and write the first paragraph of `README.md` naming the pick, the audience, and the data sensitivity.
2. **Sketch the five stages on paper first.** Before touching the platform, draw the chain by hand (or in whiteboard software) with the build-time / run-time boundary explicit. Take a photo and include it in the repo as `sketch.jpg` or equivalent — reviewers will value seeing the pre-platform shape.
3. **Translate the sketch into `diagram.md`.** Prefer Mermaid (`flowchart LR`) because it diffs, but any committed image plus a source file is acceptable.
4. **Pick the concrete decision per stage** — just the first-order call. Ingest connector (SharePoint, Confluence, Drive). Ingest cadence (nightly, hourly, event-driven). Chunk strategy placeholder ("recursive character splitter, size TBD in exercise 04"). Embed model placeholder ("`text-embedding-3-small` subject to residency sign-off in exercise 04"). Retrieve top-k placeholder. Answer model (e.g., `gpt-4o-mini`, Claude Sonnet, Gemini Flash).
5. **Build the skeleton chain on the platform.** Each stage is a node. The nodes do not have to do anything real end-to-end — the Retrieve node can return a stubbed chunk, the Answer node can echo the stubbed chunk — but the five-node shape must be present and exportable. Commit the export under `workflow-skeleton.*`.
6. **Run the skeleton end-to-end once with a stubbed question** ("what is our PTO policy?" or an analogous scenario-appropriate question). Capture the per-node trace (platform-specific — n8n execution log JSON, Make run detail, Power Automate run history export) and commit under `runs/`.
7. **Write the defence memo in `README.md`.** Shape below.
8. **Write `followups.md`** naming the later exercise that will fill in each placeholder.
9. **Commit the lot** under `exercise-01/` and tag the commit `mod-106-ex-01` or equivalent.

## The defence memo shape

The memo in `README.md` reads like a short technical handover a successor specialist can absorb in five minutes. Paragraphs, not bullets. Structure:

- **Paragraph 1** — the scenario in one paragraph. Audience, data sensitivity, trigger channel, answer channel.
- **Paragraph 2** — the five-stage chain as narrative. "The Ingest stage pulls from {source} on {cadence} using {connector}. The Chunk stage splits with {strategy placeholder}. The Embed stage runs {embedding model placeholder}. The Retrieve stage queries at top-k = {placeholder} with metadata filters on {dimensions}. The Answer stage calls {model} with a RTCCF prompt grounded in the retrieved chunks."
- **Paragraph 3** — the build-time vs run-time boundary. Which stages run ahead, which run per query, and what that implies for freshness, cost, and latency on THIS scenario.
- **Paragraph 4** — the three stakeholder questions a non-engineer reviewer is most likely to ask about this workflow, and the one-sentence answer each. Pick the three for your scenario; usually they are "why can the answer be N hours stale?", "who can see what?", and "what happens if the answer isn't in the KB?".
- **Paragraph 5** — the deferrals. What is a placeholder and which later exercise picks it up. One sentence naming any delta between the paper sketch and the platform shape belongs here too.

## The `followups.md` shape

A one-page Markdown file whose body is a five-row table — one row per stage — plus a short "shift notes" paragraph beneath it for anything the paper sketch (`sketch.jpg`) and the platform shape (`workflow-skeleton.*`) diverged on. Columns:

- **Stage** — Ingest, Chunk, Embed, Retrieve, or Answer.
- **Placeholder in this exercise** — the exact text from `diagram.md` the later exercise will replace (e.g., "recursive character splitter, size TBD").
- **Resolved in** — the specific later exercise that fills the placeholder in (exercise 03, 04, or 05, by number).
- **Deliverable from that exercise** — which artefact of the later exercise supplies the replacement (e.g., exercise 04's `four-knobs-memo.md`, exercise 03's `permission-schema.md`).
- **Blocking?** — "yes" if the skeleton cannot run end-to-end without the later exercise's artefact; "no" if it can continue to run on the stub.

The file's job is to make the deferrals legible to a reviewer and to a future-you who returns to this skeleton after exercises 02–05 are done. A reviewer grepping the table should be able to pick any placeholder in the diagram and land on exactly one named later exercise.

## Acceptance criteria

- `diagram.md` shows all five stages, labelled with their concrete role for your scenario, and the build-time / run-time boundary is visually explicit.
- `workflow-skeleton.*` exports as a chain of at least five nodes with per-node names mapping to the five stages. A reviewer opening the export can tell which node is doing which stage without reading the memo.
- The `runs/` directory contains at least one end-to-end execution trace of the skeleton against a stubbed question, with per-node outputs visible. The stubbed question is committed verbatim alongside the trace.
- The `README.md` memo covers paragraphs 1 through 5 as described. A non-engineer reviewer can predict which stage will be modified by each of exercises 02–05 after reading it.
- `followups.md` names ONE SPECIFIC LATER EXERCISE per placeholder, and names the specific deliverable from that exercise that supplies the replacement. A "see exercise 04" line that doesn't name which placeholder it fills or which artefact lands the resolution is not sufficient; every placeholder in the memo and diagram maps to a named exercise AND a named artefact.
- The pre-platform `sketch.jpg` (or equivalent hand / whiteboard artefact) is committed. The paper shape and the platform shape may differ — if they do, the memo names the delta in one sentence.
- No plaintext credentials in any committed artefact. Reviewer will grep.

## What good looks like

- The sketch and the diagram are intellectually honest. A reviewer should be able to say "this is how the workflow would actually run" rather than "this is what the tutorial suggested".
- The memo is a stakeholder-facing document. A sales enablement manager or an HR policy owner should understand the chain shape without a technical background.
- The placeholders are explicit about WHAT is being deferred. "Chunk size TBD" is acceptable; "chunking" alone is not.
- The build-time / run-time boundary is DRAWN, not just described. A stakeholder looking at the diagram should see immediately which stages run ahead.
- The scenario-appropriate stakeholder questions in Paragraph 4 are the ones a real stakeholder would ask, not generic ones. "Why can the answer be 24 hours stale?" is specific and testable; "is it accurate?" is not.
- The workflow-skeleton's node names read like the five stages. A reviewer opening the n8n JSON, the Make blueprint, or the Power Automate solution can match node name to stage without counting positions.

## Stretch goals

- Draw the diagram for a SECOND scenario from the list and commit it as `diagram-alt.md`. Note in one paragraph the shape differences (different connector, different cadence pressure, different ACL shape) — this builds the "the shape is the same, the configuration differs" muscle.
- Add a one-paragraph "what the managed path looks like" to the memo — if your scenario could be implemented by Azure AI Search indexer skillset, Bedrock Knowledge Bases, or Vertex AI Search, describe which of the five stages the managed path would collapse into one configured object and which you would still have to configure.
- Write a one-page handover doc explaining the five-stage shape to a hypothetical successor specialist who has never seen the module. Test it on a colleague who has not read `mod-106`; iterate until they can diagram your scenario back.
- Have a colleague who has NOT read chapter 02 open the diagram cold and ask them to point to the stage a stakeholder's question would hit — "why is the answer stale?", "who can see what?", "what happens if the answer isn't there?". Note which stages they picked and iterate the labels until they can answer without hints; commit the iteration notes as `diagram-review-notes.md`.
- Author a one-paragraph `limits.md` naming two or three questions in your scenario the skeleton will NOT answer well today (because the citations are stubbed, the ACL filter is unwired, chunking defaults are wrong for the corpus shape, or the Answer model is a placeholder). This primes stakeholders not to over-trust the skeleton and makes the deferrals testable rather than aspirational.
