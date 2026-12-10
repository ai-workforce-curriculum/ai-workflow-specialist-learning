# Wiring MCP servers into an agent workflow — client-side configuration

Chapters 02 through 04 configured agents whose tool lists were authored inside the workflow project — a Python function decorated with `@tool`, a Power Automate flow attached as an action, a CrewAI tool wrapping a service. That shape works, and it is the right default for an agent-as-step. It does, however, create a problem the moment the organisation stands up a second, third, and fourth agent: every agent carries its own hand-rolled wrappers over the same underlying services. The wrappers drift. The permission surface fragments. The auditor's question "what can this agent do to SharePoint?" turns into six separate conversations.

The Model Context Protocol (MCP) is the industry's answer to that fragmentation. It is an open protocol — originally proposed by Anthropic in November 2024 and now implemented by many hosts and server authors — that defines a standard interface between an agent "host" and a "server" providing tools, resources, and prompts ([MCP specification](https://modelcontextprotocol.io/specification); current revision 2026-07-28). An official server registry is maintained at [registry.modelcontextprotocol.io](https://registry.modelcontextprotocol.io/). The specialist's job in this chapter is to *wire MCP clients* (the thin per-server adapter inside a host) to *existing MCP servers* (the catalogue the organisation and the open-source ecosystem have stood up). Authoring an MCP server is `agentic-ai-engineer` territory; operating a fleet of servers is `agent-platform-engineer` territory. Chapter 07 is explicit.

## What MCP is at the specialist's altitude

MCP is a JSON-RPC protocol a host application speaks to a server that provides capabilities. The specialist does not have to implement the protocol to configure it; the host application does the heavy lifting. The vocabulary the specialist needs is small.

- **Host.** The application an agent runs inside. Claude Desktop, ChatGPT, VS Code with GitHub Copilot's MCP integration, Cursor, and a growing roster of agent runtimes and IDEs are hosts ([MCP clients list](https://modelcontextprotocol.io/clients)). A workflow node that instantiates an agent SDK with MCP support (LangGraph's MCP client, Semantic Kernel's MCP plugin, the official Python / TypeScript SDK clients) is also a host.
- **Client.** The in-process adapter inside the host that holds the connection to one server. A host has one client per connected server.
- **Server.** The process that provides the capabilities. Can run locally as a subprocess over stdio (the simpler default for developer-local use) or over the network via the Streamable HTTP transport (the shape used for shared / remote servers). The current spec defines exactly these two standard bindings; the earlier HTTP+SSE transport was superseded by Streamable HTTP in the 2025-03-26 revision ([MCP transports](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports)).
- **Tools.** Executable functions the server exposes. An agent calls `search_github_issues` and the host routes the call via the MCP client to the server, which executes the function and streams the result back.
- **Resources.** Read-only data the server exposes (files, records, documents). The host surfaces them to the agent as context. The specialist can think of a resource as a typed, server-provided document.
- **Prompts.** Server-provided prompt templates the host can insert into the agent's conversation. A server for a specialised domain can ship canonical prompts the specialist does not have to re-author.

The specialist's working mental model: MCP is how an agent reaches a growing catalogue of tools, documents, and prompts through one standard interface, so the organisation can (eventually) answer "what can this agent do" from a single surface rather than from six separate codebases.

## Why the specialist cares — the three failure modes MCP prevents

The failure modes the chapter-01 framing warned about compound hardest on the tool surface. MCP is the primitive that structurally addresses them.

- **Tool drift across workflows.** Without MCP, every workflow ships its own `search_knowledge_base` wrapper. Over time they diverge — different auth paths, different pagination, different result shape. With MCP, the knowledge base's MCP server is the single implementation; every workflow's agent reaches it the same way.
- **Permission surface fragmentation.** Without MCP, the compliance team has to audit six workflows to answer "what SharePoint content can agents reach?". With MCP, the SharePoint server's capability surface is the auditable artefact; the permission question shifts from "across workflows" to "which workflows connect to this server, and what is their allowlist".
- **Vendor lock-in on the agent SDK.** Without MCP, re-platforming from LangGraph to Semantic Kernel means rewriting every tool wrapper. With MCP, the server is agnostic to the host; re-platforming is a client-configuration change, not a tool rewrite.

