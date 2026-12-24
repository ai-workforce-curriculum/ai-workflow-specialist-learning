# Lab 02 — Chunk one document three ways and diff the chunks

**Estimated effort:** 60 minutes · **Output:** one source document, three chunker scripts, three chunk sets, two pairwise diffs, a straddled-answer probe, a short annotation note, a committed checkpoint in your desk repo

## Objective

Chapter 05's Knob 1 — Chunking strategy section names four stock strategies — fixed-size token chunks, recursive character splitting, structure-aware splitting, and semantic / content-aware splitting — and commits to 500–1,000 tokens with 10–20% overlap as the applied-workflow default. The chapter pins a specific failure mode: "the answer straddles a chunk boundary", where a paragraph that starts in chunk N and ends in chunk N+1 gets found only by queries that hit one half well. The claim is intuitive on the page. This lab makes it tangible: you take one real markdown document, chunk it three different ways, diff the chunk boundaries, and pick a deliberately-adversarial query whose answer is known to straddle a boundary under one of the strategies. By the end you have a lived sense of what "the splitter matters" costs on a real document.

The lab is deliberately **not** a workflow-platform build. [Exercise 04](../exercises/exercise-04-chunking-embedding-top-k-metadata-configuration.md) asks you to configure the Retrieve stage on your workflow's real corpus with a defended chunking memo; this lab builds the reading muscle for what each splitter is actually *doing* to the text.

## Why chunk a real document by hand

When the Chunk stage lands on your workflow platform, the splitter is hidden inside a managed ingestion service's `SplitSkill` or a platform's chunking node, and the chunks never leave the vector store. If the only time you have seen chunks is as a row count in a vector-store dashboard, you cannot defend "recursive character splitting at 800 tokens with 15% overlap" from first principles — you cannot even tell which sentences will end up in which chunk. Splitting one real document three ways on your laptop gives you the vocabulary chapter 05's four strategies and its trade-off-table defence paragraph both assume.

## Prerequisites

