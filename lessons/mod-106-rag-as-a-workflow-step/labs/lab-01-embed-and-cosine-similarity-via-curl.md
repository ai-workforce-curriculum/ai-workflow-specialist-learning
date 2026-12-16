# Lab 01 — Embed four texts and compute cosine similarity by hand, via `curl`

**Estimated effort:** 45 minutes · **Output:** four captured embedding response blobs, a tiny similarity script, a six-pair similarity matrix, a short annotation note, a committed checkpoint in your desk repo

## Objective

Chapter 02 commits to the "same embedding model on both sides" invariant — the query vector and the chunk vectors must live in the same space or retrieval is incoherent. Chapter 05 pins the embedding model and its dimensionality as a tuning knob the specialist defends on the trade-off table. Both chapters assume you already have a tangible feel for what an embedding vector *looks* like, how its dimensionality shows up in the response, and what "cosine similarity" actually computes. This lab builds that feel directly: you fire four embedding calls on one model, dump the raw vector arrays, compute the six pairwise cosine similarities with a tiny script, and read the matrix against the question "did semantically-close texts actually land close together in this space?".

The lab is deliberately **not** a workflow-platform build. [Exercise 04](../exercises/exercise-04-chunking-embedding-top-k-metadata-configuration.md) asks you to configure the Retrieve stage with the knob-by-knob defence memo; this lab builds the reading muscle for what the Retrieve stage actually *does* when it embeds the query and compares it to stored chunk vectors.

## Why fire the embedding call yourself

When the Retrieve stage lands on your workflow platform, the embedding call is hidden inside a platform node and the similarity comparison is hidden inside the vector store. If the only time you have seen an embedding vector is as a chart in a slide deck, you cannot defend the "same model on both sides" rule from first principles — you cannot even tell a 1536-dimensional vector from a 3072-dimensional one by looking at a response. Firing the same embedding call four times through `curl` once gives you the vocabulary chapter 02's Stage 3 — Embed section and chapter 05's Knob 2 — Embedding model section both assume.

## Prerequisites

- An **OpenAI API key** (or a Cohere key, or a Voyage key — pick one; the lab works with any single-vendor embedding API). The lab embeds four short texts on a small-tier embedding model; cost is a fraction of a cent.
- `curl` installed (`curl --version` returns a version — any modern release is fine).
- `jq` on `PATH` (the lab uses it to extract the vector array from the response).
- `python3` on `PATH` for the six-line cosine-similarity script. Any 3.x interpreter is fine.
- Chapters 02 (specifically Stage 3 — Embed) and 05 (specifically Knob 2 — Embedding model) read at least once.
- A desk repo you can commit to (any repo you own — this lab writes a handful of small files).
- A text editor you can open short files in.

**Cost note.** Four embedding calls on a small-tier model (OpenAI `text-embedding-3-small`, Cohere `embed-english-light-v3.0`, Voyage `voyage-3-lite`) are well under a cent total. Skip to a sandbox account if your organisation forbids direct provider API usage from a laptop.

## Steps

### 1. Pick a working directory and export your API key

Keep the key in an environment variable so it does not end up in your shell history or the transcript files you capture.

```bash
mkdir -p ~/labs/mod-106/lab-01/runs
cd ~/labs/mod-106/lab-01
export OPENAI_API_KEY="sk-...paste-your-key..."
# OR, if you are using Cohere:
export COHERE_API_KEY="co-...paste-your-key..."
# OR, if you are using Voyage AI:
export VOYAGE_API_KEY="pa-...paste-your-key..."
```

**Expected output.** `echo "${OPENAI_API_KEY:0:3}"` prints `sk-` (the first few characters) — confirming the variable is set without echoing the whole secret. If it prints nothing, re-run the export.

### 2. Pin a small-tier embedding model id

Chapter 05 is explicit that embedding model, dimensionality, and hosting are the three sub-dials of Knob 2. Pin the model for review. Pick the smallest embedding model your chosen provider currently lists in general availability.

