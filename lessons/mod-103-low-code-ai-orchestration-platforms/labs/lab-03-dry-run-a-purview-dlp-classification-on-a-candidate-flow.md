# Lab 03 — Dry-run a Purview DLP classification on a candidate flow

**Estimated effort:** 60 minutes · **Output:** one completed DLP posture note for a hypothetical Power Automate flow, with every connector classified, every cross-group block identified, and a one-paragraph proposal for what the governance conversation looks like when a block is unavoidable

## Objective

Chapter 05 is explicit that Purview DLP is a design-time concern, not a pre-launch one — "a lot of Copilot Studio and Power Automate builds die quietly in review" because the specialist did not check which DLP group each connector was in before wiring. This lab gets you the muscle to do that check on paper, for a representative flow, before exercise 05 asks you to build one in a tenant and record the posture for real.

You are practising the *classification walk* and the *cross-group block check* — the two activities that distinguish a specialist who ships Power Automate flows that save and publish from a specialist who writes a flow the editor silently refuses to run.

## Why "dry-run" rather than "do it in a real tenant"

Three reasons this lab is pencil-and-paper rather than tenant-and-flow:

1. **Tenant access is uneven.** A learner between jobs, a learner whose employer has no sandbox tenant, and a learner whose Microsoft Developer Program tenant is in a flaky week should all be able to reach the same checkpoint. Chapter 05's governance insight does not depend on having a live tenant to classify connectors in.
2. **The reasoning is the hard part, not the clicking.** The failure mode chapter 05 is trying to prevent is "specialist skipped the classification step and the flow blocked at publish time." Doing the classification walk *without* a tenant, and then running exercise 05 against a real tenant, surfaces the reasoning as the primary skill and the UI as the trivial second step.
3. **Advanced Connector Policies add a second surface.** Chapter 05 notes that Microsoft rolled out Advanced Connector Policies to GA in June 2026 as a stricter allowlist alternative to the three-bucket model, with some tenants running both layers. Working through both on paper here is faster than discovering mid-build that the tenant you have access to uses one, the other, or both.

## Prerequisites

- Chapter 05 read at least once; specifically the "Governance: Purview DLP for AI" section and the HR-benefits worked example.
- The `templates/mod-103-dlp-posture.md` blank from mod-103 lab 01 scaffolded in your desk repo.
- `mod-103/05-ms-copilot/` folder exists.
- Access to Microsoft's current public docs for connector classification — you will not build in the tenant but you *will* cite the docs for which group each connector lives in by default. Open the [connector classification docs](https://learn.microsoft.com/en-us/power-platform/admin/dlp-connector-classification) page in a browser tab.

## The hypothetical flow

Pick exactly one — do not do two. The classification walk must be anchored on a *specific* flow or the reasoning becomes abstract.

### Option A — Order-reconciliation assistant

An instant cloud flow, triggered from a Copilot Studio agent, that:

1. **Reads** an order from Dataverse (by order ID the user supplies).
2. **Reads** the matching invoice PDF from SharePoint and extracts totals via AI Builder Document Processing.
3. **Runs** an AI Builder GPT prompt action that compares the order and the invoice and drafts a note.
4. **Posts** the drafted note to a Teams channel.
5. **Writes** an audit row to a second Dataverse table.

### Option B — Expense-receipt triage

An automated cloud flow, triggered by a new email in Outlook with a receipt attachment, that:

1. **Extracts** fields from the attachment via AI Builder Form Processing.
2. **Calls out** to an external foreign-exchange rate API via an HTTP Request connector.
3. **Runs** an AI Builder GPT prompt action that categorises the expense.
4. **Creates** a draft row in SharePoint (an expenses list).
5. **Posts** a Teams message summarising the receipt.

### Option C — External lead-enrichment

An instant cloud flow, triggered when a sales rep selects a lead in Dynamics 365, that:

1. **Reads** the lead from Dataverse.
2. **Enriches** via an HTTP Request connector pointed at a third-party enrichment service that is not on the tenant's standard-connector list.
3. **Posts** the enriched record back to Dataverse.
4. **Shares** a one-line summary to a public Twitter / X account via the social-media connector.
5. **Writes** an audit row to Dataverse.

(Option C is deliberately shaped to produce a cross-group block. If you want the "unblocked" experience, pick A or B first and come back to C as a stretch.)

## Steps

### 1. Fix the hypothetical flow on paper

Write the trigger, the five actions in order, and every connector used, in `mod-103/05-ms-copilot/lab-03-dry-run-{A|B|C}.md`:

```bash
cd ~/desk/workflow-specialist-desk
cp templates/mod-103-dlp-posture.md \
   mod-103/05-ms-copilot/lab-03-dry-run.md
```

