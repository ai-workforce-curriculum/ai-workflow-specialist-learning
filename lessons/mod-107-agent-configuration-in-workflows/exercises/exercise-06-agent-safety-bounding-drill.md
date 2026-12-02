# Exercise 06: Agent safety bounding drill

*__Estimated effort:__ 2 hours · __Output:__ five bounds wired, a proof-of-firing smoke test per bound, a one-page bounds memo*

## Objective

Take an agent you have shipped in a previous exercise (ideally exercise 02 or exercise 05) and make it production-safe by wiring all five bounds from chapter 06 — max steps, max cost, max tool-call depth, timeout, deterministic retry with idempotent tool calls. Each bound has to fire in a smoke test the specialist can point to. The deliverable is NOT a theoretically-bounded agent; it is an agent whose bounds are proven to trip under deliberate stress.

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 06](../06-bounding-the-agent-in-production.md) and exercise 02 (or exercise 05 — whichever gave you an agent to bound).
- Python 3.11+ with the versions pinned in your earlier exercise's `requirements.txt`.
- A model-provider key. Budget at most $3 of real spend for this exercise; the bounds drill includes deliberately running the agent against inputs designed to trip the bounds, which means some tokens burn.
- A side-effecting tool you can test idempotency against. If the agent in exercise 02 called `open_hr_ticket` or `page_oncall`, that's it. If your previous exercise used only read-only tools, stub a side-effecting tool for the retry drill (e.g., a `write_to_scratchpad` tool that appends to a local file — the retry drill proves it is called at most once per logical action even when the HTTP layer retries).

## Scenario

Reuse the agent from exercise 02 (HR / sales / IT triage) or exercise 05 (MCP-wired agent). The agent's behaviour stays the same; this exercise adds the five bounds and proves each fires.

## Deliverables

All deliverables live under `exercise-06/` in your exercise repo. If you are extending a previous exercise's codebase, copy (or reference) the baseline into this directory so the reviewer can run the bounded version in isolation.

- `agent-bounded.py` — the agent with all five bounds wired. The bounds live in a single place (a `BoundsCallback` class or equivalent) that is easy to review.
- `tools-idempotent.py` — the side-effecting tools updated to accept and respect an idempotency key.
- `bounds-budget.md` — the one-page "what each bound is set to and why" table. Must include dollar amounts, step counts, timeout seconds, retry counts, and the fallback path for each bound.
- `smoke-tests/trip-each-bound/` — one JSONL per bound (`max-steps.jsonl`, `max-cost.jsonl`, `max-tool-depth.jsonl`, `timeout.jsonl`, `retry-duplicate.jsonl`). Each file contains the input designed to trip the bound and the recorded trace proving it did.
- `smoke-tests/happy-path.jsonl` — a handful of normal inputs where NO bound trips; the agent produces its usual structured output.
- `results.md` — short writeup of what happened in each trip-each-bound run, with links (or inline references) to the traces.
- `README.md` — the defence memo. Shape below.

## The defence memo shape

`README.md` reads as a production-readiness review a successor on-call engineer could absorb before taking the pager. Structure:

- **Paragraph 1 — the agent and the production envelope.** Expected invocations per day, expected cost envelope per invocation, expected latency P99, the workflow this agent sits inside.
- **Paragraph 2 — the bounds budget.** Your values for the five levers as a table or sentence per lever. Dollar amounts included.
- **Paragraph 3 — the proofs.** One sentence per bound naming the smoke test that proves it fires.
- **Paragraph 4 — the fallback path.** When each bound trips, what does the user see? What does the workflow route to? Who gets paged?
- **Paragraph 5 — the handoff signals.** Which of chapter 06's handoff signals you are watching for (dynamic budgeting, cost-attribution plane, adaptive retry fabric).

## The bounds budget table shape

`bounds-budget.md` is the artefact `mod-108` observability will reference and `mod-109` guardrails will consume. Rows one per bound; columns `lever`, `value`, `enforcement point`, `trip signal`, `fallback route`, `monitoring metric`.

Example row (illustrative):

| lever | value | enforcement point | trip signal | fallback route | monitoring metric |
|---|---|---|---|---|---|
| max steps | `recursion_limit = 8` | LangGraph invocation config | `GraphRecursionError` | human escalation branch | `agent.step_count` per-invocation distribution |

