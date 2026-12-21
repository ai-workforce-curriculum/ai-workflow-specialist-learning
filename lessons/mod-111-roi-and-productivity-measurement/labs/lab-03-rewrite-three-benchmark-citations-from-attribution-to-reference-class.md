# Lab 03 — Rewrite three benchmark citations from attribution to reference class

**Estimated effort:** 45 minutes · **Output:** three rewritten benchmark citations, a grep audit to prove the attribution vocabulary moved out, a one-sentence reflection per rewrite naming which chapter-06 error class the original committed, a committed checkpoint in your desk repo

## Objective

Chapter 06's central hinge is the distinction between citing a benchmark as a REFERENCE CLASS ("our projected 28% sits comfortably inside the 20–40% range the public literature reports for workflows of this shape") and citing it as an ATTRIBUTION ("McKinsey says this workflow will deliver 28% ROI"). The first framing is honest, skeptic-resistant, and consistent with how the authors of those reports describe their own findings. The second framing is a professional error no benchmark author would endorse; any skeptical peer who checks the primary source catches it in under a minute, and the specialist who makes the error has handed the sponsor's own analyst, a board member, or a competitor's reviewer an easy way to disqualify the whole business case over the citation.

This lab builds the rewrite reflex on three fixtures. Each fixture is a benchmark citation as a specialist would FIRST draft it — overclaimed, attribution-shaped, missing the edition, missing the methodology qualifier, missing the vendor flag where applicable, and almost always compressed from an executive summary rather than from the methodology appendix. The drill is to rewrite each as a reference-class citation per chapter 06's shape, prove the attribution vocabulary has moved out (not merely rephrased), and reflect on which of chapter 06's four error classes the original citation committed.

The lab is deliberately **not** a shipping build. [Exercise 04](../exercises/exercise-04-industry-benchmark-critical-read-drill.md) walks the full ten-point critical-read protocol against ONE headline claim from EACH of the four canonical reports (McKinsey State of AI, BCG GenAI / AI Radar / Applied AI Index, MIT Sloan AI research, Microsoft Work Trend Index) with the primary methodology appendices open — two hours of methodology reading, four critical-read cards, a good-vs-bad citation pair, a business-case paragraph rewrite, a triangulation note, and a defence memo. This lab builds the REWRITE muscle a specialist uses INSIDE exercise 04's good-vs-bad citation step and inside every subsequent business case — the ability to take an attribution-shaped draft and reshape it into reference-class corroboration without losing the force of the citation.

## Why the rewrite reflex matters

The chapter 04 business case the sponsoring VP signs does not stand up on its own numbers. It stands up on its own numbers IN THE CONTEXT of what the sponsor already believes about peer organisations and published research. A business case whose number sits inside the ambient reference class gets a nod and moves to approval; a business case whose number sits conspicuously outside — either high ("overselling") or low ("sandbagging") — invites scrutiny. Benchmarks are the public reference class the business case sits inside.

A benchmark cited BADLY destroys the business case faster than any technical flaw. Chapter 06 names four classes of error — overclaim by misattribution, survivorship bias in the sample, vendor-source non-disclosure, and reference-class-as-attribution — and the fourth is the "most consequential of the four because it is the one that almost always signals that the specialist did not do the chapter-02 baseline measurement and the chapter-03 post-automation measurement properly". A workflow whose own baseline card and post-automation card are strong does not NEED the benchmark to carry the ROI number; the specialist's own measured number is the primary evidence, and the benchmark is CORROBORATING evidence that the measured number sits inside a plausible range. The rewrite reflex is how the specialist keeps the measurement as the headline and the benchmark as the backstop.

The chapter's one-sentence test before committing a citation: "if the author of this report read my sentence, would they recognise their own finding?". The rewrite reflex is what produces a yes.

## Prerequisites

- Chapter 06 (specifically "The reference-class vs attribution distinction", "Citation discipline — what a good citation contains", and "The four classes of error specialists make when citing these reports") read at least once.
- A desk repo you can commit to.
- A text editor you can open short files in.
- `grep` on your machine (any flavour; GNU grep, BSD grep, or ripgrep all work).

No API keys, no cloud accounts, no code. This lab is markdown, three rewrites, a grep audit, and a short reflection.

