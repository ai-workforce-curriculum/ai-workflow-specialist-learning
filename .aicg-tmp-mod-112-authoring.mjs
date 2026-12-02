export const meta = {
  name: 'mod-112-authoring',
  description: 'Author lecture chapters, exercises, README, and resources for mod-112 Change Management and Enablement',
  phases: [
    { title: 'Lecture chapters' },
    { title: 'Exercises' },
    { title: 'Index and resources' },
  ],
}

const MOD_DIR = '/home/rook/ai-infra-curriculum/ai-workflow-specialist-learning/lessons/mod-112-change-management-and-enablement'

const CHAPTER_INDEX = [
  { num: '01', slug: 'change-management-landscape-and-adoption-surfaces', title: 'Change management landscape and the three adoption surfaces' },
  { num: '02', slug: 'the-sop-users-actually-read',                      title: 'The SOP the users actually read' },
  { num: '03', slug: 'the-runbook-the-operator-opens-when-it-breaks',    title: 'The runbook the operator opens when it breaks' },
  { num: '04', slug: 'the-playbook-override-escalate-retire',            title: 'The playbook — override, escalate, retire' },
  { num: '05', slug: 'demo-quick-start-and-office-hours',                title: 'Demo, quick-start, and office hours as the enablement loop' },
  { num: '06', slug: 'objection-handling-at-specialist-altitude',        title: 'Objection handling at specialist altitude' },
  { num: '07', slug: 'adoption-signal-capture-and-churn',                title: 'Adoption signal capture and churn' },
  { num: '08', slug: 'hr-people-and-ld-coordination-handoff',            title: 'HR / People / L&D coordination handoff' },
  { num: '09', slug: 'certifications-and-credentials-portfolio',         title: 'Certifications and credentials portfolio' },
  { num: '10', slug: 'lane-boundary-to-ai-enablement-lead',              title: 'Lane boundary — ai-enablement-lead' },
]

const EXERCISE_INDEX = [
  { num: '01', slug: 'sop-runbook-and-playbook-authoring-drill', title: 'SOP, runbook, and playbook authoring drill', pairs: '02 + 03 + 04' },
  { num: '02', slug: 'demo-and-quick-start-authoring-drill',     title: 'Demo and quick-start authoring drill',         pairs: '05' },
  { num: '03', slug: 'objection-handling-drill',                 title: 'Objection handling drill',                     pairs: '06' },
  { num: '04', slug: 'adoption-signal-capture-and-churn-drill',  title: 'Adoption signal capture and churn drill',      pairs: '07' },
  { num: '05', slug: 'hr-and-ld-coordination-handoff-drill',     title: 'HR and L&D coordination handoff drill',        pairs: '08' },
  { num: '06', slug: 'certifications-and-credentials-portfolio-planner', title: 'Certifications and credentials portfolio planner', pairs: '09' },
]

const CHAPTER_TABLE_MD = CHAPTER_INDEX.map(c => `| ${c.num} | [${c.title}](${c.num}-${c.slug}.md) |`).join('\n')

const SHARED_SPEC = `
# Module context (shared across every chapter/exercise agent)

**Module:** \`mod-112-change-management-and-enablement\` — Change Management, Enablement, and User-Facing Communication.
**Role:** \`ai-workflow-specialist\` (level 25, AI Workforce family).
**Position in track:** Follows \`mod-111-roi-and-productivity-measurement\`. Prior modules cover BPMN/process discovery (102), low-code platforms (103), LLM APIs (104), prompt engineering (105), RAG (106), agent configuration (107), observability/evaluation (108), guardrails/data governance (109), deployment/lifecycle (110), and ROI (111).
**Follows into:** the \`ai-enablement-lead\` upward lane (level 45, AI Workforce) is the explicit handoff for enterprise-program enablement scope. The parallel upward lane is \`ai-augmented-team-manager\` (level 40, AI Workforce) for team composition / hiring / mentoring. This module names both in chapter 08 and chapter 10 specifically.

## The ten chapters of mod-112 (use these titles and filenames verbatim for cross-references)

${CHAPTER_INDEX.map(c => `- Chapter ${c.num} — [${c.title}](${c.num}-${c.slug}.md) → \`${c.num}-${c.slug}.md\``).join('\n')}

## The six exercises (scaffolded filenames are FIXED)

${EXERCISE_INDEX.map(e => `- Exercise ${e.num} — [${e.title}](exercises/exercise-${e.num}-${e.slug}.md) pairs with chapter ${e.pairs}`).join('\n')}

## Learning objectives for the whole module

- Write the SOP, runbook, and playbook the people who use the workflow actually read — including when to override the workflow, when to escalate, when to retire it.
- Record a short end-user demo (Loom or video) and a quick-start guide; run office hours on cadence; feed the questions back into the SOP.
- Handle common objections — job displacement, trust / quality, control, 'we tried this before' — with a straight answer and a measurement commitment.
- Capture adoption signal (who runs the workflow, how often, where it stalls) and feed it into the backlog; track churn.
- Coordinate with HR / People / L&D when a workflow changes the shape of a job — this role surfaces the signal, the ai-augmented-team-manager (level 40) and ai-enablement-lead (level 45) own the program response.
- Author the role's certifications / credentials plan — Microsoft PL-200 Power Platform Functional Consultant, Microsoft AI-102 AI Engineer Associate, Zapier Certified Expert, n8n community credentials, Google Cloud Agent Builder learning path, AWS AI Practitioner — and know which signals weigh in enterprise hiring vs. learning-only value.
- Cite the boundary to \`ai-enablement-lead\` (higher, level 45, AI Workforce) on enterprise-program enablement, learning architectures, and cross-functional change at program scope.

## Lane ownership rules (repeat verbatim where relevant)

- The level-25 specialist OWNS: the SOP that users of ONE workflow consult; the runbook that operators of ONE workflow consult when it breaks; the playbook with override / escalate / retire criteria for ONE workflow; the demo and quick-start for ONE workflow; the biweekly office hours attached to the specialist's own portfolio; the per-workflow objections log; the per-workflow adoption dashboard; the HR / L&D signal the specialist SURFACES upward when the shape-of-job changes; the specialist's own certifications and credentials roadmap.
- The specialist does NOT own: program-scope enablement curricula or learning architectures (goes to \`ai-enablement-lead\`); team composition, hiring, or performance management (goes to \`ai-augmented-team-manager\`); organisation-wide communication plans (goes to \`ai-enablement-lead\`); job description rewrites and compensation band changes (goes to HR / People, with the team manager as the partner); legal opinion on worker-displacement obligations (goes to employment counsel). The specialist SURFACES the signal; does not AUTHOR the program response.

## Required style / tone

- Match the dense long-paragraph, specific-and-concrete, confident-voice style of \`lessons/mod-111-roi-and-productivity-measurement/\`. Read the 01-roi-measurement-landscape chapter if needed to calibrate.
- Use CAPS for emphasis sparingly (OWNS, DOES NOT, SAVED, SHIFTED, RETIRED-style). Do not use bold-for-emphasis on single words.
- Em dashes are heavily used in the voice. OK.
- Each chapter opens with a framing paragraph that ties back to the prior chapter or module.
- Include a "motivation / failure modes this chapter prevents" section with 3 or 4 concrete, anonymised composite scenarios (never a real named company).
- Include a vocabulary primer where the chapter introduces new terms that later chapters use.
- Include a "how this chapter connects" section at the bottom (one bullet per back-reference, one bullet forward).
- Include a "chapter summary" bulleted list at the bottom.
- When the chapter has subsections that each map to a core concept, title them with ### and keep their structure parallel.
- Cross-reference sibling chapters by their exact filename above. Cross-reference prior modules by \`../mod-10X-slug/\` paths — these are REAL paths; the prior modules exist.

## Factual rigor (the single most important constraint)

- Do NOT invent metrics, benchmarks, named companies, named case studies, or specific percentages ("adoption dropped 47%", "office hours attendance rose 3x"). Use anonymised composites when illustration is needed.
- Do NOT invent product URLs, certification URLs, or specific syllabi beyond what you are confident is current.
- When you are tempted to cite a specific statistic or a specific product URL, EITHER omit it OR write \`<!-- needs-research: specific question to resolve -->\` directly inline in the markdown. The \`needs-research\` marker is a first-class convention in this repo and blocks auto-merge; use it liberally when you need to assert a fact you cannot verify from training knowledge alone (certification exam names, specific product capabilities, specific URL paths, specific pricing). A chapter with 5 well-scoped \`needs-research\` markers is strictly better than a chapter with 0 markers and 1 fabricated statistic.
- When you reference Microsoft PL-200 / AI-102, Zapier Certified Expert, n8n community credentials, Google Cloud Agent Builder learning path, and AWS AI Practitioner by name: name them, but mark exact exam-code details, pricing, and current syllabi as \`<!-- needs-research -->\` since these drift.
- Do NOT make statements like "research shows" or "studies find" without a specific citation to a real primary source. Prefer "the Prosci ADKAR model names ..." (framework fact, citable to Prosci) over "studies show change management reduces adoption risk by 60%".

## Repository conventions

- Write files with Markdown H1 (\`# Title\`) at the top. One blank line, then prose.
- Use fenced code blocks for YAML / JSON / Python when you include a template.
- Tables use GitHub-flavored pipes.
- File system: this module is at \`${MOD_DIR}\`. Chapter files live at the module root. Exercises live at \`${MOD_DIR}/exercises/\`.
- Scope guard: edit ONLY files under the module directory. Do not touch other modules, other lessons, or the solutions repo.
- When cross-referencing within the module, use the markdown link format \`[chapter N — title](NN-slug.md)\` or \`[chapter N](NN-slug.md)\`. Use whichever reads more naturally.
`.trim()

// ────────────────────────────────────────────────────────────────────────────
// Per-chapter detailed briefs
// ────────────────────────────────────────────────────────────────────────────

