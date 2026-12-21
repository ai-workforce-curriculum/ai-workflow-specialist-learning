# Exercise 03: Make OpenAI Scenario Drill

*Effort: ~90-120 minutes. Output: a committed Make blueprint, a README, and two run screenshots.*

## Objective

Build a working Make scenario that pulls a batch of items from a trigger, iterates over them, calls the OpenAI module on each one, and aggregates the results into a single downstream payload. You will also wire at least one module-level error handler so that a deliberately-bad input produces a controlled failure route instead of halting the scenario. The point is to practise picking and configuring existing platform primitives, not to build new ones.

## Prerequisites

- Chapter 04 of this module (Make: OpenAI module and scenario-templating patterns).
- mod-102 chapter 06 for the pattern vocabulary used here (iterator, aggregator, router, error handler route).
- A Make account on the free tier is sufficient for this drill — iterator, aggregator, OpenAI, and Data Store are standard-app modules available on all plans, and the free tier's 1,000 operations/month allowance easily covers a 10-item run ([Make pricing](https://www.make.com/en/pricing)).
- An OpenAI API key you can scope down and rotate after the drill — OpenAI supports Restricted keys with per-endpoint scopes ([OpenAI: assign API key permissions](https://help.openai.com/en/articles/8867743-assign-api-key-permissions)), and the Make OpenAI module currently supports the GPT-4 / GPT-4o / GPT-3.5 Turbo families via a model dropdown.
- A small sample dataset (10-20 rows) drawn from one of the canned candidate options below.

### Canned candidate options

Pick exactly one:

- Batch-classify 50 inbound sales leads (classification task).
- Batch-summarise last week's support tickets into a single digest (summarisation task).
- Batch-extract fields from 20 inbound RFP PDFs (extraction task). Note: Make's built-in [AI Content Extractor](https://apps.make.com/make-ai-extractors) requires a paid plan and consumes credits per page, so on the free tier you will need to wire in a third-party extraction integration — or pick one of the other two options.

## Deliverables

- A Make blueprint exported as JSON and committed to a repo you control. The blueprint file must be the canonical artifact for this exercise.
- A short README (one page or less) in the same repo describing:
  - the trigger module and how it is fed,
  - the iterator shape (what one "item" looks like),
  - the OpenAI module prompt skeleton (describe it; do not paste the final prompt into the README if it contains anything sensitive),
  - the aggregator shape (what the single downstream payload looks like),
  - the error handler route and what it does when it fires.
- A screenshot of a scenario run that successfully processed at least 10 items end-to-end.
- A screenshot of the error handler route firing on a deliberately-bad input (for example, a row with a missing required field, or an item whose body is obviously malformed).

## Steps

1. Pick one candidate option above and write down, in one or two sentences, what "done" looks like for a single item. This is your per-item contract.
2. Create a new scenario in Make. Choose a trigger that matches your candidate (for example, a scheduled trigger reading from a Data Store, Google Sheet, or webhook). Do not hardcode secrets into the trigger.
3. Add an iterator module immediately after the trigger. Shape the input so the iterator emits one bundle per item in your batch.
4. Add the OpenAI module after the iterator (the module currently exposes *Create a Completion (Prompt)* and *Create a Chat Completion* alongside image, vision, batch, and vector-store actions per the [Make OpenAI modules list](https://apps.make.com/openai-modules)). Configure it against your per-item contract from step 1. Keep the prompt short and parameterised; reference item fields via Make's mapping UI rather than inlining values.
5. Add an aggregator after the OpenAI module. Choose the aggregator variant that matches how your downstream step wants the data — Make currently ships Array, Text, Numeric, and Table aggregators ([Make Flow Control](https://help.make.com/flow-control)).
6. Add at least one module-level error handler route to the OpenAI module. Decide explicitly: should the route resume, commit, rollback, or break on error? Document the choice in your README.
7. Store the OpenAI API key in a Make connection or a Data Store reference. Confirm the exported blueprint JSON does not contain the key in plaintext before committing.
8. Prepare at least 10 valid input items plus 1 deliberately-bad item. Run the scenario and capture a screenshot of the successful bundle count.
9. Run the scenario again with the bad input included and capture a screenshot of the error handler route firing on exactly that item while the rest of the batch still completes.
10. Export the blueprint as JSON, commit it alongside the README and the two screenshots, and open a short PR (or push to main if it's a solo repo) describing which candidate option you picked.

## Acceptance criteria

- The committed blueprint contains at least one iterator module.
- The committed blueprint contains at least one aggregator module.
- The committed blueprint contains at least one OpenAI module.
- The committed blueprint contains at least one error handler route attached to a module (not just a scenario-level setting).
- The success-run screenshot clearly shows the scenario processed at least 10 items in a single run.
- The error-run screenshot clearly shows the error handler route firing on the bad input while the rest of the batch continues (or fails cleanly, if you chose `break`).
- The exported blueprint JSON does not contain any plaintext API key, bearer token, or connection secret — blueprints do not carry connection credentials across export/import; connections must be re-authenticated after import ([Make blueprints](https://help.make.com/blueprints)).
- The README answers the five bullets listed under Deliverables.

## Stretch goals

- Parameterise the scenario so the same blueprint can be deployed in two environments (for example, dev and prod) by swapping exactly one Data Store or one scenario variable. Document the swap in the README.
- Add a Router after the aggregator to split the batch digest by priority (for example, high / medium / low) and send each branch to a different downstream destination.
- Add a second error handler route elsewhere in the scenario (not on the OpenAI module) and describe why that second surface needed its own route.
- Replace the OpenAI module's prompt with a template pulled from a Data Store, so prompt edits do not require re-exporting the blueprint (Data Store records are capped at 15 MB each per the [Make Data Stores docs](https://help.make.com/l6du-data-stores), so a multi-KB prompt template fits comfortably).

## What good looks like

- A reviewer can read the README, open the blueprint JSON, and reconstruct the scenario end-to-end without asking you clarifying questions.
- The error handler route is a deliberate design decision (resume / commit / rollback / break) with a one-sentence rationale, not a leftover default.
- Secrets live in Make connections or a Data Store, never in the blueprint JSON or the README, and the prompt is shaped so it can be edited without re-wiring modules.
