# Lab 03 — Carve a `<reasoning>` block out of a CoT completion, via `curl`

**Estimated effort:** 45 minutes · **Output:** one CoT prompt (`prompt-cot.txt`), three inputs, three captured completions, a tiny splitter (`split.sh` or `split.py`), three `reasoning-N.txt` + `answer-N.json` pairs, an annotation note, a committed checkpoint in your desk repo

## Objective

Chapter 06 is specific about how a non-reasoning-tier chain-of-thought step keeps its trace auditable: the model emits reasoning inside a dedicated `<reasoning>...</reasoning>` block, and the extractor node after the LLM call splits the response into the reasoning block and the final JSON answer. **The reasoning goes into the workflow trace for audit; the downstream graph never branches on it, only on the structured answer.** This lab makes that discipline tangible at the raw HTTP level. You will fire a CoT prompt three times against one provider, split each completion into a reasoning file and a JSON answer file, and confirm that downstream automation can read the answer without ever reading the reasoning.

The lab is deliberately **not** a workflow-platform build. [Exercise 05](../exercises/exercise-05-self-check-and-fallback-pattern-drill.md) asks you to wire the full CoT + self-check + three-branch fallback graph on a workflow platform with two providers and five runs. This lab is much tighter: one provider, one prompt, three inputs, a small shell or python splitter, no Switch node, no self-check. The point is to build the extractor-side muscle memory before the workflow builds on top of it.

## Why extract reasoning yourself

The day a workflow with a CoT extract step emits the wrong answer, the specialist's first question is "what did the model think?" If the reasoning was never captured — or was captured but is tangled inside the answer the downstream node parsed — the diagnostic is blind. Worse: if the reasoning was passed downstream with the answer, a safety-critical workflow may now be branching on free-text reasoning rather than on the structured answer the schema guaranteed. Both failure modes are preventable at the extractor seam. Seeing the split work (and seeing what breaks when the model misses the tag) is the reading skill chapter 06 is asking for.

## Prerequisites

- An **OpenAI API key** OR an **Anthropic API key**. Pick one; the lab works with either.
- `curl` and `jq` installed. Optionally `python3` if you prefer Python for the splitter — the lab shows both.
- Chapter 06 read at least once, specifically "Keeping CoT auditable in the workflow trace" and the worked benefits-eligibility example.
- A desk repo you can commit the artefacts to.
- A text editor.

**Cost note.** Three CoT calls on a small-tier non-reasoning model typically emit 150-300 tokens each. Six cents is a comfortable upper bound. If you use a reasoning-tier model for the stretch step at the end, that call will be noticeably more expensive — pin the model id in `MODEL` carefully.