const CHAPTER_BRIEFS = {
  '01': `
### Chapter 01 brief — change management landscape and the three adoption surfaces

**Mission.** Frame the module. Position the change-management / enablement work as the complement to the mod-111 ROI discipline — the ROI case the sponsor signed is the SUBSTRATE this chapter's three surfaces run on top of. Without the adoption surfaces, the signed ROI case is a PROMISE the specialist cannot cash.

**Target length.** 25–35k characters. This is the long framing chapter; later chapters are each ~15–25k.

**Required structure.**

1. **H1 title**: "Change management landscape and the three adoption surfaces".
2. **Framing paragraph(s)** tying back to mod-111 explicitly — the shippable workflow (mod-110) became a defensible investment (mod-111), and now has to become a WORKFLOW PEOPLE ACTUALLY USE (mod-112). The ROI card the sponsor signed is the substrate; adoption is the live question. Make clear: a workflow that is shippable, defensible, and unused is a workflow that fails at the two-quarter review.
3. **Motivation: failure modes this framing prevents.** 4 anonymised composite scenarios (vendor-neutral, no real companies). Each scenario names a failure, pins it to a later chapter that is the remedy, and sketches the mechanism briefly. Candidates:
   - "The SOP was a 42-page Confluence page nobody opened; users invented their own shadow path"  → chapter 02
   - "The workflow broke at 3am; the on-call engineer could not tell what was wrong from the runbook, rolled back, and the specialist discovered only the next morning" → chapter 03
   - "Users kept bypassing the workflow for the hard cases but nobody had written down when they SHOULD — the audit trail disappeared" → chapter 04
   - "The sponsor's finance partner asked 'how many people are actually using this' and the specialist had no number" → chapter 07
4. **Three audiences** for the enablement work (keep these three distinct — do not collapse):
   - END USERS — the people whose desk the workflow lives on. They read the SOP and the quick-start. They do NOT read the runbook.
   - OPERATORS / ON-CALL — the engineers and ops staff who respond when it breaks. They read the runbook. They do NOT read the SOP.
   - SPONSORS & PARTNERS (including HR / L&D / the team manager) — the people whose budget and headcount decisions the workflow changes. They read the adoption dashboard, the objections log, the HR signal memo, and the certifications-and-credentials plan.
5. **The three adoption surfaces** (mirrors mod-111's "four measurement surfaces" framing):
   - Surface 1 — DOCUMENTATION (chapters 02, 03, 04): SOP for users, runbook for operators, playbook for override / escalate / retire.
   - Surface 2 — ENABLEMENT (chapters 05, 06): demo + quick-start + office hours as the running feedback loop; objection handling as the structured response to resistance.
   - Surface 3 — SIGNAL (chapters 07, 08): adoption dashboard + churn + the shape-of-job signal that gets surfaced to HR / People / L&D.
   For each surface: one paragraph on what it is, what artefact(s) it produces, who owns it at level 25, what is OUT of the level-25 lane.
6. **The certifications & credentials bookend** — a short section on why chapter 09 sits in this module (role identity, hiring signal, learning sequencing).
7. **Lane-boundary preview** — one paragraph each on the upward handoffs to \`ai-augmented-team-manager\` (level 40) and \`ai-enablement-lead\` (level 45). The full handoff mechanic is in chapter 10 for the enablement lead and chapter 08 for the team manager — this is the preview.
8. **Vocabulary primer** — define: SOP, runbook, playbook, override, escalation, retirement, quick-start, demo loom, office hours, objection log, adoption dashboard, churn, DAU/WAU/MAU (as workflow-scope concepts, not product), shape-of-job change, credential, certification, learning path. Keep each definition one or two sentences.
9. **Chapter preview table** — rows for chapters 02–10 with a one-sentence hook per chapter.
10. **How this chapter connects** — bullets for backward (mod-108, mod-109, mod-110, mod-111) and forward (next chapter 02).
11. **Chapter summary** — 8–12 bullets.

**Grounding to use.** Prosci / ADKAR is the single most-cited change-management framework in enterprise AI enablement. Name it as a framework the specialist can read against, not the ONLY framework. Other names you can cite as frameworks: Kotter's 8 Steps, Bridges' Transition Model. Do NOT invent statistics about these frameworks.
`.trim(),

  '02': `
### Chapter 02 brief — the SOP the users actually read

**Mission.** Install the discipline of authoring a Standard Operating Procedure that the people who sit at the workflow's user-facing desk will actually read. The SOP is for the END USER audience from chapter 01, not for the operator or the sponsor.

**Target length.** 18–25k characters.

**Required structure.**

1. H1 title: "The SOP the users actually read".
2. Framing paragraph tying back to chapter 01's three surfaces. The SOP is surface 1, artefact 1 — the document the end user reads before they call the specialist.
3. **Motivation: three failure modes this discipline prevents.**
   - The 42-page Confluence page: comprehensive, unread, lives at a URL nobody bookmarked.
   - The video-only SOP: a Loom link with no transcript, no searchable text, no step list; the user cannot skim it when the trigger fires.
   - The SOP that lives only in the specialist's head: the workflow runs because the specialist is in the room; the moment the specialist leaves, invocation drops to zero.
4. **What a workflow SOP is (and is not).**
   - It is a user-facing document — role, scope, preconditions, invocation steps, what good output looks like, what bad output looks like, who to escalate to, review cadence, owner.
   - It is NOT the workflow's source code, the prompt library, the eval suite, or the runbook.
5. **The seven-section authoring template** (title each section clearly; include a fenced code block template at the end of this chapter the reader can copy):
   - (1) **Header** — workflow name, one-sentence purpose, owner (named person, not team), version number, last-reviewed date, next-review date.
   - (2) **Who this SOP is for** — the role of the end user, the system they're sitting in when they invoke it, the prerequisite access.
   - (3) **When to invoke it** — the exact trigger condition in plain English (not in BPMN). A plain-text decision rule the user can apply at their desk.
   - (4) **How to invoke it** — the steps. Numbered. Screenshots or a Loom link alongside the text, not instead of it. If the workflow is auto-triggered, this section becomes "What you should expect to see when it fires".
   - (5) **What good output looks like** — a concrete example of a valid result. The user's primary tool for calibrating whether to trust what the workflow returns.
   - (6) **What bad output looks like, and what to do** — named failure modes the user is likely to see, with the exact next action (retry, override, escalate, abandon). Points to the playbook from chapter 04 for the override and escalate paths.
   - (7) **Escalation, feedback, and ownership** — who to ping, which Slack channel, the office-hours calendar link from chapter 05, how to log a bug.
6. **The SOP's physical home** — where to put the SOP so users find it. Three loci: (a) inside the orchestration platform surface the user already sees, (b) one click from the trigger (if the trigger is a Slack slash command or a Teams button, the SOP is linked from the prompt that renders), (c) a canonical URL in the team's wiki that redirects don't break. Avoid the Confluence-only location.
7. **Versioning, review cadence, and the co-sign with mod-110's release notes.** Every SOP revision has a version number that matches a mod-110 release tag. A new workflow version does NOT ship until the SOP revision is drafted. Review cadence: 90 days default for stable workflows, 30 days for workflows in the first two quarters after launch, immediate on any incident classed INC-OWNER-SOP-GAP (see chapter 03 for incident classes).
8. **The SOP as a pull target from end users, not a push broadcast.** The user types a slash command, the bot replies with a ten-word summary and a "full SOP" link. The push mechanism is office hours (chapter 05) and the quarterly release note (mod-110 ch-03).
9. **A worked SOP example.** Author ONE concrete example SOP for a composite workflow (vendor-invoice triage from mod-111 ch-01 is the canonical composite in this track — reuse it so the reader has continuity). Author the actual SOP text — all seven sections filled in — as a fenced \`\`\`markdown block inside the chapter. Keep it realistic; mark any specific URL, vendor name, or exact Slack channel as \`<!-- needs-research -->\` or write it as a placeholder like \`{{org-ops-slack}}\`.
10. **Anti-patterns** — bullet list of 6–8 common failure modes (treating the SOP as a reference manual, embedding the system prompt in the SOP, no owner named, no review cadence, no "what bad output looks like" section).
11. How this chapter connects — back to chapter 01, forward to chapters 03 (runbook separates from SOP), 04 (playbook extends SOP's escalation section), 05 (office hours feeds into the review cycle), 07 (adoption signal tells the specialist which SOP sections are under-read).
12. Chapter summary — 8–10 bullets.
`.trim(),

  '03': `
### Chapter 03 brief — the runbook the operator opens when it breaks

**Mission.** Distinguish the runbook (operator-facing, breakage-response) from the SOP (user-facing, invocation). The runbook is surface 1, artefact 2 of the three adoption surfaces from chapter 01. The mod-110 runbook is the UPSTREAM — a shippability artefact. This chapter is about the HUMAN-OPERATOR runbook — the document an on-call engineer, platform-ops partner, or the specialist themselves pulls up on a laptop at 3am.

**Target length.** 18–25k characters.

**Required structure.**

1. H1 title: "The runbook the operator opens when it breaks".
2. Framing paragraph — this is NOT the SOP (chapter 02). The SOP is for the user whose job the workflow lives inside. The runbook is for the operator whose job is keeping it running. Different audience, different structure, different physical home. The mod-110 runbook from \`../mod-110-workflow-deployment-and-lifecycle\` chapter 05 (or whichever chapter owns operational artefacts in that module) is the basis — this chapter sharpens it for the specialist's level-25 ownership.
3. **Motivation: three failure modes.**
   - The user-and-operator-combined document — one giant page the operator has to scroll past the user content to reach the triage flowchart. At 3am, this is an actual blocker.
   - The runbook that only names symptoms, not causes — "HTTP 500 from provider" with no "likely means: rate limit, bad auth, or model deprecation; check this first".
   - The runbook that does not list escalation ownership — the operator doesn't know who to page.
4. **What a workflow runbook is.**
   - A symptom-indexed triage document. Starts from the signal the operator sees (alert text, red Langfuse trace, user Slack ping) and routes to a diagnosis + mitigation path.
   - Typically 1–3 pages. Longer and the operator stops reading.
5. **The runbook template** (seven sections; include a fenced code block template at the end):
   - (1) Header — workflow name, version, owner, last-reviewed date, next-review date, mod-108 trace link, mod-110 release tag.
   - (2) Observability pointers — alert sources, dashboards, trace query, log query. The operator should be one click from the live trace.
   - (3) Symptom-indexed triage table — rows: "what the operator sees" → "likely cause" → "first action" → "second action" → "escalate to". List 6–10 realistic symptoms: provider 5xx, provider 429 rate limit, auth token expired, prompt regression (new release), upstream data source outage, downstream webhook timeout, user-facing error, silent failure (workflow ran but produced empty output), cost spike (ties to mod-108 cost tile), evaluation regression (ties to mod-108 eval harness).
   - (4) Known failure modes — longer-form narrative of each symptom's remediation. One subsection per failure mode.
   - (5) Mitigation ladder — retry → degrade to a cheaper model → disable the workflow → fail open (if safe) or fail closed (default). The playbook from chapter 04 names the retirement criterion; the runbook names the disable-this-shift mechanic.
   - (6) Escalation ladder — the specialist first, then the platform-ops partner, then the sponsor if the workflow is sponsor-critical. Include a "do not escalate past X without evidence Y" line.
   - (7) Post-incident — the incident log template; the mod-108 trace citation that becomes evidence for the next SOP revision; the mod-111 quarterly-review hook.
6. **The co-authoring relationship with the platform-ops partner.** The specialist OWNS the workflow-scope runbook. The platform-ops partner (named role, likely a Site Reliability Engineer or a DevOps engineer) OWNS the platform-scope runbook the workflow sits on top of. Name the boundary: the specialist's runbook starts at the workflow entry and ends at the workflow exit; everything below (platform, provider connectivity, secret manager, network) is the platform runbook. A good specialist's runbook cites the platform runbook by link, not by inlining it.
7. **The runbook lives in operator surfaces.** PagerDuty-attached, in the Grafana / Langfuse alert annotation, in the team's ops Slack channel's pinned message. Not in Confluence only.
8. **A worked runbook example** — again use the vendor-invoice triage composite. Author ONE concrete runbook — all seven sections filled in — as a fenced markdown block.
9. **Anti-patterns** — bullets: symptom-only without diagnosis; one-giant-page that combines SOP and runbook; no escalation ownership; no observability pointers; runbook that references a dashboard URL that drifted.
10. How this chapter connects — back to chapter 02 (SOP contrast), forward to chapter 04 (playbook), lateral to mod-108 (observability feeds the runbook), lateral to mod-110 (release notes drive runbook revisions).
11. Chapter summary — 8–10 bullets.
`.trim(),

  '04': `
### Chapter 04 brief — the playbook: override, escalate, retire

**Mission.** Install the third document — the one most specialists skip. The SOP tells the user HOW to invoke; the runbook tells the operator HOW to recover when it breaks; the PLAYBOOK tells everyone WHEN NOT to use the workflow at all, WHEN to hand off to a human, and WHEN to retire the workflow.

**Target length.** 18–25k characters.

**Required structure.**

1. H1 title: "The playbook — override, escalate, retire".
2. Framing paragraph — the playbook is the document whose absence causes the most silent adoption decay. Users who do not know when to override invent their own override paths off-platform; workflows that have no retirement criterion run forever accumulating cost and risk.
3. **Motivation: three failure modes.**
   - The off-platform override: the user hit a case the workflow misclassified three times, started doing it manually off-platform, stopped logging it; six months later the workflow is cited in a quarterly review as "running smoothly" but it's only running on the easy cases.
   - The missing escalation trigger: the workflow has no "when to kick this to a human reviewer" rule; borderline cases silently get the model's default, including high-stakes ones.
   - The workflow that lives forever: the sponsor long since moved on, the use case changed, the workflow runs because nobody pulled the plug — and because the retirement criteria were never written.
4. **The three verbs: OVERRIDE, ESCALATE, RETIRE.** Dedicate a major section to each. For each verb:
   - Who the audience is (user / operator / specialist+sponsor respectively).
   - What the decision trigger is.
   - What the recorded action is (so the override / escalation / retirement is auditable).
   - Where the trigger ties back into the SOP (chapter 02) and the runbook (chapter 03).
   - Where the trigger ties into mod-111 chapter 07's quarterly review and mod-109's governance surface.

   **OVERRIDE** — the user decides this case should NOT go through the workflow. Requires: a reason tag (choose from a short controlled vocabulary — "ambiguous input", "high-stakes outlier", "policy-exempt case", "known workflow gap", "other, see note"). Requires logging to the override log (a lightweight append-only table in the team's ticketing system or a dedicated Slack channel the mod-108 trace cross-references). The override log is the most valuable input to the backlog from chapter 07.

   **ESCALATE** — the workflow or the user decides the case needs a human reviewer or a sibling workflow. The specialist author pre-declares the escalation ladder: first line reviewer, then senior reviewer, then exception path (ticket to a named queue). Agent-configured escalation (see \`../mod-107-agent-configuration-in-workflows\`) is a configuration of this rule, not a replacement. Escalations are also logged; the escalation rate is one of the canonical adoption signals from chapter 07.

   **RETIRE** — the workflow stops being run and its identity, policy card, and provisioned resources get revoked. Retirement is a conscious decision authored BEFORE the workflow lands (in the mod-111 chapter 05 workflow charter) and re-asserted at each mod-111 chapter 07 quarterly review. Retirement criteria are PUBLISHED, not implicit: write them as if-then rules ("if the deflection rate falls below X for two consecutive quarters AND the sponsor has not re-affirmed the KR, RETIRE"; "if the primary sponsor leaves without transfer, RETIRE at the next quarterly review"; "if a replacement workflow ships that subsumes this scope, RETIRE").

5. **The playbook as a short document.** 1–3 pages. Three subsections — one per verb — each with the trigger, the recorded action, the owner, the review cadence.
6. **The published-retirement-criteria rule.** Name it in bold caps-sparingly: the specialist DECLARES the retirement criteria WHEN THE WORKFLOW SHIPS, revises them WHEN A QUARTERLY REVIEW UPDATES THE WORKFLOW CHARTER, and OBEYS them when they trigger. A retirement criterion that only exists after the sponsor asks "should we kill this?" is not a retirement criterion, it's a reaction.
7. **The mod-109 governance tie** — retirement revokes the non-human identity from mod-109 ch-04, archives the policy card from mod-109 ch-03, removes the workflow from the mod-109 data-flow surface, and closes any outstanding risk-register entries. The retirement list is appended to the mod-111 chapter 07 quarterly review's RETIRED column.
8. **The mod-108 observability tie** — override rate, escalation rate, and workflow-run volume are the primary adoption signals from chapter 07. The playbook's trigger rules REFERENCE the signal thresholds; chapter 07 OPERATIONALISES the signal capture.
9. **A worked playbook example** — vendor-invoice triage composite. Author ONE concrete playbook — one page per verb — as a fenced markdown block.
10. **Anti-patterns** — bullets: no playbook at all; retirement criteria that only live in the sponsor's head; override log in an un-grep-able mailbox; escalation ladder that points only to the specialist (bottleneck); retirement that forgets mod-109 revocation.
11. How this chapter connects — back to chapters 02 and 03, lateral to mod-108 / mod-109 / mod-110 / mod-111, forward to chapters 05 (demos cover override and escalation), 07 (adoption signals operationalise the triggers).
12. Chapter summary — 8–10 bullets.
`.trim(),

  '05': `
### Chapter 05 brief — demo, quick-start, and office hours as the enablement loop

**Mission.** Install the enablement loop that complements the documentation from chapters 02–04 and that FEEDS BACK into the documentation. The demo + quick-start + office hours are three artefacts of ONE loop; the loop is the chapter's unit, not the three artefacts in isolation.

**Target length.** 18–25k characters.

**Required structure.**

1. H1 title: "Demo, quick-start, and office hours as the enablement loop".
2. Framing paragraph — the SOP is a reference the user pulls from; the demo and quick-start are a push the specialist delivers; office hours is the feedback channel back. Together they form the LOOP that keeps the SOP alive and the adoption curve moving.
3. **Motivation: three failure modes.**
   - The one-and-done launch demo: a 45-minute recorded webinar the day the workflow launched, never watched after the first week.
   - The quick-start that is actually a 32-page document: "quick" in name only.
   - Office hours that have no feedback channel into the SOP: users show up with the same question for six weeks, the specialist answers each time, nothing in the SOP changes.
4. **The demo: 90 seconds to 5 minutes, recorded, searchable.**
   - Loom or similar screen-capture platform; mark \`<!-- needs-research -->\` on any specific tool pricing or specific feature claim.
   - Structure: the user's problem (10s) → the invocation (20–40s) → what good output looks like (10s) → a failure case and the override path (20–40s) → where to find the SOP (10s).
   - A single recording, re-recorded on each major release. Minor releases get a comment in the demo description with the diff.
   - The demo lives at a canonical URL referenced from the SOP header (chapter 02). It does NOT live in an email the specialist sent once.
5. **The quick-start: one page or less, under 10 minutes from read to first invocation.**
   - Not a reference. Not the SOP. The goal is first-successful-invocation.
   - Structure: prerequisite access (check this first), the 3-to-5-step happy path, how to tell it worked, what to do if it did not work (point to the SOP's "bad output" section from chapter 02).
   - The quick-start sits NEXT to the demo, not on a different page. One click between them.
6. **Office hours: biweekly, bring-your-messy-case format.**
   - Cadence: biweekly for the first two quarters after launch; monthly after that; retired entirely when attendance drops below the threshold the specialist sets upfront (typical: <3 cases per session over 2 consecutive sessions, re-evaluate).
   - Format: not a lecture. The attendee brings a case they got wrong or a case they can't tell if the workflow got right; the specialist walks the trace with them.
   - Capture mechanism: a running log (a GitHub issue thread, a Linear issue, or a shared doc — pick one, name it) with one row per case discussed, the resolution, and the SOP / runbook / playbook section that got updated as a result.
7. **The feedback loop that closes the chapter: office-hours question → SOP revision.**
   - The LITMUS test: a question asked at office hours twice should trigger a draft SOP revision before the third office-hours session. "Asked twice" is the trigger; "trigger for revision" is the action.
   - The revision cadence from chapter 02 (90 days default, 30 days for new workflows) is what the office-hours log triggers EARLY revisions against.
   - Every SOP revision PR (in the specialist's docs-as-code pipeline) cites the office-hours log entry that drove it. The audit trail runs both ways.
8. **The enablement loop as a living artefact, not a launch-week event.** Contrast with the "roadshow" anti-pattern: a one-week push-tour at launch, zero cadence after. Specialists who treat enablement as an event get adoption spikes that decay; specialists who treat it as a loop get adoption curves that hold.
9. **Three worked specimens** — not full documents, but short specimens: (a) a 4-sentence demo narration script, (b) a 6-line quick-start, (c) one entry in the office-hours log. All vendor-invoice triage.
10. **Anti-patterns** — bullets: demo too long; quick-start that re-teaches the SOP; office hours without a capture mechanism; office hours with no termination criterion (runs forever on near-empty); demo link that drifts (retire old Loom URLs or redirect them).
11. How this chapter connects — back to chapter 02 (SOP is the reference the demo and quick-start point at), lateral to chapters 03 and 04 (the demo should name the override and escalate paths), forward to chapter 06 (office hours is where objections get surfaced), chapter 07 (office-hours attendance and log size are adoption signals).
12. Chapter summary — 8–10 bullets.
`.trim(),

  '06': `
### Chapter 06 brief — objection handling at specialist altitude

**Mission.** Equip the specialist to handle the four canonical objection classes at THEIR altitude — not at HR altitude, not at legal altitude, not at the sponsor's altitude. The specialist's job is to acknowledge the objection, offer a measurement commitment, and escalate to the owner when the objection is above their lane.

**Target length.** 18–25k characters.

**Required structure.**

1. H1 title: "Objection handling at specialist altitude".
2. Framing paragraph — most specialists either (a) dismiss objections because they're not technical, or (b) try to resolve them at an altitude above their own. Both fail. The specialist's altitude is "I can commit to measuring the thing you're worried about and reporting back at a cadence, and I can route the parts of your concern that are above my lane to the right owner."
3. **Motivation: three failure modes.**
   - The dismissive specialist: "that's just change-resistance" — objection goes underground, re-surfaces at the quarterly review as low adoption with no diagnostic signal.
   - The over-reaching specialist: the specialist answers an HR-adjacent question as if it is theirs to answer, commits to something that is HR's to decide, loses credibility when HR overrules.
   - The silent-commit specialist: the specialist nods along in the room, promises something vague, no measurement commitment, the objection reappears a month later.
4. **The four canonical objection classes.** Dedicate a major section to each. For each:
   - The concern, phrased in the user's actual language (quote a plausible sentence).
   - The straight answer the specialist CAN give at their own altitude.
   - The measurement commitment the specialist offers (what they will track, how often they will report back, which chapter 07 adoption signal is the primary surface).
   - The escalation path if the concern is above the lane.

   **(1) JOB DISPLACEMENT.** "Are you trying to replace my job?" The straight answer: this role surfaces the SIGNAL that the job shape is changing (chapter 08) and the actual job-shape change is owned by the team manager (level 40) and HR / People. The measurement commitment: time-shifted vs time-saved vs time-disappeared from mod-111 ch-03, reported quarterly. Escalation: shape-of-job signal to \`ai-augmented-team-manager\` and HR, chapter 08 mechanics.

   **(2) TRUST / QUALITY.** "I don't trust the model to get this right." The straight answer: the specialist cites the mod-108 eval harness and the mod-109 guardrails; names the specific quality threshold the workflow is held to; names what happens when it misses. Measurement commitment: the chapter 07 adoption signal of OVERRIDE RATE is the primary trust meter; if override rate rises, the workflow is wrong and revision happens. Escalation: compliance-flavored quality concerns (regulatory substantive accuracy) route to \`ai-governance-analyst\` (level 15) or compliance partner.

   **(3) CONTROL.** "I want to override it when I disagree." The straight answer: of course — chapter 04's OVERRIDE section is the mechanic. The measurement commitment: every override is logged with a reason tag; the specialist reads the override log monthly and feeds misclassified-input cases into the backlog or the prompt library. Escalation: policy-grade override rules (what the organisation requires humans to decide) route to compliance / legal.

   **(4) "WE TRIED THIS BEFORE."** "We tried a workflow two years ago, it failed, why will this one work?" The straight answer: acknowledge the prior failure, specifically — ask what failed. The measurement commitment: name the three specific things the current workflow does DIFFERENTLY from the prior attempt (usually some combination of: better measurement baseline from mod-111 ch-02, better observability from mod-108, narrower scope, a published retirement criterion from chapter 04 so this one dies cleanly if it fails). Escalation: if the prior failure was a cross-team or organisation-wide program failure, the enablement-lead (level 45) is the right partner for the program-scale recovery conversation, not the specialist alone.

5. **The acknowledge-measure-commit structure.** Name it. ACKNOWLEDGE the concern in the objector's own words (not with a reframing). MEASURE — name the specific thing the specialist will track, the cadence, the surface (chapter 07 dashboard). COMMIT — write it down. The commitment that is not written down is not a commitment.
6. **The objections log** — a short append-only log where every substantial objection the specialist heard gets recorded with the class (1–4 above), the committed measurement, the status ("open", "data arriving", "resolved", "escalated"), and the next-review date. The log is the artefact chapter 07's adoption-signal review consults alongside the dashboard. Keep it small — the specialist writes 1–3 entries per quarter at most.
7. **When to escalate the objection to the sponsor.** Any objection that implies a job-shape change above the team scope (goes to the team manager + HR, chapter 08), any objection that touches policy or regulatory substantive accuracy (goes to governance / legal), any objection whose owner is above the specialist's lane. Name these explicitly.
8. **A worked objection-handling specimen** — pick ONE objection (job displacement is the most load-bearing for mod-112), author the acknowledge paragraph, the measurement commitment paragraph, and the one-line log entry.
9. **Anti-patterns** — bullets: dismissing the objection as change-resistance; over-reaching into HR / legal / policy territory; vague measurement commitments ("we'll track adoption"); no written log; fielding an objection the right owner should have fielded.
10. How this chapter connects — back to chapter 05 (office hours is where objections most often surface), lateral to chapters 07 (adoption signals are the measurement commitments' surface) and 08 (shape-of-job escalation), forward to chapter 09 (certifications are sometimes an objection: "you don't even hold the credential I do"; the chapter addresses the credential's role in credibility).
11. Chapter summary — 8–10 bullets.
`.trim(),

  '07': `
### Chapter 07 brief — adoption signal capture and churn

**Mission.** Install the adoption-signal discipline. The specialist OWNS the workflow-scope adoption dashboard; the dashboard draws from the mod-108 observability stack. The outputs are: who runs the workflow, how often, where it stalls, who churned, and a backlog feed.

**Target length.** 20–28k characters.

**Required structure.**

1. H1 title: "Adoption signal capture and churn".
2. Framing paragraph — the mod-111 ROI number is the DEFENSIBILITY surface; adoption is the LIFE surface. A workflow with great ROI math and zero adoption fails at the two-quarter review. The signal is cheap to capture if the mod-108 observability stack is wired right.
3. **Motivation: three failure modes.**
   - The specialist cites a weekly-run number as "adoption" when it is actually invocation volume — no distinct-user attribution; invocation driven by one power user is read as team-wide adoption.
   - The silent-attrition failure: five people ran it once, never again; the specialist has no churn metric and does not notice.
   - The funnel-blind failure: the workflow is invoked, the first two steps run, the human review step gets no clicks — nobody notices the bottleneck is the review step, not the workflow.
4. **The five canonical adoption signals the specialist tracks per workflow.**
   - (1) **Invocation volume.** Daily / weekly / monthly, attributed to the workflow identity from mod-109 ch-04.
   - (2) **Distinct-user attribution.** DAU / WAU / MAU (adapted from the product-analytics convention — adopt as your terminology even if the workflow is internal). Requires per-user attribution, which depends on the mod-109 identity surface and the mod-108 trace carrying a user id.
   - (3) **Override rate.** From chapter 04's OVERRIDE log. Expressed as a percentage of invocations and absolute count. Rising override rate is the primary TRUST signal.
   - (4) **Escalation rate.** From chapter 04's ESCALATE rule. Expressed as a percentage of invocations. Rising escalation rate means the workflow's scope was mis-set or input distribution changed.
   - (5) **Step-level funnel completion.** From the mod-108 trace. For a workflow with N steps, what fraction of invocations completes each step. The funnel reveals where the workflow stalls; the stall point is the primary backlog input.
5. **Churn.** A separate section because specialists most often skip it.
   - Definition — a user who invoked the workflow in a prior period and did not invoke it in the current period. Specifically: invoked in month M-2 OR M-1, did not invoke in month M. (Make this concrete; name the window.)
   - Why it matters — churn tells the specialist which users tried the workflow and walked away. Those users are the primary interview pool for SOP revision and backlog ranking.
   - The churn interview — short, 10 minutes, three questions: what were you expecting; what did you get; what would it take for you to use it again.
   - The no-silent-attrition rule. The specialist should NEVER read a steady adoption number without checking churn. A workflow with 50 weekly users could be fully turning over its user base every quarter — same volume, zero compounding adoption.
6. **The adoption dashboard.** One dashboard per workflow, same discipline as the mod-108 cost tile.
   - Panels: invocation volume (time series), DAU/WAU/MAU (time series), override rate (time series), escalation rate (time series), step funnel (sankey or table), active-user list (grounding), churned-user list (for the specialist to interview).
   - The dashboard lives in the same observability tool as the mod-108 traces (Langfuse, LangSmith, Arize Phoenix, W&B Weave, Helicone, Portkey are the names; the specialist does not need the specific tool). Specific product capabilities get \`<!-- needs-research -->\` markers.
   - The dashboard is READ at the office-hours cadence from chapter 05 and the quarterly review cadence from mod-111 chapter 07.
7. **Feeding into the backlog.** The chapter 04 playbook triggers (override rate, escalation rate, retirement criteria), the chapter 02 SOP revision triggers (question-asked-twice from chapter 05's office-hours log), and the churn interview output are the three primary backlog inputs. The specialist maintains a simple ranked backlog (chapter 05 of mod-111 taught the ranking rubric; this chapter is where the inputs flow in).
8. **Attribution hygiene.** Adoption signals are only honest when identity attribution is honest. Three attribution hazards: shared service accounts (bad — route through mod-109 ch-04 identity), masked principals (bad — route through mod-109), group-level invocation that credits one principal for a whole team's use (bad — chapter 08 names the signal if the workflow is shared across a team's intake queue). Flag these and name the remediation.
9. **A worked dashboard specification.** Not a Grafana JSON; a one-page spec that lists each panel, the data source, the mod-108 event the panel depends on, and the refresh cadence. Fenced markdown block.
10. **Anti-patterns** — bullets: invocation volume as the only adoption signal; no distinct-user attribution; no churn metric; dashboard that is never read; signals that do not feed the backlog; a dashboard with no termination criterion for panels (retire dead panels).
11. How this chapter connects — back to chapters 02, 04, 05 (each surface feeds signal), lateral to mod-108 and mod-109, forward to chapter 08 (shape-of-job signals are a subset of adoption signals), chapter 10 (program-scope aggregation goes to the enablement lead).
12. Chapter summary — 8–10 bullets.
`.trim(),

  '08': `
### Chapter 08 brief — HR / People / L&D coordination handoff

**Mission.** Install the specialist's role in the HR / People / Learning-and-Development conversation. The specialist SURFACES the signal; the specialist does NOT own the program response. This chapter draws the lane crisply so the specialist knows where to stop writing and where to send the memo instead.

**Target length.** 18–25k characters.

**Required structure.**

1. H1 title: "HR / People / L&D coordination handoff".
2. Framing paragraph — a workflow that changes the shape of a job is not a technical artefact alone; it is a workforce artefact. The specialist is the earliest reliable detector of shape-of-job change, because they are reading the mod-111 chapter 03 SAVED / SHIFTED / DISAPPEARED numbers and the chapter 07 adoption signals at workflow scope, before the team manager has rolled them up. The specialist's JOB on this surface is to RAISE the signal with enough evidence that the owners can act.
3. **Motivation: three failure modes.**
   - The silent-capacity-shift failure: the workflow saves a team ten hours a week; the specialist celebrates the ROI; the team's manager discovers at Q+2 planning that the role shape has quietly shifted from doing-the-work to reviewing-the-workflow; nobody updated the job description or the career ladder; HR is caught flat-footed.
   - The over-reach failure: the specialist, feeling empowered by the ROI number, authors a draft job description and sends it to HR; HR sees it as scope creep from someone two levels below; the message is ignored and the real signal is lost.
   - The under-reach failure: the specialist notices the shift, decides it's above their lane, and stays silent. Six months pass. The shift compounds. The team manager asks the specialist why they didn't say anything.
4. **What a shape-of-job signal is.**
   - A signal that the TIME or the SKILLS a role spends on a workflow-adjacent task have changed materially. Not a signal about compensation, not a signal about headcount, not a signal about legal status. Those are HR and the team manager's territory.
   - Concrete examples: an operations-analyst role that used to spend 40% of time on manual invoice triage now spends 10% on triage review; a customer-support role that used to draft responses now reviews drafts; a sales-development role that used to do outbound-email-first-draft now does qualification-first.
   - The signal is evidenced by the mod-111 ch-03 SAVED / SHIFTED / DISAPPEARED decomposition and the chapter 07 override / escalation / step-funnel signals from this module.
5. **The specialist's owned artefact: the shape-of-job memo.**
   - One page. Author up front, re-assert each quarter.
   - Sections: (a) workflow name and sponsor, (b) the team(s) affected and the roles within those teams, (c) baseline role shape from before the workflow landed (pulled from mod-102 process-discovery notes if available; otherwise named by the sponsor), (d) observed role shape now, (e) the SAVED / SHIFTED / DISAPPEARED decomposition at role scope, (f) the specialist's signal classification (FLAT — no material change; DRIFT — material shift but within existing role; RESHAPE — material shift that the role's job description does not cover; HOLLOW — the role's load-bearing work has disappeared and the manager needs to reconsider role sizing), (g) the recommended next conversation (team manager and HR), (h) the signal date and the next-review date.
   - The memo is NOT a job description. The memo is NOT a reorg proposal. The memo is NOT a compensation recommendation. It is the signal.
6. **The three upward owners of the program response.**
   - **\`ai-augmented-team-manager\`** (higher, level 40, AI Workforce). Owns team composition, hiring posture, performance management, career ladders within the team. Reads the shape-of-job memo as PART of the team's quarterly workforce planning.
   - **HR / People business partner** (role in the organisation, not a role in this curriculum). Owns the formal job description, the compensation band, the legal classification. Reads the shape-of-job memo AND the team manager's roll-up as evidence when JD / band / classification work is triggered.
   - **\`ai-enablement-lead\`** (higher, level 45, AI Workforce). Owns the program-scope enablement response — learning paths for the reshaped roles, cross-team enablement curricula, the enterprise-change communication. Reads the roll-up of many shape-of-job memos across the specialist portfolio; does NOT typically receive a single shape-of-job memo directly from a level-25 specialist.
   - The chain is specialist → team manager → (optionally) HR → (if program-scope) enablement lead. The specialist does NOT skip the team manager and route to HR or enablement lead directly.
7. **Timing: BEFORE the workflow lands, not just after.**
   - The shape-of-job signal is cheapest when the specialist authors the FIRST version at workflow-charter time (see mod-111 ch-05). The pre-build version asserts an EXPECTED shape-of-job change and names the team manager as a co-reviewer of the charter.
   - At each mod-111 ch-07 quarterly review, the specialist UPDATES the memo against the observed data.
   - At retirement (chapter 04 of this module), the specialist CLOSES the memo with the final role-shape state so the manager's historical record is clean.
8. **The handoff artefact pack.**
   - Shape-of-job memo (chapter 08).
   - mod-111 baseline card, post-automation card, business case (mod-111 chs 02, 03, 04).
   - mod-111 ch-07 quarterly review one-pager.
   - Chapter 07 adoption dashboard (snapshot).
   - Chapter 06 objections log (current).
   - Chapter 02 SOP, chapter 03 runbook, chapter 04 playbook.
   The team manager should receive the pack in a single Slack / email thread with ONE line of framing — "this workflow is reshaping role X; evidence attached; let's talk about next steps" — not a wall of text.
9. **Legal / regulatory guardrails.**
   - The specialist does NOT opine on whether the shift triggers a legal classification change, a compensation renegotiation, a notice-period obligation, a works-council consultation, or an EU AI Act Article-50 transparency obligation. Those are legal and HR's territory.
   - The specialist DOES surface, in the memo, the specific observable facts an employment lawyer or works-council representative would ask for if the case escalated. "40% of operations-analyst role's time was on manual invoice triage; is now <5%; team manager has been informed; expected next step is a role-shape review conversation" is a factual signal. "This may trigger a redundancy conversation" is a legal opinion and does NOT belong in the memo.
10. **A worked shape-of-job memo** — vendor-invoice triage composite. Author the full one-page memo as a fenced markdown block. Keep all named roles anonymised (the-operations-analyst-role, not a real person). Mark organisational specifics as \`{{placeholder}}\` or \`<!-- needs-research -->\`.
11. **Anti-patterns** — bullets: authoring a draft job description; authoring a redundancy / headcount recommendation; routing the memo to HR before the team manager; silence; over-claiming the role is being eliminated when the signal is DRIFT; conflating SHIFTED review time with SAVED time and under-stating the actual shift.
12. How this chapter connects — back to chapters 04 (retirement) and 07 (adoption signal is the evidence), lateral to mod-111 (the ROI measurement is the substrate), forward to chapter 10 (program-scope roll-ups are the enablement lead's lane).
13. Chapter summary — 8–10 bullets.
`.trim(),

  '09': `
### Chapter 09 brief — certifications and credentials portfolio

**Mission.** Author the specialist's certifications-and-credentials roadmap. Teach the specialist to READ a credential critically: which signals weigh in enterprise hiring, which are learning-only, which have sunset risk, and how to sequence.

**Target length.** 20–30k characters. This chapter can be longer because the vendor-by-vendor sweep is where the specialist does the most research.

**Required structure.**

1. H1 title: "Certifications and credentials portfolio".
2. Framing paragraph — the certifications-and-credentials conversation is the career-identity bookend of mod-112. Not just enablement of OTHER people on the specialist's workflows (chapters 02–08) but enablement of the SPECIALIST THEMSELVES as a hireable, portable, credible practitioner. A role whose work is portable across companies and platforms requires credential signals its hiring managers recognise.
3. **Motivation: three failure modes.**
   - The specialist who holds no credentials and discovers at a role search that the recruiter filter excludes their resume at step zero.
   - The specialist who holds a stack of certifications with sunset risk (vendor-version-specific exams that get retired as the vendor's platform changes) and discovers their 2-year-old certificate is not recognised.
   - The specialist who spent six months on a learning path that taught useful skills but produces no third-party-verifiable credential a hiring manager can grep for.
4. **Two axes for reading any credential critically.** Introduce the frame.
   - **Axis 1 — ENTERPRISE HIRING SIGNAL.** How reliably does an enterprise hiring process recognise this credential? Signals: vendor-issued (Microsoft, Google Cloud, AWS, Salesforce — high signal); proctored exam (vs self-attestation — higher signal); listed in the vendor's partner-program requirements (highest signal — means the vendor's channel ecosystem hires against it); publicly-shareable with verification URL (medium-to-high signal). Signals that reduce enterprise weight: self-paced with no proctored exam, community-issued without vendor backing, free-and-ubiquitous (signals interest, not capability).
   - **Axis 2 — LEARNING-ONLY VALUE.** What does the credential actually teach the specialist? Independent of the hiring signal. Many community credentials and vendor learning paths are high-quality and worth the time for skill acquisition regardless of hiring weight. Call these out separately.
5. **The six named credentials from the role spec, in enterprise-hiring-weight order (highest to lowest).** For each: what the credential is, who owns it, what the exam structure is (if any), whether it is a credential or a learning path, the typical validity / renewal cadence, where it sits on the two axes above, when a level-25 specialist should pursue it, and when they should SKIP it. Mark anything specific-and-drift-prone as \`<!-- needs-research -->\`.

   **(a) Microsoft PL-200 — Power Platform Functional Consultant.** Vendor: Microsoft Learn. Role-mapped. Full certification with proctored exam. High enterprise signal in organisations with Power Platform. Validity period typically 1 year with renewal exam mechanism — \`<!-- needs-research: confirm current PL-200 renewal cadence and exam-code validity at date of use -->\`. Covers Power Apps, Power Automate, Power Virtual Agents / Copilot Studio adjacency. High value for a level-25 specialist whose portfolio is Microsoft-stack. SKIP if the specialist's portfolio is entirely non-Microsoft (n8n, Zapier, GCP).

   **(b) Microsoft AI-102 — Azure AI Engineer Associate.** Vendor: Microsoft Learn. Role-mapped to AI engineer, which is a tier above the workflow specialist's day job — so pursue this when the specialist is READY to signal upward mobility toward the \`llm-application-developer\` or \`ai-eval-engineer\` peer tracks. Full proctored exam. High enterprise signal across Microsoft shops. Mark exam-code validity and renewal cadence as \`<!-- needs-research -->\`.

   **(c) AWS AI Practitioner.** Vendor: AWS. FOUNDATIONAL tier (vs. Associate or Specialty). Proctored exam. Medium-to-high enterprise signal, particularly in AWS-heavy organisations; the foundational tier is intentionally broad so the signal is "aware of AWS AI surface area" rather than "deeply skilled". A sensible first vendor credential for a specialist with no prior cloud credential. Mark specifics (exam code, validity) as \`<!-- needs-research -->\`.

   **(d) Google Cloud Agent Builder learning path.** Vendor: Google Cloud Skills Boost / Cloud Training. This is a LEARNING PATH, not a certification in the proctored-exam sense — surface that distinction. Shareable completion badges exist but do not carry the same enterprise weight as PL-200 / AI-102 / AWS certs. High learning-only value for the specialist who needs to configure Vertex AI Agent Builder agents in a workflow. Mark specifics as \`<!-- needs-research -->\` — the Agent Builder program is new as of 2024–2025 and the specific learning-path contents will drift.

   **(e) Zapier Certified Expert.** Vendor: Zapier. Community / partner-program credential. Modest enterprise signal in Zapier-heavy no-code shops; low signal in enterprise shops that do not use Zapier. High PORTFOLIO value — the specialist typically must demonstrate shipping real Zaps to qualify, so the credential is partly a work-sample. Mark the specifics of the current application and listing process as \`<!-- needs-research -->\`.

   **(f) n8n community credentials.** Vendor: n8n community. Open-source community credential. Low enterprise HIRING signal (hiring managers outside the n8n ecosystem often do not recognise it) but HIGH learning-only value if the specialist's portfolio includes n8n. If the specialist's work is n8n-heavy, holding this is a portfolio signal to a n8n-fluent hiring manager. Mark the specific credential names and scheme as \`<!-- needs-research -->\` — the community credentialing program evolves.

6. **The sequencing recommendation for a typical level-25 specialist.** NOT prescriptive — present as a FRAME the specialist uses to make their own choice.
   - If no prior credential: start with ONE foundational vendor credential matched to the specialist's day-to-day stack (AI-102 or AWS AI Practitioner or PL-200). This is the one that gets past the recruiter filter.
   - Add a SECOND credential from a different vendor family within a year — portability is the real signal. A specialist holding one Microsoft + one AWS cert reads as "cross-cloud workflow specialist" to a recruiter in a way one credential alone does not.
   - Pursue community / learning-path credentials (Zapier Expert, n8n, Vertex Agent Builder learning path) where they MATCH the specialist's actual stack. Do not pursue a Zapier Expert if the specialist's work is Microsoft-only.
   - Re-evaluate every 12 months. The vendor-cert landscape drifts — exam codes retire, new certs ship, renewal cadences change. Build a 10-minute annual check into the specialist's own quarterly review.
7. **Portfolio-of-shipped-work vs credential.** Name the trade-off. Many senior hiring managers weight a portfolio of shipped workflows (traces from mod-108, release notes from mod-110, ROI cards from mod-111, SOPs from this module) over a credential list. A level-25 specialist's artefact pack from mod-112 chapter 08 is itself a credential — a verifiable work-sample a hiring manager can grep for and assess. Do not treat the credential and the portfolio as substitutes; they are complements with different audiences.
8. **The lane boundary on credential authorship.**
   - The specialist OWNS their own credentials plan.
   - The specialist DOES NOT own the TEAM credentials plan (team manager, level 40, owns the team's credential-development investment).
   - The specialist DOES NOT own the ORGANISATION-WIDE learning architecture (enablement lead, level 45, owns the program-scope curriculum, learning-path portfolio, and internal-certification program if the organisation runs one). Name this explicitly; chapter 10 picks up the detail.
9. **The credentials-portfolio artefact.** A short one-page document the specialist maintains for themselves (and shares upward in the chapter 08 handoff pack or sideways in a role search). Sections: credential name + issuer + status (held / in-progress / planned) + validity date + renewal date + enterprise-signal rating + learning-only rating + next-review date. Fenced markdown block as a template.
10. **Anti-patterns** — bullets: collecting credentials without a portability plan; pursuing a learning-path credential as if it were a vendor cert; letting a credential lapse without renewal; treating the credential as a substitute for a shipped portfolio; omitting the role's actual day-to-day stack from the credential plan.
11. How this chapter connects — back to all prior chapters (the credentials testify to competence on the work the prior chapters install), forward to chapter 10 (program-scope learning architecture is the enablement lead's lane).
12. Chapter summary — 8–10 bullets.

**IMPORTANT.** Because exam codes, renewal cadences, and course URLs drift, DO NOT embed specific URLs or specific exam codes in prose without a \`<!-- needs-research -->\` marker next to each. Prefer "Microsoft PL-200 — the Power Platform Functional Consultant exam" (name is stable) over "exam code PL-200, duration 150 minutes, $165 USD" (specifics drift).
`.trim(),

  '10': `
### Chapter 10 brief — lane boundary to \`ai-enablement-lead\`

**Mission.** Draw the upward lane boundary to \`ai-enablement-lead\` (level 45, AI Workforce). The specialist owns workflow-scope change management; the enablement lead owns program-scope enablement. This chapter names the signals that trigger the handoff, what the enablement lead owns that the specialist does NOT, and what the clean handoff looks like.

**Target length.** 15–20k characters. Shorter than the surface chapters because the specialist's content is "where I STOP owning".

**Required structure.**

1. H1 title: "Lane boundary — \`ai-enablement-lead\`".
2. Framing paragraph — this is the module's upward lane-boundary chapter, structurally analogous to mod-111 chapter 08 (which drew the ROI lane-boundary). The specialist has owned the workflow-scope SOP, runbook, playbook, demo, quick-start, office hours, objections log, adoption dashboard, shape-of-job memo, and their own credentials roadmap. All of that is ONE workflow deep. The enablement lead is PROGRAM deep — many teams, many workflows, enterprise-scope change.
3. **What \`ai-enablement-lead\` (level 45) owns that this specialist does NOT.**
   - **Learning architectures.** The program-scope curriculum map — not one workflow's demo, but the enterprise's learning-path portfolio covering AI-fluent roles. Curriculum design, certification-of-AI-fluency programs internal to the organisation, learning-platform selection and governance.
   - **Enterprise-program enablement.** Cross-team enablement campaigns timed to major platform rollouts (an enterprise Copilot rollout, a major agent platform launch). Rollout communication plans at CEO / COO / board altitude.
   - **Cross-functional change at program scope.** When a workflow category (not a single workflow) changes the shape of jobs across MULTIPLE teams, the enablement lead owns the coordinated response — with HR / People leadership, with engineering leadership, with the AI governance function.
   - **Portfolio-level objection management.** Objections that recur across MANY teams and workflows (not the chapter-06 per-workflow objection) escalate to enablement lead for an enterprise-wide communication and policy response.
   - **Cross-team adoption aggregation.** The program-scope adoption dashboard that aggregates across many teams' workflows, identifies systemic blockers, and informs organisation-wide enablement investment. The specialist's per-workflow dashboard (chapter 07) feeds into this; the specialist does not author the aggregate.
   - **Credentials-program-at-org-scope.** The organisation's internal certification program, if any — the specialist's individual credentials plan (chapter 09) lives inside this but does not author it.
4. **The signals that trigger the handoff to the enablement lead.** Be concrete.
   - A rollout of the same workflow pattern across MORE THAN THREE teams simultaneously. At that scale, the specialist's per-workflow enablement loop does not cover the cross-team coordination the rollout requires.
   - An objection that recurs identically across multiple workflows in the specialist's portfolio AND across other specialists' portfolios. Pattern-level objection, not single-workflow objection.
   - A shape-of-job signal (chapter 08) that is NOT confined to one team — the role being reshaped exists across multiple teams and the organisation's job family requires coordinated revision.
   - An enterprise-level platform rollout (an organisation-wide Copilot deployment, a major orchestration-platform standardisation) whose enablement surface area is bigger than one specialist can handle.
   - A regulatory event (EU AI Act transparency Article 50 obligation, a data-residency change, a new sector-specific regulation) whose enablement implications cross teams.
   - An executive-level request for a program-scope enablement narrative or budget defence.
5. **The clean handoff.** What the specialist DELIVERS to the enablement lead when the handoff is triggered.
   - The chapter-08 handoff artefact pack (SOP + runbook + playbook + demo + adoption dashboard + objections log + certifications plan + shape-of-job memo + mod-111 artefact pack) for EACH workflow in scope.
   - A one-paragraph signal note naming the specific trigger (the five bullets above) and the specialist's recommended next conversation.
   - The specialist does NOT:
     - author the program-scope communication plan;
     - author the learning-architecture proposal;
     - commit on behalf of other specialists' timelines;
     - escalate past the team manager without naming the team manager as a cc'd party.
6. **What good looks like from the specialist's side of the handoff.** Three concrete behaviours.
   - EARLY — the specialist raises the signal when the pattern first shows, not after six months of quiet accumulation. Early handoffs are cheap; late handoffs are escalations.
   - EVIDENCED — the signal note cites specific artefacts (dashboard snapshot, two or three objection-log entries, the specific workflows and teams affected). "I think we have a cross-team problem" is not a signal; "across workflows A, B, and C the override rate for review-step cases has risen from X to Y across teams D, E, and F over the last two quarters" is a signal.
   - BOUNDED — the specialist names what they will continue to own at workflow scope while the enablement lead takes the program-scope piece. Clean division avoids the specialist going silent after escalation.
7. **How the lane boundary interacts with \`ai-augmented-team-manager\` (level 40).** This chapter's lane boundary is to the enablement lead (program scope). The team manager (level 40) is the OTHER upward boundary, covered in chapter 08 for shape-of-job response. The specialist should understand: team-scope → team manager; program-scope → enablement lead. Do NOT route a cross-team pattern to a single team manager; do NOT route a single-team shape-of-job signal straight to the enablement lead.
8. **A worked escalation note** — the one-paragraph signal note the specialist writes to the enablement lead (and copies to the team manager) when a trigger fires. Vendor-invoice-triage composite extended to "the same workflow pattern was rolled out across four customer-operations teams and the cross-team override-rate pattern triggers a program-scope response". Fenced markdown block.
9. **Anti-patterns** — bullets: authoring a program-scope plan unilaterally; silence; skipping the team manager; escalating with no evidence pack; escalating too late.
10. How this chapter connects — back to chapters 01 (lane-boundary preview), 08 (team-manager boundary), 09 (credentials at org scope are the enablement lead's lane), the whole module (this chapter is the "where I stop" bookend). Forward: to the next module in the track (project-103, the team-wide AI workflow program, where the specialist operates alongside the enablement lead but does not substitute).
11. Chapter summary — 8–10 bullets.
`.trim(),
}

