# Microsoft Copilot Studio and Power Automate AI Builder

If the organization you work in runs on Microsoft 365, the first low-code AI stack to evaluate is almost always the one that is already licensed and already governed. Copilot Studio is where you build conversational agents. Power Automate is where you orchestrate the business logic behind them. AI Builder is the model layer that plugs into both. And Microsoft Purview is the governance plane that quietly decides what any of it is allowed to do. This chapter walks the AI Workflow Specialist through all four, oriented around the build-and-ship decisions you will actually make.

If you have not already, skim [chapter 01](01-the-low-code-ai-orchestration-landscape.md) for how this stack sits in the broader landscape, and [chapter 07](07-build-vs-buy-against-enterprise-copilots.md) for how a Copilot Studio build decision interacts with the question of turning on M365 Copilot.

## Motivation: the tenant is already there

In a lot of enterprises, the mod-102 discovery you just ran lands on a workflow whose data lives in SharePoint, whose users live in Teams, and whose identity lives in Entra. In that world, standing up a new SaaS workflow platform means a new vendor review, a new SSO integration, a new data-residency conversation, and a new DLP posture. Copilot Studio and Power Automate inherit all of that from the tenant for free.

That does not make them the right answer for every workflow. The Microsoft stack is strongest when:

- the consumers of the workflow live in Teams or Outlook,
- the source-of-truth data sits in SharePoint, OneDrive, Dataverse, or a system reachable by a certified connector,
- the governance team is already comfortable with Purview policies,
- and the workflow pattern is "assistive" or "automation" (as defined in mod-102) rather than a fully autonomous multi-agent system.

When you are picking between platforms (see [chapter 01](01-the-low-code-ai-orchestration-landscape.md)), "the Microsoft tenant is already there and compliant" is a legitimate tiebreaker — one you should raise explicitly in your platform-selection memo rather than treating as a background assumption.

## The Copilot Studio agent abstraction

Copilot Studio (previously Power Virtual Agents, and you will still find PVA references in older runbooks) is Microsoft's low-code **conversational agent** builder. The core abstraction is an agent: a named conversational surface with a defined set of capabilities, a knowledge grounding, and a channel it is published to.

An agent in Copilot Studio is not a single LLM prompt. It is a composition of:

- **Topics** — authored conversation flows.
- **Knowledge** — grounding sources for generative answers.
- **Plugins / Actions** — ways to reach out to external systems.
- **Channels** — where users actually talk to the agent.
- **Generative orchestration** — the layer that decides, for any given user turn, whether to run a Topic, answer from Knowledge, or call an Action. Microsoft's current docs on [orchestrating agent behaviour with generative AI](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-generative-actions) use "generative orchestration" (vs "classic orchestration") as the setting name; the older "generative mode" / "boost" wording has mostly been retired.

Your job as the specialist is to configure these pieces. You are not writing the orchestration engine, and you are not fine-tuning the underlying model — that is firmly out-of-lane (see `agent-platform-engineer` for platform-level work, and `agentic-ai-engineer` or `applied-ai-engineer` for custom orchestration).

### Topics: structured conversation

A Topic is an intent-mapped conversation flow. You author a set of **trigger phrases** ("how much vacation do I have left", "check my PTO balance", "remaining leave days"), and an authored node graph that handles that intent: questions to ask, variables to collect, branches, and calls out to Actions.

Topics are where you encode the parts of the conversation that must be deterministic and auditable. If the workflow has a compliance-reviewed script — say, a benefits-enrolment confirmation — put it in a Topic. Do not let the generative layer paraphrase it.

Trigger phrases are matched by the platform's intent model; you do not have to enumerate every variation. Keep trigger phrases focused on the intent, not the entities. "How much vacation do I have left" is a trigger phrase; "15" is a variable the Topic collects.

### Knowledge: generative answers with grounding

For the long tail of utterances that are not worth authoring a Topic for, Copilot Studio can generate answers grounded in a set of **Knowledge sources**. Supported sources typically include:

