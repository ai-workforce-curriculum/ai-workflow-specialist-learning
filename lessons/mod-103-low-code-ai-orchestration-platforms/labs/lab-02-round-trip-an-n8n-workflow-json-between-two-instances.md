# Lab 02 — Round-trip an n8n workflow JSON between two instances

**Estimated effort:** 75 minutes · **Output:** two running n8n instances, one exported `workflow.json`, one successful re-import on the second instance, and a short note pinning down what actually moves across the wire vs what has to be re-created out-of-band

## Objective

Chapter 02 is explicit that the n8n workflow JSON is the source of truth, and that version-control / promotion stories (dev → test → prod) live on top of export, commit, and import. Before exercise 01 asks you to *build* and commit a workflow, this lab gets your hands dirty on the *round-trip itself* — using a tiny sample workflow that is already in your desk repo — so that when exercise 01's reviewer asks "how would a successor import this?" you have the muscle memory.

You are practising the mechanics (export, re-import on a clean instance, re-bind credentials, confirm it runs) and the observation (which fields regenerate on import, which stay stable, where secret values are and are not). You are *not* practising workflow design here — exercise 01 does that.

## Why the round-trip is its own skill

Three reasons the round-trip earns its own lab:

1. **Credentials live by ID, not by value.** Chapter 02 says this explicitly: "credentials are referenced by ID, not by secret value … workflow JSON is safe to put in Git … the flip side is that importing a workflow into a new environment requires creating credentials with matching IDs (or editing the JSON after import)." That line is cheap to read and expensive to internalise the first time a workflow imports clean and then fails on the first run because the credential ID is empty. Do that failure here, in a lab, not during exercise 01.
2. **Shifting IDs are the diff-review failure mode.** Chapter 04 mentions the same pattern for Make blueprints ("IDs shift on import"). n8n is milder about this but still has editor-generated node IDs and coordinate noise; a round-trip through a clean instance surfaces the pattern so you know what to ignore when you later review a PR.
3. **"Run it yourself in fifteen minutes" is an acceptance criterion.** Exercise 01 requires the README's "run this yourself" section to be specific enough that a peer could import the JSON and get a run within 15 minutes. Running the exercise on yourself here, before you own the README's tone, surfaces the real friction points (encryption key, credential naming, env vars) so your later README names them.

## Prerequisites

- **Desk repo from mod-103 lab 01.** `mod-103/02-n8n/` exists and has a README.
- **Docker installed.** `docker --version` returns a version. If you cannot install Docker, two n8n Cloud trial accounts (or one Cloud trial plus a second trial on a different email) also work; the steps below note where to substitute.
- Chapter 02 read at least once, specifically the trigger-shapes, credentials, and version-control sections.
- A text editor you can diff files in — VS Code's built-in `diff` view, `git diff --no-index`, or any GUI diff tool.
- Approximately 500 MB of free disk for two n8n containers + their SQLite databases.

## Steps

### 1. Pick a parent directory and create two instance folders

Separate data directories mean the two n8n instances cannot see each other's database — which is the whole point.

```bash
mkdir -p ~/labs/mod-103/lab-02/{instance-a,instance-b}
cd ~/labs/mod-103/lab-02
ls -1
```

**Expected output.** `ls -1` lists `instance-a` and `instance-b`.

### 2. Generate two distinct encryption keys

Chapter 02 is emphatic that losing the encryption key loses every credential. Each instance gets its own key — this models two environments, not one.

```bash
openssl rand -hex 32 > instance-a/.n8n-encryption-key
openssl rand -hex 32 > instance-b/.n8n-encryption-key
chmod 600 instance-a/.n8n-encryption-key instance-b/.n8n-encryption-key
```

**Expected output.** `wc -c instance-a/.n8n-encryption-key` returns 65 (64 hex chars plus a newline). The two files contain different values — check with `diff instance-a/.n8n-encryption-key instance-b/.n8n-encryption-key`; `diff` should print a difference.

> If you are using n8n Cloud trials in place of Docker, skip this step — Cloud manages the encryption key for you. You still have two distinct instances, which is what matters.

