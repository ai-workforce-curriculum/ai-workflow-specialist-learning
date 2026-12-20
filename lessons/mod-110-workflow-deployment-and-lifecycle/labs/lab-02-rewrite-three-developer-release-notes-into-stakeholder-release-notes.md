# Lab 02 — Rewrite three developer-shaped release notes into stakeholder-shaped release notes

**Estimated effort:** 45 minutes · **Output:** three rewritten one-paragraph release notes, a before / after diff per fixture, a short reflection naming the three sentences each rewrite deletes and why, a committed checkpoint in your desk repo

## Objective

Chapter 03 is uncompromising about the audience split between the changelog and the release note — the changelog is the specialist's and the on-call engineer's artefact (library versions, dependency bumps, trace-store tweaks, moderation-vendor swaps), and the release note is the STAKEHOLDER's artefact (one paragraph, user-visible changes only, the date the change takes effect, the symptom-to-owner path, signed by the specialist). The chapter's worked example contrasts a bad "bumped langchain to 0.2.x; refactored the retrieval chain" note against a good "the triage workflow now flags urgency on a 1-5 scale instead of low / medium / high" note — same release, same workflow, two fundamentally different artefacts for two different readers.

This lab builds the rewrite reflex on three fixtures. Each fixture is a release note as a specialist WOULD write it the first time — honest about the engineering, verbose about dependencies, and unreadable to the stakeholder it is ostensibly written for. The drill is to rewrite each as a one-paragraph stakeholder-readable release note per chapter 03's shape, prove the implementation detail has been moved out (not merely rephrased), and reflect on the specific sentences each rewrite deletes and why.

The lab is deliberately **not** a shipping build. [Exercise 02](../exercises/exercise-02-workflow-and-prompt-versioning-together.md) co-versions a workflow with its prompts, drives a deliberate regression through promotion, executes a rollback, and produces TWO release notes (one for the regressed version, one for the restored version) as part of a much larger end-to-end drill. This lab builds the writing muscle a specialist uses INSIDE exercise 02 and inside every subsequent release — the ability to take a raw list of what changed and reshape it into the stakeholder's one-paragraph read without the specialist in the room.

## Why the rewrite reflex matters

The release note is the one artefact of the release the stakeholder actually reads. The changelog is for the future-specialist and the on-call engineer; the runbook is for the on-call engineer; the pre-promotion checklist is for the specialist themselves and their reviewer. Only the release note goes to the business owner's Monday-morning inbox, and only the release note is the audit record the stakeholder will cite six months later during a question from their own leadership. A release note the stakeholder does not read is a release note that silently teaches them to ignore release notes; stakeholders who have been given unreadable notes learn eventually not to read them, and the next genuinely user-visible change lands as a surprise incident.

Chapter 03's shape is uncompromising for a reason — the one paragraph forces the specialist to pick the ONE sentence that matters to the user; the user-vocabulary test ("every noun is a word the stakeholder would use unprompted") forces the specialist to defend the audience; the write-before-you-tag discipline forces the specialist to defend the release itself ("if I cannot describe this change in the one-paragraph stakeholder shape, the change is either too incoherent to ship as a single release or too internal to be a release at all"). This lab builds the muscle before the stake is real.

## Prerequisites

- Chapter 03 (specifically "The release note — the stakeholder-readable artefact" and "Worked example — good and bad release notes") read at least once.
- A desk repo you can commit to.
- A text editor you can open short files in.
- `grep` on your machine (any flavour; GNU grep, BSD grep, or ripgrep all work).

No API keys, no cloud accounts, no code. This lab is markdown, three rewrites, and a short reflection.

## The three fixtures

Copy these verbatim into your working file. Each is a release note as the specialist FIRST drafted it before realising the audience is wrong; your job is to rewrite each as the stakeholder-readable one-paragraph form chapter 03 names.

**Fixture A — `invoice-triage` v2.4.0**

