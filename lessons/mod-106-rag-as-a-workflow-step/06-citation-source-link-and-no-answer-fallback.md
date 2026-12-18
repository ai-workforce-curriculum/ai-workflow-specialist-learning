# Citation, source-link, and the no-answer fallback

Chapters 02 through 05 produced a retrieve stage that returns a set of chunks with metadata. Chapter 06 is where those chunks become an answer the user can trust: every claim cited back to its source, a clickable source-link in the channel the user reads, and a deliberate "I don't know — this isn't in the knowledge base" branch when the retrieve stage did not surface a usable chunk. These are not nice-to-haves. They are the governance and user-trust surface the design review, the compliance review, and the stakeholder all measure the workflow against.

This chapter builds on [`mod-105`](../mod-105-workflow-prompt-engineering). The Answer stage is a RTCCF prompt whose Context slot carries the retrieved chunks; chapter 05 of `mod-105` is the structured-output primitive; chapter 06 of `mod-105` is the self-check-and-fallback shape. This chapter composes those primitives into the citation-and-no-answer shape the knowledge-workflow surface requires.

## Motivation: failure modes this chapter prevents

Four dominant failure modes at this altitude, each with a concrete remedy in this chapter.

- **The confident ungrounded answer.** The specialist's Answer prompt reads the chunks but emits a paragraph that mixes claims from the chunks with claims the model inferred, and the user cannot tell which is which. The compliance reviewer asks "where did this sentence come from?" and the workflow has no answer. The remedy is the structured-citation pattern this chapter installs — every claim in the answer carries a source-ID that points to a specific chunk.
- **The "clickable but useless" citation.** The answer cites `[1]` but the citation resolves to "the whole SharePoint site" or "the whole runbook". The user cannot find the specific statement. The remedy is per-chunk citation that resolves to the source URL with enough locator information (page number, section anchor, document title) that the user can actually verify.
- **The answer that silently hallucinates when the retrieve missed.** The retrieve stage brought back five chunks, none of which actually contain the answer, and the Answer prompt confabulated a plausible-sounding paragraph instead of saying "not in the knowledge base". The remedy is an explicit no-answer path the prompt signals via a structured field, the workflow branches on, and the end-user channel presents as a visibly different outcome.
- **The fallback nobody tests.** A no-answer path exists in the workflow design document but nobody has ever asked the workflow a question that actually triggered it, so the branch has never run in anger. When it fires three weeks after launch on a real user's question, it breaks in a way nobody caught. The remedy is making the fallback a tested branch with an actual deliberately-out-of-scope question in the smoke-test set.

## Why citation is a workflow-step concern, not a UI nicety

A specialist who treats citation as "something the frontend team adds later" has misread where the citation surface lives. Four reasons the citation discipline is authored at the workflow step itself.

- **The model is the source of the citation.** The vector store returned chunks with IDs. The model decided which chunks to lean on for which sentence. Only the model knows the mapping. If the workflow does not capture the mapping as structured output at the Answer stage, the mapping is lost — the frontend cannot reconstruct it.
- **Compliance demands verifiability at the workflow level.** When the workflow emits a decision — "this policy allows this purchase", "this patient is eligible for this therapy", "this contract clause reads this way" — the audit trail has to show the sources the decision was grounded in. The audit trail is the workflow trace. The citation lives in the trace or it does not exist for the audit.
- **The "no answer in KB" branch is a workflow-routing decision.** Whether the next node in the workflow is "emit the answer to the user" or "escalate to a human" or "fall back to a web search" is a workflow-shape question. The Answer stage has to communicate the choice as a structured field the router can read; prose will not do.
- **The source-link format depends on the channel.** Slack formats URLs differently to Teams, to email, to a widget. The formatting lives in a post-processing node downstream of Answer, which reads the citation array and renders it per channel. Authoring the citations as structured data up front makes the per-channel render a one-node transform; authoring them as prose makes it a regex adventure.

## The structured-citation prompt pattern

The Answer prompt is a RTCCF prompt from [`mod-105`](../mod-105-workflow-prompt-engineering) with a specific Format and specific Constraints to make citation first-class. The structured-output surface — OpenAI `response_format: json_schema` strict, Anthropic single-tool `tool_use`, Gemini `responseSchema`, Bedrock Converse `toolConfig` — comes straight from [`mod-104`](../mod-104-llm-provider-apis-in-workflows) chapter 05.

### The output shape

The Answer stage's structured output carries three or four fields:

