# Lab 02 — Speak MCP to a filesystem server by hand

**Estimated effort:** 60 minutes · **Output:** three captured MCP JSON-RPC exchanges (`initialize`, `tools/list`, `tools/call`), a tiny driver script, a short annotation note, a committed checkpoint in your desk repo

## Objective

Chapter 05 commits to a specific mental model for the specialist's MCP altitude: the host does the heavy lifting of the JSON-RPC protocol, the specialist wires the client at configuration depth, and server authorship is `agentic-ai-engineer`'s lane. Chapter 05 also names the two standard transports — stdio (local, host-spawned subprocess) and Streamable HTTP (long-lived HTTP service) — and defends per-server tool allowlisting as a governance artefact the `mod-109` review consumes. Both commitments assume you have *seen* the JSON-RPC traffic flow between a host and a server with your own eyes.

This lab builds that muscle directly: you spawn the reference `@modelcontextprotocol/server-filesystem` server as a stdio subprocess, send the three canonical MCP requests by hand through its stdin (`initialize` → `tools/list` → `tools/call` on `read_file`), capture the responses from stdout, and annotate what you see. There is no agent SDK. There is no LangChain or Semantic Kernel wrapper. Just a Python driver that writes JSON-RPC frames and reads them back.

The lab is deliberately **not** a wired-agent build. [Exercise 05](../exercises/exercise-05-mcp-client-wiring-into-an-agent-workflow.md) is the full client-configuration deliverable with two servers, an allowlist, and an agent that sources its tools from MCP. This lab stays one layer below that — the protocol surface the agent SDK would normally hide — so that the chapter-05 allowlist / transport / secrets discipline stops reading as abstract and starts reading as "these three requests, this JSON shape, that server".

## Why fire the JSON-RPC calls yourself

When the specialist's agent reaches a tool through MCP, three things happen the SDK hides: the host sends an `initialize` request declaring its capabilities, the host enumerates the server's tools via `tools/list`, and the host dispatches a specific call via `tools/call`. If the only time you have seen those requests is "the SDK calls them for you", you cannot reason about the governance artefact in a design review — you cannot defend "this server only exposes two tools" from the tools/list output, you cannot explain why the allowlist is a *client-side* filter rather than a server-side one, and you cannot distinguish "the server does not expose `write_file`" from "the agent's allowlist filtered `write_file` out". Firing the three requests once through stdin gives you the vocabulary chapter 05's "What MCP is at the specialist's altitude" and "The per-server tool allowlist" paragraphs both assume.

## Prerequisites

- **Python 3.11+** on `PATH`. The driver uses `subprocess.Popen`, `json`, and `sys` from the stdlib — no third-party packages required.
- **Node.js** with `npx` available (`npx --version` returns a value — any reasonably current release is fine). The reference filesystem server is a Node package the lab launches via `npx`.
- Chapter 05 read at least once — specifically the "What MCP is at the specialist's altitude" and "The per-server tool allowlist" sections.
- A desk repo you can commit to.

**Cost note.** Zero spend. The lab never contacts a model-provider API; it only talks to a local subprocess.

## Steps

### 1. Pick a working directory and a sandbox corpus

The filesystem server mounts a single directory read-only (or read-write, depending on how you launch it). Keep the sandbox small and inside the lab working directory so the server has nothing dangerous to touch.

```bash
mkdir -p ~/labs/mod-107/lab-02/{sandbox,captures}
cd ~/labs/mod-107/lab-02

cat > sandbox/pto-policy.md <<'EOF'
# PTO policy (fixture)

Employees may claim meal expenses on domestic trips, capped at seventy-five
dollars per day. Expense reports must be submitted within thirty days of the
trip's end date.
EOF

cat > sandbox/runbook-db-rotation.md <<'EOF'
# Database credential rotation runbook (fixture)

Rotate production database credentials every ninety days. Follow the five-step
procedure in the on-call wiki.
EOF
```

