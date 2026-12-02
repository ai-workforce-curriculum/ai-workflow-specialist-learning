# The AI Workflow Specialist position on the level ladder

The hardest part of this role is not the tools. It is deciding what work is yours and what work belongs to the role above you, the role below you, or the peer one aisle over. Every other module in this curriculum teaches you to build something. This chapter teaches you what *not* to build, because somebody else already owns it.

## Motivation: coverage overlaps destroy level-25 roles

An AI Workflow Specialist sits at level 25 in the AI Workforce family. One level down, an AI-Assisted Software Engineer already owns the basic engineering craft. One aisle over, a Prompt Engineer owns prompt engineering depth. Two aisles over, an Agentic AI Engineer owns custom-agent framework code. Two levels up, an AI Enablement Lead owns program-scope enablement.

If you duplicate any of their work, three things happen:

1. You spend your budget on work the hiring manager did not hire you to do.
2. You produce artifacts that collide with a peer's artifacts, and one of you gets overruled.
3. Your deliverables stop reading like a level-25 specialist's and start reading like a confused generalist's.

Position-awareness is not political; it is the backbone of the role's value. You are hired because you know where your lane is and you stay in it.

## The level ladder, narrowed to who you touch

The AI Career Curriculum spans six orgs. Only one of them (AI Workforce) is your home, but you work across almost all of them. Here is the slice you need to carry in your head.

| Role | Family | Level | What they own | Why you care |
|---|---|---|---|---|
| AI-Assisted Software Engineer | AI Workforce | 20 | Git, Python, REST, JSON, YAML with AI assistance | You inherit this. You do not re-teach it. |
| LLM Application Developer | AI Engineering | 20 | Python + provider SDKs, basic function calling, basic structured output | You use the SDKs they teach. Deep SDK work escalates to them. |
| AI Governance Analyst | AI Governance | 15 | AI inventory, framework crosswalks, impact-assessment paperwork | They file the paperwork your workflow triggers. |
| **AI Workflow Specialist** | **AI Workforce** | **25** | **Workflow design, low-code + enterprise + hyperscaler orchestration, workflow-scope prompt/RAG/agent/eval/guardrail configuration, ROI, change management** | **You.** |
| AI Risk Engineer | AI Governance | 25 | Harm modelling, red-teaming, adversarial-ML, enterprise AI risk register | Sideways peer. They own the risk register your workflow lands on. |
| Prompt Engineer | AI Workforce | 30 | Systematic prompt engineering, prompt A/B at scale, adversarial prompt eval | Sideways peer. You configure prompts; they engineer prompt systems. |
| RAG Engineer | AI Engineering | 30 | Retrieval strategies, chunking tuning, re-ranking, hybrid search, retrieval eval | Sideways peer. You wire a vector store into a step; they build the retrieval pipeline underneath. |
| Agentic AI Engineer | AI Engineering | 30 | Custom tools, multi-agent orchestration, state-graph design | Sideways peer. You configure an agent; they write the agent framework. |
| AI Eval Engineer | AI Engineering | 30 | Harness design, judge calibration, eval-gated CI/CD, online eval | Sideways peer. You run spot checks; they build the eval platform. |
| Agent Platform Engineer | AI Engineering | 40 | Agent platform infrastructure | Up. They run the platform your workflows sit on. |
| AI-Augmented Team Manager | AI Workforce | 40 | Hiring, mentoring, performance management of AI-augmented teams | Up. They lead the team you ship into. |
| AI Enablement Lead | AI Workforce | 45 | Enterprise enablement programs, learning architectures, cross-functional change at program scope | Up. You ship one workflow program; they ship the enablement portfolio. |

The level numbers come from the AI Career Curriculum level ladder used across the six sibling orgs. Memorise who sits one step in every direction from level 25 — they are your handoff list.

## The ownership rule (lowest-level role wins)

Coverage in the curriculum follows one rule: **the lowest-level role that genuinely requires a skill owns it.** Higher-level tracks link back rather than duplicate.

Applied to you, that means:

- **Down** to `ai-assisted-software-engineer` for engineering craft (Git, Python, REST, JSON, YAML).
- **Down** to `llm-application-developer` for Python + provider SDK fundamentals.
- **Down** to `ai-governance-analyst` for analyst-level AI inventory and crosswalks.
- **Sideways** to the peers above for each specialist depth.
- **Up** to `agent-platform-engineer`, `ai-augmented-team-manager`, `ai-enablement-lead`, and `ai-engineering-manager` for platform and program scope.
- **Out of scope** entirely to legal counsel and to security operations (`ai-infra-security`).

You own the coverage *no one else is cheaper to assign*: workflow design, platform configuration (not platform engineering), prompt/RAG/agent configuration (not engineering), workflow-scope observability and evaluation (not eval-platform engineering), workflow-scope guardrails (not risk engineering), ROI narratives, and change management for the workflows you ship.

## A worked example: a "summarise the inbox" workflow

A finance team asks for a nightly workflow that reads an Outlook mailbox, summarises each message, extracts invoice candidates, and posts a Teams digest. Here is how the work splits across the ladder.

| Work | Who owns it | What the AI Workflow Specialist does |
|---|---|---|
| Build the Power Automate flow, wire the mailbox trigger, call the summariser, post to Teams | **You** | Design and build. |
| Pick the model and prompt template for summarisation | **You** (configuration depth) | Configure. Escalate to `prompt-engineer` only if the prompt needs A/B testing at scale or adversarial hardening. |
| Add PII redaction with Presidio and a JSON schema check on the invoice extraction | **You** (configuration depth) | Configure the guardrail. Escalate to `ai-risk-engineer` if this touches a high-risk use case in the EU AI Act Annex III sense. |
| Build a retrieval step over a SharePoint library of supplier contracts | **You** (working depth) | Wire the retriever, tune top-k, add citations. Hand chunking + re-ranking strategy to `rag-engineer` if retrieval is the bottleneck. |
| Run a nightly golden-set check on 50 invoice extractions | **You** (working depth) | Set up Promptfoo or DeepEval, wire it to CI. Hand harness architecture + judge calibration to `ai-eval-engineer` if the golden set grows beyond spot-check scale. |
| Register the workflow in the enterprise AI inventory, file an impact assessment | **`ai-governance-analyst`** | You hand them the workflow description + data map; they file the paperwork. |
| Upgrade the underlying Copilot Studio tenant, add SSO, add a Dataverse table for run history | **`agent-platform-engineer`** | You raise the requirement; they operate the platform. |
| Roll the workflow out to twelve finance teams across three geographies | **`ai-enablement-lead`** | You run the first rollout + author the SOP + demos; they wrap it into the broader program portfolio. |

If you try to own every row, you are either very senior or very over-committed. The specialist's skill is picking the right rows and handing off the others with a clean brief.

## Chapter summary

- You sit at level 25 in the AI Workforce family. Everyone on the ladder has exactly one job: knowing which rung is theirs.
- The ownership rule assigns coverage to the lowest-level role that requires it. Apply the rule down, sideways, and up.
- Know the five "down" handoffs, the five "sideways" peers, and the four "up" roles cold. The next chapter turns that knowledge into a one-page deferral contract you can show a new manager.