```json
{
  "answer": "string: the natural-language answer to the user's question, grounded in the retrieved chunks",
  "citations": [
    {
      "chunk_id": "string: the ID of a retrieved chunk the answer leans on",
      "source_title": "string: the human-readable title of the source document",
      "source_url": "string: a URL that opens the specific source document (ideally with a fragment / anchor)",
      "quoted_excerpt": "string: the specific span from the chunk the claim is grounded in (one to three sentences)"
    }
  ],
  "answer_in_knowledge_base": "boolean: true if the retrieved chunks actually contain the answer; false if the model is reporting the knowledge base does not cover the question",
  "confidence": "enum: 'high' | 'medium' | 'low' (optional; medium and low trigger human review on high-stakes workflows)"
}
```

The schema is the contract. The downstream router reads `answer_in_knowledge_base` and routes to either the "answer the user" node or the "no-answer fallback" node. The downstream renderer reads the `citations` array and formats the source-links for the channel.

### The prompt skeleton

A sketch — the specialist adapts the specific wording to the domain, but the ingredient shape stays constant.

```
Role: You are a knowledge-base assistant for {domain}. You answer the user's
question using ONLY the content of the retrieved chunks provided below. You
do not use outside knowledge.

Task: Answer the user's question. For every claim in your answer, cite the
specific chunk it is grounded in and include a short quoted excerpt the
reader can verify against the source. If the retrieved chunks do not contain
enough information to answer, set answer_in_knowledge_base to false and
explain what information is missing.

Context:
<question>{{user_question}}</question>

<retrieved_chunks>
{% for chunk in retrieved_chunks %}
<chunk id="{{chunk.id}}" source="{{chunk.source_url}}" title="{{chunk.source_title}}">
{{chunk.text}}
</chunk>
{% endfor %}
</retrieved_chunks>

Constraints:
- Do NOT answer from outside the retrieved chunks. If the chunks do not
  contain the answer, set answer_in_knowledge_base to false.
- Do NOT quote chunks that did not materially inform the answer.
- Do NOT include chunk IDs that are not in the retrieved_chunks block.
- Every sentence in the answer that makes a factual claim must be covered
  by at least one citation.
- Use the quoted_excerpt field to show the reader the specific span your
  claim rests on.

Format: structured JSON matching the Answer schema (see schema).
```

### Provider idiom

- **OpenAI** — `response_format: {type: "json_schema", strict: true, schema: ...}` on the Chat Completions call. Strict schema enforcement means the model cannot emit `chunk_id` values that do not appear in `retrieved_chunks` *as an enum constraint* only if the schema enumerates them; otherwise the prompt-level Constraint is the enforcement. Chapter 05 of `mod-104` is the primitive.
- **Anthropic** — a single tool whose `input_schema` is the Answer schema; the model emits the structured answer via `tool_use`.
- **Gemini** — `responseSchema` with `responseMimeType: 'application/json'`.
- **Bedrock Converse** — a single `toolConfig.tools` entry whose `inputSchema` matches the Answer schema.

