# Quiz 01 — Discovery, Mapping, Baseline, Backlog, and Pattern Boundaries

**Covers:** all six chapters of `mod-102-workflow-design-and-process-discovery`.

**Format:** 11 multiple-choice questions, one correct answer each. Try the whole quiz before reading the answer key at the bottom. Each explanation points back to the chapter it comes from so you can re-read the relevant section when you miss a question.

**How to use this quiz.** Treat a miss as a *reading cue*, not a score. The questions probe understanding of how the six chapters compose into a shippable discovery → mapping → baseline → backlog → pattern pipeline, not recall of the chapter text.

---

## Question 1 — the over-promise redirect

A sponsor paraphrases back to you: "so the AI won't make mistakes on this, right?" Which of the four honest redirects in chapter 01 matches, and why is it the correct shape of answer?

- **A.** "We can extract high-confidence fields from a consistent supplier's invoices; long-tail suppliers will need either a human review step or a retraining cadence." — because every sponsor conversation needs an invoice example.
- **B.** "The model will get it wrong at some measurable rate. The workflow is designed around that rate — confidence threshold, fallback path, and human review for low-confidence cases. The question is not 'will it err' but 'what happens when it does'." — because the honest redirect reframes the question from "will it err" to "what happens when it does", which is the only question the design can answer.
- **C.** "Yes, the model is really good, it won't get it wrong in practice." — because reassurance is the sponsor's primary ask in discovery.
- **D.** "We can have a working demo in two weeks on sample data; production is 6–10 weeks depending on gates." — because every over-promise is ultimately about timeline.

## Question 2 — observable pain vs preference pain

In the operator interview, Mika says two things: "I spend about three minutes typing supplier names from each PDF into Dynamics" and "I hate the Dynamics form". Chapter 01 insists these land in different columns of the pain-point inventory. What is the consequence of that split for chapters 03 and 05?

- **A.** Preference pain is weighted at 2× observable pain in the chapter 05 score because sponsor sentiment is the tie-breaker.
- **B.** Preference pain can be used to pad the Impact score in chapter 05 when observable evidence is thin.
- **C.** Only observable waste is grounded in evidence that can be measured; the TO-BE map (chapter 03) and the backlog score (chapter 05) can be defended only on observable pain. Preference pain is noted as a bonus but does not justify a redesign or a score bump.
- **D.** Preference pain is excluded from the intake and should not appear on the inventory at all.

## Question 3 — sequence vs message flow at a pool boundary

Your BPMN diagram has two pools — "Acme Finance" and "External PDF-OCR vendor" — connected by a solid arrow going from a service task in Acme Finance directly to a task in the vendor's pool. Why is chapter 02 explicit that this is wrong, and what is the fix?

- **A.** Solid arrows cannot carry data payloads; swap to an association (dotted line).
- **B.** Sequence flow stays within one pool. A line crossing between two pools is a message exchange across an organisational boundary, so it must be message flow (dashed arrow with an open arrowhead). The rule is what makes the diagram auditable.
- **C.** External vendors should be modelled as a lane inside Acme Finance's pool, not as a second pool.
- **D.** BPMN 2.0 only permits one pool per diagram.

## Question 4 — picking BPMN vs swim-lane vs DMN

A gateway condition in your TO-BE has grown into a nested if/else with six branches over three inputs, and marketing wants to tune the rules independently of the flow next quarter. What does chapter 02 recommend?

- **A.** Replace the exclusive gateway with an inclusive gateway and six outgoing flows.
- **B.** Replace the BPMN diagram with a swim-lane one-pager so the sponsor cannot see the gateway complexity.
- **C.** Pull the decision into a DMN 1.4 decision table (rows × inputs × outputs × hit policy) and invoke it from a BPMN business-rule task. BPMN describes the flow; DMN describes the decision inside one step.
- **D.** Keep the nested gateway but attach a free-text annotation explaining the rules.

## Question 5 — the ghost-operator TO-BE

A specialist draws a TO-BE in which every automated step is marked AI-automate and the Operator lane is removed from the diagram entirely — even though in real life the operator still reviews low-confidence runs and handles exceptions. Chapter 03 names this anti-pattern. What is it, and what breaks downstream?

