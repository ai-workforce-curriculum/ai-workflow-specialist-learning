# Workflow backlog prioritisation

A level-25 `ai-workflow-specialist` is handed more candidate workflows than they can build in a quarter. The prioritisation decision — build, spike, defer, hand off — is where the sponsor's budget, the specialist's confidence, and the engineering reality meet. A defensible score is one a finance partner, a sponsor, and a peer specialist would all agree is coherent, even if they disagree on the weights.

This chapter is the scoring method, the sponsor sign-off artefact, and the routing rules.

## Motivation: a backlog the sponsor will sign

Without a score, the backlog ordering is a conversation. The loudest ask wins. The flashiest demo wins. The candidate the sponsor's VP mentioned last Tuesday wins. None of those are the right criterion.

With a score — and more importantly, with the *justification* behind each factor on each candidate — the ordering becomes an argument the sponsor can either accept or push back on. Pushback is good; it is what moves the scores to reality. Silence from the sponsor on a scored backlog is a signature. Silence from the sponsor on a vibes-based backlog is a hostage you cannot free.

## The score

Three factors, each on a 1–5 scale. Multiply raw scores so that any single factor can veto the row.

```
Score = Impact × Likelihood × Effort
```

Range: 1 × 1 × 1 = **1** to 5 × 5 × 5 = **125**.

The three factors cover three different kinds of risk: Impact covers "is this worth doing", Likelihood covers "will this actually ship", Effort covers "can we fit it in". If any one is low, the candidate is not a build candidate even if the other two are high.

### Impact (1–5)

What is the business outcome being improved, per unit of operator time saved, per unit of risk reduced, or per unit of revenue enabled? Cite the baseline from chapter 04.

| Impact score | Meaning |
|---|---|
| **5** | Named revenue line (a dollar figure or SLA the sponsor can point to) or a named compliance obligation. Large magnitude (many operator-hours, dozens of SLA-affected runs per month). |
| **4** | Named revenue line or compliance obligation, modest magnitude. |
| **3** | Operator-hours savings on a well-liked but non-urgent process. |
| **2** | Operator-convenience improvement; "nice to have" per the sponsor. |
| **1** | Internal convenience with no measurable outcome. |

The score anchors in the baseline. Impact without a baseline is marketing; Impact with a baseline is defensible. If the baseline is missing, the row is not yet scorable and goes back to chapter 04.

### Likelihood (1–5)

How likely is this to actually ship on the projected timeline? Likelihood is the factor junior specialists most often over-score. It is where evidence lives.

A candidate scores high on Likelihood when **all** of the following are true:

- The data the workflow needs exists today, is accessible, and is in a format the chosen platform can read.
- Access to the required systems can be provisioned within the planned timeline — SSO, service accounts, OAuth app approvals.
- The sponsor is named, available, and signed on the AS-IS/TO-BE (chapter 03).
- The automation-feasible share (chapter 04) is high-confidence on the high-impact steps.
- No unresolved governance gate (mod-101 chapter 05) is blocking production.
- Downstream peers who own any handoff lane (`agentic-ai-engineer`, `applied-ai-engineer`, `ai-augmented-analyst`, `ai-augmented-consultant`) have been consulted and accept the handoff.

Any one of those missing drops the score. Two missing drops it toward 2. Three missing is a 1 and routes to spike, not build.

| Likelihood score | Meaning |
|---|---|
| **5** | All six conditions above satisfied. High-confidence path to production. |
| **4** | One of the six is close-but-not-quite (e.g., sponsor is signed but stakeholder peer has not yet reviewed). |
| **3** | Two conditions are open. Workable but risky. |
| **2** | Three or more conditions open; at least one is a known unknown (data not confirmed to exist, access not confirmed obtainable). |
| **1** | The candidate rests on an assumption that could be false. Not scorable; spike first. |

### Effort (1–5, inverted)

How big is the build? Inverted so that **5 means cheap** — this way multiplying `Impact × Likelihood × Effort` means high is good across all three factors.

| Effort score | Meaning |
|---|---|
| **5** | Fits inside one sprint on a platform your team already runs. No new integrations. No new policies. |
| **4** | One sprint, one new integration or one new prompt/model to validate. |
| **3** | Two to three sprints. Maybe a new data store, maybe a new retrieval step. |
| **2** | Multi-quarter work. New platform, new integrations, new policies. |
| **1** | Large program-scope work. Hand off to `ai-enablement-lead` (level 45) for program framing; this is not a single-workflow build. |

Effort is the specialist's own call. A sponsor cannot score Effort — they do not know the engineering reality. A peer specialist is the right second opinion when Effort is contested.

