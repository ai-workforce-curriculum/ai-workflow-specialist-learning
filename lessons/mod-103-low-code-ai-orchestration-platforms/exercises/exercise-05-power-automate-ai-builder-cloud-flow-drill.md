# Exercise 05: Power Automate AI Builder Cloud Flow Drill

*Effort: ~90-150 minutes. Output: an exported Power Automate flow package, a 1-page README, and a screenshot of a successful run.*

## Objective

Build a working Power Automate cloud flow that calls an AI Builder GPT prompt action against a realistic business scenario, and document the Data Loss Prevention (DLP) posture of every connector the flow uses. The point is not to build a clever prompt — it is to prove you can pick connectors, wire a prompt action with dynamic inputs, and reason about governance before you ship.

## Prerequisites

- Completed chapter 05 of this module (Microsoft Copilot Studio and Power Automate AI Builder).
- Completed mod-101 chapter 05 (governance gates and the "would I get this through review?" checklist).
- An M365 Developer Program tenant, or the learner's own tenant with permission to build flows in a personal / sandbox environment. Do **not** build this in a shared production environment.
- AI Builder access on the chosen environment. Note: AI Builder standalone trials are discontinued, and GPT prompt calls are metered in AI Builder credits or Copilot Credits per 1,000 input/output tokens (tiered by model); the M365 Developer Program tenant does not seed AI Builder credits by default, so confirm the target environment has an eligible AI Builder or Power Automate Premium licence before starting ([AI Builder licensing](https://learn.microsoft.com/en-us/ai-builder/administer-licensing)).
- Familiarity with Power Automate cloud flow triggers (automated, instant, scheduled) at a conceptual level.

## Deliverables

1. **Exported Power Automate flow package** (`.zip`) committed to your exercise folder. Package-only — no secrets, no connection references with real credentials.
2. **1-page README** (`README.md` in the same folder) that covers:
   - Trigger: which trigger you chose and why.
   - AI Builder GPT prompt: the full prompt text, the list of dynamic variables fed into it, and the expected output shape (plain text? JSON? a specific field set?).
   - Output destination: where the model output lands (email draft, Teams message, SharePoint item, ServiceNow field, etc.).
   - DLP posture: for each connector used, which classification bucket you believe it would fall under in a typical enterprise policy. Microsoft currently documents three groups — **Business**, **Non-business**, and **Blocked** ([Power Platform DLP: prevent data loss](https://learn.microsoft.com/en-us/power-platform/admin/prevent-data-loss)). If you have no real tenant policy to reference, state the assumption explicitly.
3. **Screenshot** of a successful run from the flow's run history, showing the AI Builder action's input and output expanded.

## Steps

1. Pick exactly one scenario from the candidate list below. Write one sentence describing the business user who would benefit and the manual work being replaced.
   - Draft a reply email from an inbound Microsoft Forms submission using GPT.
   - Classify an inbound ServiceNow incident and set its category / priority.
   - Summarise a weekly SharePoint folder of meeting notes into a Teams post.
2. Sketch the flow on paper first: trigger -> data shaping actions -> AI Builder GPT prompt -> output action. Identify every connector by name.
3. For each connector in the sketch, write down which DLP classification you expect it to fall under and why. Do this **before** you open Power Automate.
4. In your sandbox environment, create the flow. Wire up the trigger and any data shaping actions needed to produce the dynamic inputs for the prompt.
5. Add the AI Builder GPT prompt action — currently labelled **Run a prompt** in the Power Automate action picker (renamed from "Create text with GPT using a prompt" in May 2025; [AI Builder: use a custom prompt in a flow](https://learn.microsoft.com/en-us/ai-builder/use-a-custom-prompt-in-flow)). Author a prompt that is more than a one-liner and takes **at least one dynamic input** from an earlier step.
6. Wire the model output into the chosen destination action. Handle the case where the model returns an empty or malformed response — at minimum, log it; ideally, branch on it.
7. Trigger the flow with a realistic test payload and capture a successful run. If the first run fails, iterate until it succeeds and note what you changed.
8. Export the flow as a package (unmanaged solution export or "Export -> Package (.zip)" from the flow details page). Commit the package, the README, and the screenshot.

## Acceptance criteria

- The flow runs end-to-end on a real trigger event and produces the intended output in the destination system.
- The AI Builder GPT prompt action is invoked with a non-trivial prompt (multi-sentence, with clear instructions and an output format hint) and at least one dynamic input from an earlier step.
- The prompt text, dynamic variables, and expected output shape are all documented in the README.
- DLP posture is documented for every connector used, including the assumption called out if no real tenant policy exists.
- The flow package (`.zip`) is exported and committed alongside the README and the successful-run screenshot.
- The README names the specific AI Builder action used (as it appears in your tenant), because the name has drifted over time.
- No secrets, API keys, or real connection credentials are committed with the package.

## Stretch goals

- Deliberately configure a connector in a second copy of the flow that would be **blocked** under a hypothetical DLP policy (e.g., mixing a "Business" connector with a "Non-business" connector in the same flow). Attempt to save and run the flow and document both the design-time behaviour (what the editor shows) and the run-time behaviour (what the run history shows).
- Swap the AI Builder GPT action for a direct **Azure OpenAI** connector action performing the same task (a Premium-tier connector in Power Automate; [Azure OpenAI connector reference](https://learn.microsoft.com/en-us/connectors/azureopenai/)). Compare on: setup friction, where the API key / connection lives, DLP classification, latency, and cost visibility.
- Add a simple evaluation step: before writing to the destination, send the model output through a second AI Builder prompt that scores it against your own rubric, and branch on the score.
- Parameterise the prompt text as an environment variable or a SharePoint list item so a non-developer owner could edit it without touching the flow.

## What good looks like

- A reviewer can read the README alone and know what the flow does, what the model is being asked to do, where the output lands, and what the governance exposure is — without opening the flow.
- The DLP section does not invent connector classification group names; it either cites the learner's real tenant policy or clearly flags its assumptions.
- The prompt is specific enough that two different runs on similar inputs produce comparable, structured output — not freeform prose that varies wildly.
