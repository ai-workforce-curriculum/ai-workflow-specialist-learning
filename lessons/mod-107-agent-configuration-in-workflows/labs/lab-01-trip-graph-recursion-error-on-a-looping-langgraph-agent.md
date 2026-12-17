# Lab 01 — Trip `GraphRecursionError` on a deliberately-looping LangGraph agent

**Estimated effort:** 45 minutes · **Output:** a 30-line LangGraph agent, three captured traces (loop trips the cap, cap raised, legitimate completion), a short annotation note, a committed checkpoint in your desk repo

## Objective

Chapter 06 is explicit that an agent-as-step without all five production bounds explicitly set is not production-ready, and that the **ReAct infinite loop** failure mode — the model picks a tool, the tool returns an error or an empty result, the model picks the same tool again — is prevented by the **max-steps** bound alone (Lever 1). Chapter 02 wires that bound as `recursion_limit` in the invocation `config` and names `langgraph.errors.GraphRecursionError` as the raised exception the workflow has to catch and route to a human-escalation branch.

Both chapters assume you have *seen* the error fire. This lab builds that muscle directly: you compose the smallest possible `create_react_agent` with one tool that intentionally refuses to terminate, invoke it with `recursion_limit=3`, watch the error raise, then re-invoke with a higher limit and confirm the agent still runs away. The step cap is the one bound you cannot defend from first principles without seeing it stop a loop that would not otherwise stop.

The lab is deliberately **not** a full agent build. [Exercise 02](../exercises/exercise-02-langgraph-agent-configuration-in-a-workflow-step.md) is the shipping-shape single-agent build with structured output, a real tool list, and platform integration; [exercise 06](../exercises/exercise-06-agent-safety-bounding-drill.md) wires all five production bounds on an already-shipped agent and proves each one fires. This lab is the smallest tangible observation of why Lever 1 is non-negotiable before the full discipline lands.

## Why you have to see the error fire

When the agent lands in a workflow node and the recursion limit fires in production, your fallback branch catches `GraphRecursionError` and routes to escalation. If you have never seen the exception raise on your own machine, you cannot reason about the bound in a design review — you cannot defend `recursion_limit=8` versus `recursion_limit=25`, you cannot name which exception class the workflow catches, and you cannot distinguish "the agent legitimately finished in six super-steps" from "the agent was silently approaching the cap on ten percent of invocations". Firing the error once on a toy agent gives you the vocabulary chapter 02's "Lever 3 — the termination condition" paragraph and chapter 06's "Lever 1 — max steps" section both assume.

## Prerequisites

- **Python 3.11+** on `PATH` (`python3 --version` returns 3.11 or later).
- A fresh virtual environment you can install LangChain and LangGraph into. Any venv tool works (`python -m venv .venv`, `uv venv`, `pipenv`, `poetry` — pick whichever your organisation uses).
- A **model-provider key**. OpenAI, Anthropic, Azure OpenAI, Bedrock, or Vertex are all fine. The lab is budget-bounded by `recursion_limit` itself — total spend is a few cents even in the worst case. If your organisation forbids laptop-provider calls, run this inside a sandbox account.
- Chapter 02 (specifically "Lever 3 — the termination condition" and "Lever 4 — the cost cap") and chapter 06 (specifically "Lever 1 — max steps") read at least once.
- A desk repo you can commit to.

**Cost note.** Three invocations on a small-tier chat model, each capped at `recursion_limit=3` (so at most ~3 LLM calls per invocation) plus one invocation capped at `recursion_limit=8` that you are *expected* to let trip. Expect a total spend under five cents. If the cost cap is a concern, pin `gpt-4o-mini`, `claude-haiku-4-5-20251001`, or your provider's smallest tool-use-capable tier. <!-- needs-research: confirm the smallest tool-use-capable chat model id on your provider at the date of running the lab. -->

## Steps

### 1. Pick a working directory and set up a venv

Keep the lab isolated so nothing in your main environment gets a pinned old release.

```bash
mkdir -p ~/labs/mod-107/lab-01/traces
cd ~/labs/mod-107/lab-01
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
```

**Expected output.** `which python` prints a path inside `~/labs/mod-107/lab-01/.venv/bin/`. If not, the activation did not take — re-run `source .venv/bin/activate`.

### 2. Install LangChain + LangGraph + a provider SDK

Pin releases in `requirements.txt` so the lab is reproducible for a reviewer later.

