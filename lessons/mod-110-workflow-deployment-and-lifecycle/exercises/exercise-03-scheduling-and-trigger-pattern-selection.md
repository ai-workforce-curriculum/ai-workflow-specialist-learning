# Exercise 03: Scheduling and trigger pattern selection — a decision table with one worked implementation

*__Estimated effort:__ 2 hours · __Output:__ five-row decision table, one worked trigger implementation with idempotency guard and retry policy, defence memo naming lane boundaries*

## Objective

Chapter 04's claim is that trigger choice is as consequential as model choice — the prompt quality, the retrieval index, and the output schema are all moot on an invocation that never happened, or that happens five times when it should happen once. This exercise is where you install that discipline on your own authoring. You are given five fixed scenarios. You classify each against the four patterns (cron, webhook, event, conversational), you defend each cell in writing, you pick ONE of the five and build it end-to-end with an idempotency guard and a retry policy, and you name the ONE scenario where the obvious pattern would have been the wrong choice. The artefact a reviewer should be able to take away is a decision table dense enough that a new specialist can pick the right trigger for a sixth scenario they have never seen.

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 04](../04-scheduling-and-trigger-pattern-selection.md).
- A platform of choice from the mod-103 set — continuing on the same platform you used for `mod-110` exercise 01 is the shortest path, because the workflow identity card and runbook stub from that exercise carry over.
- Access to at least ONE connector that supports a near-real-time event trigger (`Salesforce`, `Microsoft 365`, `Google Workspace`, `Slack`, or similar) OR a webhook endpoint you can POST to from `curl` / Postman / an internal system. You do not need all four pattern surfaces available; you need one, and it is the pattern you implement.
- No model spend is required to fill the decision table. The one worked implementation may consume a small amount of model budget on its two test invocations — a $1 cap is more than sufficient.
- A dedupe store you can write to. A platform-native key-value (`n8n` static data, `Make` data store, `Power Automate` environment variable or Dataverse table), a lightweight external store (Redis, a single-table database, a Google Sheet for a learning exercise), or a filesystem marker are all acceptable; the point is a SPECIFIC mechanism, not a promise.

## Scenario

You are given these five scenarios exactly. Do not change them. Classify ALL five; implement ONE.

1. Summarise yesterday's inbound support emails each morning at 7am for the triage team.
2. Classify an inbound support email as it arrives and route it to the right subqueue.
3. Score a résumé when HR posts it to the applicant-tracking system (the ATS has a webhook).
4. Answer an employee policy question in Teams when @mentioned.
5. Reconcile two source-of-truth databases every Friday evening.

The decision-table work is identical across the five; the implementation work scales with your platform access. Pick the scenario where you have the trigger surface available AND the dedupe-store surface available — if the ATS webhook is not reachable from your lab, do not pick scenario 3.

## Deliverables

All deliverables live under `exercise-03/` in your exercise repo.

- `trigger-decision-table.md` — a markdown table with FIVE rows (one per scenario) and these six columns: scenario, pattern chosen (cron / webhook / event / conversational), reasoning (one sentence that names WHY this pattern over the other three), idempotency approach (a SPECIFIC mechanism — dedupe key, state store, platform-native dedupe setting — not "we will handle it"), retry policy (a concrete retry count, backoff curve, and dead-letter destination), and observability signal for "it stopped firing" (the specific tile on the mod-108 dashboard that collapses first).
- `implementation/` — the ONE worked trigger implementation. Contents: (a) the workflow export file OR a screenshot of the canvas, (b) the trigger configuration — cron expression / webhook URL and auth / event filter / topic trigger phrases, (c) the idempotency guard as a visible node or step (the dedupe key derivation AND the lookup-and-skip or lookup-and-write pattern), (d) the retry policy on the failing node (count, backoff, next-step-on-failure branch), and (e) two run exports proving the trigger fires end-to-end on two different inputs.
- `implementation/dedupe-proof.<png|json>` — a third run export, this time sending the SAME input twice. Show that the first invocation produces the downstream effect and the second invocation detects the duplicate and exits without re-doing the work. The proof is not a sentence in the memo; it is a trace or a log the reviewer can open.
- `README.md` — defence memo. Paragraphs, not bullets. Shape: (1) the five scenario choices with a sentence per cell on why THIS pattern over the other three; (2) the one you implemented, the trigger configuration, and the gotchas you discovered during the build (be specific — "the connector fires on bulk imports too and the workflow has to bail on records older than X" is the right altitude); (3) ONE scenario from the five where the "obvious" pattern would have been the WRONG choice and why — what asks you would push back on from the stakeholder, and what you would propose instead; (4) handoff — name the lane boundaries explicitly for your implementation (gateway-tier rate limiting, inbound-webhook infrastructure at scale, event-bus fan-out) and route them to `ai-infra-security` or `agent-platform-engineer` as appropriate.

## Steps

