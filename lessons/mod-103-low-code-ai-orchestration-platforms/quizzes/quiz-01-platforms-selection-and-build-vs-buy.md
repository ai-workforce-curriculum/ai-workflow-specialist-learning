# Quiz 01 — Platforms, Selection, and Build-vs-Buy

**Covers:** all seven chapters of `mod-103-low-code-ai-orchestration-platforms`.

**Format:** 12 multiple-choice questions, one correct answer each. Try the whole quiz before reading the answer key at the bottom. Each explanation points back to the chapter it comes from so you can re-read the relevant section when you miss a question.

**How to use this quiz.** Treat a miss as a *reading cue*, not a score. The questions probe understanding of how the seven chapters compose into a defensible platform pick — taxonomy, four build platforms, four selection-depth platforms, and the build-vs-buy call against enterprise copilots — not recall of wording.

---

## Question 1 — disqualifiers vs weighted criteria

Chapter 01 names a list of selection criteria and says the first two behave differently from the rest. A specialist is scoring four candidate platforms for a workflow that touches regulated PHI. Which of the following is the correct interpretation of the criteria list?

- **A.** All nine criteria are weighted equally and summed; the platform with the highest total wins.
- **B.** Governance-posture-vs-data-class and existing-copilot-coverage act as **disqualifiers** that can eliminate a platform outright; the remaining seven criteria are weight contributions on the shortlist that survives.
- **C.** Pricing shape and connector catalogue depth are the disqualifiers; the governance criterion is advisory.
- **D.** All criteria are advisory because platforms evolve so quickly that any fixed order is obsolete within a quarter.

## Question 2 — when the ask is a platform, not a workflow

A sponsor pulls you into a meeting and says: "none of these tools gives us the central registry, routing layer, and shared observability we need across our twenty-plus AI workflows — we need you to build it." Chapters 01 and 07 agree this is a hand-off, not a specialist build. Which hand-off is correct, and what is the shape of the memo you send?

