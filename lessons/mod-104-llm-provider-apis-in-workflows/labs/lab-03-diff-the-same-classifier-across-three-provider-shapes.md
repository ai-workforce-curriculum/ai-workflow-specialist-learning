# Lab 03 — Diff the same classifier across three provider shapes

**Estimated effort:** 60 minutes · **Output:** three hand-authored JSON request bodies (OpenAI Chat Completions, Anthropic Messages, Gemini `generateContent`), a side-by-side diff file, and a short annotated note — committed to your desk repo

## Objective

Chapters 02 and 03 render "one semantic operation, three request shapes" explicitly — the classifier call looks different in each provider's vocabulary, but the intent is the same. This lab makes those shape differences hands-on: you author the three bodies yourself, diff them in pairs, and write out the specific lines in each that would break a downstream workflow node if the specialist swapped providers without updating the reader.

The lab is a **reading drill**, not a build. Exercise 01 wires real workflow steps against OpenAI and Anthropic; this lab stays in a text editor so you can internalise the request-body differences without the platform's connector translating them away.

## Why author the bodies by hand

Chapter 01's call-styles section names the Generic HTTP node as the right pick when "the platform's connector lags a provider feature." The moment you drop to an HTTP node, you are responsible for every character of the request body. The specialist who has never authored one by hand has no way to review a colleague's HTTP-node workflow for correctness — they can only compare its connector-form fields to a template. This lab closes that gap for three providers in one sitting.

Three providers, not five, because OpenAI (Chat Completions) and Anthropic together already span 80% of the shape differences, and Gemini's parts-based content adds the third materially-different envelope. Azure OpenAI's body is OpenAI Chat Completions, and Bedrock Converse is covered by exercise 07's routing drill when it lands.

## Prerequisites

- Chapters 02 and 03 read at least once each. Keep them open in a tab — this lab is deliberately short so you can cross-reference while you write.
- `diff` on `PATH` (any Unix / macOS / WSL terminal has it).
- A desk repo you can commit a small folder to.
- A text editor you are comfortable in.
- No API keys required — the lab does not send any of the bodies to a provider.

## Steps

### 1. Open the desk repo and scaffold a lab folder

```bash
cd ~/desk/workflow-specialist-desk           # or wherever your desk repo lives
mkdir -p mod-104/02-03-provider-shapes/lab-03
cd mod-104/02-03-provider-shapes/lab-03
```

**Expected output.** `pwd` ends in `mod-104/02-03-provider-shapes/lab-03`.

### 2. Pin the scenario in one paragraph

The scenario is the same classifier chapters 02 and 03 use. Fix the input and output shape in a short README so your three bodies all target the same semantic operation.

```bash
cat > README.md <<'EOF'
# Lab 03 — one classifier, three provider shapes

## Semantic contract

Input: a short free-text support ticket body (`ticket_body` — string).
Output: a single JSON object `{"priority": "high" | "medium" | "low"}`.

The three bodies in this folder all express the same operation. They differ only in
the provider's request-body vocabulary. A downstream workflow node consuming any of
them has to read the response field named per-provider — the semantics are
identical.

This folder:
- openai.chat.json       OpenAI Chat Completions request body
- anthropic.messages.json  Anthropic Messages request body
- gemini.generateContent.json  Google Gemini request body
- diff-openai-anthropic.txt  side-by-side differences
- diff-openai-gemini.txt     side-by-side differences
- notes.md               annotated writeup
EOF
```

**Expected output.** `cat README.md` prints the paragraph above. No placeholders.

### 3. Author the OpenAI Chat Completions request body

Open chapter 02's "Three call styles, one semantic operation" section as the primary reference. Author the body in your editor — do not copy-paste; the goal is to internalise the shape.

Write to `openai.chat.json`:

```json
{
  "model": "<small-tier-model-id>",
  "messages": [
    {"role": "system", "content": "Classify the ticket by priority. Return JSON only."},
    {"role": "user",   "content": "{{ticket_body}}"}
  ],
  "temperature": 0.2,
  "max_tokens": 50,
  "response_format": {
    "type": "json_schema",
    "json_schema": {
      "name": "priority",
      "strict": true,
      "schema": {
        "type": "object",
        "required": ["priority"],
        "additionalProperties": false,
        "properties": {
          "priority": {"type": "string", "enum": ["high", "medium", "low"]}
        }
      }
    }
  }
}
```

