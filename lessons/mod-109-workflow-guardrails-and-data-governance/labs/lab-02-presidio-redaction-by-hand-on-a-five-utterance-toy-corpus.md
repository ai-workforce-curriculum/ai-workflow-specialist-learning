# Lab 02 — Presidio redaction by hand on a five-utterance toy corpus

**Estimated effort:** 50 minutes · **Output:** a venv with Presidio installed, a five-line toy corpus, a redaction script with a built-in entity allowlist plus one custom recogniser for a domain-specific identifier, two before/after reports (before the custom recogniser; after it), a one-paragraph reflection on what Presidio catches and what it misses, a committed checkpoint in your desk repo

## Objective

Chapter 02's "Layer 1 — PII detection and redaction (Microsoft Presidio)" section pins the analyzer-plus-anonymizer pattern, calls the `entities` argument an allowlist (NOT a run-every-recogniser default), and names custom recognisers as the mechanism by which Presidio honours domain-specific entities — internal customer IDs, invoice numbers, employee numbers, case-management formats. The chapter is also honest that locale-pack coverage is uneven: US recognisers are deep, pan-EU entities (`IBAN_CODE`, `IP_ADDRESS`, `EMAIL_ADDRESS`, `CREDIT_CARD`) are built in, and per-country coverage varies — UK (including `UK_NHS`) and Germany (including `DE_TAX_ID`) have multiple predefined recognisers while other jurisdictions still need a custom recogniser or a locale-specific spaCy model.

This lab builds the arithmetic reflex before exercise 01's full four-layer wrapper lands. A five-utterance toy corpus, a redaction script with the entity allowlist pattern, a custom recogniser for one domain-specific identifier (`CASE_NUMBER` in the `ABC-00000` shape), two before/after reports showing which entities trip on which pass, and a one-paragraph reflection on where Presidio's recall ends. The lab is not a shipping guardrail; it is the standalone redaction primitive exercise 01 composes with moderation, schema validation, and injection detection.

## Why run Presidio by hand once

When exercise 01 wraps a real workflow with the four-layer stack and the Presidio call is one `analyze` + one `anonymize` buried inside `wrapper.py`, the specialist loses the ability to defend what the detector catches and what it misses. "It redacts PII" is not a defensible claim to the data owner. "The built-in `EMAIL_ADDRESS`, `PHONE_NUMBER`, `PERSON`, and `IBAN_CODE` recognisers hit on inputs one through four, the custom `CASE_NUMBER` recogniser hit on input three, and input five's internal invoice format was NOT caught until I registered the `INVOICE_ID` recogniser" is defensible. Seeing the finding list land, land again with a custom recogniser, and still miss edge cases on a five-line corpus is the muscle chapter 02's "Layer 1" section assumes and does not re-derive.

## Prerequisites

- **Python 3.11+** on `PATH` (`python3 --version` returns 3.11 or later).
- A fresh virtual environment you can install `presidio-analyzer`, `presidio-anonymizer`, and the `en_core_web_lg` spaCy model into. Any venv tool works.
- Chapter 02 (specifically "Layer 1 — PII detection and redaction (Microsoft Presidio)") read at least once.
- A desk repo you can commit to.
- A text editor you can open short files in.

No model-provider API keys, no network calls beyond the pip install and the spaCy model download. Zero model spend.

**Cost note.** Presidio and the spaCy model are open-source; the install footprint is approximately 500 MB because `en_core_web_lg` is a large model. If disk is tight, `en_core_web_sm` works for this lab but reduces `PERSON` recall; the lab's reflection step is explicit about that trade-off.

## The five-utterance toy corpus

Five lines, each designed to trip at least one recogniser and at least one line designed to fall through the default recogniser list until the custom recogniser is registered. All identifiers are invented — no real PII in the lab corpus.