> `v2.4.0` — Bumped the OpenAI SDK to the latest minor, refactored the triage node to use `AsyncOpenAI` for throughput, and swapped the Presidio recogniser bundle to the US+UK locale set (was US only). Also updated the Guardrails AI schema validator to the new `on_fail='reask'` retry shape with `max_retries=3`. Dropped two deprecated prompt templates (`v1.triage.jinja`, `v1.priority.jinja`) and renamed the output field `priority` → `urgency_score` (now `1-5` integer, previously `low`/`medium`/`high`). Internal cost-attribution tags were updated to match the new mod-108 taxonomy. Trace attributes now include tool-call latency. Minor dependency fixes. — J. Doe, 2026-11-14

**Fixture B — `weekly-close-summary` v3.1.0**

> `v3.1.0` — Rewired the Dynamics journal retrieval to use the new `/v2/journal-entries` endpoint instead of `/v1/transactions` (closes [JIRA-4812]). Pinned the Azure OpenAI deployment from `swedencentral-gpt4o` to `swedencentral-gpt4o-2026-10` after the provider version string shifted on 2026-10-29. Updated the Jinja template `close_summary.jinja` to add the acquisition-date line Legal requested on 2026-10-20 (`ticket: LEGAL-114`). Rebuilt the LangGraph state model to carry the `fiscal_period` field through the entire chain so the output footer can render it. Deprecated the `legacy_close_v1` node — now removed. Tightened the moderation threshold on the output guardrail from 0.8 to 0.75 after two false negatives last quarter. Updated internal docstrings. Bumped `langchain-openai` to `0.2.17`. — J. Doe, 2026-11-14

**Fixture C — `candidate-screen-pilot` v1.2.0**

> `v1.2.0` — Added a `confidence_score` field (float, 0–1) to every workflow output representing the model's self-reported certainty on the structured classification. Rewired the retrieval step to pull from the new `candidate-docs-v2` Pinecone index (previously `candidate-docs-v1`, deprecated). Re-tuned the top-k from 5 to 8 to reduce the "no relevant chunk found" rate observed in the last two weeks of production traces. Shifted the trace store from the US LangSmith workspace to the EU workspace per the residency pin in the new policy card (`policy-card-v1.3`, signed 2026-11-07 by the data owner, security partner, and legal / compliance partner). Updated the retry policy on the model call from `max_retries=2` to `max_retries=3` with exponential backoff. The recruiter-facing output template now includes the `confidence_score` field directly above the summary paragraph. — J. Doe, 2026-11-14

## Steps

### 1. Pick a working directory

```bash
mkdir -p ~/labs/mod-110/lab-02
cd ~/labs/mod-110/lab-02
```

**Expected output.** `pwd` prints the path. Nothing else happens yet.

### 2. For each fixture, identify the ONE user-visible change the stakeholder would notice

For each of the three fixtures, write ONE sentence in plain prose naming the single user-visible change — the behaviour the stakeholder would observe on their own surface — the release delivers. If a fixture has more than one user-visible change, pick the one that would register FIRST on the stakeholder's own surface (the triage board, the close summary, the recruiter-facing output template). The rest are either internal, or they are user-visible but secondary; chapter 03's "Release cadence and stakeholder fatigue" section is explicit that batching two or three user-visible changes is fine but burying the primary change under four internal paragraphs is not.

```bash
cat > user-visible-changes.md <<'EOF'
# Lab 02 — the ONE user-visible change per fixture

- **Fixture A (`invoice-triage` v2.4.0)**: <one sentence in the stakeholder's own vocabulary — the surface they look at, the field they filter on, the behaviour they will observe.>
- **Fixture B (`weekly-close-summary` v3.1.0)**: <one sentence.>
- **Fixture C (`candidate-screen-pilot` v1.2.0)**: <one sentence.>
EOF
```

