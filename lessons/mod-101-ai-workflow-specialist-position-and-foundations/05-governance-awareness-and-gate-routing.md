# Governance awareness and gate routing

An AI Workflow Specialist is not a governance owner. An `ai-risk-engineer`, an `ai-governance-analyst`, legal counsel, and internal audit own that scope. But you are the person who first sees a workflow brief — before it reaches any governance function — and you are the person who sends it down the right governance lane. If you do not recognise that a brief triggers a governance gate, the workflow either ships without one (compliance risk) or sits for weeks while the wrong reviewer is pinged (velocity cost).

The goal of this chapter is *awareness* depth: enough to recognise the trigger and route the gate, not enough to be the reviewer.

## Motivation: the four things you have to notice

By 2026-12, four external frameworks matter for an AI Workflow Specialist to recognise:

1. [**NIST AI Risk Management Framework 1.0** (NIST AI 100-1)](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf), with the [Generative AI Profile (NIST AI 600-1)](https://airc.nist.gov/AI_RMF_Knowledge_Base/AI_RMF/Uses/GenAI-Profile) — voluntary in the U.S., widely adopted as internal policy.
2. [**ISO/IEC 42001:2023**](https://www.iso.org/standard/81230.html) — AI Management System standard. Certifiable; many enterprises target it the way they target ISO 27001.
3. [**EU AI Act (Regulation 2024/1689)**](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) — specifically **Article 14** (human oversight) and **Article 50** (transparency obligations for certain AI systems).
4. [**OWASP Top 10 for Large Language Model Applications**](https://owasp.org/www-project-top-10-for-large-language-model-applications/) — community-owned list of the most consequential LLM-specific security risks.

You should be able to name each framework, identify what kind of workflow trigger lands it on the radar, and route it to the right owner.

## NIST AI RMF 1.0: the language of AI risk

NIST AI RMF 1.0 is the framework U.S. federal agencies and many enterprises use to speak about AI risk. It is voluntary and non-prescriptive.

**Core structure.** The RMF names four functions that an organisation performs over the life of an AI system:

| Function | What it asks | When an AI Workflow Specialist encounters it |
|---|---|---|
| **Govern** | Policies, accountability, culture, processes | Every workflow is logged in an inventory governed by this function. |
| **Map** | Context, scope, impact assessment | When you fill in a workflow brief: what does it do, for whom, with what data, where does it fail? |
| **Measure** | Analysis, evaluation, tracking | Observability, evaluation, incident tracking — lands in the workflow runbook. |
| **Manage** | Allocate resources to respond to risk | Decisions about kill-switches, human oversight, rollback. |

**The Generative AI Profile (NIST AI 600-1)** augments the RMF with 12 GenAI-specific risks (confabulation, dangerous content, data privacy, environmental, harmful bias, human-AI configuration, information integrity, information security, intellectual property, obscene degrading non-consensual content, toxicity, value chain and component integration). Read the list once; you will see each one show up in workflow reviews.

**What triggers an RMF touchpoint in a workflow brief.**

- The workflow produces content that will be read by a human and acted on. → *Map* and *Measure* responsibilities activate.
- The workflow makes a decision that affects a person (accept, reject, prioritise, escalate). → *Govern* and *Manage* responsibilities activate.
- The workflow uses a third-party model or a third-party data source. → *Value chain and component integration* risk activates.

**Route to:** `ai-governance-analyst` (for the inventory and crosswalk paperwork) and `ai-risk-engineer` (for the risk register entry).

## ISO/IEC 42001:2023: a management-system standard

ISO/IEC 42001 is the first certifiable management-system standard specifically for AI. It follows the familiar ISO structure (Plan–Do–Check–Act, context, leadership, support, operation, performance evaluation, improvement) and names an **AI Management System (AIMS)**.

**What this means for a specialist.** When your enterprise is pursuing or maintains ISO/IEC 42001 certification, your workflows become AI systems *in scope* of the AIMS. Practically:

- Each workflow is a documented AI system with a defined purpose, risk level, and oversight model.
- You will be asked to supply evidence: design records, review approvals, change records, incident records.
- Internal audit will sample workflows for compliance.

**What triggers an ISO/IEC 42001 touchpoint.**

- The company is certified (or seeking certification) under ISO/IEC 42001. → every production workflow is in scope.
- A workflow processes personal data, makes consequential decisions, or operates in a regulated domain. → expect elevated documentation and oversight requirements.

**Route to:** the AIMS owner (often a Chief AI Risk Officer or equivalent), `ai-governance-analyst` for the system-level documentation, and internal audit for sampling.

## EU AI Act — Articles 14 and 50

The EU AI Act (Regulation 2024/1689) is the first horizontal AI regulation in a major jurisdiction. It takes effect in stages and categorises AI systems by risk (minimal, limited, high, unacceptable). The specialist does not categorise systems — a legal reviewer does — but you need to recognise two articles that trigger specialist-visible obligations.

### Article 14 — Human oversight (high-risk systems)

For AI systems categorised as high-risk under the Act, providers must design them so that they can be *effectively overseen by natural persons* during the period in which they are in use. Article 14 enumerates measures the provider must enable — the ability to understand the system's capacities and limitations, to monitor its operation, to avoid over-reliance (automation bias), to intervene, and to use a stop button or similar procedure.

**What this means for a specialist.** If a workflow is deemed high-risk by legal review, Article 14 is your design specification for the human-in-the-loop step. That means:

- A reviewer screen that surfaces the model's output, inputs, and confidence.
- A documented set of actions the reviewer can take (approve, reject, edit, escalate).
- A kill-switch (stop button) that halts the workflow mid-run.
- Training records demonstrating reviewers understand the system's limits.

**What triggers Article 14 awareness.**

- The workflow is used in a domain enumerated in the Act's Annex III (employment / HR, education, essential services, law enforcement, migration, administration of justice and democratic processes, biometric categorisation, critical infrastructure, etc.) and the workflow will be deployed in the EU or affect EU persons. → route to legal immediately.

### Article 50 — Transparency obligations

Article 50 imposes transparency duties on providers and deployers of certain AI systems — including that natural persons interacting with an AI system are informed, that emotion recognition and biometric categorisation systems disclose, that deepfakes and synthetic content are marked, and that AI-generated text intended to inform the public on matters of public interest is disclosed as such (with exemptions).

**What this means for a specialist.** When a workflow produces output a human will read and act on, the notice-and-labelling obligations of Article 50 may apply. In practice:

- An auto-drafted email to a customer may need a disclosure.
- An AI-generated summary pushed to a public channel may need a label.
- A chatbot that could be mistaken for a human needs a disclosure.

**What triggers Article 50 awareness.**

- Output of the workflow is consumed by a person interacting with it (not just an internal operator) — or by the public — and could plausibly be mistaken for human-generated or non-AI-generated content. → route to legal for labelling guidance.

**Route both Article 14 and Article 50 to:** legal counsel + the AI governance function. You implement the resulting controls; you do not interpret the Act.

## OWASP Top 10 for LLM Applications

OWASP maintains a periodically refreshed list of the ten most consequential LLM-specific security risks. Treat it the way a web developer treats the OWASP Top 10 for web applications: a checklist you review before shipping, not a certification you pursue.

Representative risks on the list include prompt injection, sensitive information disclosure, supply-chain weaknesses, data and model poisoning, improper output handling, excessive agency, system prompt leakage, vector and embedding weaknesses, misinformation, and unbounded consumption. Read the current list before each workflow review — the entries drift.

**What triggers an OWASP LLM Top 10 touchpoint.**

- The workflow calls a model with user-controlled input. → *prompt injection* and *improper output handling* risks activate.
- The workflow lets a model call a tool that can take action. → *excessive agency* activates.
- The workflow retrieves from a vector store populated from external sources. → *data poisoning* and *vector and embedding weaknesses* activate.
- The workflow operates without a budget. → *unbounded consumption* activates.

**Route to:** `ai-risk-engineer` for engineering-level mitigation, your platform security team for infra-level mitigation.

## The gate-routing cheat sheet

The matrix below is the artifact you keep in your head.

| Signal in the workflow brief | Framework triggered | Route to |
|---|---|---|
| New workflow being registered for prod | NIST RMF (Govern) + ISO/IEC 42001 (if certified) | `ai-governance-analyst` for the inventory entry |
| Workflow makes a consequential decision about a person | NIST RMF (Map, Manage), EU AI Act Annex III risk, ISO/IEC 42001 | Legal + `ai-risk-engineer` |
| Workflow operates in the EU or on EU persons, in an Annex III domain | EU AI Act Article 14 (oversight) | Legal + `ai-risk-engineer` to design the oversight |
| Workflow output reaches a user (or the public) and could be mistaken for human / non-AI | EU AI Act Article 50 (transparency) | Legal to confirm labelling |
| Workflow accepts user-controlled input into a prompt | OWASP LLM Top 10 — prompt injection | `ai-risk-engineer`, platform security |
| Workflow calls tools that take actions | OWASP LLM Top 10 — excessive agency | `ai-risk-engineer`, design bounds |
| Workflow retrieves from an external corpus | OWASP LLM Top 10 — data/vector poisoning | `ai-risk-engineer`, data stewards |
| Workflow has no spending / token cap | OWASP LLM Top 10 — unbounded consumption | Platform / FinOps |

Keep this near the deferral contract. Together they describe *who* and *when*.

## What awareness-depth does and does not look like

**Awareness depth looks like:**

- Reading the brief and saying, "this workflow decides who sees a job posting, which looks like Annex III employment territory — let's loop in legal before we scope further."
- Recognising that a Retrieval-Augmented workflow reading from a public web corpus activates the data-poisoning risk on the OWASP list, and raising it to `ai-risk-engineer`.
- Knowing that registering a new production workflow is an inventory event under ISO/IEC 42001, and filing the paperwork via `ai-governance-analyst`.

**Awareness depth does *not* look like:**

- Writing a legal opinion on whether the EU AI Act applies.
- Interpreting ISO/IEC 42001 clauses to design the AIMS.
- Engineering the red-team harness or the adversarial evaluation of a workflow.
- Signing off on exceptions.

The specialist's governance skill is *recognition and routing*, not interpretation or sign-off.

## Chapter summary

- Four frameworks matter at awareness depth: NIST AI RMF 1.0 (+ GenAI Profile), ISO/IEC 42001, EU AI Act Articles 14 and 50, and OWASP Top 10 for LLM Applications.
- Your job is to notice the trigger in a brief and route it to the right owner. You do not interpret, write legal opinions, or sign off.
- Keep the gate-routing cheat sheet next to the deferral contract. Together they tell you *whom to call* when a brief lands.
- Exercise 04 drills the recognition reflex on a set of realistic briefs.