```bash
export EMBED_MODEL="<small-tier-embedding-model-id>"
# <!-- needs-research: the specific small-tier embedding model id to use at the date of running the lab -->
```

**Expected output.** `echo "$EMBED_MODEL"` prints the id you pinned. If unsure which to pick, open your provider's embedding-models page and choose the entry explicitly described as the smallest / cheapest text-embedding model.

### 3. Author the four test texts

Pick four short texts deliberately. Two should be semantically close to each other (same topic, different phrasing); the third should be in the same broad domain but about a different question; the fourth should be about a completely different domain. This is the four-corners probe chapter 05's "how big" discussion implicitly relies on — a specialist who has not seen two phrasings of the same fact collapse to near-identical vectors on a sensible embedding model has not internalised the stage.

```bash
cat > texts.txt <<'EOF'
TEXT 1 (policy fact A, phrasing #1):
The company reimburses up to USD 75 per day for meals during domestic business travel.

TEXT 2 (policy fact A, phrasing #2 — paraphrase of TEXT 1):
Employees may claim meal expenses on domestic trips, capped at seventy-five dollars per day.

TEXT 3 (same broad domain, different question):
Expense reports must be submitted within thirty days of the trip's end date.

TEXT 4 (different domain entirely):
Rotate the database credentials every ninety days using the production runbook.
EOF
```

**Expected output.** `grep -c '^TEXT' texts.txt` reports `4`.

### 4. Embed each text with one `curl` call per text

For OpenAI, the shape is one text per call; the response's `data[0].embedding` field is the vector array.

```bash
for n in 1 2 3 4; do
  # Extract the body of TEXT N — everything between the "TEXT N" header line
  # and the next "TEXT " header (or end of file).
  body=$(sed -n "/^TEXT ${n} /,/^TEXT [0-9]/p" texts.txt \
         | sed '$d' | tail -n +2 | tr '\n' ' ')
  curl -sS https://api.openai.com/v1/embeddings \
    -H "Authorization: Bearer $OPENAI_API_KEY" \
    -H "Content-Type: application/json" \
    -d "$(jq -n --arg model "$EMBED_MODEL" --arg input "$body" \
          '{model:$model,input:$input}')" \
    | tee runs/embed-${n}.json \
    | jq '.data[0].embedding | length' \
    > runs/embed-${n}.dim
  echo
done
```

**Cohere variant** — the shape is one array of texts per call; the response's `embeddings[0]` is the vector. Use `input_type: "search_document"` for document-side, `"search_query"` for query-side (asymmetric embedding — chapter 05 names this).

```bash
for n in 1 2 3 4; do
  body=$(sed -n "/^TEXT ${n} /,/^TEXT [0-9]/p" texts.txt \
         | sed '$d' | tail -n +2 | tr '\n' ' ')
  curl -sS https://api.cohere.com/v2/embed \
    -H "Authorization: Bearer $COHERE_API_KEY" \
    -H "Content-Type: application/json" \
    -d "$(jq -n --arg model "$EMBED_MODEL" --arg input "$body" \
          '{model:$model,texts:[$input],input_type:"search_document",
            embedding_types:["float"]}')" \
    | tee runs/embed-${n}.json
  echo
done
# <!-- needs-research: confirm the current Cohere /v2/embed request shape and field names at the date of running the lab. -->
```

**Expected output.** Four JSON blobs saved under `runs/embed-*.json`. For OpenAI, `cat runs/embed-1.dim` prints the vector length (e.g., `1536` for `text-embedding-3-small`). For Cohere / Voyage, run `jq '.embeddings[0] | length' runs/embed-1.json` once and confirm the number matches what the provider's documentation lists for the model you pinned.

> **Check the dimensionality now.** The same number must appear in all four `.dim` files. If any differ, you have inadvertently called two different models (or mixed `dimensions` parameters) — fix before continuing. Chapter 02 is explicit that mixing is incoherent.

