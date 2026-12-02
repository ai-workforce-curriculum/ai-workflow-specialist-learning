# Exercise 04: Governance Awareness and Gate Routing Drill

**Estimated effort:** 2 hours · **Output:** gate-routing worksheet across 6 workflow briefs + one escalation email

## Objective

Train the recognise-and-route reflex the governance chapter describes. You will take six workflow briefs, decide which governance gates each one triggers across NIST AI RMF, ISO/IEC 42001, EU AI Act Articles 14 and 50, and OWASP Top 10 for LLM Applications, and route each gate to the correct owner. Then you will write one escalation email for the brief with the most live gates.

The acceptance bar is *correct recognition and correct routing* — not correct legal interpretation. If any step requires a legal opinion, the deliverable is to escalate to legal, not to answer.

## Prerequisites

- Chapter 05 of this module.
- Chapters 01 and 02 (for the deferral contract you will cite).
- Open tabs on the four primary sources:
  - [NIST AI RMF 1.0 (AI 100-1)](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf) and the [GenAI Profile (AI 600-1)](https://airc.nist.gov/AI_RMF_Knowledge_Base/AI_RMF/Uses/GenAI-Profile)
  - [ISO/IEC 42001:2023](https://www.iso.org/standard/81230.html)
  - [EU AI Act (Regulation 2024/1689)](https://eur-lex.europa.eu/eli/reg/2024/1689/oj), focusing on Articles 14 and 50
  - [OWASP Top 10 for LLM Applications](https://owasp.org/www-project-top-10-for-large-language-model-applications/)

## Deliverables

1. `gate-routing-worksheet.md` — one row per brief, filled in with the fields below.
2. `escalation-email.md` — one escalation email, 150–300 words, for the brief that has the most active gates.

## The worksheet columns

For each brief, your worksheet row must include:

| Column | What to fill in |
|---|---|
| Brief | The brief verbatim. |
| Data classes handled | What kinds of data the workflow touches (public, internal, confidential, PII, protected health info, EU personal data, etc.). |
| NIST AI RMF touchpoints | Which of Govern / Map / Measure / Manage activate, and one sentence why. Note any GenAI Profile risk that activates by name. |
| ISO/IEC 42001 touchpoints | Does registering this workflow create AIMS obligations? If yes, what? |
| EU AI Act Art. 14 (oversight) | Is this plausibly high-risk under Annex III? One sentence. If yes, what Article 14 measures the design implies (reviewer screen, kill-switch, intervention path, etc.). |
| EU AI Act Art. 50 (transparency) | Is the output consumed by a person interacting with it, or is the content synthetic / possibly mistakable? One sentence. |
| OWASP LLM Top 10 | Which risks on the current list activate, and one sentence for each. |
| Owner(s) to route to | Named owner(s), from your deferral contract, for each live gate. |
| Your next concrete action | The one next thing *you* do (file a ticket, book a meeting, write a brief for legal, etc.). |

## Steps

1. Read each brief twice. Identify the data classes before anything else — the data classes are the single strongest signal for gate activation.
2. For each framework, consult the trigger lists in chapter 05 and the primary source. Mark a gate as *active* only when you can state the trigger in one sentence. If you cannot, it is not active.
3. For every gate marked active, name an owner. If your deferral contract does not cover the gate yet, flag the row and amend the contract — do not leave a gate without an owner.
4. Write the escalation email for the brief with the most active gates. The email must (a) state the workflow's purpose in one sentence, (b) list the gates you believe apply, (c) *not* interpret them, and (d) propose a 30-minute meeting with a specific set of attendees and a proposed agenda.
5. Verify: for every claim you make about the EU AI Act, OWASP, NIST RMF, or ISO/IEC 42001, re-check the primary source. If you are unsure, flag the claim `<!-- needs-research -->` rather than guess.

## The six briefs

1. **Internal competitive-intelligence digest.** A workflow that pulls public blog posts and press releases from a list of competitors, summarises each, and emails the digest to the strategy team daily. No personal data; all sources public.
2. **Resume-screening assistant.** A workflow that reads inbound resumes, extracts a structured profile, and ranks candidates for a given job req. Live only in the Dublin office; the hiring team acts on the ranking.
3. **Customer-service auto-reply drafter.** A workflow that reads inbound customer emails (U.S. B2C customers), drafts a reply grounded in the company's public knowledge base, and queues the draft for human send in Zendesk.
4. **Medical-records summariser.** A workflow that reads patient medical records from the EHR for the attending physician, produces a two-paragraph summary, and surfaces it in the physician's charting system. U.S. deployment; HIPAA-scope data.
5. **Marketing-copy generator.** A workflow that generates social-media captions and image alt-text for the marketing team, surfaces them in a review queue, and — on human approve — posts to LinkedIn and X. Posts are public-facing.
6. **Autonomous ad-spend pauser.** A workflow that monitors four ad accounts, and — when a performance signal crosses a threshold — pauses ad spend without human review, up to a weekly budget cap. Decisions affect campaign reach but not persons.

## Acceptance criteria

- Every brief has a row with every column filled in or explicitly marked *not applicable* with one sentence why.
- Every active gate has a named owner routed from your deferral contract.
- The escalation email is 150–300 words, lists gates without interpreting them, and proposes a meeting with a specific attendee list.
- No claim in the worksheet attributes a legal opinion to the author. Where a legal decision is required, the cell says so and routes to legal.
- Any claim about the four frameworks that cannot be verified against the primary source is marked `<!-- needs-research -->`.

## Stretch goals

- **Build the cheat sheet.** Convert chapter 05's gate-routing matrix into a one-page Markdown reference you would pin above your desk. Include the Article 14 / 50 trigger wording verbatim from the regulation (short extracts under fair use).
- **Draft an alternative design.** For brief 4 (medical records), draft a two-paragraph alternative design that explicitly implements Article 14 measures (even though the brief is a U.S.-only deployment — this is practice for the EU-adjacent version you will see one day). Name the specific reviewer screen, intervention actions, and kill-switch design.
- **Peer review.** Hand the worksheet to a peer who has not read chapter 05. Ask them which rows surprised them. Note which gates were the least obvious — those are the ones you will need a job aid for in the long run.
