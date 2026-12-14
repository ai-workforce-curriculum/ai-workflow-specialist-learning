# Quiz 01 — Provider APIs, Tool Use, Structured Output, and Routing

**Covers:** all nine chapters of `mod-104-llm-provider-apis-in-workflows`.

**Format:** 12 multiple-choice questions, one correct answer each. Try the whole quiz before reading the answer key at the bottom. Each explanation points back to the chapter it comes from so you can re-read the relevant section when you miss a question.

**How to use this quiz.** Treat a miss as a *reading cue*, not a score. The questions probe understanding of how the nine chapters compose into a workflow step a specialist can defend — the three call styles, the per-provider shape differences, the compound-step tool-use handshake, the validator-plus-repair loop, the streaming decision rule, per-step tier selection, when (and when not) to put a router in front, and the OAuth / webhook / SaaS-connector surface around the LLM call.

---

## Question 1 — the three call styles are not a maturity curve

Chapter 01 names three call styles — platform LLM node, Generic HTTP node, code step with the provider SDK — and is explicit about how a specialist should think about them. Which interpretation matches the chapter?

- **A.** They are rungs on a maturity ladder: the specialist starts on the platform node and graduates to the code step as they gain seniority.
- **B.** They are three legitimate shapes with different trade-offs. The platform node is the right default (fastest time-to-ship, cleanest audit story because the platform handles credentials); the Generic HTTP node is right when the connector lags a provider feature; the code step is the last resort and carries the weakest governance posture.
- **C.** The code step is always preferred because the SDK is "closer to the metal" and gives the specialist full control.
- **D.** The Generic HTTP node is always preferred because it avoids vendor lock-in to the platform's connector catalogue.

## Question 2 — reading `content` on Anthropic vs. OpenAI Chat Completions

A specialist ports an OpenAI Chat Completions step to Anthropic Messages and keeps the downstream node unchanged. In production the downstream node starts throwing "undefined field" errors on some runs. Chapter 02 explains exactly why. Which of the following is the most accurate account?

- **A.** Anthropic deprecated the `choices` field; the fix is to pin an older `anthropic-version` header value.
- **B.** The Anthropic response puts the generation in `content[0].text`, not `choices[0].message.content`. Worse, `content` is an **array** that can mix text, `tool_use`, and `tool_result` blocks — so a downstream node that reads `content[0].text` without first checking the block type will break the moment the model returns a tool-use block. The fix is to walk the array and branch on block type.
- **C.** Anthropic only returns JSON when `response_format` is set; the fix is to add `response_format` to the Messages request.
- **D.** Anthropic's generation lives in `output_text`; the fix is to read that field instead of `choices[0].message.content`.

## Question 3 — Azure OpenAI's routing key

A specialist copies an OpenAI-direct workflow definition into an Azure OpenAI environment, swaps the credential, and discovers that changing the `model` field in the request body has no effect. Chapter 03 is explicit about the cause. What is actually routing the call, and what else must the specialist get right?

- **A.** The `model` field is ignored; Azure OpenAI routes by **deployment name** encoded in the URL path (`/openai/deployments/{deployment}/chat/completions`), where a deployment is a named instance of a specific model provisioned in the Azure portal. The `api-version` query parameter is also pinned explicitly and evolves on Azure's deprecation schedule, so both the deployment and the api-version must be configured deliberately.
- **B.** The `model` field is interpreted as a display name only; Azure routes by request `User-Agent` string.
- **C.** Azure OpenAI only accepts OpenAI-direct model ids verbatim; the specialist must paste the OpenAI public model id into the `model` field.
- **D.** Azure OpenAI routes by Entra tenant id automatically; `model` and `api-version` are both optional.

## Question 4 — Bedrock Converse vs. InvokeModel and the SigV4 problem

A workflow must call three Bedrock-hosted model families (Anthropic Claude, Meta Llama, Amazon Nova) from one platform. Chapter 03 gives a clear recommendation and a clear friction point. Which pair matches the chapter?

