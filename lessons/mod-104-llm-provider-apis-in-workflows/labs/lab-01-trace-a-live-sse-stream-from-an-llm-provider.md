# Lab 01 — Trace a live SSE stream from an LLM provider in your terminal

**Estimated effort:** 45 minutes · **Output:** two captured SSE transcripts (OpenAI and, optionally, Anthropic), a short annotation note that names each event boundary, and a committed checkpoint in your desk repo

## Objective

Chapter 06 is explicit that the specialist "almost never hand-parses SSE in normal operation" — but also that "the specialist should be able to read an SSE log when debugging". This lab gives you the muscle memory for the second half of that sentence. You will fire a streaming LLM call with `curl` straight from your terminal, capture the raw SSE transcript, and annotate what each event is. By the end you can open a workflow run log that happens to contain a streaming response and read it without guessing.

The lab is deliberately *not* a platform build. Exercise 04 asks you to make the streaming-vs-request-response decision inside a workflow; this lab builds the reading skill the decision depends on.

## Why read raw SSE at all

The first time a streaming-aware workflow step fails in production and the only diagnostic you have is a dump of the provider's event stream, the question is whether you can tell "the stream ended naturally after four deltas" from "the stream was torn down mid-message at delta three". If you cannot tell those apart from the log, you cannot defend the step. Chapter 06's SSE excerpts show the two main schemes (OpenAI's single `data:` lines terminated by `[DONE]`, and Anthropic's named event types) but the only way to internalise them is to see them scroll past in your own terminal.

## Prerequisites

- An **OpenAI API key** with credit to spend a handful of tokens (the lab uses a trivial prompt; cost is well under a cent per run).
- *Optional:* an **Anthropic API key** for the stretch step. Skip it if you only have one provider — the lab's core objective is satisfied by the OpenAI half.
- `curl` installed (`curl --version` returns a version — any modern release is fine).
- Chapter 06 read at least once, specifically the "technical shape of streaming" and "edge cases when streaming IS available" sections.
- A desk repo you can commit to (any repo you own — this lab writes a single markdown note).
- A text editor you can open a short file in.

**Cost note.** The prompt is a dozen tokens; the response cap is 60 tokens; running the OpenAI step three times costs cents of cents on a small-tier model. If your organisation forbids direct provider API usage from a laptop, substitute a sandbox account or skip to the Anthropic half against a sandbox key.

## Steps

### 1. Pick a working directory and export your API keys

Keep the keys in environment variables so they do not end up in your shell history or the transcript files you capture. Chapter 01's auth-model section is the "why".

```bash
mkdir -p ~/labs/mod-104/lab-01
cd ~/labs/mod-104/lab-01
export OPENAI_API_KEY="sk-...paste-your-key..."
# Optional, only if doing the stretch Anthropic run:
export ANTHROPIC_API_KEY="sk-ant-...paste-your-key..."
```

**Expected output.** `echo "${OPENAI_API_KEY:0:4}"` prints `sk-` (the first few characters) — confirming the variable is set without echoing the whole secret. If it prints nothing, re-run the export.

> If your shell writes history to a file (`~/.bash_history`, `~/.zsh_history`), the `export` lines will be in there. Clear them after the lab if the key is long-lived.

### 2. Pin a small-tier model id

Chapter 07 is explicit that model ids rotate and should be pinned for review. Pick the smallest non-reasoning OpenAI chat model currently in general availability on your account. The specific id changes with OpenAI's release cadence.

```bash
export OPENAI_MODEL="<small-tier-model-id>"
# <!-- needs-research: the specific small-tier model id to use at time of running the lab -->
```

**Expected output.** `echo "$OPENAI_MODEL"` prints the id you pinned. If you are unsure which to pick, open the OpenAI model-availability page for your account and pick the cheapest listed `*-mini`-shaped model that supports chat completions.

### 3. Fire a non-streaming call first (baseline)

Before you stream, prove the plumbing works with a regular request-response call. This also gives you a baseline response shape to compare the streaming output against.

```bash
curl -sS https://api.openai.com/v1/chat/completions \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d "$(cat <<EOF
{
  "model": "$OPENAI_MODEL",
  "messages": [
    {"role": "system", "content": "Reply with exactly one short sentence."},
    {"role": "user", "content": "Describe the colour of the sky at noon."}
  ],
  "max_tokens": 60,
  "temperature": 0.2
}
EOF
)" | tee openai-nonstream.json
```

**Expected output.** A single JSON object printed to the terminal and saved to `openai-nonstream.json`. The object has the keys chapter 02 names at the step boundary: `id`, `choices[0].message.content`, `choices[0].finish_reason`, `usage.prompt_tokens`, `usage.completion_tokens`, `usage.total_tokens`. If `curl` prints an error object instead (`{"error": ...}`), fix the auth or model id and re-run; do not continue to the streaming step until this baseline works.

### 4. Fire the same call with `stream: true` and capture the SSE

The only line that changes is `"stream": true`. Everything else — model, messages, `max_tokens` — stays the same. `curl -N` disables output buffering so you see events as they arrive; `tee` captures the full transcript for annotation.