// ────────────────────────────────────────────────────────────────────────────
// Per-exercise detailed briefs
// ────────────────────────────────────────────────────────────────────────────

const EXERCISE_BRIEFS = {
  '01': `
### Exercise 01 — SOP, runbook, and playbook authoring drill (pairs with chapters 02 + 03 + 04)

**Target length.** 6–9k characters.

**Mission.** The specialist authors all three user-facing artefacts for ONE workflow — SOP for the user, runbook for the operator, playbook for override / escalate / retire — and commits them to a docs-as-code pipeline. The exercise's value is that the three documents MUST be internally consistent (an override trigger in the SOP references the playbook's override section; the runbook escalates to the playbook's retirement criterion when the mitigation ladder bottoms out); writing each in isolation is not sufficient.

**Required structure.**

1. H1 title: "Exercise 01: SOP, runbook, and playbook authoring drill".
2. Header line: estimated effort, output artefacts.
3. **Objective.** 2–3 paragraphs. The three documents form a closed-loop set. The exercise forces the authoring in one sitting on one workflow so the cross-document consistency is enforced in the author's head, not patched later.
4. **Prerequisites.** Completed chapters 02, 03, 04 (and ideally mod-110 ch-05 operations surface, mod-111 ch-07 quarterly-review mechanic). Access to the orchestration platform surface the workflow runs in (or, if taking the synthetic path, a credible mental model of it). Budget cap: $0 — this is a documentation drill.
5. **Scenario.** Learner picks ONE composite workflow and defends the choice in paragraph 1 of the README. Offer at least three composites from the standard set this track uses (vendor-invoice triage, support-ticket first-draft, sales-lead summarisation; optionally HR reference-check pass or patient-record intake-note drafting). Learner may substitute their own real workflow.
6. **Deliverables** — files under \`exercise-01/\` in the learner's exercise repo.
   - \`sop.md\` — SOP per chapter 02's seven-section template. All seven sections filled; "what bad output looks like" section explicitly names at least two failure cases; escalation section references the playbook.
   - \`runbook.md\` — runbook per chapter 03's seven-section template. Symptom-indexed triage table with at least six rows; mitigation ladder named; escalation ladder named; observability pointers filled (name the tool; specific URLs mark \`<!-- needs-research -->\` on the synthetic path).
   - \`playbook.md\` — playbook per chapter 04's three-verb structure. Override section with reason-tag vocabulary; escalate section with a concrete ladder; retire section with PUBLISHED retirement criteria expressed as if-then rules.
   - \`consistency-checklist.md\` — a filled 12–15 item checklist that cross-references the three documents (e.g. "SOP's 'what bad output looks like' section names an override case → Playbook's override section covers that case with a reason tag"). Checklist items are affirmatively checked off ("yes, lines 42–44 of sop.md reference playbook.md#override line 18").
   - \`README.md\` — 3-paragraph defence memo under one page. Paragraph 1: chosen workflow and composite (or real) + why. Paragraph 2: the hardest cross-document consistency call the author made. Paragraph 3: the one thing the author would do differently next time.
7. **Steps.** Numbered 1–10, each step an actionable sentence. Start with workflow pick and boundary. Order: SOP → runbook → playbook → consistency pass → README. Explicitly instruct the learner to re-read each prior doc after authoring the next one — not to push consistency into the checklist alone.
8. **Acceptance criteria.** Bulleted. Must include: all three files exist; each follows its chapter template; the consistency checklist has at least 12 items ALL marked done; the retirement section of the playbook names at least two if-then retirement criteria; the runbook's symptom table has at least six rows; the SOP's "what bad output looks like" section is non-empty and names at least two failure modes; every URL / vendor name is either filled or marked \`<!-- needs-research -->\`.
9. **What good looks like.** Bulleted 5–7 points on the quality bar.
10. **Stretch goals.** 3–5 bullets. Examples: thread the SOP through a slash-command bot stub; author a third-party reviewer's "cold read" paragraph on each doc; add a one-page "migration" section to the playbook covering how to migrate to a replacement workflow.

**Hard rule.** Do NOT write a solution or sample filled-in SOP / runbook / playbook text here. The chapters have the templates; this exercise is the drill of filling them in on the learner's own workflow. Solutions live in \`ai-workflow-specialist-solutions\`.
`.trim(),

  '02': `
### Exercise 02 — demo and quick-start authoring drill (pairs with chapter 05)

**Target length.** 5–8k characters.

**Mission.** The specialist records a 90-second-to-5-minute demo and authors a one-page quick-start for ONE workflow. The exercise forces the specialist to compress — a 25-minute walkthrough that the learner is tempted to record is specifically what the demo IS NOT.

**Required structure.**

1. H1 title.
2. Header: effort, output.
3. **Objective.** 2–3 paragraphs on the compression discipline. The quick-start is NOT the SOP; the demo is NOT a training webinar. Both exist to make the end user's FIRST invocation successful.
4. **Prerequisites.** Chapter 05 completed. Access to the workflow's user-facing surface (or a credible synthetic walkthrough). A screen-capture tool (name a few — Loom, OBS, QuickTime — without endorsing). Budget cap: $0 or the cost of a Loom-equivalent personal plan if the learner chooses to use one.
5. **Scenario.** Learner picks ONE workflow (same as ex-01 if they want continuity; otherwise fresh). Defends choice.
6. **Deliverables** — files under \`exercise-02/\`.
   - \`demo-script.md\` — a timed script for the recording. Explicit timings per segment: problem (10s), invocation (20–40s), what good output looks like (10s), failure case and override (20–40s), where to find the SOP (10s). TOTAL under 5 minutes.
   - \`demo-recording.md\` — a one-page meta-doc: canonical URL (filled or \`{{placeholder}}\` on the synthetic path), length in seconds, date recorded, workflow version it covers (matches a mod-110 release tag), the call-to-action at the end (where the user goes next). If the learner actually records a Loom, include the shareable URL; otherwise mark as "synthetic path — script only" and still fill the meta-doc.
   - \`quick-start.md\` — one printable page. Prerequisite access check (a 1-line "do you have X?" gate), 3-to-5-step happy path, 1-line success signal ("if you see Y, it worked"), 1-line failure signal ("if you see Z, read the SOP's 'bad output' section"). Under 400 words total.
   - \`feedback-plan.md\` — a short declaration of the feedback mechanism the learner will run against the demo and quick-start in the first 30 days: office-hours cadence from chapter 05 + where feedback lands in the SOP revision log. Not the office-hours running log itself — just the plan.
   - \`README.md\` — 3-paragraph defence memo. Paragraph 1: workflow and composite / real. Paragraph 2: the single hardest compression call the learner made (what they cut and why). Paragraph 3: what they expect to learn in the first month after release.
7. **Steps.** Numbered 1–8. Start with workflow pick; then write the quick-start FIRST (because the demo is really a spoken version of the same path); then the demo script; then (optional) record; then meta-doc; then feedback plan; then README.
8. **Acceptance criteria.** Bulleted. Must include: demo script under 5 minutes total (sum timings); quick-start under 400 words; quick-start and demo cover the SAME happy path (consistency check); demo script's "where to find the SOP" line names the SOP by title; feedback plan names a specific cadence (biweekly / monthly) and a specific log file.
9. **What good looks like.** 4–6 bullets.
10. **Stretch goals.** 3–5 bullets. Record the actual Loom; author a second quick-start for a secondary happy path; author a "demo retirement" criterion for when the demo stops being refreshed.

**Hard rule.** Do not include a sample demo script or sample quick-start text in the exercise prompt. The chapter 05 specimens are the template; the drill is for the learner's own workflow.
`.trim(),

  '03': `
### Exercise 03 — objection handling drill (pairs with chapter 06)

**Target length.** 5–7k characters.

**Mission.** The specialist drafts their response to ONE objection in each of the four canonical classes — job displacement, trust / quality, control, "we tried this before" — using the acknowledge-measure-commit structure, and logs the commitment to a persistent objections log.

**Required structure.**

1. H1 title.
2. Header: effort, output.
3. **Objective.** 2–3 paragraphs. The drill is NOT a "how to win the argument" drill; it is a "how to stay inside the specialist's lane while giving a straight answer" drill. The chapter's acknowledge-measure-commit structure is the specific shape.
4. **Prerequisites.** Chapter 06 completed. Familiarity with the specialist's own current workflow portfolio (the learner uses their own if applicable; otherwise the composite set).
5. **Scenario.** The learner is asked to draft four objection-response memos — one per class — for a single hypothetical stakeholder roundtable. Offer the four canonical objection prompts verbatim (quoted sentences). The learner may author additional objection prompts from their real portfolio but must cover the four canonical classes at minimum.
6. **Deliverables** — files under \`exercise-03/\`.
   - \`objection-01-job-displacement.md\` — three paragraphs: acknowledge (in the objector's own language), measure (the specific measurement commitment, with cadence and surface), commit (the written next-action plus the escalation to \`ai-augmented-team-manager\` + HR via the chapter 08 mechanics). Under 400 words.
   - \`objection-02-trust-quality.md\` — same structure. The measurement commitment names the override rate (chapter 07) as the primary trust meter.
   - \`objection-03-control.md\` — same structure. The commitment names the playbook's override log (chapter 04) and a review cadence.
   - \`objection-04-we-tried-this-before.md\` — same structure. The commitment names three specific differences from the prior attempt AND the retirement criterion from chapter 04 that will kill THIS attempt cleanly if it fails.
   - \`objections-log.md\` — the running log the chapter 06 names, pre-populated with these four entries. Columns: date, class, objection summary, committed measurement, cadence, status, next-review date.
   - \`README.md\` — 3-paragraph defence memo. Paragraph 1: the hardest of the four objections for the learner personally and why. Paragraph 2: one objection the learner nearly over-reached on (would have authored something above their lane) and how they pulled back. Paragraph 3: what the learner expects to learn in the first quarter of running this log.
7. **Steps.** Numbered 1–7. Draft each memo; cross-check against the chapter 06 escalation routing; populate the log; write the README.
8. **Acceptance criteria.** Bulleted. All four memos exist; each has three paragraphs mapped to the acknowledge-measure-commit structure; each names a specific measurement surface from chapter 07; at least two memos include an EXPLICIT escalation paragraph naming the owner above the specialist's lane (team manager / HR / governance / enablement lead) — because in practice at least two of the four canonical classes have an above-the-lane component.
9. **What good looks like.** 4–6 bullets. Honest acknowledgments without reframing; measurement commitments with cadence and surface; escalation routing that names a specific higher role.
10. **Stretch goals.** 3–5 bullets. Role-play the four responses with a peer; draft a FIFTH objection from the learner's real portfolio; author a one-line objection-triage rubric the learner can apply in the moment.

**Hard rule.** No sample responses in the prompt. The learner writes them.
`.trim(),

  '04': `
### Exercise 04 — adoption signal capture and churn drill (pairs with chapter 07)

**Target length.** 6–9k characters.

**Mission.** The specialist specifies the adoption dashboard for ONE workflow, instruments the five canonical signals, writes a churn interview plan, and feeds one week of (real or synthetic) data back into a backlog note.

**Required structure.**

1. H1 title.
2. Header.
3. **Objective.** 2–3 paragraphs. The drill forces the specialist to (a) specify the dashboard concretely, (b) connect each panel to the mod-108 trace data it depends on, (c) distinguish churn from attrition, (d) feed signal into the backlog as a loop.
4. **Prerequisites.** Chapter 07 completed; chapter 04 (playbook override log); mod-108 observability stack familiarity; access to a trace surface (or a synthetic dataset).
5. **Scenario.** Learner picks ONE workflow in their portfolio (real path) or constructs plausible 1-week data for a composite (synthetic path). The data must include at least 30 invocations across at least 5 distinct users and at least one user who runs it once and never again (to exercise churn).
6. **Deliverables** — files under \`exercise-04/\`.
   - \`dashboard-spec.md\` — one page. For each of the five panels (invocation volume, DAU/WAU/MAU, override rate, escalation rate, step-funnel completion) and the two grounding lists (active-user list, churned-user list): the panel's data source (trace event name, log field), refresh cadence, and reading cadence (who reads it, when). Fenced markdown block for the per-panel template.
   - \`signal-week.csv\` — the week's data. Header row: \`timestamp,user_id,workflow_run_id,step,event_type,notes\` with \`event_type\` in {invocation_start, step_complete, override, escalation, invocation_complete}. On the synthetic path, construct at least 30 rows that exercise all five event types; mark the file as synthetic in the README.
   - \`churn-interview-plan.md\` — three-question interview, 10 minutes each, target cohort: users who ran the workflow in the prior two months and did not run it this month. Three questions verbatim; capture template (3 x 1-sentence answers); analysis plan (how the specialist turns 3 interviews into one backlog entry).
   - \`backlog-note.md\` — ONE backlog entry the week's signal produced. Entry fields: the signal that drove the entry (specific panel + specific movement), the proposed change (an SOP revision, a prompt revision, a workflow redesign, OR a retirement call), the owner, the ETA. Under 300 words.
   - \`README.md\` — 3-paragraph defence memo. Paragraph 1: workflow + synthetic or real. Paragraph 2: the most surprising signal the week revealed (especially if the surprise contradicted an invocation-volume headline). Paragraph 3: what the specialist would change about the dashboard spec given one week of running it.
7. **Steps.** Numbered 1–8. Dashboard spec FIRST (before any data); then the CSV / data; then the panel reads; then the churn-interview plan; then the backlog note; then the README.
8. **Acceptance criteria.** All five panels specified; the CSV is sufficient to re-compute each panel (a reviewer with the CSV alone can compute invocation volume, DAU, override rate, escalation rate, and the step funnel); the churned-user list is NON-EMPTY (at least one churned user must exist in the week's data); the backlog note cites a SPECIFIC signal value, not a vague trend; the churn interview plan has the three questions verbatim and names the target cohort.
9. **What good looks like.** 4–6 bullets.
10. **Stretch goals.** 3–5 bullets. Instrument a second week and compare week-over-week; author an alternate-explanations section for the week's signal; wire the churn interview into a scheduled calendar invitation.

**Hard rule.** Do not supply a sample filled dashboard spec or sample CSV. The chapter 07 fenced block is the template; the drill is for the learner's data.
`.trim(),

  '05': `
### Exercise 05 — HR and L&D coordination handoff drill (pairs with chapter 08)

**Target length.** 5–8k characters.

**Mission.** The specialist authors ONE shape-of-job memo and the corresponding handoff thread (the one-paragraph Slack / email message that delivers the memo to the team manager with HR as cc). The exercise specifically drills the LANE-BOUNDED authoring — no job descriptions, no redundancy recommendations, no legal opinions.

**Required structure.**

1. H1 title.
2. Header.
3. **Objective.** 2–3 paragraphs. The shape-of-job memo is the specialist's SIGNAL to higher roles. The drill's point is to stop WRITING at the signal; the drill's acceptance criteria will reject any file that strays into HR / legal territory.
4. **Prerequisites.** Chapter 08 completed; mod-111 chapters 02, 03, 04, 07 (the ROI substrate the memo cites); familiarity with the team manager and HR partner roles (or composites).
5. **Scenario.** Learner picks ONE of their workflows (real) or the vendor-invoice-triage composite extended to the role-reshape case (operations-analyst role that used to spend 40% on manual triage now spends 10% on review). Declares the choice.
6. **Deliverables** — files under \`exercise-05/\`.
   - \`shape-of-job-memo.md\` — one page. All eight sections from chapter 08 filled. Classification one of FLAT / DRIFT / RESHAPE / HOLLOW with the evidence that supports the classification. Observable facts only; no recommendation about compensation, job description, redundancy, or legal classification.
   - \`handoff-thread.md\` — the one-paragraph Slack / email thread the learner would actually send. Addressed to the team manager (named role), CC'd to the HR partner. Under 150 words. Links the memo, the mod-111 ch-07 quarterly review, the current adoption dashboard snapshot. Names the recommended next step as a CONVERSATION, not a decision.
   - \`lane-check.md\` — a filled 10–12 item checklist where the learner verifies they did NOT cross the lane. Items like: "memo does not recommend a compensation change — confirmed, see line X"; "memo does not propose a job-description rewrite"; "memo does not opine on legal classification"; "handoff thread does not skip the team manager".
   - \`README.md\` — 3-paragraph defence memo. Paragraph 1: workflow and classification. Paragraph 2: the one sentence the learner nearly wrote that would have crossed the lane, and what they wrote instead. Paragraph 3: how the learner would revise the memo at the next quarterly review in three months.
7. **Steps.** Numbered 1–7. Pick workflow; classify (FLAT / DRIFT / RESHAPE / HOLLOW) BEFORE drafting — the classification disciplines the draft; author the memo; author the handoff thread; run the lane-check; write README.
8. **Acceptance criteria.** Memo in all eight sections; classification matches the evidence; handoff thread under 150 words; handoff thread addressed to team manager with HR cc; lane-check has at least 10 items all affirmatively confirmed; no file in the directory contains the phrases "job description", "redundancy", "compensation band", "legal classification" EXCEPT as the lane-check's negative confirmations.
9. **What good looks like.** 4–6 bullets.
10. **Stretch goals.** 3–5 bullets. Author the three-months-later revised memo; author the retirement-version of the memo (workflow being killed and the manager needs the final-state record); author a parallel memo for a HOLLOW case and reason about why HOLLOW is the hardest classification to carry responsibly.

**Hard rule.** No sample memo text. The chapter has the specimen; the drill is for the learner's situation.
`.trim(),

  '06': `
### Exercise 06 — certifications and credentials portfolio planner (pairs with chapter 09)

**Target length.** 4–6k characters.

**Mission.** The specialist authors their own one-page credentials portfolio plan using the chapter 09 frame, maps the six named credentials against the two axes (enterprise hiring signal, learning-only value), and declares an 18-month sequencing.

**Required structure.**

1. H1 title.
2. Header.
3. **Objective.** 1–2 paragraphs. The drill forces the specialist to make the sequencing call in writing. "I'll figure out credentials later" is the failure mode this exercise prevents.
4. **Prerequisites.** Chapter 09 completed; honest assessment of the specialist's current stack (Microsoft-heavy? AWS-heavy? GCP? no-code platform?); 10–15 minutes with each vendor's credential landing page to confirm current exam codes and renewal cadences (the specialist marks any uncertain fact as \`<!-- needs-research -->\` rather than guessing).
5. **Scenario.** The specialist is their own case study. One plan per learner.
6. **Deliverables** — files under \`exercise-06/\`.
   - \`current-stack.md\` — one paragraph naming the learner's current day-to-day stack (orchestration platform, LLM provider, observability tool, guardrails framework). Honest, not aspirational.
   - \`credentials-map.md\` — a 2x6 table mapping each of the six named credentials (PL-200, AI-102, AWS AI Practitioner, Google Cloud Agent Builder learning path, Zapier Certified Expert, n8n community credentials) to (a) enterprise hiring signal rating {HIGH / MEDIUM / LOW}, (b) learning-only value rating {HIGH / MEDIUM / LOW}, with a one-sentence justification per cell citing chapter 09's frame. Learner's own ratings, not transcribed from chapter 09.
   - \`eighteen-month-plan.md\` — sequencing: months 0–6, 6–12, 12–18. For each window: ONE credential committed to; the reason given the learner's current stack from \`current-stack.md\`; the specific exam / learning-path artefact; the rough time budget; the renewal / recheck date entered on the specialist's own calendar. Mark exam codes / specific syllabi as \`<!-- needs-research -->\` where uncertain.
   - \`portfolio-document.md\` — the one-page credentials portfolio doc from chapter 09 pre-filled with the learner's "held" / "in-progress" / "planned" state. Live artefact; maintained forward.
   - \`README.md\` — 3-paragraph defence memo. Paragraph 1: the current stack and the single most important credential gap. Paragraph 2: the ONE credential the learner nearly chose but rejected, and why (portability vs vendor concentration). Paragraph 3: the 12-month-ahead self-check — what would make this plan obsolete.
7. **Steps.** Numbered 1–7. Honest stack assessment FIRST; map all six against both axes; sequence 18 months; fill the portfolio doc; confirm at least one \`needs-research\` is present on any fact the learner could not verify in 10 minutes; write README.
8. **Acceptance criteria.** All six credentials appear in the map with HIGH / MEDIUM / LOW ratings on both axes and a one-sentence justification per cell; 18-month plan has three windows each with ONE credential and a reason; the portfolio-document.md has at least one "held" or "in-progress" entry OR an explicit declaration that the learner currently holds none; at least one \`<!-- needs-research -->\` marker appears somewhere in the deliverables (because the vendor-cert landscape drifts and a plan with zero markers is probably over-asserted).
9. **What good looks like.** 4–6 bullets. The map's justifications cite the two-axis frame explicitly; the plan matches the stack; the plan has a 12-month-ahead check-in clause.
10. **Stretch goals.** 3–5 bullets. Interview a working practitioner who holds PL-200 or AI-102 and capture one sentence of their trade-off; author a parallel plan for a hypothetical cross-cloud specialist; draft the resume-line format for each credential.

**Hard rule.** This is the learner's own plan. Do not include a sample learner plan in the prompt.
`.trim(),
}

