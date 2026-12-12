# Human-in-the-loop sampling for high-stakes workflows

Chapter 05 built the goldset and chapter 06 built the rubric. Together they give the specialist a defensible offline eval loop. For most workflows that is enough. For a small set — legal (a drafted contract clause), HR (a policy interpretation that will affect an employee), clinical-adjacency (care navigation, NOT direct clinical decisions — those are physician-owned), compliance (a risk classification that sets review posture) — it is not enough. The cost of a bad output is high enough that a SAMPLED human review is part of the production design, not a nice-to-have. This chapter wires that sampling loop and threads the output back into the goldset so the next prompt version starts from the cases the humans caught.

The frame the chapter installs: HITL sampling is an EVAL-loop input, not a runtime safety mechanism. [`mod-109`](../mod-109-workflow-guardrails-and-data-governance) will cover the hard-STOP guardrails and the mandatory-approval shapes (contract signatures, clinical recommendations, employment actions) where human review is non-negotiable. This chapter is the sampling pipe that catches silent drift between prompt versions and feeds the goldset. The specialist does not DECIDE which workflows require HITL — that is a cross-functional risk conversation. The specialist WIRES the loop once the mandate exists.

## What HITL sampling is and is not

The term "human-in-the-loop" carries three incompatible meanings in enterprise rollouts. The specialist names the one in play before building.

- **IS: bounded-percentage review.** A fraction of invocations is flagged for human review AFTER the workflow responds (or BEFORE a strictly gated side effect commits, for the pre-action variant below). Review is asynchronous to the user-facing response; the user gets their answer in real time, the reviewer labels later. The labels feed the goldset.
- **IS NOT: every output reviewed before release.** That is an APPROVAL workflow, a different shape entirely. 100% approval is a governance posture `mod-109` covers; it is not what this chapter builds.
- **IS NOT: users flagging bad outputs.** That is feedback-collection, orthogonal to sampling. A "thumbs down" button in the user surface is useful — the reports become candidate cases for the goldset — but it is a signal the user chose to send, not a sample the specialist chose to pull. Both feed the goldset; they are different pipes.

The specialist builds the sampling pipe. The specialist consumes feedback from the user pipe. Chapter 05's goldset is the sink both pipes drain into.

## The sampling rate decision

Risk tier and sampling rate are proportional. The numbers below are illustrative starting values rather than published benchmarks — specific rates are workflow-dependent, and the specialist tightens them against observed label volume, reviewer capacity, and any sector-specific guidance the risk function provides.

- **Highest-tier (legal drafting, clinical-adjacency navigation).** 10-20% sampling at launch, decaying to ~5% after 2-3 months of stable labels. "Stable" means the rubric scores are flat week over week and the reject rate is comfortably inside the dashboard band (see [chapter 03](./03-workflow-health-dashboard-for-stakeholders.md)).
- **Medium-tier (HR policy interpretations, compliance classification).** 5% at launch, decaying to 1-2%.
- **Lower-tier high-stakes (customer-facing drafts in regulated industries, support responses with regulatory implications).** 1-2% at launch.

Sampling rate is not static. Four signals automatically re-raise it to launch levels:

- **Prompt-version change.** Any bump to the production prompt re-raises the rate for 2-4 weeks. This is where silent drift lives — the new prompt scored the same on goldset but regressed on a case shape the goldset did not cover.
- **Success-rate drop below the dashboard band** ([chapter 03](./03-workflow-health-dashboard-for-stakeholders.md)). A real quality signal; raise the sampling rate to generate labels while the specialist diagnoses.
- **User complaint cluster.** Three or more complaints on the same case shape in a week. The user-flagged cases join the sampled cases and the rate stays raised until the pattern clears.
- **Regulatory audit on the way.** Known external review coming up in 30-60 days — raise sampling to generate the audit evidence trail.

Stratification matters more than uniform rate. Uniform sampling misses drift on low-frequency branches. The specialist stratifies by at least two axes:

- **Branch.** Escalation branch and failure-fallback branch sample higher (10-20% even on medium-tier workflows) because they handle the hard cases. Happy path samples lower.
- **User segment.** First-time users and brand-new accounts sample higher; power users with long clean histories sample lower. New-user cases surface onboarding-prompt failures uniform sampling buries.

