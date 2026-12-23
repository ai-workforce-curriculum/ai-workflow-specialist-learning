# Scheduling and trigger pattern selection — cron, webhook, event, conversational

A workflow does nothing until it fires. The trigger is as consequential as the model call — the correctness of the prompt, the quality of the retrieval index, and the care taken on the output schema are all moot on an invocation that never happened. Chapter 01's opening claim was that a scheduled workflow in production stopped firing three weeks ago and nobody noticed, and that the dashboard from [mod-108](../mod-108-workflow-observability-and-evaluation) should have shown runs-per-day collapse to zero on day one. This chapter installs the discipline on the other side of that failure — the trigger itself.

Four patterns cover every workflow a specialist will ship: cron (scheduled / time-based), webhook (external HTTP request), event (platform or connector event), and conversational (chat-initiated). The pattern choice is the single most important shape-decision the specialist makes at authoring time, and it is the hardest one to reverse after promotion.

## The four trigger patterns

The four patterns are not alternative implementations of the same thing. They have different natural use cases, different latency expectations, different idempotency risks, different retry postures, and different "it stopped firing" signatures on the observability surface. Picking the wrong pattern is one of the two or three most common mis-shipments the specialist makes in the first year of the role — a cron workflow pressed into a near-real-time use case, a webhook workflow pressed into a batch role, a conversational surface wired behind an event trigger that loses the user to latency.

The pattern decision is upstream of almost every other decision in this module. The promotion pipeline from chapter 02 treats a cron and a webhook identically on the artefact side (both are versioned, promoted, rolled back) but very differently on the shadowing side — a shadowed webhook is easy (duplicate the delivery) and a shadowed cron is trivially easy (fire both versions on the same clock) but a shadowed conversational bot requires either a traffic split or a side-by-side experiment the user sees. The runbook in chapter 05 has a dedicated "trigger" section per pattern. The pre-promotion checklist in chapter 06 has trigger-specific line items. The pattern choice is load-bearing, and the following four sections name when each pattern is right, where each is wired on the dominant low-code platforms, and how each fails.

## Cron (scheduled / time-based)

### When to use

Cron is the right pattern when the work is batch-shaped and the time of day is predictable. End-of-day summarisation of yesterday's support tickets at 7am local time, overnight reconciliation of an inbox against a CRM at 02:00 UTC, a weekly digest of the week's engineering activity on Friday afternoon — these are cron use cases because the work waits for a clock boundary rather than for an external event. Cron is also the right pattern when the workflow is naturally idempotent on a date key — "summarise yesterday" produces the same answer regardless of whether it runs once at 7am or twice because the day did not change between the two runs.

Cron is the wrong pattern when the user expects the workflow to react within seconds of an upstream event. A five-minute cron that polls an inbox for new messages is a webhook or an event trigger pretending to be a schedule, and inherits the worst properties of both — latency floor at the poll interval, quota consumption on empty polls, and a correctness gap when two messages arrive between polls. Pick cron for the clock-driven work; pick an event-driven pattern for the event-driven work.

### Platform surfaces

Every major orchestration platform exposes a scheduling surface, though the exact node name, cron-expression dialect (5-field vs 6-field), timezone configuration surface, and minimum interval vary per platform and plan tier and shift between releases. `n8n` typically ships a Schedule / Cron node that accepts either a human-readable interval or a raw cron expression. `Make` runs schedules at the scenario level rather than as a node — the scenario itself has a schedule configuration that fires the first module on the declared cadence. `Zapier` exposes a schedule trigger with daily, weekly, and monthly cadences and a more limited custom-interval option than a full cron. `Power Automate` ships a recurrence trigger that scales from minutes to months and is the dominant scheduling surface on Microsoft-side deployments. `Copilot Studio` does not emit a schedule itself — a Copilot topic fires on user intent, not on a clock — so a scheduled Power Automate flow calls the Copilot action when the use case needs both a schedule and a Copilot surface.

### Failure modes

Four failure modes on cron the specialist installs the mod-108 dashboard against. Cron drift — the platform's scheduler itself is slightly late and the workflow fires five or ten minutes after the nominal time, which breaks a downstream consumer that reads the output at a fixed moment. Missed executions during platform outages — when the orchestration platform itself is unavailable at the scheduled moment, most schedulers do NOT catch up and simply drop the run; the "no run today" signal is the only trace of the miss.

