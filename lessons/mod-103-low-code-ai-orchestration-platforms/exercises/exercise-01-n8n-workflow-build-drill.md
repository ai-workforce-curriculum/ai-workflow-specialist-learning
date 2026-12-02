# Exercise 01: n8n Workflow Build Drill

*__Estimated effort:__ 3 hours · __Output:__ exported n8n workflow JSON, run screenshots, secrets note, hand-off README*

## Objective

Build a working, version-controlled AI workflow on n8n that goes beyond "hello world": it has a real trigger, an LLM call, data shaping between nodes, at least one branch, and an error path. This drill is where the TO-BE sketch from mod-102 stops being a diagram and starts being something you could hand to another operator. You are practicing the full loop — author, run, export, document — not just clicking nodes.

## Prerequisites

- Completed mod-103 chapter 02 (n8n end-to-end tour) in this module.
- Completed mod-102 chapter 01 (AS-IS/TO-BE mapping) and mod-101 chapter 03 (role scope: configure, don't build).
- One of: a free n8n Cloud trial account, OR a local self-hosted n8n running from the official Docker image. <!-- needs-research: confirm current free-trial length and Docker image tag conventions before class delivery -->
- A working credential for one LLM provider you already have access to (OpenAI, Anthropic, Azure OpenAI, or similar — whatever your org allows).
- A git repo you can push to (GitHub, GitLab, or internal).

## Deliverables

Every item below is a file or an artifact. Nothing is "just show me in the UI."

- `workflow.json` — the exported n8n workflow, committed to your exercise repo under `exercise-01/`.
- `README.md` in the same folder, covering:
  - Which candidate scenario you picked and why.
  - The trigger shape: what event starts the workflow, and what payload it expects (sample JSON block).
  - The branching logic in prose: what condition splits the flow, and what each branch does.
  - A "run this yourself" section: how a successor would import the JSON, wire up credentials, and test.
- `screenshots/success.png` — a screenshot of a successful end-to-end execution in the n8n executions view.
- `screenshots/failure.png` — a screenshot of an execution you deliberately failed (bad input, missing field, forced API error) showing the error path firing.
- `secrets.md` — a short note listing every credential or secret the workflow needs and where it lives: env var name, n8n Credentials UI entry name, or platform-managed. Explicitly state that no secret is inlined in `workflow.json`.

## Steps

1. __Pick one candidate scenario.__ Choose exactly one:
   - The vendor-invoice triage workflow from mod-102 chapter 01 (classify + write to ERP).
   - A support-ticket triage workflow (new ticket -> classify priority + category -> draft reply -> route to queue).
   - A product-telemetry alert workflow (churn-risk signal in -> pull recent usage -> draft outreach email).
2. __Stand up n8n.__ Either log into your n8n Cloud trial or `docker run` the self-hosted image. Confirm you can open the editor and that executions persist across reloads.
3. __Author the trigger.__ Use a Webhook trigger (preferred — it is portable and testable with `curl`) or a Schedule trigger if your scenario is batch-shaped. Define the expected input payload and document it in the README. <!-- needs-research: verify current n8n trigger node naming; it has shifted across versions -->
4. __Author the LLM step.__ Add an LLM node for your chosen provider, wire the trigger payload into the prompt via expressions, and confirm you can see a response in a test run. Keep the prompt short — prompt engineering is mod-105.
5. __Author the data-shaping step(s).__ Between the trigger and the LLM, and between the LLM and the downstream action, add nodes (Set, Edit Fields, Code, or equivalent) that normalize field names and parse the LLM output into structured fields the next node can read.
6. __Author the branch.__ Add an IF (or Switch) node after the LLM so at least two downstream paths exist — for example, "high priority -> notify channel" vs "low priority -> log only." Both branches must terminate in a visible side effect (HTTP request, write to a sheet, send a message).
7. __Author the error path.__ Attach error handling to the LLM node (and at least one other node that can fail) so a failure routes to a distinct branch that logs the failure somewhere observable — a Slack/Teams message, a row in a sheet, or an HTTP POST to a webhook you control. Do NOT swallow errors silently.
8. __Externalize every secret.__ Move all API keys into n8n Credentials or environment variables. Open `workflow.json` after export and grep it for your key material — if any token appears in plaintext, fix it before committing.
9. __Export and commit.__ Export the workflow as JSON from the n8n UI, place it under `exercise-01/workflow.json`, and commit with the README, `secrets.md`, and both screenshots. Write a meaningful commit message.
10. __Capture both screenshots.__ Run the happy path, screenshot the executions view. Then deliberately break an input (missing required field, invalid credential, bad JSON) and screenshot the failing execution showing the error path firing.

## Acceptance criteria

- The workflow has exactly one trigger node and it matches the shape documented in the README.
- The workflow contains at least one LLM node whose prompt is populated from the trigger payload via expressions (not hardcoded).
- At least one IF/Switch node produces two or more distinct downstream paths, each with a visible side effect.
- At least one error-handling path exists and was demonstrably exercised in `screenshots/failure.png`.
- `workflow.json` is committed and contains NO plaintext credentials, API keys, or tokens. (Reviewer will grep.)
- `secrets.md` enumerates every credential by name and states where it lives.
- The README's "run this yourself" section is specific enough that a peer could import the JSON and get a run within 15 minutes.
- Both screenshots are present, legible, and show the n8n executions view (not just the editor).

## Stretch goals

- Add an __Error Workflow__ using the Error Trigger node and configure your main workflow to call it on failure; have it post a structured failure summary (workflow name, node, error message, timestamp) to a Slack or Teams channel. <!-- needs-research: confirm Error Trigger node is still the current pattern -->
- Parameterize the workflow for two environments (dev and prod) by reading endpoints, model names, and channel IDs from environment variables rather than hardcoding — document both envs in `secrets.md`.
- Add a retry-with-backoff on the LLM node (or wrap it in a sub-workflow) so transient 429/5xx responses do not immediately hit the error path.
- Add a lightweight audit step: on every run, append a row (timestamp, input hash, decision, branch taken) to a sheet or table so you can later measure volume and branch distribution — this feeds mod-108.

## What good looks like

- The README reads like a hand-off note to a successor who has never seen this workflow: they know what triggers it, what it decides, what it writes, and how to run it.
- The exported `workflow.json` has zero plaintext credentials and the node graph is readable — nodes are renamed from defaults, and the branches are visually obvious in the editor.
- The failure screenshot proves the error path is real behavior, not a diagram — a reviewer can see which node failed and that the error branch actually fired.