- `python3` on `PATH` (3.9 or newer). The lab's chunker scripts use only the standard library.
- `pip install tiktoken` for the token-count option on the fixed-size splitter. (Alternative: skip tokenisation and use character counts throughout — the lab notes the substitution where it matters.)
- `pip install langchain-text-splitters` — the reference implementation of `RecursiveCharacterTextSplitter` chapter 05 names. (Alternative: port the recursive-splitter logic from the chapter's description into a short standalone script.)
- `diff` on `PATH` (any Unix / macOS / WSL terminal has it).
- Chapter 05 read at least once, specifically Knob 1 — Chunking strategy and the trade-off table.
- A desk repo you can commit to (any repo you own — this lab writes several small files).
- A text editor you can open short files in.

**No API keys required.** This lab never calls a provider; it is entirely local.

## Steps

### 1. Pick a working directory and pick your source document

Pick a real document — one you actually have access to and can read line-by-line. The point is to see the splitter's decisions on text you already understand. Good candidates:

- A ~2,000-word markdown file from your own notes / a company runbook / an open-source README (not a plain novel chapter — you want some heading structure for step 4).
- A ~5-page policy document exported from a company wiki to markdown.
- One chapter of this module, exported locally (e.g., `02-the-five-stage-knowledge-workflow.md` or `05-chunking-embedding-top-k-and-metadata-filters.md`).

Avoid: random internet articles (hard to anticipate what the splitter will produce if you have not read them carefully); copyrighted content you cannot commit; anything containing secrets or PII.

```bash
mkdir -p ~/labs/mod-106/lab-02/chunks
cd ~/labs/mod-106/lab-02
# Copy or download your chosen document as `source.md`.
# For example, using one of this module's chapters:
cp "<path-to-module>/05-chunking-embedding-top-k-and-metadata-filters.md" source.md
wc -w source.md
```

**Expected output.** `wc -w source.md` reports somewhere between ~1,000 and ~5,000 words. Much shorter and the chunking choice barely matters; much longer and the diff output in step 6 is unwieldy for a 60-minute lab.

### 2. Author the fixed-size token chunker

Fixed-size token chunks is chapter 05's "default of last resort — fast, dumb, works for most generic prose. Blind to document structure." Write it as a 20-line script so you can see what it is doing.

```bash
cat > chunk-fixed.py <<'EOF'
#!/usr/bin/env python3
"""Fixed-size token chunker with overlap.

Usage: chunk-fixed.py <source.md> <target-tokens> <overlap-tokens> <out-dir>
"""
import sys, pathlib, tiktoken

src, size, overlap, out_dir = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), pathlib.Path(sys.argv[4])
out_dir.mkdir(parents=True, exist_ok=True)

enc = tiktoken.get_encoding("cl100k_base")  # OpenAI-compatible BPE; fine for this lab's purposes
text = pathlib.Path(src).read_text()
tokens = enc.encode(text)

i, n = 0, 0
while i < len(tokens):
    chunk_tokens = tokens[i:i + size]
    chunk_text = enc.decode(chunk_tokens)
    (out_dir / f"chunk-{n:03d}.txt").write_text(chunk_text)
    print(f"chunk-{n:03d}.txt  tokens={len(chunk_tokens)}  starts_at_token={i}")
    n += 1
    if i + size >= len(tokens):
        break
    i += size - overlap
EOF
chmod +x chunk-fixed.py
```

Run it at the chapter 05 default (800 tokens with ~15% overlap = 120 tokens).

```bash
python3 chunk-fixed.py source.md 800 120 chunks/fixed
```

**Expected output.** A listing of chunk files with token counts (every chunk except possibly the last is exactly 800 tokens) and the starting token index. Note the first and last token index of each chunk — these show the overlap zone (`chunk-001.txt` should start at token `800 - 120 = 680`, not at token 800).

### 3. Author the recursive character chunker

Chapter 05 names `RecursiveCharacterTextSplitter` as "the long-standing default in several frameworks" and the sensible default when the document class is mixed. Use the reference implementation.

```bash
cat > chunk-recursive.py <<'EOF'
#!/usr/bin/env python3
"""Recursive character chunker (framework reference implementation).

Usage: chunk-recursive.py <source.md> <chunk-size-chars> <overlap-chars> <out-dir>
"""
import sys, pathlib
from langchain_text_splitters import RecursiveCharacterTextSplitter

src, size, overlap, out_dir = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), pathlib.Path(sys.argv[4])
out_dir.mkdir(parents=True, exist_ok=True)

text = pathlib.Path(src).read_text()
splitter = RecursiveCharacterTextSplitter(
    chunk_size=size,
    chunk_overlap=overlap,
    # Default separators try paragraph → sentence → word → character, in order.
    # See chapter 05 for the intuition.
)
chunks = splitter.split_text(text)
for n, chunk in enumerate(chunks):
    (out_dir / f"chunk-{n:03d}.txt").write_text(chunk)
    print(f"chunk-{n:03d}.txt  chars={len(chunk)}")
EOF
chmod +x chunk-recursive.py
```

Chapter 05's default is expressed in tokens; the reference implementation measures in characters. Use the approximation of ~4 characters per token for English prose — 800 tokens ≈ 3,200 characters, 120 tokens overlap ≈ 480 characters.

```bash
python3 chunk-recursive.py source.md 3200 480 chunks/recursive
```

**Expected output.** A listing of chunks with character counts. Most chunks should be close to 3,200 characters but not exactly — the recursive splitter prefers to break at a paragraph boundary rather than mid-word, which is the point.

### 4. Author the structure-aware chunker

Chapter 05 names structure-aware splitting as "split on known document structure — markdown headings, HTML section tags, PDF pages or extracted bookmarks, slide boundaries". For a markdown document, the heading hierarchy is the structure. Write a splitter that splits at each `##` heading and keeps each section together regardless of its length.

```bash
cat > chunk-structure.py <<'EOF'
#!/usr/bin/env python3
"""Structure-aware chunker for markdown — splits on `## ` headings.

Usage: chunk-structure.py <source.md> <out-dir>

Each section from one `## ` heading up to (but not including) the next
becomes one chunk. The section heading is kept at the top of the chunk so
the embedding captures what the section is "about".
"""
import sys, pathlib, re

src, out_dir = sys.argv[1], pathlib.Path(sys.argv[2])
out_dir.mkdir(parents=True, exist_ok=True)

text = pathlib.Path(src).read_text()
# Split on the start of each `## ` heading, keeping the heading with its body.
parts = re.split(r'(?m)^(?=## )', text)
# The first part is anything before the first `## ` heading (frontmatter, `# Title`).
# Keep it as its own chunk so no content is dropped.
for n, part in enumerate(parts):
    body = part.rstrip()
    if not body:
        continue
    (out_dir / f"chunk-{n:03d}.txt").write_text(body + "\n")
    heading = body.splitlines()[0][:80]
    print(f"chunk-{n:03d}.txt  chars={len(body):5d}  heading={heading!r}")
EOF
chmod +x chunk-structure.py
```

```bash
python3 chunk-structure.py source.md chunks/structure
```

**Expected output.** One chunk per `##`-prefixed section of the markdown source, with the heading as the chunk's first line. The chunk sizes are uneven on purpose — a short "Chapter summary" section is one small chunk; a long walkthrough section is one large chunk. Chapter 05's "produces chunks whose semantic unit is a section rather than an arbitrary paragraph window" claim is visible in the file sizes.

### 5. Confirm no content was dropped

A chunker that is subtly buggy drops content silently. Confirm before analysing. For each strategy, concatenate the chunks back together and compare word count against the source.

```bash
for strat in fixed recursive structure; do
  src_words=$(wc -w < source.md)
  chunk_words=$(cat chunks/${strat}/chunk-*.txt | wc -w)
  printf "%-10s  source=%d  chunk-sum=%d  delta=%d\n" \
    "$strat" "$src_words" "$chunk_words" "$((chunk_words - src_words))"
done
```

**Expected output.** `fixed` and `recursive` produce a chunk-sum that is HIGHER than the source word count by roughly the overlap × (number-of-chunks − 1) × overlap-ratio — the overlap zones are counted once per chunk, so each overlap region is counted twice. `structure` produces a chunk-sum that matches the source word count to within a few words (just section-boundary whitespace).

If `fixed` or `recursive` chunk-sum is LOWER than the source, the chunker has dropped content silently — stop and fix before continuing.

### 6. Diff the fixed-size and recursive chunks at the first boundary

Chapter 05's "too-small chunks lose the connective tissue" and "the answer straddles a chunk boundary" claims both depend on seeing, concretely, where a given splitter breaks the text. The `diff` tool against the last line of chunk-000 and the first line of chunk-001 is the cheapest way.

```bash
cat > boundary-report.md <<'EOF'
# Chunk boundary report

## Fixed-size (800 tokens, 120 overlap)

### End of chunk-000
<paste last ~5 lines of chunks/fixed/chunk-000.txt>

### Start of chunk-001
<paste first ~5 lines of chunks/fixed/chunk-001.txt>

### Observation
<one sentence: did the fixed splitter break in the middle of a sentence? mid-word? at a paragraph break?>

## Recursive (3200 chars, 480 overlap)

### End of chunk-000
<paste last ~5 lines of chunks/recursive/chunk-000.txt>

### Start of chunk-001
<paste first ~5 lines of chunks/recursive/chunk-001.txt>

### Observation
<one sentence: did the recursive splitter break at a paragraph boundary? a sentence boundary? mid-word?>

## Structure (## heading-aware)

### End of chunk-000
<paste last ~5 lines of chunks/structure/chunk-000.txt>

### Start of chunk-001
<paste first ~5 lines of chunks/structure/chunk-001.txt>

### Observation
<one sentence: is each chunk one full section? does the first line of each chunk carry the heading?>
EOF
```

Fill in the paste placeholders by actually inspecting the three pairs of files. This is where chapter 05's four strategies stop being words.

```bash
# Quick peek to make the pasting easier:
for strat in fixed recursive structure; do
  echo "== ${strat} =="
  echo "--- END chunk-000 ---"
  tail -n 5 chunks/${strat}/chunk-000.txt
  echo "--- START chunk-001 ---"
  head -n 5 chunks/${strat}/chunk-001.txt
  echo
done
```

**Expected output.** The three strategies produce three visibly different boundaries. On the fixed-size splitter, the boundary is almost certainly mid-sentence or mid-word (fixed-size is "blind to document structure", chapter 05's phrase). On the recursive splitter, the boundary is at a paragraph or sentence break — the splitter's preference. On the structure-aware splitter, the boundary is exactly between sections, with the heading of the second section as its first line.

### 7. Craft a straddled-answer probe

This is the step the whole lab points at. Chapter 05 commits to overlap being "the hedge against the 'answer straddles a chunk boundary' failure". The cheapest way to build intuition for that claim is to find — or deliberately choose — a claim in your source document whose answer spans the boundary chunk-000 / chunk-001 under the fixed-size splitter, and see whether the recursive and structure-aware splitters keep that claim intact.

- Open `chunks/fixed/chunk-000.txt` and `chunks/fixed/chunk-001.txt`.
- Find a sentence or short paragraph whose text starts in chunk-000 and continues in chunk-001 (the fixed-size splitter is almost certain to cut at least one sentence in half; find one that carries meaning — a definition, a numeric fact, a policy statement).
- Formulate a question whose answer *is* that sentence or paragraph.
- Check whether the same sentence or paragraph lives entirely inside *one* chunk under recursive and structure-aware splitting.

Record what you found:

```bash
cat >> boundary-report.md <<'EOF'

## Straddled-answer probe

### The claim
<paste the sentence or short paragraph that gets cut by the fixed-size splitter>

### The question whose answer is this claim
<write a natural-language question — e.g., "what is the maximum chunk size recommended for enterprise RAG?">

### Under the fixed-size splitter
- Does the claim fit entirely in one chunk? yes / no
- If no, which two chunks does it straddle?
- Does the overlap zone (last 120 tokens of chunk-000 / first 120 tokens of chunk-001) capture the full claim? yes / no
  (This is why overlap exists — chapter 05: "With overlap, both halves can hit.")

### Under the recursive splitter
- Does the claim fit entirely in one chunk? yes / no
- Which chunk?

### Under the structure-aware splitter
- Does the claim fit entirely in one chunk? yes / no
- Which section's chunk?

### One-sentence reading of the result
<if the recursive and structure-aware splitters both keep the claim intact and fixed-size splits it, you have a tangible example of why chapter 05 prefers the first two for mixed-document corpora; if the overlap zone captures the full claim on the fixed-size splitter, you have a tangible example of why overlap is non-optional; record which way your probe landed.>
EOF
```

**Expected output.** A filled-in straddled-answer probe. The common result on a chapter-length source document with the suggested defaults (800 tokens, 120 overlap) is: fixed-size splits the claim, overlap captures it, recursive keeps it intact in one chunk, structure-aware keeps it intact as part of a section. If your result differs, that is itself useful — record what landed and why.

### 8. Write the annotations file

Everything above pays off in a short reading-note that ties the three chunk sets to chapter 05's trade-off table.

```bash
cat > annotations.md <<'EOF'
# Chunking strategy comparison — annotations

## Source

- Document: <name / description>
- Word count: <value>
- Heading count (##): <value>

## Chunk counts

| Strategy  | Chunk count | Avg chunk size | Chunks ≥ 2× avg | Chunks ≤ 0.5× avg |
|-----------|-------------|----------------|-----------------|-------------------|
| fixed     |             |                |                 |                   |
| recursive |             |                |                 |                   |
| structure |             |                |                 |                   |

## Reading the table

- Which strategy produced the most uneven chunk sizes, and why? (Chapter 05: "produces chunks whose semantic unit is a section rather than an arbitrary paragraph window.")
- Which strategy would you expect to produce the most consistent embedding similarities to a query about a specific heading-named section? One sentence.
- Which strategy would you expect to retrieve the best on a specific fact-lookup question whose answer is one sentence?

## Trade-off table defence paragraph

Write a paragraph, in the style of chapter 05's defence-paragraph discipline, for the strategy you would pick on YOUR source document and this corpus's typical questions. Name the choice, name the alternative considered, name the trade-off, and name the signal that would re-open the decision.

<your paragraph here>
EOF
```

Fill in the placeholders. The table values come from `ls chunks/*/chunk-*.txt | wc -l` and `wc -w chunks/*/chunk-*.txt` with a tiny bit of arithmetic.

**Expected output.** A filled annotations file with real numbers and a defence paragraph that cites your source document, not a generic statement.

### 9. Commit the captured artefacts

```bash
cd ~/desk/workflow-specialist-desk     # or wherever your desk repo lives
mkdir -p mod-106/05-chunking/lab-02
cp ~/labs/mod-106/lab-02/source.md \
   ~/labs/mod-106/lab-02/chunk-fixed.py \
   ~/labs/mod-106/lab-02/chunk-recursive.py \
   ~/labs/mod-106/lab-02/chunk-structure.py \
   ~/labs/mod-106/lab-02/boundary-report.md \
   ~/labs/mod-106/lab-02/annotations.md \
   mod-106/05-chunking/lab-02/
cp -r ~/labs/mod-106/lab-02/chunks mod-106/05-chunking/lab-02/

# Confirm no accidentally-captured secrets in the source document:
grep -E 'sk-[A-Za-z0-9]{10,}|co-[A-Za-z0-9]{10,}|pa-[A-Za-z0-9]{10,}|AKIA[0-9A-Z]{16}' \
  mod-106/05-chunking/lab-02/source.md \
  mod-106/05-chunking/lab-02/chunks/*/*.txt || echo "clean"
```

**Expected output.** `grep` prints `clean`. If it finds anything, your source document accidentally contained a secret (API key, AWS access key id, etc.); redact before committing.

```bash
git add mod-106/05-chunking/lab-02/
git commit -m "Capture mod-106 lab 02 three-way chunking comparison"
```

**Expected output.** `git log -1 --stat` shows the committed files.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `chunks/fixed/`, `chunks/recursive/`, `chunks/structure/` each contain at least two chunk files produced by their respective scripts against the same `source.md`.
- [ ] `boundary-report.md` captures the end-of-chunk-000 and start-of-chunk-001 for all three strategies with a one-sentence observation per strategy. A reviewer reading only this file can tell how each splitter broke the text.
- [ ] The straddled-answer probe in `boundary-report.md` identifies one concrete claim, one concrete question, and records whether each of the three strategies preserved the claim intact.
- [ ] `annotations.md` has a real-numbers chunk-count table and a defence paragraph in the chapter 05 style for the strategy you would ship on this document.
- [ ] You can state, in one sentence, what chapter 05's "answer straddles a chunk boundary" failure mode looked like on YOUR source document and which splitter(s) mitigated it.
- [ ] You can state, in one sentence, why you would NOT reach for semantic / content-aware splitting on this document at this altitude. (Chapter 05: it is "the newest of the four strategies and the one most likely to be worth deferring to `rag-engineer` if the retrieval problem is deep enough to justify re-evaluation.")
- [ ] `grep` for secret prefixes against the committed files returns no match.

If any check fails, re-run the step that produces it. The reading muscle this lab builds is what lets you review a chunking configuration a colleague built and immediately know what their chunks will *look* like.

## Where this lab fits

- **Feeds** chapter 05's Knob 1 — Chunking strategy section — the four strategies, the 500–1,000 tokens + 10–20% overlap default, and the "defence paragraph" discipline are now tangible on a document you read.
- **Feeds** chapter 02's Stage 2 — Chunk section — the trade-off between "too-small loses connective tissue" and "too-large dilutes the embedding" is no longer intuitive; it is observed.
- **Feeds** chapter 07's lane boundary — you now have direct evidence of where stock chunking stops being enough (your straddled-answer probe is the smallest form of the kind of experiment `rag-engineer` would run at scale on a labelled eval set).
- **Does not duplicate** [exercise 04](../exercises/exercise-04-chunking-embedding-top-k-metadata-configuration.md), which tunes the Retrieve stage on a real workflow against ten representative queries and wires the ACL filter. This lab stays entirely local — no embedding call, no vector store, no identity resolution.
- **Links back to** [lab 01](lab-01-embed-and-cosine-similarity-via-curl.md) — the four texts you embedded in lab 01 are miniature chunks; this lab shows how a real splitter would decide the boundaries between them on a real document.

## Stretch (optional)

- **Embed every chunk under each strategy and compute similarities to the probe question.** Fire the probe question from step 7 through your embedding provider (reuse lab 01's `curl` snippet and `cosine.py`). Rank each strategy's chunks by cosine similarity to the question. Record the top-3 ranking per strategy in an appendix. This is the smallest tangible observation of "chunking strategy changes which chunk wins at Retrieve time". (This step turns the lab from "see the boundaries" into "see the retrieval consequence".)
- **Add a fourth splitter.** Author a `chunk-sentence.py` that splits on sentence boundaries (one sentence per chunk). Run it. Observe: chunks are too small, the embedding is dominated by connectives rather than content, retrieval precision crashes. Chapter 05's "sub-200 tokens" warning becomes visible.
- **Change the chunk size and overlap on the fixed-size splitter.** Re-run `chunk-fixed.py` at 300 tokens + 30 overlap, and at 2,000 tokens + 300 overlap. Compare the three fixed-size runs. Record what changes in the straddled-answer probe at each setting. The specialist's top-k defence paragraph in exercise 04 depends on this intuition.
- **Dry-run a managed ingestion service's splitter.** If your organisation already uses Azure AI Search's `SplitSkill` or Bedrock Knowledge Bases' built-in chunker, run its default against the same `source.md` (via the service's test / preview surface if available, or by configuring an index of size one against this file). Compare the resulting chunks against your three local strategies. Managed services collapse Chunk into one configured object — this is the "the specialist still has to defend chunk size, embedding model, and ingestion cadence" paragraph from chapter 02's "Mapping onto the platform" section made concrete.