```bash
curl -sSN https://api.openai.com/v1/chat/completions \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d "$(cat <<EOF
{
  "model": "$OPENAI_MODEL",
  "messages": [
    {"role": "system", "content": "Reply with exactly one short sentence."},
    {"role": "user", "content": "Describe the colour of the sky at noon."}
  ],
  "max_tokens": 60,
  "temperature": 0.2,
  "stream": true
}
EOF
)" | tee openai-stream.sse
```

**Expected output.** A rapidly-scrolling sequence of `data: {...}` lines, each a small JSON object with a `choices[0].delta` field carrying an incremental fragment. The last meaningful line's JSON carries `finish_reason: "stop"`. The very last line is `data: [DONE]` — chapter 06's sentinel. The file `openai-stream.sse` captures the entire transcript.

If the transcript is not scrolling and `curl` sits idle, two likely causes: your account does not have streaming enabled on the chosen model (rare — switch model ids), or an intermediate network proxy is buffering (try outside a corporate VPN or from a known-clean network).

### 5. Annotate the OpenAI SSE transcript

Open `openai-stream.sse` in your editor. Confirm the event boundaries chapter 06 names:

- The first `data: {...}` event's delta carries `role: "assistant"` and empty `content` — the "message start" marker (OpenAI does not use a separate event type for it; the shape of the first delta IS the signal).
- The middle events each carry `delta.content` fragments. Concatenating them in order rebuilds the complete sentence.
- The penultimate event carries an empty `delta` object plus `finish_reason: "stop"` — the "I stopped naturally" signal. Had you set a tiny `max_tokens`, you would see `finish_reason: "length"` here instead.
- The final line is `data: [DONE]`. This is the stream terminator — chapter 06's point that "the `[DONE]` terminator signals end of stream."

Save a sibling annotation file:

```bash
cat > openai-stream.annotations.md <<'EOF'
# OpenAI SSE transcript — annotations

- Count of `data:` lines: <count>
- First meaningful `delta.content`: "<paste first non-empty delta.content>"
- Last meaningful event's `finish_reason`: <value — expect "stop">
- Terminator line present (`data: [DONE]`): yes / no
- Reconstructed full reply (concatenate `delta.content` in order): "<paste>"
EOF
```

Fill in the placeholders by actually inspecting `openai-stream.sse`. This is the exercise — not copy-paste.

**Expected output.** Your annotations file has concrete values from your transcript. The reconstructed reply matches `openai-nonstream.json`'s `choices[0].message.content` to within sampling noise (not byte-identical because of temperature + sampling, but semantically the same sentence).

### 6. Spot the `usage` field — or the absence of it per delta

Chapter 06 warns that "`usage` fields typically appear at the end of the stream, not per-chunk. Observability (`mod-108`) that tracks per-step tokens should subscribe to the final event, not the deltas."

```bash
grep -c '"usage"' openai-stream.sse
```

**Expected output.** `0` on a basic streaming call (tokens are not emitted per delta, and the default stream does not append a usage summary). Compare with:

```bash
grep -c '"usage"' openai-nonstream.json
```

**Expected output.** `1` — the non-streaming response carries `usage` directly. This is the chapter 06 observation made tangible: observability that counts tokens must subscribe to a different event in the streaming case, or fall back to a non-streaming request for metering.

### 6b. (Optional) Re-run with `stream_options.include_usage` to get the trailing usage chunk

OpenAI's streaming Chat Completions accepts `stream_options: {"include_usage": true}`, which emits one additional chunk carrying request-wide token usage immediately before the `data: [DONE]` terminator (intermediate chunks keep `usage: null`). Re-run the step-4 call with that option added and `grep -c '"usage"' openai-stream.sse` should now return a non-zero count — the trailing usage chunk is the per-request metering hook `mod-108` subscribes to.

### 7. (Stretch) Fire the equivalent streaming call against Anthropic

Skip this step if you do not have an Anthropic key. The Anthropic streaming scheme is structurally different — named events rather than JSON-only lines — and chapter 06's two side-by-side excerpts are the vocabulary.

```bash
# <!-- needs-research: pin the current anthropic-version header value and a current small-tier model id -->
export ANTHROPIC_MODEL="<small-tier-model-id>"
export ANTHROPIC_VERSION="2023-06-01"

curl -sSN https://api.anthropic.com/v1/messages \
  -H "x-api-key: $ANTHROPIC_API_KEY" \
  -H "anthropic-version: $ANTHROPIC_VERSION" \
  -H "Content-Type: application/json" \
  -d "$(cat <<EOF
{
  "model": "$ANTHROPIC_MODEL",
  "max_tokens": 60,
  "system": "Reply with exactly one short sentence.",
  "messages": [
    {"role": "user", "content": "Describe the colour of the sky at noon."}
  ],
  "stream": true
}
EOF
)" | tee anthropic-stream.sse
```