### 3. Start instance A on port 5678

Pin a specific minor-version tag — chapter 02 warns that `latest` can advance across major versions.

```bash
docker run -d \
  --name n8n-a \
  -p 5678:5678 \
  -v $PWD/instance-a:/home/node/.n8n \
  -e N8N_ENCRYPTION_KEY="$(cat instance-a/.n8n-encryption-key)" \
  -e N8N_SECURE_COOKIE=false \
  docker.n8n.io/n8nio/n8n:3.6.8
```

> The n8n 1.x branch is EOL as of late 2026; the stable 3.x release at the time of writing is `3.6.8` ([n8n releases](https://github.com/n8n-io/n8n/releases)). The lab works on any pinned 3.x (or supported 2.x) minor — the point is to pin an explicit tag rather than `latest`. Substitute whatever the current stable tag is when you run the lab, and keep both instances on the same tag.

Wait roughly 20 seconds for the container to initialise, then open `http://localhost:5678` in a browser and complete the first-run owner-account setup (local email, local password — this is a lab, not production). Confirm you reach the empty workflows list.

**Expected output.** `docker ps --filter name=n8n-a --format '{{.Status}}'` shows an `Up` status. The browser shows the n8n editor's empty state.

### 4. Build a minimal sample workflow on instance A

The workflow exists only to give you something to round-trip. Keep it small on purpose.

In the n8n editor on instance A:

1. Click **New Workflow**. Rename it "Lab 02 — Round-trip sample" via the title field.
2. Add a **Manual Trigger** node. (If you prefer a webhook, that works too, but Manual keeps the lab deterministic.)
3. Add a **Set** node downstream. Configure it to add one field: `greeting`, value `hello from {{$workflow.name}}`.
4. Add an **HTTP Request** node downstream of the Set. Configure a simple GET against `https://httpbin.org/get` (public, no auth needed — avoids the credential dance for this step).
5. Add a **Code** node after HTTP Request. Mode: "Run Once for All Items". Body:

   ```javascript
   return items.map(item => ({
     json: {
       greeting: item.json.body?.greeting ?? 'missing',
       echoedFrom: item.json.url ?? 'unknown',
       runId: $execution.id,
     },
   }));
   ```

6. Rename every node from its default (chapter 02 convention): `Trigger — Manual`, `Set — Build Greeting`, `HTTP — Echo via httpbin`, `Code — Project Fields`.
7. Save (⌘S / Ctrl-S).

**Expected output.** Clicking **Execute Workflow** produces a successful run; the Code node's output shows a `greeting`, `echoedFrom`, and `runId`. The executions list shows one successful execution.

### 5. Add one credential to practise the credential-ID dance

HTTP Request to `httpbin.org` does not strictly need a credential — but this step is the whole point of the round-trip, so add a throwaway one.

1. Open the HTTP Request node. Under **Authentication**, pick **Generic Credential Type → Header Auth**.
2. Click **Create new** on the credential dropdown. Name the credential `httpbin-dummy-auth`. Set header name `X-Lab-Marker` and header value `lab-02-round-trip`. Save.
3. Save the workflow.

**Expected output.** The node now shows the `httpbin-dummy-auth` credential selected. Re-running the workflow still succeeds; httpbin echoes the `X-Lab-Marker` header back in the response.

### 6. Export the workflow JSON

```bash
cd ~/labs/mod-103/lab-02
docker exec n8n-a n8n export:workflow --all --output=/home/node/.n8n/exports/
ls -1 instance-a/exports/
```

**Expected output.** `ls -1 instance-a/exports/` lists at least one JSON file whose name starts with the workflow ID. Open it in your editor.

### 7. Observe what moves and what does not

Scroll through the exported JSON and answer these questions in a scratch note (you will turn it into the lab checkpoint):

- Is the workflow name in the JSON? *(Yes.)*
- Are the four node names (`Trigger — Manual`, …) in the JSON? *(Yes — chapter 02 is why you renamed them.)*
- Is the `X-Lab-Marker: lab-02-round-trip` header value in the JSON? *(The header NAME is. The credential VALUE should not be.)*
- Is there a credential reference? What shape? *(Yes — the HTTP Request node has a `credentials` object keyed by credential type, with the credential's ID and name.)*
- Is `{{$workflow.name}}` evaluated or preserved? *(Preserved — the JSON stores the expression, not its runtime value.)*
- Are node positions (coordinates) in the JSON? *(Yes — this is the "coordinate noise" chapter 02 warns about in PR reviews.)*

**Expected output.** Your scratch note has one-sentence answers to the six questions above. The JSON contains the credential's **ID and name** but not its secret value — grep to confirm:

```bash
grep -i 'lab-02-round-trip' instance-a/exports/*.json
```

**Expected output.** `grep` returns **no match**. If it does, stop and fix the configuration — a lab that leaks a secret into a committed JSON is a lab that taught the wrong lesson.

### 8. Start instance B on port 5679

```bash
docker run -d \
  --name n8n-b \
  -p 5679:5678 \
  -v $PWD/instance-b:/home/node/.n8n \
  -e N8N_ENCRYPTION_KEY="$(cat instance-b/.n8n-encryption-key)" \
  -e N8N_SECURE_COOKIE=false \
  docker.n8n.io/n8nio/n8n:3.6.8
```

Wait ~20 seconds, open `http://localhost:5679`, complete first-run setup. Different email from instance A is fine; the lab does not care.

**Expected output.** `docker ps --filter name=n8n-b --format '{{.Status}}'` shows `Up`. The browser shows an empty workflows list.

### 9. Copy the exported JSON to instance B's volume

```bash
mkdir -p instance-b/imports
cp instance-a/exports/*.json instance-b/imports/
```

**Expected output.** `ls -1 instance-b/imports/` lists the same JSON file(s) copied in.

### 10. Import on instance B — observe the credential-ID failure

```bash
docker exec n8n-b n8n import:workflow --separate --input=/home/node/.n8n/imports/
```

Open instance B's editor at `http://localhost:5679`, find the imported "Lab 02 — Round-trip sample" workflow, and click **Execute Workflow**.

**Expected output — the designed failure.** The HTTP Request node fails because the credential `httpbin-dummy-auth` does not exist on instance B. The execution status is red; opening the HTTP Request node shows a "credential not found" warning. **This is the failure chapter 02 warned about** — credentials live by ID, not by value; importing a workflow into a new environment requires creating credentials out-of-band.

Record this in your scratch note. *(The lab is designed to fail here. If your run succeeded, re-read step 5 — you almost certainly did not configure the credential correctly, or you reused a credential that already existed.)*

### 11. Re-create the credential out-of-band and re-run

In instance B's editor:

1. Open the HTTP Request node. The credential dropdown shows "credential not found".
2. Click **Create new** and re-enter the credential: name `httpbin-dummy-auth`, header name `X-Lab-Marker`, header value `lab-02-round-trip`. Save.
3. Re-select the new credential on the HTTP Request node. Save the workflow.
4. Execute the workflow again.

**Expected output.** The workflow succeeds on instance B. The Code node's output again shows `greeting`, `echoedFrom`, and `runId` — note that `runId` is instance B's execution ID, not instance A's.

### 12. Re-export from instance B and diff

```bash
docker exec n8n-b n8n export:workflow --all --output=/home/node/.n8n/exports/
```

Diff the instance-A export and the instance-B export:

```bash
diff -u instance-a/exports/*.json instance-b/exports/*.json | head -60
```

**Expected output.** A small diff dominated by two shapes:

- **Workflow ID and credential ID differ.** Instance B generated fresh IDs on import and credential re-creation — these are the "IDs shift on import" pattern you need to know to review PRs sanely.
- **Everything else is stable.** Node names, node types, parameters, connections, expressions — unchanged. This is why chapter 02 says the JSON *is* the source of truth and the diff *is* reviewable.

If your diff is larger than ~40 lines, something drifted (you renamed a node, you changed the expression). Revert the drift on instance B and re-export so you can be certain that diffs you see in production PRs are signal, not noise from the environment.

### 13. Write the lab checkpoint note

In your desk repo:

```bash
cd ~/desk/workflow-specialist-desk
cat > mod-103/02-n8n/lab-02-round-trip-notes.md <<'EOF'
# Lab 02 — Round-trip notes

## What moves in the workflow JSON

- Workflow name, node names, node types, parameters, connections, expressions.
- Credential REFERENCES (type + ID + name), not credential values.
- Node positions (coordinate noise — ignorable in PR review).

## What does NOT move

- Credential VALUES — must be re-entered out-of-band on the target instance.
- Workflow and credential IDs — regenerate on import; references inside the
  imported JSON are re-pointed on import by n8n itself.
- The encryption key — out-of-band, per-instance. Lose it and you lose every
  credential on that instance (chapter 02).

## Failure I designed in, and what it taught me

The HTTP Request node failed on first run on instance B because the
`httpbin-dummy-auth` credential did not exist. Fix was to create the
credential manually on instance B with the matching name. Lesson: the
exercise-01 README's "run this yourself" section must enumerate every
credential by name AND state what value a successor supplies.

## What a reviewable diff looks like

Instance-A → instance-B round-trip diff was dominated by regenerated IDs
(workflow, credential). Node-name and parameter diffs were empty. This is
the baseline — real PRs that have larger diffs are showing real changes.
EOF
```

### 14. Tear down

Keep instance A around if you want to use it for exercise 01; otherwise:

```bash
docker rm -f n8n-a n8n-b
# Optional — purge data directories:
# rm -rf ~/labs/mod-103/lab-02
```

**Expected output.** `docker ps --filter name=n8n-` prints an empty list (apart from the header row).

### 15. Commit the checkpoint note

```bash
cd ~/desk/workflow-specialist-desk
git add mod-103/02-n8n/lab-02-round-trip-notes.md
git commit -m "Capture mod-103 lab 02 round-trip observations"
```

## Checkpoint

You pass this lab when all of the following are true:

- [ ] You can describe, in one sentence, why the workflow failed on first run on instance B — and your description names "credential ID" or "credential reference", not "the credential".
- [ ] `grep -i` for the credential's secret value against the exported JSON returns no match on either instance's export.
- [ ] The diff between the two exports is dominated by regenerated IDs and shows no unexplained parameter changes.
- [ ] `mod-103/02-n8n/lab-02-round-trip-notes.md` is committed on `main`.
- [ ] You can state the convention chapter 02 recommends for the exercise-01 README's "run this yourself" section (enumerate every credential by name; state where the value lives).

If any check fails, re-run the step that produces it. The round-trip muscle is what makes exercise 01's hand-off README defensible rather than aspirational.

## Where this lab fits

- **Feeds** exercise 01 (`exercises/exercise-01-n8n-workflow-build-drill.md`) — specifically the "run this yourself" README section and the "no plaintext credentials" acceptance criterion.
- **Does not duplicate** exercise 01, which asks you to design and build a *real* AI workflow with branching, an LLM node, and an error path. This lab uses a deliberately trivial workflow (Manual → Set → HTTP → Code) because the subject is the round-trip, not the workflow.
- **Links forward to** mod-110 (deployment and lifecycle), where the same export → commit → import discipline is the foundation for dev/test/prod promotion.

## Stretch (optional)

- **Add a second credential type.** Add an OAuth2 credential (pick any provider you have an account with) to the HTTP Request node, re-export, and compare. Note the OAuth2-specific shape of the credential reference in the JSON.
- **Write a one-line `n8n import:workflow` script.** Wrap step 10's command in a shell script that takes an input directory argument. Commit it to `~/desk/workflow-specialist-desk/scripts/` — mod-110 will build on it.
- **Diff a renamed node.** Rename one node on instance B, re-export, and re-run the diff. Observe that node renaming shows up as a parameter change on every node that *referenced* the renamed one by expression — chapter 02's reason for "pin node names" as a convention.
- **Try the same round-trip on n8n Cloud.** Export from Cloud via the UI, import into your local Docker instance. Note the differences in the credential UX (Cloud's "export on save" story is weaker; you do it manually, which is chapter 02's observation about Community and lower Cloud tiers).
