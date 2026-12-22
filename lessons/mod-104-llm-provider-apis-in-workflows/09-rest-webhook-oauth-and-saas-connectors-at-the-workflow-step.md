# REST, webhook, OAuth, and SaaS connectors at the workflow step

The previous eight chapters covered the LLM call: how to shape it, constrain it, stream it, pick its tier, and route it. This chapter covers everything around it. An AI workflow is useless without the systems it reads from and writes to. Nine times out of ten those systems are reached through a SaaS connector the platform provides; one time out of ten the specialist drops to raw HTTP. This chapter teaches both and — crucially — where the boundary sits between "use the platform's abstraction" and "roll your own".

The specialist's load-bearing skill here is not implementing OAuth from first principles; it is being a competent consumer of OAuth, OpenAPI, and webhook primitives so that the workflow stays reviewable and the governance team can sign off.

## Motivation: failure modes this chapter prevents

- **Reauthoring OAuth in a Code node.** The specialist does not trust the platform connector to manage the authorization-code flow and re-implements it in a code step. The re-implementation is less-reviewed, less-tested, and quietly diverges from the organisation's identity policy.
- **Granting the entire scope list because "the connector asked for it".** The specialist clicks through the permission dialog without reading. The resulting access token can read every message in every Slack channel the user is a member of; the workflow only needed one channel. This is a `mod-109` blast-radius problem.
- **Accepting unsigned webhooks on an AI-triggered flow.** Anyone who guesses the webhook URL can trigger an LLM call. Most SaaS vendors sign their webhook payloads; the specialist must verify the signature before the LLM call fires.
- **Hardcoding access tokens in workflow definitions.** The connector would have refreshed the token automatically; the specialist bypassed the connector to use a one-off HTTP call and pasted a short-lived token into the workflow. The workflow fails the moment the token expires.
- **Rebuilding a connector the platform already offers.** The specialist reaches for the Generic HTTP node against the Slack API by habit, missing that the platform has a first-party Slack connector with better error handling, better retry, and a connected-account audit log.

## The default: use the platform's SaaS connector

Platform connectors come with managed OAuth. The user clicks "Connect your Slack workspace", the platform brokers the OAuth dance, the platform stores the access and refresh tokens, the platform refreshes them automatically. The specialist does not re-author auth from first principles — they *configure* a connection the platform already knows how to maintain.

This chapter targets the ten SaaS systems a level-25 `ai-workflow-specialist` is most often asked to work with:

- **Slack** and **Microsoft Teams** — messaging surfaces for AI reply workflows.
- **Salesforce** and **HubSpot** — CRM surfaces for AI enrichment and outreach workflows.
- **ServiceNow** and **Jira** — ITSM / issue-tracking surfaces for AI triage workflows.
- **Notion** and **Asana** — knowledge and task surfaces for AI-generated summaries and task updates.
- **Google Workspace** (Gmail, Drive, Docs, Sheets, Calendar) and **Microsoft 365** (Outlook, Teams, SharePoint, OneDrive via Graph) — the two office-suite ecosystems where most document-intake workflows start.

Across the main orchestration platforms (n8n, Zapier, Make, Power Automate), each of these is a first-party connector today — but the connector feature coverage is not uniform. A connector may expose "post a message" but not "update a channel topic"; another may support the Salesforce REST API but not its Bulk API. The specialist's selection criterion in `mod-103` ("is the specific operation I need covered by the connector?") applies here. When the answer is "no", fall to one of the strategies below.

## Reading an OpenAPI spec

An **OpenAPI** (formerly Swagger) spec is a machine-readable description of a REST API — endpoints, methods, parameters, request and response schemas, auth scopes. OpenAPI 3.1 is the current standard. A specialist does not have to know the whole spec, but should be able to:

- Find the endpoint for the operation the workflow needs.
- Identify the required and optional parameters.
- Identify the auth scopes the operation requires.
- Read the response schema well enough to know which field to pull.

When a platform connector is missing an operation, the specialist opens the SaaS vendor's OpenAPI spec (most of the named ten publish one), finds the operation, and either:

- Requests the connector team to add it (Zapier, n8n, Make all accept connector feature requests and have community contribution models), or
- Builds a Generic HTTP node against the endpoint directly.

The OpenAPI spec is also the primary source when reviewing a hand-authored HTTP step — it is how the specialist confirms a colleague's URL, method, and body shape are actually what the SaaS vendor expects.