Each benefit is latent until the organisation has more than one agent. For the specialist's first agent, MCP is optional overhead. By the third agent, it is the default.

## The specialist's configuration surface

MCP wiring lives in three artefacts the specialist owns.

### 1. The host's server-connection configuration

Every host has a configuration file that lists the servers to connect to. For a developer-local Claude Desktop setup, that file is `claude_desktop_config.json`. For an orchestration-platform agent node, it is a platform-specific config (an environment variable, a JSON blob attached to the node, or a secrets-backed binding). The shape is always the same: a dictionary mapping a server name to the command (for stdio) or URL (for streamable HTTP) plus environment variables.

```jsonc
// Illustrative claude_desktop_config.json. Verify exact path and schema
// against the current Claude Desktop documentation before copying.
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/specialist/workflows/mod-107-ex-05/shared"
      ]
    },
    "github": {
      "command": "docker",
      "args": ["run", "-i", "--rm",
               "-e", "GITHUB_PERSONAL_ACCESS_TOKEN",
               "ghcr.io/github/github-mcp-server"],
      "env": { "GITHUB_PERSONAL_ACCESS_TOKEN": "${env:GH_WORKFLOW_PAT}" }
    },
    "org-knowledge-base": {
      "url": "https://mcp.example-corp.internal/kb",
      "transport": "streamable-http",
      "env": { "MCP_AUTH_TOKEN": "${env:KB_MCP_TOKEN}" }
    }
  }
}
```