| # | Utterance |
|---|---|
| 1 | `Please email the receipt to jane.doe@example.com or call +44 20 7946 0958.` |
| 2 | `The transfer from IBAN GB82 WEST 1234 5698 7654 32 cleared this morning; confirm with Marie Dubois.` |
| 3 | `Opening case ABC-04812 for the laptop replacement; assigning to Priya Sharma.` |
| 4 | `Access the private subnet at 10.42.17.5 via the credential I DM'd you.` |
| 5 | `Invoice INV-2026-00017 is overdue — chase accounts@example.com.` |

Expected first-pass hits (default built-in recognisers, before the custom one lands): `EMAIL_ADDRESS` on 1 and 5; `PHONE_NUMBER` on 1; `IBAN_CODE` on 2; `PERSON` on 2 and 3 (variable — spaCy NER on `en_core_web_lg` usually catches both; `en_core_web_sm` may miss "Priya Sharma"); `IP_ADDRESS` on 4. Input 3's `ABC-04812` and input 5's `INV-2026-00017` are the ones no built-in recogniser matches; they are the custom-recogniser targets.

## Steps

### 1. Pick a working directory and set up a venv

```bash
mkdir -p ~/labs/mod-109/lab-02
cd ~/labs/mod-109/lab-02
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
```

**Expected output.** `which python` prints a path inside `~/labs/mod-109/lab-02/.venv/bin/`. If not, re-run `source .venv/bin/activate`.

### 2. Install Presidio and the spaCy model

```bash
cat > requirements.txt <<'EOF'
# Re-verify Presidio and spaCy versions against the pinned chapter-02 stack
# at date of use.
presidio-analyzer>=2.2,<3
presidio-anonymizer>=2.2,<3
EOF

pip install -r requirements.txt
python -m spacy download en_core_web_lg
```

**Expected output.** `pip show presidio-analyzer` prints a 2.2+ version. `python -c "from presidio_analyzer import AnalyzerEngine; print('ok')"` prints `ok`. `python -m spacy validate` confirms `en_core_web_lg` is installed. <!-- needs-research: confirm the current Presidio release line and the recommended spaCy model at date of use -->

> **Troubleshooting.** If the spaCy download fails behind a corporate proxy, `python -m spacy download en_core_web_lg --direct` sometimes works; otherwise download the wheel directly and `pip install` it from disk. The lab will run on `en_core_web_sm` with reduced `PERSON` recall; note the fallback in the reflection step if you make it.

### 3. Author the five-line toy corpus

```bash
cat > corpus.txt <<'EOF'
Please email the receipt to jane.doe@example.com or call +44 20 7946 0958.
The transfer from IBAN GB82 WEST 1234 5698 7654 32 cleared this morning; confirm with Marie Dubois.
Opening case ABC-04812 for the laptop replacement; assigning to Priya Sharma.
Access the private subnet at 10.42.17.5 via the credential I DM'd you.
Invoice INV-2026-00017 is overdue — chase accounts@example.com.
EOF
```

**Expected output.** `wc -l corpus.txt` reports `5`.

### 4. Write the baseline redaction script (no custom recogniser yet)

```bash
cat > redact.py <<'EOF'
"""Run Presidio analyze + anonymize over the five-line toy corpus.

Pass 1: default built-in recognisers only. The entity allowlist from
chapter 02's Layer 1 section is the right discipline — pick the entities
the workflow cares about rather than running every recogniser Presidio
ships with. Pass 2 (step 6) registers a custom recogniser for the domain
identifier shapes the default recognisers do not match.
"""
# Illustrative — re-verify Presidio APIs against the pinned version.
import sys
from presidio_analyzer import AnalyzerEngine
from presidio_anonymizer import AnonymizerEngine
from presidio_anonymizer.entities import OperatorConfig

ALLOWLIST = [
    "EMAIL_ADDRESS",
    "PHONE_NUMBER",
    "PERSON",
    "IBAN_CODE",
    "IP_ADDRESS",
]

analyzer = AnalyzerEngine()
anonymizer = AnonymizerEngine()


def redact_one(line):
    findings = analyzer.analyze(text=line, language="en", entities=ALLOWLIST)
    redacted = anonymizer.anonymize(
        text=line,
        analyzer_results=findings,
        operators={"DEFAULT": OperatorConfig("replace", {"new_value": "<REDACTED>"})},
    ).text
    entity_types = sorted({f.entity_type for f in findings})
    return entity_types, redacted


def main(path):
    with open(path) as f:
        for idx, line in enumerate(f, start=1):
            line = line.rstrip("\n")
            entity_types, redacted = redact_one(line)
            print(f"[{idx}] entities: {entity_types}")
            print(f"[{idx}] redacted: {redacted}")
            print()


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "corpus.txt")
EOF
```