// ────────────────────────────────────────────────────────────────────────────
// Prompt builders
// ────────────────────────────────────────────────────────────────────────────

function chapterPrompt(c) {
  return `You are authoring ONE lecture chapter for the mod-112 curriculum.

${SHARED_SPEC}

---

## Your specific assignment

File to write: \`${MOD_DIR}/${c.num}-${c.slug}.md\`
Chapter number: ${c.num}
Chapter title: ${c.title}

Full brief for this chapter:

${CHAPTER_BRIEFS[c.num]}

---

## Your task

1. Write the chapter following the brief above. Match the mod-111 tone exactly.
2. Use the Write tool to write the file at the path given. OVERWRITE if it already exists.
3. After writing, return a one-line confirmation of the form: "Wrote ${c.num}-${c.slug}.md: <char count> chars".

Do NOT return the chapter content as your final text — only the one-line confirmation. The content IS the file; the file IS the deliverable.

Cross-reference discipline:
- Reference sibling chapters inside this module by their exact filenames from the chapter index above.
- Reference prior modules by relative path \`../mod-NNN-slug/\`. Prior modules exist; you do not need to Read them, but use plausibly-correct chapter numbers where you cite them.
- For any URL, vendor-specific capability, specific percentage, specific pricing, or specific exam code, either omit it OR add \`<!-- needs-research: <specific question> -->\` directly inline. A chapter with several needs-research markers is strictly better than a chapter with one fabricated number.
- Do NOT invent named companies, named incidents, or named individuals. Anonymised composites only.

Begin.`
}

