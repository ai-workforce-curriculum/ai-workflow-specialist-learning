# Workflow, application, agent, platform: four things that get called the same thing

In 2026 the word "workflow" is used to mean four distinct artifacts, built by four distinct roles, bought by four distinct buyers. An AI Workflow Specialist is the person who can tell them apart in a thirty-second conversation. If you cannot, you will accept briefs for work you cannot ship and reject briefs for work you could have.

## Motivation: a bad boundary burns a quarter

A manager says, "build us an AI workflow for customer support." That ask could mean any of these:

- A Power Automate flow that reads a support mailbox, drafts a reply, and logs to Salesforce. (*Workflow.*)
- A custom-built React + Python app that gives agents a side panel with suggested replies and knowledge lookup. (*Application.*)
- A LangGraph agent that autonomously decides to retrieve, draft, escalate, or close based on a set of tools. (*Agent.*)
- A deployment of Agentforce or Copilot Studio that the whole support org runs their work through. (*Platform.*)

Each one requires different skills, a different budget envelope, a different review path, and a different owning role. If you accept the ask without clarifying which of the four it is, you cost the company a quarter.

## The four, defined

### Workflow

A **workflow** is a bounded, step-based process that moves information between systems, invokes one or more AI steps, and produces a definite output. It has a trigger, a fixed topology (or a small, enumerable set of branches), an owner, and an audit trail.

- **Shape:** a directed graph of steps you can see on a canvas or read as a YAML/JSON file.
- **Topology:** mostly fixed at design time, not at run time.
- **Autonomy:** low. The AI steps make local decisions (summarise this, classify that, draft that), but the overall path is designed, not discovered.
- **Owner:** AI Workflow Specialist.
- **Typical surface:** a low-code canvas (n8n, Power Automate, Make, Workato), an enterprise flow runtime (Bedrock Flows, Vertex AI pipelines), or a config file consumed by a workflow engine.
- **Lifetime:** the workflow runs when triggered, produces an outcome, and stops. Many runs over time; no persistent conversational state across runs.

### Application

An **application** is a product with a user interface, a product-shaped backlog, authentication, multi-tenant concerns, a release pipeline, and user research. It happens to use LLMs.

- **Shape:** a codebase, with front end, back end, auth, database, deploy pipeline, and an issue tracker driven by product requirements.
- **Topology:** whatever the user does next.
- **Autonomy:** varies. The LLM may be a side feature (summarise this page) or the core interaction (chat assistant).
- **Owner:** `llm-application-developer` (level 20, AI Engineering family) for the engineering craft; a product manager owns the roadmap.
- **Typical surface:** a bespoke web or mobile app.
- **Lifetime:** continuous. The product gets built once, deployed, and iterated indefinitely.

### Agent

An **agent** is a loop that uses a model to decide *what to do next* from a set of tools, until a stopping condition is met. The topology is not fixed at design time; it emerges from the model's tool-selection decisions at run time.

- **Shape:** a model + a tool catalogue + a prompt + a loop + state. In code: often a LangGraph graph, LangChain agent, Semantic Kernel plan, CrewAI crew, or AutoGen conversation.
- **Topology:** discovered at run time by the model's decisions.
- **Autonomy:** the defining feature. The agent is given a goal and a toolset; it chooses the sequence.
- **Owner:** `agentic-ai-engineer` (level 30, AI Engineering family) for the framework and tool engineering. An AI Workflow Specialist can *configure* an agent inside a workflow — pick the model, name the tools, write the system prompt, set the budget — but does not engineer the framework.
- **Typical surface:** an agent framework (LangGraph, LangChain, Semantic Kernel, CrewAI, AutoGen) or an enterprise agent builder's agent primitive (Copilot Studio agent, Bedrock Agent, Vertex Agent, Agentforce agent).
- **Lifetime:** per-invocation; the loop runs until it reaches a stop condition.

### Platform

