# Labs for mod-107-agent-configuration-in-workflows (Agent Configuration Inside Workflows)

Guided, hands-on sessions that build specific muscles the lecture chapters and exercises assume. Labs are smaller than exercises (45-60 minutes each) and stay one layer below the framework-level build — they exercise one lever in isolation so the chapter's defence of that lever stops reading as abstract.

Labs do NOT duplicate the module's [exercises](../exercises/). Exercises ship a reviewable bundle at chapter depth; labs build the reading muscle a specialist needs before (or alongside) the exercise.

| # | Lab | Pairs with chapter | What you build |
|---|---|---|---|
| 01 | [Trip `GraphRecursionError` on a looping LangGraph agent](lab-01-trip-graph-recursion-error-on-a-looping-langgraph-agent.md) | 02, 06 | A 30-line one-tool agent that intentionally never terminates; three captured traces (cap trips at `recursion_limit=3`, cap still trips at `recursion_limit=8`, legitimate completion under the same cap); annotations. Builds the chapter-06 "Lever 1 — max steps" muscle before [exercise 06](../exercises/exercise-06-agent-safety-bounding-drill.md). |
| 02 | [Speak MCP to a filesystem server by hand](lab-02-speak-mcp-to-a-filesystem-server-by-hand.md) | 05 | A 40-line Python stdio driver that sends `initialize`, `tools/list`, and `tools/call` by hand to `@modelcontextprotocol/server-filesystem`; captured JSON-RPC exchange; governance-shaped allowlist reconciled against the actual `tools/list` surface. Builds the chapter-05 protocol muscle before [exercise 05](../exercises/exercise-05-mcp-client-wiring-into-an-agent-workflow.md). |
| 03 | [Classify three "agent" blurbs across the three altitudes](lab-03-classify-three-agent-blurbs-across-the-three-altitudes.md) | 01, 07 | A three-row altitude classification table plus one-paragraph defence per fixture plus a reflection on which chapter-01 failure mode each mis-routing would trigger. Builds the altitude-reading reflex before [exercise 01](../exercises/exercise-01-agent-as-step-vs-app-vs-platform-boundary-drill.md). |

## Recommended order

1. **Lab 03 first.** The altitude reflex is the primitive every other chapter leans on. Reading three blurbs and routing them crisply primes the reader for the step-altitude framework chapters.
2. **Lab 01 next.** The smallest tangible shape of chapter 02's single-agent primitive plus chapter 06's Lever 1. One tool, one bound, three traces.
3. **Lab 02 last.** The protocol layer under the agent SDK. Natural follow-on once the step-altitude single agent is lived.

Each lab is self-contained; the order is a suggestion, not a dependency.