- **A.** Use **InvokeModel** so each call carries its per-provider native body shape; hand-sign SigV4 in a code step so the specialist controls every edge case.
- **B.** Use the **Converse API** by default — its request and response shape stays the same across model families, so the workflow step does not branch on which provider lives behind the model id. For SigV4, prefer the platform's AWS connector (which signs natively) or delegate to a Lambda / API Gateway front door; **hand-signing SigV4 in a code step is the last resort** because most platform Generic HTTP nodes do not natively sign SigV4 and the edge cases (path normalisation, chunked encoding) are easy to get wrong.
- **C.** Use whichever shape is listed first in the Bedrock console; Bedrock accepts both interchangeably and SigV4 is handled transparently by every platform.
- **D.** Skip Bedrock entirely; the SigV4 friction is a sign that Bedrock is not a workflow-grade provider.

## Question 5 — the compound-step tool-use handshake

A specialist inlines the LLM call AND the tool execution inside one code node, reasoning that fewer nodes is cleaner. Chapter 04 is explicit that this design loses something important. What does the chapter say, and what is the canonical shape?

- **A.** It is a security bug; the single-node design executes arbitrary code with LLM-controlled arguments. The fix is to add an input firewall.
- **B.** The shape is **compound** — Step A (LLM call with the tool list) → **Dispatch** (validate arguments against the tool's JSON schema, execute the tool, shape the result) → Step B (LLM call with the tool_result). Keeping the steps separate preserves per-step entries in the platform's run log, per-step retry policy, per-step token-cost telemetry (feeding `mod-108`), and an audit trail that separates tool arguments from tool results.
- **C.** The single-node design works fine; the chapter recommends inlining as a performance optimisation.
- **D.** The chapter deprecates compound-step tool use in favour of a single AI Agent node that handles everything.

## Question 6 — validate before dispatch

The LLM emits a `tool_use` block whose `input` field has `vendor_id: 123` where the tool's `input_schema` requires `vendor_id` to be a string. A specialist's workflow dispatches the call anyway and spends the rest of the afternoon chasing an opaque 400 from the ERP. Chapter 04 names the missing step. Which of the following matches the chapter?

- **A.** A JSON-schema validator node should sit between the LLM step and the real tool dispatch. On `valid`: proceed. On `invalid`: route to a repair prompt that includes the specific validator error ("vendor_id was 123 (integer); schema requires string") and loop back — with a **bounded** retry (two attempts is a sensible cap; more than that and the prompt or schema is wrong, not the model).
- **B.** Argument validation is the real tool's job; any upstream validator is duplicated effort.
- **C.** Dispatch always; wrap the tool call in `try/except` and surface the exception to the next LLM call.
- **D.** Switch providers — the specialist's current model is defective.

## Question 7 — structured output still needs a validator

A specialist uses OpenAI's `response_format` with `strict: true` and concludes that an explicit validator node is unnecessary — "strict mode handles it". Chapter 05 pushes back. Which of the following captures the chapter's argument?

- **A.** Strict mode is unreliable; always use `type: "json_object"` instead.
- **B.** Strict mode eliminates most structural failures but not all — the model can still truncate when `max_tokens` is too low, refuse the task entirely, or return content that is structurally valid but semantically wrong. The validator step is mandatory; the repair loop has a bounded attempt count (three is a common cap), the repair prompt includes the validator's specific error, and the exhausted-retries branch routes to an error sink or human-review queue so unvalidated output never flows to a side-effectful downstream node.
- **C.** Strict mode only works on OpenAI direct, not through Azure OpenAI; the validator is there to cover the Azure gap.
- **D.** The validator is optional when the downstream node is also an LLM step, because the second LLM can "self-correct" on bad input.

## Question 8 — where Guardrails AI fits

A specialist proposes using Guardrails AI as the organisation's full semantic-governance layer (PII policy, regulated-data handling, audit sinks). Chapter 05 is explicit about the scope of Guardrails. Which statement matches?

- **A.** Guardrails AI is one implementation of **structural** validation — a declarative validator-in-the-loop pattern that wraps an LLM call with reask/fix/filter policies and some off-the-shelf validators. It is appropriate when the workflow is already in a code step and the needed validators are off-the-shelf. **Semantic** governance — organisation-wide PII policies, regulated-data handling, content classifiers, audit sinks — is `mod-109`'s territory; Guardrails validators can be *part* of a mod-109 implementation, but Guardrails is not a replacement for one.
- **B.** Guardrails AI replaces both the chapter-05 validator-and-repair pattern and the chapter-08 router; it is a single solution to both problems.
- **C.** Guardrails AI is only useful in Zapier; other platforms have their own equivalents.
- **D.** Guardrails AI is the right default for every workflow step, in or out of a code step, because semantic guardrails are more important than structural ones.

## Question 9 — the streaming decision rule

A sponsor asks for "ChatGPT-style typing" in a Slack bot wired on Zapier. Before committing, chapter 06 says the specialist must walk a specific four-question decision tree. Which answer summarises the tree correctly?

- **A.** Always stream. SDK tutorials show streaming as the default, so it is the right default in a workflow step too.
- **B.** Is the output UI-facing (a human is actively waiting)? If no → request-response, always. If yes → does the platform's LLM node stream through to the downstream sink; is the step timeout long enough for a full stream; is the sink itself streaming-capable? If any link buffers, fall back to **request-response + "working on it..." acknowledgement UX** — fire an immediate acknowledgement message, run the LLM step buffered, then edit or reply with the final answer. Perceived responsiveness without re-implementing SSE.
- **C.** Hand-parse the provider's SSE in a code step when the platform's LLM node does not stream; the SSE formats are well-specified and reliable.
- **D.** Stream for batch jobs so token-counting telemetry arrives faster.

## Question 10 — picking a model tier for a classifier step

A ticket-classification step with a three-way enum label runs 1,500 times a day on the organisation's frontier reasoning-tier model because "quality is important". Chapter 07 would say this is the wrong choice. What is the chapter's recommended default, and why?

- **A.** A **small, non-reasoning tier**. A three-way categorical classifier does not benefit from hidden chain-of-thought; reasoning-tier tokens are pure spend on a non-reasoning job. Start on the smallest tier that could plausibly work, measure quality against `mod-108`'s telemetry, escalate deliberately only when measurements require it. Reasoning-tier models are the right pick for planning, decomposition, and multi-hop reasoning — not classification, extraction, or reformatting.
- **B.** The largest frontier model available, always; cost is secondary to quality.
- **C.** Whichever model the platform's default LLM node points at; the specialist should not override the default.
- **D.** A long-context model, because classification sometimes benefits from more context "just in case".

## Question 11 — when NOT to add a vendor-neutral router

A specialist's workflow talks to exactly one provider, has no fail-over requirement, has no policy-routing requirement, and the organisation's platform engineering team already runs an internal LLM gateway that this workflow could call. Chapter 08 gives explicit guidance for this exact situation. Which of the following matches?

- **A.** Drop OpenRouter in front anyway because "routers are best practice". The latency hit is negligible and the specialist gets observability.
- **B.** Do NOT add a workflow-level router. The chapter lists three cases where a router is unwarranted: the workflow talks to exactly one provider and will keep doing so; the organisation already runs its own gateway (reference `agent-platform-engineer` level 40 — the specialist USES the gateway, does not stand up a parallel control plane); or the platform's own LLM node is a sufficient abstraction. If the org has a gateway, point the workflow at **it**, not at a third-party router.
- **C.** Build a new internal gateway from scratch to compete with the platform team's.
- **D.** Add Portkey, LiteLLM, AND OpenRouter in series for maximum fallback coverage.

## Question 12 — before the LLM step fires on an inbound webhook

A specialist stands up an inbound webhook that triggers an AI reply workflow. The webhook URL is unguessable ("long random path") so they skip signature verification. Chapter 09 names this as a serious bug. What is the chapter's rule, and what else must the inbound webhook handler get right?

- **A.** Unguessable URLs are fine; signature verification is optional for low-volume workflows.
- **B.** The inbound-webhook handler MUST verify the vendor's HMAC signature (e.g. Slack's `X-Slack-Signature` computed over the body and timestamp) **before** the LLM step fires — anyone who guesses or leaks the URL otherwise triggers LLM calls at your cost. It must also deduplicate on the vendor's event id (events can arrive twice from network or platform retries) and return 2xx within the vendor's expected timeout (acknowledging synchronously and running the real work asynchronously when the full execution is slower).
- **C.** Signature verification is the platform connector's job on every platform and the specialist can assume it; no explicit step is needed.
- **D.** HMAC is deprecated; the current best practice is to allow-list source IP addresses only.

