# Exercise 04: Copilot Studio Agent Build Drill

*Effort: ~3-5 hours of hands-on tenant work. Output: a published (or test-channel) Copilot Studio agent plus a short README, a screenshot, and a DLP posture note.*

## Objective

Build a working Microsoft Copilot Studio agent that goes beyond out-of-the-box Generative Answers. You will author at least one explicit Topic, ground the agent on at least one Knowledge source, and wire in at least one Action or Plugin that reaches a backend system (via Power Automate or a direct connector). The point is to practice the three composable pieces an AI Workflow Specialist is expected to assemble on low-code platforms — authored conversation flow, grounded retrieval, and tool-calling — and to pair them with a written governance posture.

## Prerequisites

- Chapter 05 of this module (Microsoft Copilot Studio and Power Automate AI Builder) read and summarized.
- mod-101 chapter 05 reviewed for the governance gates (data classification, connector review, approval owners) you are expected to respect before publishing anything.
- A tenant you are allowed to build in. Options, in preference order:
  - An M365 Developer Program tenant provisioned to you. Eligibility is currently limited to Visual Studio Professional/Enterprise subscribers, ISV Success / MAICPP partners at eligible tiers, or Premier/Unified Support customers; the sandbox is short-lived (90 days) and must be renewed based on continued eligibility ([M365 Dev Program FAQ](https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq)).
  - Your employer's tenant, only if you have written approval to create an agent in a non-production environment.
  - A Copilot Studio trial tenant. The trial is currently extendable by 30 days and lets you create and test agents, but **trial licences cannot publish** — including to Teams — so you will need a paid Copilot Studio licence to complete the publish step ([Copilot Studio licensing & subscriptions](https://learn.microsoft.com/en-us/microsoft-copilot-studio/requirements-licensing-subscriptions)).
- Rights in that tenant to create a Copilot Studio agent and at least one Power Automate flow. If you cannot get those rights, stop and escalate; do not attempt to work around tenant policy.
- A notional use case picked from the canned list below (or one approved by your mentor):
  - HR benefits assistant grounded in a SharePoint site.
  - IT support assistant grounded in a knowledge-base site plus a Power Automate action that files a ServiceNow (or equivalent) ticket.
  - Internal policy Q&A agent grounded on internal docs, with an explicit human-escalation Topic.

> Naming note: Microsoft's product line here has moved from Power Virtual Agents to Copilot Studio; the current UI organises an agent around **Topics**, **Tools** (which has consolidated the older "Plugins" / "Actions" labels), **Knowledge**, and **generative/classic orchestration** ([Copilot Studio generative actions](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-generative-actions)). Use whatever names the UI shows you today and record them in your README.

## Deliverables

1. **The agent itself.** Published to a test channel (Teams is the typical target) or at least available in the Copilot Studio Test pane with a shareable link / screenshot. A production publish is not required.
2. **A 1-page README** (`README.md` in your exercise folder) that describes:
   - The Topic(s) you authored — name, trigger phrases, and what the Topic does.
   - The Knowledge source(s) you connected — type (SharePoint, public site, uploaded files, Dataverse, etc.), scope, and what the agent is allowed to answer from it.
   - The Action or Plugin you configured — what backend it calls, what inputs it needs from the user, and what it returns.
3. **A conversation screenshot** showing a single test conversation that exercises both (a) a Knowledge-grounded answer with a visible citation and (b) the Action/Plugin being invoked with a real-looking input and response.
4. **A DLP posture note** (half a page is fine) listing every connector your agent and its flow touch, and classifying each as business / non-business / blocked under your tenant's Data Loss Prevention policy. If your tenant has no DLP policy configured, state that explicitly and record the classification you *would* propose, with a one-line justification per connector.

## Steps

1. Pick one use case from the canned list and write a two-sentence scope statement: what the agent will and will not do. Capture one explicit out-of-scope item.
2. Provision or confirm access to your target environment in Power Platform admin. Note the environment name, region, and whether it is marked production or non-production. Authoring technically works in any environment that has a Dataverse database, but Microsoft currently recommends using a **non-default production environment** for agents you intend to deploy ([Copilot Studio environments first-run](https://learn.microsoft.com/en-us/microsoft-copilot-studio/environments-first-run-experience)).
3. Create a new agent in Copilot Studio using your scope statement as the description. Record the orchestration mode the UI defaults you into — new agents currently default to **generative orchestration**, toggled at **Settings → Generative AI → Orchestration** ([Copilot Studio generative actions](https://learn.microsoft.com/en-us/microsoft-copilot-studio/advanced-generative-actions)).
4. Connect your Knowledge source. Restrict its scope as tightly as the UI allows (specific site/library/folder, not the whole tenant). Write down what you restricted it to and why.
5. Author at least one Topic by hand — not just Generative Answers. Give it explicit trigger phrases, at least one question node, and a deterministic response path. This Topic should represent a flow where you do *not* want the model to improvise.
6. Build the Action or Plugin. If you are using Power Automate, create the flow first in a non-production environment, test it standalone with sample inputs, then register it as an Action in your agent. Define the input and output schema before you wire it up.
7. Test end-to-end in the Copilot Studio Test pane. Drive at least one conversation that hits the authored Topic, at least one that is answered from Knowledge (with citation visible), and at least one that triggers the Action.
8. Enumerate every connector in use (the agent's channel connector, the Knowledge connector, each connector inside your flow). Classify each under your tenant's DLP policy — or, if none exists, propose a classification and justify it.
9. Publish to your test channel (Teams is typical) or capture the Test pane screenshot that proves the full flow works. Do not publish to a production channel without the governance sign-off from mod-101 chapter 05.
10. Write the README and the DLP posture note. Link both from a short index file in your exercise folder so a reviewer can find everything in one click.

## Acceptance criteria

- At least one Topic is authored by hand with explicit trigger phrases and a deterministic path — relying solely on Generative Answers or generative orchestration does not count.
- At least one Knowledge source is connected, scoped narrowly, and visibly cited in at least one answer in the screenshot.
- At least one Action or Plugin is invoked in the recorded conversation, with inputs supplied by the user (or extracted from the conversation) and a real response rendered back.
- The DLP posture note lists every connector in scope and gives each a business / non-business / blocked classification, with either the tenant policy reference or a stated assumption.
- The README identifies the environment, the orchestration mode, and the scope statement (including the explicit out-of-scope item).
- The agent is reachable in at least a test channel or Test pane screenshot — the reviewer can see it running, not just configured.
- No production data was used unless explicitly cleared; if synthetic data was used, the README says so.

## Stretch goals

- Add a Topic that routes a specific intent (e.g., "I need to talk to a person," benefits escalation, security incident) to a human-escalation path. Document the hand-off target, SLA expectation, and what context the agent passes along.
- Add a Dataverse table and a second Power Automate flow that logs each conversation (timestamp, user, Topic hit, Action called, outcome) to that table. Capture a screenshot of a few logged rows.
- Add a second Knowledge source of a different type (e.g., uploaded files in addition to SharePoint) and write one paragraph on how you would decide, at author time, which source should answer which question.
- Turn on whatever conversation analytics the platform exposes — currently the Copilot Studio **Monitor** surface, which covers session outcomes (Resolved / Escalated / Abandoned), active users, user questions, knowledge-source and tool use, reactions, CSAT, and per-Topic performance ([Copilot Studio analytics overview](https://learn.microsoft.com/en-us/microsoft-copilot-studio/analytics-overview)) — and write a paragraph on which two metrics you would monitor weekly if this agent were in production.

## What good looks like

- A reviewer can read the README, look at the screenshot, and tell within a minute what the agent does, where it is grounded, and what it is allowed to call — without having to open the tenant.
- The DLP posture note reads like something a platform governance owner could actually sign off on: every connector accounted for, no hand-waving.
- The authored Topic is clearly doing work the model should not be improvising — a reader can point at it and say, "yes, that path needs to be deterministic."