Timezone misconfiguration is the third and most common. The specialist authored the schedule in local time, the platform stored it as UTC, daylight-saving shifted the firing hour by sixty minutes, and nobody noticed for a week until the downstream consumer complained about a report that arrived at 8am instead of 7am. The runbook from chapter 05 records the authored timezone explicitly, the UTC-equivalent, and the DST behaviour the platform is configured for — every one of the three, so the operator reading the runbook six months later does not have to re-derive it.

Overlapping runs are the fourth. A schedule fires every fifteen minutes but the workflow sometimes takes twenty minutes to complete, two instances run concurrently, and the shared state they both touch gets corrupted. The specialist writes the workflow idempotent and installs a concurrency guard (a platform-level "only one at a time" setting, a distributed lock, or an internal "already running" marker) rather than hoping the overlap never happens. The concurrency posture is declared on the workflow identity card alongside the cadence.

## Webhook (external HTTP request)

### When to use

Webhook is the right pattern when the trigger comes from an external system the specialist does not control, and the external system is the authority on when the event happened. An applicant-tracking system (ATS) calls out when HR posts a new résumé, a partner API calls out when an order ships, a SaaS tool the organisation uses calls out when a record is created or updated. The external system has the knowledge; the workflow is a consumer of that knowledge.

Webhook is also the right pattern when the external system supports webhooks but no first-party connector exists on the orchestration platform — the generic HTTP trigger is the universal fallback. Webhook is the wrong pattern when the orchestration platform already has a connector event for the same source (see the event section below), because the connector gives the specialist authentication, retries, and payload-shape stability the raw webhook does not. "Build a webhook that polls the vendor's API" is a cron pretending to be a webhook; prefer the event trigger when the connector exists.

### Platform surfaces

`n8n` typically ships a Webhook node that exposes an HTTPS endpoint on the n8n instance and triggers the workflow on receipt, with test and production URL variants. `Make` ships a custom webhook module that generates a unique URL per scenario and accepts arbitrary JSON payloads. `Zapier` exposes generic HTTP-receive webhook variants as a built-in surface. `Power Automate` ships an "HTTP request is received" trigger that generates an HTTPS endpoint, historically with a shared-access-signature query parameter for authentication. Specific authentication options (HMAC, bearer, SAS, basic) and payload size limits vary per platform, plan tier, and release — the specialist confirms them against current vendor docs at design time rather than against this prose.

### Failure modes

Four failure modes the specialist defends against. Duplicate delivery — webhook callers retry on any network error, including a 200 response the caller did not see, so the same payload can arrive twice (or three times) within a second; the workflow must be idempotent on a caller-supplied idempotency key OR on a natural key derived from the payload. Authentication — a raw webhook endpoint with no authentication is an open-world ingress that any attacker on the public internet can invoke, so the specialist picks HMAC signing (the caller signs the payload with a shared secret, the workflow verifies the signature) OR bearer-token authentication (the caller includes a secret header) OR mutual TLS; "no authentication" is only acceptable when the endpoint is on an internal network.

DoS exposure is the third. A public webhook endpoint can be flooded with requests, exhausting the orchestration platform's execution quota and knocking out every other workflow on the same tenant. The API gateway / rate-limiting layer in front of the endpoint is `ai-infra-security`'s lane and the specialist routes the requirement, not the implementation — but the specialist is the one who flags the requirement at design time so the gateway exists before the endpoint goes live.

Payload-shape drift is the fourth. The caller changes its payload format on a Tuesday afternoon and the workflow silently starts failing on a field the model call expected. The input guardrail from [mod-109](../mod-109-workflow-guardrails-and-data-governance) chapter 02 catches the obvious cases but the specialist still installs a schema check on the incoming payload at the trigger boundary and fails loudly rather than silently when the shape drifts. The schema check belongs on the trigger, not deeper in the workflow, so the error surface names "the caller changed the payload" rather than "the model call failed".

## Event (platform or connector event)

### When to use