### 5. Author a tiny cosine-similarity script

Cosine similarity between two vectors is `dot(a, b) / (||a|| * ||b||)` — six lines of Python against the stdlib, no numpy required. Write once and reuse.

```bash
cat > cosine.py <<'EOF'
#!/usr/bin/env python3
"""Compute cosine similarity between two embedding JSON files.

Usage: cosine.py <embed-A.json> <embed-B.json>
"""
import json, math, sys

def load_vec(path):
    data = json.load(open(path))
    # OpenAI shape: data[0].embedding ; Cohere shape: embeddings[0] (or embeddings.float[0] on v2) ; Voyage: data[0].embedding
    if "data" in data:
        return data["data"][0]["embedding"]
    if "embeddings" in data:
        emb = data["embeddings"]
        return emb[0] if isinstance(emb, list) else emb["float"][0]
    raise SystemExit(f"unknown embedding response shape in {path}")

def cosine(a, b):
    if len(a) != len(b):
        raise SystemExit(f"dimensionality mismatch: {len(a)} vs {len(b)}")
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(y * y for y in b))
    return dot / (na * nb)

a, b = load_vec(sys.argv[1]), load_vec(sys.argv[2])
print(f"{cosine(a, b):.6f}")
EOF
chmod +x cosine.py
```

**Expected output.** `python3 cosine.py runs/embed-1.json runs/embed-1.json` prints `1.000000` (a vector is cosine-identical to itself). If it prints anything else, the script's extractor is reading the wrong field for your provider — fix the `load_vec` branch before continuing.

### 6. Compute the six pairwise similarities

Four texts produce six unordered pairs: (1,2), (1,3), (1,4), (2,3), (2,4), (3,4).

```bash
cat > similarity-matrix.txt <<'EOF'
pair       cosine
---------- --------
EOF
for a in 1 2 3 4; do
  for b in 1 2 3 4; do
    [ "$a" -ge "$b" ] && continue
    sim=$(python3 cosine.py runs/embed-${a}.json runs/embed-${b}.json)
    printf "(%s,%s)      %s\n" "$a" "$b" "$sim" >> similarity-matrix.txt
  done
done
cat similarity-matrix.txt
```

**Expected output.** Six rows, each showing a pair label and a cosine value between roughly 0.0 and 1.0 (embeddings from the stock vendors are almost always non-negative in cosine space, but values near zero are legitimate for unrelated texts). The value for the (1,2) pair — the two phrasings of the same policy fact — should be visibly higher than the (1,4) and (2,4) pairs (policy vs. database runbook). The (1,3) and (2,3) pairs — same broad domain, different fact — should sit somewhere in between.

If the ordering is different — for instance, if (1,4) scores higher than (1,2) — something is wrong. Likeliest causes: you called a different model on one of the four texts, the extractor in `cosine.py` is reading the wrong field, or two of the texts.txt entries got mangled on export. Re-fire the suspect call and re-compute.

### 7. Annotate the six pairs

Open `runs/embed-*.json` and `similarity-matrix.txt` and record four observations into a new file:

```bash
cat > annotations.md <<'EOF'
# Embedding and cosine similarity — annotations

## Setup

- Provider: <openai|cohere|voyage|other>
- Embedding model: <value of $EMBED_MODEL>
- Dimensionality observed: <value from runs/embed-1.dim or equivalent>
- Same dimensionality on all four texts? yes / no
- If no, what caused the mismatch and how was it fixed?

## Similarity matrix (copy from similarity-matrix.txt)

(1,2)
(1,3)
(1,4)
(2,3)
(2,4)
(3,4)

## Reading the matrix

- Highest-scoring pair: (?, ?). Does it match your prediction (the two phrasings of policy fact A)?
- Lowest-scoring pair:  (?, ?). Does it match your prediction (policy vs. database runbook)?
- Where does the same-domain-different-fact pair sit relative to the two extremes? One sentence.
- What would this matrix predict about retrieval behaviour if TEXT 1 were the user's question and TEXT 2, TEXT 3, TEXT 4 were stored chunks? (Chapter 02's Stage 4 — Retrieve: the top-k query embeds the question and ranks chunks by similarity.)
- Chapter 02 says the same embedding model must be used on both sides. If you had embedded TEXT 1 with a different model from TEXT 2–4, what would these six numbers look like, and why? One sentence.
EOF
```

