# Quiz 01 — Position, Foundations, and Governance Awareness

**Covers:** all five chapters of `mod-101-ai-workflow-specialist-position-and-foundations`.

**Format:** 10 multiple-choice questions, one correct answer each. Try the whole quiz before reading the answer key at the bottom. Each explanation points back to the chapter it comes from so you can re-read the relevant section when you miss a question.

**How to use this quiz.** Treat a miss as a *reading cue*, not a score. The questions are designed to probe understanding of how the five chapters compose into a working stance, not recall of the chapter text.

---

## Question 1 — the ownership rule

A new AI Workflow Specialist joins the team and spends her first sprint writing a "Python for workflow specialists" primer for the wiki. Which rule in the curriculum says this is a mistake, and why?

- **A.** The *lowest-level role that genuinely requires a skill owns it* — Python with AI assistance is already owned by `ai-assisted-software-engineer` at level 20, so a level-25 specialist re-teaching it duplicates coverage.
- **B.** Only the AI Enablement Lead is authorised to publish wiki content, so the piece will be deleted on review.
- **C.** The curriculum forbids specialists from writing documentation outside their own module.
- **D.** Python is owned by `llm-application-developer`, who alone can write language primers.

## Question 2 — a worked-example row

For the nightly "summarise the inbox" workflow in chapter 01, which single row is *not* owned by the AI Workflow Specialist?

- **A.** Building the Power Automate flow, wiring the mailbox trigger, posting to Teams.
- **B.** Picking the model and the prompt template for the summariser.
- **C.** Upgrading the underlying Copilot Studio tenant, adding SSO, adding a Dataverse table for run history.
- **D.** Adding PII redaction with Presidio and a JSON schema check on the invoice extraction.

## Question 3 — the purpose of a deferral contract

Why does chapter 02 call the deferral contract "the single most useful political tool a level-25 specialist carries"?

- **A.** Because it is required by ISO/IEC 42001 for every AI system in scope of the AIMS.
- **B.** Because it pre-empts ambiguous asks — when a stakeholder asks for work that belongs elsewhere, you quote the row, re-brief the ask onto the correct owner, and your day keeps moving.
- **C.** Because it entitles the specialist to refuse any request not explicitly listed in it.
- **D.** Because it is the primary artifact an AI governance analyst needs to register a workflow in the enterprise inventory.

## Question 4 — reading a specific ask

A product manager pings you: "Can you set up prompt A/B testing across four candidate system prompts for our drafting workflow, with statistical significance checks, so we can pick the winner for the next 10,000 runs?" Per the deferral contract example in chapter 02, who is the primary owner, and what does the specialist contribute?

- **A.** AI Workflow Specialist owns it; prompts in workflow steps are always in-lane.
- **B.** `prompt-engineer` is the primary owner for prompt A/B at scale and adversarial prompt eval; the specialist hands off the prompt as a candidate and consumes the recommended variant.
- **C.** `ai-eval-engineer` owns any experiment with statistical significance checks; the specialist supplies the golden set.
- **D.** `ai-governance-analyst` owns all prompt experiments because they affect the AI inventory.

## Question 5 — placing a new platform

A vendor demos "FlowForge," a brand-new product with a visual canvas, a self-host option, a large SaaS connector catalogue, and a line-of-business operations buyer. On which chapter-03 category should the specialist place it, and which trade-off axis should they evaluate *first* to decide if it fits a Fortune-500 insurer?

- **A.** Microsoft enterprise stack; evaluate connector depth first.
- **B.** Low-code / no-code iPaaS with AI; evaluate data residency and in-tenant processing first, because enterprise buyers cut shortlists on the governance surface before anything else.
- **C.** Hyperscaler agent builder; evaluate model-tier access first.
- **D.** Agent framework; evaluate autonomy first.

## Question 6 — the Microsoft bundle as a system

Chapter 03 lists five Microsoft products that interlock into a single workflow story. Which one plays the role of the *system of record for workflow state, run history, and custom entities*?

- **A.** Copilot Studio.
- **B.** Power Automate.
- **C.** Dataverse.
- **D.** Microsoft Purview.

## Question 7 — identifying the primary category

A brief says: "a nightly Bedrock Flow chains a prompt node, a Lambda node, and a Bedrock Knowledge Base retrieval, running in the customer's own AWS account for residency and audit reasons." Which chapter-03 category does this live in, and what single axis is the brief implicitly optimising?

