# Exercise 02: Zapier AI Actions Build Drill

*Effort: ~2-3 hours of hands-on build time. Output: one working Zap (or exportable share link) plus two short written notes.*

## Objective

Build a real, end-to-end Zap that invokes an AI step and uses either Zapier Tables or Zapier Interfaces as a first-class part of the data flow. Then step back and write down the first two places this same Zap would stop being a good fit for Zapier — so you practice recognizing when a level-25 workflow specialist should escalate to a heavier platform instead of forcing the tool.

## Prerequisites

- Completed chapter 03 of this module (Zapier AI Actions, Tables, Interfaces).
- Completed mod-101 chapter 04 (workflow vs application vs agent vs platform) — you will lean on these distinctions in the "when this Zap breaks Zapier" note.
- A Zapier account you can log into. The built-in LLM step (AI by Zapier) requires a paid Zapier plan — Professional and above per the [Zapier pricing page](https://zapier.com/pricing) — so a free-tier account is fine for the trigger and action work but not for the AI step itself.
- At least one external account you can connect as a trigger or action (e.g., a shared Gmail, a form tool, a Slack workspace, a Google Sheet). If you cannot connect a real app, use Zapier's built-in webhook or schedule trigger.

## Deliverables

1. **A published Zap.** Either leave it turned on in your account, export it as a template, or share a Zap share link / ZIP of screenshots so a reviewer can see every step and its configuration.
2. **A 1-page note (`zap-notes.md` or similar)** covering:
   - the trigger (what fires the Zap and why that trigger)
   - the AI Action step: which action, the full prompt you used, and what fields you mapped in
   - whether you used Zapier Tables or Zapier Interfaces, and why that beat a one-off step
   - a plain-English data-flow description from trigger to final action
3. **A second short note titled "When this Zap breaks Zapier"** that names **two specific limits** of this exact Zap that would force a move to a heavier platform (for example n8n, a custom app, or an agent framework). "Specific" means you can point at the step, field, or volume — not a generic "it won't scale."

## Steps

1. Pick one of the canned scenarios (or propose your own and get it signed off):
   - **Support-ticket triage** — new ticket in → classify → auto-draft a reply for low-complexity, hand off to a human for high-complexity.
   - **Inbound-lead qualifier** — new form submission → enrich + classify → write to a CRM and to a Table of recent leads.
   - **Weekly digest** — scheduled trigger → pull last week's records → AI summarise → email the digest, with an Interface as the config front door.
2. Write a one-paragraph problem statement before you touch Zapier: who the user is, what triggers the Zap, and what "done" looks like for a single run.
3. Set up the trigger in Zapier and run it once with real or fake test data so you have a sample event to map from.
4. Add the built-in AI step — currently labelled **AI by Zapier** in the Zap editor, with a built-in model selector (no external OpenAI/Anthropic/Gemini account required, though BYOK is supported). Configure it against your trigger data, write the prompt in the Zap (do not paste a prompt you have not tested), and run the step so you have real output — not a stub.
5. Decide: Tables or Interfaces? Add whichever one your scenario needs, and write one sentence in your notes explaining why the other was the wrong choice here.
6. Wire the remaining action step(s) that complete the workflow (send email, post to Slack, update CRM, write a Table row, etc.). Map fields explicitly — avoid blind pass-through.
7. Run the full Zap end-to-end on at least two different test inputs, including one that should take a different branch or produce a visibly different AI output.
8. Turn the Zap on, then export / share it so a reviewer can inspect every step.
9. Write `zap-notes.md` covering trigger, AI Action prompt, Tables-or-Interfaces choice, and data flow.
10. Write the "When this Zap breaks Zapier" note with two specific limits (see acceptance criteria).

## Acceptance criteria

- The Zap runs end-to-end on test data without manual intervention between steps.
- The AI Action is actually invoked on each run and its output is used downstream — it is not stubbed, hard-coded, or bypassed.
- Zapier Tables OR Zapier Interfaces is used, and the 1-page note explains in writing why it beat a one-off step (e.g., why a Table beat just emailing the row, why an Interface beat a hard-coded config).
- The AI Action prompt is written down verbatim in the note, with the input fields it references.
- The data-flow description in the note matches what a reviewer sees when they open the Zap (no missing steps, no imagined ones).
- The "When this Zap breaks Zapier" note names **two specific limits** — each limit must point at a concrete step, field, data volume, latency need, or governance need in *this* Zap, not a generic complaint.
- At least two distinct test runs are shown (screenshots or Zap history references) and they produce different AI outputs or take different branches.

## Stretch goals

- Rebuild the same workflow on **n8n** (self-hosted Community edition includes the [AI / LangChain nodes](https://docs.n8n.io/advanced-ai/) at no cost; n8n Cloud paid plans and the free trial also include them) and write a 1-page comparison: what was easier, what was harder, and where the AI step ended up structurally different.
- Add a **Path** (Zapier's branching step) for a second branch of the workflow, then document in one paragraph whether the Zap stayed maintainable or whether the second branch is the signal that this workflow has outgrown Zapier.
- Replace the AI Action prompt with a version that returns structured JSON and map individual JSON fields into later steps, instead of passing a free-text blob downstream.
- Add a lightweight evaluation: log every AI output into a Table and tag 10 runs by hand as pass/fail, then write two sentences on what the failure modes were.

## What good looks like

- A reviewer can open your Zap, read `zap-notes.md`, and reproduce a test run without asking you any questions.
- The Tables-or-Interfaces choice is defended on workflow grounds (persistence, reuse, a human front door) — not "because the exercise asked for it."
- The "when this breaks Zapier" note reads like something you would actually say in a design review: the two limits are concrete enough that a peer could agree or disagree with them.
