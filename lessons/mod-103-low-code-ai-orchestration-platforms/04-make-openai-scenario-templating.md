# Make: OpenAI module and scenario templating

Make (formerly Integromat) is the third platform in our low-code tour. If
[chapter 02](02-n8n-end-to-end.md) covered the self-hostable developer-leaning
option and [chapter 03](03-zapier-ai-actions-tables-interfaces.md) the
business-user-first option, Make sits in the middle: a visual canvas built
around *scenarios*, with primitives — iterators, aggregators, routers,
blueprint export — that fit array-heavy, batch-shaped AI workflows. This
chapter covers the vocabulary, OpenAI module, error handling, and templating.

## Motivation: when Make earns the spot over Zapier or n8n

As an `ai-workflow-specialist`, your platform selection in
[mod-102](../mod-102-workflow-design-and-process-discovery/) leaves you with a
workflow pattern. The three shapes you keep seeing are *single-item triggers*,
*batch processing* (fifty leads, a hundred PDFs, a daily backlog), and
*agentic loops*.

Make shines at the second. Its iterator-and-aggregator pair is the cleanest
visual expression of "take an array, run each item through an AI step,
recombine" of any platform in this tier. Zapier can loop with Paths and
Looping, but the UX assumes one item at a time and the branching primitive
does not nest cleanly. n8n handles batches well too, but demands more mental
model for a business-adjacent builder. Make's canvas makes the batch shape
*obvious*, which matters when you hand the scenario to an ops lead to own.

Where Make loses: no self-hosted edition — Make is cloud-only on vendor-managed infrastructure, in contrast to n8n's self-hostable Community Edition,
weaker inline code than n8n's Code node, and agent primitives newer and less
mature than what `agentic-ai-engineer` peers get in code-first stacks. If the
workflow is agent-shaped (see [mod-107](../mod-107-agent-configuration-in-workflows/)),
consider whether Make is the right chassis or a thin code service owned by
an `applied-ai-engineer` is a better fit.

## Make vocabulary: scenarios, modules, connections, operations, bundles

Five terms do most of the work on the Make canvas:

- **Scenario**: the whole automation — a directed graph of modules with a
  single trigger.
- **Module**: one node (Gmail > Watch emails, OpenAI > Create a completion).
- **Connection**: an authenticated credential, reusable across modules and
  scenarios.