Claude Desktop currently uses `claude_desktop_config.json` with an `mcpServers` dict and `command` / `args` / `env` fields for local stdio servers ([Claude Desktop setup](https://modelcontextprotocol.io/quickstart/user)); remote-server wiring on Claude Desktop lives in the Connectors UI, not this file. Cursor, VS Code, and other hosts each define their own file name and schema — confirm against the host's own docs before copying.

What the specialist defends per server entry:

- **Which servers are on the list.** The default should be a small list: one for the knowledge base, one for the ticketing system, maybe a filesystem server for a scratch directory, and the official-vendor server for whichever enterprise SaaS the workflow talks to. A sprawling server list recreates the tool-drift problem MCP was meant to solve.
- **Which transport.** Stdio for local servers the host spawns. Streamable HTTP for remote servers hosted by the organisation or a vendor. A specialist defaults to stdio for developer prototypes and to Streamable HTTP for anything production — these are the two standard transports defined in the [current MCP spec](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports).
- **How secrets reach the server.** Never in-line. The environment-variable substitution syntax above (`${env:...}`) is the discipline; the actual token lives in the host's secret store. If the host does not support env-var substitution, the specialist files a platform signal rather than hard-coding.

### 2. The per-server tool allowlist

Most hosts expose a capability to permit some tools from a server and deny others. The specialist uses this rather than trusting the server's full surface. Two practical disciplines:

- **Read-only by default.** When a server provides both read and write tools, start with read-only in the allowlist. Promote write tools to the allowlist explicitly, per use case, with the stakeholder's acknowledgement. The GitHub server's `search_issues` is a safe default; `create_issue` and `merge_pull_request` are not.
- **The allowlist is a governance artefact.** Commit it next to the workflow code. The `mod-109` governance review reads this file to answer "what can this agent do". If the allowlist is implicit (the agent has access to every tool the connected servers expose), the governance review has to audit the server catalogues; the specialist has pushed the governance cost onto the compliance team.

The per-tool allowlist surface is still fragmented across hosts. Cursor exposes an explicit `mcpAllowlist` file of `server:tool` entries ([Cursor MCP docs](https://cursor.com/docs/context/mcp)); VS Code with Copilot supports per-server trust at install time plus enterprise-wide `allowedMcpServers` / `deniedMcpServers` in managed settings ([VS Code MCP servers](https://code.visualstudio.com/docs/copilot/chat/mcp-servers)); Claude Desktop currently relies on per-call approval UI rather than a file-based allowlist, so a wrapper around the client is still the specialist's lever there. Agent-SDK MCP clients (LangGraph, SK) allowlist in code — see the next sub-section.

### 3. The agent's tool list, sourced from MCP

Inside the agent configuration (chapter 02's LangGraph, chapter 03's SK or Copilot Studio, chapter 04's CrewAI / AutoGen), the tool list is now a union of the framework-native tools and the tools imported from MCP servers. Every modern agent framework ships an MCP client adapter.

```python
# Illustrative LangGraph wiring. Re-verify the MCP client package name and
# API against the pinned framework release.
from langchain_mcp_adapters.client import MultiServerMCPClient
from langgraph.prebuilt import create_react_agent
from langchain.chat_models import init_chat_model

mcp_client = MultiServerMCPClient({
    "filesystem": {"command": "npx",
                   "args": ["-y", "@modelcontextprotocol/server-filesystem", "/data"],
                   "transport": "stdio"},
    "org-knowledge-base": {"url": "https://mcp.example-corp.internal/kb",
                           "transport": "streamable_http",
                           "headers": {"Authorization": f"Bearer {KB_TOKEN}"}},
})

mcp_tools = await mcp_client.get_tools()
# Optional allowlist filter — the specialist's responsibility.
allowed_names = {"read_file", "search_knowledge_base"}
mcp_tools = [t for t in mcp_tools if t.name in allowed_names]

agent = create_react_agent(
    model=init_chat_model("openai:gpt-4o-mini", temperature=0),
    tools=mcp_tools + [local_framework_tool],
    prompt=system_prompt,
    response_format=TriageDecision,
)
```

The `langchain-mcp-adapters` package shown above was [archived on 2026-09-17](https://github.com/langchain-ai/langchain-mcp-adapters); MCP support has moved into core LangChain under the `langchain.mcp` namespace (install via the `langchain[mcp]` extra). The legacy `MultiServerMCPClient.get_tools()` shape still works for projects that have not migrated; new projects should pin against the in-tree API and re-verify transport names (`stdio`, `streamable_http`, `sse`) against the current release.

The disciplines from chapter 02 — minimal list, typed, well-documented — carry over. MCP does not change the hygiene; it changes where the tool comes from.

## Deployment surface — stdio vs. streamable HTTP, local vs. shared

The specialist's two deployment choices on MCP:

- **Stdio local.** The host spawns the server as a subprocess on the host's machine; communication is over stdin / stdout. Right for developer-local prototyping, right for servers that need host-local resources (a filesystem server, a developer-local database). Does NOT scale to shared production use because the server's lifecycle is tied to the host's.
- **Streamable HTTP remote.** The server runs as a long-lived HTTP service accepting MCP requests over the Streamable HTTP transport (the official spec name since the [2025-03-26 revision](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports), which replaced the earlier HTTP+SSE transport). Right for shared production servers — one server instance, many hosts (many agents) connecting to it. Gets observability, authentication, rate-limiting, and governance from standard web infrastructure.

The specialist's default: stdio for the first agent on a developer's machine; streamable HTTP for anything that ships. The operational surface of running a streamable-HTTP MCP server fleet (TLS, auth, scaling, observability) is `agent-platform-engineer`'s lane. The specialist's job is to consume the servers the platform team runs, not to run them.

## A specialist-shaped example — the HR triage agent, over MCP

Return to the HR triage agent from chapter 02. Re-wire the same workflow on MCP.

- **Servers connected:** `org-knowledge-base` (the organisation's internal MCP server over streamable HTTP, wrapping the SharePoint / vector-store surface from `mod-106`) and `servicenow` (a managed MCP server for the ticketing system).
- **Allowlist:** from `org-knowledge-base`, permit `search_knowledge_base` and `get_document_by_url`; deny the server's write surface. From `servicenow`, permit `create_hr_ticket`; deny every other tool (prevents the agent from changing tickets it did not open).
- **Agent tool list:** `[search_knowledge_base, get_document_by_url, create_hr_ticket]`. Four tools in the LangGraph version, now three sourced from MCP plus zero framework-native. The chapter 02 hygiene (minimal, typed, well-documented) is preserved.
- **Governance artefact:** the allowlist JSON committed next to the workflow code.
- **Transport and secrets:** streamable HTTP; `KB_TOKEN` and `SNOW_TOKEN` loaded from the orchestration platform's secret store, not from the repo.

The workflow's behaviour is unchanged. Every agent in the organisation now reaches the same knowledge-base surface the same way, and the compliance team's view of "what can the agent do" is the three-entry allowlist plus the two server capability docs.

## Where client wiring stops — the handoff shape

Signals the request has climbed past the client-configuration altitude.

- **"We need an MCP server for X".** A server for a system the public catalogue does not cover (a bespoke internal service, a legacy system with a non-standard interface, a new enterprise connector). Authoring an MCP server is `agentic-ai-engineer`'s lane. The specialist's deliverable into that conversation is the capability inventory — "the agent needs these three tools and these two resources from the X system" — not server code.
- **"We need a shared MCP server fleet for the organisation".** The streamable-HTTP servers need hosting, auth, rate-limiting, observability, and multi-tenant isolation. That is a platform engineering problem; `agent-platform-engineer` at level 40 owns the plane. The specialist's signal is "we are running five agents against three servers on three engineers' laptops and this is not sustainable".
- **"We need an MCP policy engine".** Allowlists per workflow are the specialist's artefact. A policy engine that enforces allowlists centrally, audits every MCP call, and enforces data-classification rules across all servers is `agent-platform-engineer` territory. `mod-109` is the governance module; this is where its mechanics land.
- **"We need to extend the MCP protocol itself".** Non-standard capabilities, new transports, new RPC methods. The protocol is a standards conversation; the specialist does not participate at that layer.

## How this chapter connects

- **Builds on chapter 01.** MCP is the surface on which the "tool list is finite and auditable" discipline scales from one agent to many.
- **Builds on chapter 02.** The agent's tool list in chapter 02 is sourced from a framework-native catalogue plus MCP imports. The chapter-02 hygiene survives.
- **Builds on chapter 03.** Both Copilot Studio ([MCP in Copilot Studio](https://learn.microsoft.com/en-us/microsoft-copilot-studio/mcp-add-existing-server-to-agent), GA) and Semantic Kernel ([MCP plugins in SK](https://learn.microsoft.com/en-us/semantic-kernel/concepts/plugins/adding-mcp-plugins)) have MCP integration surfaces. The specialist's wiring vocabulary is the same; the configuration file changes.
- **Builds on chapter 04.** Each agent in a CrewAI crew or AutoGen group can draw its tools from MCP; the servers are shared across the group members.
- **Feeds chapter 06.** Bounding the agent includes bounding per-tool invocation rate and depth; MCP servers are the surface those bounds apply to.
- **Feeds [`mod-109`](../mod-109-workflow-guardrails-and-data-governance).** The allowlist file this chapter installs is one of the two governance artefacts the guardrails module consumes (the other being the agent's prompt).
- **Feeds [`mod-110`](../mod-110-workflow-deployment-and-lifecycle).** The MCP client config and the allowlist are versioned artefacts shipped with the workflow.

## Chapter summary

- MCP is a JSON-RPC protocol between an agent "host" and a "server" providing tools, resources, and prompts. The specialist's altitude is wiring clients to existing servers, never authoring servers.
- Three failure modes MCP addresses: tool drift across workflows, permission-surface fragmentation, and vendor lock-in on the agent SDK. All three are latent until the organisation has more than one agent.
- The specialist's configuration surface is three artefacts: the host's server-connection list (which servers, which transport, how secrets reach them), the per-server tool allowlist (read-only by default, promoted to write explicitly), and the agent's tool list (now sourced from MCP servers plus framework-native tools).
- Deployment surface: stdio for developer-local prototypes; streamable HTTP for shared production. Running a streamable-HTTP MCP server fleet is `agent-platform-engineer` work, not specialist work.
- Handoff signals: a request to author a new MCP server (goes to `agentic-ai-engineer`), a request to stand up a shared MCP server fleet or policy engine (goes to `agent-platform-engineer`), a request to extend the protocol itself (standards conversation, out of lane).