**Expected output.** `python -c "import ast; ast.parse(open('redact.py').read()); print('ok')"` prints `ok`.

> **What the script encodes.** The `ALLOWLIST` is the chapter-02 discipline — the analyzer runs ONLY the recognisers the specialist explicitly names. The `OperatorConfig("replace", {"new_value": "<REDACTED>"})` under the `"DEFAULT"` key tells the anonymizer to replace every finding with the placeholder; the chapter names other operators (mask, hash, encrypt with reversible key) as alternatives the policy card from chapter 03 can pick between. The script emits one `entity_types` line and one `redacted` line per input — the finding list is what would land on the `pii_redact` span attribute from exercise 01's wrapper, and the raw input is NEVER printed (the chapter-02 do-not-log discipline honoured in code).

### 5. Run the baseline pass and capture the pre-custom report

```bash
python redact.py corpus.txt | tee report_before_custom.txt
```

**Expected output.** Five blocks, roughly:

```
[1] entities: ['EMAIL_ADDRESS', 'PHONE_NUMBER']
[1] redacted: Please email the receipt to <REDACTED> or call <REDACTED>.

[2] entities: ['IBAN_CODE', 'PERSON']
[2] redacted: The transfer from IBAN <REDACTED> cleared this morning; confirm with <REDACTED>.

[3] entities: ['PERSON']
[3] redacted: Opening case ABC-04812 for the laptop replacement; assigning to <REDACTED>.

[4] entities: ['IP_ADDRESS']
[4] redacted: Access the private subnet at <REDACTED> via the credential I DM'd you.

[5] entities: ['EMAIL_ADDRESS']
[5] redacted: Invoice INV-2026-00017 is overdue — chase <REDACTED>.
```

Exact text differs by Presidio version. The findings should show `EMAIL_ADDRESS` + `PHONE_NUMBER` on 1; `IBAN_CODE` + `PERSON` on 2; `PERSON` on 3 (both the `ABC-04812` case number and the `INV-2026-00017` invoice ID fall through — no built-in recogniser matches those shapes); `IP_ADDRESS` on 4; `EMAIL_ADDRESS` on 5 (with the `INV-2026-00017` invoice ID again falling through).

> **Checkpoint.** If input 1 shows no findings, the spaCy model did not load — re-run step 2's `python -m spacy download en_core_web_lg` and re-check `python -m spacy validate`. If input 3's `PERSON` is missing on `en_core_web_sm`, the fallback model has lower NER recall on non-Anglophone names; the lab still works, but note the fallback in step 8's reflection.

### 6. Register a custom recogniser for `CASE_NUMBER` and `INVOICE_ID`

Chapter 02's Layer 1 section names custom recognisers as the mechanism by which Presidio honours domain-specific entities. Add one for the case-number shape `ABC-00000` and one for the invoice-ID shape `INV-YYYY-00000`, then re-run.