---

## Answer key

1. **B.** Chapter 01's call-styles section is explicit that the three shapes are not a maturity curve — platform node is the right default, HTTP node fills a connector gap, code step is the last resort with the weakest governance posture (hardest to review, easiest to accidentally paste a secret, hardest for a non-developer successor). The chapter frames them as "three legitimate shapes with different trade-offs."
2. **B.** Chapter 02 flags both differences in the Anthropic Messages response: the generation is in `content[0].text` rather than `choices[0].message.content`, and `content` is an array that can mix block types (`text`, `tool_use`, `tool_result`). A downstream node that reads `content[0].text` without first checking the block type is a time bomb — it works until the model returns a tool-use block.
3. **A.** Chapter 03's Azure OpenAI section names all three surfaces explicitly: the endpoint is tenant- and deployment-scoped (URL path encodes `{resource}` and `{deployment}`), the **deployment name** is the routing key (model id in the body is ignored), and `api-version` is pinned explicitly in the query string and evolves on Azure's deprecation schedule.
4. **B.** Chapter 03 recommends **Converse** as the default because it is model-agnostic across Bedrock-hosted families, and names SigV4 as the "biggest workflow-step friction" — prefer the platform's AWS connector or a Lambda front door; hand-signing in a code step is explicitly listed as the last resort because platform HTTP nodes rarely sign SigV4 natively and the edge cases are easy to get wrong.
5. **B.** Chapter 04 is explicit that the shape is compound — Step A, Dispatch, Step B — and gives the exact reason for keeping the steps separate: platform run-log entries, per-step retry policy, per-step token-cost telemetry (`mod-108`), and an audit trail that separates arguments from results. Inlining the LLM call and the tool into one code node collapses all four.
6. **A.** Chapter 04's "Validating before dispatch" section names the JSON-schema validator as the load-bearing primitive and specifies the repair prompt should include the specific validator error. Two retries is a sensible cap — "more than that and you are paying tokens to repair a prompt problem."
7. **B.** Chapter 05's "Why structured output can still fail" section walks through truncation, refusal, structural-but-semantically-wrong output, and model-side refusal as failure modes that strict mode does not eliminate. The chapter is explicit: "Provider strict modes eliminate most of these but not all. The validator step is not optional." It also pins the repair loop's three design rules — bounded attempts (three is common), include the validator's specific error in the repair prompt, and a hard-fail route that never passes unvalidated output downstream.
8. **A.** Chapter 05's "Where Guardrails AI fits" section explicitly scopes Guardrails to **structural** validation and defers **semantic** governance (org-wide PII policy, regulated-data handling, content classifiers, audit sinks) to `mod-109`. Guardrails compresses the validator-and-repair pattern into a code step with off-the-shelf validators; it does not replace the broader governance surface.
9. **B.** Chapter 06 gives the exact four-question decision tree (UI-facing? platform streams to sink? step timeout long enough? sink streaming-capable?) and names the acknowledgement-plus-completion pattern as the right answer when the surface is UI-facing but any link in the chain buffers. Streaming for batch jobs or hand-parsing SSE in a code step are both explicitly called out as anti-patterns.
10. **A.** Chapter 07's per-step framework table puts classification squarely on small / non-reasoning. The heuristic "start on the smallest tier that could plausibly work; measure; escalate deliberately" is pinned as a decision rule that does not expire. Reasoning-tier models spend tokens on hidden chain-of-thought that a three-way classifier does not benefit from — "a reasoning tier on a non-reasoning job is wasted spend."
11. **B.** Chapter 08's "When NOT to add a router" section lists all three cases verbatim: single-provider workflow with no fail-over need, organisation already running its own gateway (specialist uses `agent-platform-engineer`'s gateway rather than standing up a parallel control plane), or the platform's own LLM node is a sufficient abstraction. Adding a router "nobody asked for" is listed as the first failure mode the chapter is written to prevent.
12. **B.** Chapter 09's "Inbound webhooks — the trigger" section is explicit that signature verification MUST happen **before** the LLM step fires — unsigned or unverified webhook triggers on an AI workflow are "a serious security bug" because anyone who guesses the URL can trigger LLM calls at your cost. The chapter also names replay / idempotency (capture vendor event id, skip duplicates) and the 2xx-within-a-few-seconds requirement (acknowledge synchronously, run the real work asynchronously) as the other two things the inbound-webhook handler must get right every time.