## Steps

1. **Copy or reference the baseline** agent into `exercise-06/`. The reviewer should be able to run the bounded agent without needing exercise 02's or exercise 05's repo loaded.
2. **Write `bounds-budget.md` FIRST.** Decide the values before writing the code. Dollar amounts tied to your provider's current pricing. Step counts defended against the expected task shape.
3. **Wire max steps.** Set `recursion_limit` (or equivalent) explicitly. Catch the `GraphRecursionError` and route to the fallback.
4. **Wire max cost.** Add the token-accumulator callback; raise when the budget is exceeded.
5. **Wire max tool-call depth.** Cap tool calls per super-step in the callback; disable parallel tool calls if the task does not need them.
6. **Wire the timeout.** `asyncio.timeout` (or platform-level timeout) on the top-level invocation; per-tool-client HTTP timeouts configured on the tool bodies.
7. **Wire idempotent retries.** Generate an idempotency key per logical side-effecting action; pass it through the tool. Configure the tool's HTTP client to retry transient failures with exponential backoff and a cap of 3 attempts. Document which errors are retryable vs structural.
8. **Craft the trip-each-bound inputs.** For each bound:
   - Max steps: an input designed to loop (e.g., a question the knowledge base cannot answer, with a prompt variant that tempts the model to retry).
   - Max cost: an input the agent will process over a very long context (paste a 20-page document into the user turn).
   - Max tool-call depth: temporarily set the depth cap very low (to 1), re-run normal inputs, observe the trip.
   - Timeout: patch a tool to `time.sleep` beyond the timeout, observe the trip.
   - Retry duplicate: invoke the side-effecting tool, inject a transient failure AFTER the side effect but before the response; confirm the tool was called once at the service side (logs or scratchpad file).
9. **Run the happy-path smoke tests.** Confirm the bounds do not false-positive on normal traffic.
10. **Write `results.md`** and the defence memo.
11. **Commit the lot** and tag the commit `mod-107-ex-06` or equivalent.

## Acceptance criteria

- All five bounds are wired in `agent-bounded.py` and reviewable in a single sitting. If the bounds are scattered across six files, consolidate.
- `bounds-budget.md` has values. "Appropriate", "sufficient", "configured" are not values; "$0.08 per invocation", "60 seconds", "8 steps" are values.
- Every `smoke-tests/trip-each-bound/*.jsonl` file shows the agent entering the fallback branch when the bound trips. A reviewer can read the trace and point to the raise or the catch.
- The retry drill proves idempotency: when the side-effecting tool retries after a transient failure, the downstream system saw the action exactly once. Evidence can be the scratchpad file's line count, or the ticket system's log of created tickets for that idempotency key.
- The happy-path smoke tests complete without hitting any bound. No false-positive trips.
- The defence memo ends with a one-sentence verdict: "this agent is production-ready at the specified envelope" OR "this agent needs X before production", where X is specific.

## What good looks like

- The bounds budget table is boring. Each row is a number with a defence paragraph behind it. A reviewer who has never seen this agent before can see what will happen in the worst case.
- The trip-each-bound traces are compact. For each bound, 10-30 lines of trace is sufficient to prove the raise and the catch. Multi-hundred-line traces mean the bound is firing late — tighten it.
- The idempotency drill is the most interesting file. The retry fires once, the side effect fires once, the two counts disagree only if the tool is buggy — which is what the drill is designed to catch.
- The defence memo honestly names the remaining risk. "The cost cap at $0.60 is a 3× multiple of P99; a single pathological input could still cost that much" is honest; silence on the known pathological-input shape is not.

## Stretch goals

- **Instrument the bounds with metrics.** For each bound, emit a counter / histogram metric at the trip point. `mod-108` will be the proper observability module; pre-wiring the metric names makes the integration later cheaper.
- **Run a chaos drill.** Simulate the provider returning HTTP 503 on 50% of calls for 30 seconds while a batch of 20 requests is in flight. Observe whether the retry policy contains the storm or deepens it. If it deepens it, revisit the circuit-breaker shape in chapter 06.
- **Draft the alert policies** for each bound trip. Which alerts page on-call, which alerts batch to a daily digest, which are silent dashboard-only? One page.