A **platform** is the underlying infrastructure that applications, agents, and workflows run on. It provides identity, storage, governance, model access, observability, and deployment primitives. It serves many workflows and many tenants.

- **Shape:** a multi-tenant service with an API, a control plane, SLAs, and a cost model.
- **Topology:** not a workflow topology at all. It is a system diagram.
- **Autonomy:** irrelevant at this layer.
- **Owner:** `agent-platform-engineer` (level 40, AI Engineering family).
- **Typical surface:** Azure AI Foundry, Vertex AI Agent Builder, AWS Bedrock, Microsoft Power Platform, Copilot Studio tenant, an in-house agent platform.
- **Lifetime:** years. Platforms are operated, not shipped.

## The boundary table

| Attribute | Workflow | Application | Agent | Platform |
|---|---|---|---|---|
| Who owns it | AI Workflow Specialist | `llm-application-developer` + PM | `agentic-ai-engineer` | `agent-platform-engineer` |
| Topology decided | At design time | By user actions | By model at run time | N/A (infra) |
| UI | Admin canvas + output channel | Bespoke UI | Varies (often inside an app or workflow) | Admin / control plane |
| Primary artifact | Flow definition | Codebase | Agent config + tools + prompt | Deployed service |
| Audit unit | Flow run | User session | Agent invocation | Tenant activity |
| Promotion | Dev / test / prod environments | CI/CD | Agent version | Infra release trains |
| Cost model | Per-run + per-token | Per-user + per-token | Per-invocation + per-token | Platform fees + underlying compute |

Memorise these columns. They are the fastest way to disambiguate an ambiguous ask.

## How to ask the clarifying question

A specialist's five-minute clarification saves a quarter. In 2026, the question that works best is some variant of:

> "When this goes live, who clicks the button that starts it, what does the output look like, and where does the state live?"

The answers triangulate the category:

| Starts when | Output looks like | State lives in | Likely category |
|---|---|---|---|
| A schedule or an inbound email / webhook | A row in a system, a Teams message, a file in a folder | The source + destination system; no in-between state | **Workflow** |
| A human opens a web app and types | A streamed response on a page | A database + session store | **Application** |
| A human asks a goal; the system decides what tools to call | A multi-step trace plus a final answer | Agent memory + whatever tools write | **Agent** |
| Multiple of the above, across multiple teams | Many | A tenant-shared datastore + control plane | **Platform** |

If the answer is genuinely more than one — a workflow *inside* an application, or an agent *inside* a workflow — that is normal. Compose, do not merge. A workflow with an agent step is still a workflow; the agent configuration lives in your lane, the agent framework lives in the peer's lane.

## Composition, not replacement

The four are stackable. In production you commonly see:

- A **platform** (Power Platform, Bedrock, Vertex) hosts…
- A **workflow** (a Power Automate flow, a Bedrock Flow) that invokes…
- An **agent** (a Copilot Studio agent, a Bedrock Agent) and talks to…
- An **application** (a bespoke UI) for the human-in-the-loop step.

A specialist's placement of a step across these layers is one of the most observable signals of seniority. The step that *looks* like a workflow branch may be better as an agent decision; the step that *looks* like an agent tool may be better as a workflow action. When in doubt, lean toward fixed topology (workflow) for anything that must be auditable, reproducible, or governed. Lean toward discovered topology (agent) only when the space of inputs genuinely cannot be enumerated.

## Chapter summary

- "Workflow" gets used for four distinct things: a workflow, an application, an agent, and a platform. Different owners, different craft, different budgets.
- Disambiguate with: *who clicks the button, what does the output look like, where does the state live.*
- Prefer workflow (fixed topology) when the problem is governable; prefer agent (discovered topology) only when the input space cannot be enumerated.
- Compose freely; each layer stays in its owner's lane.
- Exercise 03 of this module trains the disambiguation reflex on real-sounding briefs.
