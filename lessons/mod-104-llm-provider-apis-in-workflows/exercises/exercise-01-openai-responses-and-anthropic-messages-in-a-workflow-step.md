# Exercise 01: OpenAI Responses + Anthropic Messages in a Workflow Step

*__Estimated effort:__ 2 hours · __Output:__ two workflow exports (one per provider), comparison README, secrets note*

## Objective

Build the SAME semantic workflow step against two providers (OpenAI and Anthropic) and produce a short, defended comparison. The point is not to say "which provider is better" — it is to internalise the request and response shape differences at the level where you can review and defend a workflow regardless of which connector the specialist before you reached for. This is the first exercise that treats the LLM call as a concrete, readable object rather than a form field.

## Prerequisites

- Completed [chapter 02](../02-calling-openai-and-anthropic-from-workflow-steps.md) of this module.
- Completed `mod-103` — specifically, you have a working workflow platform (n8n, Zapier, or Make) you can author on.
- Working credentials for BOTH OpenAI AND Anthropic (either personal or org-provided; sandbox accounts are fine).
- A git repo or equivalent where you commit exercise artefacts under `exercise-01/`.

## Deliverables

All deliverables live under `exercise-01/` in your exercise repo. Nothing is "just show me in the UI".

- `step-openai.*` — the workflow export (JSON) or a config dump + screenshot — of the step that calls OpenAI. You may call Chat Completions OR the Responses API; document which and why.
- `step-anthropic.*` — the same for Anthropic Messages.
- `README.md` — the comparison write-up. See the "What good looks like" section for the shape.
- `secrets.md` — a short note enumerating every credential the two steps need (platform Credentials UI entry name, env var, or platform-managed) and explicitly stating that no API key appears in any exported workflow JSON.
- `runs/` — a folder with the raw response blob captured from each provider for each of the three test inputs defined under Steps.

## Scenario

Pick ONE of these three scenarios. Commit to it in the README's first paragraph.

- **Support ticket priority classifier** — input is a short free-text ticket body; output is an enum (`high`, `medium`, `low`).
- **Vendor name extractor** — input is an email body; output is a single string field (`vendor_name`).
- **Customer sentiment labeller** — input is a Slack message; output is an enum (`positive`, `neutral`, `negative`).

Same scenario for both providers. Same input shape. Same output shape.

## Steps

1. **Scenario sketch (one paragraph in `README.md`).** Name your pick. Define the input in one sentence; define the output in one sentence.
2. **Stand up your workflow platform.** Reuse the platform from `mod-103` if you already have one; otherwise pick one.
3. **Build the OpenAI step.** Decide: platform-provided OpenAI connector, Generic HTTP node, or code step? Document the call style you picked and why in one paragraph in the README. If you pick the HTTP node or code step, author the body by hand per chapter 02.
4. **Build the Anthropic step.** Same choice; same documentation. If you picked HTTP on step 3, picking HTTP here lets you compare apples to apples; picking connector-vs-HTTP is also a legitimate contrast if you want to see what the platform's connector translates.
5. **Define the three test inputs.** One happy path (clearly belongs in the dominant output category); one ambiguous (reasonable people disagree); one edge case (unusual, short, or malformed input). Commit these as `runs/inputs.txt`.
6. **Run both providers on all three inputs.** Capture the raw response blob (not just the classification) into `runs/openai-<n>.json` and `runs/anthropic-<n>.json` for each test.
7. **Externalise every credential.** Open the exported workflow JSON and grep for your API keys. If any appear, fix and re-export. Document each credential in `secrets.md` by platform-Credentials-UI name (or env var); explicitly state that no secret is inlined in the exported JSON.
8. **Write the comparison.** See "What good looks like" below.

## Acceptance criteria

- Both providers are wired against the same scenario and both return a usable classification on all three inputs. "Usable" means: a downstream workflow node can read the specific field you defined in step 1 without any string manipulation.
- No plaintext credentials appear in any committed artefact. Reviewer will grep.
- `README.md` names at least one aspect of each provider's response shape that the other handles differently (e.g. `choices[0].message.content` vs. `content[0].text`; `system` as a message vs. as a top-level field; `max_tokens` requirement). Generic "the APIs differ" is not enough.
- `README.md` states which of the two you would default to for this specific workflow and gives one paragraph of defence citing something concrete — connector quality on your platform, response-shape ergonomics, latency you observed, cost, governance posture.
- `runs/` contains six raw responses (three per provider).
- `secrets.md` enumerates every credential by name.

## Stretch goals

- Add a Switch node that routes between the two providers based on a workflow-input `provider` field. You have built the embryo of the router from [chapter 08](../08-vendor-neutral-routing-portkey-litellm-openrouter.md).
- Make BOTH providers return structured JSON instead of prose. For OpenAI, use `response_format: {type: "json_schema", strict: true, ...}`. For Anthropic, use the `tool_use` idiom from [chapter 05](../05-structured-output-and-repair-loops.md) with a single `emit_classification` tool. Parse the same field in both branches.
- Measure average response time over the three inputs and record it in a short table in `README.md`. Mark the numbers with `<!-- needs-research -->` and the date of measurement — latency moves.
- Repeat the exercise with an OpenAI Responses API call alongside the Chat Completions version. Document how the response shape differed and what you would need to change in a downstream workflow node to accept either shape.

## What good looks like

- The README reads like a short technical memo, not a bullet list. A successor specialist opens it and can answer: what did this workflow do, which providers did it hit, what did each one's response shape look like, and which did we pick to carry forward?
- Someone who has only ever used one of the two providers reads the memo and comes away able to review a workflow that uses the other.
- The call-style decision (connector vs. HTTP vs. code step) is defended, not implicit.
- `secrets.md` is boring. Everything is in the platform's Credentials UI; nothing is inline. The reviewer scans the exported JSON and finds zero `sk-` or `sk-ant-` prefixed strings.