- **A.** `applied-ai-engineer`; send a UX mock and a story-map because the ask is really an AI application.
- **B.** `agentic-ai-engineer`; send the tool catalogue and a stop-condition spec because the ask is agent-shaped.
- **C.** `agent-platform-engineer`; a one-page memo covering business outcome (in the sponsor's own words), scale targets, integration points, and governance constraints — a conversation-starter between peers, not a pre-committed architecture.
- **D.** `ai-governance-analyst`; a compliance intake only, because platform design is governed by NIST AI RMF and ISO/IEC 42001.

## Question 3 — n8n Webhook Test vs Production URL

During a demo, you can trigger an n8n workflow from a partner system's test requests — but the moment you close the browser tab and leave the editor, the same requests silently return 404. Chapter 02 calls this out as the single most common failure mode during an n8n demo. What is the cause, and what is the fix?

- **A.** n8n Cloud suspends workflows that have not been executed in the last 30 seconds; upgrade to the Pro tier.
- **B.** You configured the partner to call the Webhook trigger's **Test URL**, which only fires while the editor is open. Flip the workflow active and swap the partner to the **Production URL**, which is the one that persists.
- **C.** The Docker container's reverse proxy drops idle connections; add a keep-alive header.
- **D.** The encryption key rotates per editor session; re-paste the credential.

## Question 4 — the three-layer error-handling pattern

Chapter 02 pins down a three-primitive error-handling pattern for n8n: "retry transient, continue expected, error-workflow everything else." Which assignment matches the chapter's failure-matrix?

- **A.** LLM returns malformed JSON → **Retry on Fail**; LLM provider returns 429 → **Continue on Fail**; credential has been revoked → ignored.
- **B.** LLM provider returns 429 → **Retry on Fail**; LLM returns malformed JSON → **Continue on Fail** with an IF node on `$json.error` routing to review; credential revoked or worker crash → caught by the **Error Trigger** workflow.
- **C.** Every failure goes to the Error Trigger workflow; retry and continue-on-fail are discouraged because they hide failures from `mod-108` observability.
- **D.** Business 4xx errors from downstream apps should trigger a retry-with-exponential-backoff; transient 429s should route to a human.

## Question 5 — Zapier Tables's exit signal

You are building a Zapier workflow backed by Zapier Tables. A new requirement arrives: two tables now need to join on `customer_id` so the Zap can look up a tier threshold *and* a routing rule per customer in the same step. Chapter 03 gives a specific rule for this moment. What does it say?

- **A.** Zapier Tables supports joins via the "Lookup across tables" action on paid plans; configure it and continue.
- **B.** Replace both Tables with Zapier Interfaces, which has a relational-storage backend.
- **C.** If two tables need to join on a key, step out to a real database (Postgres, a warehouse, Airtable with care) — Tables is for small lookups, cross-Zap state, and dedupe, not relational data with joins.
- **D.** Denormalise the two tables into a single wide table and keep the data in Zapier.

## Question 6 — signals that push a workflow off Zapier

Chapter 03 lists a short mental checklist of signals that force a move off Zapier. A sponsor's support-triage Zap now needs five customer-tier branches, each with a product-line sub-branch, each with a language-detection sub-branch — three levels of nested Paths with near-duplicate tail logic. Which rule from the chapter is being violated, and what should you recommend?

- **A.** One signal is fine; three nested Paths is still inside Zapier's sweet spot and does not justify a port.
- **B.** Nested branching deeper than one or two Paths (especially with shared tail logic that cannot be deduplicated) is one of the five signals; when any two of the signals fire at once, write a short move-recommendation memo and port to n8n (code-friendly branches), Make (visual routers), or an agent-grade platform if the workflow is also growing retries and multi-turn reasoning.
- **C.** Zapier recently removed the Paths limit; the correct fix is to add a sixth Path and re-order them.
- **D.** All branching should be moved into a single Code by Zapier step so the Zap remains visually linear.

## Question 7 — Make routers are not parallel

A specialist designs a Make scenario with one router splitting into four routes, intending the four routes to run concurrently so the batch completes in one-quarter the wall-clock time. Chapter 04 says this expectation is wrong. Why, and what is the correct mental model?

- **A.** Routers are the parallel primitive in Make; the specialist's expectation is correct, but each route must have its own connection to avoid rate-limiting.
- **B.** Make processes router routes sequentially, top to bottom, not in parallel; use a router for branching semantics (fan-out, fallback route) — but if actual concurrency matters, that is a different design concern.
- **C.** Routers run in parallel only when a fallback route is configured; configure a fallback to turn on concurrency.
- **D.** Routers are deprecated; use nested iterators to achieve parallelism.

## Question 8 — picking a Make error-handler directive

Your Make scenario batch-classifies 50 inbound leads through an OpenAI module. Rate limits occasionally return 429, and once in a while the model returns something the downstream module cannot parse. Chapter 04 recommends attaching an error handler. Which directive mix matches the chapter's recommendation, and why?

- **A.** **Ignore** on every error; the aggregator will skip failing bundles and the digest will still post.
- **B.** **Rollback** on every error; a clean undo is always safer than a partial batch.
- **C.** **Break** on rate-limit (pause and retry on Make's schedule), **Resume** with a safe default (e.g., `priority: "unknown"`) on other errors so the batch completes and failures surface for human review in the downstream sink.
- **D.** **Commit** on every error; stopping cleanly with what has been written is the only governance-compliant option.

## Question 9 — Purview DLP and cross-group connectors

You are designing a Power Automate flow that must read from an HRIS (HTTP connector, classified **Business** in your tenant) and post a draft to a public marketing site (HTTP connector to an unapproved external service, classified **Non-business**). Chapter 05 says this design has a problem. What is it, and what is the right next step?

- **A.** Save and publish; Purview DLP only enforces at run time, so you can still ship the flow.
- **B.** A flow that uses connectors from both the Business and Non-business groups is **blocked** by Purview DLP — it will not save, publish, or run. The specialist's lane is to build on the compliant side of the policy; if the workflow genuinely needs both groups, stop designing and raise a governance-gate conversation (`mod-109`) instead of looking for a workaround at implementation time.
- **C.** Add a Dataverse table as an intermediary; DLP does not apply when a Business-group connector is in the middle of the chain.
- **D.** Switch to Copilot Studio; Copilot Studio agents are exempt from Purview DLP.

## Question 10 — Topic vs Knowledge in Copilot Studio

Your HR benefits assistant must answer two kinds of question. (i) "What does my dental plan cover?" — long-tail factual question whose answer lives in a SharePoint policy library. (ii) "I want to confirm benefits enrolment for next year" — a compliance-reviewed script that must be followed verbatim and cannot be paraphrased by the model. Chapter 05 is explicit about where each belongs. Which allocation matches the chapter?

- **A.** Put both behind Generative Answers with Knowledge; authoring Topics is deprecated in favour of generative orchestration.
- **B.** Put (i) behind a Knowledge source (generative answers grounded in the SharePoint policy library); put (ii) behind an authored **Topic** with explicit trigger phrases and a deterministic node graph — because Topics are where parts of the conversation that must be deterministic and auditable live, and compliance-reviewed scripts should not be paraphrased by the generative layer.
- **C.** Put both into a single Power Automate cloud flow and let the AI Builder GPT prompt action decide at run time.
- **D.** Hand both off to `agent-platform-engineer` because Copilot Studio cannot enforce compliance scripts.

## Question 11 — UiPath's discriminator

Chapter 06 is emphatic that UiPath + Agent Builder is "the only pick" on a single axis. Which axis, and why does the chapter name it the discriminator rather than one of many weighted factors?

- **A.** Price — UiPath is the cheapest of the four selection-depth platforms.
- **B.** Agent primitive maturity — UiPath's Agent Builder is the most mature agent surface in the tier.
- **C.** The workflow *must* drive a legacy system through its UI with no API available (a mainframe terminal emulator, a Windows desktop app, a vendor web portal with no integration surface). Among the platforms in the module, UiPath is the only one that can drive a UI with no API; when that constraint is true no iPaaS beats it, so it is a discriminator, not a weight.
- **D.** Governance posture — UiPath has the strongest audit story among the four.

## Question 12 — the honest build-vs-buy call

A sponsor approves M365 Copilot for "everyone" on volume pricing. Only 40 of 2,000 users turn out to use it after six months. Later, the same organisation ships a bespoke n8n workflow that duplicates a capability M365 Copilot already covers for those 40 active users. Chapter 07 names two distinct failure modes here. Which pair matches?

- **A.** "Letting the matrix rot" (snapshot-in-time) and "overestimating the Copilot's reach beyond its native surface."
- **B.** "Underestimating the cost of buy" (per-seat is divided by active users, not approved users, so the real per-active-user cost is much higher than the sticker price) and "building a bespoke workflow that duplicates a Copilot capability already paid for."
- **C.** "Picking a Copilot because of the logo" and "waiting a quarter for a vendor roadmap feature that never ships."
- **D.** "Treating 'turn on the Copilot' as free" and "picking a flat-automation tool for a branching workflow."

---

## Answer key

1. **B.** Chapter 01's selection-criteria section explicitly separates **disqualifiers** (governance posture vs data class, and existing enterprise-copilot coverage) from **weight contributions** (connectors, agent primitives, pricing, secrets, version control, team skills, TO-BE shape fit). Treating everything as one weighted total is the common anti-pattern this section is written to prevent.
2. **C.** Chapter 01's lane-boundary section and chapter 07's closing section agree: a request for a central platform, a self-service builder, or an AI gateway is a `agent-platform-engineer` hand-off, not a workflow. Chapter 07 gives the one-page memo shape (business outcome, scale, integrations, governance constraints) and frames the memo as a conversation-starter between peers rather than a pre-committed architecture.
3. **B.** Chapter 02's trigger-shapes section is explicit that the **Test URL** only fires while the editor is open — the single most common failure mode during a demo. The **Production URL** is the one external partners should hit once the workflow is active.
4. **B.** Chapter 02's error-handling failure-matrix assigns 429s to **Retry on Fail**, malformed JSON / expected business errors to **Continue on Fail** with a downstream IF check, and unexpected failures (credential revoked, worker crash) to the **Error Trigger** workflow — "retry transient, continue expected, error-workflow everything else."
5. **C.** Chapter 03's Tables section names this rule verbatim: *if two tables need to join on a key, or if a table is heading past a few thousand rows, step out to a real database.* Zapier Tables is for small lookups, cross-Zap state, and dedupe — not relational data with joins.
6. **B.** Chapter 03's "when Zapier runs out of runway" section lists five signals (deep nested Paths, long-running / polling steps, per-run cost at volume, Code-step gravity, complex data transformation) and prescribes that *when any two fire at once*, write a short move-recommendation memo rather than forcing the Zap to survive another quarter.
7. **B.** Chapter 04 is explicit that Make processes router routes **sequentially, top to bottom** — routers are a branching primitive (fan-out, fallback route), not a parallel-execution primitive. Expecting concurrency from a router is a common misread.
8. **C.** Chapter 04 recommends **Break** on rate limits (pause and let Make retry on its own schedule) combined with **Resume** with an explicit safe-default for other errors, so the batch completes and failures surface for human review in the downstream sink. This matches the chapter's governance posture — "complete the batch, surface failures" — rather than dying on the first 429 or silently swallowing errors.
9. **B.** Chapter 05's governance section is explicit: a flow that uses connectors from both the Business and Non-business groups is **blocked** by Purview DLP and will not save, publish, or run. The specialist's lane is to design *inside* the compliance envelope; if the workflow truly needs both groups, raise the governance-gate conversation (`mod-109`) rather than looking for an implementation workaround.
10. **B.** Chapter 05's Copilot Studio section distinguishes Topics (authored, deterministic, auditable — where compliance-reviewed scripts belong) from Knowledge (grounded generative answers for the long tail of utterances not worth authoring a Topic for). Letting the generative layer paraphrase a compliance-reviewed enrolment script is explicitly called out as the wrong move.
11. **C.** Chapter 06 names the "legacy UI with no API" constraint as UiPath's single discriminator — a mainframe terminal, a Windows desktop app, a vendor portal with no integration surface. Among the four selection-depth platforms, only UiPath can drive a UI with no API; when that is true, no iPaaS beats it, which is why it is a *discriminator* rather than a weighted factor.
12. **B.** Chapter 07's "common failure modes" section pairs these two: *underestimating the cost of buy* (per-seat × actually active users, not approved users, so the real per-active-user cost is much higher) and *building a bespoke workflow that duplicates a Copilot capability already paid for.* The chapter is explicit that cost-of-buy is active-user-based and that duplicating a licensed Copilot capability is a workflow that gets thrown away six months later.