<!-- needs-research: the specific small-tier OpenAI model id — pin whatever is current for your account; exact id rotates. -->

Validate that the JSON parses:

```bash
python3 -m json.tool openai.chat.json > /dev/null && echo "openai ok"
```

**Expected output.** `openai ok`. If `json.tool` prints an error, fix the body — a workflow with a malformed request body is a workflow that will fail at the first run.

### 4. Author the Anthropic Messages request body

Open chapter 02's Anthropic Messages section. The shape is NOT a copy of OpenAI's — the chapter calls out `system` at the top level, mandatory `max_tokens`, the `tool_use` idiom for structured output, and the absence of `response_format`.

Write to `anthropic.messages.json`:

```json
{
  "model": "<small-tier-model-id>",
  "max_tokens": 50,
  "system": "Classify the ticket by priority. Call `emit_priority` with the result.",
  "messages": [
    {"role": "user", "content": "{{ticket_body}}"}
  ],
  "tools": [{
    "name": "emit_priority",
    "description": "Emit the ticket's priority classification.",
    "input_schema": {
      "type": "object",
      "required": ["priority"],
      "additionalProperties": false,
      "properties": {
        "priority": {"type": "string", "enum": ["high", "medium", "low"]}
      }
    }
  }],
  "tool_choice": {"type": "tool", "name": "emit_priority"}
}
```

<!-- needs-research: the specific small-tier Anthropic model id — pin whatever is current. -->

Validate:

```bash
python3 -m json.tool anthropic.messages.json > /dev/null && echo "anthropic ok"
```

**Expected output.** `anthropic ok`.

Pause and check — this is the first cue that chapter 02 is making real. Before you continue, answer in your head:

- What is NOT in this body that WAS in `openai.chat.json`?
  - The `response_format` block. Anthropic has no equivalent — structured output comes through a `tools` + `tool_choice` pair with a single `emit_X` tool whose `input_schema` is the desired output shape. (Chapter 05 goes to depth.)
- What is in this body that is NOT in `openai.chat.json`?
  - `max_tokens` at the top level (OpenAI treats it as optional; Anthropic requires it).
  - `system` at the top level (OpenAI puts it inside `messages`).

If you had to ask the chapter for either answer, re-read the chapter 02 Anthropic section before continuing.

### 5. Author the Gemini `generateContent` request body

Open chapter 03's Gemini section. The shape is the most different of the three — parts-based content, `generationConfig` as the structured-output envelope, upper-case type enums.

Write to `gemini.generateContent.json`:

```json
{
  "system_instruction": {
    "parts": [{"text": "Classify the ticket by priority. Return JSON only."}]
  },
  "contents": [
    {
      "role": "user",
      "parts": [{"text": "{{ticket_body}}"}]
    }
  ],
  "generationConfig": {
    "temperature": 0.2,
    "maxOutputTokens": 50,
    "responseMimeType": "application/json",
    "responseSchema": {
      "type": "OBJECT",
      "required": ["priority"],
      "properties": {
        "priority": {"type": "STRING", "enum": ["high", "medium", "low"]}
      }
    }
  }
}
```