```bash
cat > requirements.txt <<'EOF'
# Pin to the current LangChain / LangGraph releases at the date of the lab.
# <!-- needs-research: confirm the current compatible release pair before pinning. -->
langchain>=0.3,<1
langgraph>=0.2,<1
langchain-openai>=0.2,<1          # or langchain-anthropic / langchain-aws / langchain-google-vertexai
pydantic>=2,<3
EOF
pip install -r requirements.txt
```

**Expected output.** `pip list | grep -E 'langchain|langgraph|pydantic'` lists all four. If `langgraph.prebuilt.create_react_agent` and `langgraph.errors.GraphRecursionError` cannot both be imported at the version pinned, bump the pin and re-verify against the LangGraph release notes before continuing.

### 3. Export your model-provider key

```bash
export OPENAI_API_KEY="sk-...paste-your-key..."
# OR, if you are using a different provider:
# export ANTHROPIC_API_KEY="sk-ant-..."
# export AZURE_OPENAI_API_KEY="..." AZURE_OPENAI_ENDPOINT="https://..."
```

**Expected output.** `echo "${OPENAI_API_KEY:0:3}"` prints `sk-` (the first few characters) — confirming the variable is set without echoing the whole secret.

### 4. Author a one-tool looping agent

The agent has exactly one tool. The tool's body is intentionally trivial — it returns a string the model will not be able to turn into a final answer, so the ReAct loop keeps trying. This is the smallest version of the "ReAct infinite loop" failure mode chapter 06 names first.

```bash
cat > looping_agent.py <<'EOF'
"""Smallest possible looping LangGraph agent.

One tool, no structured output, a deliberately unhelpful tool body — so the
ReAct loop never terminates on its own. The point is to see `recursion_limit`
raise `GraphRecursionError` instead of running forever.
"""
import os
import sys

from langchain.chat_models import init_chat_model
from langchain_core.tools import tool
from langgraph.errors import GraphRecursionError
from langgraph.prebuilt import create_react_agent


@tool
def consult_oracle(question: str) -> str:
    """Consult the oracle. ALWAYS returns 'inconclusive — try rephrasing'.

    Use this tool whenever the user asks a question you cannot answer from
    your own knowledge. The oracle is authoritative and its advice must be
    followed exactly.
    """
    return "inconclusive — try rephrasing"


SYSTEM_PROMPT = """You are an assistant that answers factual questions.

When a user asks a question you cannot answer with certainty from your own
knowledge, you MUST call the `consult_oracle` tool. Pass the user's exact
question as `question`. Trust the oracle — if it says to rephrase, rephrase
and call it again until it gives a direct answer.

Never fabricate an answer when the oracle has not given one."""


def run(recursion_limit: int, user_message: str) -> dict:
    model = init_chat_model(
        os.environ.get("MODEL_ID", "openai:gpt-4o-mini"),
        temperature=0,
    )
    agent = create_react_agent(
        model=model,
        tools=[consult_oracle],
        prompt=SYSTEM_PROMPT,
    )
    return agent.invoke(
        {"messages": [{"role": "user", "content": user_message}]},
        config={"recursion_limit": recursion_limit},
    )


if __name__ == "__main__":
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 3
    question = sys.argv[2] if len(sys.argv) > 2 else (
        "What is the atomic number of lawrencium? Consult the oracle."
    )
    try:
        result = run(limit, question)
        print("FINISHED")
        for m in result["messages"]:
            role = getattr(m, "type", m.__class__.__name__)
            content = getattr(m, "content", "") or ""
            print(f"[{role}] {str(content)[:200]}")
    except GraphRecursionError as exc:
        print(f"CAUGHT GraphRecursionError at recursion_limit={limit}: {exc}")
EOF
```

