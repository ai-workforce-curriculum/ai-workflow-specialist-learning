# n8n end-to-end

[Chapter 01](01-the-low-code-ai-orchestration-landscape.md) placed n8n in the landscape as the open-ish, node-graph platform that tends to win when a team has at least one engineer-adjacent person and wants to self-host. This chapter is the end-to-end build: how an AI Workflow Specialist takes a TO-BE map out of `mod-102` and turns it into a running n8n workflow with triggers, LLM calls, branching, error handling, credentials, and a JSON artefact that lives in Git.

## Motivation: why n8n is a sensible first reach for dev-adjacent teams

The `ai-workflow-specialist` role (level 25) ships workflows on platforms other people operate. n8n is attractive as a first reach for three reasons that matter at this level:

1. **The deferral contract stays clean.** You can self-host n8n behind the same network perimeter the rest of the stack sits behind, which means secrets, PII, and audit logs never need a cross-vendor conversation. That keeps the mod-101 governance gate narrow.
2. **The abstraction is the right altitude.** Nodes, connections, and JSON items. No framework code to own (that is `agentic-ai-engineer` territory), but also no fully managed black box — you can read the workflow definition, diff it, and reason about it.
3. **The escape hatches are real.** When a native node does not exist, the HTTP Request node and the Code node together cover almost any REST API or data transform you need. You are not stuck waiting for a vendor to ship a connector.

