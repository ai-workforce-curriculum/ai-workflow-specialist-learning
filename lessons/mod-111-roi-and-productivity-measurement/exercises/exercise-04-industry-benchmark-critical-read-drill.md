# Exercise 04: Industry benchmark critical read drill

*__Estimated effort:__ 2 hours · __Output:__ four critical-read cards, good-vs-bad citation pair, business-case paragraph rewrite, triangulation note, defence memo*

## Objective

[Chapter 06](../06-reading-industry-benchmarks-with-a-critical-eye.md) argues that a benchmark cited badly destroys a business case faster than any technical flaw — a skeptical peer who spots a misattribution or a vendor-source non-disclosure disqualifies the whole case before the measurement discipline that underwrites it ever gets read. The ten-point critical-read protocol is the specialist's armour against that failure. It only lands if the specialist can walk it end-to-end against the actual primary sources — the methodology appendices, the fieldwork disclosures, the chart footnotes — not against the vendor marketing summaries and keynote slide-decks that compress those sources into one-liners.

This exercise forces the specialist into the methodology appendices of the four canonical reports from chapter 06 and makes them walk the ten-point protocol against one specific headline claim per report. The output is a report card a peer could use to decide whether to trust the citation, plus a business-case paragraph rewritten to use the benchmark as reference-class corroboration rather than as attribution. Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own cards are committed.

## Prerequisites

- Completed [chapter 06](../06-reading-industry-benchmarks-with-a-critical-eye.md).
- Access to the latest editions of the four canonical reports. As a starting set verified in late 2026: the `McKinsey State of AI` (McKinsey Global Survey on AI, published on mckinsey.com); BCG's recurring GenAI research — the `AI Radar` and the `Applied AI Index` / `Build for the Future` lineage (bcg.com); the MIT Sloan Management Review "Artificial Intelligence and Business Strategy" series (sloanreview.mit.edu), 9th annual edition *The Emerging Agentic Enterprise* (Nov 2025), with the Sloan / BCG collaboration still active and jointly cited in BCG's AI Radar 2026; and the `Microsoft Work Trend Index` (worklab.microsoft.com), 2026 annual edition published May 2026. Registration requirements and primary-source URLs shift over time — the learner verifies the current editions on each publisher's own site before the drill.
- Preferably: a business case paragraph from [exercise-02](exercise-02-business-case-authoring-for-one-workflow.md) that currently cites nothing or cites a benchmark weakly. If exercise-02 was not completed, substitute a short composite paragraph that asserts a projected ROI or productivity gain for a plausible workflow.
- Budget cap: $0. This is a reading drill — no model calls, no platform spend.

## Scenario

The sponsoring VP from [chapter 04](../04-business-case.md) has read enough of the `McKinsey State of AI` and the `Microsoft Work Trend Index` to have an ambient reference class in their head when they open the business case. A peer skeptic — the VP's own finance analyst, a board member who subscribes to the same industry newsletter, a competitor's reviewer in a public RFP response — will check the citations against the primary sources inside three minutes. The specialist who ships a business case whose citations do not survive that check has handed the skeptic the disqualification; the specialist who walks the ten-point protocol before shipping has pre-answered it.

The learner picks ONE headline claim from EACH of the four canonical reports and walks the ten-point protocol against each. The claim must be one the report itself highlights — an executive-summary splash number, a chart title, a press-release lead — not a sentence buried deep in the appendix. The claim should also be one the specialist has actually encountered in the wild: quoted by a vendor, cited by a colleague, pasted into a competitor's deck, or circulating in the LinkedIn commentary around the report's release. The point of the drill is to practice on the claims that WILL show up in business cases, not on cherry-picked clean examples.

Explicitly: DO NOT quote vendor marketing summaries of these reports. Go to the primary PDFs, the methodology appendices, and the chart footnotes. If the report is paywalled, use the publicly available executive summary plus any academic companion papers or methodology notes the publisher releases. Mark every specific statistic, edition, response rate, fieldwork window, and sample size with `<!-- needs-research: confirm at date of use -->` unless the learner has verified it against the primary source themselves.

## Deliverables

All deliverables live under `exercise-04/` in your exercise repo.

