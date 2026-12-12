# Exercise 03: Cost attribution dashboard drill

*__Estimated effort:__ 2.5 hours · __Output:__ gateway-tagged call log, attribution dashboard, payback memo, PII callout*

## Objective

Attribute the cost of a workflow through a gateway tier — Portkey, Helicone, OpenAI Traces / Usage, or Vercel AI Gateway — by workflow, team, and user, and produce a monthly "did this workflow pay back this month" table that cost-partners the `mod-111` ROI story. The specialist leaves the drill able to answer three canonical questions from a single dashboard view: (a) what did workflow X cost this month, (b) what did team Y cost this month, (c) which user triggered the most spend. The full mechanics live in [chapter 04](../04-cost-attribution-through-the-gateway-tier.md); this exercise is the hands-on wiring.

## Prerequisites

- Completed [chapter 04](../04-cost-attribution-through-the-gateway-tier.md).
- Completed exercise 01 OR exercise 02 in this module — there is a workflow or a trace set to instrument.
- A gateway account on ONE of: Portkey, Helicone, OpenAI (with Traces / Usage API access), or Vercel AI Gateway. All offer free tiers sufficient for this drill.
- A model-provider key routed through the chosen gateway (OpenAI, Anthropic, Azure OpenAI, Bedrock — whichever the gateway and your organisation's policy permit). Budget at most $3 of real spend; the drill replays or synthesises enough calls to make the dashboard visibly populated without chewing through quota.
- Python 3.11+ with the gateway's SDK and your provider's SDK pinned in a `requirements.txt` committed with the exercise.

## Scenario

Pick ONE gateway and ONE workflow context. The three canonical questions must be answerable regardless of which you pick.

- **Scenario A — Portkey in front of OpenAI or Anthropic.** Use the chapter 04 tagging taxonomy carried through Portkey's per-call `metadata` surface.
- **Scenario B — Helicone in front of OpenAI or Anthropic.** Use Helicone's custom-property headers (`Helicone-Property-<name>`) for the tags and Helicone's user-tracking primitive for the hashed user id.
- **Scenario C — OpenAI Traces / Usage API** with project-scoped keys as the coarse cut and the per-request `metadata` parameter as the fine cut. The Usage and Costs APIs authenticate with an Admin API key (`Authorization: Bearer $OPENAI_ADMIN_KEY`, minted in the organisation settings), distinct from the standard project key used for Chat Completions; verify any remaining GA-vs-preview gating on the Traces surface against the current OpenAI platform docs at date of use.
- **Scenario D — Vercel AI Gateway** if the workflow is Vercel-hosted; wire the AI SDK's metadata surface.

Run the workflow (or replay the exercise 01 trace set through the chosen gateway) at least 50 times, spread across:

- At least two distinct `workflow_id` values (e.g., `hr-triage-v3` and either a second real workflow or `hr-triage-v3-shadow` for a prompt-version shadow run).
- At least two distinct `team_id` values (e.g., `people-ops` and `it-ops`).
- At least three distinct hashed `user_id` values.
- Both `environment = prod` and `environment = staging` tags on some subset.

Uneven distribution is good — the dashboard should show one workflow dominating cost, not a tidy 50/50 split.

## Deliverables

All deliverables live under `exercise-03/` in your exercise repo.

- `client.py` — the workflow's gateway-wrapped LLM client. Metadata is attached on every call via the gateway's documented surface. One place, not sprinkled.
- `.env.example` — illustrates the required gateway and provider environment variables (`PORTKEY_API_KEY` / `HELICONE_API_KEY` / `OPENAI_API_KEY`, the virtual-key or project-key, the `USER_ID_HASH_SECRET`, the `APP_ENV` discriminator). NEVER commit real keys.
- `requirements.txt` — pinned gateway SDK, provider SDK, and any dashboard-export dependencies.
- `replay_or_synth.py` — the script that produces the 50+ tagged calls. Either run the real workflow 50 times OR replay exercise 01's traces through the gateway with varied tags; both are acceptable, declare which in the defence memo.
- `tagged-calls.jsonl` or a gateway export (CSV / JSON) showing metadata on each call. No missing tags.
- `queries.sql` or the gateway's saved views — ONE query (or saved filter) per canonical question:
  1. What did workflow X cost this month? (group by `workflow_id`, sum cost).
  2. What did team Y cost this month? (group by `team_id`, sum cost).
  3. Which user triggered the most spend? (order by hashed `user_id` desc on cost).
- `cost-dashboard/` — the attribution dashboard. One panel per canonical question. Grafana / Looker Studio / Power BI config export OR the gateway's saved-view URLs plus screenshots.
- `payback-memo.md` — the headline stakeholder deliverable; shape below.
- `pii-callout.md` — the PII and tagging-ethics callout bridging to `mod-109`.
- `README.md` — the defence memo. Which scenario, which gateway, which trade-offs, which deferrals.

## The payback memo shape

`payback-memo.md` is written in paragraphs, not bullets, with specific USD numbers in every paragraph that needs one. Structure:

- **Paragraph 1 — the workflow and the stakeholder's hypothesis of value saved.** Name the workflow, the stakeholder, and the hypothesised time savings in concrete units: "this workflow saves the HR partner approximately N hours per week of first-pass triage, estimated at $H per hour of HR-partner fully-loaded cost".
- **Paragraph 2 — the monthly cost read from the dashboard.** Specific USD, not "~$100 ish". Pull the number straight from panel (a) of the dashboard; if the dashboard disagrees with the SDK-side estimate, trust the dashboard — it reads the provider ground truth.
- **Paragraph 3 — the payback multiple.** `(hours saved × $/hour) / monthly cost`. Report the multiple to one decimal place. If it is less than 1, the memo says so honestly and names the levers that could move it.
- **Paragraph 4 — the sensitivity.** What the multiple becomes under +50% volume, under a different model tier (e.g., `gpt-4o-mini → gpt-4o` or `Haiku → Sonnet`), and under a tighter success-rate band — if 15% of runs fall back to a human, the saved hours shrink accordingly.
- **Paragraph 5 — what `mod-111` picks up.** This memo delivers the COST side of the ratio. The value-saved side is `mod-111`'s discipline; the ROI story is complete when `mod-111`'s value-measurement work lands on top of this denominator.

## Steps

1. **Pick the gateway.** Register, install the SDK, verify basic call-through-gateway with one test call and confirm it shows up in the gateway's log view.
2. **Attach the five tags from the chapter 04 taxonomy** — `workflow_id`, `workflow_version` / `prompt_version`, `team_id`, hashed `user_id`, `environment` — on every call via `client.py`. Hash the user id with a per-tenant secret before the tag reaches the gateway.
3. **Verify tag population.** Run one call per gateway surface (header / SDK argument) and confirm the tags render in the gateway's log view. If any tag is missing, fix now — partial tagging is worse than none.
4. **Produce 50+ calls** via `replay_or_synth.py` with varied tags (two workflows × two teams × three users × two environments, uneven distribution). Capture the output as `tagged-calls.jsonl` or export from the gateway.
5. **Author the three queries** in `queries.sql` or as saved gateway views. Each query answers exactly one canonical question with a concrete number, not a range.
6. **Build the dashboard** with one panel per canonical question. Pilot it with yourself first; then have a non-engineer colleague stand in as the stakeholder and check they can answer the three questions without asking you.
7. **Write the payback memo** with real numbers, even if the stakeholder-side value is a best estimate. Specific beats vague.
8. **Author the PII callout** naming the hashing algorithm, where the secret lives, who holds the hash-to-identity mapping, and the retention bound on the gateway's log store.
9. **Write the defence memo** (`README.md`) and commit the lot. Tag the commit `mod-108-ex-03` or equivalent.

## Acceptance criteria

- Every call in `tagged-calls.jsonl` (or the gateway export) has all five taxonomy tags populated. Grep for missing tags — zero allowed.
- The three canonical questions are answered on the dashboard, not by running ad-hoc SQL at review time. A reviewer opens the dashboard URL and sees the numbers.
- `payback-memo.md` has specific USD numbers in paragraphs 2, 3, and 4 — not placeholders, not ranges wider than 10%.
- `pii-callout.md` names the hashing function (e.g., `sha256(secret || user_id)`), where the per-tenant secret lives (env var / secret manager / KMS), who holds the hash-to-identity mapping, and the retention policy of the gateway log store. All four are defensible to a privacy reviewer.
- The dashboard is reproducible — another reviewer with access to the gateway can open the saved views and see the same three numbers without reconstructing anything.
- No plaintext credentials in any committed file. `.env.example` lists variable names, not values.

## What good looks like

- The tag taxonomy is the four-to-six-tag discipline from chapter 04 — no bloat, no tag the specialist could not defend in a review. `model_name`, `temperature`, and `region` are NOT in the taxonomy; the provider already logs those.
- The payback multiple is honest. If it is less than 1 on the current cost / value balance, the memo names the three levers that could move it — cheaper model tier, higher volume, better success rate — without hiding the result.
- The PII callout is concrete, not generic. It names the hashing function, where the secret lives, who holds the mapping, and the retention bound in days.
- The specialist can show the dashboard to Finance and Finance walks away without needing a follow-up meeting. If a follow-up is needed, the dashboard is not done.
- The defence memo flags what is NOT in this exercise: cross-workflow roll-ups, hard budget enforcement, and self-hosted gateway operations are all platform-engineering concerns (chapter 04's lane boundary), and `mod-111` picks up the value-saved side.

## Stretch goals

- Add a second dimension — `prompt_version` — and overlay cost per version on the dashboard. Bridges to `mod-110` (A/B rollout cost comparison) and lets you answer "did v3 cost more than v2?" without rerunning anything.
- Instrument a NON-framework call (a direct OpenAI / Anthropic SDK call from a utility script that does not go through your orchestrator) via the same gateway and show it in the same dashboard. Proves the gateway catches calls framework-native tracing would miss — exactly the shadow-spend case chapter 04 flagged.
- Set a per-team budget alert (Portkey policy, Helicone alert, Power Automate flow on a Power BI threshold) so the dashboard starts speaking — the specialist gets a Slack / email ping when a team crosses a threshold instead of noticing at month-end.
- Export the tagged-calls log into BigQuery, Snowflake, or Postgres and author a saved SQL view your Finance partner can query directly. Removes the specialist from the critical path and is the shape platform-engineering will eventually productionise at the estate level.
