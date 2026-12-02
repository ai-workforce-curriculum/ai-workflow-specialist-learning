# Streaming vs. request-response in workflow steps

[Chapter 05](05-structured-output-and-repair-loops.md) made every LLM step emit a validator-clean JSON payload. This chapter covers the orthogonal shape question: does the step stream its output chunk-by-chunk, or does it wait for the full response and hand it to the next node in one go? SDK applications default to streaming; workflow platforms default to request-response. Knowing *why* each default exists — and when the workflow needs the other one — is the point of the chapter.

## Motivation: failure modes this chapter prevents

- **Copying SDK streaming defaults into a workflow that cannot use them.** The specialist reads an SDK tutorial, learns that streaming is "the right way", and tries to configure the platform's LLM node to stream even though the next workflow node only reads a completed payload. The node streams and immediately buffers — zero win, added complexity.
- **Promising live-typing UX on a platform that cannot deliver it.** The sponsor asks for "ChatGPT-like" typing in a Slack bot; the specialist commits before checking whether the platform's Slack and LLM nodes support chunked emission. The demo lands as a long pause followed by a wall of text, and the sponsor concludes the AI is slow.
- **Streaming a batch job.** The nightly report generator streams because streaming was the default. There is no human waiting for chunks; the only consequence is harder error handling when the stream fails mid-generation.
- **Platform step-level timeout fires mid-stream.** The reasoning-tier model takes forty-five seconds; the platform's default step timeout is thirty. The stream is torn down mid-generation, the downstream step receives partial output, and the workflow fails in a way that is harder to diagnose than if it had been request-response with a longer explicit timeout.
- **Hand-parsing SSE in a code step.** The specialist writes SSE parsing by hand to work around a platform limitation, gets the edge cases wrong (reconnection, keep-alives, event boundaries), and ships a flaky workflow. If the platform cannot stream, do not re-implement streaming inside it.

## Why LLM APIs stream

Large-model generation is slow relative to network round-trips. A reasoning-tier response can take tens of seconds. For a user watching the output appear, that latency is tolerable *if* tokens start showing up quickly and the human can read as the model writes. Streaming via Server-Sent Events (SSE) or an equivalent chunked transport lets the server emit tokens as they are generated, and the client — typically an SDK's iterator — feeds them to a UI.

Every major provider supports streaming:

- **OpenAI** streams SSE events over `POST /v1/chat/completions` (or `/v1/responses`) when the request sets `"stream": true`. Events have `data:` lines with incremental deltas, terminated by `data: [DONE]`.
- **Anthropic** streams a distinct event-type scheme: `message_start`, `content_block_start`, `content_block_delta`, `content_block_stop`, `message_delta`, `message_stop`. Each event carries a specific shape.
- **Gemini** streams via `models/{model}:streamGenerateContent`, emitting candidates incrementally; HTTP SSE support exists but default SDK behaviour uses a chunked protobuf-shaped envelope.
- **AWS Bedrock Runtime** streams via `ConverseStream` (and the older `InvokeModelWithResponseStream`) using the AWS event-stream format.

The specialist almost never hand-parses any of these. The SDK does it; the platform connector does it (where supported); the vendor-neutral router does it (chapter 08). The specialist's decision is **whether** to stream, not **how**.

## What a workflow step does differently

A workflow step is a node in a graph. Its job is to produce an output the next node consumes. Most workflow platforms only pass data between nodes once the current node completes. That is the root of the mismatch with streaming.

Three shapes a workflow-step LLM call can take:

- **Request-response (default).** The step issues the call, the LLM generates the full output, the platform receives the completed response, the node completes, and the next node starts with the full payload. This is the right default for every batch workflow and every workflow whose downstream node reads a whole payload.
- **Streaming with internal buffering.** The step issues a streaming call to amortise latency, but the node still waits until the stream finishes before producing an output. The platform's connector handles the SSE parsing; the downstream node sees a completed payload. This saves no time end-to-end but can be useful when the platform's HTTP primitives time out earlier than the model needs and chunked keep-alives prevent a disconnect. Rare edge case.
- **Streaming through a streaming-aware sink.** The step genuinely emits chunks to a downstream surface that can display them incrementally — a chat UI, a Slack bot via message-edit updates, a server-sent-events endpoint the user's browser is listening on. This is the only shape that unlocks the user-facing latency win of streaming; it requires that every link in the chain support chunked emission.

## The decision rule

The specialist picks per step:

1. **Is the step's output UI-facing or batch?**
   - UI-facing (a human is waiting for the output to appear) -> consider streaming.
   - Batch (no human, or the human is waiting for a notification when the whole job completes) -> never stream. There is no user-perceived latency to amortise, and streaming complicates error handling.
2. **If UI-facing, does the whole surface support chunked emission?**
   - The platform's LLM node must stream. The downstream sink (Slack message, Teams card, in-product chat widget, email draft) must accept incremental updates. The intermediate steps must pass chunks through, not buffer.
   - If any link in the chain buffers, streaming inside one node is wasted effort.
3. **If the whole chain supports it, is the latency gain worth the complexity?**
   - Partial-stream failure handling becomes a design surface — if the stream errors at 60%, what does the downstream sink see?
   - Platform step-level timeouts must be set long enough for the full stream to complete.
   - If the gain is a few hundred milliseconds of time-to-first-byte on a step that is anyway part of a slow pipeline, often it is not worth it.

## Platform support snapshot

Platform streaming support is one of the most-changed areas of the module. Any claim here should be verified against the current vendor documentation before you quote it.

- **n8n.** Streaming is supported on specific AI-oriented nodes (notably the AI Agent and AI Chain nodes) — the node consumes the stream and emits incrementally in chat-shaped surfaces. A standard HTTP Request node will buffer the full response unless the specialist writes explicit SSE handling in a code step. <!-- needs-research: confirm which AI nodes in the current n8n release support streaming through to downstream nodes vs. only to the chat trigger. -->
- **Zapier AI Actions.** <!-- needs-research: Zapier's step-level execution model historically buffers; confirm current AI Actions streaming posture. -->
- **Make OpenAI module.** <!-- needs-research: Make modules pass data between modules on completion; confirm whether any current AI module exposes a streaming variant. -->
- **Microsoft Copilot Studio.** Streams incremental text to the chat surface when the agent is answering in a conversational flow. Downstream Topic actions still see the completed answer; streaming is a *display* behaviour, not a *data-flow* behaviour.
- **Power Automate AI Builder.** <!-- needs-research: AI Builder actions historically run synchronously inside a cloud flow; confirm whether current GPT actions support streaming. -->
- **Zapier / Make / Power Automate chat-shaped front doors** (Zapier Interfaces, Make dataflows, Copilot Studio) are more likely to support streaming than the batch-shaped automation surfaces in the same products. If the goal is a streaming chat UI, pick the platform's chat-shaped node, not its automation node.

The rule when uncertain: assume the platform node buffers unless the documentation explicitly describes streaming end-to-end, and mark the assumption with a `needs-research` tag in the design doc.

## The technical shape of streaming (specialist's reading level)

The specialist does not hand-parse SSE in normal operation. But the specialist should be able to read an SSE log when debugging.

OpenAI-style SSE (Chat Completions, Responses):

```
data: {"choices":[{"delta":{"role":"assistant","content":""},"index":0}]}

data: {"choices":[{"delta":{"content":"The"},"index":0}]}

data: {"choices":[{"delta":{"content":" checkout"},"index":0}]}

data: {"choices":[{"delta":{},"index":0,"finish_reason":"stop"}]}

data: [DONE]
```

Each event is a `data: <json>` line terminated by a blank line. The `[DONE]` terminator signals end of stream. The downstream consumer accumulates `delta.content` to build the full text.

Anthropic's streaming scheme uses named event types rather than JSON-only:

```
event: message_start
data: {"type":"message_start","message":{...}}

event: content_block_start
data: {"type":"content_block_start","index":0,"content_block":{"type":"text","text":""}}

event: content_block_delta
data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"The"}}

event: content_block_stop
data: {"type":"content_block_stop","index":0}

event: message_stop
data: {"type":"message_stop"}
```

Both schemes are well-specified and reliable when parsed by a mature SDK. A code step hand-parsing either one is a reliability regression — do not do it unless the platform leaves no other option.

## Edge cases when streaming IS available

- **Platform step-level timeout.** The platform caps how long a step can run. If the model's full generation runs longer than that cap, the step is killed mid-stream and the partial output is lost (or routed to the error branch). Set step timeouts deliberately. Reasoning-tier models in particular need generous timeouts.
- **Partial-stream failure.** The network blips at 60% through the stream. The SDK/connector re-tries or surfaces the partial state. The downstream sink must handle "incomplete response" as a distinct outcome from "full response".
- **Downstream nodes reading partial payloads.** If the chain ever buffers a chunk and tries to parse it as JSON, it will fail. Structured-output streaming (where the chunks together form a JSON object) must only be parsed after the stream closes — not mid-stream.
- **Token-counting telemetry.** `usage` fields typically appear at the end of the stream, not per-chunk. Observability (`mod-108`) that tracks per-step tokens should subscribe to the final event, not the deltas.

