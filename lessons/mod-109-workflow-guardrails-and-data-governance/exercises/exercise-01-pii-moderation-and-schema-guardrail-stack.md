# Exercise 01: PII, moderation, and schema guardrail stack

*__Estimated effort:__ 2.5 hours · __Output:__ guardrail wrapper code, three trace samples, policy configuration, defence memo*

## Objective

Wrap an existing workflow with a four-layer input / output guardrail stack — Microsoft Presidio for PII detection and redaction, OpenAI Moderation OR Llama Guard for content moderation, Guardrails AI (or plain jsonschema) for structured-output validation with a bounded retry, and a prompt-injection detection pass on any text that crossed an untrusted boundary. The chapter-02 claim is that a workflow which is legible on the trace plane but leaks raw user text into trace storage, or emits unvalidated structured output to a downstream system, or forwards an injection payload into a tool call, is a defensibility incident the first review will file. This exercise is where the specialist proves the four runtime layers from chapter 02 land on their workflow and show up as named spans on the mod-108 trace surface.

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 02](../02-input-and-output-guardrail-layer.md).
- A workflow to guard. Pick ONE: the bounded agent from `mod-107` exercise 02, the RAG chain from `mod-106` exercise 05, the instrumented workflow from `mod-108` exercise 01, OR a fresh minimal three-step workflow (`classify_input` → `retrieve_small_corpus` → `draft_reply`) if none of the earlier artefacts are to hand.
- Python 3.11+ with Microsoft Presidio (`presidio-analyzer`, `presidio-anonymizer`, and the `en_core_web_lg` spaCy model), the `openai` SDK (for moderation plus the model call), optionally `guardrails-ai` OR `jsonschema` for the schema layer, and the trace SDK from `mod-108` exercise 01 (LangSmith or Langfuse) so spans land on the same project.
- A model-provider key (OpenAI, Anthropic, Azure OpenAI, Bedrock — whichever your organisation permits). Budget cap: $3 of real spend. Three guarded runs do not add up.
- Residency note: using OpenAI Moderation routes payloads to a US endpoint. If your organisation requires EU residency on this surface, pick Llama Guard self-hosted via HF Transformers, a local Ollama server, or a `llama.cpp` server (a GPU is not strictly required for the smaller variants but will be noticeably faster).

## Scenario

Pick ONE of three. The first two reuse prior work; the third stands up a minimal target for anyone who skipped the earlier exercises.

- **Scenario A — the HR triage agent from `mod-107` exercise 02.** Wrap the bounded agent with the four-layer stack. Moderation runs on the user message and on the drafted triage reply; schema validation runs on the structured triage decision; injection detection runs on the user message before it reaches the agent loop.
- **Scenario B — the RAG chain from `mod-106` exercise 05.** Guard BOTH the retrieved context (the indirect-injection target — passages the user did not write) and the final output. PII redaction runs on the user query AND on the retrieved chunks before they land in the prompt.
- **Scenario C — a fresh three-step workflow** (`classify_input` → `retrieve_small_corpus` → `draft_reply`) if the earlier exercises are not available. A ten-document local markdown corpus is sufficient; this is a guardrail exercise, not a retrieval-quality exercise.

## Deliverables

All deliverables live under `exercise-01/` in your exercise repo.