## When to fall back to a Generic HTTP node

The specialist drops to a Generic HTTP node only when:

- The SaaS connector is missing the specific action.
- The organisation uses an internal system that has no platform connector at all.
- The action needs non-standard headers / query parameters / streaming behaviour the connector hides.

In those cases the specialist hand-authors the method, URL, headers, and body. Auth is the hard part — it is the piece the connector would have hidden. Everything else is mechanical.

## OAuth 2.0 at the workflow step — enough to be competent

The specialist does not need to implement OAuth 2.0. The specialist does need to recognise which grant the workflow is using, what the credential looks like, and where the token lives. Three grants cover almost every case.

### Authorization Code grant (three-legged, user-delegated)

The most common grant for user-delegated SaaS access. The flow:

1. The platform redirects the user's browser to the SaaS's authorization endpoint with `client_id`, `redirect_uri`, scopes, and `state`.
2. The user authenticates against the SaaS and authorises the scopes.
3. The SaaS redirects the browser back to the platform with an authorization `code`.
4. The platform (server-side) exchanges the `code` for an `access_token` and `refresh_token` at the SaaS's token endpoint.
5. Subsequent API calls carry `Authorization: Bearer <access_token>`.
6. When the access token expires, the platform uses the refresh token to mint a new one.

This is what the platform's "Connect your Slack" button does. The specialist's job is to **grant least-privilege scopes** and **confirm the platform stores the refresh token in its credentials vault, not a plaintext config field**.

### Client Credentials grant (two-legged, service-to-service)

Used for daemon workflows that act as an application identity rather than a user. There is no browser and no user; the workflow calls the token endpoint with `client_id`, `client_secret`, and `grant_type=client_credentials`, and receives an access token. No refresh token (new access tokens are minted on demand).

The specialist uses Client Credentials when the SaaS is an internal API or a SaaS that supports app-identity auth. The challenge: the workflow has to manage the access-token lifecycle itself — a token-caching sub-flow that fetches a fresh token when the current one is near expiry and reuses it across step runs.

### Refresh Token flow

Invisible to the specialist when a connector is doing it — but the specialist must know the refresh is happening. Otherwise a workflow fails silently at the moment the access token expires. Connectors handle refresh automatically; hand-authored HTTP nodes doing their own OAuth do not, unless the specialist writes the refresh logic.

### Scopes — the governance surface

Every added scope is a decision with `mod-109` consequences. Grant the smallest set that unlocks the operations the workflow actually calls. The platform's connection UI usually lists scopes; the specialist can often deselect scopes the connector offers but the specific workflow does not need.

Checklist for every new connection:

- Does the scope list match what the workflow actually does?
- Is there a narrower scope that would also work? (`chat:write` vs. `chat:write.public` — a narrower scope is a win.)
- Is a read-only scope available where the workflow does not write?
- Would a dedicated service account with its own tighter scopes be safer than the specialist's personal account?

### PKCE — public-client flows

PKCE (**P**roof **K**ey for **C**ode **E**xchange, RFC 7636) is a mandatory addition to Authorization Code for public clients — clients that cannot safely store a `client_secret` (mobile apps, SPAs). The specialist does not usually implement PKCE at the workflow step; the platform connector does. But the specialist should recognise the acronym and know it exists. If the workflow calls a SaaS whose OAuth guide mandates PKCE and the platform's connector claims to use PKCE, that is correct; if a hand-authored code step pretends to implement Authorization Code without PKCE on a public client, that is a bug.

### The hand-roll anti-pattern

If the platform connector cannot do the OAuth the workflow needs, the right move is almost never "implement OAuth in a code step". The right move is to put a small proxy service in front of the SaaS — a service that handles the OAuth once, exposes a simple API-key-authenticated interface to the workflow, and is owned by `applied-ai-engineer` (level 30) or `agent-platform-engineer` (level 40). The workflow talks to the proxy; the proxy talks to the SaaS. The specialist does not reimplement OAuth; the proxy does once, under code review.

## Webhook patterns

Webhooks appear on both ends of a workflow: inbound as triggers, outbound as side effects.

### Inbound webhooks — the trigger

A SaaS hits a URL you own when a specific event occurs. The workflow fires in response. The payload is the event body (and relevant headers).

Three things the specialist must get right every time:

1. **Signature verification.** Most SaaS vendors sign webhook payloads with an HMAC using a shared secret. Slack uses an `X-Slack-Signature` header computed over the request body and a timestamp; others vary. The specialist's workflow MUST verify the signature before firing the LLM step. Unsigned or unverified webhook triggers on an AI workflow are a serious security bug — anyone who guesses the URL can trigger LLM calls at your cost.
2. **Replay / idempotency.** The same event can arrive twice (network retries, platform retries). Capture the vendor's event id and skip duplicates. Otherwise the workflow sends two Slack replies to the same question.
3. **Timeout / 2xx quickly.** Most webhook senders expect a 2xx response within a few seconds. If the workflow's full execution takes longer, acknowledge synchronously and run the real work asynchronously.

### Outbound webhooks — side effects

A workflow step POSTs to a destination (an internal API, a partner integration, an event bus). Three design decisions:

- **Retry policy.** Transient 5xx and 429 responses retry with backoff; 4xx (other than 429) do not. The platform's HTTP node has a retry setting; configure it deliberately.
- **Idempotency keys.** If the workflow retries, the receiver should not process the event twice. Pass an idempotency key the receiver honours (or a deterministic event id).
- **Failure routing.** If the final retry fails, the workflow should not silently succeed. Route the failure to an error sink — a dead-letter queue, a Slack notification, a `mod-108` incident log.

### Polling fallback

When the SaaS has no webhook support, the specialist falls back to polling. A scheduled trigger runs every N minutes, queries the SaaS for new events since the last watermark, and fires per-event sub-workflows. Polling trades latency for simplicity. It is appropriate when near-real-time is not a requirement.

## SaaS connector depth map

A one-sentence note on what each named SaaS exposes that AI workflows typically consume.

- **Slack.** Messages (post, update, delete), threads, channels, user profile lookups, file uploads. Common targets for AI reply workflows and AI-triggered notifications. Request signing via `X-Slack-Signature` is standard.
- **Microsoft Teams.** Messages via Graph (and the Teams platform APIs), bots, adaptive cards, channel operations. Common targets for Teams-shaped AI triage and notification workflows. OAuth is Microsoft identity (Entra), typically delegated.
- **Salesforce.** Lead, Contact, Opportunity reads and writes via the Salesforce REST API; Bulk API for larger loads; Streaming API for push. Common targets for AI enrichment (summarise a thread of email into Lead.Description, say) and AI outreach (draft an email, log an activity). OAuth 2.0 with specific Salesforce flows.
- **HubSpot.** CRM objects (contacts, companies, deals), marketing automation, service hub. Common targets for AI enrichment and AI-generated nurture content.
- **ServiceNow.** Incident, change, problem, task tables via the Table API; scripted REST for custom endpoints. Common targets for AI triage and AI-generated change notes.
- **Jira.** Issues, projects, boards, webhooks for status changes. Common targets for AI-generated issue descriptions, triage, duplicate detection.
- **Notion.** Pages, databases, blocks via a REST API. Common targets for AI-generated internal documentation and digest pages.
- **Asana.** Tasks, projects, workspaces, custom fields. Common targets for AI-generated task descriptions and project status updates.
- **Google Workspace.** Gmail (read / draft / send), Drive (file reads), Docs (read / append), Sheets (rows), Calendar (events). Most document-intake workflows start here.
- **Microsoft 365 via Graph.** Outlook (mail, calendar), Teams (as above), SharePoint / OneDrive (files), Planner, To Do. Graph is a single API fronting most M365 surfaces; OAuth is Entra ID, typically delegated or app-identity.

The specific operations each workflow platform's connector exposes per SaaS vary; connector feature catalogues change release to release. Before committing a workflow design to a specific connector action, the specialist confirms against the platform's current connector docs.

## The governance checklist the specialist runs before an AI workflow fires

Call this the pre-flight checklist. Run it for every new SaaS connection the workflow uses.

- **Scopes.** Does the scope list grant only what the workflow needs? Any read scope the workflow does not use is a read-everything backdoor.
- **Credential storage.** Where does the refresh token live? Platform-managed vault, encrypted-at-rest, auditable? Not a plaintext config field, not a code-step variable.
- **Audit log.** Who sees the connected account's audit log — IT, the specialist, both? What signals does it carry?
- **PII exposure.** Does the data the connector returns need to be redacted before it enters an LLM prompt? If the connector returns the full body of every Slack message in a channel and the workflow summarises it, that body transits to the LLM. `mod-109` is the deeper thread; the specialist raises the question here.
- **Webhook signing.** If the connection drives an inbound webhook, is the signature verified before the AI step fires?
- **Scope creep review.** The workflow's scope list on day 90 should still match its scope list on day 1 — unless there was a deliberate change.