- **A.** The "one magic box" TO-BE; the single AI-labelled task is not decomposed, so chapter 04 cannot size the steps.
- **B.** The "ghost-operator" TO-BE; the operator's residual review time is invisible on the map, so chapter 04's baseline inflates the stated savings.
- **C.** The "optimistic happy path" TO-BE; the map has no exception branches, so chapter 04 cannot size the exception overhead.
- **D.** The "silent-cleanup AS-IS"; the AS-IS has been quietly sanitised, so the baseline is pre-polished.

## Question 6 — human verification for writes to a system of record

Your TO-BE has an AI-automate step that writes a row directly to the ERP. Chapter 03 names three conditions that must *all* hold before you may drop the explicit human verification lane. Which of the following is **not** one of those three conditions?

- **A.** The sponsor has explicitly accepted the risk of a fully-automated write, in writing.
- **B.** The relevant governance gates (NIST AI RMF, ISO/IEC 42001, EU AI Act Article 14 on human oversight) have been routed and cleared by `ai-governance-analyst` and, where applicable, `ai-risk-engineer`.
- **C.** The TO-BE includes an explicit confidence threshold, a fallback path when the threshold is not met, and a monitoring hook that routes low-confidence runs back to the human lane.
- **D.** The ERP vendor has been added to the enterprise approved-vendor list for the current fiscal year.

## Question 7 — median vs mean in the per-step time

Chapter 04 insists on the median observed time per step, not the mean. A finance partner picks up your baseline table and spots a mean on one row. What is the specific failure mode they will cite, and why does it matter?

- **A.** The mean is harder to compute from a small sample than the median, so the row is unreliable.
- **B.** The mean is dragged by exception runs, so exception time hides inside the "typical" per-step number; a reviewer who finds the mean-vs-median gap loses confidence in the whole table and argues the number down.
- **C.** NIST AI RMF prohibits means in operations-research estimates for AI systems.
- **D.** The mean cannot be summed across steps whereas the median can.

## Question 8 — the assist-vs-automate rule of thumb

Chapter 04 calls assist-as-automate conflation "the single most common over-claim in baseline artefacts". A junior specialist is about to label an AI-generated draft-reply step on the operator's screen as AI-automate. Which rule of thumb catches the slip before the projection table hides it?

- **A.** If the model's confidence is above 0.9, it is AI-automate; below 0.9, it is AI-assist.
- **B.** If the step writes to a system of record, it is AI-assist; otherwise AI-automate.
- **C.** If the operator was in the AS-IS, the TO-BE step is AI-assist; if not, AI-automate.
- **D.** If the TO-BE map still has a human lane touching this step, it is AI-assist. If the TO-BE has the step crossing the AI service lane without any human touch, it is AI-automate. AI-assist reduces per-step time but *keeps the lane*; AI-automate *removes the lane* for that step.

## Question 9 — what a spike is, and is not

A candidate scored Likelihood = 2 because the data is not confirmed to exist. The specialist proposes a "four-week spike to do some discovery and see where it lands". Which rule from chapter 05 does this violate, and what is the correct response?

- **A.** Spikes must be exactly five calendar days — shorten the proposal to five days and continue.
- **B.** Spikes may only be applied to `hand-off` candidates — re-route to `agentic-ai-engineer`.
- **C.** A spike has a one-sentence question, a checkable decision criterion, and a 1–5 day timebox. A four-week open-ended "we'll see" is a stalled build in disguise. Tighten the brief to those three fields, or defer the candidate with an explicit return condition.
- **D.** Spikes are forbidden until the sponsor has signed the backlog one-pager.

## Question 10 — picking the hand-off target

The sponsor expands the scope: "the workflow should also chase suppliers for missing information by email, reply to their responses, decide whether to escalate, and track the conversation state across days." You decide this step is not deterministic, not AI-assist with a single review, and not AI-automate with a single threshold — it is agent-shaped with persistent state and uncertain stop conditions, and it requires a bespoke tool catalogue beyond what your platform's agent primitive exposes. Chapters 05 and 06 agree this is out of your lane. Who do you hand off to, and what do you send?