**Expected output.** A transcript with lines of the form `event: <name>` followed by `data: {...}` — the named-event scheme chapter 06 shows. Confirm the chapter's five event types appear in order: `message_start`, `content_block_start`, `content_block_delta` (one or more), `content_block_stop`, `message_stop`. Note Anthropic does NOT send a `[DONE]` terminator — `message_stop` is the signal.

Append a block to your annotation file:

```bash
cat >> openai-stream.annotations.md <<'EOF'

# Anthropic SSE transcript — annotations (stretch)

- Event types observed, in order: <list>
- Terminator event (expect `message_stop`, not `[DONE]`): <value>
- Where does the `delta.text` live? (hint: inside the `content_block_delta` event's `data`, at `delta.text`)
- Did `usage` appear in `message_delta` or `message_stop`? <yes/no — the exact location depends on the account tier and version>
EOF
```

**Expected output.** Your annotation block names every event type you saw, in the order it arrived. If the order differs from chapter 06's documented order, re-read the chapter — you have almost certainly misidentified an event.

### 8. Commit the captured transcripts and the annotations note

```bash
cd ~/desk/workflow-specialist-desk     # or wherever your desk repo lives
mkdir -p mod-104/06-streaming/lab-01
cp ~/labs/mod-104/lab-01/openai-stream.sse \
   ~/labs/mod-104/lab-01/openai-stream.annotations.md \
   mod-104/06-streaming/lab-01/
# Only if you ran the stretch step:
cp ~/labs/mod-104/lab-01/anthropic-stream.sse mod-104/06-streaming/lab-01/ 2>/dev/null || true

# Confirm no keys leaked into the captured transcripts before you commit:
grep -E 'sk-[A-Za-z0-9]{10,}|sk-ant-[A-Za-z0-9]{10,}' mod-104/06-streaming/lab-01/* || echo "clean"
```

**Expected output.** `grep` prints `clean` (meaning no match). If it finds anything, stop — one of your `curl` invocations echoed the key into stdout. Redact the key from the file (search-and-replace it with `REDACTED`) before committing.

```bash
git add mod-104/06-streaming/lab-01/
git commit -m "Capture mod-104 lab 01 SSE transcripts and annotations"
```

**Expected output.** `git log -1 --stat` shows the four (or three) files committed. No key strings in the diff.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `openai-stream.sse` exists and contains at least five `data:` lines plus the `data: [DONE]` terminator.
- [ ] You can state, in one sentence, what signals "end of stream" on OpenAI (the literal string `[DONE]` on a line by itself, prefixed with the `data:` field name).
- [ ] You can state, in one sentence, where the generated text lives in each scheme (concatenate `choices[0].delta.content` across OpenAI events; concatenate `delta.text` across Anthropic `content_block_delta` events).
- [ ] You can state, in one sentence, why observability that tracks per-step tokens cannot rely on per-delta events alone (tokens are typically counted in a final event or in the non-streaming response — chapter 06's point).
- [ ] `grep` for key prefixes against the committed files returns no match.
- [ ] The annotations file is committed to your desk repo.

If any check fails, re-run the step that produces it. The reading muscle is what lets you review a streaming workflow step a colleague built without wincing at the run log.

## Where this lab fits

- **Feeds** chapter 06's decision rule (exercise 04 when it lands) — the reading skill underpins the "is streaming actually worth the complexity?" judgement.
- **Does not duplicate** exercise 01, which builds OpenAI and Anthropic steps on a workflow platform. This lab stays at the raw-HTTP level and does not touch a platform.
- **Links forward to** `mod-108` (observability and evaluation) — the same transcripts are what the platform's run log will show when you debug a flaky streaming step in production.

## Stretch (optional)

- **Repeat with a reasoning-tier model.** Fire the streaming call against a reasoning-tier model (OpenAI o-series or equivalent). Observe that time-to-first-byte is much longer than a non-reasoning call — chapter 07's observation that "reasoning-tier models take tens of seconds" is tangible in the terminal. Record the TTFB (eyeball or `time`-wrap the `curl`) in your annotation file. <!-- needs-research: specific reasoning-tier model id at time of running -->
- **Fire with a tiny `max_tokens` and observe truncation.** Set `max_tokens: 5`. Observe that `finish_reason` becomes `"length"` on OpenAI (or `"max_tokens"` on Anthropic) and that the sentence cuts off mid-word. This is chapter 05's truncation failure mode made visible — a validator step downstream would catch it as malformed JSON if the prompt had asked for structured output.
- **Chain with `jq` to reconstruct the text.** For OpenAI: `grep '^data: {' openai-stream.sse | sed 's/^data: //' | jq -r '.choices[0].delta.content // empty' | tr -d '\n'`. Watch the full sentence reassemble. This is roughly what the SDK's streaming iterator is doing under the hood — and exactly why chapter 06 says "the specialist does not hand-parse SSE in normal operation."
- **Intentionally break it.** Mid-stream, press Ctrl-C to kill the `curl`. Note that the response file is truncated at wherever the kill landed — no clean termination, no trailing `[DONE]`. This is chapter 06's partial-stream failure made tangible: the downstream sink must distinguish "complete response" from "connection was cut mid-stream".