- **A.** Low-code iPaaS; optimising pricing.
- **B.** Microsoft enterprise stack; optimising ALM.
- **C.** Hyperscaler agent builder; optimising data residency / in-tenant processing.
- **D.** Agent framework; optimising autonomy.

## Question 8 — workflow or agent?

Which of the following best matches chapter 04's definition of a *workflow* (as distinct from an agent)?

- **A.** A loop where a model, given a goal and a set of tools, decides at run time which tool to call next until a stop condition is reached.
- **B.** A bounded, step-based process with a fixed topology (or a small enumerable set of branches) that produces a definite output on each run.
- **C.** A multi-tenant service with a control plane and SLAs that many teams run their automations on.
- **D.** A bespoke codebase with a front end, a back end, auth, and a product-shaped backlog that happens to use LLMs.

## Question 9 — the five-minute clarifier

Chapter 04 recommends one clarifying question that triangulates whether an ask is a workflow, application, agent, or platform. Which question is it?

- **A.** "What model do you want to use?"
- **B.** "When this goes live, who clicks the button that starts it, what does the output look like, and where does the state live?"
- **C.** "What is the EU AI Act risk category?"
- **D.** "How many tokens per day do you expect?"

## Question 10 — gate recognition on a brief

A workflow screens resumes for a Dublin hiring team and ranks candidates for a job req. Reading chapter 05, which of the following is the most defensible *first* routing move for the AI Workflow Specialist?

- **A.** Write a legal opinion that the workflow is high-risk under EU AI Act Annex III (employment) and proceed to design human oversight controls per Article 14.
- **B.** Treat it as low-risk because the output is only a ranking, not a hire decision, and ship with an audit log.
- **C.** Note that the brief *looks like* Annex III employment territory and route to legal counsel and `ai-risk-engineer` before scoping further, because recognising and routing — not interpreting — is the specialist's job.
- **D.** Register it in the AI inventory via `ai-governance-analyst` and treat registration as the only gate that applies.

---

## Answer key

1. **A.** The ownership rule in chapter 01 assigns each skill to the *lowest-level role that genuinely requires it*; Git/Python/REST/JSON/YAML-with-AI-assistance is owned by `ai-assisted-software-engineer` (level 20), and the specialist inherits — but does not re-teach — that coverage.
2. **C.** The worked example in chapter 01 explicitly routes "upgrade the Copilot Studio tenant, add SSO, add a Dataverse table for run history" to `agent-platform-engineer`; the specialist raises the requirement rather than operating the platform.
3. **B.** Chapter 02 frames the deferral contract as a pre-emptive tool against ambiguous asks that cost time *and* political capital — you quote the row, re-brief the ask, and keep moving.
4. **B.** The deferral-contract example in chapter 02 assigns *prompt A/B at scale, adversarial prompt eval, and prompt-library curation across the org* to `prompt-engineer`; the specialist hands off the prompt as a candidate and consumes the recommended variant.
5. **B.** Chapter 03 places visual-canvas, SaaS-first, operations-buyer tools in the low-code / no-code iPaaS category, and names *governance surface* (with residency at its core) as the axis enterprise buyers cut shortlists on first.
6. **C.** Chapter 03's Microsoft-stack table calls out Dataverse as the system of record for workflow state, run history, and custom entities; Copilot Studio builds copilots, Power Automate orchestrates, Purview labels and audits.
7. **C.** Chapter 03 defines hyperscaler agent builders as the category you reach for when the workflow must live inside a specific cloud for compliance, residency, or latency reasons — exactly what the brief states.
8. **B.** Chapter 04 defines a workflow as a bounded, step-based process with a fixed topology (or a small enumerable set of branches) and a definite output; option A describes an agent, C a platform, D an application.
9. **B.** Chapter 04 recommends the "who clicks the button, what does the output look like, where does the state live?" clarifier and gives a triangulation table that maps the three answers to workflow / application / agent / platform.
10. **C.** Chapter 05 frames the specialist's governance skill as *recognition and routing*, not interpretation; employment-domain workflows deployed in the EU plausibly fall under Annex III, and the correct first move is to loop in legal and `ai-risk-engineer` before scoping further.
