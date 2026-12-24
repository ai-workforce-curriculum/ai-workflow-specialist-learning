# Exercise 02: Pre, Extract, Validate, Post — Chain Drill

*__Estimated effort:__ 3 hours · __Output:__ before + after workflow exports, extract prompt, validator config, trace, memo*

## Objective

Refactor a workflow that does everything in a single LLM node into a four-stage chain where pre-process, extract, validate, and post-process are each their own node. The point is not to prove that four nodes are prettier than one — it is to produce an artefact that a successor specialist can audit, debug, and tier-swap without rewriting the prompt. By the end, you should be able to point at a bad run and say exactly which of the four stages broke, and you should be able to swap the extract model for a cheaper one without touching the validator or the mapper.

## Prerequisites

- Completed [chapter 03](../03-prompt-chains-pre-extract-validate-post.md) of this module.
- `mod-103` platform standing: a workflow platform (n8n, Zapier, or Make) you can author and export from.
- A JSON Schema validator available to you — either a platform-native validator node, Guardrails AI, or a code step that runs a schema library (`ajv`, `jsonschema`, equivalent).
- A chosen downstream ticket-system target: Atlassian Jira Cloud OR ServiceNow. Pick one before you start; the post-process stage shape depends on this.
- A git repo or equivalent where you commit exercise artefacts under `exercise-02/`.

## Deliverables

All deliverables live under `exercise-02/` in your exercise repo. Nothing is "just show me in the UI".

- `workflow-before.*` — the single-node workflow export (JSON) or config dump plus screenshot. This is the straw-man: one LLM node that takes raw email in and emits ticket fields out.
- `workflow-after.*` — the four-node workflow export. Pre-process, extract, validate, post-process, each a separate node, wired in order.
- `prompts/extract.md` — the extract-stage prompt in full. RTCCF-shaped per [chapter 02](../02-role-task-context-constraints-format.md): role, task, context, constraints, format, each labelled.
- `validator/schema.json` — the JSON Schema used by the validator node. Not a regex, not a hand-rolled string check.
- `trace.*` — a screenshot or exported trace blob showing all four node outputs for a single run. A reviewer should be able to read the four intermediate payloads without logging in to your platform.
- `README.md` — a short memo defending why each stage is a separate node rather than inline. One page. Memo tone, not a bullet dump.

## Scenario

Inbound customer-support email arrives in a shared mailbox; the workflow has to turn it into a structured ticket record in your chosen target system.

- **Pre-process** strips the email signature and the quoted-history block (the `> On Tuesday, Alice wrote:` tail). Output is a cleaned email body.
- **Extract** pulls four fields: `customer_name`, `product`, `severity`, `requested_action`. `severity` is an enum: `high | medium | low`.
- **Validate** checks the extracted object against your JSON Schema, including that `severity` sits inside the enum. On fail, the workflow surfaces the validation error; the happy path continues.
- **Post-process** maps the validated object to the target system's shape. For Jira Cloud the issue-create payload (POST `/rest/api/3/issue`) wraps fields under a top-level `fields` object — e.g. `fields.summary` (string), `fields.description` (string or ADF), and `fields.priority` as an object like `{"name": "High"}` where the available names are configured on the priority scheme (per the Atlassian Jira Cloud REST API v3 docs at developer.atlassian.com). For ServiceNow the `incident` table exposes flat columns including `short_description`, `description`, and `priority`, with `priority` stored as an integer choice `1` (Critical), `2` (High), `3` (Moderate), `4` (Low), `5` (Planning) per the ServiceNow Product Documentation; tenants may add `u_`-prefixed custom columns.

Pick one target system. Commit to it in the README's first paragraph.

## Steps