Event is the right pattern when the trigger comes from a platform the orchestration tool has a first-party connector for. A new record in Salesforce, a new email in Microsoft 365, a new file in Google Drive, a new message in Slack — each major SaaS tool publishes events the orchestration platform can subscribe to via the connector, and the connector handles authentication, pagination, retry, and payload-shape stability on the specialist's behalf. Event triggers are the near-real-time equivalent of a webhook for systems the specialist's stack already has a connector for, and are almost always the right pick over a raw webhook when the choice exists — the connector is a maintained, authenticated, retry-aware shell over the same underlying event stream.

### Platform surfaces

Every major orchestration platform publishes a catalogue of connectors covering the dominant SaaS surfaces (Salesforce, Microsoft 365, Google Workspace, Slack, and a long tail), and each connector exposes a set of trigger events tuned to the source system's own event taxonomy. Connector catalogues churn and specific event names iterate between releases, so the specialist reads the current connector reference before authoring. The specialist's job is to pick the connector event that fires at the right boundary — "new email in inbox" versus "new email matching a filter", "new record created" versus "existing record updated", "new file in folder" versus "new file anywhere" — because an event picked too broadly fires on noise and an event picked too narrowly misses the use case.

### Failure modes

Four failure modes on event triggers. Event backlog on connector outage — when the orchestration platform's connector loses its subscription to the upstream event stream (credentials expired, upstream API changed, connector service restarted), events queue up on the upstream side and either flood the workflow when the connector reconnects or are dropped entirely depending on the source platform's retention policy. The mod-108 dashboard's runs-per-day plot is the earliest warning; the connector-health indicator on the orchestration platform is the second.

Over-broad filters are the second. A workflow subscribed to "new record" on a CRM fires thousands of times when the data team runs a bulk import, exhausts the orchestration platform's quota, and runs up a model-call bill in minutes. The specialist narrows the filter at event-subscription time (by record type, by owner, by stage) rather than filtering inside the workflow after the model call already spent tokens; a filter that runs before the model call is free and a filter that runs after it is not.

Connector-level rate limits are the third. The connector itself has a per-tenant quota the specialist shares with every other workflow in the orchestration platform's account; a noisy neighbour workflow can exhaust the quota and the specialist's event stops firing. The platform's quota dashboard (where one exists) is the operator's view of this; the specialist declares the expected event rate on the workflow identity card so the shared-quota conversation with `agent-platform-engineer` is quantitative.

Event order is the fourth. Connector events are often delivered best-effort-ordered rather than strict-ordered, and a workflow that assumes events arrive in the order they occurred (an "update" event before a "create" event, for instance) will misbehave. The workflow is written to tolerate out-of-order arrival — fetch the current state from the source of truth at the start of the handler rather than trusting the event payload alone.

## Conversational (chat-initiated)

### When to use

Conversational is the right pattern when the trigger is a user asking the workflow something interactively. A Microsoft Teams message to a bot, a Slack mention, a `Copilot Studio` topic invoked on a user intent, a chat UI embedded in an internal portal — these are conversational use cases because the user is present, waiting for a response, and the response has to arrive on an interactive-latency budget (a few seconds, not a few minutes). Conversational is the wrong pattern when the work is batch-shaped (use cron), when the trigger is a system event the user never sees (use event or webhook), or when the response latency exceeds what the user will tolerate at an interactive surface — a thirty-second retrieval pipeline over a ten-thousand-document corpus is a conversational mis-shipment waiting to be reported as "the bot is slow".

### Platform surfaces

`Copilot Studio` is the dominant conversational authoring surface on Microsoft-side deployments — the specialist typically authors topics or their current equivalent, triggered on user intent (phrase lists, trigger phrases, or AI-detected intent), composes response nodes, and calls out to `Power Automate` or a provider API for the model work. Teams and Slack messages route through connector triggers on `Power Automate`, `n8n`, `Make`, and `Zapier` — the bot identity is registered in the respective platform's developer portal, the message arrives as a connector event, and the response is posted back through the same connector. `Power Automate` with the Teams connector is the fast path when the organisation runs on Microsoft 365 and the use case is a bot that reads a Teams message and posts a reply. The exact authoring surface naming (topics, intents, agent actions) and Teams / Slack bot-registration paths shift between releases, so the specialist re-reads the current vendor docs on every new workflow.