## The three fixtures

Copy these verbatim into your working file. Each fixture is a benchmark citation as a specialist FIRST drafted it before the chapter-06 reflex landed. Your job is to rewrite each as the reference-class citation chapter 06's "Citation discipline — what a good citation contains" section names.

**Fixture A — the McKinsey attribution.**

> "According to the McKinsey State of AI report, generative AI delivers a 40% productivity gain in back-office functions. Our invoice-triage workflow is a back-office function, so we project a 40% productivity gain on this workflow."

**Fixture B — the Microsoft Work Trend Index vendor-non-disclosure.**

> "The Work Trend Index shows AI assistants save knowledge workers 11 hours per week. With 18 operators on our support team, we expect to save 198 hours per week across the team after this workflow launches."

**Fixture C — the BCG executive-summary one-liner.**

> "BCG reports that leaders in generative AI deliver 2.5x the return of laggards. Our programme is positioned in the leaders tier of BCG's maturity framework, so we project a 2.5x return on this workflow versus the organisational average."

## Steps

### 1. Pick a working directory

```bash
mkdir -p ~/labs/mod-111/lab-03
cd ~/labs/mod-111/lab-03
```

**Expected output.** `pwd` prints the path. Nothing else happens yet.

### 2. For each fixture, identify which of the four chapter-06 error classes the citation commits

Chapter 06's "The four classes of error specialists make when citing these reports" section names four classes: **overclaim by misattribution** (a "share of respondents reporting a gain" claim transcribed as "the gain is X%"), **survivorship bias in the sample** (reporting the typical as if it were representative when only successful deployments responded), **vendor-source non-disclosure** (citing Microsoft, Google, OpenAI, Anthropic first-party research without the vendor flag), and **reference-class as attribution** (using the benchmark as a PREDICTION for THIS workflow rather than as a reference class the workflow's projection sits inside). Each fixture commits AT LEAST ONE class — fixture C commits two.

```bash
cat > error-classes.md <<'EOF'
# Lab 03 — error class per fixture

- **Fixture A (McKinsey)**: <error class name> + <one sentence citing the specific phrase in the fixture that commits it>.
- **Fixture B (Work Trend Index)**: <error class name> + <one sentence>.
- **Fixture C (BCG)**: <two error class names> + <one sentence citing the specific phrase that commits each>.
EOF
```

**Expected output.** Three populated bullets. Each should quote a specific phrase from the fixture ("delivers a 40% productivity gain", "shows AI assistants save knowledge workers 11 hours per week", "our programme is positioned in the leaders tier") against a named chapter-06 error class.

### 3. Rewrite each citation as a reference-class corroboration

For each fixture, write the citation in the chapter-06 shape. Chapter 06's "Citation discipline — what a good citation contains" names six required components: **report name AND specific edition or year**, **specific metric with its units**, **methodology qualifier** (self-reported by respondents / telemetry-derived / reported-by-leader-segment-of-framework / etc.), **sample composition** (size, response rate where disclosed, population characteristics), **hyperlink or DOI** (the reader can find the primary source), and **a second triangulating source where available**. The rewrite must position the benchmark as CORROBORATION of the specialist's own measured number, not as a prediction of it. Specific statistics the specialist has not personally verified against the current edition's methodology appendix are marked with `<!-- needs-research: confirm at date of use -->`; fabricating numbers inside a rewrite defeats the whole discipline the lab is building.

```bash
cat > rewritten-citations.md <<'EOF'
# Lab 03 — rewritten benchmark citations

## Fixture A — McKinsey (rewritten)

<One paragraph. Reference-class, not attribution. Edition, sample, methodology qualifier, hyperlink or DOI, triangulating source where available. The specialist's own measured number from the (hypothetical) baseline / post card is the headline; the McKinsey citation is the backstop. Mark any specific statistic the learner has not verified against the current edition with `<!-- needs-research: confirm at date of use -->`.>

## Fixture B — Work Trend Index (rewritten)

<One paragraph. Reference-class, not attribution. Edition, sample, methodology qualifier (telemetry vs survey, since WTI combines both), hyperlink, and — critically — the one-phrase first-party vendor flag chapter 06 requires on Microsoft citations ("according to Microsoft's own Work Trend Index"). Mark unverified statistics with `<!-- needs-research -->`.>

## Fixture C — BCG (rewritten)

<One paragraph. Reference-class, not attribution. Specific BCG study named (AI Radar / Applied AI Index / another — the fixture is deliberately vague) and edition. Methodology qualifier naming that the leader / laggard segmentation is BCG's OWN framework and that segment labels and thresholds are not stable across editions. Hyperlink. Triangulating source where available. Mark unverified statistics with `<!-- needs-research -->`.>
EOF
```