## A worked backlog

A hypothetical finance team hands you six candidates. You have baselines for four of them; two are pre-baseline guesses.

| # | Candidate | Baseline (hrs/month) | Impact | Likelihood | Effort | Score | Routing |
|---|---|---|---|---|---|---|---|
| A | Vendor-invoice triage (chapter 01 example) | ~14 hrs/month | 4 | 4 | 4 | 64 | **Build** |
| B | Weekly P&L commentary to CFO | ~3 hrs/month | 3 | 5 | 5 | 75 | **Build** |
| C | Classifying inbound AP mailbox | ~6 hrs/month (sub-step of A) | 2 | 4 | 5 | 40 | **Defer** (absorbed into A) |
| D | Monthly close-exception triage | ~20 hrs/month (estimated — no live baseline) | 4 | 2 | 2 | 16 | **Spike** |
| E | Autonomous travel-expense approval under $500 | Not measured | 3 | 1 | 3 | 9 | **Spike** |
| F | Policy sign-off agent for non-standard commitments | Not measured | 4 | 1 | 1 | 4 | **Hand off** |

Reading the table:

- **A (vendor-invoice triage)** scores high across all three factors because the AS-IS and baseline are in hand (chapters 03 and 04), the platform choice is clear, and the sponsor is signed. Build.
- **B (P&L commentary)** scores modestly on Impact (small hours saved) but high on Likelihood and Effort — the data is clean, the output is a single Teams message, and no governance gate is triggered. The high Likelihood × Effort product carries it. Build as a quick win.
- **C (AP mailbox classification)** is actually a subset of A's upstream step. Defer — it will be absorbed into A rather than scored independently. Noting the absorption in the backlog prevents double-building.
- **D (close-exception triage)** has a plausible Impact but no baseline and a Likelihood of 2 — the sponsor is not yet confirmed available and the data store question is open. Score is 16; routing is **spike**, time-boxed to one week, to answer "is there a counted source for close-exception frequency, and can we get a signed sponsor?".
- **E (autonomous expense approval)** is a 1 on Likelihood — fully autonomous writes without a human in the loop trigger mod-101 chapter 05 governance gates that have not been routed. Score is 9; **spike** to decide whether this is an AI-assist candidate rather than an AI-automate candidate (see chapter 06).
- **F (policy sign-off agent)** scores 4 on Impact but 1 on Likelihood and 1 on Effort. This is agent framework work, not a configured step. **Hand off** to `agentic-ai-engineer` (peer, level 30) with the intake and any AS-IS material you have so they can scope.

Three categories of outcome fall out naturally: two builds, two spikes, one defer, one hand-off. That is a credible quarter for one specialist.

## Sponsor sign-off

The backlog is only credible if the sponsor signs. The signature artefact is a **one-page summary** — not the full scoring table, which has too much internal jargon.

Contents of the one-pager:

- **Top-N candidates**, typically 3–5, with Impact / Likelihood / Effort / Score as a compact table.
- **One sentence per factor** justifying the score. If you cannot justify a factor in one sentence, you have not understood the candidate well enough yet.
- **Routing decision** for each — build, spike, defer, or hand off.
- **For hand-offs**, name the specific peer role (`agentic-ai-engineer`, `applied-ai-engineer`, `ai-augmented-analyst`, `ai-augmented-consultant`). Vague "hand to engineering" is a signal that you have not identified the right lane.
- **For spikes**, name the decision criterion that would move the score. One sentence. The criterion must be checkable at the end of the spike.
- **For defers**, name the condition under which this candidate comes back ("return if volume grows above X per month", "return if the sponsor named in A changes").

The one-pager fits on one screen. Everything else is backing material.

Collect the signature in writing — a Teams message, an email reply, a signed printout. Chapter 03 said the same thing about the AS-IS; it applies doubly here because the backlog commits budget.

## Routing low-confidence items to a spike

### What a spike is

A **spike** is a time-boxed investigation of 1–5 days. Its output is **evidence**, not a shippable workflow. The output moves a factor on the backlog score from its current value to a higher (or lower) value with better grounding.

A spike is not:

- A half-built workflow that "we'll finish next quarter". That is a stalled build, not a spike.
- An open-ended research project. A spike has a defined question, a defined decision criterion, and a defined end date.
- A disguised scope expansion. A spike that needs three weeks is not a spike.

### When to spike

- **Likelihood = 1 or 2.** Any single factor scored with insufficient evidence.
- **Low-confidence rows in chapter 04's projection.** If the automation-feasible share rests on an unverified benchmark, spike to verify before committing.
- **Pattern ambiguity.** If chapter 06's AI-assist vs AI-automate decision is genuinely open, spike to decide.