**Expected output.** Three sentences, each written in the stakeholder's vocabulary — "the triage board", "the Thursday close summary", "the recruiter-facing output template" — not the implementation's ("the `AsyncOpenAI` client", "the `/v2/journal-entries` endpoint", "the top-k retrieval parameter"). The test chapter 03 names at the end of the worked-example section is simple: every noun in the sentence should be a word the stakeholder would use unprompted. If a sentence contains a noun like `AsyncOpenAI` or `Pinecone`, it fails the test.

### 3. Rewrite each release note as a one-paragraph stakeholder-readable artefact

For each fixture, write the stakeholder-shaped release note per chapter 03's exact shape: `"In <version> of the <workflow>, we changed <one or two sentences on the user-visible change>. This affects <audience> starting <date>. If you see <symptom>, email <owner>."` Signed. Fill in the placeholders — version tag from the fixture, workflow name from the fixture, user-visible change from step 2, invented but plausible audience / date / symptom / owner, and sign the note with your own name. One paragraph per fixture.

```bash
cat > rewritten-release-notes.md <<'EOF'
# Lab 02 — rewritten release notes

## Fixture A — `invoice-triage` v2.4.0 (rewritten)

<One paragraph in the chapter-03 shape. User-visible language only. Invented but plausible <audience>, <date>, <symptom>, <owner>. Signed.>

## Fixture B — `weekly-close-summary` v3.1.0 (rewritten)

<One paragraph.>

## Fixture C — `candidate-screen-pilot` v1.2.0 (rewritten)

<One paragraph.>
EOF
```

**Expected output.** Three one-paragraph release notes, each in the exact chapter-03 shape. Each should read in forty seconds or less; a stakeholder with no context on the workflow should be able to say, after reading it, (a) what changed from their user's perspective, (b) when it takes effect, and (c) what to do if the change breaks something downstream.

> **Checkpoint — the user-vocabulary test.** Before moving on, read each rewritten release note out loud (or in your head) and ask: would a non-technical stakeholder, reading this cold, use any of these nouns in their reply? If a noun names an implementation detail (`AsyncOpenAI`, `Presidio recogniser`, `Jinja template`, `LangGraph state model`, `Pinecone index`, `top-k parameter`) rather than a surface the stakeholder sees (the triage board, the Thursday close summary, the recruiter-facing output template, the `confidence_score` field the recruiter now sees above the summary), the rewrite is not finished. Rewrite the noun. Chapter 03's worked-example section is explicit: "a release note that passes this test — that every noun in it is a word the stakeholder would use unprompted — is a release note the stakeholder will actually read".

### 4. Prove the implementation detail moved out, not just shifted around

Run a grep audit on your rewritten release notes to prove they do not leak implementation vocabulary. Chapter 03's "Worked example — good and bad release notes" section names the kinds of nouns that belong in the changelog, not the release note.

```bash
grep -i -E 'langchain|openai sdk|pinecone|presidio|jinja|asyncopenai|langgraph|top-k|max_retries|guardrails ai|v2/journal-entries|v1/transactions|deployment.*gpt' rewritten-release-notes.md || echo 'clean'
```

**Expected output.** The grep prints `clean`, meaning none of the enumerated implementation terms appear in the rewritten release notes. If any hit, you have moved the vocabulary but not the altitude — go back to step 3 and rewrite the sentence to name the user-visible behaviour, not the mechanism that produced it.

> **What to check.** The grep pattern is a sanity check on the specific vocabulary from the fixtures. If your rewrites invented NEW implementation terms the grep does not catch (e.g., `retriever`, `judge model`, `moderation threshold`, `fiscal_period`), the user-vocabulary test from step 3 is the stronger check — re-read each release note against that test before signing off.

### 5. Reflect on what each rewrite deleted and why

For each fixture, write a short bullet naming the THREE sentences from the original that the rewrite deletes (or absorbs into the changelog without surfacing on the release note) and ONE sentence naming WHY each deletion is correct per chapter 03's audience discipline. Chapter 03 names the deletion rationale in two places: "What does NOT belong is internal prompt wording the user cannot see, library-version bumps that are invisible from the outside, trace-store tweaks, changes that are only observable at the span level of `mod-108` instrumentation", and "A smaller tell separates the good from the bad: the good version uses the stakeholder's names for things, and the bad version uses the implementation's names".