**Expected output.** Three paragraphs, each in the chapter-06 citation shape. Each should read in forty seconds or less; a skeptical peer reading the rewrite should have LESS to attack, not more, because every component is honest about its own limits.

> **Checkpoint — the "would the report's author recognise their own finding" test.** Before moving on, read each rewritten citation and ask: if the McKinsey Global Institute researcher who wrote the State of AI, the Microsoft researcher who wrote the Work Trend Index, or the BCG consultant who wrote the AI Radar read my sentence, would they recognise their own finding? If the answer on fixture A is "no, we reported a SHARE of respondents reporting a gain, not a magnitude of gain", the rewrite has not finished moving from error-class 1 (overclaim by misattribution) to a clean citation. If on fixture B the answer is "we're a vendor-first-party research operation and the citation doesn't disclose that", the rewrite has not finished addressing error-class 3 (vendor-source non-disclosure). If on fixture C the answer is "the leader / laggard segmentation is our own framework and segment thresholds shift across editions; the 2.5x number is not a stable prediction", the rewrite has not finished addressing error-classes 4 (reference-class-as-attribution) and 1 (overclaim by misattribution).

### 4. Prove the attribution vocabulary moved out, not merely shifted around

Run a grep audit on your rewritten citations to prove they do not leak attribution vocabulary. Chapter 06's "The reference-class vs attribution distinction" section lists attribution phrasings; a rewritten citation containing any of them has moved vocabulary but not altitude.

```bash
grep -i -E 'says we will|predicts we will|tells us our|forecasts our|projects our|will deliver [0-9]|will see [0-9]|guarantees' rewritten-citations.md || echo 'clean'
```

**Expected output.** The grep prints `clean`, meaning none of the enumerated attribution phrasings appear in the rewritten citations. If any hit, you have moved the citation shape but not the altitude — go back to step 3 and rewrite the sentence to position the benchmark as a reference class the measurement sits inside, not as a prediction of the measurement.

> **What to check.** The grep pattern is a sanity check on the specific attribution vocabulary from the reference-class / attribution table in chapter 06. If your rewrites invented NEW attribution vocabulary the grep does not catch ("the report implies we will", "based on McKinsey's finding, we project", "the benchmark supports a X% claim on this workflow"), the "would the author recognise their own finding" test from step 3 is the stronger check — re-read each citation against that test before signing off. The attribution test is softer than the vocabulary test: if the citation is making a prediction about THIS workflow by leaning on the benchmark's number, it is attribution regardless of the exact verb used.

### 5. Reflect on which error class each rewrite moved out of and what it took to move

Chapter 06 names the four error classes AND names the "remedy" for each. The remedy for overclaim-by-misattribution is to write the citation in the terms the primary source uses ("the SHARE of surveyed organisations REPORTING a productivity gain" rather than "the productivity gain"); the remedy for survivorship bias is to name the survivorship adjustment on the citation itself ("among respondents who reported any measurable outcome, the typical gain was X"); the remedy for vendor-source non-disclosure is a one-phrase disclosure ("according to Microsoft's own Work Trend Index"); the remedy for reference-class-as-attribution is to position the measured number as the headline and the benchmark as the corroboration.

For each fixture, write ONE sentence naming the error class the rewrite moved out of AND ONE sentence naming the specific chapter-06 remedy the rewrite applied.