**Scope.** This lab uses the **explicit "think step-by-step" instruction** shape — the shape that works with any chat model and emits reasoning in-band in the completion text. The **native reasoning-tier model** shape (chapter 06's second shape) is the subject of the stretch section, because the completion carries a reasoning field separate from the content and the splitter looks different.

## Steps

### 1. Pick a working directory and export your API key

```bash
mkdir -p ~/labs/mod-105/lab-03/runs
cd ~/labs/mod-105/lab-03
export OPENAI_API_KEY="sk-...paste-your-key..."   # OR
export ANTHROPIC_API_KEY="sk-ant-...paste-your-key..."
export MODEL="<small-tier-model-id>"
# <!-- needs-research: pin the small-tier model id at the date of running the lab -->
```

**Expected output.** `echo "${OPENAI_API_KEY:0:3}"` (or `${ANTHROPIC_API_KEY:0:7}`) prints the key prefix. `echo "$MODEL"` prints the pinned id.

### 2. Pick the task

Use chapter 06's **benefits-eligibility classifier** scenario (policy applied to a short employee record). Short policy, clear enum, decomposition the model has to do — a natural fit for CoT. The policy sits in the system message; the input (an employee record + a leave request) lands on the user turn.

### 3. Author `prompt-cot.txt` — CoT with a demarcated reasoning block

The prompt instructs the model to reason inside a `<reasoning>...</reasoning>` block and emit the final answer AFTER the closing tag. The instruction that `<reasoning>` is for audit only — downstream reads only the JSON — is explicit in the system message.

```bash
cat > prompt-cot.txt <<'EOF'
You are a benefits-eligibility classifier for parental-leave requests. Apply
ONLY the policy below. Do not infer unwritten rules.

POLICY
- Eligibility requires 12 months of continuous employment as of the leave
  start date.
- Regions EU and UK: 52 weeks of statutory leave available; auto-approve if
  eligibility is met AND requested duration is 52 weeks or less.
- Region US: 12 weeks of FMLA-aligned leave available; auto-approve if
  eligibility is met AND requested duration is 12 weeks or less.
- Any requested duration above the regional cap: do NOT auto-approve; defer
  to the benefits team.
- Employees under 12 months tenure: deny with reason "tenure".

PROCESS
1. Think step-by-step inside a single <reasoning>...</reasoning> block.
2. AFTER the closing </reasoning> tag, emit ONLY a single JSON object on one
   line matching the schema below. No prose. No code fences.

Schema: {"decision": "approve"|"defer"|"deny",
         "reason":   string,
         "policy_rule_cited": string}

The <reasoning> block is for audit only. Downstream automation reads ONLY
the JSON object that follows the closing tag.
EOF
```

**Expected output.** `wc -l prompt-cot.txt` reports around 18 lines.

### 4. Define three test inputs

Pick three employee / request pairs that span the policy branches: one clear approve, one defer (duration exceeds cap), one deny (tenure under 12 months). Use synthetic data only.

```bash
cat > inputs.jsonl <<'EOF'
{"n":1,"expect":"approve","employee":{"region":"EU","tenure_months":28},"request":{"duration_weeks":12}}
{"n":2,"expect":"defer","employee":{"region":"US","tenure_months":36},"request":{"duration_weeks":20}}
{"n":3,"expect":"deny","employee":{"region":"UK","tenure_months":8},"request":{"duration_weeks":16}}
EOF
```

**Expected output.** `jq -s 'length' inputs.jsonl` reports `3`.

### 5. Fire the prompt against each input

The system message carries the whole CoT prompt. The user turn carries the input JSON pair.

```bash
for n in 1 2 3; do
  row=$(grep -E "^\{\"n\":${n}," inputs.jsonl)
  emp=$(echo "$row" | jq -c .employee)
  req=$(echo "$row" | jq -c .request)
  sys=$(cat prompt-cot.txt)
  usr="Input: employee=${emp}, request=${req}"
  curl -sS https://api.openai.com/v1/chat/completions \
    -H "Authorization: Bearer $OPENAI_API_KEY" \
    -H "Content-Type: application/json" \
    -d "$(jq -n --arg model "$MODEL" --arg sys "$sys" --arg usr "$usr" \
          '{model:$model,max_tokens:400,temperature:0.1,
            messages:[{role:"system",content:$sys},
                      {role:"user",content:$usr}]}')" \
    | tee runs/completion-${n}.json
  echo
done
```

**Anthropic variant** — only URL, headers, and the top-level `system` field change:

```bash
for n in 1 2 3; do
  row=$(grep -E "^\{\"n\":${n}," inputs.jsonl)
  emp=$(echo "$row" | jq -c .employee)
  req=$(echo "$row" | jq -c .request)
  sys=$(cat prompt-cot.txt)
  usr="Input: employee=${emp}, request=${req}"
  curl -sS https://api.anthropic.com/v1/messages \
    -H "x-api-key: $ANTHROPIC_API_KEY" \
    -H "anthropic-version: 2023-06-01" \
    -H "Content-Type: application/json" \
    -d "$(jq -n --arg model "$MODEL" --arg sys "$sys" --arg usr "$usr" \
          '{model:$model,max_tokens:400,
            system:$sys,
            messages:[{role:"user",content:$usr}]}')" \
    | tee runs/completion-${n}.json
  echo
done
# <!-- needs-research: pin the anthropic-version header value in use at the date of running the lab. -->
```

**Expected output.** Three completions saved under `runs/completion-*.json`. Each completion body contains text structured roughly:

```text
<reasoning>
Step 1: the employee's region is EU, so the cap is 52 weeks.
Step 2: tenure is 28 months, which is above the 12-month eligibility bar.
Step 3: requested duration is 12 weeks, which is under the 52-week cap.
Conclusion: approve.
</reasoning>
{"decision": "approve", "reason": "EU, eligible, duration under 52-week cap", "policy_rule_cited": "Regions EU and UK: 52 weeks of statutory leave available"}
```

If a completion is missing the `<reasoning>` tag entirely, the model has ignored the instruction. Lower the temperature to `0.0`, re-fire, and inspect — if the behaviour persists on your chosen model tier, note it in the annotations file; chapter 06 is explicit that non-reasoning-tier CoT is a prompt-level request the model may ignore.

### 6. Write a tiny splitter: `split.sh` (or `split.py`)

The splitter reads one completion blob and emits two files: `reasoning-<n>.txt` (the text between `<reasoning>` and `</reasoning>`) and `answer-<n>.json` (the JSON object that follows the closing tag).

**Shell version** (POSIX + `jq` + `sed`):

```bash
cat > split.sh <<'EOF'
#!/usr/bin/env bash
# Usage: ./split.sh runs/completion-N.json
set -euo pipefail
in="$1"
n=$(basename "$in" | sed -E 's/completion-([0-9]+)\.json/\1/')

# Extract the model's completion text. OpenAI: .choices[0].message.content.
# Anthropic: .content[0].text. Try OpenAI shape first, fall back to Anthropic.
text=$(jq -r '.choices[0].message.content // .content[0].text // empty' "$in")
if [[ -z "$text" ]]; then
  echo "ERROR: no completion text found in $in" >&2
  exit 1
fi

# Carve the reasoning block.
reasoning=$(printf '%s' "$text" \
  | sed -n 's|.*<reasoning>\(.*\)</reasoning>.*|\1|p')

# Carve the JSON answer: the first { ... } that appears AFTER </reasoning>.
answer=$(printf '%s' "$text" \
  | sed 's|.*</reasoning>||' \
  | grep -oE '\{[^{}]*\}' | head -1)

if [[ -z "$reasoning" ]]; then
  echo "WARN: no <reasoning> block found in completion $n" >&2
fi
if [[ -z "$answer" ]]; then
  echo "WARN: no JSON answer found after </reasoning> in completion $n" >&2
fi

printf '%s\n' "$reasoning" > "runs/reasoning-${n}.txt"
printf '%s\n' "$answer"    > "runs/answer-${n}.json"
echo "Wrote runs/reasoning-${n}.txt and runs/answer-${n}.json"
EOF
chmod +x split.sh
```

**Python version** (equivalent — pick whichever fits your toolchain):

```bash
cat > split.py <<'EOF'
#!/usr/bin/env python3
"""Split a CoT completion into reasoning + JSON answer files.
Usage: ./split.py runs/completion-N.json
"""
import json, os, re, sys
path = sys.argv[1]
n = os.path.basename(path).replace("completion-", "").replace(".json", "")
with open(path) as f:
    blob = json.load(f)
text = (blob.get("choices", [{}])[0].get("message", {}).get("content")
        or (blob.get("content", [{}])[0].get("text") if blob.get("content") else None))
if not text:
    sys.exit(f"ERROR: no completion text found in {path}")
m = re.search(r"<reasoning>(.*?)</reasoning>", text, re.DOTALL)
reasoning = m.group(1).strip() if m else ""
after = text.split("</reasoning>", 1)[-1] if "</reasoning>" in text else ""
mj = re.search(r"\{[^{}]*\}", after)
answer = mj.group(0) if mj else ""
if not reasoning:
    print(f"WARN: no <reasoning> block found in completion {n}", file=sys.stderr)
if not answer:
    print(f"WARN: no JSON answer found after </reasoning> in completion {n}", file=sys.stderr)
open(f"runs/reasoning-{n}.txt", "w").write(reasoning + "\n")
open(f"runs/answer-{n}.json", "w").write(answer + "\n")
print(f"Wrote runs/reasoning-{n}.txt and runs/answer-{n}.json")
EOF
chmod +x split.py
```

**Expected output.** The script exists and is executable. One of the two files above is enough; pick whichever matches your environment.

### 7. Run the splitter on each of the three completions

```bash
for n in 1 2 3; do
  ./split.sh runs/completion-${n}.json     # or: ./split.py runs/completion-${n}.json
done
ls runs/
```

**Expected output.** `ls runs/` lists `completion-1.json`, `reasoning-1.txt`, `answer-1.json`, and the same triplet for 2 and 3 — nine files total. Any `WARN` from the splitter means the model did not follow the tag discipline on that run; keep the file in place and note it in annotations.

### 8. Confirm the downstream parse works on `answer-*.json` alone

The whole point of the tag demarcation is that downstream automation never has to read the reasoning. Simulate the downstream parse — a JSON load and an enum check:

```bash
for n in 1 2 3; do
  decision=$(jq -r .decision runs/answer-${n}.json)
  case "$decision" in
    approve|defer|deny) echo "answer-${n}.json: decision=${decision} ✓" ;;
    *) echo "answer-${n}.json: decision=${decision} FAIL (not in enum)" ;;
  esac
done
```

**Expected output.** Three lines, one per answer, each ending with `✓` if the decision is one of the three enum values. The downstream code never touched `reasoning-<n>.txt`. That separation is the chapter 06 invariant.

If one of the answers is missing (`WARN: no JSON answer found…`), the downstream parse FAILs for that completion. Inspect the corresponding `completion-N.json` and note what the model emitted in place of the JSON — the splitter is also your diagnostic for "the CoT shape broke on this input".

### 9. Confirm reasoning is NOT in the downstream payload

Grep the three `answer-*.json` files for any residual reasoning text — a phrase from the policy, a "Step 1:", a word that should only appear inside the reasoning block.

```bash
grep -E 'Step [0-9]|Conclusion:|FMLA|52-week cap' runs/answer-*.json \
  && echo "LEAK: reasoning text found in answer files" \
  || echo "clean: no reasoning text leaked into the downstream payload"
```

**Expected output.** `clean: no reasoning text leaked into the downstream payload`. If `LEAK:` fires, the splitter grabbed more than the JSON object — inspect `completion-N.json` for the specific case. Common cause: the model emitted a `{reasoning: "..."}` field inside the JSON itself, which the splitter cannot see through. Note it in annotations and consider adding a schema-side constraint in your Format block that forbids a `reasoning` key.

### 10. Annotate the nine runs

Write a short note capturing the pattern you saw.

```bash
cat > annotations.md <<'EOF'
# <reasoning> block extraction — annotations

Provider: <openai | anthropic>
Model:    <$MODEL>
Date:     <YYYY-MM-DD>

## Per-run observations

For each of the three runs, record:

- Did the completion contain a well-formed `<reasoning>...</reasoning>` block? yes / no
- Did a parseable JSON object follow the closing tag? yes / no
- Was the decision inside the three-value enum (`approve`/`defer`/`deny`)? yes / no
- Did any reasoning text leak into the answer file? yes / no (which words)

| n | reasoning OK | answer parses | enum OK | leak |
|---|--------------|---------------|---------|------|
| 1 |              |               |         |      |
| 2 |              |               |         |      |
| 3 |              |               |         |      |

## Design observations

- One sentence: what would a downstream workflow node see if it only reads `answer-*.json`?
- One sentence: where does the reasoning end up in a real workflow's trace sink (platform run log, DB row, `mod-108` evaluation store)?
- One sentence: what happens to this lab's shape if the extract model is replaced with a native reasoning-tier model (chapter 06's second CoT shape)? Which part of the splitter changes?
EOF
```

Fill in the table and the three design observations from your own runs.

**Expected output.** `annotations.md` has concrete values in the table and non-trivial single-sentence answers in the design section. If every cell in the "reasoning OK" column is `no`, re-read chapter 06 — your prompt may not actually be asking for the demarcation clearly enough.

### 11. Commit the lot

```bash
cd ~/desk/workflow-specialist-desk
mkdir -p mod-105/06-cot-self-check/lab-03
cp ~/labs/mod-105/lab-03/prompt-cot.txt \
   ~/labs/mod-105/lab-03/inputs.jsonl \
   ~/labs/mod-105/lab-03/split.sh \
   ~/labs/mod-105/lab-03/annotations.md \
   mod-105/06-cot-self-check/lab-03/
# Include split.py as well if that was your pick.
cp -r ~/labs/mod-105/lab-03/runs mod-105/06-cot-self-check/lab-03/

grep -E 'sk-[A-Za-z0-9]{10,}|sk-ant-[A-Za-z0-9]{10,}' \
  mod-105/06-cot-self-check/lab-03/* \
  mod-105/06-cot-self-check/lab-03/runs/* 2>/dev/null || echo "clean"
```

**Expected output.** `grep` prints `clean`.

```bash
git add mod-105/06-cot-self-check/lab-03/
git commit -m "Capture mod-105 lab 03 <reasoning> block extraction"
```

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `prompt-cot.txt` exists and instructs the model to reason inside a `<reasoning>...</reasoning>` block AND emit the final answer AFTER the closing tag.
- [ ] `runs/` contains three `completion-*.json` blobs, three `reasoning-*.txt` files, and three `answer-*.json` files — nine files total.
- [ ] `split.sh` (or `split.py`) exists, is executable, and runs end-to-end against a completion blob.
- [ ] The downstream-parse check in step 8 passes on all three answer files (or fails with a documented reason recorded in `annotations.md`).
- [ ] The leak-check in step 9 prints `clean`.
- [ ] You can state, in one sentence, why the reasoning block exists for **audit** rather than for downstream branching, grounded in chapter 06's "the downstream graph never branches on the reasoning text, only on the structured answer".
- [ ] You can state, in one sentence, what changes in the splitter when the extract moves from an explicit-instruction CoT shape to a native reasoning-tier model shape (hint: the reasoning typically arrives in a provider-specific separate field, not inside the completion text, so the regex-based splitter becomes a JSON-field read).
- [ ] `grep` for key prefixes against the committed files returns no match.

If any check fails, re-run the step that produces it.

## Where this lab fits

- **Feeds** chapter 06's "Keeping CoT auditable in the workflow trace" section — the paragraph claiming that "the extractor node after the LLM call splits the response into the reasoning block and the JSON answer" is now a shell script you can read line-by-line.
- **Does not duplicate** [exercise 05](../exercises/exercise-05-self-check-and-fallback-pattern-drill.md), which builds the full CoT + self-check + 3-branch fallback workflow on a platform with two providers and five runs. This lab stays single-provider, single-prompt, three inputs, no Switch node.
- **Links forward to** `mod-108` (observability and evaluation) — the `reasoning-*.txt` files are what a run log sink would store per execution, and the `answer-*.json` files are what downstream nodes actually consume. The split you built here is the shape `mod-108`'s traces inherit.
- **Links forward to** [chapter 07](../07-prompt-versioning-and-change-log.md) — `prompt-cot.txt` is a prompt file on disk. Bumping it under the adapted SemVer scheme and attaching the eval delta against these three inputs is the next step; see exercise 06.

## Stretch (optional)

- **Fire the same prompt against a reasoning-tier model.** Pick the current reasoning-tier model on your provider (OpenAI's reasoning-model family and `reasoning_effort` / `reasoning.effort` control; Anthropic's thinking modes on Claude; Gemini's thinking models and `thinkingBudget`). Check the provider's current docs for the exact model ID and the opt-in flag or body field that turns reasoning on, since both move release to release. Observe where the reasoning lands in the response — typically in a separate field (OpenAI `choices[0].message.reasoning` or similar, Anthropic a `thinking` content block). Rewrite the splitter's first stage to read that field rather than to regex the completion text. Record in `annotations.md` which parts of the splitter changed and which did not.
- **Break the tag discipline on purpose.** Fire one of the three inputs at `temperature: 1.0` with the max_tokens cap halved. Observe the completion truncating mid-reasoning and the splitter returning an empty `answer-*.json`. Chapter 06's "the downstream graph never branches on the reasoning text, only on the structured answer" is the invariant; show that your pipeline fails loudly in this case rather than silently emitting an empty decision.
- **Wrap the splitter in a workflow code node.** Drop `split.sh` (or `split.py`) into a code node on the platform you used for `mod-103`. Feed the LLM node's output into the code node; feed the code node's `answer` output into whatever downstream node you like. The code node is the chapter 06 "extractor node" made real. Keep a screenshot of the trace showing reasoning in the code node's output and the answer alone in the downstream node's input.
- **Add a schema-side anti-leak constraint.** When you attach `response_format` with `strict: true` (OpenAI) or a single emit-tool (Anthropic), configure the schema with `additionalProperties: false` and no `reasoning` field. Observe that even if the model tries to include a `reasoning` key inside the JSON answer, the native structured-output surface rejects it. This is chapter 05's "schema enforces shape" working alongside chapter 06's "reasoning stays out of the downstream payload".