1. **Target-system pick (one paragraph in `README.md`).** Name Jira or ServiceNow. State the fields you are targeting. Flag the field names as `<!-- needs-research -->` with today's date (2026-12-02) since vendor field naming drifts.
2. **Build the before.** Author a single LLM node that takes the raw email in and emits the ticket payload out, end-to-end, in one prompt. Export it as `workflow-before.*`. This is your straw-man; it should work on the happy path.
3. **Run the before on three inputs.** One clean email, one with a long quoted-history tail, one where the sender omits a product name. Capture what the single node does with each. You will reference these runs in the memo.
4. **Design the four nodes.** Sketch the chain on paper first: pre-process (deterministic code or small LLM — decide which and defend it in the memo), extract (LLM call, RTCCF-shaped prompt), validate (JSON Schema node), post-process (deterministic mapping node, code step or no-code mapper).
5. **Write the extract prompt.** Author `prompts/extract.md` RTCCF-shaped. Role, task, context, constraints, format each on their own labelled section. The format block should pin the JSON object shape precisely.
6. **Author the JSON Schema.** `validator/schema.json` declares the four fields, types, required-ness, and the `severity` enum. Do not hand-author a regex to validate `severity`; use `"enum": ["high","medium","low"]`.
7. **Wire the after workflow.** Four nodes, in order, with the edges carrying only the payload each next stage needs. Export as `workflow-after.*`.
8. **Run the after on the same three inputs.** Capture the trace. Save a screenshot or exported trace blob as `trace.*` for ONE representative run — the one where the four intermediate outputs tell the clearest story.
9. **Write the memo.** `README.md`. One page. Defend each stage as a separate node. Address the sponsor question head-on: "why not just one node that does it all?"
10. **Grep for secrets.** Open the exported JSON for both workflows; confirm no API keys, no bearer tokens, no tenant URLs with embedded credentials. Reviewer will grep.

## Acceptance criteria

- `workflow-after.*` shows four separate nodes. Not one node with four sub-steps; four nodes on the canvas, individually inspectable.
- `prompts/extract.md` is RTCCF-shaped with the five sections labelled. A reader can point at the role, task, context, constraints, and format blocks without guessing.
- The validator uses a JSON Schema document. Not a regex, not an `if severity in [...]` code branch masquerading as validation.
- The post-process stage emits field names matching the target system's current schema — for Jira that is the `fields.*` shape under `/rest/api/3/issue` per the Atlassian REST API v3 docs, and for ServiceNow that is the flat `incident`-table column names per the ServiceNow Product Documentation. If you cannot confirm the names against vendor docs on the day you commit, mark the field names `<!-- needs-research -->` in the memo rather than guessing.
- `trace.*` contains four readable intermediate outputs — the cleaned body, the extracted object, the validator verdict, the mapped ticket payload — each legible to a reviewer who has never seen your platform.
- The memo defends the split against a sponsor who asks "why not just one node that does it all" in one paragraph. "It's cleaner" is not a defence; "we can swap the extract model to a cheaper tier and the validator still catches regressions" is.
- No secrets committed. No `sk-`, no `Bearer` tokens, no tenant URLs carrying credentials.

## Stretch goals

- Add a retry edge on the extract stage: if validate fails, loop back to extract with the validator error attached to the prompt, up to two retries. Document the retry budget in the memo.
- Add a human-review deferral queue when validate exhausts retries — a Slack message, an email, or a dedicated queue table. This previews `mod-110` on workflow deployment and lifecycle; you do not need to build the full review UI, just the hand-off.
- Tier-swap the extract to a smaller model — for example `claude-haiku-5-5` on Anthropic (per the Claude models overview at platform.claude.com, 2026-12-15), `gpt-6-luna` on OpenAI (per the OpenAI models reference at developers.openai.com, 2026-12-15), or `gemini-3.5-flash-lite` on Google (per the Gemini API models page at aistudio.google.com, 2026-12-15) — and re-run the three inputs. Record in the memo whether the validator still passes and whether the post-process output still looks right.
- Author a second worked path for the OTHER target system. If you built Jira, add a ServiceNow post-process node (or branch); vice versa. Confirm the extract, validate, and pre-process stages did not have to change — this is the payoff of the split.

## What good looks like

- The after workflow reads like four small boxes that each do one job. A reviewer glancing at the canvas can name every node's responsibility in one sentence each without opening it.
- The trace tells a reviewer exactly where a bad run broke. If the validator rejects, the extract node's output is sitting right there to inspect; if the mapping is wrong, the validated object is right there too.
- The memo convinces a sceptical sponsor in one page. It opens with the sponsor's own question, concedes what the single-node version got right, and then lists the concrete things the four-node version makes possible: tier-swap, retry, human-review deferral, re-targeting from Jira to ServiceNow without touching the prompt.
- The extract prompt is boring. No clever tricks, no cajoling. Just role, task, context, constraints, format, and the JSON shape.
- The successor specialist who inherits this workflow next quarter can tier-swap the extract model in ten minutes because the prompt, the schema, and the mapper are all separately readable files, not buried inside one node's config.