```bash
cat >> rewritten-citations.md <<'EOF'

---

## Reflection — which error class each rewrite moved out of

### Fixture A

- Original error class: <error class name>.
- Chapter-06 remedy applied: <one sentence quoting the remedy's own phrasing — e.g., "write the citation in the terms the primary source uses: the SHARE of surveyed organisations reporting a productivity gain, not the productivity gain">.

### Fixture B

- Original error class: <error class name>.
- Chapter-06 remedy applied: <one sentence — e.g., "a one-phrase first-party vendor disclosure in the citation itself ('according to Microsoft's own Work Trend Index') so the reader applies their own vendor-source adjustment to the weight they give the claim">.

### Fixture C

- Original error classes (two, this fixture): <error class names>.
- Chapter-06 remedy applied: <one or two sentences — the leader / laggard framework caveat; the edition / sample naming; the measured-number-as-headline, benchmark-as-corroboration ordering>.
EOF
```

**Expected output.** Three populated reflection blocks. Each should cite the chapter-06 remedy in the chapter's own phrasing, not a generic "I rewrote it more carefully".

### 6. Commit the captured artefacts

```bash
cd ~/desk/workflow-specialist-desk   # or wherever your desk repo lives
mkdir -p mod-111/06-benchmarks/lab-03
cp ~/labs/mod-111/lab-03/error-classes.md \
   ~/labs/mod-111/lab-03/rewritten-citations.md \
   mod-111/06-benchmarks/lab-03/

git add mod-111/06-benchmarks/lab-03/
git commit -m "Capture mod-111 lab 03 benchmark reference-class rewrite reflex"
```

**Expected output.** `git log -1 --stat` shows two committed files.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `error-classes.md` names the chapter-06 error class per fixture (fixtures A and B commit one; fixture C commits two) and quotes the specific phrase in the fixture that committed each class.
- [ ] Each rewrite in `rewritten-citations.md` contains the six chapter-06 citation components: report name AND edition, specific metric with its units, methodology qualifier, sample composition, hyperlink or DOI, triangulating source where available.
- [ ] Each rewrite positions the measured number as the HEADLINE and the benchmark as the CORROBORATION — not the other way around. Chapter 06 is uncompromising that "inverting this order is the single most reliable signal that the business case is not yet ready to ship".
- [ ] The Microsoft Work Trend Index rewrite surfaces the first-party vendor framing explicitly (chapter-06 error-class 3 remedy) — "according to Microsoft's own Work Trend Index" or an equivalent phrase.
- [ ] The BCG rewrite names the specific BCG study (AI Radar / Applied AI Index / other) and edition, and names that the leader / laggard segmentation is BCG's own framework with segment labels and thresholds shifting across editions (chapter-06 error-class 4 remedy).
- [ ] Specific statistics the learner has not personally verified against the current edition's methodology appendix are marked with `<!-- needs-research: confirm at date of use -->`. Fabricated numbers inside the rewrite fail the lab.
- [ ] The grep audit for attribution vocabulary prints `clean`.
- [ ] The reflection names, for each fixture, the specific chapter-06 remedy the rewrite applied, in the chapter's own phrasing.

## The citation key — do not read until you have completed steps 2–5

<details>
<summary>Click to reveal</summary>

Each of the three good rewrites below is a shape the chapter-06 citation discipline produces; specific numeric claims are marked as `<!-- needs-research -->` because the specialist is expected to verify them against the current edition's methodology appendix at date of use, not against the paraphrased numbers from a lab authored months earlier.