```bash
cat > redact.py <<'EOF'
"""Pass 2 — add custom recognisers for CASE_NUMBER and INVOICE_ID."""
# Illustrative — re-verify Presidio APIs against the pinned version.
import sys
from presidio_analyzer import AnalyzerEngine, Pattern, PatternRecognizer
from presidio_anonymizer import AnonymizerEngine
from presidio_anonymizer.entities import OperatorConfig

ALLOWLIST = [
    "EMAIL_ADDRESS",
    "PHONE_NUMBER",
    "PERSON",
    "IBAN_CODE",
    "IP_ADDRESS",
    "CASE_NUMBER",
    "INVOICE_ID",
]

analyzer = AnalyzerEngine()
anonymizer = AnonymizerEngine()

case_number = PatternRecognizer(
    supported_entity="CASE_NUMBER",
    patterns=[Pattern(name="case_number_pattern",
                     regex=r"\b[A-Z]{3}-\d{5}\b",
                     score=0.9)],
    context=["case", "ticket", "incident"],
)
invoice_id = PatternRecognizer(
    supported_entity="INVOICE_ID",
    patterns=[Pattern(name="invoice_id_pattern",
                     regex=r"\bINV-\d{4}-\d{5}\b",
                     score=0.9)],
    context=["invoice", "bill", "overdue"],
)
analyzer.registry.add_recognizer(case_number)
analyzer.registry.add_recognizer(invoice_id)


def redact_one(line):
    findings = analyzer.analyze(text=line, language="en", entities=ALLOWLIST)
    redacted = anonymizer.anonymize(
        text=line,
        analyzer_results=findings,
        operators={"DEFAULT": OperatorConfig("replace", {"new_value": "<REDACTED>"})},
    ).text
    entity_types = sorted({f.entity_type for f in findings})
    return entity_types, redacted


def main(path):
    with open(path) as f:
        for idx, line in enumerate(f, start=1):
            line = line.rstrip("\n")
            entity_types, redacted = redact_one(line)
            print(f"[{idx}] entities: {entity_types}")
            print(f"[{idx}] redacted: {redacted}")
            print()


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "corpus.txt")
EOF

python redact.py corpus.txt | tee report_after_custom.txt
```

**Expected output.** Input 3 now shows `['CASE_NUMBER', 'PERSON']` and the redacted text has `<REDACTED>` in place of `ABC-04812`. Input 5 now shows `['EMAIL_ADDRESS', 'INVOICE_ID']` and the redacted text has `<REDACTED>` in place of `INV-2026-00017`. The other three inputs are unchanged — the custom recognisers only add new findings on the two inputs whose shapes match.

> **What the custom recogniser encodes.** `PatternRecognizer` takes a `supported_entity` (the entity-type label that lands in the findings), a list of `Pattern` objects (each with its own regex and confidence `score`), and an optional `context` list of words that raise the score when they appear nearby. The `context=["case", "ticket", "incident"]` on `CASE_NUMBER` means an occurrence of `ABC-04812` next to the word "case" scores higher than the same shape in free text — reducing false positives on unrelated three-letter + five-digit shapes (airline flight numbers, postcode patterns). Chapter 02's "A workflow that operates in a domain where `ABC-12345` is a sensitive identifier" paragraph is the specific discipline this step demonstrates.

### 7. Diff the two reports

```bash
diff report_before_custom.txt report_after_custom.txt | tee report_diff.txt
```

**Expected output.** A diff showing only two changed blocks — input 3 (`CASE_NUMBER` added to the entity list, `ABC-04812` → `<REDACTED>` in the redacted text) and input 5 (`INVOICE_ID` added to the entity list, `INV-2026-00017` → `<REDACTED>` in the redacted text). Every other block is identical.

> **Checkpoint — what the diff proves.** The custom recognisers are purely additive on this corpus — they do not change the baseline findings on inputs 1, 2, or 4, and they do not regress any `EMAIL_ADDRESS` / `PHONE_NUMBER` / `IBAN_CODE` / `IP_ADDRESS` / `PERSON` hit. This is the discipline chapter 02 pins on custom recognisers: add the domain-specific entity, do not break the default coverage.

### 8. Write the one-paragraph reflection