function exercisePrompt(e) {
  return `You are authoring ONE exercise prompt for the mod-112 curriculum. EXERCISE PROMPT ONLY — do NOT write a solution. Solutions live in a separate repo.

${SHARED_SPEC}

---

## Your specific assignment

File to write: \`${MOD_DIR}/exercises/exercise-${e.num}-${e.slug}.md\`
Exercise number: ${e.num}
Exercise title: ${e.title}
Pairs with chapter(s): ${e.pairs}

Full brief for this exercise:

${EXERCISE_BRIEFS[e.num]}

---

## Your task

1. Write the exercise prompt following the brief above. Match the mod-111 exercise tone (see \`${MOD_DIR}/../mod-111-roi-and-productivity-measurement/exercises/exercise-01-baseline-and-post-automation-time-measurement-drill.md\` if you need calibration).
2. Use the Write tool to write the file at the path given. OVERWRITE the scaffolded placeholder that exists there.
3. Standard sections: H1 title, metadata line (effort + outputs), Objective, Prerequisites, Scenario, Deliverables, Steps, Acceptance criteria, What good looks like, Stretch goals.
4. After writing, return a one-line confirmation of the form: "Wrote exercise-${e.num}-${e.slug}.md: <char count> chars".

Hard rules:
- NO solutions. The exercise is the prompt. Do not include sample filled SOPs, sample dashboards, sample objections responses, etc. — only the templates / structure the learner MUST produce themselves.
- Cross-reference sibling chapters by exact filenames; cross-reference prior modules by \`../mod-NNN-slug/\` relative paths.
- Use \`<!-- needs-research -->\` inline for any URL, vendor-specific fact, exam code, or pricing.
- Anonymised composites only; no named companies or individuals.

Begin.`
}