Open the copy and fill the header — tenant `lab-fake-tenant`, environment `lab-dry-run`, DLP policy in force `classic three-bucket (Business / Non-business / Blocked)`, author (you), today's date.

**Expected output.** `ls -1 mod-103/05-ms-copilot/lab-03-dry-run.md` returns the file. The header reads with your name and today's date.

### 2. Enumerate every connector the flow uses

Fill the **Connector inventory** table in the template. One row per connector reference *across every step* — miss a connector and the posture note is wrong.

For Option A the rows are:

| # | Connector | Used by |
|---|---|---|
| 1 | Microsoft Dataverse | step 1 (read order), step 5 (write audit) |
| 2 | SharePoint | step 2 (read invoice PDF) |
| 3 | AI Builder — Document Processing | step 2 (extract totals) |
| 4 | AI Builder — Run a prompt / GPT prompt action | step 3 (draft note) |
| 5 | Microsoft Teams | step 4 (post note) |

For Option B, the rows include Outlook (Office 365), AI Builder Form Processing, HTTP (to the FX API), AI Builder GPT, SharePoint, Teams.

For Option C, the rows include Dataverse, HTTP (to the unapproved third-party enrichment service), and the social-media connector (Twitter / X).

Add every connector your option uses. Leave the DLP-group columns empty for now.

**Expected output.** Your table has one row per distinct connector reference, with the "Used by" column pointing back to the step number.

### 3. Classify each connector under the classic three-bucket policy

For each connector, decide which group — **Business**, **Non-business**, or **Blocked** — the tenant would almost certainly place it in by default, based on Microsoft's own [connector classification docs](https://learn.microsoft.com/en-us/power-platform/admin/dlp-connector-classification) and chapter 05's HR-benefits worked example.

Fill the **Current DLP group** column. Where a connector is not a Microsoft-first endpoint and could plausibly go either way, write your best guess in **Current DLP group** and record the reasoning one-liner in **Justification**. For example:

- Dataverse → Business (Microsoft-first, tenant-core).
- SharePoint → Business.
- AI Builder actions → Business (first-party Power Platform).
- Microsoft Teams → Business.
- Outlook (Office 365) → Business.
- HTTP (to an approved service your org has vetted) → Business.
- HTTP (to an unapproved third-party service) → Non-business or Blocked, depending on the tenant's posture.
- Twitter / X social-media connector → Non-business or Blocked.

Where you are not sure of the default classification, leave a `<!-- needs-research: -->` marker, as mod-103 chapter 06 recommends; you do not get to invent facts in a governance posture.

**Expected output.** Every row has a classification or a `needs-research` marker. No row is blank.

### 4. Run the cross-group check

Walk the inventory and verify: does *any* step reference connectors from **both** the Business and Non-business groups?

- Option A: no — every connector should classify Business. **The flow saves, publishes, and runs.**
- Option B: borderline — if the FX HTTP connector classifies as Business (approved endpoint), no block; if Non-business, you have a cross-group block.
- Option C: yes — the HTTP connector to an unapproved service and the social-media connector are Non-business or Blocked, and they sit in the same flow as Dataverse. **The flow will not save, publish, or run.**

Mark the cross-group check boxes in the template accordingly:

- [ ] No single flow uses connectors from both Business and Non-business groups.
- [ ] No Blocked connector is referenced anywhere.

**Expected output.** For Option A, both boxes check. For Option C, neither does — and you can point at specific rows of the inventory and say which pairing causes the block.

### 5. Draft the remediation paragraph (Option C only — skip for A and B)

Chapter 05 is explicit: *if your workflow genuinely needs connectors from two different groups, stop designing and have the governance-gate conversation. You will not solve this at implementation time.* Append a short remediation paragraph to the lab file, below the template's content:

```markdown
## Remediation path for the cross-group block

- **Block identified:** the flow references `HTTP (unapproved third-party)` (Non-business / Blocked under tenant default policy) alongside `Microsoft Dataverse` (Business). The classic three-bucket DLP policy blocks any flow that spans groups — save, publish, and run will all fail.
- **The specialist's lane is NOT to find an implementation workaround.** Using a Dataverse intermediary to launder data between groups does not pass governance; the tenant admin will see the HTTP connector referenced and the block will stick.
- **The right next step:** raise a governance-gate conversation (`mod-109`). The conversation inputs are:
  - Which specific external service needs to be reached and why.
  - Who owns that service inside the organisation (is it a sanctioned vendor?).
  - The data classes that would cross the boundary (what the HTTP connector would send and receive).
  - Whether an alternative design keeps the data inside Business-group connectors (for example, an internal service that proxies the external call and is itself approved).
- **What goes on the specialist's desk while the governance conversation runs:** a one-pager with the above four fields, routed to the data owner and the tenant DLP admin. The specialist does not change tenant policy; the specialist frames the decision.
```

