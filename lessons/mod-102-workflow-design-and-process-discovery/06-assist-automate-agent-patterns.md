# Assist, automate, agent: pattern boundaries at the design stage

Every AI step in a workflow belongs to one of three patterns. At the design stage — before chapter 05's backlog score locks and before chapter 03's TO-BE map is shared with the sponsor — you must commit to a pattern per step. Picking the wrong pattern means the workflow either over-claims savings (chapter 04's conflation failure) or over-scopes the specialist's lane (chapter 01's over-promise).

This chapter is the three patterns, the decision tree that picks between them, the rule that separates "configure in your lane" from "hand to a peer", and the coordination rules with the `ai-augmented-analyst` and `ai-augmented-consultant` peers.

## Motivation: patterns commit scope

A candidate workflow has (say) twelve steps in the TO-BE map. Each is labelled with a pattern. The labels determine:

- **Baseline reading.** AI-automate steps remove the lane; AI-assist steps keep it. Chapter 04's anti-conflation split depends on correct labelling.
- **Backlog score.** Likelihood is driven by how many steps score high-confidence on their pattern choice. One agent-shaped step buried in a workflow drags Likelihood down until it is spiked.
- **Handoff.** If a step is better owned by `agentic-ai-engineer` (peer, level 30) or `applied-ai-engineer` (peer, level 30), the pattern decision is what surfaces that. Miss the pattern, and you commit to building something that is not in your lane.

A level-25 `ai-workflow-specialist` is paid for correct pattern decisions as much as for the builds themselves.

## The three patterns

Each pattern is defined for a workflow specialist — the design-stage view, not the engineering internals.

### AI-assist (human-in-loop)

The AI produces a draft, a suggestion, or a summary. A human reviews, edits, and signs off *before* the output moves on. The human stays in the lane.

- **Typical output:** a reply the agent will send after review, a draft email, a summary a lawyer will skim, a classification suggestion the operator will confirm.
- **TO-BE lane effect:** the human lane stays. Review time is not zero; chapter 04 forces you to size it.
- **Governance posture:** low. The human is still the decision-maker. EU AI Act Article 14 human-oversight expectations are satisfied by the review step, provided the review is meaningful rather than rubber-stamp (mod-108 will cover how to detect rubber-stamping).

### AI-automate (human-out-of-loop)

The AI step runs end-to-end. It writes to the system of record, sends the external message, or produces the final artefact. The human only sees failures, low-confidence cases routed back for review, or periodic sample-based monitoring.

- **Typical output:** a row in the ERP written directly, a Teams message posted directly, a ticket closed directly.
- **TO-BE lane effect:** the human lane for this step is removed. If the operator still exists elsewhere in the workflow, that is a different lane and its review time counts separately.
- **Governance posture:** higher. Any write to a system of record requires at minimum a confidence threshold, a fallback path when the threshold is not met, and monitoring (mod-108). Writes with legal, financial, or safety consequences additionally require mod-101 chapter 05's governance gates (NIST AI RMF, ISO/IEC 42001, EU AI Act Article 14/50) routed.
- **Required discipline:** every AI-automate step must name a confidence threshold and an implied fallback rate. Without them, the step is secretly AI-assist with the review hidden off the diagram.

### AI-agent (goal-directed, tool-using)

The AI decides what to do next from a tool catalogue. The topology of the step is not fixed at design time — it emerges from the model's tool-selection decisions at run time (per mod-101 chapter 04's definition).

- **Typical output:** varies run-to-run. The agent might call three tools and summarise; it might call seven tools and escalate.
- **TO-BE lane effect:** a single step on the canvas that contains an agent configuration (tools, system prompt, budget, stop conditions). The step's execution is a trace, not a fixed path.
- **What the specialist does:** **configure** — pick the model, name the tools from the available tool catalogue, write the system prompt, set the token and tool-call budgets, define the stop conditions, enforce confidentiality / data-residency constraints via tool choice.
- **What the specialist does not do:** engineer the agent framework, author novel tools, orchestrate multiple agents in a state graph. That is `agentic-ai-engineer`'s lane.
- **Governance posture:** highest among the three. Any agent step that writes to a system of record is an AI-automate write with discovered topology. The governance posture of the write dominates.

## The lane-ownership rule (restated from mod-101)

The rule is simple to state and easy to violate under time pressure. From mod-101 chapter 01:

- **Configure an agent inside a workflow step:** in your lane. You pick the model, the tools from an available catalogue, the prompt, the budget.
- **Engineer the agent framework / write novel tools / orchestrate multi-agent state graphs:** out of your lane. Hand to `agentic-ai-engineer` (peer, level 30, AI Engineering family).
- **Build an application with its own UI, auth, product backlog, release pipeline:** out of your lane. Hand to `applied-ai-engineer` (peer, level 30, AI Engineering family) for the application-depth engineering work. (Note: `applied-ai-engineer` is the AI-Engineering-family role that owns applied application work; `llm-application-developer` (level 20) is the down-handoff for SDK-level fundamentals — see mod-101 chapter 01.)
- **Operate the platform** the workflow runs on: out of your lane. Hand to `agent-platform-engineer` (level 40).

Two tests tell you when you are drifting out of lane.

1. **The tool-authoring test.** If the agent needs a tool that does not yet exist in the catalogue — a bespoke retriever over a new data source, a bespoke action against a new API with no existing connector — you are either (a) configuring a tool with existing connectors inside your platform's catalogue, which stays in your lane, or (b) authoring a novel tool in code, which is engineering work and hands off to `agentic-ai-engineer`. If you cannot tell which, you are already out of lane.
2. **The UI test.** If the TO-BE requires a bespoke UI that is not an admin canvas, a message channel (Teams, Slack, email), or the output surface of an existing system — if users will open a URL that does not already exist and interact with a view you had to design — you are building an application. Hand off to `applied-ai-engineer`.

## The design-stage decision tree

For each step in the TO-BE, run this decision tree. It is four questions, in order, and stops at the first "yes".

1. **Can the step be deterministically defined?** If a lookup, a transform, a validation, or a rule-based routing solves it — do not use AI. Use a plain workflow step (a BPMN script task or service task without an AI call). The temptation to AI-ify every step is a sign of pattern confusion. Deterministic beats stochastic whenever both can do the job.
2. **Does the step need human judgement before any downstream write?** If a lawyer needs to read the summary, if an approver needs to sign the invoice, if a doctor needs to confirm the diagnosis — pick **AI-assist**. The AI produces the artefact; the human signs off; the output moves on.
3. **Can the step be auto-approved with a confidence threshold and a fallback?** If the decision is low-stakes (or the write is reversible) and the model can produce a calibrated confidence — pick **AI-automate**. Watch the write-authority gate (mod-101 chapter 05). Below the threshold, fall back to AI-assist or to the operator.
4. **Does the step need to decide between many possible actions at run time based on unpredictable inputs?** If the space of inputs cannot be enumerated and the right next action depends on run-time context — this is an **agent**. Decide whether to configure one inline (stays in your lane), or whether the step's complexity means it should be handed to `agentic-ai-engineer`.

If you reach the end of the tree without a "yes", the step probably does not belong in this workflow. Either decompose the step further and run the tree again, or route the candidate back to the backlog.

## When the whole workflow is actually an application or an agent

Restating from mod-101 chapter 04: "workflow" is used to mean four different artefacts (workflow, application, agent, platform). The pattern-per-step decision above is for the steps *inside* a candidate that is genuinely a workflow. If the whole candidate is actually an application or an agent end-to-end, no amount of step-level pattern labelling will fix it.

Four signs the candidate is not a workflow:

- **A UI appears in the "output" field of the intake.** "Users will open a page and interact with it" is an application, not a workflow.
- **The topology is genuinely discovered at run time, end-to-end.** The user asks a goal, the system decides every step. That is an agent, not a workflow.
- **The brief is about "the platform my team will run through".** That is a platform, not a workflow.
- **Every step is an LLM call and there is no meaningful control flow.** The brief is an application with an LLM backend wearing a workflow costume.

Exercise 05 of this module drills the step-level pattern decision and the workflow-vs-application / workflow-vs-agent handoff decision together.

## Worked example: the vendor-invoice process, step by step

Running the decision tree on each TO-BE step from chapter 03.

| Step | Deterministic? | Human-sign-off needed? | Auto-approvable with threshold? | Agent-shaped? | Pattern |
|---|---|---|---|---|---|
| Extract fields from PDF | No (unstructured input) | No (there is a downstream threshold + fallback) | Yes (per-field confidence, fallback to operator review) | No | **AI-automate** |
| Look up GL code | **Yes** (data-store lookup) | — | — | — | **No AI** (plain service task) |
| Stage write to Dynamics | No (not a lookup) | For low-confidence cases, yes | For high-confidence cases, yes | No | **Split: AI-automate for ≥0.9, AI-assist for <0.9** |
| Notify approver in Teams | **Yes** (templated send) | — | — | — | **No AI** (send task) |
| Approver review | No | **Yes** (approver signs) | No | No | **AI-assist** (approver reviews a pre-structured invoice; AI assists with highlighting) |
| Exception handling | No | **Yes** (operator judges) | No | Possibly, if the exception space is wide | **AI-assist** by default; consider agent if exception space is truly unbounded |

Observations:

- Two steps are **no AI** — the GL-code lookup and the Teams notification. They are mechanical and deterministic; using an LLM for them would be wasteful and would introduce avoidable failure modes.
- One step is **split** between AI-automate and AI-assist based on the confidence threshold. That is often how a well-designed step reads: the pattern depends on the confidence of a particular run, not on the step itself.
- One step is **a candidate for an agent configuration**: exception handling, if the exception space is unbounded. In this case it is not — most exceptions are "new supplier, needs a GL code", which is well-understood. AI-assist is fine. If the exception space were genuinely open-ended (say, "any of 200 systems might be the cause of the exception"), a configured agent with a tool catalogue would be a fit, and the specialist would decide whether to configure inline or hand off to `agentic-ai-engineer`.

### A step that would hand off

Suppose the sponsor expanded the scope to include "the workflow should also chase the supplier for missing information by email, reply to their responses, decide whether to escalate, and keep track of the conversation state across days". That step is:

- Not deterministic (supplier responses are open-ended).
- Not AI-assist with a single human review (the conversation is multi-turn and asynchronous).
- Not AI-automate with a single confidence threshold (the decisions are sequential and interdependent).
- Agent-shaped: a tool-using loop with persistent state, decision-making over multiple turns, and uncertain stop conditions.

The specialist's call: can this be configured inside a single workflow step using the platform's agent primitive (e.g., a Copilot Studio agent or a Bedrock Agent) with existing connectors? If yes, configure inline. If it requires a bespoke tool catalogue, novel state-graph work, or multi-agent orchestration, hand off to `agentic-ai-engineer` with the AS-IS/TO-BE, the intake, and the specific sub-brief for the chase-and-escalate step.

## Coordination with `ai-augmented-analyst` and `ai-augmented-consultant`

Both are level-30 peers in the AI Workforce family. They are **not** engineering peers — they do not own the workflow build. They are analyst-lane and consulting-lane peers whose work either feeds into or consumes the workflow you build.

### How they appear in a workflow context

- **As consumers of workflow output.** The workflow produces a report, a classification, a summary; the analyst or consultant uses it as input to their own deliverable. Example: your workflow produces a weekly competitor-pricing digest; the analyst folds it into a monthly market briefing.
- **As the AS-IS operator.** For an analyst-heavy process (e.g., "the analyst pulls data from three databases and writes a narrative"), the AS-IS operator is the analyst. The TO-BE often turns the data-pull steps into AI-assist or AI-automate steps and leaves the narrative as human work with assistance.
- **As a source of domain context.** For a consulting-style process, the consultant has domain knowledge and stakeholder access you do not. They are often the right person to interview as the "consumer" in chapter 01's four-role interview list.

### What they bring and what they do not own

They bring:

- Domain context and the vocabulary a stakeholder expects.
- Access to subject-matter stakeholders who would not take your meeting but will take theirs.
- The "what does the analyst actually do with this output" perspective — which protects you from building beautiful outputs no one uses.

They do not own:

- The workflow build itself. If an analyst says "we will build it ourselves in Power Automate / n8n / Make", that is fine — some analyst roles are increasingly self-sufficient on low-code platforms. Keep the lane split explicit in writing so the workflow does not get rebuilt twice (once by them, once by you) at different levels of maturity.

### The hand-shake

A clean coordination with an analyst or consultant peer has five elements:

- **Shared intake** (chapter 01 format).
- **Shared AS-IS** with lanes you both agree on, including which lane the analyst/consultant owns.
- **Shared baseline** (chapter 04 format). The analyst is often the right second reader on per-step times for analyst-heavy processes; the consultant on consulting-style processes.
- **Explicit list of steps in your lane vs theirs.** Write it down. "Steps 1–5 are in my workflow lane; step 6 is your analysis; step 7 is your narrative."
- **Shared definition of "done"**. What does the analyst or consultant need from the workflow in order for their deliverable to be complete?

Without the hand-shake, two things go wrong routinely. Either you build a workflow that produces an output the analyst cannot use (because the format or the latency is wrong), or the analyst builds a parallel version of your workflow in their own tool because they did not know yours was coming.

## Chapter summary

- Three patterns: AI-assist (human-in-loop; lane stays), AI-automate (human-out-of-loop; lane removed, threshold + fallback required), AI-agent (goal-directed, tool-using; topology discovered at run time).
- The lane-ownership rule: configure inside a step in your lane, engineer the framework or build an application out of your lane. Two tests — the tool-authoring test and the UI test — surface the drift.
- Decision tree per step: deterministic → no AI; needs human sign-off → AI-assist; auto-approvable with threshold + fallback → AI-automate; discovered run-time decisions over unbounded input space → agent (configure inline or hand off).
- If the whole candidate is actually an application or an agent, no amount of step-level labelling fixes it. Catch it with mod-101 chapter 04's disambiguation; exercise 05 drills it.
- Coordinate with `ai-augmented-analyst` and `ai-augmented-consultant` (peers, level 30) when the process is analyst- or consulting-adjacent. They bring domain context; they do not own the build. The hand-shake has five elements: intake, AS-IS, baseline, explicit lane split, shared definition of done.
- The pattern decision per step is one of the most observable signals of specialist seniority. It is where chapter 04's conflation failure and chapter 01's over-promise failure both become visible — or get caught.