### When not to spike

- **High-evidence, low-impact rows.** The candidate is understood; it just is not worth doing. **Defer** or **decline**, do not spike.
- **High-evidence, out-of-lane rows.** The candidate is not in your lane (per mod-101 chapter 04). **Hand off** to the correct peer, do not spike.
- **Rows that need an entirely new platform.** The question is bigger than a spike. Escalate to `ai-enablement-lead` (level 45) or `agent-platform-engineer` (level 40) for platform scope.

### The spike brief

A spike brief is a half-page document. Four fields:

- **Question.** One sentence. "Can we obtain a counted source for close-exception frequency within one week?"
- **Evidence to gather.** List of specific artefacts — "mailbox count", "sponsor confirmation of availability", "sample of 50 anonymised PDFs".
- **Decision criterion.** The condition under which Likelihood moves to 4+. "If the mailbox count returns a number within 20% of the sponsor's estimate AND a sponsor is signed, Likelihood moves to 4."
- **Timebox.** Number of calendar days. Default 3; maximum 5.

If a spike runs out of time without the criterion being met, the candidate does not get a second spike — it moves to **defer** with a return condition. Second spikes almost always become stalled builds in disguise.

## Hand-off rules, restated

When a candidate scores for hand-off rather than build, the right peer depends on what the candidate actually is. Restating from mod-101 chapter 04 and previewing chapter 06:

| If the candidate is actually… | Hand off to | What you send them |
|---|---|---|
| An agent — topology discovered at run time, tool-using, goal-directed | `agentic-ai-engineer` (peer, level 30, AI Engineering) | Intake, AS-IS/TO-BE, your note on why this is an agent not a workflow |
| An application with a UI, backlog, release pipeline | `applied-ai-engineer` (peer, level 30, AI Engineering) | Intake, user stories (even if rough), AS-IS/TO-BE if one exists |
| Analyst or consulting work the AS-IS implies | `ai-augmented-analyst` or `ai-augmented-consultant` (peers, level 30, AI Workforce) | Intake, pain-point inventory, process context |
| A platform-scope initiative | `agent-platform-engineer` (level 40) or `ai-enablement-lead` (level 45) | One-pager framing the program scope |
| A compliance artefact | `ai-governance-analyst` (level 15) via `ai-risk-engineer` (peer, level 25) if there is a risk dimension | Intake, any governance-gate triggers identified |

Keep the hand-off package versioned. If the peer comes back three weeks later with questions, you want to know which version of the intake and AS-IS they are working from.

## Anti-patterns

- **The 3 × 3 × 3 score.** Everything is a 3. This is a sign the specialist has not actually thought about the candidate — every factor needs one sentence of justification, and "3 because it's a 3" does not count.
- **Impact as the only lever.** The specialist scores Impact aggressively to force a candidate up the ranking. Likelihood and Effort are pushed into rounding errors. Any peer specialist reading the backlog can spot this; so can a finance partner. Do not do it.
- **"Strategic" as a score fudge.** The candidate scores 2-2-2 but someone labels it "strategic" and bumps it to the top. If the sponsor insists on a strategic candidate, keep its honest score and add a separate column for strategic override. Do not hide it in the numbers.
- **Hidden low-confidence rows.** The specialist buries low-Likelihood rows at the bottom of the list rather than marking them for spike. The sponsor never sees that there is a decision to be made. These rows later surface as surprises.
- **Scoring without a baseline.** Chapter 04 is not optional. A candidate without a baseline has no Impact score; a candidate without an Impact score is not scorable at all. Score it with the baseline or leave it in the pre-score queue.
- **Spike as "we'll see".** Spikes have questions, criteria, and timeboxes. If a spike does not, it is a stall.

## Chapter summary

- Score = Impact × Likelihood × Effort, each on 1–5. Range 1 to 125. Any single factor can veto the row because the product falls fast.
- Impact anchors in chapter 04's baseline. No baseline, no Impact score.
- Likelihood is the most over-scored factor. All six Likelihood-5 conditions must hold. Any one missing drops it.
- Effort is the specialist's own call, inverted so 5 = cheap. Peer-review contested Effort scores.
- Sponsor sign-off is a one-page summary with routing decisions. Collect signatures in writing.
- Low-confidence candidates spike with a defined question, criterion, and timebox. Spikes never run twice; a failed spike defers.
- Hand off correctly — name the specific peer role. Vague hand-offs route badly.
- Six anti-patterns to catch: 3 × 3 × 3 scores, Impact-only levers, "strategic" fudges, hidden low-Likelihood rows, score-without-baseline, and the "we'll see" spike.