### Failure modes

Four failure modes unique to the conversational surface. Long response latency — the user who sent the message is watching the typing indicator; a response that takes thirty seconds loses the user to task-switching and teaches them the bot is slow. The specialist either shortens the pipeline (lighter model, cached retrieval) or streams interim progress ("working on it...") so the user sees activity before the final answer lands.

Context-window overflow from thread history is the second. A long-running Teams or Slack thread accumulates hundreds of messages, and the naive "pass the whole thread as context" breaks when the message count exceeds the model's window. The specialist truncates, summarises, or carries a conversation state the model consumes instead of the raw history — a rolling summary plus the last three turns is a common shape, and the choice is defended in the runbook.

Misrouted messages are the third. A bot posts a response in the wrong channel (the private DM instead of the public thread, or the other way around) when the channel-id handling is sloppy. The specialist tests the routing on every deployment with a representative set of channel types — DM, group chat, public channel, threaded reply — because the failure surfaces as a user complaint, not a platform error.

Accidental PII exposure is the fourth. The bot quotes the user's message back in a public channel and echoes personal data (an email address, a customer identifier, a complaint about a named colleague) to an audience that should not have seen it. The output guardrail from [mod-109](../mod-109-workflow-guardrails-and-data-governance) chapter 02 runs on the response text before the post, and the policy card from mod-109 chapter 03 records which surfaces are public enough to require the extra redaction pass.

## Decision table

| Pattern | Natural use case | Latency expectation | Idempotency concern | Retry / dead-letter posture | Observability signal it stopped firing |
| --- | --- | --- | --- | --- | --- |
| Cron | Batch summarisation, overnight reconciliation, weekly digest | Minutes (nothing is waiting at the other end of the clock) | High if the schedule overlaps a long-running prior run; workflow is written idempotent or guarded with a concurrency lock | Retry once with exponential backoff; dead-letter to an error channel after exhaustion | Runs-per-day tile goes to zero on the mod-108 dashboard; "no run today" alert fires when expected cadence is at least daily |
| Webhook | External system (ATS, partner API, SaaS tool) initiates on an event it owns | Seconds (the caller is often blocking on the response) | Very high; caller retries mean duplicate delivery is routine; idempotency key is mandatory | Retry is OWNED BY THE CALLER; workflow returns a success / fail status and is itself idempotent | Runs-per-day goes to zero AND the upstream caller's logs show failed deliveries; the caller tells you, or should |
| Event | Connector event from a SaaS tool the orchestration platform integrates (Salesforce, M365, Slack) | Seconds to minutes depending on connector polling vs push | Medium; most connector events deliver once but can redeliver on backend retry; store last-processed id | Retry configured on the connector step; dead-letter to a review queue when retries exhaust | Runs-per-day collapses; connector-status indicator on the platform goes red; event backlog accumulates upstream |
| Conversational | User-initiated question in Teams, Slack, Copilot Studio, or chat UI | Interactive (a few seconds; stream progress beyond ten) | Medium; user re-sending the same message within seconds is normal; dedupe on message id | Short retry only; a failed response surfaces to the user as an explicit error message with a next-step | Response-latency P95 climbs AND conversation starts drop; user drop-off is the earliest symptom |

## Idempotency

Idempotency is not a trigger-pattern property — it is a workflow property the trigger pattern makes more or less urgent. The specialist writes the workflow idempotent on the key that naturally identifies the unit of work, and picks the key against the trigger pattern. A workflow that performs an action with external side effects (opens a ticket, sends an email, posts a message, writes to a CRM) and is NOT idempotent is one duplicate delivery away from a user-visible incident; the question is not whether duplicates will happen but when.

### Cron

Safe-by-interval IF the workflow is idempotent on a date key OR it carries an internal "already-processed" marker (a flag in a state store, a row in a processed-items table, a filename check). A "summarise yesterday's tickets" workflow is idempotent on the date; running it twice produces the same summary. A "reconcile the inbox against the CRM" workflow needs an explicit marker because "yesterday" is not the right key — the key is the message id. The platform-level concurrency guard from the cron failure-modes section above is a necessary complement when the workflow is not idempotent and the schedule can overlap.