- **A.** `applied-ai-engineer`; send user stories and a UX mock.
- **B.** `ai-governance-analyst`; send the intake only, since this is a compliance artefact.
- **C.** `agent-platform-engineer`; send a one-pager framing the platform scope.
- **D.** `agentic-ai-engineer`; send the intake, the AS-IS/TO-BE, and a one-paragraph note on why this step is agent-shaped rather than a workflow step (bespoke tool catalogue, multi-turn state, uncertain stop conditions).

## Question 11 — the first question in the design-stage decision tree

Chapter 06's design-stage decision tree asks four questions in order and stops at the first "yes". The first question is deliberately placed first. What is it, and what is the reason given?

- **A.** "Does the step need human judgement before any downstream write?" — because EU AI Act Article 14 makes oversight the top concern.
- **B.** "Can the step be deterministically defined?" — because a lookup, a transform, a validation, or a rule-based route should be a plain workflow step (BPMN script or service task *without* an AI call); deterministic beats stochastic whenever both can do the job, and AI-ifying a mechanical step is wasteful and introduces avoidable failure modes.
- **C.** "Can the step be auto-approved with a confidence threshold?" — because threshold-gating drives the baseline.
- **D.** "Does the step need to decide between many actions at run time?" — because agent-shaped steps are the most expensive to build.

---

## Answer key

1. **B.** Chapter 01's over-promising failure modes table pairs "the AI won't make mistakes" with the redirect that reframes the question from "will it err" to "what happens when it does" — threshold, fallback, and human review for low-confidence cases. The redirects are curriculum-specific and worth memorising verbatim.
2. **C.** Chapter 01's pain-point inventory section is explicit: the TO-BE (chapter 03) and the backlog score (chapter 05) can only be grounded in observable pain. Preference pain is real but is a wish, not measurable waste, and cannot be scored defensibly.
3. **B.** Chapter 02 names the sequence-vs-message-flow rule as "one of the most useful constraints BPMN gives you" — sequence flow stays inside a pool, message flow crosses between pools, and enforcing the rule is what makes the diagram auditable for governance and engineering peers.
4. **C.** Chapter 02's three-artefact table says DMN 1.4 decision tables sit inside business-rule tasks when the decision has non-trivial logic, and the chapter explicitly recommends pulling the decision out when a gateway condition grows past three branches (or when the rules will change independently of the flow).
5. **B.** Chapter 03's common anti-patterns section names the ghost-operator TO-BE directly: the operator still has a role (exceptions, low-confidence review), and if the diagram does not show them the review time is invisible and the savings are inflated.
6. **D.** Chapter 03 lists exactly three conditions under which a system-of-record write may skip explicit human verification: sponsor accepts risk in writing (A), governance gates routed and cleared (B), and TO-BE includes threshold + fallback + monitoring hook (C). The approved-vendor-list item in D is invented and does not appear in the chapter.
7. **B.** Chapter 04's measurement discipline section is explicit that the mean is dragged by exceptions and that hidden exception time inside the mean is the easiest way for a reviewer to argue the baseline down. The chapter also tells you to pull exception overhead onto its own line precisely so this does not happen.
8. **D.** Chapter 04's assist-vs-automate section gives this exact rule of thumb: if the TO-BE map still has a human lane touching the step, it is AI-assist (keeps the lane, non-zero review time); if the TO-BE shows the step crossing the AI service lane with no human touch, it is AI-automate (removes the lane). Conflating the two is the single most common baseline over-claim.
9. **C.** Chapter 05's "what a spike is / is not" section lists exactly these failure modes — the half-built "we'll finish next quarter" (stalled build), the open-ended research project, and the disguised scope expansion — and prescribes a defined question, a defined decision criterion, and a 1–5 day timebox. A failed spike defers; it does not get a second spike.
10. **D.** Chapters 05's hand-off table and chapter 06's lane-ownership rule agree: agent-framework work with bespoke tools, multi-turn state, and uncertain stop conditions belongs to `agentic-ai-engineer` (peer, level 30), and the hand-off package is the intake, the AS-IS/TO-BE, and a note on *why* it is an agent and not a workflow step.
11. **B.** Chapter 06's design-stage decision tree opens with "can the step be deterministically defined?" because the temptation to AI-ify every step is a sign of pattern confusion; a lookup, transform, or validation should use a plain BPMN step without an AI call. The chapter is explicit that deterministic beats stochastic whenever both can do the job.