The `generateContent` method is still reachable on the current Gemini API at `POST /v1beta/models/{model}:generateContent` (see Google's current [API reference](https://aistudio.google.com/api-reference)); Google categorises it as "Legacy" and points new integrations at a newer Interactions API, so confirm which surface your workflow should target before pinning. Small-tier Gemini model ids churn quarterly — pin whatever is current for your account.

Validate:

```bash
python3 -m json.tool gemini.generateContent.json > /dev/null && echo "gemini ok"
```

**Expected output.** `gemini ok`.

Pause again — what jumps out compared with the other two?

- The role field uses the string `"user"` here and would use `"model"` (not `"assistant"`) for the assistant turn. Chapter 03's "Three shapes trip up specialists moving from OpenAI/Anthropic" is this exactly.
- Content is a parts **array**. Even text-only turns wrap text in `[{"text": "..."}]`. Image or file inputs would appear as additional part types (`inline_data`, `file_data`).
- `generationConfig.responseSchema` uses `"OBJECT"` / `"STRING"` — upper-case, not the JSON-Schema lower-case convention OpenAI and Anthropic use.

### 6. Diff OpenAI against Anthropic

The `diff -u` output below is the artefact you commit. The lab is about *reading* this diff.

```bash
diff -u openai.chat.json anthropic.messages.json > diff-openai-anthropic.txt
cat diff-openai-anthropic.txt
```

**Expected output.** A unified diff (`--- openai.chat.json` / `+++ anthropic.messages.json`) showing substantial differences in roughly every block. The important hunks to be able to point at:

- The `messages` array shrinks — the system instruction leaves and reappears as a top-level `system` field in Anthropic. In the diff this is a removed line in the OpenAI `messages` list and an added top-level `system` line in Anthropic.
- `response_format` disappears entirely and is replaced by `tools` + `tool_choice` with a single `emit_priority` tool.
- `max_tokens` moves from inside the request to… the same spot, but the Anthropic body REQUIRES it; the OpenAI body has it only because you chose to cap generation.

### 7. Diff OpenAI against Gemini

```bash
diff -u openai.chat.json gemini.generateContent.json > diff-openai-gemini.txt
cat diff-openai-gemini.txt
```

**Expected output.** A unified diff with structural differences more extensive than OpenAI-vs-Anthropic. Hunks to recognise:

- `messages` → `contents` (different key name, plus parts-array wrapping).
- `system` as a message → `system_instruction` as a top-level parts-array object.
- `max_tokens` → `generationConfig.maxOutputTokens` (different name and nested under `generationConfig`).
- `response_format` → `generationConfig.responseMimeType` + `generationConfig.responseSchema` with upper-case types.

### 8. Write the annotated note

```bash
cat > notes.md <<'EOF'
# Lab 03 — what the three shapes have in common, and what they do not

## In common

All three bodies express the same semantic contract:

- A ticket body is supplied at some position in the request.
- The provider is asked to emit a single JSON object `{"priority": "..."}`.
- The provider enforces a structural constraint so the downstream workflow node can
  parse the output without string manipulation.
- Generation is bounded — 50 output tokens is plenty for the three-character label.

## Different — field by field

| Concept | OpenAI Chat Completions | Anthropic Messages | Gemini generateContent |
|---|---|---|---|
| System instruction | `messages[0]` with `role: "system"` | Top-level `system` string | Top-level `system_instruction.parts[*].text` |
| User turn | `messages[*]` with `role: "user"`, `content: string` | `messages[*]` with `role: "user"`, `content: string` | `contents[*]` with `role: "user"`, `parts: [{text}]` |
| Max output tokens | `max_tokens` (optional, but typically set) | `max_tokens` (required) | `generationConfig.maxOutputTokens` |
| Structured output | `response_format` with `json_schema` + `strict: true` | `tools: [{emit_X}]` + `tool_choice.tool.name` | `generationConfig.responseMimeType` + `generationConfig.responseSchema` (upper-case types) |
| Assistant role name | `"assistant"` | `"assistant"` | `"model"` (NOT "assistant") |
| Where the generation lives in the response | `choices[0].message.content` | `content[0].text` or first `tool_use` block's `input` | `candidates[0].content.parts[0].text` |
| Where usage is reported | `usage.prompt_tokens` / `usage.completion_tokens` | `usage.input_tokens` / `usage.output_tokens` | `usageMetadata.promptTokenCount` / `candidatesTokenCount` |
| Where `finish_reason` lives / is named | `choices[0].finish_reason` ("stop", "length", ...) | `stop_reason` ("end_turn", "max_tokens", "tool_use", ...) | `candidates[0].finishReason` ("STOP", "MAX_TOKENS", "SAFETY", ...) |

## What this means for a downstream workflow node

A single workflow node that reads a classification from any of the three providers
must branch on provider and read the correct response path. A node that hardcodes
`choices[0].message.content` and is later quietly pointed at Anthropic (because the
platform connector updated, or because a specialist swapped the credential) breaks
silently — the node returns `undefined` and the downstream IF test fails open.

The chapter 02 line that lands here: "being able to read all three is table stakes
for review work." The lab made that tangible.

## What this lab does NOT answer

- WHICH provider the specialist should default to for this workflow. That is
  exercise 01's work (defend a pick in one paragraph against this specific
  scenario on your platform, citing cost / latency / governance / connector
  quality).
- Azure OpenAI's URL-level differences (deployment-name routing,
  `api-version` query parameter). Azure's body is OpenAI Chat Completions;
  the URL changes, the body does not. Chapter 03 has the detail.
- Bedrock Converse's body shape. Covered when exercise 07's routing drill lands.

EOF
```

**Expected output.** `wc -l notes.md` returns roughly 50 lines.

### 9. Verify no accidental secrets snuck in and commit

```bash
# You did not use keys in this lab, but grep anyway — the discipline matters.
grep -E 'sk-[A-Za-z0-9]{10,}|AIza[A-Za-z0-9_-]{20,}' *.json *.md *.txt && echo "FOUND SECRETS — STOP" || echo "clean"

git add README.md notes.md openai.chat.json anthropic.messages.json gemini.generateContent.json \
        diff-openai-anthropic.txt diff-openai-gemini.txt
git status --short
git commit -m "Capture mod-104 lab 03 three-provider-shape diffs and annotations"
```

**Expected output.** `grep` prints `clean`. `git log -1 --stat` lists the seven files.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] Three request bodies exist, all parse as valid JSON (`python3 -m json.tool` returns 0 for each).
- [ ] You can point at the specific line in each diff where structured output is expressed, and name the three distinct mechanisms by heart (OpenAI `response_format.json_schema` with `strict: true`; Anthropic `tools` + `tool_choice` with a single `emit_X` tool; Gemini `generationConfig.responseMimeType` + `responseSchema`).
- [ ] You can state where the system instruction lives in each provider's body in one sentence.
- [ ] You can state where the generated text lives in each provider's **response** in one sentence (hint: `choices[0].message.content`; `content[0].text` or first `tool_use.input`; `candidates[0].content.parts[0].text`).
- [ ] `notes.md` is committed and includes the field-by-field table (step 8).
- [ ] You can state why reading all three matters in one sentence (hint: chapter 02's closing line about review work).

If any check fails, re-author the body that is giving you trouble with the chapter open next to you. The muscle this lab builds is recognition — the more times you write the shapes out, the faster you spot an off-pattern body in a PR review.

## Where this lab fits

- **Feeds** exercise 01 (OpenAI + Anthropic step in a workflow) — the diff muscle makes the exercise 01 comparison memo easier to write, because you have already named the shape differences in prose.
- **Feeds** exercise 02 (function-calling schema contract, when it lands) — the Anthropic body here already uses the `tool_use` idiom; the schema-contract drill extends it.
- **Does not duplicate** exercise 01, which builds the two platforms' steps end-to-end against live providers. This lab stays at the raw-body-on-disk level and does not hit any provider.
- **Links forward to** chapter 08's router, which translates between these shapes under the hood. When you configure Portkey or LiteLLM in exercise 07 (when it lands), you will recognise which fields the router is mapping across.

## Stretch (optional)

- **Add an Azure OpenAI line.** Author `azure.chat.json` — same body as `openai.chat.json`, but write out the URL (with `{resource}`, `{deployment}`, and `?api-version=<v>`) in a comment at the top of a sibling `azure-url.md`. The point: Azure differs at the URL, not the body. Chapter 03's Azure section is the reference.
- **Add a Bedrock Converse line.** Write `bedrock.converse.json` from chapter 03's example. Diff it against `anthropic.messages.json` — the shape is close (array of content blocks under `messages[*].content`) but under AWS's `output.message.content` naming for the response. This is a good preview for when exercise 07 lands.
- **Author the SAME tool as a tool-use shape across all four.** Pick a simple `lookup_vendor` tool from chapter 04. Add it to each body and diff. Note how `functionDeclarations` (Gemini), `tools.function` (OpenAI), `tools` (Anthropic), and `toolConfig.tools[*].toolSpec` (Bedrock) are four envelopes around the same four primitives (name, description, parameters, implicit result-shape contract).
- **Convert one of the bodies to an HTTP-node config for your platform of choice.** Pick the provider and workflow platform you use most. Translate the body into the platform's Generic HTTP node fields (URL, headers, body). The point: the body you authored by hand is the body the HTTP node needs. The platform node hides this; the HTTP node does not.
