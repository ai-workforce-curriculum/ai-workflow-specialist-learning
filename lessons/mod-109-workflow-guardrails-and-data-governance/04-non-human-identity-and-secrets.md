# Chapter 04 — Non-human identity and secrets for workflow bots

[Chapter 03](03-workflow-scope-data-handling.md) closed with a data-handling policy card — residency pinned, retention windows named, minimisation enforced on prompt and span attributes, a `do_not_log_sensitive_content` flag the chapter-02 guardrails respect. That card says WHAT the workflow is allowed to touch. It is silent on a load-bearing follow-up: HOW does the workflow prove, when it opens a connection to Microsoft Graph or Salesforce, that it is the bot entitled to that scope and not a passing script on an engineer's laptop with a borrowed token. That proof is the non-human identity layer.

The chapter walks four sub-topics: the kind of identity (service principal / app-only credential, not a delegated token on a human); the scope list that identity carries (least-privilege, no more); where the credential material lives at rest (a vault, not the orchestration platform's UI); the rotation cadence that keeps the credential fresh (a schedule plus a tested runbook plus a break-glass path). Microsoft Entra ID is the detailed worked example.

## Human vs non-human identity — why workflow bots need their own

A workflow bot is a long-running, scheduled, unattended process that opens connections to privileged APIs. Treating it as a human — a developer's personal account, a shared user whose password is in a spreadsheet, or a delegated token minted for an engineer during a demo — produces three recognisable failure modes.

The first is the developer-key failure. The workflow runs against an OAuth token minted for a specific engineer. The engineer leaves the organisation, their account is de-provisioned, and the token is revoked at the same time. The workflow dies at 03:00 on the first scheduled run after the offboarding, usually on a day the specialist is not on call. Re-minting the credential under a second engineer only resets the timer until the next departure.

The second is the over-privileged-user failure. The workflow runs on a delegated token issued for a human who happens to hold admin scopes — a VP, an IT administrator. The scopes the bot actually needs are narrow (`Mail.Send` on a shared mailbox); the scopes the token carries are the superset of everything the human has consented to across every tool they have ever authorised. A bug in the workflow — a mis-filtered recipient list, a loop that fails to break, a prompt-injection payload that reached a tool call — now has the human's full blast radius. The 50,000-emails-from-the-VP's-mailbox incident is the canonical version; the audit answers "who sent these" with the VP's name, and the bot is invisible on the wire.

The third is the audit failure. Security asks, months after a workflow has been in production, which service account wrote this particular row in the CRM or posted this particular Slack message. The honest answer is "it was running as Sarah's token" — because the workflow was wired up during a demo and no one ever moved it onto a service principal. The organisation cannot catalogue its non-human identities because they are hiding inside human ones, cannot rotate them without disrupting the humans they borrowed from, and cannot revoke them during an incident without locking out the human. The answer the specialist wants is "it was running as `svc-salesforce-sync-bot`, scope `records.write` on the `Leads` object, secret rotated 42 days ago".

## Sub-topic 1 — OAuth client credentials (service-principal / app-only)

The OAuth client-credentials grant is the standard for non-human identity on modern IdPs. The bot is registered as a first-class application, issued its own credential (a client secret or, better, a certificate), and authenticates as itself. The token carries application permissions rather than delegated permissions; no user is in the loop at run time; the bot is its own principal with its own audit trail. This contrasts with the on-behalf-of (delegated) flow, where a human signs in and the workflow operates with their token and their blast radius — the shape named in the second failure mode above.

Microsoft Entra ID is the worked example (Microsoft 365, Dynamics, Power Platform, Teams, and SharePoint all sit behind Entra). The registration flow has four steps. First, register an application in the Entra admin centre — the application object carries the bot's display name and owners. Second, create a client secret or (strongly preferred) upload a certificate; a certificate is harder to accidentally leak into a log line. Third, grant APPLICATION permissions, not delegated — delegated permissions run on behalf of a signed-in user and app-only permissions do not. Fourth, obtain admin consent; without it the permissions sit as "requested, not granted" and the token-acquisition call fails at run time.

The acquisition call in Python uses the MSAL library:

```python
from msal import ConfidentialClientApplication

app = ConfidentialClientApplication(
    client_id=CLIENT_ID,
    client_credential=CLIENT_SECRET,  # or a certificate dict
    authority=f"https://login.microsoftonline.com/{TENANT_ID}",
)

# Application-permission token acquisition uses the .default scope convention —
# the token carries whatever app permissions have been granted + consented to.
result = app.acquire_token_for_client(
    scopes=["https://graph.microsoft.com/.default"],
)

access_token = result["access_token"]
```
<!-- needs-research: confirm msal method name, import path, and the current `scopes=["https://graph.microsoft.com/.default"]` pattern at date of use -->

`acquire_token_for_client` is the app-only path; the delegated equivalents (`acquire_token_by_authorization_code`, `acquire_token_on_behalf_of`) are the ones the specialist is explicitly NOT using. The `/.default` scope pattern asks Entra to issue a token carrying every application permission granted to the registration — the actual permission set is controlled in the admin centre at registration time, not in code. The `client_credential` argument should be loaded from a vault (sub-topic 3), not hard-coded as it appears here for exposition.

Google Cloud and Okta expose parallel shapes. Google Cloud service accounts are first-class identities authenticated with a JSON key file (legacy, flagged in reviews) or workload identity federation (preferred, no long-lived key material). Okta service apps issue client credentials on an API services application. In all three IdPs the principle is identical: register the bot as its own principal, issue it its own credential, grant it application-level permissions, and never let it borrow a human's token.

## Sub-topic 2 — Scoped tokens and least-privilege scopes

Least-privilege scoping grants the bot the narrowest permission set that lets it finish its job, and no wider. The IdP's consent UX typically surfaces coarse-grained scopes first and buries the fine-grained alternatives; the engineer under time pressure clicks the coarse option because it demonstrably works. Downgrading a scope after production traffic lands against it is politically and operationally harder than choosing the narrow scope on day one. The table below shows the narrow-versus-broad shape across three Microsoft Graph scope families and Slack bot scopes — pick the narrowest row that still lets the workflow finish.

| Scope | What it allows | When appropriate | When TOO broad |
|---|---|---|---|
| `Mail.Send` | Send mail as any mailbox the app is entitled to | Workflow sends from a dedicated shared mailbox; no read access needed | If the bot only needs to send from one mailbox, pair with mailbox-level application access policy to narrow the entitlement further |
| `Mail.ReadWrite` | Read and write mail in any mailbox | Workflow drafts, reads inbox, modifies folders | When the workflow only sends — `Mail.Send` alone is the correct choice |
| `Mail.ReadWrite.Shared` | Read and write mail including shared mailboxes | Workflow operates across a set of shared mailboxes with explicit entitlement | When a single mailbox would do, or when read is not required |
| `Sites.Selected` | Act on only the SharePoint sites explicitly granted to the app | Workflow touches one or two named sites | Almost never too broad — this is the preferred SharePoint scope |
| `Sites.ReadWrite.All` | Read and write all SharePoint sites in the tenant | Rare; platform-tier work | Default — this scope is too broad for almost every workflow use case |
| `User.Read.All` | Read basic profile information for all users | Workflow enriches a per-user view with directory metadata | When the workflow only needs selected user attributes or a fixed cohort |
| `Directory.Read.All` | Read directory data (users, groups, directory roles) | Workflow walks group memberships or org structure | When `User.Read.All` would suffice — `Directory.Read.All` is a superset |
| Slack `chat:write` | Post messages as the bot user in channels it is in | Default workflow posting scope | Rarely too broad for workflow use |
| Slack `chat:write.customize` | Post messages with a customised username and avatar | When the bot must impersonate a service identity visually | When default bot identity is acceptable |
| Slack `admin.*` family | Workspace-wide administrative actions | Platform operations by `ai-infra-security` | Almost always too broad for a workflow specialist's bot |

<!-- needs-research: confirm current Microsoft Graph permission names and Sites.Selected consent-at-site-granularity model at date of use -->
<!-- needs-research: confirm current Slack bot scope roster at date of use -->

`Sites.Selected` is the most frequently misused SharePoint scope. The coarse-grained `Sites.ReadWrite.All` is the easy choice and the one most tutorials demonstrate; `Sites.Selected` requires a second step — a site-level grant that an owner performs on each site the app is entitled to — but it reduces the blast radius of a compromised bot credential from "the entire tenant's SharePoint" to "two sites a named owner consented to". The Google equivalent is service-account IAM bindings scoped to a single Drive folder or BigQuery dataset rather than project-wide roles; the Slack equivalent is adding the bot only to the channels it needs rather than to `#general`.

## Sub-topic 3 — Vault-backed secrets

The common anti-pattern the specialist will inherit is a client secret pasted into n8n's credential editor, Make's connection modal, Power Automate's environment variable pane, or a Zapier connection form. The secret now lives at rest inside the orchestration platform's own storage, visible to every engineer with edit rights, and legible to any export of the workflow definition. It is the wrong altitude for a production secret.

The pattern is to register the credential in a dedicated vault — HashiCorp Vault, AWS Secrets Manager, Azure Key Vault, GCP Secret Manager, Doppler, or 1Password Secrets Automation — and have the workflow fetch the secret at workflow-start into process memory, never persisting it to disk, never pasting it into a node field, never logging it.

```python
# HashiCorp Vault KV v2
import hvac

vault = hvac.Client(url=VAULT_ADDR, token=VAULT_TOKEN)
secret = vault.secrets.kv.v2.read_secret_version(
    path="workflows/salesforce-sync-bot/client-secret",
)
client_secret = secret["data"]["data"]["value"]

# — or —

# AWS Secrets Manager
import boto3

sm = boto3.client("secretsmanager")
response = sm.get_secret_value(
    SecretId="workflows/salesforce-sync-bot/client-secret",
)
client_secret = response["SecretString"]
```
<!-- needs-research: confirm hvac / boto3 method names and current KV v2 API shape at date of use -->

Three advantages accrue. Audit — the vault logs every read with a timestamp, caller identity, and source IP, so "which process fetched this secret at 03:04 UTC last Thursday" has an answer. Rotation — version pinning lets the specialist roll a new secret into a new version, flip the workflow's reference, and retire the old version without touching the IdP first. Revocation — the security partner can disable the vault binding on incident without needing the workflow owner in the room; the workflow fails closed on the next fetch rather than continuing to run with a stolen credential in process memory.

The gold standard is dynamic credentials — the vault MINTS a fresh short-lived credential at fetch time rather than reading back a static one. Vault's database-secrets engine issues per-request database users with a TTL measured in minutes; AWS STS `AssumeRole` issues temporary AWS credentials. The workflow never possesses long-lived credential material. Standing up a dynamic-credential path is platform-engineering work and `ai-infra-security` owns the build; the specialist CONSUMES the resulting short-lived credential at fetch time.

## Sub-topic 4 — Rotation cadence and break-glass

A secret that never rotates is a secret whose compromise is permanent. The specialist's rotation cadence is tiered by the sensitivity of the scopes the credential carries:

- 90 days — standard workflow bots. Narrow scopes, moderate blast radius, routine traffic. Most workflow credentials sit here.
- 30 days — high-privilege credentials. Write access to production systems, high-volume notification scopes (customer-visible Slack channels, outbound email, CRM record modification at scale), admin-adjacent SharePoint scopes.
- 7 days — restricted-data-adjacent credentials. Any bot whose scope touches customer PII, finance data, employee records, regulated-industry data, or any data set the chapter-03 policy card flagged as restricted.

The cadence is useless without a runbook, and the runbook is useless if it is not practised. The six-step rotation runbook is:

1. Generate the new client secret or certificate in the IdP. Do not delete the old one yet — until step 5, both are live and valid.
2. Store the new secret in the vault under a new version. Vaults that support versioning (HashiCorp Vault KV v2, AWS Secrets Manager version staging labels, Azure Key Vault secret versions) make this a non-disruptive write.
3. Flip the workflow's vault reference to the new version. If the vault supports semver-style version pinning, bump the pin; otherwise flip the `AWSCURRENT` label or equivalent.
4. Smoke-test the workflow against the [mod-108 chapter 05](../mod-108-workflow-observability-and-evaluation/05-goldset-eval.md) goldset to confirm the new credential works. This step is the most frequently skipped and the most frequently responsible for rotation-induced outages.
5. Revoke the old secret in the IdP. Only now is the rotation irreversible. If step 4 found a problem, back out before this step.
6. Audit-log the rotation — timestamp, operator identity, before-and-after secret version, pointer to the smoke-test result.

Break-glass is the path for when the credential is suspected compromised at 03:00 on a Sunday and has to come out of circulation RIGHT NOW. The specialist is not the operator; the security partner (`ai-infra-security` or the organisation's IR team) holds the revoke button and invokes it against the vault binding and the IdP registration in parallel, accepting the workflow failing closed as a planned outcome. The specialist's pre-incident job is two-fold: register the bot with the organisation's IR revocation group so the partner has authority and tooling to revoke without a specialist in the loop; and keep the on-call escalation number and IR runbook entry current so the partner can find both without paging the specialist first. A workflow whose break-glass path routes through the specialist's phone has a slower incident response than it should.

## Patterns for the four dominant orchestration platforms

n8n exposes credential helpers that resolve secrets against HashiCorp Vault and AWS Secrets Manager from the credential-store layer; self-hosted n8n additionally supports an external-secrets integration on the paid tier that lets a vault reference appear as a first-class credential. The specialist registers the bot credential in the vault, references it through the helper, and never pastes the client secret into a node field. The extra registration step is the price of keeping the secret out of the n8n database export. <!-- needs-research: confirm n8n external-secrets feature name and tier (self-hosted / cloud) at date of use -->

Make (formerly Integromat) stores credentials in connection objects that are platform-managed and do not natively surface a vault reference. The practical pattern is to register the client secret in the vault for audit and rotation bookkeeping, mint the Make connection from it once, and build rotation step 3 as "update the Make connection via the UI or API". The specialist accepts the extra manual step as the cost of a connection-based credential surface.

Power Automate and Copilot Studio integrate directly with Azure Key Vault via the Key Vault connector; the recommended pattern is service-principal-held secrets referenced from Key Vault rather than user-tied connections where the flow runs as the author's identity. The user-tied-connection anti-pattern is common because the designer UI pushes new makers toward it; the specialist re-registers the flow as a service principal with a Key Vault reference before it leaves development.

Zapier's managed-secrets surface is deliberately simplified and does not expose a mature external-vault integration — connections are platform-stored, rotation is manual, audit is limited to Zapier's own logs. Zapier is appropriate for low-privilege scopes (a webhook into a non-sensitive Slack channel) and inappropriate for anything touching restricted data or high-privilege scopes. Zapier's secret surface is the ceiling on the scopes the specialist can defend there.

## What this chapter does NOT cover

The specialist CONSUMES the vault; does not BUILD the vault. The following are platform-tier concerns that live with other roles:

- Platform-wide secret-management infrastructure selection — the choice of HashiCorp Vault vs AWS Secrets Manager vs Azure Key Vault vs GCP Secret Manager as the organisation's primary secrets substrate is `ai-infra-security`'s call. The specialist uses whichever the organisation has already standardised on.
- Cloud identity architecture — IdP selection (Entra vs Okta vs Google Workspace vs federated multi-IdP), federation design, SCIM provisioning, conditional-access policy — `ai-infra-security` territory. The specialist inherits the IdP.
- Dynamic-credential platform engineering — Vault database-secrets engine configuration, AWS IAM role trust policies, GCP workload identity federation trust boundaries — `ai-infra-security` plus platform engineering. The specialist consumes the resulting short-lived credential.
- Credential-abuse behavioural anomaly detection — "is this bot's token being used from an unusual IP range or at an unusual time of day" sits with the security operations centre and whatever UEBA tooling the organisation runs. The specialist feeds the service-principal identity into the SIEM but does not build the detection.

[Chapter 07](07-lane-boundaries-ai-risk-engineer-and-ai-infra-security.md) walks the handoff artefacts for conversations that escalate past this boundary.

## Chapter summary

- A workflow bot is a non-human identity and must be registered as its own principal — service principal / app-only credential, never a delegated token on a named human.
- Three failure modes justify the discipline: developer-key failure (bot dies when the engineer leaves), over-privileged-user failure (bot bug carries the human's full blast radius), and audit failure (no clean answer to "which service account did this").
- Microsoft Entra ID is the worked example: register an application, create a client secret or certificate, grant APPLICATION permissions, obtain admin consent, acquire tokens with `acquire_token_for_client` against `/.default`. Google service accounts and Okta service apps have parallel shapes.
- Least-privilege scoping: `Mail.Send` over `Mail.ReadWrite`, `Sites.Selected` over `Sites.ReadWrite.All`, `User.Read.All` over `Directory.Read.All`, Slack `chat:write` over `admin.*`. Downgrading later is harder than choosing narrow on day one.
- The client secret lives in a vault, not in the orchestration platform's UI. Three advantages: auditable reads, non-disruptive rotation via version pinning, revocation without the workflow owner in the room.
- Dynamic credentials (Vault database-secrets engine, STS `AssumeRole`, GCP service account impersonation) are the gold standard and `ai-infra-security` property; the specialist consumes the short-lived credential.
- Rotation cadence is tiered: 90 days default, 30 days high-privilege, 7 days restricted-data-adjacent. The six-step runbook — generate, vault, flip, smoke-test against the mod-108 goldset, revoke, audit-log — is useless unless practised.
- Break-glass is the security partner's path; the specialist's job is to register the bot with the IR revocation group and keep the on-call escalation entry current so the partner can revoke without paging the specialist first.