### Webhook

Dangerous by default. An external caller can and does deliver the same request twice — network retries, deliberate replay, the caller's own retry policy firing after a transient failure. The workflow dedupes on an idempotency key the caller supplies (the webhook spec declares an `Idempotency-Key` header or equivalent), OR on a natural key the workflow derives from the payload (a transaction id, a message id, a hash of the canonicalised payload). "I trust the caller not to retry" is not idempotency; it is hope.

The dedupe store (a small Redis, a database table, a platform-native key-value) has its own retention window the specialist declares — long enough to catch the caller's retries (typically twenty-four hours is more than sufficient), short enough not to accumulate state forever. The store is a piece of infrastructure the workflow depends on; its uptime and backup posture are named in the runbook alongside the orchestration platform's.

### Event

Medium risk. Most connector events SHOULD be delivered once but can be redelivered on backend retries, connector reconnects, or pagination replays. The specialist stores "last processed id" in a key-value store or a small state table and skips events whose id has already been processed. The connector's own "mark as read" semantics (where they exist) are a weaker form of the same thing because they delegate the dedupe to the connector and are often not transactional with the model call.

### Conversational

One event per user message, with the risk that the user resends the message (hitting enter twice, network glitch, confusion over whether the first one went through) and the workflow runs the expensive work twice. The specialist dedupes on message id — Teams, Slack, and Copilot Studio each supply a stable per-message identifier the workflow records in a small state store. The failure mode without this is "the user asked once, the bot replied twice, the second reply contradicted the first" — a correctness problem that looks like a model problem but is actually a trigger problem.

## Retry and dead-letter policy

Every trigger pattern has a retry story and the specialist writes it down. The orchestration platform has a per-node retry strategy — a number of attempts, a backoff curve, and a next-step-on-failure branch — and the specialist sets it, records it in the runbook from chapter 05, and names what happens after retries exhaust. The retry settings are versioned with the workflow (chapter 03) so a rollback restores both the logic and the retry posture together.

The options after exhaustion are a dead-letter queue the operator drains manually, an error channel (a Teams channel, a Slack channel, an email alias) that gets a message per failure, a pager for high-severity surfaces, or — explicitly named — a silent drop with an alert on the dashboard count. "Silent drop" is only acceptable when the specialist has defended why the dropped invocation is not a correctness problem and the alert exists so the operator knows it happened. The named outcome is on the runbook; a workflow whose post-exhaustion behaviour is "I don't know" is not ready to promote.

For webhook triggers there is a separate principle the specialist defends to anyone who asks. The retry is OWNED BY THE CALLER, not the workflow. The workflow's job on a webhook is to return a success or a fail status within the caller's timeout budget and to be itself idempotent on the caller's retry; attempting to retry the caller's request from inside the workflow is a double-retry anti-pattern that produces the wrong failure mode.

The caller has the authority to retry; the workflow has the duty to be re-entrant. When the workflow needs to do long-running work in response to a webhook, the standard shape is "accept, enqueue, return 200, process asynchronously" — the specialist decouples the trigger response from the model call so the caller's timeout and the model latency do not compete. This shape also lets the workflow's retry policy on the async side (where the specialist IS the author) be independent of the caller's retry policy on the sync side.

## Observability — the trigger needs to be visible

The trigger needs to show up on the dashboard from [mod-108](../mod-108-workflow-observability-and-evaluation). A runs-per-day tile plotted against the expected cadence surfaces a "no-runs" condition faster than any single-workflow alert can — an operator who scans the dashboard at the Monday standup sees the cron workflow that stopped firing on Thursday without any alert needing to have fired. The dashboard is the shared surface every trigger pattern lands on; the differences between the four patterns are in what counts as a "run" and what the expected cadence looks like.

The dashboard carries one numerical commitment per workflow: the expected runs-per-day (or runs-per-hour, or runs-per-week) cadence, declared at deployment time and recorded against the workflow identity card. A missing-run alert fires when today's run count is zero and the expected cadence is at least once per day — one alert rule, every daily or sub-daily workflow in the estate, no per-workflow authoring beyond the cadence declaration. Weekly workflows get a separate rule on a seven-day window; sub-hourly workflows get a tighter rule on a one-hour window; the principle is the same.