- **Operation**: Make's unit of billable work; each module run on a piece of
  data consumes one. *Operations scale with bundles.* The iterator and the aggregator each count as one operation per scenario run (not per bundle emitted); each inner-loop module counts once per iteration; a filter that rejects a bundle stops downstream modules from running on it. Confirm specifics against the [Make help centre](https://help.make.com/) before projecting cost.
- **Bundle**: one item of data flowing between two modules. A Sheets module
  emitting 50 rows puts 50 bundles on the wire.

Mental picture: *scenarios are graphs of modules; bundles are the items on
the wires; operations are what you pay for.*

## Routers: branching that actually nests

A **router** is Make's native branching primitive — it splits one bundle into
multiple labelled routes, each with its own filter. Unlike Zapier Paths —
flat and awkward past two or three branches — Make routers nest. Put a router
inside a route of another router, mapping onto the decision trees you drew in
[mod-102](../mod-102-workflow-design-and-process-discovery/).

Two patterns worth knowing:

- **Fan-out without filters.** A router with no filters broadcasts the same
  bundle to every route — "classify the lead *and* log the email *and* send
  to analytics" in parallel.
- **Fallback route.** Mark one route as the fallback and it runs only when
  no other route matches — the Make idiom for a default-case branch.

Routers do not spawn parallel execution threads — Make processes routes
sequentially, top to bottom, as documented in the [Make router help page](https://help.make.com/router). Worth knowing when you think you have concurrency and you do not.

## Iterators and aggregators: the signature AI-workflow pair

This pair makes Make the strongest batch platform in the tier.

- An **Iterator** takes one bundle containing an array and emits N bundles,
  one per element. "One row with 50 leads" becomes "50 bundles."
- An **Aggregator** does the inverse: consume N bundles and emit one bundle
  of collected results. Flavours (Array, Text, Numeric, Table) differ in how
  they shape output.

Batch is the common AI workflow shape — "classify 50 leads," "summarise 120
tickets," "tag 200 photos" — all iterator-then-OpenAI-then-aggregator. The
cost reality is that each iteration consumes at least one operation per
inner-path module. Plan this into your [mod-108](../mod-108-workflow-observability-and-evaluation/)
cost tracking from day one.

## The OpenAI module: chat, embeddings, assistants

Make's native **OpenAI module** is the AI primitive you will use most,
exposing several actions against the OpenAI API:

- **Create a Completion** — the workhorse. Pick a model, provide system prompt
  and user message, set sampling parameters. Model-name and system-prompt are
  first-class fields, keeping [mod-105](../mod-105-workflow-prompt-engineering/)
  prompt work readable on the canvas.
- **Create an Embedding** — text to vector for vector-store or RAG patterns
  (see [mod-106](../mod-106-rag-as-a-workflow-step/)).
- **Assistants / Responses actions** — Make historically shipped Assistants-API actions, but OpenAI [sunset the Assistants API on 26 August 2026](https://developers.openai.com/api/docs/guides/migrate-to-responses) in favour of the Responses API. At time of writing Make's native OpenAI module does not yet expose a first-class Responses action, so agent-shaped work on Make typically goes through the generic HTTP module pointed at `/v1/responses`. Check the OpenAI module changelog before relying on a native action.

The API key lives on the **connection**, not the module — one OpenAI
connection powers every OpenAI module in every scenario. For tenant-isolated
deployments, see the blueprint section below.

One failure mode: the OpenAI module returns tokens-used on each call, but on
the bundle, not a scenario log aggregate. For per-scenario totals, add a
downstream module that writes them to a Data Store, Sheet, or observability
destination. Treat token usage as a first-class output, not a side effect.

## Error handlers: the five directives

AI calls fail. Rate limits, timeouts, malformed JSON, provider outages — all
routine. Make's answer is **module-level error handlers**: a secondary route
attached to any module, firing when the module errors. Each handler route ends
in one of five directives:

- **Break** — pause the bundle and retry later; best for transient errors.
- **Commit** — stop cleanly, keeping what has been written. Use when partial
  completion is acceptable.
- **Rollback** — abort and attempt to undo transactional writes where modules
  support it.
- **Resume** — substitute a fallback value for the failing module and
  continue. Powerful for AI: substitute `priority: "unknown"` on a rate limit
  and keep processing the batch.
- **Ignore** — swallow the error and continue. Prefer Resume with an explicit
  fallback.

Pattern: every production OpenAI module gets an error handler — Break on
rate-limit errors with a modest retry count, Resume with a safe default for
everything else. This habit converts a scenario that dies on the first 429
into one that completes the batch and surfaces failures for human review —
the governance posture from [mod-109](../mod-109-workflow-guardrails-and-data-governance/).

## Blueprint export and scenario templating

Every Make scenario exports to a JSON **blueprint** capturing the module graph,
every field value, connection references (by ID), and scenario settings. Teams
use blueprints for three things:

1. **Version control.** Commit blueprints to git. Review changes as a diff.
   This is the closest Make gets to the code-review workflow your
   `applied-ai-engineer` peers take for granted.
2. **Templating across customers or environments.** Build once, export,
   import into another workspace, re-bind connections and data stores, done.
   This is the Make deployment pattern for agency and MSP work.
3. **Disaster recovery.** Blueprints are the backup.

Pain points to call out so [mod-110](../mod-110-workflow-deployment-and-lifecycle/)
deployments do not surprise you:

- **IDs shift on import.** Module, connection, and data-store IDs regenerate
  on import; anything that references them by ID must be re-pointed.
- **Connections need per-tenant re-bind.** Blueprints reference connections by
  ID; after import you manually rebind each connection. Make documents a [blueprint-based remap pattern](https://help.make.com/replace-connections-across-multiple-modules) using a `replace` function keyed on `__IMTCONN__` to swap IDs across many modules, but there is no one-click UI for "swap connection X for Y across every scenario."
- **Secrets are not in the blueprint.** API keys live on connections, which
  are not exported — the right security posture, a mild operational tax.

For platform-grade multi-tenant deployment with secret rotation and isolated
runtime, you are into `agent-platform-engineer` territory. Make is a "ship it
one customer at a time" tool, not a SaaS-deployment substrate.

## Worked example: batch classify 50 inbound sales leads

Picture the daily scenario on the canvas, left to right.

1. **Schedule trigger** (daily, 08:00).
2. **Google Sheets > Search Rows** — one bundle out containing an array of
   50 rows.
3. **Iterator** — splits that array into 50 bundles; from here to the
   aggregator, everything inside runs 50 times.
4. **OpenAI > Create a Completion**. System prompt: "You are a sales triage
   assistant. Classify each lead's intent and priority." User message: the
   lead's name, company, and inquiry text. Response: JSON with `intent`,
   `priority`, `rationale`. **Error handler attached**: Break on 429, Resume
   with `{intent: "unknown", priority: "low", rationale: "AI classification
   failed"}` on any other error.
5. **Router**, two routes: *High priority* (filter: `priority = "high"`) —
   Sheets > Update a Row, then Slack > Send a DM to the lead's sales owner;
   *Fallback route* — just Sheets > Update a Row.
6. **Array Aggregator** — rejoins the 50 bundles into one array, sourced from the iterator.
7. **Slack > Create a Message** — posts a daily digest to `#sales-ai` with a count per priority bucket and a link to the sheet.

What happens when OpenAI rate-limits mid-run? Without the error handler, the
scenario dies at lead 17 and leads 18–50 go unclassified. With Break on 429,
Make pauses those bundles and retries on its own schedule; with Resume as
secondary fallback, anything that still fails lands in the sheet as
`priority: "low"` with a `rationale` sales ops can filter on. The daily
digest still posts, noting the failure count. Governance intact, batch
complete, humans in the loop.

Operations cost is roughly schedule + sheets-read + iterator + 50 * (OpenAI + sheets-write
+ conditional Slack DM) + aggregator + Slack post — on the order of ~155
operations per 50-lead day, plus retries. Make counts each inner-loop module once per iteration, with the iterator and aggregator themselves adding one operation each per scenario run.
Track it in your [mod-111](../mod-111-roi-and-productivity-measurement/) ROI
model — batch AI workflows are operations-linear-in-batch-size, which you
need to know before promising a stakeholder "we can run this hourly."

## Chapter summary

- Make is visual, scenario-based automation sitting between n8n and Zapier,
  with batch-shaped AI workflows as its sweet spot.
- Core vocabulary — scenarios, modules, connections, operations, bundles — is
  small; operations are what you pay for and they scale with bundles.
- Routers nest cleanly and support fallback routes, making complex
  [mod-102](../mod-102-workflow-design-and-process-discovery/) decision trees
  readable on the canvas.
- Iterators and aggregators are the signature primitive — split an array,
  process each element, recombine — for every batch AI workflow.
- The OpenAI module exposes chat completion, embeddings, and
  assistants-style actions; the API key lives on a reusable connection.
- Every production OpenAI module should carry an error handler — typically
  Break on rate limits, Resume with a safe default on everything else.
- Blueprint export gives you JSON for version control and templating; pain
  points are shifting IDs and per-tenant connection re-bind.
- Where Make loses: no self-hosted edition, weaker inline code than n8n,
  less mature agent primitives than `agentic-ai-engineer` and
  `agent-platform-engineer` peers work with. [Chapter 06](06-workato-tray-pipedream-uipath-selection-compare.md)
  continues into enterprise tools; [chapter 01](01-the-low-code-ai-orchestration-landscape.md)
  anchors the broader landscape.