The platform node the specialist uses — Azure AI Search's agentic retrieval / knowledge-base pattern, Bedrock's `RetrieveAndGenerate`, Vertex AI Search's answer generator, or a custom Answer step on the workflow platform — exposes some or all of this surface. When the managed service exposes citation as a first-class return value (Bedrock's [`RetrieveAndGenerate`](https://docs.aws.amazon.com/bedrock/latest/APIReference/API_agent-runtime_RetrieveAndGenerate.html) returns a `citations` array whose elements carry `retrievedReferences` and `generatedResponsePart.textResponsePart.span`; Azure AI Search's managed RAG surfaces return citation metadata alongside the generated answer — Microsoft retired the "Azure OpenAI On Your Data" feature in October 2026 in favour of the current Foundry IQ agentic-retrieval path, so confirm which Azure path the deployment is on), the specialist uses it directly rather than re-authoring the prompt pattern from scratch. When it does not, the specialist authors the prompt skeleton above.

## Rendering the source-link in the channel

The citation data structure is channel-agnostic. The render is per-channel.

- **Slack** — Slack's `mrkdwn` surface supports `<url|label>` links and native file previews, and the [Block Kit](https://docs.slack.dev/block-kit/) framework composes richer layouts from blocks and block elements. The specialist's render node emits either numbered citations in the answer body with the URLs linked, or a separate "Sources" block below the answer. Slack's rate limit on message length (and the readability limit much shorter than that) usually means the render is "the answer plus a Sources block" rather than inline bracketed citations.
- **Teams** — Microsoft Teams' adaptive-card surface supports clickable actions and linked labels. For Copilot Studio workflows that answer into Teams, the citation render is largely handled by the Copilot Studio surface itself; the specialist's job is to populate the citation array correctly.
- **Email** — Plain-text emails get bracketed footnote citations; HTML emails get inline anchor tags. The specialist's render node produces both forms when the downstream audience is mixed.
- **Web widget / embed** — The widget frontend consumes the citation array as JSON and renders hover-cards, inline links, or an "expand sources" interaction. The workflow emits the structured data; the frontend decides the UX.
- **Another workflow step** — When the Answer stage feeds a downstream workflow node (a draft generator, a classifier, a routing decision), the citation array travels as structured data. No rendering is needed; the downstream node reads the fields.

The common mistake: hard-coding the render in the Answer prompt itself ("Format your answer with markdown links to the sources"). The result is answers that render well in exactly one channel and look broken everywhere else. The right discipline: the Answer prompt emits structured citation data; a render node per channel converts to the channel's format.

## The no-answer fallback — three branches

The `answer_in_knowledge_base: false` path is a first-class workflow branch, not an afterthought. Three canonical shapes for what happens when the model signals the KB does not cover the question.

### Branch A — "I don't know; here's what I can see"

The simplest and often the correct answer. The workflow emits a visibly different response to the user: "I don't have information about this in the knowledge base. The closest sources I found were [titles of the top-k hits], but they don't directly answer your question. You may want to [contact {owner_group}, consult {alternate_source}, or raise a request]."

The branch is a different render path, usually a different message template, and ideally a visible-to-the-user signal (a different emoji, a different colour band in the card, a different subject prefix in email) so the user immediately recognises "this is the fallback case, not a confident answer". The fallback is visible on purpose — if it looks the same as a confident answer, the user cannot tell the difference and the fallback does no work.

### Branch B — Human escalation / handoff

For higher-stakes workflows (legal, medical, financial, HR decisions), the no-answer branch does not answer at all; it routes the question to a human. The workflow emits a hand-off to a defined queue — a Jira ticket in the owning team's project, a message into a triage Slack channel, an entry on the stakeholder's dashboard — with the question, the top-k hits the model considered, and the "the knowledge base did not cover this" signal.

The branch's acceptance criterion is "a named human saw this within the stakeholder's SLO". The specialist defines the SLO with the stakeholder up front; `mod-109` picks up the broader governance frame on this.

### Branch C — Alternate-source fallback (with care)

When the primary KB does not have the answer, the workflow can optionally try a secondary source: a web search tool, a different KB, a general-model answer unconstrained by retrieval. This branch exists in the design vocabulary but is the most dangerous one — it silently widens the surface the answer can come from, and if it is not visibly different from a KB-grounded answer, it recreates the "confident ungrounded answer" failure mode on a different rail.

Stock discipline: if the workflow has Branch C, it must still render visibly differently ("I did not find this in the knowledge base. Here is a general answer which has NOT been verified against our documentation." plus the source if it came from a web search). For high-stakes workflows, Branch C is rarely the right choice; Branch B (human escalation) is safer.

The specialist's design memo names, per workflow, which of the three branches is wired in and which is not. "We have Branch A visible-to-user and Branch B into a Slack channel; we do not wire Branch C" is a defensible paragraph. "There is a no-answer path somewhere" is not.

## Detecting "no answer in KB" — how the signal is produced

The model's `answer_in_knowledge_base: false` output is the primary signal. Three considerations around how reliably that signal fires.

- **Prompt-level discipline.** The Answer prompt's Constraints must explicitly instruct the model to set `answer_in_knowledge_base: false` when the chunks are insufficient. Without this, the model tends to interpolate — stitching plausible sentences out of adjacent chunks and setting the field to `true`. The Constraints section has to name the failure mode.
- **Retrieval-side pre-signalling.** When the top-k retrieval returns hits whose maximum similarity score is below a configured threshold, the specialist can optionally route to the no-answer branch without calling the Answer stage at all — cheaper, faster, and more reliable than asking the model to self-assess. This is the "trust the retrieve, don't bother the model" pattern. The threshold is empirical and the specialist defends it with a small calibration exercise (what do the scores look like on known in-scope questions vs known out-of-scope questions).
- **Self-check pass (optional).** For high-stakes workflows the specialist can add a self-check step (the pattern from chapter 06 of `mod-105`) that re-reads the answer against the chunks and votes "is every claim in this answer actually grounded in these chunks?". If no, re-route. This is cost; the specialist defends it on a risk-tier basis.

The default for most workflows at this altitude: prompt-level discipline plus a conservative similarity-score threshold on the retrieve side. Self-check is added when the workflow is in a regulated surface or the stakes are high enough to justify it.

## Testing the fallback

The no-answer fallback is the branch most likely to be broken on launch day. The specialist's smoke-test set has to include questions that deliberately trigger it.

- **A clearly-out-of-KB question.** Something the knowledge base demonstrably does not contain — a question about an adjacent domain, a question about a competitor, a question about a current event. The workflow must emit the Branch A render (or Branch B escalation, whichever is wired).
- **A clearly-in-KB question.** The contrast. A question the KB plainly covers. The workflow must emit a confident, cited answer.
- **A borderline question.** Something the KB partially covers — the model should either answer and cite the partial coverage, or set `answer_in_knowledge_base: false` with the "closest sources" preview. Either is acceptable; a confident uncited answer is not.
- **A question with a semantically-similar-but-wrong chunk.** A question whose closest retrieve hits are superficially similar (same keywords) but do not answer the question. The chunk's similarity score crosses the threshold; the Answer stage's Constraint has to prevent the model from quoting an irrelevant chunk as the answer.

These four questions live in the workflow's permanent smoke-test set, run on every version change. [`mod-108`](../mod-108-workflow-observability-and-evaluation) picks up the broader eval discipline; this chapter establishes the floor.

## How this chapter connects

- **Builds on [`mod-104`](../mod-104-llm-provider-apis-in-workflows).** The structured-output surface and tool-use idiom are the primitives the citation pattern rides on.
- **Builds on [`mod-105`](../mod-105-workflow-prompt-engineering).** The RTCCF skeleton, the context-packing hygiene, the self-check-and-fallback shape are the primitives this chapter composes into the knowledge-workflow surface.
- **Feeds [`mod-108`](../mod-108-workflow-observability-and-evaluation).** Citation rate, no-answer rate, and fallback-branch rate are the first three retrieval observability metrics the observability module traces; chapter 06's structured output makes them first-class.
- **Feeds [`mod-109`](../mod-109-workflow-guardrails-and-data-governance).** Citation is the verifiability surface the governance module checks. The audit trail from chapter 06 is the compliance evidence.

## Boundary: this chapter ends at applied citation-and-fallback

What this chapter does NOT cover, and what belongs with the peer-level-30 roles:

- **Multi-turn memory of citations across a conversation.** When the user asks a follow-up question that references "the first source you cited", the workflow has to carry the citation context across turns. That is `context-engineer` territory (level 30); chapter 07 is explicit.
- **Attribution-aware re-ranking.** Picking top-k by not just similarity but also by diversity of source, or by recency bias within the retrieved set, or by citation-friendliness (chunks that contain quotable sentences) — all retrieval-engineering choices on the `rag-engineer` side.
- **Faithfulness / groundedness evaluation harness.** Stock evaluations ([RAGAS faithfulness](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/) — the share of response claims supported by the retrieved context; [TruLens groundedness](https://www.trulens.org/) — statement-level overlap between the response and the context in the RAG triad; bespoke evaluator LLMs) are a retrieval-engineering project. The specialist uses one when the organisation has already deployed it; standing one up is outside the lane.

Chapter 07 names the handoff.

## Chapter summary

- The Answer stage is a RTCCF prompt whose structured output carries `answer`, `citations[]`, `answer_in_knowledge_base`, and optionally `confidence`. The citations array is channel-agnostic structured data; per-channel renderers convert it to Slack / Teams / email / widget formats.
- Every claim in the answer is cited to a specific chunk with a `source_url` and a `quoted_excerpt`; the Constraints section of the prompt forbids answering from outside the retrieved chunks and forbids citing chunks the answer did not lean on.
- The no-answer fallback has three canonical branches: Branch A (visibly-different "I don't know, here's what I see"), Branch B (human escalation / handoff with SLO), Branch C (alternate-source fallback, used with care and always visibly labelled). The specialist's design memo names which branches are wired.
- The `answer_in_knowledge_base: false` signal is produced by the Answer prompt's Constraints and optionally pre-signalled by a retrieve-side similarity-score threshold; a self-check pass can be added for high-stakes workflows.
- The fallback branch is TESTED on launch day via a smoke-test set including clearly-out-of-KB, clearly-in-KB, borderline, and semantically-similar-but-wrong questions.
- Multi-turn citation memory is `context-engineer` territory; attribution-aware re-ranking and faithfulness-eval harnesses are `rag-engineer` territory. Chapter 07 is the handoff.