Fill in the placeholders by actually inspecting the matrix and the JSON blobs. This is the exercise — not copy-paste.

**Expected output.** Your annotations file has concrete values. The highest-scoring pair matches your prediction. You can state in one sentence what retrieval against TEXT 1 would return in top-3 order.

### 8. Verify "same model on both sides" by inducing the failure

The point of this step is to see the invariant chapter 02 commits to fail in practice, so you internalise why it is non-negotiable. Pick a second embedding model from the same provider — ideally the next tier up (OpenAI `text-embedding-3-large` from `text-embedding-3-small`, or Cohere `embed-english-v3.0` from `embed-english-light-v3.0`) — and re-embed TEXT 1 under it.

```bash
export EMBED_MODEL_B="<second-embedding-model-id>"
# <!-- needs-research: a second small-to-mid-tier embedding model id from the same provider at the date of running the lab -->

body=$(sed -n "/^TEXT 1 /,/^TEXT [0-9]/p" texts.txt | sed '$d' | tail -n +2 | tr '\n' ' ')
curl -sS https://api.openai.com/v1/embeddings \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d "$(jq -n --arg model "$EMBED_MODEL_B" --arg input "$body" \
        '{model:$model,input:$input}')" \
  > runs/embed-1-model-B.json
jq '.data[0].embedding | length' runs/embed-1-model-B.json
```

Now attempt to compute the cosine similarity between `runs/embed-1-model-B.json` (TEXT 1 under model B) and `runs/embed-2.json` (TEXT 2 under model A).

```bash
python3 cosine.py runs/embed-1-model-B.json runs/embed-2.json
```

**Expected output.** One of two things happens, both instructive.

- If model A and model B emit *different* dimensionalities, the script exits with `dimensionality mismatch: <nA> vs <nB>`. That is the literal failure chapter 02 warns about — you cannot even compute the comparison. Note the two dimensions in `annotations.md`.
- If model A and model B happen to emit the *same* dimensionality (uncommon but possible), the script returns a number. The number will NOT be close to the within-model (1,2) similarity you computed in step 6 — the vectors live in different spaces and the number is meaningless. Note both numbers in `annotations.md` side-by-side so you can see the gap.

Either outcome is the point: the same-model invariant is not a quality knob, it is a correctness invariant.

### 9. Commit the captured artefacts

```bash
cd ~/desk/workflow-specialist-desk     # or wherever your desk repo lives
mkdir -p mod-106/02-05-embeddings/lab-01
cp ~/labs/mod-106/lab-01/texts.txt \
   ~/labs/mod-106/lab-01/cosine.py \
   ~/labs/mod-106/lab-01/similarity-matrix.txt \
   ~/labs/mod-106/lab-01/annotations.md \
   mod-106/02-05-embeddings/lab-01/
cp -r ~/labs/mod-106/lab-01/runs mod-106/02-05-embeddings/lab-01/

# Confirm no keys leaked into the captured artefacts before committing:
grep -E 'sk-[A-Za-z0-9]{10,}|co-[A-Za-z0-9]{10,}|pa-[A-Za-z0-9]{10,}' \
  mod-106/02-05-embeddings/lab-01/* \
  mod-106/02-05-embeddings/lab-01/runs/* || echo "clean"
```