- **Fixture A → error class 1 (overclaim by misattribution) AND error class 4 (reference-class-as-attribution).** The original fixture transcribes a share-of-respondents-reporting-a-gain claim as if it were a magnitude of gain, and then attributes the resulting number to THIS workflow as a prediction. The fully-rewritten shape: *"Our invoice-triage workflow measured a 42% median task-time reduction on the chapter-03 post-automation card against the chapter-02 baseline card [cite own measurement artefact]. This result sits inside the public reference class for back-office generative-AI workflows. The McKinsey State of AI [edition the specialist opened — `<!-- needs-research: confirm current edition at date of use -->`] reports that among surveyed organisations deploying generative AI in finance and back-office functions, [`<!-- needs-research: verify share-of-respondents-reporting-gain statistic from current edition's cited exhibit -->`] report measurable cycle-time reduction in a comparable range [cite: McKinsey State of AI edition, Exhibit N, N=`<!-- needs-research -->` respondents surveyed in `<!-- needs-research: confirm fieldwork window -->`, methodology appendix p. M, mckinsey.com link]. The magnitudes are not directly comparable across methodology shapes, but the reference-class direction is consistent with our measured outcome."* The chapter-06 remedy applied is "write the citation in the terms the primary source uses" — the SHARE of surveyed organisations REPORTING a cycle-time reduction, not the "productivity gain" delta the original overclaimed. The measured 42% is the headline; the benchmark is the backstop.
- **Fixture B → error class 3 (vendor-source non-disclosure) AND error class 4 (reference-class-as-attribution).** The original fixture cites the Work Trend Index without the first-party vendor flag and then attributes the "11 hours per week" figure to THIS team as a prediction. The fully-rewritten shape: *"Our support-draft workflow measured a per-agent task-time saving of [measured number from own post card] on the chapter-03 post-automation card. This sits in a reference class the public literature describes directionally: according to Microsoft's own Work Trend Index [edition — `<!-- needs-research -->`], a first-party report based on aggregated Microsoft 365 productivity signals plus a complementary survey of knowledge workers across named markets, users of its Copilot stack report time-saved per AI-augmented task in a range the Microsoft methodology appendix treats as a mix of telemetry-derived and self-reported findings [cite: Microsoft Work Trend Index edition, p. N, methodology appendix cited; worklab.microsoft.com link]. The magnitudes are not directly comparable (the Work Trend Index population is Microsoft 365 customers who opted into the research; our team's measured context is a specific support-triage workflow in a specific tenant), but the reference-class direction is consistent with our measured outcome."* The chapter-06 remedy applied is the one-phrase vendor disclosure ("according to Microsoft's own Work Trend Index") plus the explicit note that the population is Microsoft-tool users who opted in, not knowledge workers generally. The measured team-scope saving from the specialist's own post-automation card is the headline; the vendor-flagged benchmark is the corroboration.
- **Fixture C → error class 1 (overclaim by misattribution) AND error class 4 (reference-class-as-attribution).** The original fixture cites "BCG" without naming the specific study, treats BCG's own maturity framework's segment labels as stable across editions, and attributes the 2.5x figure to THIS workflow as a prediction against the organisational average. The fully-rewritten shape: *"Our programme's measured ROI across the current workflow portfolio is [measured number from the organisation's own roll-up — flagged as above-specialist altitude per chapter 08]. This result is directionally consistent with findings from BCG's current GenAI research. BCG's AI Radar [edition — `<!-- needs-research: confirm current AI Radar edition -->`] surveyed `<!-- needs-research: confirm N respondents from current edition's methodology disclosure -->` executives across `<!-- needs-research -->` markets, applying BCG's own maturity segmentation to distinguish 'Trailblazers' / 'leaders' from other tiers [cite: BCG AI Radar edition, p. N, methodology section cited; bcg.com link]. BCG's segmentation framework is BCG's own and the specific segment labels, thresholds, and 'leader-vs-laggard' multiples shift across editions and across BCG's parallel research series (the Applied AI Index uses a different 'Future-Built' segment with a different threshold). Our positioning against any one edition's leader tier is a reference-class statement about the public literature, not a prediction of the multiple. Where triangulation is available against MIT Sloan / BCG's Artificial Intelligence and Business Strategy series [cite — `<!-- needs-research -->`] on the same leader-tier characterisation, the direction holds; magnitudes do not transfer directly."* The chapter-06 remedy applied is naming the specific BCG study and edition rather than treating "BCG" as a monolith, naming the segmentation as BCG's own framework rather than as an external measurement, and triangulating against the Sloan / BCG joint series where available. The measured programme-scope ROI from the organisation's own roll-up is the headline; the BCG citation (with its methodology caveats explicit) is the corroboration.

Note on `<!-- needs-research -->` tags: the lab is deliberately conservative about specific numeric claims. Chapter 06's closing note observes that "specific benchmark statistics in this chapter are marked `<!-- needs-research: ... -->` on purpose; the specialist cites real editions with real numbers at date of use, not the paraphrased numbers from a chapter written months earlier". The same discipline applies to the lab: a specialist who commits a specific fieldwork window, respondent count, or percentage to a rewrite without verifying it against the current edition's methodology appendix is reproducing error-class 1 inside the drill itself.

</details>

## Where this lab fits