## Worked example — the vendor-invoice intake extended

Take the vendor-invoice workflow from `mod-102` (Outlook trigger, extract header, validate against ERP, draft reply on exception, post exception summary to Teams, log to a Google Sheet). Broken down by connector type:

1. **Inbound trigger (platform-brokered OAuth).** A Microsoft 365 Outlook webhook on a shared mailbox. The platform's M365 connector handles the Graph OAuth, the subscription, and the webhook delivery. Scopes: `Mail.Read` on the specific shared mailbox only. Webhook validation includes the Microsoft validation token handshake plus payload verification.
2. **LLM extraction (no SaaS involved).** Chapter 05's structured-output step with a strict schema.
3. **ERP lookup (hand-authored OAuth).** The organisation's ERP has no first-party platform connector. The workflow uses a Generic HTTP node. Auth is **Client Credentials**: a small sub-flow runs once per workflow execution (or less often with caching) to fetch an access token from the ERP's OAuth token endpoint using a `client_id`/`client_secret` stored in the platform Credentials UI. The access token lives in a workflow variable for the duration of the run.
4. **Side effect: Teams notification on exception (platform-brokered OAuth).** Post a message to a specific Teams channel via the platform's Teams connector. Scope: write a message to that channel only.
5. **Side effect: Google Sheet audit log (platform-brokered OAuth).** Append a row (timestamp, invoice id, decision, model used, token count) to a specific Google Sheet via the platform's Sheets connector. Scope: edit access to that single sheet only.

Three observations:

- The specialist did not hand-roll OAuth for M365, Teams, or Google. All three are first-party platform connectors; the specialist configured a connection and granted least-privilege scopes.
- Only the ERP required hand-authored OAuth, because no platform connector existed. Even that was a straightforward Client Credentials flow — not a bespoke protocol.
- Every scope on every connection could be defended in a one-line answer.

## The boundary to `agent-platform-engineer` (level 40)

The specialist knows they have crossed the lane boundary when:

- The ask is "Build us an internal API gateway through which all SaaS integrations flow."
- The specific SaaS OAuth needs enterprise-grade token management (short-lived JIT tokens, workload identity, mTLS to the token endpoint) that the platform cannot express.
- The connector gap is wide enough that a shared proxy service makes sense across many workflows.

That proxy or gateway is `agent-platform-engineer`'s work. The specialist's job is to use it once it exists — exactly the way they use the platform's first-party connectors.

## Chapter summary

- The default is the platform's SaaS connector with managed OAuth and least-privilege scopes. Do not re-author auth from first principles.
- Across the named ten (Slack, Teams, Salesforce, HubSpot, ServiceNow, Jira, Notion, Asana, Google Workspace, Microsoft 365), platform connectors cover most routine operations; connector feature coverage is a selection criterion.
- OpenAPI specs are the primary source when a connector lags, a custom HTTP step needs review, or the specialist is proposing a new connector operation to the platform team.
- Three OAuth grants cover almost every case: Authorization Code (user-delegated), Client Credentials (service-to-service), Refresh Token (lifecycle). PKCE sits on top for public clients. The specialist is a competent consumer, not an implementer.
- Inbound webhooks MUST be signature-verified before the LLM step fires. Outbound webhooks need explicit retry, idempotency, and failure-routing design.
- Hand-authoring OAuth in a code step is almost always the wrong answer. When the connector cannot help, the right move is a small proxy service owned by `applied-ai-engineer` or `agent-platform-engineer`.
- The pre-flight checklist (scopes, credential storage, audit log, PII, webhook signing, scope creep) is the specialist's governance hand-off to `mod-109`.
- The lane boundary to `agent-platform-engineer` (level 40) shows up when the ask is a shared gateway across workflows, a bespoke OAuth management plane, or an enterprise identity model the platform cannot express. The specialist uses what the platform team provides; they do not build it.

This closes the module. The companion module in the track is [`mod-105-workflow-prompt-engineering`](../mod-105-workflow-prompt-engineering), which tunes what goes INTO the LLM steps this module made concrete.