- SharePoint sites and OneDrive for Business,
- public websites (where allowed by policy),
- Dataverse tables (with reasoning over text / file columns),
- documents uploaded directly to the agent,
- Microsoft Fabric (via Fabric IQ), and
- enterprise systems such as Salesforce, ServiceNow, and Azure SQL reached through Microsoft Graph connectors and Power Platform connectors. See the current [Copilot Studio knowledge sources summary](https://learn.microsoft.com/en-us/microsoft-copilot-studio/knowledge-copilot-studio) for the authoritative, up-to-date list.

When a user utterance does not match a Topic trigger (or matches weakly), the generative layer retrieves from the configured Knowledge sources and composes an answer with citations. This is RAG as a managed capability — you do not operate the retriever or the embeddings pipeline. That is a positive: less code to own. It is also a limit: when the retrieval quality is wrong, you tune it by shaping the Knowledge sources (scoping a SharePoint site, excluding folders, uploading a cleaner document) rather than by rewriting a retriever. Deeper RAG design is covered in mod-106.

### Plugins and Actions: reaching the backend

The extensibility layer is where your agent stops being a chatbot and starts doing work. Copilot Studio has recently rebranded this surface as **Tools** (what older docs called "Actions"), grouped alongside **Skills** (reusable task instructions) and **Agents** (higher-order orchestrators). The practical shapes you will still assemble are:

- **Connector-based tools** — direct calls to Microsoft and third-party connectors (the same catalogue Power Automate uses).
- **Power Automate flows as tools** — a cloud flow exposed to the agent, with inputs and outputs typed so the orchestrator can call it.
- **Prompt tools** — an AI Builder prompt callable as a step.
- **MCP and API plugins** — including Microsoft 365 Copilot plugins and Dataverse-defined actions. Expect the exact naming to continue shifting; the [Copilot Studio tools / plugin overview](https://learn.microsoft.com/en-us/microsoft-365/copilot/extensibility/overview-plugins) is the authoritative source.

Authentication for these actions is a decision you make once and reuse. Connections can be made on behalf of the end user (so the HRIS call runs as the asking employee) or with a service-account identity. The former preserves per-user authorization in the downstream system; the latter simplifies setup but pushes the authorization decision into your flow. Mark this clearly in your design doc — security review will ask.

### Channels: match the surface to the consumer

Copilot Studio publishes to multiple channels: Microsoft Teams, a hosted web chat, embeddable iframe, M365 Copilot (as an extension), and various messaging channels. The specialist's job here is boring but important: pick the channel that matches the consumer surface identified in your mod-102 intake. If the user story is "an HR benefits assistant for employees", Teams is almost always the right first channel because that is where employees already are. A separate web portal usually loses to Teams on adoption.

You can publish to multiple channels, but each adds authentication and UX tuning work. Start with one and add more once the workflow is actually in use.

## Power Automate cloud flows

Where Copilot Studio owns the conversation, Power Automate owns the workflow. A cloud flow is the orchestration unit: a trigger plus a sequence of actions with control flow.

Triggers come in three shapes:

- **Automated** — something happens in a connected system ("a new row is added in Dataverse", "an email arrives").
- **Instant** — the flow is explicitly invoked (by a user from a button, from a Copilot Studio action, or via HTTP).
- **Scheduled** — cron-style recurrence.

Actions chain together connector calls, data transforms, loops (`Apply to each`), conditions, switches, and `Scope` containers that let you group work and attach error handlers (`Configure run after`). Variables are explicit and typed. Flow data is passed between actions using the expression language — which is the point where a lot of specialists start wanting a real programming language. That tension is a signal: if you find yourself needing nested loops with mutable state and non-trivial error handling, it is worth re-reading [chapter 01](01-the-low-code-ai-orchestration-landscape.md) and asking whether this workflow has outgrown the low-code lane.

### Connectors

The connector catalogue is the real reason Power Automate wins platform bake-offs inside Microsoft shops. There are hundreds of certified connectors — SaaS systems, databases, protocol-level connectors like HTTP, and Microsoft-first connectors for SharePoint, Dataverse, Teams, Outlook, and so on. Each connector has:

- a **licence implication** — standard connectors (SharePoint, Outlook, Teams, and other Microsoft-first endpoints) are included with most Microsoft 365 / Dynamics 365 licences, while premium connectors (Salesforce, SAP, Oracle, ServiceNow, SQL Server, HTTP, custom APIs) require a Power Automate Premium per-user plan or a per-flow Process licence; confirm current [Power Automate licence types](https://learn.microsoft.com/en-us/power-platform/admin/power-automate-licensing/types) against Microsoft's docs before costing,
- a **DLP classification** — assigned by your tenant's Purview policies (more below),
- and an **authentication model** — the connection the flow runs under.

Before you design a flow, know which connectors you will use, know their licence class, and know their DLP class. "This flow was blocked at publish time because it crosses DLP groups" is a familiar failure mode when the specialist skipped this step.

### AI Builder and the GPT prompt action

AI Builder is the AI capabilities layer inside Power Platform. For this role, the single most important AI Builder action is **Run a prompt** (renamed from the earlier "Create text with GPT using a prompt" in 2025 — older material still references the old name) — which lets you drop a prompt authored in the Prompt Builder experience into a flow as a step. See Microsoft's docs on [using your prompt in Power Automate](https://learn.microsoft.com/en-us/ai-builder/use-a-custom-prompt-in-flow).

The pattern is: previous actions produce structured data (a row from a database, a payload from an HTTP call, text extracted from a document); the prompt action takes that data as input, runs a defined prompt, and emits text (or JSON if you prompt for it). You iterate on the prompt in the Prompt Builder-style authoring experience and then reuse it across flows. Prompt engineering for this shape is covered in depth in mod-105.

Beyond the prompt action, AI Builder offers:

- **Form processing** — extract fields from structured forms,
- **Document extraction** — extract text and tables from unstructured documents,
- **Classification and sentiment** — for text.

These are useful building blocks when the workflow has a document-heavy intake. You usually chain form processing or document extraction into a GPT prompt action for summarization or decisioning.

### Flow checker, run history, and admin

Power Automate gives you three operational tools you will use daily:

- **Flow checker** — static validation at design time (missing connections, misconfigured actions, likely runtime errors).
- **Run history** — per-execution trace of inputs, outputs, and errors for every action. This is your first-line debugging surface.
- **Power Platform Admin Center** — tenant-level view: environments, DLP policies, capacity, analytics. You will not own this, but you will read from it and file tickets against it.

Observability patterns for low-code workflows are covered more fully in mod-108; the short version is that run history gets you most of the way for day-one triage and you augment it with Dataverse or Application Insights logging for anything production-grade.

## Governance: Purview DLP for AI

The governance layer is where a lot of Copilot Studio and Power Automate builds die quietly in review, so treat this as a design-time concern, not a pre-launch one.

Microsoft Purview Data Loss Prevention (DLP) policies classify every connector in the tenant into one of three buckets: **Business**, **Non-business**, and **Blocked** (see Microsoft's [connector classification docs](https://learn.microsoft.com/en-us/power-platform/admin/dlp-connector-classification)). The tenant admin chooses the classification per connector per environment. A flow or agent that uses connectors from both Business and Non-business groups is **blocked** — it will not save, publish, or run. Note that Microsoft began rolling out **Advanced Connector Policies** (reaching GA in June 2026) as a stricter allowlist-based alternative to the classic three-bucket model; some tenants will have both layers active at the same time.

On top of the classic DLP model, Microsoft has layered AI-specific governance:

- **Data Security Posture Management (DSPM) for AI** — tenant-level visibility and policy surfaces aimed at Copilot and Copilot Studio behaviour, including prompt and response inspection, oversharing detection, and risk reporting. Microsoft merged the previously separate DSPM and DSPM for AI experiences into a single unified **DSPM** solution in 2026 (worldwide GA by around April–May 2026); the classic variants are being retired. See Microsoft Purview's [DSPM for AI docs](https://learn.microsoft.com/en-us/purview/ai-m365-copilot) for the current scope.
- **Copilot-specific Purview policies** — policies that govern what Copilot agents can access, log, and share.

The specialist's deployment lane is to **build on the compliant side of the policy**. Concretely:

- Before you design, check which DLP group each of your planned connectors is in.
- If your workflow genuinely needs connectors from two different groups, stop designing and have the governance-gate conversation. You will not solve this at implementation time; see mod-109 for the governance depth and the process for proposing a policy change.
- If your workflow uses Knowledge sources, confirm the sources are in scope for the agent's intended audience. Oversharing is the single most common DSPM finding.
- Log the design decision — "this agent uses only Business-group connectors, Knowledge is restricted to the HR-benefits SharePoint site" — in the artefact you take into mod-110 for deployment.

Picking the right **environment** (dev / test / prod, and geography) is the other half of this conversation. Environments are the unit of DLP policy scope, licensing, and data residency. You will usually inherit this from your admin team, but confirm it.

## Worked example: HR benefits assistant

Let us walk a concrete build end-to-end, sticking to the specialist's lane.

The ask, from mod-102 discovery, is: employees want a Teams-native assistant that can answer benefits questions ("what does my dental plan cover?", "when is open enrolment?") and can also tell them their current PTO balance.

Shape: an **assistive** workflow with one **automation** step (the PTO balance call). Pattern-matched from mod-102 vocabulary.

**The agent (Copilot Studio):**

- One agent, named "HR Benefits Assistant", deployed to the Teams channel.
- **Knowledge**: the `HR / Benefits` SharePoint site, scoped to the policy-documents library. The site is already permissioned to all employees, so oversharing risk is low — but confirm with the HR data owner anyway.
- **Topics**: a single authored Topic for "check PTO balance" with trigger phrases covering common phrasings. The Topic collects nothing from the user (the identity comes from the Teams context), calls an Action, and renders the response.
- **Generative answers**: on, for any utterance that is not the PTO Topic. Grounded only in the Knowledge source above. This handles the long tail of benefits questions without authoring a Topic per question.

**The PTO Action (Power Automate):**

- Instant cloud flow, triggered by the Copilot Studio agent, with the user's UPN (user principal name) as input.
- Action 1: HTTP connector call against the HRIS REST API, authenticated with a service identity, passing the UPN.
- Action 2: AI Builder GPT prompt action. Input: the JSON payload from the HRIS. Prompt: "Given this PTO payload, write a one-sentence friendly answer stating remaining balance and next accrual date. Do not invent fields." Output: a short text string.
- Return the text string to the agent, which renders it in Teams.

**The logging flow (Power Automate):**

- Automated flow, triggered when the agent emits a conversation event, writing a sanitized record to a Dataverse table. You will use this later for the evaluation pipelines in mod-108.

**DLP posture:**

- HRIS HTTP connector — Business group.
- SharePoint — Business group.
- Dataverse — Business group.
- Teams — Business group.
- A hypothetical public-web connector (e.g., a generic HTTP call to an unapproved external service) — Blocked. Do not design toward this.

All connectors are in the same group. The flow saves, publishes, and runs. If your organization had HRIS in Business and SharePoint in Non-business, this exact design would be blocked, and the right next step would be a governance ticket, not a workaround.

## The lane, again

Configuring Topics, Knowledge, Plugins, Power Automate flows, and AI Builder prompts for this build is squarely in-role for the AI Workflow Specialist. Deciding which Topic should be authored vs. handled generatively is a specialist judgement call. Designing the prompt in the GPT action is specialist work (and the subject of mod-105 and mod-107).

Out-of-lane:

- Building a new Dataverse schema from scratch for this agent — that is platform work; involve `agent-platform-engineer` or a Microsoft-partner engagement.
- Writing a custom connector in code against an internal API that has no existing connector — this spans into `applied-ai-engineer` or platform engineering. You can request one; you should not be the person coding it.
- Changing tenant-wide DLP policies to make your build work — that is a governance decision, escalated through mod-109 channels, not a specialist action.
- Running the workflow fully autonomously with multi-step tool-planning behaviour — once the orchestration gets that deep, you are into `agentic-ai-engineer` territory, usually on a different stack.

## Chapter summary

- Copilot Studio builds conversational agents from Topics (authored flows), Knowledge (grounding), Plugins / Actions (backend reach), and Channels (where users talk to it); a generative orchestration layer ties them together.
- Power Automate owns the orchestration: triggers plus actions, with a large connector catalogue and explicit control flow.
- AI Builder is the AI-capability layer; the GPT prompt action is the pattern you will use most often as an in-flow LLM step, with form and document processing as adjacent building blocks.
- Microsoft Purview DLP classifies connectors into groups (Business / Non-business / Blocked) and will block any flow or agent that crosses them; AI-specific governance surfaces like DSPM for AI add policy and visibility on top.
- The specialist designs **inside** the compliance envelope: check DLP classifications and Knowledge-source scoping before you design, not after you build.
- Channel choice should match the consumer surface identified in mod-102 — start with one channel, usually Teams for internal workflows.
- Publishing the HR-benefits worked example end-to-end — Topics, Knowledge, a Power Automate action with an AI Builder GPT prompt, logging, and a clean DLP posture — is a representative scope for a single-function build.
- When the workflow outgrows the low-code lane (custom connectors, bespoke schemas, agentic multi-step planning, tenant policy changes), hand off to `agent-platform-engineer`, `applied-ai-engineer`, or `agentic-ai-engineer` rather than forcing it.