## Three patterns for sampling placement

### Pre-action gate (approval-before-side-effect)

The workflow pauses before the side effect; a human approves or denies before the action commits. The user experiences latency; the business absorbs it because the cost of a bad action is high. Used for the highest-stakes side effects — sending the drafted legal email, filing the clinical-adjacency recommendation into the patient portal, closing the compliance case, posting the employment-action letter.

Framework surfaces that fit:

- **LangGraph** — the `interrupt()` primitive (imported from `langgraph.types`) pauses a graph node, surfaces payload to the reviewer, and resumes via `Command(resume=…)` on the next invocation (see <https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/>).
- **Power Automate** — the "Start and wait for an approval" action (Microsoft Teams approvals, email approvals) suspends the flow until the approver responds; see <https://learn.microsoft.com/en-us/power-automate/get-started-approvals> for the action catalogue and approval types.
- **Copilot Studio** — agent-flow and generative-action surfaces compose with the Power Automate approvals connector to gate a side effect behind reviewer sign-off. See the `mod-103` platform coverage for the specialist's existing hands-on, and the current Copilot Studio docs at <https://learn.microsoft.com/en-us/microsoft-copilot-studio/> for the naming on the pinned release.

The pre-action gate is sampled at 100% for the gated step shapes — every drafted legal email is reviewed before send, not 10% of them. This is the shape where sampling and approval blur; the specialist names which is which in the altitude memo.

### Post-action review (default pattern)

The workflow completes end-to-end; N% of outputs are copied to a reviewer queue; the reviewer labels within hours or days. User experience is unaffected. This is the vast majority of high-stakes workflows — the user gets the policy interpretation, the risk classification, the drafted summary in real time; a subject-matter-expert reviewer labels the sampled subset asynchronously. Cheap to run, cheap to raise the rate on, easy to hand off to a reviewer who does not have to watch a queue in real time.

### Shadow-mode comparison (used during prompt rollout)

The new prompt runs alongside production; the user sees the production output; the shadow output is captured for comparison. The reviewer labels the pair. Used during `mod-110` prompt rollouts specifically. Valuable for catching regressions the goldset missed — the specialist does not know what they do not know, and side-by-side pairs over a fortnight of real traffic surface regressions the offline eval buried.

## Who reviews

Subject-matter experts, not the workflow specialist. HR partner for HR workflows. In-house counsel or a legal associate for legal drafting. Compliance officer for compliance classification. Care navigator or clinical reviewer for clinical-adjacency surfaces. The specialist builds the queue, defines the review interface, reports on labels — but does not themselves review the labels in production.

Reviewer training is light — a 30-minute walkthrough. What the workflow does. What the rubric from [chapter 06](./06-defining-the-success-rubric.md) scores. What an APPROVED, CORRECTED, REJECTED label means. How to write the "why" line on a correction so the specialist can turn it into a goldset case. The reviewer is not being trained to operate the orchestration platform; they are being trained to label.

## The reviewer UI surface

The surface rule: the reviewer sees INPUT, OUTPUT, and enough CONTEXT (retrieved documents, flagged policy references, upstream state) to label without opening the orchestration platform. If the reviewer has to leave their UI to pull up the source document, the queue dies within a quarter.

Options the specialist chooses between:

- **Low-code review queues on the orchestration platform.** Power Automate approval UI inside Microsoft Teams; n8n with a Form-trigger-plus-respond pattern; a dedicated shared inbox with a lightweight label template. Cheapest to stand up. Works well when the review team is already on the same platform.
- **Dedicated labelling tools.** Argilla (<https://argilla.io/> — open-source, self-hostable, with a Hugging Face Spaces hosted option after joining HF) and Label Studio (<https://labelstud.io/> — offers LLM evaluations, RLHF / preference collection, and agentic-trace review surfaces) both support LLM-output review patterns at scale. Right choice when the review volume is high enough to justify the setup and when the reviewers are centralised.
- **Ticketing integration.** Enterprise HR, legal, and compliance teams already have ticketing (ServiceNow, Jira, Zendesk, or similar). A pre-filled ticket the reviewer processes in their normal tool is often the right surface — zero new-tool-adoption cost, and the audit trail is already in the system of record. Concrete integration patterns (custom fields for the labels, webhooks back into the goldset pipe) are platform-specific and the specialist designs them with the ticketing admin.

## The feedback data pipeline

The sampling loop as a numbered sequence:

1. Sampled invocation produces (input, context, output, metadata). Metadata includes the prompt version, model, retrieved document ids, and the trace id so the reviewer can drill into the full invocation if needed.
2. Record is appended to the reviewer queue with a `review_id`. The sampling decision itself is logged — when the rate is raised, the raise reason is logged with it.
3. Reviewer labels the record: APPROVED / CORRECTED (with the corrected output) / REJECTED (with the reason, written against the rubric from [chapter 06](./06-defining-the-success-rubric.md)).
4. Labelled record is stored in a review store — a database table, a labelled JSONL file, an Argilla project, or whichever store the organisation standardised on.
5. On a weekly or monthly cadence the specialist runs a goldset-augmentation script. CORRECTED records become new goldset cases with the corrected output as the `expected_output` field; REJECTED records become goldset cases with the rejection reason captured as `expected_rubric_notes`; APPROVED records sample into the goldset as happy-path confirmations (not all of them — a fixed count per period, to keep the goldset balanced).
6. The next prompt iteration starts with these cases in the goldset. The loop is closed.

The dashboards from [chapter 03](./03-workflow-health-dashboard-for-stakeholders.md), the goldset from [chapter 05](./05-the-workflow-goldset-and-regression-suite.md), and this sampling pipe converge here. The review rate becomes a dashboard metric. The labels become goldset cases. The goldset gates the next deployment — [`mod-110`](../mod-110-workflow-deployment-and-lifecycle) uses it as the release criterion. One loop; three artefacts.

## Framework-native HITL hooks

A worked example on one framework, not all of them — the pattern transfers. LangGraph's `interrupt()` + `Command` resume primitive (<https://langchain-ai.github.io/langgraph/concepts/human_in_the_loop/>) for a pre-action gate on the legal clause drafting workflow:

```python
# Illustrative — re-verify API shape against the pinned LangGraph release.
from langgraph.types import interrupt, Command

def legal_clause_approval_node(state: State) -> Command:
    draft = state["drafted_clause"]
    decision = interrupt({
        "kind": "approve-legal-clause",
        "draft": draft,
        "reviewer_role": "in-house-counsel",
        "context_refs": state["cited_precedents"],
    })
    if decision["label"] == "APPROVED":
        return Command(update={"approved_clause": draft})
    if decision["label"] == "CORRECTED":
        return Command(update={"approved_clause": decision["corrected_text"]})
    return Command(goto="escalate_to_counsel")
```

The node suspends the graph, hands the payload to the reviewer surface, and resumes when the reviewer submits a decision. The CORRECTED path is where the goldset grows — `decision["corrected_text"]` is the expected output the goldset-augmentation script will store on the new case.

The equivalent surfaces on other platforms: Copilot Studio agent-flow / generative-action steps composed with the approvals connector, and Power Automate's "Start and wait for an approval" action (see <https://learn.microsoft.com/en-us/power-automate/get-started-approvals>). The shape is the same — suspend the workflow, surface the payload, resume on decision — and the `mod-103` platform coverage the specialist already has is where the configuration lives.

## Sampling and consent / data governance callout

HITL sampling is the specialist's eval-loop mechanic. The DISCIPLINE of required human review on legal, clinical-adjacency, and regulated surfaces is governance, and it lives in [`mod-109`](../mod-109-workflow-guardrails-and-data-governance). Mod-109 defines WHEN sampling or approval is MANDATORY — contract signatures, clinical recommendations, employment actions, the regulatory surfaces specific to the organisation's industry. This chapter defines HOW the sampling pipe is wired once the mandate exists.

The specialist does not DECIDE which workflows require HITL on their own. That is a cross-functional risk conversation with Legal, Compliance, HR, and (if clinical-adjacency) the clinical leadership — a conversation the `ai-risk-engineer` (level 25 peer, inherited via `mod-109`) scaffolds. The specialist consumes the decision and implements the pipe.

Sampled records are also consented data. The user whose invocation was sampled and whose output was reviewed by a human — their data went past one more set of eyes than the baseline workflow. Consent language in the workflow's user-facing disclosure covers this; the exact disclosure pattern is organisation- and jurisdiction-specific, so the specialist confirms with Legal that the disclosure is in place before turning the pipe on.

## The signal to escalate to mandatory approval

Sampling has a honest failure mode: if the labels keep coming back REJECTED, the workflow is not production-ready. When the sampled reject rate climbs above ~5-10% sustained over two review cycles, the honest move is to ROUTE 100% of invocations to human review while the prompt gets fixed — not to lower the sampling rate, not to argue with the rubric, not to re-run the goldset. This is a dashboard signal (chapter 03's success-rate band deep in the red) that triggers a workflow-level decision, not a sampling-rate adjustment.

The specialist surfaces the signal, names the shape — "the workflow is in approval mode until the next prompt version clears the goldset and the pilot reject rate drops back below 5%" — and the cross-functional risk owner makes the call. That is the honest escalation shape.

## Lane boundary callouts

The sampling loop this chapter builds is the specialist's lane. Three directions the pull leads out of it.

- **Deep reviewer-productivity instrumentation, inter-rater agreement at scale, RLHF-style preference data, active learning on the queue.** `ai-eval-engineer` lane. The specialist's labels are goldset-shaped; the engineered evaluation harness that uses them for preference training, active-learning case selection, or formal inter-rater agreement is deeper altitude.
- **Mandatory-approval governance, consent recording, audit trail for regulated surfaces.** [`mod-109`](../mod-109-workflow-guardrails-and-data-governance) and `ai-risk-engineer`. The specialist implements the pipe; the governance plane owns the mandate.
- **Review-queue platform across the whole agent estate** — a single reviewer surface that serves every workflow in the organisation. `agent-platform-engineer` concern. The specialist consumes the platform surface; they do not build it.

The specialist wires the sampling loop and feeds the goldset. That is the lane.

## How this chapter connects

- **Closes the eval loop with chapter 05 and chapter 06.** The goldset is the sink; this chapter is one of two pipes that fills it (the other is user feedback).
- **Feeds [`mod-109`](../mod-109-workflow-guardrails-and-data-governance).** The sampling pipe is the implementation surface mandatory-approval workflows configure.
- **Feeds [`mod-110`](../mod-110-workflow-deployment-and-lifecycle).** The shadow-mode pattern is one of the primary rollout mechanics.
- **Feeds [`mod-112`](../mod-112-change-management-and-enablement).** The reviewer training, queue adoption, and cross-functional ownership are change-management artefacts.

## Chapter summary

- HITL sampling is the specialist's eval-loop mechanic: a bounded percentage of invocations flagged for human review, AFTER the workflow responds (or BEFORE a strictly gated side effect commits). It is NOT "every output reviewed" (that is approval; mod-109 territory) and it is NOT "users flag bad outputs" (that is feedback-collection; orthogonal pipe).
- Sampling rate is proportional to risk tier: highest-tier 10-20% at launch decaying to ~5%; medium-tier 5% decaying to 1-2%; lower-tier high-stakes 1-2%. Rate re-raises on prompt-version changes, dashboard-band dips, complaint clusters, and incoming audits. Stratify by branch and user segment, not uniform.
- Three placement patterns: pre-action gate (approval before side effect; LangGraph `interrupt()` / Power Automate approval action / Copilot Studio generative-actions-with-approval), post-action review (default pattern; reviewer queue after response), shadow-mode (during prompt rollout; new prompt runs alongside, reviewer labels the pair).
- Reviewers are subject-matter experts, not the specialist. 30-minute training on the rubric and the APPROVED / CORRECTED / REJECTED labels. UI surface rule: reviewer sees input, output, and enough context to label without opening the orchestration platform.
- The feedback pipeline is six steps: sampled invocation, queue append, reviewer label, review store, cadenced goldset-augmentation script, next prompt iteration. The dashboards, the goldset, and this pipe converge; the goldset gates the next deployment.
- A sustained reject rate above ~5-10% is the signal to escalate from sampling to 100% approval while the prompt is fixed — a workflow-level decision, not a sampling-rate adjustment.
- Lane boundary: deep reviewer instrumentation and RLHF-shaped preference data are `ai-eval-engineer`; mandatory-approval governance and audit trail are `mod-109` and `ai-risk-engineer`; a cross-workflow reviewer platform is `agent-platform-engineer`. The specialist wires the loop and feeds the goldset.