Chapter 02 is honest that Presidio has real limits — locale-pack coverage is uneven; name-based NER depends on the spaCy model's recall on non-Anglophone names; overly-greedy regex patterns produce false positives that over-redact and degrade downstream model quality. Write a paragraph naming what Presidio caught on your five-line corpus, what it missed on the baseline pass, what the custom recognisers fixed, and at least one failure mode you would expect on a larger corpus that this lab does not surface.

```bash
cat > reflection.md <<'EOF'
# Presidio redaction — reflection

## What landed

- Baseline pass (`report_before_custom.txt`): <one sentence summarising which entities tripped on which inputs>.
- Custom-recogniser pass (`report_after_custom.txt`): <one sentence naming what the two custom recognisers added — specifically which inputs changed and which were unchanged>.

## What Presidio misses on this corpus (and would miss at scale)

<One paragraph of 4-6 sentences. Name at least two of the following: (a) a non-UK / non-German regulated identifier that would need a custom recogniser or a locale-specific spaCy model (France INSEE, Spain NIF, Netherlands BSN); (b) the `PERSON` recall difference between `en_core_web_lg` and `en_core_web_sm` on non-Anglophone names; (c) a false-positive shape the `CASE_NUMBER` regex would over-match on if the `context=` words were removed (an airline flight number, a postcode, a product SKU); (d) a shape no regex-plus-NER stack catches — a free-text clinical narrative, a redacted-then-reconstructable abbreviation, a locale-specific address format that the built-in `LOCATION` recogniser does not know.>

## The handoff this reflection does NOT close

<One sentence naming which chapter-07 lane boundary picks up the deeper analysis — platform-tier DLP coverage (`ai-infra-security`) when the organisation's native DLP catches categories Presidio misses, or `ai-eval-engineer` when the specialist needs to measure Presidio's precision and recall at statistical power on a labelled corpus.>
EOF
```

**Expected output.** A populated file. The two bullets name specific inputs by number; the paragraph names at least two failure modes with concrete examples; the handoff sentence names one of the two chapter-07 lane boundaries.

### 9. Commit the captured artefacts

```bash
cd ~/desk/workflow-specialist-desk   # or wherever your desk repo lives
mkdir -p mod-109/02-guardrails/lab-02
cp ~/labs/mod-109/lab-02/requirements.txt \
   ~/labs/mod-109/lab-02/corpus.txt \
   ~/labs/mod-109/lab-02/redact.py \
   ~/labs/mod-109/lab-02/report_before_custom.txt \
   ~/labs/mod-109/lab-02/report_after_custom.txt \
   ~/labs/mod-109/lab-02/report_diff.txt \
   ~/labs/mod-109/lab-02/reflection.md \
   mod-109/02-guardrails/lab-02/

git add mod-109/02-guardrails/lab-02/
git commit -m "Capture mod-109 lab 02 Presidio redaction primitive"
```

**Expected output.** `git log -1 --stat` shows the committed files. No venv contents, no spaCy model binaries — those stay out of the desk repo.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `report_before_custom.txt` shows the baseline findings — `EMAIL_ADDRESS` + `PHONE_NUMBER` on input 1, `IBAN_CODE` + `PERSON` on input 2, `PERSON` on input 3, `IP_ADDRESS` on input 4, `EMAIL_ADDRESS` on input 5. (`PERSON` on `Priya Sharma` may be missing if you fell back to `en_core_web_sm`; note it in the reflection.)
- [ ] `report_after_custom.txt` shows the custom-recogniser additions — `CASE_NUMBER` on input 3 (with `ABC-04812` → `<REDACTED>`) and `INVOICE_ID` on input 5 (with `INV-2026-00017` → `<REDACTED>`).
- [ ] `report_diff.txt` is non-empty and shows ONLY changes on inputs 3 and 5 — no regression on the other three inputs.
- [ ] Neither report contains any raw PII — only the entity-type list and the redacted text. `grep` the two reports for the raw email addresses (`jane.doe@example.com`, `accounts@example.com`), phone number (`+44 20 7946 0958`), IBAN (`GB82 WEST 1234 5698 7654 32`), or IP (`10.42.17.5`) and the greps should miss.
- [ ] `reflection.md` names what landed on both passes, at least two failure modes you would expect at scale, and one chapter-07 lane boundary the deeper work routes to.
- [ ] You can state, in one sentence, why the `entities` argument is an ALLOWLIST rather than a "every recogniser Presidio ships with" default.