```bash
cat >> rewritten-release-notes.md <<'EOF'

---

## Reflection — what each rewrite deleted and why

### Fixture A

- Deleted: <sentence 1 from the original fixture>. Why: <one short clause on which chapter-03 audience discipline this fails, e.g., "library-version bump, invisible from outside">.
- Deleted: <sentence 2>. Why: <clause>.
- Deleted: <sentence 3>. Why: <clause>.

### Fixture B

- Deleted: <sentence 1>. Why: <clause>.
- Deleted: <sentence 2>. Why: <clause>.
- Deleted: <sentence 3>. Why: <clause>.

### Fixture C

- Deleted: <sentence 1>. Why: <clause>.
- Deleted: <sentence 2>. Why: <clause>.
- Deleted: <sentence 3>. Why: <clause>.
EOF
```

**Expected output.** Nine populated bullets across three fixtures. Each bullet pairs a quoted sentence from the original with a specific chapter-03 audience reason it was deleted — "library-version bump invisible from outside", "trace-store tweak at `mod-108` span-level", "internal prompt wording the user cannot see", "implementation vocabulary (`AsyncOpenAI`) where a surface noun is required", etc.

> **Note on fixture C.** Fixture C is subtler than A and B. The residency pin from US LangSmith to EU LangSmith (`policy-card-v1.3`, signed by the three partners) is an *internal* observability-infrastructure change for the engineering reader — but it is ALSO a policy-card change that the compliance-partner audience named in chapter 03's "When the workflow serves multiple stakeholder audiences" section cares about. The right move per chapter 03 is NOT to delete the residency sentence outright but to decide whether this release surfaces it to the compliance audience only (via the per-audience labelling chapter 03 names) or whether it lands in the changelog with the policy-card update as the governance-partner artefact. Either answer is defensible; the specialist defends the pick in the reflection.

### 6. Commit the captured artefacts

```bash
cd ~/desk/workflow-specialist-desk   # or wherever your desk repo lives
mkdir -p mod-110/03-versioning/lab-02
cp ~/labs/mod-110/lab-02/user-visible-changes.md \
   ~/labs/mod-110/lab-02/rewritten-release-notes.md \
   mod-110/03-versioning/lab-02/

git add mod-110/03-versioning/lab-02/
git commit -m "Capture mod-110 lab 02 stakeholder release-note rewrites"
```

**Expected output.** `git log -1 --stat` shows two committed files.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `user-visible-changes.md` names the ONE user-visible change per fixture in the stakeholder's vocabulary. Every noun passes the "would the stakeholder use this word unprompted" test.
- [ ] Each rewritten release note is ONE paragraph in the chapter-03 shape — version + workflow + user-visible change + audience + effective date + symptom-to-owner path, signed.
- [ ] The grep audit prints `clean` (no implementation-vocabulary hits) OR each grep hit is explicitly defended in the reflection as audience-relevant (the fixture-C residency case is the one legitimate example).
- [ ] The reflection names at least three deleted sentences per fixture, each paired with a specific chapter-03 audience reason.
- [ ] Fixture C's reflection names an explicit decision on whether the residency pin surfaces to the compliance audience, to the changelog, or to both, and defends the pick in one sentence.
- [ ] You can state, in one sentence per fixture, why the rewritten release note is readable where the original was not, without opening chapter 03 again.

## Reference — chapter 03's good and bad release notes

The worked example from chapter 03 is the shape every rewrite in this lab is aiming at.

Bad (the shape every fixture in this lab started as):

```
v1.4.0 — Bumped langchain to 0.2.x; refactored the retrieval chain to use
async batch embedding; moved the moderation layer from Presidio to OpenAI
Moderation v2; added a schema repair loop with max_retries=3 on the triage
agent. Trace attributes updated to include tool-call latency. Minor fixes.
```

