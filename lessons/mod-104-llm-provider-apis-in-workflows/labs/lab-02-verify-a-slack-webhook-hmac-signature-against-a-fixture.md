# Lab 02 — Verify a Slack-style webhook HMAC signature against a fixture

**Estimated effort:** 60 minutes · **Output:** a committed fixture (body + headers + secret), a small verification script, four passing / failing invocations that demonstrate the four signature-outcomes, and a short checkpoint note

## Objective

Chapter 09 names webhook signature verification as a hard requirement — "unsigned or unverified webhook triggers on an AI workflow are a serious security bug — anyone who guesses the URL can trigger LLM calls at your cost." This lab builds the muscle for recognising and implementing that verification. You will author a Slack-style signed-webhook fixture, write a sixty-line verifier that reproduces Slack's `X-Slack-Signature` algorithm, and run it against four deliberately-engineered cases: valid, tampered body, mismatched timestamp, wrong secret.

The lab stays local — no real Slack workspace, no real inbound webhook endpoint, no platform. The point is to understand what the verifier is actually checking so that when you configure a platform connector or hand-author one in exercise 06, you can tell "the connector is verifying the signature" from "the connector is pretending to verify the signature."

## Why fixtures, not a real Slack workspace

Three reasons:

1. **Deterministic.** You control the body, the timestamp, and the secret. You can produce byte-identical signatures across runs; a real Slack event never gives you that.
2. **Scope-safe.** No real workspace, no real app, no inadvertently-granted scopes. Chapter 09's least-privilege section applies the moment you connect a real app — the lab happens before that.
3. **Portable.** The verifier works on your laptop, in a CI job, or inside a workflow's Generic HTTP step. The same algorithm transfers.

Slack's signing scheme is the exemplar; other vendors (Stripe, GitHub, Shopify, Twilio) use near-identical HMAC-SHA256 patterns with different header names. Nailing Slack's gives you the shape of all of them.

## Prerequisites

- Chapter 09 read at least once, specifically the "Inbound webhooks — the trigger" section.
- Python 3.8+ on `PATH` (`python3 --version`). Standard library only — `hmac`, `hashlib`, `json`, `argparse`.
- A desk repo you can commit a small folder and script to. (Any repo you control — this lab adds one script and a small fixture.)
- A terminal that can run bash and Python. No internet access required for the core steps.

> If your organisation forbids running arbitrary HTTP servers on your laptop, this lab still works unchanged — nothing in it opens a listening port. The verifier is a pure function over its fixture inputs.

## Steps

### 1. Open the desk repo and scaffold a lab folder

```bash
cd ~/desk/workflow-specialist-desk           # or wherever your desk repo lives
mkdir -p mod-104/09-webhooks/lab-02/fixtures
cd mod-104/09-webhooks/lab-02
```

**Expected output.** `ls -1` shows `fixtures/`. `pwd` ends in `mod-104/09-webhooks/lab-02`.

### 2. Author the fixture — body, timestamp, secret