1. Read [chapter 04](../04-scheduling-and-trigger-pattern-selection.md) end-to-end if you have not already, and specifically re-read the "Decision table" and "Idempotency" sections.
2. Fill `trigger-decision-table.md` from the five fixed scenarios. Every cell. No TBDs.
3. Defend each row's "reasoning" column in one sentence that names the alternative that was rejected. "Cron because it is batch-shaped" is weak; "Cron because event-per-message would spend tokens on noise and nothing downstream is waiting at sub-day latency" is the altitude.
4. Pick ONE scenario to implement. Pick for the trigger surface you have working access to, not for the one that sounds most interesting.
5. Build the workflow. Configure the trigger. Add the idempotency guard as a VISIBLE step (a dedupe-key derivation node, a store lookup, a skip-if-present branch). Set the retry policy on the node most likely to fail (the model call OR the external write) with a concrete count, backoff, and dead-letter destination.
6. Fire the trigger twice with DIFFERENT inputs. Capture both run exports. Confirm both produced the expected downstream effect.
7. Fire the trigger a third time with the SAME input as run 1 or run 2. Capture the run export. Confirm the dedupe step short-circuited and the downstream effect happened ONCE across the three runs on the duplicated input, not twice.
8. Write `README.md` as prose. The gotcha section is the one the reviewer will read closest — be specific about what surprised you.
9. Commit and tag `mod-110-ex-03`.

## Acceptance criteria

- The decision table covers all five scenarios with all six columns filled. No TBDs, no "see memo", no empty cells.
- The idempotency column names a SPECIFIC mechanism per row. "Dedupe on the ATS-supplied `candidate_id`, stored in Redis with a 24h TTL" is the altitude; "we will handle it at the trigger" is not.
- The retry column names a concrete retry count, a backoff shape (fixed / exponential / none), AND a dead-letter destination (a queue, an error channel, a pager, a named silent-drop-with-alert). "Retry with backoff" is not enough; name the numbers.
- The implemented scenario fires at least twice end-to-end on two different inputs — reviewer-visible trace or log exports, not a sentence claiming it ran.
- The implemented scenario fires a THIRD time on an idempotent (duplicate) input and produces ONE downstream effect, not two. The reviewer can open `dedupe-proof.<ext>` and see the skip branch firing.
- The memo names at least ONE lane boundary explicitly — a concern that is NOT the specialist's lane — and routes it to `ai-infra-security` or `agent-platform-engineer` with a specific handoff ask, not a generic "we would need security review".

## What good looks like

- A reviewer can hand `trigger-decision-table.md` to a new specialist alongside a sixth scenario they have never seen ("alert the on-call engineer when a Grafana alert fires and summarise the runbook") and the new specialist picks the right pattern without asking. The table generalises.
- The implementation's dedupe step is tested, not promised. The third run's trace shows the lookup node returning "already processed" and the downstream node being skipped, with a timestamp that proves it is a different run from the first two — not a replay of the same trace.
- The gotcha paragraph names a concrete surprise. Good gotchas are mechanical and specific — "the `Microsoft 365` new-mail connector fires once per recipient on a to-list of ten, so the dedupe key needs to include `recipient_address` or the handler fires ten times", or "the `Salesforce` new-record event fires on bulk imports too and the workflow has to bail on records created more than sixty seconds ago", or "the webhook retries from the ATS come in on a different source IP than the first delivery, so IP-based dedupe would have double-processed and we moved to the ATS-supplied `candidate_id`".
- The "wrong obvious pattern" scenario names the stakeholder ask AND the correct pattern. "The stakeholder asked for a cron on scenario 2 so the triage team could see classified tickets at 7am; the right pattern is event because waiting up to 24 hours on a support email is a user-visible SLA break" is the altitude.
- The retry policy differs sensibly across the patterns. A webhook retry policy that reads "retry owned by the caller; workflow returns 200 after enqueue" is correct and different from the cron row's "two retries with exponential backoff, dead-letter to the `#workflow-errors` Teams channel". The table reads like somebody made choices, not like a template was filled in with the same answer five times.

## Stretch goals

- **Implement a second scenario with a different pattern.** Show the trigger-level observability for both on the mod-108 chapter-03 dashboard — two tiles, two cadence declarations, two missing-run rules. Diff what moved in the implementation and what stayed the same (the guardrails from mod-109, the schema check on the payload, the model prompt — most of the workflow is pattern-independent and this exercise makes that visible).
- **Break the trigger deliberately and watch the dashboard go red.** Disable the cron schedule, rotate the webhook secret without updating the caller, pause the connector subscription — pick one. Confirm the mod-108 missing-run alert fires within the expected window (one day for a daily cron, one hour for a sub-hourly trigger) and attach the screenshot. This is the chapter 01 failure from `mod-110` reproduced in a controlled environment.
- **Swap the chosen trigger for a different pattern** on the same workflow — cron → event, or event → conversational — and write a one-paragraph diff. What moved? What stayed? The size of the diff is the specialist's answer to "how reversible was the trigger choice", and it should be uncomfortably large on the first attempt and smaller on the second.
- **Write a one-paragraph "when I would push back on the stakeholder" note.** The scenario where the asked-for trigger is wrong and the specialist's job is to propose the right one. Name the ask, the correct pattern, the one-sentence pitch for the swap, and the compromise if the stakeholder refuses to change. This is the muscle the specialist exercises once per month in the role; practice it here on a scenario where the stakes are zero.
- **Add a trigger-fired-on-noise filter.** For the implemented scenario, add a pre-model filter that rejects obvious noise (an auto-reply sender domain, a bulk-import flag, a message older than X, a test-channel id) BEFORE the model call spends tokens. Prove it with a run on a noise input that short-circuits before the model node and attach the trace. This is the "filter before the model call is free, filter after is not" principle from chapter 04 made concrete.