Good (the shape your rewrites should match):

```
v1.4.0 — The triage workflow now flags urgency on a 1-5 scale instead of
low / medium / high. Downstream filters on the field `urgency_score`
(1-5) instead of `priority` (low / med / high). This affects the ops
team's Monday morning triage board starting <date>. If a ticket
disappears from the board after this change, email <owner>.
— <specialist>
```

Note the four load-bearing properties of the good example chapter 03 calls out: (1) it uses the stakeholder's names for things ("the triage board", "Monday morning"), (2) it names the field downstream consumers rename on (so a downstream team can act), (3) it has a symptom-to-owner recovery path (so an escalation has a landing point), (4) it is signed (so the stakeholder has a human to reply to).

## Where this lab fits

- **Feeds** chapter 03's "The release note — the stakeholder-readable artefact", "Release cadence and stakeholder fatigue", and "Worked example — good and bad release notes" sections — the three fixtures are the shape of the release note every specialist writes WRONG the first time.
- **Does not duplicate** [exercise 02](../exercises/exercise-02-workflow-and-prompt-versioning-together.md), which produces two release notes (one for the regressed version, one for the restored version) as part of a much larger drill that includes co-tagging, a deliberate regression, a rollback, a changelog, and a rollback log. This lab is the 45-minute writing drill that primes exercise 02's release-note deliverable (and every release note after it).
- **Does not duplicate** [exercise 05](../exercises/exercise-05-pre-promotion-change-checklist-drill.md), which signs a single release note as item 7 of the pre-promotion checklist against a real candidate promotion. This lab builds the rewrite muscle before the stake of a signed release is real.
- **Links back to** [lab 01](lab-01-classify-four-lifecycle-asks-across-the-four-surfaces.md) — lab 01's fixture A is the "stakeholder wants a defensible answer on what went live" ask that chapter 03's release note exists to answer; this lab is the practice at authoring the artefact that answer lands in.

## Stretch (optional)

- **Author a fourth fixture from your own backlog.** Pick a recent release you shipped (or one you are about to ship) and draft the release note the way you would write it on first pass — honest about the engineering, verbose about the mechanism. Then rewrite it per chapter 03's shape and run the grep audit. If the rewrite is harder than the three fixtures above, that is the signal chapter 03 is designed to surface — a release where the user-visible change is not one sentence is a release that is either too incoherent to ship as a single release or too internal to be a release at all. Note which of those two your fixture is, and what the remedy would be.
- **Write a second release note for fixture C targeted at a DIFFERENT audience.** Chapter 03's "Release cadence and stakeholder fatigue" section names the per-audience labelling pattern — when the workflow serves multiple audiences (recruiter, compliance partner, candidate), the specialist writes ONE release note and surfaces each audience's paragraph at the top on each audience's channel. Author the compliance-partner version of fixture C's release note — residency pin as the headline sentence, recruiter-facing changes in a secondary paragraph — and diff it against the primary rewrite. The invariants are as revealing as the deltas.
- **Write a one-paragraph "retirement release note" for one of the fixtures.** Chapter 03's "Retirement — the terminal case" section names the retirement-note shape (final version, downstream consumers being notified, state migrating elsewhere, trigger-disable date, archive location). Pretend fixture A is the LAST release of the `invoice-triage` workflow because the use case has ended and the automation is being folded into a bigger system; write the retirement note in the stakeholder-readable shape. This is the stretch that practises the terminal case before a real retirement forces it.
- **Run your rewrites past a non-technical reader.** Share the three rewritten paragraphs with a non-engineer colleague (a project manager, a business analyst, a product partner) and ask them to tell you back, in their own words, what each release changes. If their paraphrase matches the user-visible change you wrote in step 2, the rewrite works. If their paraphrase misses the primary change or misreads it entirely, the rewrite has a vocabulary or ordering problem you did not catch on your own re-read. The honest version of this lab includes this check; running it solo is the floor.