Slack's signing scheme computes HMAC-SHA256 over the string `v0:<timestamp>:<raw-body>` using the app's signing secret. The resulting header is `v0=<hex>` in `X-Slack-Signature`. (See the chapter-09 "Slack" bullet in the connector depth map; the `v0=` prefix is still the current scheme per Slack's [Verifying requests from Slack](https://docs.slack.dev/authentication/verifying-requests-from-slack) docs.)

Create a fixture body — a representative Slack event payload. The exact fields do not matter for signing; the lab is about the HMAC, not the schema.

```bash
cat > fixtures/body.json <<'EOF'
{"type":"event_callback","event":{"type":"app_mention","user":"U0LAB","text":"<@UBOT> summarise this thread please","channel":"CLABROOM","ts":"1700000001.000100"},"event_id":"EvLAB01","event_time":1700000001}
EOF
```

**Important.** Do not reformat the JSON after writing it. Slack signs the **raw body bytes** the sender transmitted — pretty-printing the JSON changes the bytes and invalidates any signature computed over the original. The verifier in step 4 reads the file as bytes without re-parsing.

Fix the timestamp and the signing secret. Keep both out of the body itself.

```bash
cat > fixtures/timestamp.txt <<'EOF'
1700000001
EOF

cat > fixtures/secret.txt <<'EOF'
lab-02-slack-signing-secret-DO-NOT-REUSE-IN-PRODUCTION
EOF
```

**Expected output.** `wc -c fixtures/body.json` returns a specific byte count (write it down — e.g. `246 fixtures/body.json`). `cat fixtures/timestamp.txt` returns `1700000001`. The secret file contains the obvious placeholder string.

### 3. Compute the expected signature for the fixture

Use Python's standard library directly on the command line to compute the signature and write it to a file. This is the "sender side" of the Slack flow — in production, Slack's servers do this for you with your app's real signing secret.

```bash
python3 - <<'PY' > fixtures/signature.txt
import hmac, hashlib
body = open("fixtures/body.json","rb").read()
ts   = open("fixtures/timestamp.txt").read().strip()
sec  = open("fixtures/secret.txt").read().strip().encode()
base = b"v0:" + ts.encode() + b":" + body
sig  = "v0=" + hmac.new(sec, base, hashlib.sha256).hexdigest()
print(sig)
PY
```

**Expected output.** `cat fixtures/signature.txt` prints a line starting `v0=` followed by 64 hex characters. If your body ends with a trailing newline (because of the heredoc `<<'EOF'`), that newline is part of the signed bytes — the verifier in step 4 reads the file the same way, so the signatures will line up.

Commit the fixture before you write the verifier — the point of the lab is that the verifier operates on **data it did not help produce**.

```bash
# From lab-02/
git add fixtures/
git status --short fixtures/
```

**Expected output.** `git status --short` lists `A` entries for `body.json`, `timestamp.txt`, `secret.txt`, and `signature.txt`.

> The signing secret here is a labelled placeholder — committing it is deliberate because the whole fixture is synthetic. Never commit a real Slack signing secret; it gives anyone who reads the repo the ability to forge signed events against your real app.

### 4. Author the verifier

Sixty lines of Python, standard library only. The verifier's job: given a body file, a timestamp, a signature header, and a secret, return "valid" or a specific failure reason.

```bash
cat > verify.py <<'PY'
#!/usr/bin/env python3
"""Verify a Slack-style X-Slack-Signature header against a raw request body.

Reproduces the algorithm from https://api.slack.com/authentication/verifying-requests-from-slack
closely enough to be a teaching reference. In a real workflow, a platform connector does this;
this script exists so the specialist can read what the connector is doing.
"""
import argparse, hmac, hashlib, sys, time

FRESHNESS_WINDOW_SECONDS = 5 * 60   # Slack's recommendation: reject >5min old timestamps.

def verify(body_bytes: bytes, timestamp: str, signature: str, secret: str, *, now: int | None = None) -> tuple[bool, str]:
    # 1) Freshness check — defeats replay of an old captured signed request.
    try:
        ts = int(timestamp)
    except ValueError:
        return False, "timestamp-not-integer"
    now = now if now is not None else int(time.time())
    if abs(now - ts) > FRESHNESS_WINDOW_SECONDS:
        return False, f"timestamp-stale (now={now}, ts={ts}, drift={abs(now-ts)}s)"

    # 2) Recompute the expected signature over the signing base string.
    base = b"v0:" + timestamp.encode() + b":" + body_bytes
    expected = "v0=" + hmac.new(secret.encode(), base, hashlib.sha256).hexdigest()

    # 3) Constant-time comparison — avoid leaking timing side channels.
    if not hmac.compare_digest(expected, signature):
        return False, "signature-mismatch"

    return True, "ok"

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--body", required=True)
    p.add_argument("--timestamp", required=True)
    p.add_argument("--signature", required=True)
    p.add_argument("--secret", required=True)
    p.add_argument("--now", type=int, default=None,
                   help="Override current unix time for the freshness check (useful for fixtures).")
    args = p.parse_args()
    body = open(args.body, "rb").read()
    ts   = open(args.timestamp).read().strip()
    sig  = open(args.signature).read().strip()
    sec  = open(args.secret).read().strip()
    ok, reason = verify(body, ts, sig, sec, now=args.now)
    print(f"{'VALID' if ok else 'INVALID'}: {reason}")
    sys.exit(0 if ok else 1)

if __name__ == "__main__":
    main()
PY
chmod +x verify.py
```

**Expected output.** `wc -l verify.py` returns roughly 45 lines (comments and blank lines account for the rest). `python3 verify.py --help` prints the argparse usage.

### 5. Run case 1 — valid signature

The fixture timestamp (`1700000001`) corresponds to Nov 2023, which is well outside the five-minute freshness window today. Use `--now` to pin a "current" time inside the fresh window relative to the fixture. This is a lab, not production — the override is only for exercising the verifier.

```bash
python3 verify.py \
  --body fixtures/body.json \
  --timestamp fixtures/timestamp.txt \
  --signature fixtures/signature.txt \
  --secret fixtures/secret.txt \
  --now 1700000010
echo "exit=$?"
```

**Expected output.** `VALID: ok` followed by `exit=0`. If you see `INVALID: signature-mismatch` here, the most common cause is a trailing newline mismatch — either your body file has one that your signing step did not sign over, or vice versa. Re-run step 3's signing with the exact file you plan to verify.

### 6. Run case 2 — tampered body

Simulate an attacker who guessed the URL and tries to trigger the workflow with their own payload. The signature does not match because the body changed.

```bash
cp fixtures/body.json fixtures/body.tampered.json
# Flip one character — the user id.
sed -i.bak 's/U0LAB/U0EVIL/' fixtures/body.tampered.json && rm fixtures/body.tampered.json.bak

python3 verify.py \
  --body fixtures/body.tampered.json \
  --timestamp fixtures/timestamp.txt \
  --signature fixtures/signature.txt \
  --secret fixtures/secret.txt \
  --now 1700000010
echo "exit=$?"
```

**Expected output.** `INVALID: signature-mismatch` followed by `exit=1`. The HMAC is computed over the exact bytes of the body; changing one character changes every bit of the signature.

### 7. Run case 3 — stale timestamp (replay attack)

Simulate an attacker who captured a real signed request and tries to replay it twenty minutes later. The signature is valid; the timestamp is stale. The freshness check rejects the request.

```bash
python3 verify.py \
  --body fixtures/body.json \
  --timestamp fixtures/timestamp.txt \
  --signature fixtures/signature.txt \
  --secret fixtures/secret.txt \
  --now 1700001300    # ~21 minutes after the fixture timestamp
echo "exit=$?"
```

**Expected output.** `INVALID: timestamp-stale (now=1700001300, ts=1700000001, drift=1299s)` followed by `exit=1`. Chapter 09's "Replay / idempotency" bullet has two tools against replays — this is the freshness-window half (timestamp outside the fresh window is rejected outright); the event-id-dedup half is a separate check on top.

### 8. Run case 4 — wrong secret

Simulate the specialist pasting the wrong signing secret into the platform Credentials UI. The sender's signature was computed with one secret; the verifier uses a different one.

```bash
cat > fixtures/secret.wrong.txt <<'EOF'
some-other-secret-that-is-not-the-signing-secret
EOF

python3 verify.py \
  --body fixtures/body.json \
  --timestamp fixtures/timestamp.txt \
  --signature fixtures/signature.txt \
  --secret fixtures/secret.wrong.txt \
  --now 1700000010
echo "exit=$?"
```

**Expected output.** `INVALID: signature-mismatch` followed by `exit=1`. Every mis-paste of the secret looks identical — the verifier does not and cannot tell "wrong secret" apart from "tampered body" at the HMAC layer. Operationally this means: when real traffic starts returning `signature-mismatch`, the first hypothesis is usually a misconfigured secret, not a real attack.

### 9. (Optional) Run case 5 — unsigned request

Simulate a caller that sends no signature header at all — i.e. an attacker who guessed the URL and did not even try to sign. The verifier should reject on an empty / missing signature, not pass-through.

```bash
echo "" > fixtures/signature.empty.txt
python3 verify.py \
  --body fixtures/body.json \
  --timestamp fixtures/timestamp.txt \
  --signature fixtures/signature.empty.txt \
  --secret fixtures/secret.txt \
  --now 1700000010
echo "exit=$?"
```

**Expected output.** `INVALID: signature-mismatch` followed by `exit=1`. (`""` does not equal any computed `v0=...`.) The important observation: the verifier's default posture is **reject unless proven valid**, which is the inverse of the common bug chapter 09 names — "unguessable URLs are fine; signature verification is optional." They are not. Your verifier closes the gap.

### 10. Write the checkpoint note

```bash
cat > README.md <<'EOF'
# Lab 02 — Webhook HMAC verification notes

## What I built

A standalone verifier (`verify.py`) that reproduces Slack's `X-Slack-Signature`
scheme — HMAC-SHA256 over `v0:<timestamp>:<raw-body>`, compared constant-time
against the `v0=...` header, with a 5-minute freshness window to defeat replay.

## Four cases it handles

| Case | Fixture change | Result |
|---|---|---|
| Valid signature (within freshness window) | none | `VALID: ok` |
| Tampered body | `U0LAB` → `U0EVIL` | `INVALID: signature-mismatch` |
| Stale timestamp (20+ min drift) | `--now` moved forward | `INVALID: timestamp-stale` |
| Wrong secret in verifier | swap secret file | `INVALID: signature-mismatch` |

## What chapter 09 says — and this lab makes concrete

- Inbound webhooks MUST be signature-verified BEFORE the LLM step fires.
- The sender signs the raw body bytes plus a timestamp with a shared secret;
  the receiver recomputes and compares.
- Replay is defeated by a freshness window; receiver-side event-id dedup is a
  second line of defence on top.
- "Wrong secret" and "tampered body" are indistinguishable at the HMAC layer
  — production incident triage usually starts with "is the secret right?".
- Hand-authoring this verifier in a Code node is NOT the default path. The
  default is a platform connector that already verifies. This lab exists so I
  can tell when the connector is doing the right thing, not so I can replace
  the connector.

## What I would do differently in production

- Real signing secrets never commit to a repo — they live in the platform's
  Credentials UI (or a secrets manager). The fixture secret in this lab is
  clearly placeholder-labelled and tied to synthetic data only.
- Add vendor-event-id dedup on top of the freshness window. Slack's
  `event_id` is the natural dedup key.
- Return 2xx within ~3 seconds (chapter 09), moving the LLM call to an
  asynchronous sub-flow when the full execution is slow.
EOF
```

### 11. Commit

```bash
git add verify.py README.md fixtures/
git status --short
git commit -m "Capture mod-104 lab 02 HMAC-signature verification and fixtures"
```

**Expected output.** `git log -1 --stat` lists `verify.py`, `README.md`, and the files under `fixtures/`. No real secrets in the diff (labelled placeholder is fine; a key that looks like `xoxb-...` or a long random-looking string is not — stop and review).

## Checkpoint

You pass this lab when all of the following are true:

- [ ] All four (or five) cases in steps 5–9 produce the expected VALID / INVALID outcomes.
- [ ] You can state, in one sentence, exactly what bytes the HMAC is computed over (hint: `v0:<timestamp>:<raw-body-bytes>` — with the raw body unchanged, including any trailing newline the sender included).
- [ ] You can state, in one sentence, why the freshness check is separate from the HMAC check (an attacker who captured a real signed request has a valid HMAC — the freshness window is what stops them replaying it hours later).
- [ ] You can name the vendor-side pieces chapter 09 says the specialist must get right on inbound webhooks: signature verification before the LLM step fires, replay / idempotency via event-id dedup, and 2xx-within-a-few-seconds (acknowledging synchronously and running the real work asynchronously when the full execution is slower).
- [ ] The fixture, verifier, and checkpoint note are committed to the desk repo.
- [ ] `grep` for anything that looks like a real Slack signing secret (long alphanumeric strings, `xoxb-` / `xapp-` prefixes) against the committed files returns no match.

If any check fails, re-run the step that produces it. The verifier's logic is small enough that each check is directly debuggable.

## Where this lab fits

- **Feeds** exercise 06 (OAuth / webhook / SaaS-connector wiring drill) — specifically the "verify the signature before firing the LLM call" acceptance criterion. When exercise 06 asks you to configure a real inbound webhook, you will recognise which part of the connector UI is the signature check.
- **Does not duplicate** exercise 06, which wires actual OAuth and connectors against real SaaS systems. This lab stays in fixture land.
- **Links forward to** `mod-109` (guardrails and data governance) — webhook verification is the pre-flight checklist's "is the inbound signed?" line; this lab makes that check tangible so the governance conversation can happen in concrete terms.

## Stretch (optional)

- **Port to another vendor's scheme.** Stripe signs with `Stripe-Signature: t=<ts>,v1=<sig>` over a near-identical signing base; GitHub signs with `X-Hub-Signature-256: sha256=<sig>` over the raw body alone (no timestamp). Add a second verifier function for either vendor; use a fixture body of your choice. Note what each scheme does and does not defend against. (GitHub's lack of a timestamp means replay is defeated differently — the receiver stores the delivery id and dedups.)
- **Simulate the wrong `v0=` prefix.** Edit `fixtures/signature.txt` to say `v1=...` instead of `v0=...` (keeping the hex the same). Observe that the verifier returns `signature-mismatch` — because the prefix is part of what gets compared. Chapter 09's reason for "verify both the prefix and the hex": a future Slack migration to `v1=` would require a specific code change, not transparent upgrade.
- **Add event-id dedup.** Extend `verify.py` to accept a fourth `--seen-events-file` argument. On valid signature, check whether the body's `event_id` is already in the file; if so, return `INVALID: duplicate-event`. If not, append it and return VALID. This is chapter 09's second line of defence on replay, orthogonal to the freshness window.
- **Call the verifier from a workflow code step.** If you have a workflow platform handy (n8n is easiest), paste `verify` as a Code node, feed it the webhook body and headers from an HTTP trigger, and branch on its return value before the LLM node. This is the "how this becomes a real workflow guard" exit path from the lab — not required, but a useful next bite.