**Expected output.** `ls sandbox/` lists two markdown files. Both are a few lines long. The point is to have *something* for `read_file` to return — not to build a realistic corpus.

### 2. Launch the reference MCP filesystem server by hand

The `@modelcontextprotocol/server-filesystem` package is the reference server for exposing a local directory over MCP. For this lab you will NOT launch it as a long-running child of a host like Claude Desktop — you will launch it from a Python driver as a `subprocess.Popen` child whose `stdin` and `stdout` you control directly.

First, confirm the package can be fetched. (`npx -y` installs on demand; no manual install step is needed.)

```bash
npx -y @modelcontextprotocol/server-filesystem --help 2>&1 | head -20 || true
```

**Expected output.** A usage line that mentions `server-filesystem` and a list of directory arguments. If `npx` cannot resolve the package, re-verify its current name against the [MCP servers repository](https://github.com/modelcontextprotocol/servers) — reference-server names have moved between revisions. <!-- needs-research: confirm the current `@modelcontextprotocol/server-filesystem` package name and CLI shape at the date of running the lab. -->

### 3. Author a 40-line Python driver that speaks JSON-RPC over stdio

The driver is deliberately minimal: one `Popen` that pipes stdin and stdout, one `send()` function that writes a JSON frame plus a newline, one `recv()` function that reads a line and parses it as JSON. No framing libraries, no SDK.

```bash
cat > mcp_driver.py <<'EOF'
"""Minimal MCP stdio driver.

Spawns the reference filesystem server as a subprocess, sends three canonical
JSON-RPC requests by hand, and prints every request / response for capture.

Line-delimited JSON over stdio is the shape the reference Node servers accept
on launch; the current spec's stdio binding is one JSON-RPC message per line
plus a newline. Re-verify framing against the pinned spec revision if this
stops working against a future server release.
"""
# <!-- needs-research: confirm the current stdio message framing (line-delimited
#      vs Content-Length-headered) against the pinned MCP spec revision. -->
import json
import os
import subprocess
import sys


SANDBOX = os.path.join(os.path.dirname(os.path.abspath(__file__)), "sandbox")


def main() -> None:
    proc = subprocess.Popen(
        ["npx", "-y", "@modelcontextprotocol/server-filesystem", SANDBOX],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
        text=True,
        bufsize=1,
    )

    def send(payload: dict) -> None:
        line = json.dumps(payload)
        print(f">>> {line}")
        proc.stdin.write(line + "\n")
        proc.stdin.flush()

    def recv() -> dict:
        line = proc.stdout.readline()
        print(f"<<< {line.rstrip()}")
        return json.loads(line)

    # Request 1 — initialize. Declares the host's protocol version and
    # capabilities. The server responds with its own.
    send({
        "jsonrpc": "2.0",
        "id": 1,
        "method": "initialize",
        "params": {
            "protocolVersion": "2025-06-18",
            "clientInfo": {"name": "mod-107-lab-02-driver", "version": "0.1"},
            "capabilities": {},
        },
    })
    recv()

    # The spec requires a notification after initialize completes. Notifications
    # carry no `id` and the server returns nothing for them.
    send({"jsonrpc": "2.0", "method": "notifications/initialized"})

    # Request 2 — tools/list. Enumerates the server's tools.
    send({"jsonrpc": "2.0", "id": 2, "method": "tools/list"})
    recv()

    # Request 3 — tools/call on `read_file` against one of the sandbox files.
    # The current server exposes `read_text_file` and/or `read_file`; re-verify
    # the tool name against the tools/list response above if the call fails.
    send({
        "jsonrpc": "2.0",
        "id": 3,
        "method": "tools/call",
        "params": {
            "name": "read_text_file",
            "arguments": {"path": os.path.join(SANDBOX, "pto-policy.md")},
        },
    })
    recv()

    proc.stdin.close()
    proc.terminate()
    try:
        proc.wait(timeout=5)
    except subprocess.TimeoutExpired:
        proc.kill()


if __name__ == "__main__":
    main()
EOF
```

**Expected output.** `python3 -c "import mcp_driver; print(mcp_driver.SANDBOX)"` prints the absolute path to your sandbox directory. If the module fails to import, there is a syntax error — fix it before continuing.

### 4. Fire the three requests and capture the exchange

```bash
python3 mcp_driver.py 2>captures/stderr.log | tee captures/exchange.txt
```

**Expected output.** `captures/exchange.txt` contains three `>>>` request lines and three `<<<` response lines (the second `send` is a notification, so there is no response to read for it). Each `<<<` line is a single-line JSON blob. The three responses are, in order:

- The `initialize` response — a JSON object with `result.protocolVersion`, `result.serverInfo` (name and version), and `result.capabilities`. The server tells you which protocol revision it accepts.
- The `tools/list` response — a JSON object with `result.tools` as an array. Each entry has `name`, `description`, and `inputSchema`. **This is the capability surface chapter 05's allowlist is a filter against.**
- The `tools/call` response — a JSON object with `result.content` (an array of content parts; the first is a `{"type": "text", "text": ...}` whose text is the contents of `pto-policy.md`).

> **Checkpoint.** If the `tools/call` response is an error, inspect the `tools/list` response for the exact tool name the server exposes on your pinned release — it may be `read_file`, `read_text_file`, or something newer. Update the `"name"` in Request 3 of `mcp_driver.py` and re-run. The point of this check is the lab's thesis: the allowlist is a filter against *what the server actually exposes*, not against a name you memorised.

### 5. Count the tools and read the capability surface

Pipe the `tools/list` response through `jq` (or any JSON tool — stdlib `python3 -m json.tool` works too) to see the surface the server exposes.

```bash
grep '^<<<' captures/exchange.txt \
  | sed -n '2p' \
  | sed 's/^<<< //' \
  | python3 -c "import json,sys; d=json.load(sys.stdin); print('tools exposed:', len(d['result']['tools'])); [print('-', t['name'], '—', t['description'][:60]) for t in d['result']['tools']]" \
  | tee captures/tool-surface.txt
```

**Expected output.** A count of tools plus one line per tool (`- tool_name — short description`). The reference filesystem server currently exposes somewhere between half a dozen and a dozen tools covering read and write access to the mounted directory. Expect to see read-shaped tools (`read_text_file`, `list_directory`, `search_files`) alongside write-shaped tools (`write_file`, `edit_file`, `move_file`, `create_directory`). <!-- needs-research: confirm the exact current tool roster at the date of running the lab — reference servers add and rename tools. -->

> **What the capability surface tells you.** Chapter 05 pins the "read-only by default" allowlist discipline. Looking at the tools/list output, you can now point at which specific tool names a workflow allowlist would *permit* (the read-shaped ones) and which it would *deny* (every write-shaped one) in one glance. "The allowlist is a governance artefact" stops being a slogan.

### 6. Author the governance-shape allowlist

Commit the allowlist next to the driver. Do not deploy the driver with the allowlist unapplied — in a real workflow the host's client filters the tools *before* handing them to the agent (chapter 05 "The agent's tool list, sourced from MCP"). Here the allowlist is the governance artefact; chapter 05 is explicit that the `mod-109` review reads this file.

```bash
cat > allowlist.json <<'EOF'
{
  "mod-107-lab-02-filesystem": {
    "server_command": "npx -y @modelcontextprotocol/server-filesystem <SANDBOX>",
    "transport": "stdio",
    "allowed_tools": [
      "read_text_file",
      "list_directory"
    ],
    "denied_tools": [
      "write_file",
      "edit_file",
      "move_file",
      "create_directory",
      "directory_tree"
    ],
    "rationale": "Lab fixture. Read-only exposure of a local markdown sandbox. Write tools denied so an accidentally mis-prompted agent cannot modify the fixture; directory_tree denied as a low-value surface expansion. Updates to the allowed set require a design-review note referencing mod-109."
  }
}
EOF
```

Then open `allowlist.json` and reconcile it against your actual `captures/tool-surface.txt`:

- If a tool appears in `captures/tool-surface.txt` but not in `allowed_tools` or `denied_tools`, add it to `denied_tools` with a rationale. The allowlist should be *exhaustive* against the server's current surface — an unlisted tool is a governance gap.
- If a tool appears in `allowed_tools` or `denied_tools` but NOT in `captures/tool-surface.txt`, remove it. The allowlist should be *faithful* to the server's current surface — a phantom entry is a stale artefact.

**Expected output.** `allowlist.json` names every tool from `captures/tool-surface.txt` in exactly one of `allowed_tools` or `denied_tools`. The `rationale` field is a sentence a `mod-109` reviewer could read without opening `captures/`.

### 7. Annotate the three exchanges

Open `captures/exchange.txt`, `captures/tool-surface.txt`, and `allowlist.json` and record four observations into a new file:

```bash
cat > annotations.md <<'EOF'
# MCP stdio — annotations

## Setup

- Node.js version (`node --version`): <value>
- `npx` version (`npx --version`): <value>
- Filesystem server package: `@modelcontextprotocol/server-filesystem`
- Server protocol version returned in `initialize.result.protocolVersion`: <value>
- Server name + version returned in `initialize.result.serverInfo`: <value>

## Three requests

- `initialize` — what did the host declare in `params.capabilities`, and what did the server declare in `result.capabilities`? One sentence.
- `tools/list` — how many tools did the server expose? Name three read-shaped and three write-shaped.
- `tools/call` — did the `result.content` array contain the text of `pto-policy.md`? (yes / no)

## Reading

- Chapter 05 says the allowlist is a *client-side* filter. Based on what you saw in `tools/list`, why is the filter client-side rather than server-side? One sentence.
- If a `mod-109` reviewer asked "what can this agent do to the sandbox directory?", which single file would you hand them to answer, and why that one? (Chapter 05 "The per-server tool allowlist".)
- If the server's next release adds a `delete_file` tool and your allowlist does not mention it, what is the status of your allowlist as a governance artefact? One sentence.
- Chapter 05 says stdio does NOT scale to shared production because the server's lifecycle is tied to the host's. Point at one line in `mcp_driver.py` that demonstrates this literally.
EOF
```

Fill in the placeholders by actually inspecting the capture files. This is the lab — not copy-paste.

**Expected output.** Your annotations file has concrete values. You can name the server's protocol version, state in one sentence why the allowlist is client-side, point at the specific `mcp_driver.py` line that ties the server's life to the host's (the `Popen` plus `terminate` / `kill`), and name the file a `mod-109` reviewer would ask for.

### 8. Commit the captured artefacts

```bash
cd ~/desk/workflow-specialist-desk     # or wherever your desk repo lives
mkdir -p mod-107/05-mcp/lab-02
cp ~/labs/mod-107/lab-02/mcp_driver.py \
   ~/labs/mod-107/lab-02/allowlist.json \
   ~/labs/mod-107/lab-02/annotations.md \
   mod-107/05-mcp/lab-02/
cp -r ~/labs/mod-107/lab-02/sandbox mod-107/05-mcp/lab-02/
cp -r ~/labs/mod-107/lab-02/captures mod-107/05-mcp/lab-02/

# No real secrets should exist in this lab (no provider keys were used),
# but confirm nothing surprising slipped in:
grep -E 'Bearer [A-Za-z0-9._-]{10,}|sk-[A-Za-z0-9]{10,}|ghp_[A-Za-z0-9]{10,}' \
  mod-107/05-mcp/lab-02/* \
  mod-107/05-mcp/lab-02/captures/* || echo "clean"
```

**Expected output.** `grep` prints `clean`. The lab is built so no secret ever enters the sandbox; if the grep finds anything, stop and inspect the hit before committing.

```bash
git add mod-107/05-mcp/lab-02/
git commit -m "Capture mod-107 lab 02 MCP stdio hand-exchange artefacts"
```

**Expected output.** `git log -1 --stat` shows the committed files. The JSON-RPC exchange is in the repo verbatim.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] `captures/exchange.txt` contains the three `>>>` requests and three `<<<` responses for `initialize`, `tools/list`, and `tools/call`.
- [ ] `captures/tool-surface.txt` lists the exact tool names the server currently exposes (a `tools/list`-derived inventory, not something you memorised).
- [ ] `allowlist.json` names every tool from `captures/tool-surface.txt` in exactly one of `allowed_tools` or `denied_tools`.
- [ ] You can state, in one sentence, why the allowlist is a *client-side* filter rather than a server-side one (chapter 05).
- [ ] You can state, in one sentence, why `stdio` is right for developer-local prototyping but does NOT scale to shared production (chapter 05).
- [ ] You can state, in one sentence, which file a `mod-109` reviewer would ask for to answer "what can this agent do to the sandbox?".
- [ ] `grep` for key prefixes against the committed files returns no match.
- [ ] `annotations.md` is committed and the placeholders are filled in with concrete values, not `<?>`.