## The fallback: request-response with "working on it..." UX

When streaming is not available but the surface is UI-facing, the specialist's workaround is request-response plus an up-front acknowledgement. The workflow fires an initial message to the surface ("working on it...") immediately on trigger, then runs the LLM step to completion, then edits or replaces the acknowledgement with the real reply. Users get perceived responsiveness; the workflow stays simple.

This pattern is common in Slack and Teams bots running on platforms that do not stream their LLM nodes through to the chat connector. The acknowledgement message is a Slack post; the final result is a thread reply or an edit of the original post. Rate limits (Slack caps message edits per minute) are the specialist's main constraint.

## The specialist's decision tree, written explicitly

```
is the output UI-facing (a human is actively waiting)?
├── no → request-response (always). No perceived-latency win to be had.
└── yes → does the platform's LLM node stream through to the downstream sink?
         ├── no  → request-response + "working on it..." acknowledgement UX.
         └── yes → is the step timeout long enough for a full stream?
                  ├── no  → raise the step timeout OR fall back to request-response.
                  └── yes → is the downstream sink streaming-capable?
                           ├── no  → request-response + acknowledgement UX.
                           └── yes → STREAM. Design the partial-stream failure path.
```

Four questions resolve the decision. Writing them into the design doc for the workflow means a successor specialist can audit the choice.

## Worked example — a Slack-triggered summarisation

The workflow: a user mentions the bot in a Slack channel with a message or file; the workflow summarises; the summary posts back in-thread.

- Surface: Slack reply. UI-facing.
- Platform: Zapier (chosen in `mod-103`).
- Platform streaming posture for AI Actions -> Slack Send Message: <!-- needs-research: confirm Zapier AI Actions do not stream through to a Slack Send Message step. --> Assume buffered until verified.

The specialist's design:

1. On trigger, immediately post a Slack message: "Working on your summary… (this takes ~10 seconds)".
2. Run the LLM step request-response. Mid-tier model; 8-second typical latency; 30-second step timeout as a buffer.
3. On completion, update the original Slack message (or reply in thread) with the final summary.

Fallback paths:

- If the LLM step times out, post an error reply ("I couldn't finish the summary — please try again or shorten the input.") and route the run to the error sink.
- If the step succeeds but structured-output validation (chapter 05) fails after repairs, post a different error message and log for review.

The sponsor sees a two-stage response that FEELS responsive. The specialist did not re-implement streaming; they used the platform's existing primitives to deliver a comparable UX.

## When to delegate streaming to `llm-application-developer`

Two signals say the workflow has outgrown platform-level primitives:

- The product needs genuine token-level streaming through a custom front-end (a web chat widget, a desktop client).
- The latency contract is tight enough that SDK-level control over streaming matters (first-byte timing, mid-stream cancellation, fine-grained backpressure).

Either of those is `llm-application-developer`'s lane (level 20, AI Engineering), not the workflow specialist's. The specialist's workflow becomes a backend step the app calls — not the UI layer.

## Chapter summary

- Streaming is the SDK default and the workflow-platform exception. The specialist picks per step; the batch answer is always request-response.
- The decision rule has four questions: is the output UI-facing, does the platform stream through to the sink, is the step timeout long enough, is the sink itself streaming-capable. Write them into the design doc.
- When streaming is unavailable but the surface is UI-facing, the acknowledgement-plus-completion pattern delivers perceived responsiveness without re-implementing SSE.
- Each provider has a specific streaming protocol (OpenAI SSE with `[DONE]`, Anthropic typed events, Gemini `streamGenerateContent`, Bedrock `ConverseStream`); the specialist reads these when debugging but rarely hand-parses them.
- Streaming adds edge cases — step timeouts during long generations, partial-stream failures, token-counting at stream close — that must be designed for explicitly if streaming is chosen.
- Genuinely tight streaming requirements (custom front-ends, mid-stream control) are `llm-application-developer`'s lane; the workflow then becomes a backend the app calls, not the UI itself.

Next: [chapter 07](07-model-tier-selection-per-workflow-step.md) covers the cost/latency/quality dial the step turns on reasoning vs. non-reasoning models.