For webhook and event triggers the cadence is a range rather than a point. "Between fifty and five hundred invocations per day" is a defensible declaration for an ATS webhook; the lower bound catches "the caller stopped calling" and the upper bound catches a runaway caller or a bulk import. The specialist defends both bounds against the historical distribution at deployment time and revisits them when the workflow's load shape changes.

The observability surface is also where trigger-pattern mis-shipments announce themselves. A cron with a cadence expectation that keeps getting missed is a cron that should be an event trigger; an event trigger whose runs-per-day plot is lumpy and bursty in a way that overwhelms the model-call budget is an event trigger whose filter is too broad; a conversational trigger whose response-latency P95 is climbing is a conversational trigger whose pipeline needs tightening. The trigger choice is not just a one-time authoring decision — it is a signal the mod-108 dashboard surfaces continuously, and chapter 05's runbook names the "when to revisit the trigger choice" review point.

## Worked examples — four scenarios, four patterns

**"Summarise yesterday's inbox at 7am" → cron.** The work is batch-shaped (summarise a day's worth of messages at once), the time of day is predictable (7am local time, before the first user opens the inbox), and the workflow is naturally idempotent on the date key (running "summarise yesterday" at 7am and again at 7:05 produces the same summary because "yesterday" did not change). Cron is unambiguously the right pattern; a webhook or event trigger would fire per-message, cost tokens on every message, and defeat the batch-summarisation shape. The specialist declares the cadence as "once per day on weekdays at 07:00 local" and the mod-108 dashboard carries the expectation.

**"Classify this inbound support email as it arrives" → event (connector event on new mail).** The trigger comes from a platform the orchestration tool has a connector for (Microsoft 365 or Google Workspace), the latency budget is near-real-time but not interactive (the classified ticket flows into a queue, no user is watching), and the connector gives the specialist authentication, retry, and payload-shape stability the raw IMAP surface would not.

Event is the right pick over both cron (too slow — a five-minute cron would delay classification by up to five minutes on every ticket) and raw webhook (the connector is strictly better when it exists). The specialist narrows the subscription at event-registration time to the inbox folder that matters and filters out auto-reply sender domains before the model call spends tokens.

**"Score this résumé when HR posts it to the ATS" → webhook (the ATS calls out when it has a new résumé).** The trigger comes from an external system the specialist does not control (an ATS the HR team owns), the ATS is the authority on when a new résumé arrived, and the ATS exposes a webhook — no first-party connector exists for most ATS products on most orchestration platforms. Webhook is the right pattern; the specialist installs HMAC authentication on the endpoint, dedupes on the ATS-supplied résumé identifier, and defends the API-gateway / rate-limit requirement to `ai-infra-security` rather than implementing it.

The workflow returns a 200 status within the ATS's timeout budget (typically a few seconds) and does the model work asynchronously on a queue the trigger drops the payload into, so a slow model call does not cause the ATS to retry. This is also the workflow where the hiring-decision surface escalates to a governance-gate review per mod-109 chapter 05 — the trigger pattern is a webhook, but the lane owner on the overall decision is `ai-governance-analyst`, not the specialist.

**"Answer this employee question in Teams" → conversational (Copilot topic or Teams bot).** The user is present, interactive-latency is required, and the surface is a chat UI the user is already in. `Copilot Studio` topics triggered on user intent are the native Microsoft-side authoring surface; a `Power Automate` flow with the Teams connector is the fast-path alternative when the use case is simpler than topic authoring warrants.

Conversational is the only sensible pattern — a cron on "look at Teams every five minutes and reply" is a conversational mis-shipment that treats the user as a batch process. The specialist streams an interim "working on it" message if the pipeline exceeds three seconds and runs the output guardrail from mod-109 chapter 02 on the response before it posts.

## Lane boundaries

The specialist OWNS the trigger choice, the cron expression, the webhook endpoint URL (not the infrastructure under it), the event subscription and filter, the idempotency key design, the retry and dead-letter policy on the workflow side, and the runbook entry that documents all of the above (chapter 05). The specialist authors the cadence declaration the mod-108 dashboard reads, and signs off that the trigger shows up on the observability surface before promotion (chapter 06). The trigger choice is one of the artefacts the pre-promotion change checklist (chapter 06) names explicitly.

The specialist DOES NOT own the inbound webhook infrastructure at platform scale, the API gateway or reverse proxy in front of the webhook endpoint, the rate-limiting and DDoS-protection layer, the event-bus fan-out when multiple workflows share an event stream, or the identity federation under the connector. Those route to `ai-infra-security` on the network and identity surface and to `agent-platform-engineer` on the shared-event-bus and gateway surface. The specialist arrives with a requirement ("this webhook will receive a hundred requests per minute from the ATS, authenticated by HMAC, and a public endpoint with rate limiting is required in front") and consumes the platform the peer stands up.

The boundary to `ai-eval-engineer` (chapter 07) lands on the trigger layer in one specific place — when the trigger's shape (sample size, selection bias in the invocations that fire) becomes the thing that invalidates an evaluation. An evaluation claim that reads "the workflow is 92% accurate" against a population the trigger is systematically filtering is a specialist mis-shipment the eval engineer will catch; the trigger spec in the runbook is the artefact the peer reads to detect it.

## What this chapter does NOT cover

Four concerns adjacent to trigger selection but outside the specialist's altitude. The platform-tier webhook ingress — the reverse proxy, the API gateway, the DDoS protection, the mutual-TLS termination — is `ai-infra-security`'s lane; the specialist consumes the platform rather than architecting it. The organisation-wide event bus — a Kafka or EventBridge fan-out that multiple workflows and services share — is `agent-platform-engineer`'s lane and the specialist registers against it as a consumer. The evaluation design that proves a trigger's invocation distribution matches the production population is `ai-eval-engineer`'s lane; the specialist supplies the trigger spec and the sample. And the governance assessment of whether a webhook endpoint that receives personal data from a third-party caller requires an impact assessment is routed per [mod-109](../mod-109-workflow-guardrails-and-data-governance) chapter 05.

## Chapter summary

- Four trigger patterns cover every workflow the specialist ships: cron (scheduled, batch-shaped, time-predictable), webhook (external system owns the event), event (connector event on a SaaS tool the orchestration platform integrates), and conversational (user-initiated at an interactive surface).
- Cron fails on drift, missed executions during platform outages, timezone misconfiguration, and overlapping runs; the specialist writes the workflow idempotent on a date or natural key and installs a concurrency guard.
- Webhook fails on duplicate delivery, missing authentication, DoS exposure, and payload-shape drift; the specialist installs HMAC or bearer authentication, dedupes on an idempotency key, schema-checks the incoming payload, and routes the gateway / rate-limit requirement to `ai-infra-security`.
- Event fails on connector outage backlogs, over-broad filters, connector-level rate limits, and out-of-order delivery; the specialist narrows the filter at subscription time rather than inside the workflow and tolerates out-of-order events in the handler.
- Conversational fails on long response latency, context-window overflow from thread history, misrouted replies, and accidental PII echo; the specialist shortens the pipeline, carries explicit conversation state, tests the routing on every deployment, and runs the output guardrail from [mod-109](../mod-109-workflow-guardrails-and-data-governance) chapter 02 before the post.
- Retry is a per-pattern discipline. The platform retry policy is set per node, documented in the runbook, and ends in a named outcome (dead-letter queue, error channel, pager, silent-drop-with-alert). On webhook triggers, retry is owned by the caller and the workflow's duty is idempotency plus an accurate status code.
- Every trigger declares its expected cadence on the [mod-108](../mod-108-workflow-observability-and-evaluation) dashboard and a missing-run alert fires when the actual count falls to zero against that expectation — the discipline that would have caught the "stopped firing three weeks ago" failure chapter 01 opened on.
- The specialist owns the trigger choice, the cron expression, the webhook URL, the event filter, the idempotency key, the retry policy, and the runbook entry. The platform-scale webhook infrastructure, API gateway, DDoS protection, and shared event-bus fan-out route to `ai-infra-security` and `agent-platform-engineer`.