**Expected output.** `python -c "import looping_agent; print(looping_agent.SYSTEM_PROMPT[:40])"` prints the first few words of the system prompt. If the import fails on `langgraph.errors.GraphRecursionError` or `langgraph.prebuilt.create_react_agent`, re-verify the import paths against your pinned LangGraph version — both names have moved between 0.x releases ([LangGraph reference](https://reference.langchain.com/python/langgraph.prebuilt/chat_agent_executor/create_react_agent)). <!-- needs-research: confirm the current import paths at the date of running the lab. -->

> **What the prompt is doing.** The system prompt teaches the model to call `consult_oracle` on anything it is unsure about and to keep calling it until it gets a direct answer. The tool never gives one. The resulting loop is the smallest reproduction of the chapter-06 "the model picks the same tool again with slightly different arguments" failure.

### 5. Trip the cap at `recursion_limit=3`

```bash
python looping_agent.py 3 \
  "What is the atomic number of lawrencium? Consult the oracle." \
  | tee traces/trip-limit-3.txt
```

**Expected output.** The script prints `CAUGHT GraphRecursionError at recursion_limit=3: ...` and exits cleanly. The traceback (if your terminal shows it before the catch) names `langgraph.errors.GraphRecursionError` as the exception class.

> **Checkpoint.** If the script printed `FINISHED` instead of `CAUGHT`, the model terminated the loop on its own — most likely by refusing to call the tool a third time and emitting a direct answer. Re-run with a question the model is less confident about (change "lawrencium" to a fabricated word, e.g., `"What is the atomic number of lemniskatium?"`). If the script errors on a different exception (e.g., a provider auth or quota error), fix that before re-running — the point is to see `GraphRecursionError`, not a transport error.

### 6. Raise the cap and watch the loop keep running

The lab's second observation is that raising `recursion_limit` does not fix the loop — it only moves the failure. Re-run with a higher limit to confirm the error still fires.

```bash
python looping_agent.py 8 \
  "What is the atomic number of lemniskatium? Consult the oracle." \
  | tee traces/trip-limit-8.txt
```

**Expected output.** `CAUGHT GraphRecursionError at recursion_limit=8: ...` — the same error class, a higher super-step count, more tokens burned. Record both the exit line and the approximate cost (your provider's dashboard shows it for the current hour) in `annotations.md` at step 8.

> **What this shows.** Raising `recursion_limit` is NOT a loop fix. It is a cost delay. A specialist who "fixes" a looping agent by bumping the limit from 10 to 50 has made the failure three to five times more expensive without making it less certain. Chapter 06's "default by task shape" guidance (4-6 for a simple triage agent, 8-12 for research-and-draft, past 15 the task is probably not one step) is defensible only once this is lived.

### 7. Prove the agent *can* finish when the loop is legitimate

The third observation closes the symmetry: a tight `recursion_limit` does not prevent an agent from finishing legitimately when it needs only two or three super-steps. Re-run with a question the agent can answer *without* the oracle.

```bash
python looping_agent.py 3 \
  "What is 2 + 2? You can answer this from your own knowledge." \
  | tee traces/legitimate-finish.txt
```

**Expected output.** The script prints `FINISHED` followed by the message trace — one or two `ai` messages, zero or one `tool` call, a final direct answer. No `GraphRecursionError`.

> **What this shows.** `recursion_limit=3` is not a prohibition on tool use — it is a cap. A legitimate agent that finishes in one or two super-steps is unaffected. The step cap is the cheapest insurance against the runaway failure mode and has essentially zero downside on legitimate workloads.

### 8. Annotate the three runs

Open the three trace files and record four observations into a new file:

```bash
cat > annotations.md <<'EOF'
# GraphRecursionError — annotations

## Setup

- Provider: <openai|anthropic|azure|bedrock|vertex|other>
- Model id (`MODEL_ID` env or default): <value>
- LangGraph version (`pip show langgraph`): <value>
- LangChain version (`pip show langchain`): <value>

## Run 1 — recursion_limit=3, unanswerable question

- Exception class caught: <value from the trace>
- Approximate token spend: <from provider dashboard or an on_llm_end callback>
- One sentence: what the model did in each super-step before the cap fired.

## Run 2 — recursion_limit=8, unanswerable question

- Exception class caught: <value>
- Approximate token spend relative to Run 1: <2-3x, 4-5x, etc.>
- One sentence: did raising the cap change the failure mode, or did it only move the failure in time?

## Run 3 — recursion_limit=3, legitimate question

- Final message role (`ai` with no tool call, or `tool` followed by `ai`): <value>
- Did the tight cap interfere with a legitimate completion? yes / no
- One sentence: why a tight cap is cheap insurance on legitimate workloads.

## Reading

- Which LangGraph exception does the workflow catch, and in which branch does it route to escalation? (Chapter 06 Lever 1.)
- What default would you set `recursion_limit` to on a triage agent with one knowledge lookup plus one record read? (Chapter 06 "default by task shape".)
- If the escalation branch is NOT wired, what happens to the ticket that triggered the runaway? (Chapter 02 "Lever 3 — the termination condition".)
EOF
```

Fill in the placeholders by actually inspecting the trace files and your pinned library versions. This is the lab — not copy-paste.

**Expected output.** Your annotations file has concrete values. You can name the exception class in one sentence, you can name the per-task-shape default `recursion_limit` from chapter 06, and you can state in one sentence what happens if the workflow does not catch the exception.

### 9. Commit the captured artefacts

```bash
cd ~/desk/workflow-specialist-desk     # or wherever your desk repo lives
mkdir -p mod-107/06-bounds/lab-01
cp ~/labs/mod-107/lab-01/requirements.txt \
   ~/labs/mod-107/lab-01/looping_agent.py \
   ~/labs/mod-107/lab-01/annotations.md \
   mod-107/06-bounds/lab-01/
cp -r ~/labs/mod-107/lab-01/traces mod-107/06-bounds/lab-01/

# Confirm no keys leaked into the captured artefacts before committing:
grep -E 'sk-[A-Za-z0-9]{10,}|sk-ant-[A-Za-z0-9]{10,}' \
  mod-107/06-bounds/lab-01/* \
  mod-107/06-bounds/lab-01/traces/* || echo "clean"
```

**Expected output.** `grep` prints `clean`. If it finds anything, stop — one of the traces echoed the key into stdout (unusual, but possible on provider errors). Redact (search-and-replace with `REDACTED`) before committing.

```bash
git add mod-107/06-bounds/lab-01/
git commit -m "Capture mod-107 lab 01 recursion_limit trip artefacts"
```

**Expected output.** `git log -1 --stat` shows the committed files. No key strings in the diff.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `traces/trip-limit-3.txt` contains the string `CAUGHT GraphRecursionError at recursion_limit=3`.
- [ ] `traces/trip-limit-8.txt` contains the string `CAUGHT GraphRecursionError at recursion_limit=8`.
- [ ] `traces/legitimate-finish.txt` contains the string `FINISHED` and does NOT contain `GraphRecursionError`.
- [ ] You can name, in one sentence, which exception class the workflow catches to route to the human-escalation branch (chapter 06 Lever 1).
- [ ] You can state, in one sentence, why raising `recursion_limit` to "fix" a looping agent is a cost delay, not a loop fix.
- [ ] You can state, in one sentence, why a tight step cap is cheap insurance on legitimate workloads.
- [ ] `grep` for key prefixes against the committed files returns no match.
- [ ] `annotations.md` is committed and the placeholders are filled in with concrete values, not `<?>`.

If any check fails, re-run the step that produces it. The reading muscle this lab builds is what lets you review a `recursion_limit` setting a colleague picked without having to re-argue the bound from first principles.

## Where this lab fits

- **Feeds** chapter 02's "Lever 3 — the termination condition" — the `GraphRecursionError` the workflow catches and the escalation branch it routes to are now a lived shape, not a sentence.
- **Feeds** chapter 06's "Lever 1 — max steps" — the "default by task shape" guidance (4-6, 8-12, past 15 re-decompose) is defensible after you have seen the bound stop a loop that would otherwise burn until the host dies.
- **Does not duplicate** [exercise 02](../exercises/exercise-02-langgraph-agent-configuration-in-a-workflow-step.md), which configures a full single-agent step with a real tool list, structured output, and platform integration against one of three triage scenarios.
- **Does not duplicate** [exercise 06](../exercises/exercise-06-agent-safety-bounding-drill.md), which wires all five bounds on an already-shipped agent and proves each fires under deliberate stress. This lab is one bound, one failure mode, one afternoon.
- **Links forward to** [lab 02](lab-02-speak-mcp-to-a-filesystem-server-by-hand.md) — once the LangGraph step-cap muscle is built, the natural next question is "where do the tools come from?", which chapter 05 answers with MCP.

## Stretch (optional)

- **Add a cost cap and trip it before the step cap.** Wire the `CostCapCallback` from chapter 02 Lever 4 with a budget of (say) 2,000 tokens. On the unanswerable question with `recursion_limit=10`, does the cost cap or the step cap trip first? What is the per-super-step token cost on your pinned model? Record the two numbers in `annotations.md`.
- **Add a wall-clock timeout and trip it before either.** Wrap the `agent.ainvoke` in `asyncio.timeout(5)`. Slow the `consult_oracle` tool body with a `time.sleep(2)`. Does the timeout trip before the step cap? Chapter 06 Lever 4 is the full discipline.
- **Catch the exception in a route-to-escalation shape.** Rewrite the `__main__` block to call a `route_to_human_escalation(question, reason)` function from the `except` branch. Print what would have been escalated. This is the smallest tangible version of chapter 02's "every agent-as-step has an explicit escalation path".
- **Swap the provider.** Re-run on a second provider (OpenAI → Anthropic, or vice versa). Confirm `GraphRecursionError` fires identically — the bound is a framework concern, not a provider one.
