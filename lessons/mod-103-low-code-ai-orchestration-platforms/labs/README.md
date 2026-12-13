# Labs for mod-103-low-code-ai-orchestration-platforms

Guided, step-by-step hands-on labs for the Low-Code and No-Code AI Orchestration Platforms module. Each lab has a duration, prerequisites, numbered steps with commands or on-screen actions, expected output at each step, and a short checkpoint.

Labs are *practice*, not *exercises*. The seven exercises in this module author open-ended deliverables (an n8n workflow + JSON; a Zapier Zap + "when this breaks" memo; a Make scenario + blueprint; a Copilot Studio agent; a Power Automate AI Builder flow; a Workato/Tray/Pipedream/UiPath selection memo; a build-vs-buy matrix across three candidate workflows). The labs build the long-lived scaffolding and the specific sub-skills every exercise depends on.

| # | Lab | Builds | Pairs with chapter |
|---|---|---|---|
| 01 | [Scaffold mod-103 templates in your desk repo](lab-01-scaffold-mod-103-templates-in-your-desk-repo.md) | A `mod-103/` folder tree and eight reusable Markdown templates — selection memo, export README, secrets, migration memo, DLP posture, comparison matrix, build-vs-buy matrix, `agent-platform-engineer` hand-off memo | 01–07 |
| 02 | [Round-trip an n8n workflow JSON between two instances](lab-02-round-trip-an-n8n-workflow-json-between-two-instances.md) | Two local n8n Docker instances with distinct encryption keys, one exported `workflow.json`, one successful re-import, and a committed note on what moves vs what has to be re-created out-of-band | 02 |
| 03 | [Dry-run a Purview DLP classification on a candidate flow](lab-03-dry-run-a-purview-dlp-classification-on-a-candidate-flow.md) | A completed DLP posture note for a hypothetical Power Automate flow — every connector classified, every cross-group block identified, and a remediation paragraph that names the governance-gate conversation rather than an implementation workaround | 05 |

## Order

Run lab 01 first — labs 02 and 03 commit files into the `mod-103/` folder tree it scaffolds. Labs 02 and 03 are independent of each other; take them in either order based on which exercise you plan to run next (lab 02 before exercise 01; lab 03 before exercises 04 and 05).

After all three, the exercises in this module have a place to land their deliverables, an n8n round-trip you have already run once (so the exercise-01 "run this yourself" README rings true), and a DLP classification walk you have already done on paper (so the exercise-04 and exercise-05 postures are not improvised at publish time).

## What labs are not

- Labs are **not** full-platform build drills. The seven exercises are the build drills. Lab 02 uses a deliberately trivial sample workflow (Manual → Set → HTTP → Code) because its subject is the round-trip, not the workflow. Lab 03 uses a hypothetical flow on paper because its subject is the classification walk, not the build.
- Labs are **not** replacements for the exercises. Lab 01 does not fill the selection memo; exercise 06 and the per-workflow selection discipline in chapter 01 do. Lab 03 does not classify the connectors a real tenant uses; exercise 05 does.
- Labs are **not** vendor sign-ups or marketing collateral. Where a step requires access to a platform, it names the lowest-friction option (Docker image for n8n, Microsoft Developer Program tenant for the Microsoft stack where applicable) and gives a pencil-and-paper fallback where one exists.