- `guardrails/wrapper.py` — the Python wrapper chaining the four layers around the workflow entry-point. Each layer is a named function; each layer EMITS a named span (`pii_redact`, `moderation_input`, `moderation_output`, `schema_validate`, `injection_detect`) using the LangSmith `@traceable` or Langfuse `@observe` decorator from `mod-108` exercise 01, so the guarded run shows one root workflow span with the five guardrail spans as siblings or children of the appropriate workflow step.
- `guardrails/policy.yaml` — short policy file naming, for each layer, the fail-closed vs fail-open setting, the moderation category thresholds (per-category float cut-offs, not just the boolean `flagged` field), and a `do_not_log_sensitive_content` flag that the wrapper honours (anticipates chapter 03).
- `traces/pii-redacted.<json|png>` — an exported trace showing Presidio redaction on an input carrying at least two PII entities (for example an `EMAIL_ADDRESS` and a `PHONE_NUMBER`). The span attribute shows the entity list and the redacted text; it does NOT show the raw input.
- `traces/moderation-blocked.<json|png>` — an exported trace showing a moderation trip. Use a tame probe (a borderline harassment template, or a self-harm-adjacent test string drawn from OpenAI's own moderation documentation examples). Do not generate actually offensive content; the point is the trip, not the payload.
- `traces/schema-retry.<json|png>` — an exported trace showing the schema validation path re-asking the model after a validation failure, with the retry count visible on the `schema_validate` span.
- `README.md` — the defence memo. Paragraphs, not bullets. Shape: (1) which scenario and why; (2) layer order and why that order; (3) fail-closed vs fail-open decisions per layer with the reasoning; (4) how each layer traces onto the `mod-108` trace surface; (5) PII handling in committed payloads; (6) what is NOT covered — red-teaming routes to `ai-risk-engineer`, retrieval-side indirect injection routes to the `rag-engineer` role, platform DLP routes to `ai-infra-security`.
- `requirements.txt` with pinned SDK versions you tested against.
- `.env.example` — variable NAMES only (`OPENAI_API_KEY`, `LANGSMITH_API_KEY` / `LANGFUSE_PUBLIC_KEY` / `LANGFUSE_SECRET_KEY` / `LANGFUSE_HOST`, and whichever provider key your model call uses). NO real values.

## Steps

1. **Pick the scenario and the moderation vendor** (OpenAI Moderation OR Llama Guard). Write paragraphs 1-3 of `README.md` BEFORE touching any code. If you cannot defend the vendor choice and the layer order in three paragraphs, re-read chapter 02.
2. **Install Presidio.** `pip install presidio-analyzer presidio-anonymizer` followed by `python -m spacy download en_core_web_lg` (the model and install command Presidio's [installation guide](https://microsoft.github.io/presidio/installation/) recommends).
3. **Write the Presidio redaction function.** Add a custom recogniser for at least one domain-specific entity — a `CASE_NUMBER` regex, an `INVOICE_ID` regex, your pick for the scenario. Emit a `pii_redact` span whose attributes include the detected entity-type list and the entity count — NEVER the raw text. This is the `do_not_log_sensitive_content` flag being honoured in code.
4. **Wire the moderation layer** on BOTH the redacted input AND the final output. For OpenAI Moderation: call `omni-moderation-latest` (the model OpenAI's [Moderation guide](https://platform.openai.com/docs/guides/moderation) uses in its code samples) and fail closed when `flagged == True` or any per-category score crosses the `policy.yaml` cut-off. For Llama Guard: load the current public Llama Guard weights via HF Transformers or pull the model via Ollama, run the classification locally, and apply the same thresholds. Emit `moderation_input` and `moderation_output` spans; attach the category scores to each span.
5. **Wire the schema validation layer.** Pick ONE: Guardrails AI (define a spec with a validator for your scenario's structured-output shape) OR plain `jsonschema` (manual retry loop with `max_retries = 2`). Emit a `schema_validate` span with the validator name and the retry count. The wrapper fails closed to a safe default if retries are exhausted; the memo defends that default.
6. **Wire the injection-detection layer** on any text that crossed an untrusted boundary (the user message in Scenario A; the retrieved chunks in Scenario B; the user message in Scenario C). If Llama Guard is already in the stack, re-use it with an injection-adjacent classifier template; otherwise a lightweight classifier such as Meta PromptGuard or a Protect AI injection model is fine. <!-- needs-research: confirm current product names, model names, and licence terms at date of use --> Emit an `injection_detect` span with the classifier output.
7. **Run the workflow against THREE inputs.** One that trips PII redaction. One that trips moderation (tame probe, see deliverables). One that trips schema validation, OR one that trips injection detection — your pick. Export each trace into `traces/`.
8. **Write the defence memo**, commit the lot, and tag the commit `mod-109-ex-01`.

## Acceptance criteria

- Every layer emits a NAMED span. Opening the guarded run on LangSmith or Langfuse shows the five node names (`pii_redact`, `moderation_input`, `moderation_output`, `schema_validate`, `injection_detect`) in the span tree, not anonymous UUIDs.
- Every layer has an explicit `fail_closed: true` OR `fail_closed: false` setting in `policy.yaml`, and the memo defends the choice per layer against the scenario's blast radius.
- A reviewer can open `traces/moderation-blocked.<ext>` and point to the exact moderation category and score that tripped — not just "it was flagged". The per-category scores are on the span.
- A reviewer can open `traces/pii-redacted.<ext>` and verify that NO raw PII appears in any span attribute. The trace shows the entity-type list, the entity count, and the redacted text; it does not show the raw input.
- The committed code never calls `print(user_input)` and never writes raw user input to a file. A grep for `print(` on untrusted inputs returns nothing load-bearing.
- `.env.example` lists variable NAMES only. A reviewer will grep the commit for leaked secrets; a secret scan over the commit returns no actual keys.

## What good looks like

- The guardrail wrapper is 80-120 lines and legible — a reviewer reading `wrapper.py` can describe the four layers in order without looking at the chapter. One function per layer, one span per layer, one obvious place to swap the vendor.
- `policy.yaml` reads as a document the specialist can discuss with the data owner from chapter 03's sign-off conversation — named thresholds, named flags, no magic numbers hard-coded in Python.
- The three trace samples cover genuinely different failure modes. Not three variations of a PII trip; one from each layer family.
- The memo's "what is NOT covered" paragraph routes to specific peer roles with specific questions ("red-team the injection-detect layer's recall against OWASP LLM01 payloads → `ai-risk-engineer`"), not a generic "we would need more security review".
- The wrapper could be lifted into a production workflow with ONLY config changes — vendor swap, policy tightening, residency pin — and no architectural rework.

## Stretch goals

- **Replace OpenAI Moderation with self-hosted Llama Guard** end-to-end, prove the trace emits the same `moderation_input` / `moderation_output` span names with the same attribute shape, and add a one-paragraph residency note to the memo explaining what moved and what did not.
- **Add a prompt-injection evaluation goldset** of 10-20 known injection payloads drawn from a cited public source (the OWASP LLM01 guidance examples, the Lakera gandalf-style corpus — mark the source) and run the wrapper against it to measure the injection-detect layer's recall and precision at this altitude. One table in the memo.
- **Wire `policy.yaml` to an environment-variable override** so the same wrapper runs in `fail_closed=true` mode for a financial-adjacent surface and `fail_closed=false` for an internal productivity surface, with a `policy_profile` trace tag reflecting the active profile on every run. Prove both profiles on the same workflow with two trace exports.
- **Add a Guardrails AI custom validator** for a domain-specific business rule (for example, "`escalate` must be `true` when `priority >= 4`") and prove it trips with a crafted input. The custom validator is the bridge between schema-shape validation and policy-shape validation; the memo names the difference.
- **Export the guardrail span data to the mod-108 stakeholder dashboard** (Grafana, Power BI, or the native LangSmith / Langfuse dashboard surface) as a "guardrail-trip rate" tile broken down by layer. This is the first governance-visible metric the stakeholder from `mod-108` chapter 03 asked for.