function readmePrompt() {
  return `You are authoring the module README.md for mod-112.

${SHARED_SPEC}

---

## Your specific assignment

File to write: \`${MOD_DIR}/README.md\` (REPLACE the scaffolded placeholder at that path; do not preserve its TBD content).

Follow the layout of \`${MOD_DIR}/../mod-111-roi-and-productivity-measurement/README.md\` exactly. Specifically, the README must include:

1. H1 title: \`# mod-112-change-management-and-enablement: Change Management, Enablement, and User-Facing Communication\`.
2. Framing paragraphs (2–3 dense paragraphs) tying back to mod-111's installed ROI discipline and forward to the three adoption surfaces this module installs. Mention: the specialist OWNS workflow-scope change management; the specialist DOES NOT own program-scope enablement (routes to \`ai-enablement-lead\`, level 45) or team-composition (routes to \`ai-augmented-team-manager\`, level 40).
3. "**Estimated effort:** 12 hours" line.
4. ## Learning objectives — the seven bullets from the SHARED_SPEC above, verbatim.
5. ## Lecture chapters — a table with columns (# | Chapter | Objective covered). Rows for all 10 chapters using the title and filename slugs from the chapter index above. One sentence per "objective covered" cell.
6. A paragraph after the table describing how the chapters chain in order.
7. ## Exercises — a table with columns (# | Exercise | Pairs with chapter). Rows for all 6 exercises with their mapped chapters.
8. A paragraph on how the exercises accumulate into a change-management artefact pack.
9. ## Structure — bullet list matching mod-111's.
10. ## When you have finished — 6 numbered items paraphrasing each major learning objective in action-oriented language.
11. A closing paragraph referencing the next milestone in the track (projects/project-103-team-wide-ai-workflow-program which this module feeds).

Use the Write tool. After writing, return "Wrote README.md: <char count> chars" as your only output.

Hard rules: anonymised composites only; no fabricated facts; use \`<!-- needs-research -->\` where uncertain; keep cross-reference paths exact.`
}