**Expected output.** `grep` prints `clean`. If it finds anything, stop — one of the `curl` invocations echoed the key into stdout. Redact the key (search-and-replace with `REDACTED`) before committing.

```bash
git add mod-106/02-05-embeddings/lab-01/
git commit -m "Capture mod-106 lab 01 embedding + cosine similarity artefacts"
```

**Expected output.** `git log -1 --stat` shows the committed files. No key strings in the diff.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `runs/` contains at least four embedding response blobs (one per text) on a single model, with the same dimensionality on all four.
- [ ] `similarity-matrix.txt` lists all six pairwise cosine similarities.
- [ ] You can state, in one sentence, which pair scored highest and whether it matched your prediction before firing the calls.
- [ ] You can state, in one sentence, what the six-number matrix predicts about retrieval behaviour if TEXT 1 were the user's question and TEXT 2–4 were stored chunks (chapter 02's Stage 4 — Retrieve).
- [ ] `runs/embed-1-model-B.json` exists AND either the cosine script refused to compute a cross-model similarity (dimensionality mismatch) OR you have both the within-model and cross-model similarity for the (TEXT 1, TEXT 2) pair side-by-side in `annotations.md` and can state in one sentence why the cross-model number is meaningless.
- [ ] `grep` for key prefixes against the committed files returns no match.
- [ ] `annotations.md` is committed and the placeholders are filled in with concrete values, not `<?>`.

If any check fails, re-run the step that produces it. The reading muscle this lab builds is what lets you review an Embed-stage configuration a colleague built without squinting at the response-shape field.

## Where this lab fits

- **Feeds** chapter 02's Stage 3 — Embed section — the same-model-on-both-sides rule is now a lived invariant, not a sentence you read.
- **Feeds** chapter 05's Knob 2 — Embedding model section — you have seen the dimensionality and the response shape, so the "take the model's default dimensionality unless there is a specific reason to shrink" default is concrete.
- **Does not duplicate** [exercise 04](../exercises/exercise-04-chunking-embedding-top-k-metadata-configuration.md), which configures the Retrieve stage against a real vector store and runs ten representative queries. This lab stays at the raw-API level on four hand-crafted texts and skips the store entirely.
- **Links forward to** [lab 02](lab-02-chunk-one-document-three-ways.md) — the four texts you embedded here are miniature chunks; lab 02 is where a real document gets split into chunks of three different strategies and you see how the splitter's choice changes which text winds up where.

## Stretch (optional)

- **Repeat on a different provider** (OpenAI → Cohere, or OpenAI → Voyage). Compute a new similarity matrix on the same four texts on the second model. Compare the two matrices — the ordering of the six pairs should be stable across reasonable embedding models even though the absolute cosine values differ. Chapter 05's "the choice is dominated by three constraints — cost, residency, compatibility" claim is tangible once you have seen two models produce the same ordering on the same inputs.
- **Exercise the asymmetric-embedding surface.** On Cohere or Voyage, re-embed TEXT 1 (as "the user's question") with `input_type: "search_query"` and TEXT 2–4 (as "stored chunks") with `input_type: "search_document"`. Re-compute the (1,2), (1,3), (1,4) similarities. Chapter 05 says "if the model offers separate document-side and query-side modes, use both"; this is the smallest tangible observation of why.
- **Shrink the dimensionality.** If your chosen model supports the `dimensions` parameter (OpenAI v3 family, Bedrock Titan v2), re-embed all four texts at a lower dimensionality (e.g., 512). Re-compute the matrix. Chapter 05's "take the default unless there is a specific reason to shrink" claim meets its edge: how much did the ordering change? How much did the lowest-pair value change? Record in an appendix to your annotations.
- **Feed the vectors into a toy in-memory store.** Load the four vectors into a dict, embed a fifth text ("how much can I claim for a meal on a work trip?"), and compute the top-3 by cosine. This is the Retrieve stage of chapter 02 in five lines of Python — the simplest tangible realisation of the stage's job.