### 6. Walk the Advanced Connector Policies layer

Chapter 05 notes that Advanced Connector Policies reached GA in June 2026 as a stricter allowlist-based alternative, with some tenants running both the classic three-bucket model *and* the Advanced layer. On your dry-run flow, answer in one paragraph per option:

- Under an **allowlist** model where the tenant admin has pre-approved a specific list of connectors (and only those connectors are permitted in any flow), which of the connectors in your inventory would need to be on the allowlist for the flow to run?
- Which would you *expect* to already be on the allowlist by default (Microsoft-first endpoints: Dataverse, SharePoint, Teams, Outlook, the AI Builder actions)?
- Which would require a specific admin decision to add (every HTTP-to-external connector; every social-media connector; any niche SaaS connector)?

Record this walk under a new subheading `## Allowlist-layer walk` in your lab file.

**Expected output.** A paragraph per option that names the specific allowlist additions the flow would need, cited by row number.

### 7. Add the Knowledge-oversharing check (if your option has a Copilot Studio agent in front of the flow)

Options A and B are plausibly fronted by a Copilot Studio agent (A's trigger says so explicitly; B is less obvious). Fill the **Knowledge-source oversharing check** section of the template:

- If the agent has a Knowledge source, scope it to the narrowest SharePoint site / library / folder that still answers the questions in scope.
- Name the audience.
- Confirm each Knowledge source is permissioned for that audience and no broader.

Chapter 05 is explicit that oversharing is "the single most common DSPM finding" — do the walk even on a dry-run, because it is a habit you want in place before exercise 04.

**Expected output.** The Knowledge-oversharing section is filled with the agent's audience named and a specific scope decision recorded.

### 8. Commit the lab artefact

```bash
git add mod-103/05-ms-copilot/lab-03-dry-run.md
git commit -m "Dry-run DLP classification for mod-103 lab 03 (option {A|B|C})"
```

**Expected output.** `git log --oneline` shows the commit on top of your mod-103 lab 01 commits.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `mod-103/05-ms-copilot/lab-03-dry-run.md` is committed on `main`.
- [ ] Every connector the hypothetical flow references appears as a row in the inventory with a DLP classification or a `needs-research` marker — no blanks.
- [ ] The cross-group check is explicit: the two checkboxes are either both ticked (clean posture) or both not ticked (block identified, with rows cited).
- [ ] For Option C (or any option where a block is identified), the remediation paragraph points at the governance-gate conversation (`mod-109`) rather than at an implementation workaround.
- [ ] The Advanced Connector Policies walk is present and names specific allowlist additions.
- [ ] You can state, in one sentence, chapter 05's rule for cross-group flows: *the flow will not save, publish, or run; the specialist's lane is to design inside the compliance envelope, not around it.*

If any check fails, re-run the step that produces it. A DLP posture note that classifies some connectors and leaves others blank is not a posture — it is an invitation for the auditor to find the row you missed.

## Where this lab fits

- **Feeds** exercise 04 (Copilot Studio agent build drill) and exercise 05 (Power Automate AI Builder cloud flow drill) — both exercises require a DLP posture note as a deliverable, and this lab is where you get the classification walk right before you have a tenant to blame.
- **Does not duplicate** exercise 04 or exercise 05. The exercises build a real agent / flow in a tenant and classify the connectors the build actually uses; this lab classifies connectors on paper for a hypothetical flow, so the *reasoning* is practised independently of tenant access.
- **Links forward to** `mod-109` (workflow guardrails and data governance), where the "governance-gate conversation" the remediation paragraph names becomes a full-blown governance walk, and to `mod-110`, where DLP changes become part of a deployment plan rather than an improvisation at publish time.

## Stretch (optional)

- **Re-do the classification for a non-Microsoft tenant.** If you have access to a Google Workspace organisation or a Salesforce org, pick an analogous workflow and classify its connectors under that platform's governance model (Workspace: admin-level allowlists; Salesforce: permission sets, sharing rules, Agentforce topics). Note where chapter 05's three-bucket shape maps across and where it does not.
- **Draft the governance-gate one-pager.** For Option C, write the full one-pager that a specialist would send to the tenant DLP admin — four fields filled in with specific example values. Save it next to the lab file as `lab-03-dry-run-governance-handoff.md`.
- **Model the DSPM for AI side.** For whichever option you ran, write a two-paragraph note on what DSPM for AI (unified) would log about this flow: which prompts and responses would be inspected, which oversharing detections would fire, what the risk reporting would show. Chapter 05 is explicit that DSPM was unified in 2026 — cite your source.
- **Run the same walk against a flow that uses the AI Builder GPT prompt action's model-grounding features.** Does the choice of grounding (web, enterprise data via Microsoft 365 connector, user-selected) change the classification? Record which rows in the inventory would shift.
