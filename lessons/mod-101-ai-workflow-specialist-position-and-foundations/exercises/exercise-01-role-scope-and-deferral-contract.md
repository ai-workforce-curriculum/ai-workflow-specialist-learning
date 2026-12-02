# Exercise 01: Role Scope and Deferral Contract

**Estimated effort:** 2 hours · **Output:** one Markdown page + a short review script

## Objective

Produce a one-page **deferral contract** you could publish on day one of an AI Workflow Specialist role at a real or hypothetical company. The contract must map every category of work that can land on the role to a primary owner, name your contribution if any, and include an escalation path. Afterwards, draft a two-minute script you would use to walk a new manager through it.

The purpose of this exercise is not vocabulary; it is defensibility. Every row you keep — or hand away — must be one you can justify under push-back.

## Prerequisites

- Chapters 01 and 02 of this module.
- A target company context in mind. Pick one of: your current employer, a public company whose AI organisation you can research, or the hypothetical company in the appendix below.

## Deliverables

1. `deferral-contract.md` — the contract itself, in the three-column + footer structure from chapter 02.
2. `review-script.md` — a 150–300 word script you would read aloud to walk a new manager through the contract.

Save both under your own working repo. Do not commit either into this curriculum repo.

## Steps

1. **Pick the organisation context.** Write one paragraph at the top of `deferral-contract.md`: what the company is, which other AI roles exist on the org chart (even by proxy — a "Director of AI Quality" who in effect does `ai-eval-engineer` work counts), and what governance posture the company operates under (if any).
2. **List the categories of work.** Start from the table in chapter 02 and edit. Add rows for categories specific to your organisation (e.g., "Build a Copilot Studio agent that hits our Salesforce Sandbox"). Remove rows that do not exist in your organisation (e.g., if you have no RAG team, note the category and leave the primary-owner column saying `unassigned — raise`).
3. **Assign primary owners.** Use real role names from the organisation where possible (person-free titles only — no individual names). For every row *you do not own*, you must name an owner.
4. **Write your contribution column.** For every row, write one sentence on what *you* contribute. "None" is a valid answer and often the correct one. "Own" is also valid. Avoid soft phrases like "support" or "collaborate" — write the specific artifact you hand off or own.
5. **Draft the escalation footer.** Two items: (a) what you do when the primary owner disagrees or is unavailable, and (b) who signs off on exceptions.
6. **Review for anti-patterns.** Open the review checklist (below) and fix every row that fails.
7. **Write the review script.** Draft `review-script.md` — the two-minute walk-through you would give a new manager. Speak in the first person. Reference the three or four rows most likely to surprise them.

## Review checklist

Your contract fails if *any* of these are true:

- [ ] A row names "AI stuff" or any phrase you could not Google for.
- [ ] The *AI Workflow Specialist contribution* column reads "collaborate" or "support" for any row.
- [ ] Any row where you are *primary owner* has no observable artifact (deliverable) attached to it.
- [ ] Any row has no primary owner at all (unless it is explicitly marked `unassigned — raise`).
- [ ] The escalation footer does not name a human-level process (e.g., "weekly AI review forum" or "monthly governance forum").
- [ ] You have not had the draft reviewed by at least one named peer / proxy before publishing. (For the exercise, write down whose review you would seek and why.)

## Acceptance criteria

- The contract has ≥20 rows and covers every category called out in chapter 02.
- Every row names a primary owner or is explicitly flagged `unassigned — raise`.
- Every `AI Workflow Specialist contribution` cell is a specific, observable action (own, author, configure, hand off X to Y, file ticket, etc.).
- The escalation footer names (a) a forum and (b) a sign-off path.
- The review script is ≤ 300 words, reads naturally in two minutes, and highlights ≥ 3 rows a new manager might contest.

## Stretch goals

- **Proxy mapping.** If the target company does not have exact `ai-risk-engineer` / `ai-eval-engineer` / `ai-governance-analyst` roles, map each category to the closest-fit actual role and write a short note (one line each) on *why* that proxy is the right fit.
- **Anti-brief rehearsal.** Draft three short Slack messages that would land on you as an AI Workflow Specialist at this company. For each, cite which row of the deferral contract you point the sender at and what you say.
- **Quarterly refresh plan.** Write a one-paragraph plan for how you will refresh the contract every quarter — what signals you watch for (new hires, re-orgs, framework updates) and where you log changes.

## Appendix: hypothetical company (use if you do not have a real target)

> **NorthStar Life.** A mid-sized U.S. life-insurance carrier, 3,800 employees, Microsoft 365 enterprise, Salesforce Financial Services Cloud, ServiceNow, Workday. ISO 27001 certified; pursuing ISO/IEC 42001. One `ai-governance-analyst`, one `prompt-engineer` embedded in the marketing team, no `rag-engineer` or `ai-eval-engineer` roles filled yet. You are being hired as their first AI Workflow Specialist to work out of the Operations AI CoE.
