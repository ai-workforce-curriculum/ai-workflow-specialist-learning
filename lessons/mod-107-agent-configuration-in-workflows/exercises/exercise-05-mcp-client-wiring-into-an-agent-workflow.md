# Exercise 05: MCP client wiring into an agent workflow

*__Estimated effort:__ 2 hours · __Output:__ host configuration, per-server allowlist, agent reach-back via MCP, governance-shaped commit*

## Objective

Wire two MCP servers into an agent host at the client-configuration depth from chapter 05, add an explicit per-server allowlist, and have an agent reach a tool through the MCP surface rather than through a hand-rolled framework-native wrapper. The deliverable is NOT a new MCP server; it is the client-side artefacts the specialist owns, committed as a governance-reviewable bundle.

Solutions for this exercise live in the paired `ai-workflow-specialist-solutions` repository; do not look at them until your own artefacts are committed.

## Prerequisites

- Completed [chapter 05](../05-mcp-client-wiring.md) and chapter 02 (for the single-agent baseline that will now source its tools from MCP).
- An MCP host you can configure locally. Claude Desktop is the simplest; other hosts listed on the [MCP home page](https://modelcontextprotocol.io/) (Cursor, Visual Studio Code, ChatGPT, and others) are acceptable alternatives — check the current roster before starting. For the "agent-side" wiring you also need a Python environment that can import an MCP client adapter for your chosen agent framework (LangChain / LangGraph, Semantic Kernel, CrewAI, or AutoGen); confirm the current adapter package for your framework against its own documentation before pinning.
- Docker (for running one of the reference MCP servers as a container) and Node.js (for `npx`-launched servers).
- A read-only API token for a system you can safely let an MCP server call. GitHub PAT with `public_repo` read-only scope is the easiest; alternatives are a Linear read-only token, a Notion internal integration with read-only scope, or a read-only Slack token. NEVER use a write-scope token for this exercise.

## Scenario

Wire two MCP servers into your host and an agent:

- **Server 1 — Filesystem server** (`@modelcontextprotocol/server-filesystem`). Mounted read-only on a sandbox directory you commit as part of the exercise. The directory contains a small knowledge corpus (five to ten markdown files on a topic you pick — your team's playbook, a project glossary, a few runbooks).
- **Server 2 — An external SaaS server of your choice.** The GitHub MCP server (`ghcr.io/github/github-mcp-server`) is the default; substitute Linear, Notion, Slack, or a managed MCP server your organisation offers if GitHub is not applicable. Vendor- and community-published MCP servers per SaaS appear, move, and are deprecated frequently — verify the current recommended server for your SaaS against its own documentation (and against the [`modelcontextprotocol/servers`](https://github.com/modelcontextprotocol/servers) catalogue, whose reference set is smaller than it once was) before you commit to one.

The agent uses tools from BOTH servers. The task for the agent is modest: "given a question, decide whether to read a local playbook (filesystem server) or to search the external system (SaaS server), answer with citations". Keep the task bounded; the point is the wiring, not the task.

## Deliverables

All deliverables live under `exercise-05/` in your exercise repo.

- `host-config/claude_desktop_config.json` (or your host's equivalent config file) — the server-connection config. Claude Desktop currently reads `claude_desktop_config.json` from a per-OS user-config path (see the [MCP user quickstart](https://modelcontextprotocol.io/quickstart/user)); other hosts use their own files. If the config lives outside the repo on your host, commit a *copy* with secrets stripped and a `host-config/README.md` explaining where the real file lives on your machine.
- `sandbox/` — the read-only knowledge directory the filesystem server mounts. Commit the content.
- `allowlist.json` — your per-server tool allowlist. Both servers represented, with explicit `allowed` and `denied` lists. The structure is specialist-authored: the [MCP specification](https://modelcontextprotocol.io/specification/) delegates consent, authorization, and tool-selection enforcement to the host rather than standardising an allowlist file format. Document your shape in the file's header.
- `agent/` — the agent that sources its tools from MCP. `agent.py`, `requirements.txt`, the RTCCF prompt. Reuse the chapter-02 configuration shape.
- `smoke-tests/` — four to six test inputs with the agent's structured outputs, plus a `which-server-called.md` log showing which server's tool each run exercised.
- `governance-memo.md` — the memo that answers "what can this agent do?". Shape below.
- `README.md` — the defence memo. Shape below.
- `.env.example` — the env vars for the server tokens. NEVER commit the real tokens; a reviewer will grep.

## The governance memo shape

`governance-memo.md` is the artefact `mod-109` will consume. It is NOT a tutorial for other specialists; it is a one-page answer to "what can this agent do to our systems". Structure:

- **The agent's identity.** Which model, which environment, which workflow it sits in.
- **Server 1 — filesystem.** What directory is mounted. Read-only or read-write (always read-only in this exercise). Whose data is in the directory. Any PII? Any customer data? If uncertain, name the uncertainty.
- **Server 2 — SaaS.** Which SaaS, which scopes on the token, which tools from the server allowed, which denied. Name the account the token belongs to.
- **Blast radius.** Worst-case, if the agent chose every tool in the allowlist maximally, what could change in the external systems? For this exercise the answer should be "nothing; both servers are read-only".
- **Residual risks.** What is NOT in the allowlist that a reviewer should still worry about (e.g., the SaaS server could expose more data than needed on a tool call the specialist did not anticipate; name this plainly).
- **Audit trail.** Where does the trace of each tool call go today? If "only to local logs", name the signal to the platform team.

## The defence memo shape

`README.md` is the engineering handover. Structure:

- **Paragraph 1 — the scenario and the two servers.**
- **Paragraph 2 — the host configuration.** Which host, which transport per server, how secrets reach the server, where the config lives.
- **Paragraph 3 — the allowlist.** What's permitted on each server, what's denied, and the reasoning per server.
- **Paragraph 4 — the agent's tool list.** How many tools total, how many from each server, how many framework-native (ideally zero on this exercise).
- **Paragraph 5 — the handoff signals.** What would trigger `agentic-ai-engineer` (a server author request) and `agent-platform-engineer` (a shared MCP fleet request).

## Steps

1. **Install and verify the filesystem server** by running it standalone in a terminal and confirming the host connects. The Claude Desktop logs are the fastest way to see the client handshake.
2. **Wire the SaaS server.** Mint the read-only token, add it to the host config via env-var substitution, and confirm the host sees the server.
3. **Author the allowlist.** Walk the two servers' tool catalogues and pick which tools the agent actually needs. Default to the smallest list. Commit the file BEFORE the agent is built; the allowlist is the governance artefact, not an afterthought.
4. **Build the agent.** Reuse the chapter-02 shape. Pass the MCP-imported tools (filtered against the allowlist) plus the RTCCF prompt into `create_react_agent` (or the SK / Crew / AutoGen equivalent). The agent should have zero framework-native tools; everything comes from MCP.
5. **Run four to six smoke tests.** At least one input should exercise each server's tools; log which one in `which-server-called.md`.
6. **Write `governance-memo.md`** and `README.md`.
7. **Verify the secret discipline.** Grep the entire repo for your tokens. Grep for `.env` without `.example`. There should be no hit.
8. **Commit the lot** and tag the commit `mod-107-ex-05` or equivalent.

## Acceptance criteria

- The host configuration connects to both servers from a cold start (host restart, `npx` / Docker pulls, agent launch).
- The allowlist is non-empty, explicit about `allowed` and `denied`, and committed before the agent code (check the git log).
- The agent's tool list is sourced from MCP imports filtered against the allowlist. If the agent has a framework-native tool, document WHY in the memo (an acceptable reason is "the organisation does not yet have an MCP server for this capability"; an unacceptable reason is "I didn't get to the MCP wiring").
- `smoke-tests/which-server-called.md` shows both servers were reached in at least one test each.
- `governance-memo.md` can be read in under three minutes and answers "what can this agent do" without further questions.
- No secrets committed. The env-var substitution in the host config file references `${env:...}` or equivalent; the real token is in the OS keychain or an uncommitted `.env`.

## What good looks like

- The allowlist file reads like a security policy, not like a developer's working notes. A compliance reviewer with no agent context should be able to read it.
- The smoke tests include at least one input the agent CANNOT fulfil (out-of-scope for both servers). The agent escalates cleanly; the trace shows it did not try to work around the allowlist.
- The governance memo flags at least one honest residual risk. If the memo says "no risks", you have not thought hard enough about what the SaaS server's read-only tools actually return.
- Switching between hosts (Claude Desktop → Cursor → VS Code) should require only re-writing the config file; the allowlist and the agent code do not change.

## Stretch goals

- **Swap stdio for streamable HTTP.** Run one of the servers as a long-lived streamable-HTTP service (locally for the exercise; `agent-platform-engineer` runs it in production) and switch the host config to the URL transport. Note the operational delta.
- **Author a second allowlist for a hypothetical write-scope token.** Walk through which tools you would promote from denied to allowed, which constraints you would add, and where the decision should route (`mod-109`'s guardrails module). Do NOT actually switch to a write-scope token for this exercise.
- **Draft the signal to the platform team.** If the organisation had three workflows reaching the same two servers on three laptops, what is the two-paragraph memo to `agent-platform-engineer` asking for a shared fleet?