If any check fails, re-run the step that produces it. The reading muscle this lab builds is what lets you review an MCP client-config PR a colleague opened without having to re-derive the three-request handshake from first principles.

## Where this lab fits

- **Feeds** chapter 05's "What MCP is at the specialist's altitude" — the host, client, server, tool, and resource vocabulary is concrete after you have seen the `initialize` + `tools/list` + `tools/call` sequence on the wire.
- **Feeds** chapter 05's "The per-server tool allowlist" — the allowlist is no longer a slogan; it is the file that answers the `mod-109` reviewer's question against the specific tools/list surface.
- **Feeds** chapter 05's "Deployment surface — stdio vs. streamable HTTP" — the `Popen` + `terminate` line in `mcp_driver.py` is the literal shape of "the server's lifecycle is tied to the host's".
- **Does not duplicate** [exercise 05](../exercises/exercise-05-mcp-client-wiring-into-an-agent-workflow.md), which wires two MCP servers into an agent host, sources the agent's tool list from MCP, and ships the governance memo and smoke-test logs. This lab stays one layer below: no agent, no SDK, just protocol.
- **Links back to** [lab 01](lab-01-trip-graph-recursion-error-on-a-looping-langgraph-agent.md) — where the LangGraph lab shows a bound stopping a loop, this lab shows a protocol surface the allowlist bounds.