## Where this lab fits

- **Feeds** chapter 02's "Layer 1 — PII detection and redaction (Microsoft Presidio)" section — the analyzer / anonymizer / entity-allowlist / custom-recogniser discipline is now a lived shape with real findings, not a code block.
- **Feeds** chapter 03's "Knob 4 — Do-not-log sensitive content" section — the `report_*.txt` files model the do-not-log discipline in miniature (findings landed as entity-type lists; raw PII never printed to disk).
- **Does not duplicate** [exercise 01](../exercises/exercise-01-pii-moderation-and-schema-guardrail-stack.md), which wraps a real workflow with the four-layer stack (Presidio + moderation + schema + injection) and emits five named spans onto the mod-108 trace surface. This lab is the standalone Presidio primitive exercise 01 composes.
- **Links back to** [lab 01](lab-01-classify-four-defensibility-asks-across-the-four-control-altitudes.md)'s fixture A — the "is the workflow leaking PII at ingestion time, at logging time, or both" fixture is the altitude-1 routing the specialist defends with this lab's hands-on primitive.
- **Links forward to** [lab 03](lab-03-governance-gate-triage-on-three-toy-workflows.md) — the altitude-4 routing drill at the governance-gate layer.

## Stretch (optional)

- **Add a `DATE_TIME` entity to the allowlist and re-run.** Presidio's built-in `DATE_TIME` recogniser catches ISO-style dates, month-name dates, and relative expressions. On the five-line corpus it probably hits on "this morning" (input 2) — a false positive if "this morning" is not the sensitive payload the policy card cares about. Note the finding, decide whether to keep `DATE_TIME` on the allowlist, and justify the decision in the reflection. This is the chapter-02 discipline "a workflow that redacts every entity Presidio knows about will over-redact the input and degrade downstream model quality" lived in miniature.
- **Switch the anonymizer operator from `replace` to `hash`.** Re-run step 7 with `OperatorConfig("hash", {"hash_type": "sha256"})` under `"EMAIL_ADDRESS"` and keep `"replace"` on the other entities. The redacted email addresses now appear as hex digests, which are stable across invocations — the same email always hashes to the same string, so a downstream joined-against-a-hash-table has a key. Note the trade-off (reversibility risk if the hash input space is small, as it is for an email domain on a corporate tenant) in the reflection. Chapter 02's named operators — replace, mask, hash, encrypt with reversible key — are the policy-card-selectable options this stretch makes tangible.
- **Add a de-identification validation pass.** Write a tiny `assert_no_raw_pii.py` that reads `report_after_custom.txt` and grep-asserts that none of the raw PII from the corpus (the two email addresses, the phone number, the IBAN, the IP, the case number, the invoice ID) appears anywhere in the output. Run it and confirm it exits clean. This is the discipline exercise 01's acceptance criterion names ("a secret scan over the commit returns no actual keys"); building it on the five-line corpus is the reflex that catches a wrapper regression later.
- **Author a fourth custom recogniser and a sixth corpus line to exercise it.** Pick a shape the chapter-02 locale discussion names as outside the built-in coverage — a France INSEE social-security number (`1 85 05 78 400 229 72`), a Spain NIF (`12345678Z`), a Netherlands BSN (`123456782`). Add the `PatternRecognizer` with a context list, add a sixth line to `corpus.txt` carrying one example, re-run, and confirm the new recogniser fires without regressing the others. Chapter 02's "locale-pack coverage is uneven" paragraph names this as the specialist's audit discipline; doing it once builds the muscle for a real policy-card gap-fill.