- `critical-read-cards/mckinsey.md` — the ten-point protocol walked against ONE `McKinsey State of AI` headline claim. Short header (report name, edition the learner accessed, date accessed), the claim quoted verbatim with page or exhibit reference, then the ten protocol items walked explicitly with at least ONE marked "fail" or "yellow flag".
- `critical-read-cards/bcg.md` — the ten-point protocol walked against ONE BCG headline claim from a current BCG GenAI report (the learner names which one — AI Radar, Applied AI Index, or another current BCG study — and the edition accessed). Same shape as the McKinsey card.
- `critical-read-cards/mit-sloan.md` — the ten-point protocol walked against ONE `MIT Sloan Management Review` "Artificial Intelligence and Business Strategy" headline claim from the current edition the learner accessed. Same shape.
- `critical-read-cards/microsoft-wti.md` — the ten-point protocol walked against ONE `Microsoft Work Trend Index` headline claim from the current edition the learner accessed. Same shape, and point 1 (who commissioned) must surface the first-party vendor framing explicitly.
- `good-vs-bad-citation.md` — side-by-side example on ONE of the four reports (pick the one whose headline is most often misattributed in the learner's own working context). The WEAK version is overclaimed, un-triangulated, attribution-shaped, no methodology qualifier, no edition. The STRONG rewrite is reference-class, methodology-named, edition-named, sample-disclosed, vendor-framed if applicable, and hyperlinked.
- `business-case-paragraph-rewrite.md` — the paragraph from [exercise-02](exercise-02-business-case-authoring-for-one-workflow.md)'s business case (or the short composite), rewritten to include ONE well-cited benchmark reference as corroboration. The original paragraph and the rewrite are shown side-by-side or in a `before:` / `after:` block.
- `triangulation-note.md` — one page. Names which two or three of the four reports CONVERGE on a shared reference-class range for the claim being corroborated, and which DIVERGE. The learner must disclose divergence honestly; a note that reports all four converging without surfacing any tension is a finding against the learner, not a pass.
- `README.md` — two-paragraph defence memo. Paragraph 1: which four claims were walked and why those (each should be one the specialist has seen cited in the wild). Paragraph 2: what the drill surfaced about the learner's own default citation habits — which error class (misattribution, survivorship, vendor-source non-disclosure, reference-class as attribution) they are most prone to, and which habit they are now installing to catch it before shipping.

### Each critical-read card must include

A short header with report name, edition, and date accessed; the single headline claim quoted verbatim with its page, exhibit, or section reference; then the ten protocol items walked explicitly:

1. **Who commissioned the report.** Vendor, consultancy, academic institution, industry body, cross-collaboration. Name the commissioner's commercial interest in the finding.
2. **Sample size and respondent composition.** Who answered — CEOs, function heads, individual contributors, procurement leaders — and whether the cited number is drawn from the whole N or from a self-reported sub-segment.
3. **Response rate.** Disclosed with a figure, or "not disclosed" with a note on what to assume in its absence.
4. **Self-report versus measured.** What respondents said, what telemetry showed, or an inference the authors made from a mix. Name the type.
5. **Population characteristics.** Geography, firm size, sector mix. Is the business case's reference class comparable to the report's population?
6. **Period of fieldwork versus date of citation.** The fieldwork window, and the gap between the end of fieldwork and today. <!-- needs-research: confirm fieldwork window at date of use -->
7. **Methodology appendix read — yes / no.** Point to the specific chart, table, or paragraph the claim is drawn from, not just the summary.
8. **Specific units of the metric.** Percentage points of what base, dollars in what currency and year, hours per what period, headcount measured against what denominator.
9. **Would a skeptical peer accept this citation — yes / no with a reason.** The mental model is the sponsor's own analyst, an auditor, or a competitor's reviewer.
10. **Second, independent source that triangulates — named or "none found".** A second report with different methodology landing in a similar range, or an explicit acknowledgement that the citation is single-sourced.

At least ONE item on each card must be marked as a "fail" or "yellow flag" with a specific reason. Every one of these reports has weaknesses; the drill FAILS if the learner marks all forty items green across the four cards.

## Steps

1. **Pick ONE headline claim from each of the four reports.** Record the claim verbatim with its page or exhibit reference at the top of each card. The claim must appear on the executive summary, the splash page, the press release, or a chart title — not buried in the appendix. Pick claims the specialist has actually encountered in the wild (vendor deck, colleague email, competitor's RFP, LinkedIn commentary) so the drill is practising on claims that will show up in business cases.
2. **Walk the ten-point protocol for each claim.** Fill in each of the ten items on each card. Do NOT summarise the protocol or merge items — each point gets its own line and its own specific answer. Mark at least ONE item on each card as a "fail" or "yellow flag" with a specific reason; if the learner has marked all forty items green, they have not read the methodology appendix closely enough.
3. **Write the `good-vs-bad-citation.md` side-by-side.** Pick the report whose headline claim is most often misattributed in the learner's own working environment. The BAD example must be one the learner has actually seen in the wild — not a straw man. The STRONG rewrite surfaces edition, methodology, sample, units, and vendor framing where applicable, and positions the benchmark as corroboration rather than as prediction.
4. **Pick the business-case paragraph to rewrite.** From [exercise-02](exercise-02-business-case-authoring-for-one-workflow.md) if available, otherwise a short composite. The rewrite uses the benchmark as reference class, not attribution — a sentence of the form "the report predicts we will see X%" is a rejection. A sentence of the form "our projected 28% sits inside the 20–40% range reported in [named report] for workflows of this shape" is the target.
5. **Write the `triangulation-note.md`.** One page. Name which two or three of the four reports CONVERGE on the reference-class range the rewritten paragraph sits inside, and which DIVERGE. If the learner can only find convergence by cherry-picking, say so and name the divergent source. An honest note that says "three reports converge on 20–40% and MIT Sloan declines to extrapolate at all" is stronger than one that papers over Sloan's silence.
6. **Write the two-paragraph `README.md` defence memo.** Paragraph 1: the four claims and why them. Paragraph 2: which citation error class the learner is most prone to and what habit they are installing to catch it.
7. **Commit the lot and tag the commit `mod-111-ex-04`.**

## Acceptance criteria

- All FOUR reports covered, exactly ONE headline claim each. A card that covers two claims or merges them has failed the drill.
- The ten-point protocol is walked EXPLICITLY on each card — ten numbered items, each with a specific answer. Summarised, merged, or skipped items fail the card.
- At least ONE "fail" or "yellow flag" is surfaced per card with a specific reason (not a generic "small sample"). All forty items green across the four cards is a finding against the learner.
- The business-case paragraph rewrite does NOT attribute THIS workflow's expected gain to the benchmark. A sentence of the form "the report predicts we will see X%" is a rejection; a sentence of the form "our projection sits inside the range reported in [named report]" is a pass.
- The `good-vs-bad-citation.md` pair is present and the BAD example is one the learner has actually seen in the wild. A strawman BAD example that no one in the learner's organisation would write fails the deliverable.
- All specific statistics, editions, response rates, and fieldwork periods are EITHER verified against the primary source OR marked with `<!-- needs-research: confirm at date of use -->`. Unverified numbers presented as fact fail the drill.
- The Microsoft Work Trend Index card's point 1 (commissioner) surfaces the first-party vendor framing explicitly. A card that cites Work Trend Index without disclosing that Microsoft commissioned and published it has reproduced error class 3 (vendor-source non-disclosure) inside the drill itself.
- The triangulation note is honest about divergence. A note that papers over disagreement between the four sources fails on this criterion even if everything else on the deliverable list is present.

## What good looks like

- The "fail" items on the critical-read cards are SPECIFIC — "respondents were CEOs and CTOs only; the finding about individual-contributor productivity is therefore inferential rather than observed" rather than the generic "small sample". A reviewer reading the fail items can name the exact methodological weakness the learner caught.
- The rewritten business-case paragraph positions the benchmark as REFERENCE CLASS ("our 28% projection sits inside the 20–40% range reported in [report] for workflows of this shape") rather than as PREDICTION ("the report predicts we will see 28%"). A skeptical peer reading the rewritten paragraph cannot disqualify it on citation grounds — edition, methodology, population, and units are all named.
- The triangulation note is honest about divergence. If two reports converge on a range and two diverge, the specialist SAYS SO rather than cherry-picking the convergent pair. If the MIT Sloan paper declines to extrapolate at all, the note names the silence rather than hiding it.
- The Microsoft Work Trend Index card catches the first-party framing explicitly and discloses it on the citation. The learner who hides the vendor framing has reproduced the exact error class chapter 06 called out as the most common.
- The learner's `README.md` paragraph 2 names a SPECIFIC error class they are prone to — "I tend to transcribe executive-summary one-liners without checking whether the share statistic is a magnitude statistic" — and a specific habit they are installing to catch it — "I now paste the executive-summary sentence and the appendix sentence side by side before writing the citation" — rather than a generic "I'll be more careful".
- The cards and the rewrite together survive the sponsor's analyst reading them with the primary sources open on the next tab. The analyst's attempt to dismantle the citation finds the same methodology qualifiers the learner already disclosed and moves on.

## Stretch goals

- **Add a FIFTH critical-read card** for an additional primary source the specialist encounters in enterprise business cases: the `OECD AI Policy Observatory`, the `Stanford HAI AI Index`, or `Gartner` AI research (the publicly-available pages, acknowledging that Gartner is also a commercial source with a subscription model). The fifth card runs the same ten-point protocol and widens the specialist's citation repertoire beyond the four canonical reports.
- **Pre-build a `resources/benchmarks-citations.yaml`** file for the specialist's own future business cases. A structured library of vetted citations — each entry carries the report name, edition, specific metric, methodology qualifier, sample composition, hyperlink, and a one-line "best used as corroboration for" note. The specialist's future business cases copy from this file rather than from the executive summary one-liners.
- **Role-play the skeptical peer.** Have a colleague (or the learner's manager, or an `ai-eval-engineer` peer) try to disqualify the rewritten business-case paragraph on citation grounds. Record their attack line by line and the learner's counter. A one-page `skeptic-attack-and-counter.md` lands under `exercise-04/`.
- **Draft a one-page "how our team cites benchmarks" convention document** a specialist could propose to the team manager — citation-shape requirements, the ten-point protocol as a merge-blocking check, the vendor-source disclosure template, the reference-class vs attribution framing. This is where the lane to `ai-enablement-lead` (level 45, as chapter 06 names) surfaces naturally; the specialist authors the draft and routes it up, rather than publishing it on their own authority.
- **Produce the same rewritten paragraph in TWO voices.** One voice is for the sponsoring VP (lightly technical, reference-class framing, benchmark as backstop). The second is for the VP's own skeptical finance analyst (heavier on the methodology qualifiers, explicit disclosure of sample composition, named triangulation across two sources). The finance analyst's voice will probe harder on the numbers; the specialist should pre-answer the probe inside the paragraph itself.