## Stretch (optional)

- **Call a *denied* tool anyway.** Modify Request 3 to call `write_file` (which the server exposes but your `allowlist.json` denies). Observe that the server happily answers — the allowlist is a client-side filter, and the server does NOT enforce it. This is the chapter-05 "read-only by default at the client; the server offers what it offers" observation made tangible. Record the response in `annotations.md` and name which layer would have stopped the call if the driver were a real host.
- **Add a resources exchange.** Send a fourth request — `resources/list` — and capture the response. If the server exposes resources at all, you now have the complete chapter-05 "tools, resources, prompts" trilogy on one capture. If it does not, record that absence and name why: not every server exposes every capability kind.
- **Swap in a second server.** Repeat the exchange against a different reference server (`@modelcontextprotocol/server-everything`, `@modelcontextprotocol/server-sequential-thinking`, or your organisation's internal server if one is published). Compare the two `tools/list` capability surfaces. Build a two-server allowlist. This is the smallest tangible step toward [exercise 05](../exercises/exercise-05-mcp-client-wiring-into-an-agent-workflow.md) without wiring an agent. <!-- needs-research: confirm the current roster of reference servers at the date of running the lab. -->
- **Reach the same server over Streamable HTTP.** If the server supports `--transport http` or your organisation runs a Streamable HTTP MCP server, repeat `initialize` → `tools/list` → `tools/call` with `curl` instead of `subprocess.Popen`. Observe that the *protocol* is identical and only the *transport* changed. Chapter 05's "stdio vs streamable HTTP" distinction is operational, not semantic.