The posture choice that frames everything else is **self-hosted vs n8n Cloud**. Self-hosting (Docker, Kubernetes, or the desktop app for development) means your team owns the database, the encryption key, the logs, and the uptime. n8n Cloud means n8n Inc. owns operation but your data flows through their tenancy. The licence is "fair-code" (the [Sustainable Use Licence](https://docs.n8n.io/sustainable-use-license/)), not OSI-open-source — self-hosting for your own internal business purposes is in-bounds, but reselling n8n as a service or embedding it in a paid product requires a separate commercial agreement. Relevant for `mod-109` governance questions but not for day-to-day building.

## Trigger shapes: how a workflow starts

Every n8n workflow starts with exactly one trigger node. The trigger shape is the direct translation of the BPMN **start event** you drew in `mod-102` [chapter 02](../mod-102-workflow-design-and-process-discovery/02-bpmn-as-is-to-be-mapping.md).

| BPMN start event | n8n trigger node | Typical use |
| --- | --- | --- |
| Message start event | **Webhook** trigger | External system POSTs JSON; you own the URL |
| Timer start event | **Schedule** trigger | "Every hour", cron expression |
| Signal start event (app) | **Gmail**, **Slack**, **Microsoft Teams**, **Jira**, etc. | New email, new message, new ticket |
| Manual start | **Manual** trigger | Human clicks "Execute workflow" — mostly for development |

Three practical notes. First, the **Webhook** trigger exposes a Test URL (used while the workflow is open in the editor) and a Production URL (used when the workflow is active). Confusing the two is the single most common failure mode during a demo — the Test URL only fires while you are watching it in the editor, so the integration partner's calls silently 404 the moment you close the browser tab. Second, app-specific triggers either long-poll or use a real webhook subscription under the hood, depending on the connector; this changes the latency profile and is worth checking against the SLA you promised in the TO-BE. Third, the trigger is the one node you cannot have more than one of per workflow — if two real-world start events need to kick off the same logic, the pattern is two trigger-shim workflows that both call into a shared "worker" workflow via the **Execute Workflow** node.

## The LLM node: where the model lives

n8n ships dedicated nodes for major providers (OpenAI, Anthropic, Google, Mistral, Cohere, etc.) and a family of **LangChain-flavoured** nodes under the AI category — AI Agent, Basic LLM Chain and other chain types, plus sub-nodes for chat models, memory backends, tools, vector stores, retrievers, embeddings, and output parsers. The exact catalogue and the stability status of individual nodes change with every release — check the [LangChain in n8n](https://docs.n8n.io/build/integrate-ai/langchain-in-n8n) docs for the current list before you build.

For a plain "call the model and get text or JSON back" step, three node choices come up repeatedly:

- **OpenAI node / Anthropic node.** Typed connector. You pick an operation (Chat, Completion, Embedding), a model name from a dropdown, system/user messages, temperature, max tokens, and (critically) a response format — text, or JSON with a schema. The credential is picked from a dropdown of credentials configured at the instance level.
- **HTTP Request node.** The escape hatch. Any provider without a dedicated node (a new model release, a self-hosted inference endpoint, a regional Azure OpenAI deployment) you call with HTTP Request pointed at the REST endpoint. You pass the API key via a Generic Credential of type "Header Auth" or "OAuth2".
- **AI Agent node.** For the AI-agent pattern from `mod-102` — a loop of model-call → tool-call → model-call. The tools are themselves n8n nodes wired into the Agent as sub-nodes. This is the surface `mod-107` covers in depth; for now it is enough to know it exists and that for the AI-assist and AI-automate patterns you usually do not need it.

Pattern to internalise: **the LLM node is a pure function**. Shape its input with a Set or Code node before it; parse its output with a Set or Code node after it. Do not stuff templating logic into the prompt field of the LLM node itself — it will be unreadable at review time, and it tends to hide branching decisions that should have been explicit IF nodes on the canvas.

A second pattern worth adopting early: **separate the system prompt from the workflow definition**. Two options work. Put the system prompt in a Set node immediately upstream of the LLM node, so the diff shows prompt changes as a plain-text field change. Or put the system prompt in an external store (a file in Git, a database row, a config service) and have the Set node fetch it. The first is simpler; the second is what `mod-108` observability and `mod-110` deployment lifecycles usually push you toward once you have more than one environment.

## Data shaping: Set, Edit Fields, Code

n8n passes data between nodes as an array of **items**. Each item is an object with a `json` property (the data payload) and optionally a `binary` property (file bytes). A node that receives N items runs N times by default — once per item.

The three data-shaping nodes you will reach for constantly:

- **Set node** (also surfaced as **Edit Fields** in newer UI). Add, rename, or remove fields on each item. Supports expressions: `{{ $json.email.subject }}` references the `subject` field on the incoming item's `email` object. Use this for 80% of shaping work — it is readable in the diff.
- **Code node.** JavaScript, plus Python (still beta and self-host-only — Python mode is not available on n8n Cloud). Two modes: "Run Once for All Items" (you get `items` as an array and return an array) and "Run Once for Each Item" (you get `item` and return one item). Use this when a Set node would require more than two or three nested expressions.
- **Merge node.** Combines two input streams by position, by key, or as append. Useful after a branch where you want to stitch the two paths back together.

The core expression idioms:

| Idiom | Meaning |
| --- | --- |
| `{{ $json.field }}` | Field on the current item |
| `{{ $items("Node Name") }}` | All items from a named upstream node |
| `{{ $node["Node Name"].json.field }}` | A specific field from a named upstream node's first item |
| `{{ $now }}` | Current timestamp (Luxon DateTime) |
| `{{ $workflow.id }}` | Current workflow ID — useful for logging |

## Branching: IF and Switch

Two routing nodes cover the `mod-102` BPMN gateways:

- **IF node.** Two outputs, `true` and `false`. One or more conditions combined with AND/OR. Equivalent to an exclusive gateway with two branches. Common uses: `confidence >= 0.9`, `status == "approved"`, regex match on a subject line.
- **Switch node.** Many outputs, one per rule, plus an optional fallback. Equivalent to an exclusive gateway with N branches. Common uses: route by a classifier label (`invoice` / `receipt` / `statement` / `other`), route by region, route by priority tier.

A convention worth adopting: name the outgoing edges in the UI (right-click the connection → set label). The exported JSON records node IDs, not edge labels in a human-friendly way, so the labels matter mostly for the editor view at review time, but they still make the diff conversation easier.

Two anti-patterns to avoid. First, a long IF-chain (five or more IF nodes in a row) is almost always better expressed as a single Switch — the Switch keeps the branching logic in one node where a reviewer can read it. Second, do not use IF to implement "did the previous step error?" — that is what **Continue on Fail** plus a check on `{{ $json.error }}` is for, and conflating the two makes the error handling story unreadable.

## Error handling: Error Trigger, Continue on Fail, Retry on Fail

Three primitives, used together:

1. **Per-node "Retry on Fail".** Each node has settings for max attempts and backoff. Turn this on for any node that talks to a network service — LLM nodes, HTTP Request, app nodes. This absorbs transient 429s and 5xxs.
2. **Per-node "Continue on Fail".** When this is on, a node that errors emits the error as an output item (on a separate output in newer versions, or on the single output with `json.error` set) rather than halting the workflow. Use this when you want the workflow to continue and route the failure to a graceful branch.
3. **Error Trigger workflow.** A separate workflow in the same n8n instance whose trigger is the **Error Trigger** node. It fires once per workflow execution that errors out (i.e., an unhandled failure). Inside it you typically have: a Set node to extract the relevant fields from the error payload, an HTTP Request or Slack node to post an alert, and an HTTP Request to a monitoring sink (e.g., your log aggregator). You connect a production workflow to an error workflow via **Workflow Settings → Error Workflow**.

Pattern: **retry transient, continue expected, error-workflow everything else.** Retry absorbs the network blips, Continue on Fail handles the "LLM returned invalid JSON, route to human review" case, and the Error Trigger workflow is your global safety net that makes sure no silent failures slip past `mod-108` observability.

A failure-matrix table pins this down for review:

| Failure mode | Expected? | Handling |
| --- | --- | --- |
| LLM provider returns 429 | Transient | **Retry on Fail** on the LLM node |
| LLM returns malformed JSON | Expected | **Continue on Fail**, IF checks `$json.error`, route to review |
| Downstream app returns 5xx | Transient | **Retry on Fail** on the HTTP Request node |
| Downstream app returns 4xx (business error) | Expected | **Continue on Fail**, route to a handler branch |
| n8n worker crashes mid-execution | Unexpected | Caught by the **Error Trigger** workflow |
| Credential has been revoked | Unexpected | Caught by the **Error Trigger** workflow (first run after revoke) |

The failure-matrix is a useful artefact to attach to the TO-BE in `mod-102` — it forces the conversation about which failures are "expected and routed" vs "unexpected and alerted" before you start wiring nodes.

## Credentials and secrets

n8n stores credentials in its database, encrypted with an instance-level **encryption key** (the `N8N_ENCRYPTION_KEY` environment variable on self-host). Two important consequences:

- **Lose the encryption key and you lose every credential.** The DB rows are opaque without it. Back it up the way you back up a root secret — out-of-band, not in the same vault as the DB.
- **Credentials are referenced by ID, not by secret value.** This is why workflow JSON is safe to put in Git — it contains credential references, not credential values. The flip side is that importing a workflow into a new environment requires creating credentials with matching IDs (or editing the JSON after import).

Two ways to supply the secret itself:

- **UI-entered.** The operator pastes the API key into the n8n editor. Encrypted, stored in DB, scoped to the credential record.
- **Environment-variable-backed.** For self-host, credential fields that accept expressions can reference env vars via the `$env` expression (e.g., an HTTP Request Generic Credential whose "value" field is `{{ $env.OPENAI_API_KEY }}`). This keeps secrets out of the DB entirely and makes rotation a redeploy. Expression support varies by credential type and field — confirm against the docs for the specific credential you are configuring.

`mod-109` covers the governance layer — approved credential types, separation of production and development instances, rotation policies, audit logging. For this chapter it is enough to know where the secret physically lives.

## Version control: the workflow JSON

Every n8n workflow exports to JSON. "Save" in the editor persists to the n8n database; **"Download"** (or the API, or the `n8n export:workflow` CLI on self-host) writes the JSON to a file. The JSON contains nodes, connections, settings, and credential references (by ID).

Team patterns that work:

- **Export on save, commit to Git.** A small script runs `n8n export:workflow --all --output=./workflows/` on a schedule or on a webhook from the editor, then commits and pushes. The repo becomes the audit trail.
- **PR-review the JSON diff.** Reviewers look at added/removed nodes, changed expressions, and changed credential references. This is where the diff gets ugly: reordering nodes in the editor shifts coordinates (noise), and adding a node mid-flow renumbers IDs (more noise). The practical move is to review the editor's visual diff side-by-side with the JSON diff, not the JSON alone.
- **Environments via import.** Promote a workflow from dev to prod with `n8n import:workflow --input=./workflows/foo.json` on the target instance. Credentials in prod are created once, out-of-band.

n8n Cloud makes self-service export/import available but the "export on save" automation story is weaker because you do not own the host filesystem; teams on Cloud typically export manually or via the REST API at review points. Native Source Control (direct Git repository integration with branch-based environments) is an Enterprise-tier feature — Community and lower Cloud tiers rely on manual export or an API-driven export workflow.

A handful of conventions that make JSON review tolerable:

- **One workflow per file.** Even if the editor lets you keep dozens in a single instance, the Git story works best when each workflow is its own file with its own change history.
- **Pin node names.** Rename every node from its default (`OpenAI`, `OpenAI1`, `OpenAI2`) to something descriptive. The JSON stores names verbatim, so a well-named workflow produces a diff a reviewer can read without opening the editor.
- **README next to the JSON.** A short markdown file that lists the credentials the workflow expects, the trigger URL or schedule, and which environment variables the host needs. Saves the on-call engineer twenty minutes at 2 a.m.
- **Separate error workflows per domain.** One generic error workflow is tempting but usually ends up alerting the wrong Slack channel for half its traffic; one error workflow per domain (AP, HR, support, etc.) keeps the on-call routing clean.

This whole story is what `mod-110` (deployment and lifecycle) builds on. The specialist does not have to own the CI/CD plumbing (that often sits with `agent-platform-engineer` or a platform team), but the specialist must know that the workflow JSON is the source of truth.

## Worked example: the vendor-invoice workflow on n8n

Pick up the vendor-invoice TO-BE from `mod-102` [chapter 01](../mod-102-workflow-design-and-process-discovery/01-process-discovery-fundamentals.md). The AS-IS was: finance clerk receives a vendor invoice email, eyeballs the fields, re-types them into Dynamics. The TO-BE classifies the email, extracts structured fields, and either auto-writes to Dynamics (high confidence) or routes to a review queue (low confidence).

The n8n build, node by node:

1. **Trigger — `Email (IMAP) Trigger`**, watching the `ap-inbox@...` mailbox. (Alternative: a **Webhook** node if the inbox is forwarded via a mail-to-webhook service.) Maps to the BPMN "new invoice email received" message start event.
2. **`Set — Extract Metadata`**. Pulls `subject`, `from`, `receivedAt`, and — if attachments present — the filename and MIME type. Tags the item with `workflowRunId = {{ $workflow.id }}-{{ $execution.id }}` for log correlation.
3. **`IF — Has PDF Attachment?`**. True branch continues to extraction. False branch routes to `Set — Build Rejection Reason` → `Gmail — Reply to Sender` with a template saying "please attach the invoice as PDF" and ends.
4. **`OpenAI — Classify and Extract`** (or Anthropic — provider choice is a governance call). System prompt: "You are an invoice extraction assistant. Return JSON with fields: `invoiceType`, `vendorName`, `invoiceNumber`, `invoiceDate`, `totalAmount`, `currency`, `lineItems`, and `confidence` (0 to 1)." User message: the extracted text from the PDF (pre-shaped by a prior OCR step if the PDF is image-based; for a native-text PDF, the **Read PDF** node or an HTTP call to a PDF-text service). Response format: JSON object. Credential: `openai-prod` (env-var-backed, points at `OPENAI_API_KEY`).
5. **`Code — Validate and Normalise`**. A short JavaScript block that parses the JSON, coerces `totalAmount` to a number, normalises `invoiceDate` to ISO-8601, and throws if required fields are missing. Node setting: **Continue on Fail = true**, so a malformed LLM response routes to the review branch instead of killing the run.
6. **`IF — High Confidence?`**. Condition: `{{ $json.confidence >= 0.9 }}` AND `{{ $json.error == undefined }}`.
7. **True branch — auto-write:**
   - **`Set — Build Dynamics Payload`** shapes the extracted fields into the exact JSON shape the Dynamics Finance API expects.
   - **`HTTP Request — Create Invoice in Dynamics`** POSTs to the Dynamics endpoint. Credential: `dynamics-prod` (OAuth2). **Retry on Fail = 3, backoff = exponential.**
   - **`Slack — Post to #ap-automation`** with a success summary.
8. **False branch — human review:**
   - **`Set — Build Review Task`** shapes a task record with the extracted fields, the confidence, the attachment URL, and a link back to the n8n execution.
   - **`HTTP Request — Create Task in Review Queue`** POSTs to whatever system holds the review queue (a Jira project, a SharePoint list, a Notion database — same pattern either way).
   - **`Gmail — Notify Reviewer`** sends the queued task link to the AP reviewer alias.
9. **Merge — `Merge Branches`** (append mode) joins the two branches so the workflow has a single terminus — makes the BPMN end event feel natural and keeps the diagram readable.

Connected to this workflow via **Workflow Settings → Error Workflow**, a separate `Error — AP Pipeline` workflow:

- **`Error Trigger`** → **`Set — Flatten Error`** (pulls `error.message`, `error.node.name`, `execution.id`, `workflow.id`) → **`HTTP Request — Log to Monitoring Sink`** → **`Slack — Alert #ap-automation-alerts`**.

Secrets live in two places only: `OPENAI_API_KEY` as an env var on the n8n host (referenced by the OpenAI credential), and the Dynamics OAuth2 credential in the n8n DB (encrypted with the instance key). Both are documented in the workflow's README committed next to the exported JSON.

The exported JSON is committed to `workflows/ap-vendor-invoice.json` and `workflows/error-ap-pipeline.json`. PRs touching either go through a two-reviewer rule in the repo's branch protection.

## Chapter summary

- n8n gives the `ai-workflow-specialist` a node-graph platform with real escape hatches (HTTP Request, Code node) and a readable JSON artefact for Git — self-hosting flips governance ownership onto the operating team.
- Trigger shape is a one-to-one translation from the BPMN start event you drew in `mod-102` — Webhook for message, Schedule for timer, app-specific nodes for signals.
- Treat the LLM node as a pure function: shape input in a Set/Code node before, parse output in a Set/Code node after; reach for the **AI Agent** node only when you actually need the agent loop (`mod-107`).
- Data flows as items (`json` + optional `binary`); Set/Edit Fields covers most shaping, Code handles the rest, Merge rejoins branches.
- Error handling is three-layered: **Retry on Fail** for transient network errors, **Continue on Fail** for expected-failure branches, **Error Trigger workflow** for the global safety net feeding `mod-108` observability.
- Credentials are encrypted in the DB with an instance-level key — losing the key loses everything; env-var-backed credentials keep secrets off the DB and make rotation a redeploy; `mod-109` owns the governance detail.
- Workflow JSON is the source of truth: export, commit, PR-review, promote across environments via import; this is what `mod-110` deployment patterns build on.
- n8n sits at a specific point on the capability/openness curve — [chapter 06](06-workato-tray-pipedream-uipath-selection-compare.md) compares it against Workato, Tray, Pipedream, and UiPath so you can argue the choice at the governance gate.