- **Feeds** chapter 06's "The reference-class vs attribution distinction", "Citation discipline — what a good citation contains", and "The four classes of error specialists make when citing these reports" sections — the three fixtures are the shape of three of the dominant citation failures chapter 06 names, drilled on the specialist's own rewrite reflex rather than on recognition alone.
- **Primes** [exercise 04](../exercises/exercise-04-industry-benchmark-critical-read-drill.md) — exercise 04 walks the full ten-point critical-read protocol against four real primary sources (McKinsey State of AI, BCG AI Radar / Applied AI Index, MIT Sloan AI research, Microsoft Work Trend Index), produces four critical-read cards, and authors a good-vs-bad citation pair plus a triangulation note. This lab builds the REWRITE reflex exercise 04's good-vs-bad step consumes, so the exercise's rewrite step is a forty-minute exercise rather than a two-hour one.
- **Does not duplicate** exercise 04 (which requires the learner to go to the primary methodology appendices on the four real reports, verify specific editions and fieldwork windows, and produce triangulation evidence) or any other mod-111 exercise. This lab is the 45-minute rewrite drill on fabricated fixtures the learner does not have to verify against primary sources — the `<!-- needs-research -->` discipline is what keeps the fabrication honest.
- **Links back to** [lab 02](lab-02-decompose-three-post-automation-fixtures-into-saved-shifted-disappeared.md) — a benchmark citation only earns its place in the business case AFTER the specialist has honestly decomposed their own SAVED / SHIFTED / DISAPPEARED on the post-automation card; the chapter-06 hinge is that the measurement is always the headline and the benchmark is always the backstop. A specialist whose own decomposition is weak is reaching for the benchmark to carry the number, which is exactly the error-class-4 pattern.
- **Links back to** [chapter 04](../04-the-business-case-the-sponsoring-vp-signs.md) — the second of chapter 04's three anti-patterns is "the vendor case study pasted into the business case", which overlaps with error-class 3 on vendor-source non-disclosure. A good rewrite earns its place in the appendix of a business case, not on the headline page.

## Stretch (optional)

- **Author a fourth fixture that commits a subtler version of error-class 2 (survivorship bias in the sample).** Write a plausible citation that quotes a benchmark's "typical" figure as if it were drawn from the full distribution of deployments when the sample is drawn only from the organisations that responded to the survey and reported a measurable outcome. Rewrite it with the survivorship adjustment on the citation itself per chapter 06's remedy ("among respondents who reported any measurable outcome, the typical gain was X"). Chapter 06 names survivorship as the subtlest of the four error classes because the specialist is not misquoting the report, they are quoting it correctly against a sample whose composition they have not disclosed.
- **For each rewrite, draft the triangulating-second-source sentence.** Chapter 06 names "a triangulating second source where available" as one of the six required citation components, and "two reports with different methodologies landing on similar ranges is a stronger citation than any single report's finding". Pick a plausible triangulating source for each fixture — McKinsey could triangulate against MIT Sloan on back-office cycle-time findings; Work Trend Index could triangulate against a non-vendor academic study on knowledge-worker time savings; BCG's AI Radar could triangulate against BCG's own Applied AI Index for the same leader-tier characterisation (same publisher, different research instrument). Mark the triangulating-source statistics with `<!-- needs-research -->`.
- **Draft the critical-read card for ONE of the three rewrites** per chapter 06's ten-point protocol. The card is the exercise-04 artefact in miniature — commissioner, sample size and respondent composition, response rate where disclosed, self-report vs measured, population characteristics, fieldwork period vs date of citation, methodology appendix read, specific units, "would a skeptical peer accept this", triangulating source. Mark at least one item as "fail" or "yellow flag" with a specific reason per chapter 06's framing ("every one of these reports has weaknesses; the drill FAILS if the learner marks all forty items green").
- **Pre-draft the "corroborating-benchmark citation" appendix paragraph of a chapter-04 business case** using one of the three rewrites. The appendix paragraph is where the benchmark earns its keep — never on the headline page. Chapter 04's first-page design constraint and chapter 06's corroboration ordering compose: the headline is the measured number, the appendix carries the benchmark citation, and the sponsor's analyst who drills past the headline into the appendix finds the citation already in the chapter-06 shape.