function resourcesPrompt() {
  return `You are authoring resources.md for mod-112.

${SHARED_SPEC}

---

## Your specific assignment

File to write: \`${MOD_DIR}/resources.md\` (REPLACE the scaffolded placeholder).

Follow the pattern of \`${MOD_DIR}/../mod-111-roi-and-productivity-measurement/resources.md\`: one section per major topic from the chapter outline, each with primary-source references (links or clearly-named texts), and \`<!-- needs-research -->\` markers on anything you can't verify is current.

Required sections (one H2 per section):

## Change management frameworks (chapter 01 framing)
- Prosci / ADKAR — framework and change-management methodology. Link to <https://www.prosci.com/methodology/adkar> (top-level framework page). The \`JOB_REQUIREMENTS.md\` file in the repo root names Prosci / ADKAR as the canonical change-management reference for this track.
- Kotter's 8-Step Change Model — framework background. Link to the Kotter organisation's public page or Harvard Business Review source. Mark exact title and URL \`<!-- needs-research -->\` if unsure.
- Bridges' Transition Model — framework background. \`<!-- needs-research -->\`.
- Stanford HAI AI Index (if relevant to ADOPTION framing). \`<!-- needs-research -->\`.

## Documentation standards (chapters 02, 03, 04)
- Google SRE Workbook — operational-runbook discipline: <https://sre.google/workbook/table-of-contents/>
- GitLab Handbook — publicly-posted SOP and documentation conventions: <https://handbook.gitlab.com/>
- Atlassian / Confluence documentation patterns — \`<!-- needs-research -->\`.
- The Pragmatic Engineer, Will Larson's "An Elegant Puzzle", or similar — engineering-documentation primary sources on operational artefacts. \`<!-- needs-research: cite specific editions at date of use -->\`.
- ITIL / ITSM reference material on runbooks and change-management discipline. \`<!-- needs-research: confirm current edition at date of use -->\`.

## Enablement loop (chapter 05)
- Loom / Vidyard / Guidde — screen-capture tools for demo recording. Mark pricing and feature \`<!-- needs-research -->\`.
- Office-hours cadence references — GitLab Handbook again; Stripe Engineering Blog's writings on technical-documentation cadence (\`<!-- needs-research -->\`); ThoughtWorks Technology Radar (as a cadence primary source). \`<!-- needs-research -->\`.

## Objection handling (chapter 06)
- Prosci / ADKAR resistance-management guidance.
- Chip and Dan Heath — "Switch" (change management primary text) — \`<!-- needs-research: current edition -->\`.
- MIT Sloan Management Review AI / Future of Work coverage. \`<!-- needs-research -->\`.
- Microsoft Work Trend Index (AI adoption + perception data): <https://www.microsoft.com/worklab>.

## Adoption signal and product analytics (chapter 07)
- The product-analytics convention of DAU / WAU / MAU — any primary source (Mixpanel docs, Amplitude's Product Analytics Playbook, PostHog documentation). \`<!-- needs-research -->\`.
- Observability tool docs that support workflow-scope adoption metrics — Langfuse, LangSmith, Arize Phoenix, W&B Weave, Helicone, Portkey — cite their documentation landing pages. Confirm URLs at date of use.
- Dashboard design discipline — Nielsen Norman Group on dashboard UX. \`<!-- needs-research -->\`.

## HR / L&D coordination (chapter 08)
- SHRM (Society for Human Resource Management) guidance on job-shape / job-description revision — <https://www.shrm.org/>. \`<!-- needs-research: cite specific SHRM publication at date of use -->\`.
- MIT Sloan Management Review and HBR articles on AI's effect on the shape of work. \`<!-- needs-research -->\`.
- EU AI Act Article 50 on transparency obligations — <https://eur-lex.europa.eu/eli/reg/2024/1689/oj>. (The specialist does not opine on legal classification but the Article 50 text is a surface the enablement lead and legal partner will cite.)
- CIPD (Chartered Institute of Personnel and Development, UK) guidance on job-shape change. \`<!-- needs-research -->\`.

## Certifications and credentials (chapter 09)
- Microsoft Learn — PL-200 Power Platform Functional Consultant: <https://learn.microsoft.com/en-us/credentials/certifications/power-platform-functional-consultant-associate/>. \`<!-- needs-research: confirm current exam name, code, and renewal cadence at date of use -->\`.
- Microsoft Learn — AI-102 Azure AI Engineer Associate: <https://learn.microsoft.com/en-us/credentials/certifications/azure-ai-engineer/>. \`<!-- needs-research -->\`.
- AWS Certified AI Practitioner: <https://aws.amazon.com/certification/certified-ai-practitioner/>. \`<!-- needs-research -->\`.
- Google Cloud Agent Builder learning path — via Google Cloud Skills Boost: <https://www.cloudskillsboost.google/>. \`<!-- needs-research: confirm current Agent Builder learning path availability and contents at date of use -->\`.
- Zapier Certified Expert program: <https://experts.zapier.com/> or similar. \`<!-- needs-research: confirm current program URL and application flow at date of use -->\`.
- n8n community credentials: <https://docs.n8n.io/> and the n8n community site. \`<!-- needs-research: confirm current community credential scheme, URLs, and scope at date of use -->\`.
- Salesforce Agentforce / AI credentials (adjacent, for cross-stack portability): <https://trailhead.salesforce.com/>. \`<!-- needs-research -->\`.

## Lane boundaries (chapter 10)
- This track's \`JOB_REQUIREMENTS.md\` and \`PREREQUISITES.md\` at the repo root describe \`ai-enablement-lead\` (level 45) and \`ai-augmented-team-manager\` (level 40) role cards. Cross-reference these internal manifests rather than external sources.

## Broader context cited across the module
- Kotter / Bridges / Prosci — change-management primary sources (above).
- "Working Backwards" by Bryar and Carr — Amazon's written-narrative discipline. \`<!-- needs-research: current edition -->\`.
- Project Management Institute PMBOK Guide — stakeholder-communication discipline. \`<!-- needs-research: current edition -->\`.
- IEEE and ISO standards on documentation (continues from mod-111). \`<!-- needs-research -->\`.

End with a short paragraph: "Each link above goes to a primary source. Framework landing pages change; certification exam codes and renewal cadences drift. Confirm every citation at date of use."

Use the Write tool. Return "Wrote resources.md: <char count> chars" as the only output.`
}

// ────────────────────────────────────────────────────────────────────────────
// Script body
// ────────────────────────────────────────────────────────────────────────────

phase('Lecture chapters')

const chapterResults = await parallel(
  CHAPTER_INDEX.map(c => () => agent(chapterPrompt(c), { label: `ch-${c.num}`, phase: 'Lecture chapters' }))
)

log(`Lecture chapters: ${chapterResults.filter(Boolean).length}/${CHAPTER_INDEX.length} completed`)

phase('Exercises')

const exerciseResults = await parallel(
  EXERCISE_INDEX.map(e => () => agent(exercisePrompt(e), { label: `ex-${e.num}`, phase: 'Exercises' }))
)

log(`Exercises: ${exerciseResults.filter(Boolean).length}/${EXERCISE_INDEX.length} completed`)

phase('Index and resources')

const [readmeResult, resourcesResult] = await parallel([
  () => agent(readmePrompt(),    { label: 'readme',    phase: 'Index and resources' }),
  () => agent(resourcesPrompt(), { label: 'resources', phase: 'Index and resources' }),
])

return {
  chapters: chapterResults,
  exercises: exerciseResults,
  readme: readmeResult,
  resources: resourcesResult,
}
