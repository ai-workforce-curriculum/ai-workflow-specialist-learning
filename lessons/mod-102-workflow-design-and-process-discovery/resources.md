# Resources for mod-102-workflow-design-and-process-discovery

Primary references for each chapter. Links point to official standards bodies, vendor documentation, or primary research repositories. Secondary / tertiary writing (blogs, aggregators, marketing landing pages) is omitted.

## Chapter 01 — The process-discovery conversation

The intake-template / stakeholder-interview / pain-point-inventory pattern is curriculum-authored. Supporting reading on discovery technique that practitioners frequently cite:

- Internal mod-101 chapter 04 — the workflow-vs-application-vs-agent-vs-platform boundary used throughout the chapter.
- Internal mod-101 chapter 02 — the deferral contract pattern referenced in the "over-promising" section.

<!-- needs-research: find a primary-source practitioner reference for structured process-discovery intake (e.g., a BABOK-style reference or an equivalent published practitioner guide) and add it here. -->

## Chapter 02 — BPMN 2.0 and swim-lane fundamentals

### BPMN 2.0 and DMN 1.4 (OMG specifications)

- [OMG Business Process Model and Notation (BPMN) version 2.0](https://www.omg.org/spec/BPMN/2.0/) — the authoritative specification.
- [OMG Decision Model and Notation (DMN) version 1.4](https://www.omg.org/spec/DMN/1.4/) — the authoritative specification for decision tables cited inside BPMN business-rule tasks.
- [OMG specifications catalog — BPMN](https://www.omg.org/spec/BPMN/) — index of versions and related specs.
- [OMG specifications catalog — DMN](https://www.omg.org/spec/DMN/) — index of DMN versions.

### Camunda (practitioner modeller and learning material)

- [Camunda documentation](https://docs.camunda.io/) — reference material for the modeller and the Camunda Platform.
- [Camunda Modeler download and docs](https://camunda.com/download/modeler/) — the free desktop modeller used throughout the module.
- [Camunda Academy](https://academy.camunda.com/) — structured learning courses for BPMN 2.0 and DMN 1.4.
- [Camunda BPMN 2.0 modelling reference](https://docs.camunda.io/docs/components/modeler/bpmn/bpmn-primer/) — primer-level reference for the shapes covered in chapter 02.

### Alternative modellers

- [bpmn.io](https://bpmn.io/) — a browser-based BPMN 2.0 modeller from the Camunda ecosystem. Free.
- [draw.io / diagrams.net](https://www.diagrams.net/) — a general-purpose diagram tool with a BPMN 2.0 shape set. Free.

## Chapter 03 — AS-IS and TO-BE mapping

Chapter 03 relies on the chapter 02 references for the notation. Additional background on process-modelling practice:

- [OMG BPMN 2.0 by Example (PDF, from the OMG specification archive)](https://www.omg.org/cgi-bin/doc?dtc/10-06-02) — a companion document to the BPMN 2.0 spec with worked modelling examples.

<!-- needs-research: add a primary-source practitioner reference on AS-IS/TO-BE mapping technique (e.g., a widely-cited enterprise architecture or process-improvement textbook) if one is available in the curriculum's canon. -->

## Chapter 04 — Baseline manual-time measurement

The baseline formula (`frequency × steps × per-step time + exception overhead`) is standard operations-research technique and is curriculum-authored for this role's context. Related primary sources on measurement discipline:

- [NIST AI Risk Management Framework 1.0 (AI 100-1), PDF](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.100-1.pdf) — referenced in chapter 04 for the AI-automate governance posture.
- [NIST AI RMF Generative AI Profile (AI 600-1)](https://airc.nist.gov/AI_RMF_Knowledge_Base/AI_RMF/Uses/GenAI-Profile) — governance guidance for generative-AI steps.

The anti-conflation split (automate vs assist vs review-remaining) is curriculum-specific.

## Chapter 05 — Workflow backlog prioritisation

The `Impact × Likelihood × Effort` scoring is a prioritisation pattern widely used in operations, engineering, and product management. The specifics in chapter 05 — the six Likelihood-5 conditions, the spike/defer/hand-off routing — are curriculum-authored.

- Internal mod-101 chapter 01 — the level ladder referenced for hand-off targets.
- Internal mod-101 chapter 02 — the deferral contract used for routing hand-offs.

## Chapter 06 — Assist, automate, agent — pattern boundaries

The three-pattern vocabulary (AI-assist / AI-automate / AI-agent) is curriculum-authored for this role. Primary sources on the underlying patterns:

### Agent frameworks (for the "agent" definition and handoff to `agentic-ai-engineer`)

- [LangChain documentation](https://python.langchain.com/docs/introduction/) — a widely-used agent framework in the AI Engineering family.
- [LangGraph documentation](https://langchain-ai.github.io/langgraph/) — the state-graph agent framework that typifies "topology discovered at run time".
- [Microsoft Semantic Kernel documentation](https://learn.microsoft.com/en-us/semantic-kernel/) — Microsoft's agent framework for the enterprise stack.
- [CrewAI documentation](https://docs.crewai.com/) — multi-agent orchestration framework.
- [Microsoft AutoGen documentation](https://microsoft.github.io/autogen/) — conversational multi-agent framework.

### Governance for AI-automate write-authority

- [Regulation (EU) 2024/1689 — consolidated text on EUR-Lex](https://eur-lex.europa.eu/eli/reg/2024/1689/oj) — EU AI Act, Articles 14 (human oversight) and 50 (transparency).
- [ISO/IEC 42001:2023 — Artificial intelligence — Management system](https://www.iso.org/standard/81230.html).

### Interoperability

- [Anthropic Model Context Protocol (MCP)](https://modelcontextprotocol.io/) — the protocol referenced when a configured-agent step calls out to a tool catalogue over MCP.

## Companion repositories in this curriculum

- [`ai-workflow-specialist-solutions`](https://github.com/ai-workforce-curriculum/ai-workflow-specialist-solutions) — reference solutions for the exercises and labs across the whole track.
- Adjacent modules in this track, in order:
    - [mod-101-ai-workflow-specialist-position-and-foundations](../mod-101-ai-workflow-specialist-position-and-foundations)
    - [mod-103-low-code-ai-orchestration-platforms](../mod-103-low-code-ai-orchestration-platforms)
    - [mod-104-llm-provider-apis-in-workflows](../mod-104-llm-provider-apis-in-workflows)
    - [mod-105-workflow-prompt-engineering](../mod-105-workflow-prompt-engineering)
    - [mod-106-rag-as-a-workflow-step](../mod-106-rag-as-a-workflow-step)
    - [mod-107-agent-configuration-in-workflows](../mod-107-agent-configuration-in-workflows)
    - [mod-108-workflow-observability-and-evaluation](../mod-108-workflow-observability-and-evaluation)
    - [mod-109-workflow-guardrails-and-data-governance](../mod-109-workflow-guardrails-and-data-governance)
    - [mod-110-workflow-deployment-and-lifecycle](../mod-110-workflow-deployment-and-lifecycle)
    - [mod-111-roi-and-productivity-measurement](../mod-111-roi-and-productivity-measurement)
    - [mod-112-change-management-and-enablement](../mod-112-change-management-and-enablement)
