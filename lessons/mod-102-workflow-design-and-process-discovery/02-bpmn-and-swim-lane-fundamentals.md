# BPMN 2.0 and swim-lane fundamentals

A workflow specialist draws processes for three audiences: a non-technical sponsor who needs a one-pager, an engineering peer who needs a handoff, and an auditor who needs a durable record. One notation does not serve all three equally. This chapter teaches enough of **BPMN 2.0** (Business Process Model and Notation, from the Object Management Group) and swim-lane notation to produce the right diagram for each audience.

Chapter 03 will apply the notation to the AS-IS and TO-BE task. This chapter is the vocabulary.

## Motivation: why BPMN beats boxes-and-arrows

A whiteboard sketch is faster than BPMN for the first fifteen minutes. After that, BPMN wins on four axes.

1. **Governance stakeholders recognise it.** `ai-risk-engineer` (peer, level 25), `ai-governance-analyst` (level 15), and any internal audit function will accept a BPMN diagram as a process artefact without further explanation. A bespoke notation requires a legend and invites arguments about what the arrows mean.
2. **It round-trips through tools.** BPMN 2.0 is both a visual notation *and* an XML file format. Camunda Modeler, bpmn.io, Signavio, and draw.io's BPMN shape set all export and import the same XML. An engineer can open your file; you can open theirs.
3. **It covers the shapes that matter.** Message events, exception gateways, timer events, sub-processes — the vocabulary is already defined. You do not have to invent a convention for "what happens when the email never arrives".
4. **It survives the handoff.** When a step inside your workflow routes to `agentic-ai-engineer` (peer, level 30) or `applied-ai-engineer` (peer, level 30) — see chapter 06 — the BPMN file is what they inherit. A bespoke diagram is throwaway.

Swim-lane notation is older and simpler. It is still the right choice when the audience is a non-technical sponsor and the point of the diagram is "who does what". For a sponsor-facing one-pager, swim lanes beat BPMN because they strip the modal gateways and event-type markers out of the way. The specialist typically produces both: a swim-lane one-pager for sign-off, and a BPMN file for the build.

## Core BPMN 2.0 shapes

BPMN 2.0 has a lot of shapes. You will only use a handful regularly. The spec is comprehensive on purpose; practitioners stick to a working subset.

### Flow objects

Flow objects are the content of the diagram. Three categories: events, activities, gateways.

**Events** are things that happen — a trigger fires, a condition is met, a timer elapses. Events come in three positions:

- **Start event** (thin circle). The process begins here. Marker inside the circle tells you the trigger type: a plain start, a message start (an incoming message or email triggers the run), a timer start (a schedule), a signal start.
- **Intermediate event** (double-line circle). Something happens partway through the process. The intermediate event can **throw** (the process sends a message, raises a signal) or **catch** (the process waits for a message, waits for a timer, waits for a signal).
- **End event** (thick-line circle). The process ends here. Markers include plain end, message end (the process finishes by sending a message), error end (the process ends in an error state), terminate end (end everything, including parallel branches).

The throwing / catching distinction is one of the more useful BPMN concepts. An intermediate message *catch* event sits in the flow waiting for a reply; an intermediate message *throw* event sends a notification and continues.

**Activities** are work. Two categories:

- **Task** (rounded rectangle). A unit of work that cannot usefully be decomposed further *at this level of diagram*. BPMN defines task-type markers that sit in the corner of the rectangle:
    - **User task** — a human in a system performs it.
    - **Service task** — an automated step calling a service (API, function). The AI step in a workflow is almost always a service task.
    - **Send task** — the process emits a message.
    - **Receive task** — the process waits for a message (this is a task-level alternative to a catching intermediate event).
    - **Manual task** — a human performs it without a system (physical work, phone call).
    - **Script task** — a small inline script runs.
    - **Business rule task** — delegates the decision to a decision model, typically a DMN decision table.
- **Sub-process** (rectangle with a `+` marker, expandable). A task you decompose further on its own canvas. Useful when a step is non-trivial but you do not want to crowd the top-level diagram.

**Gateways** are decision points. Diamond shape.

- **Exclusive gateway** (empty diamond, or diamond with an `X`). Exactly one outgoing path is taken. This is the most common gateway and is how you draw "if the classifier confidence is >0.9 go left, else go right".
- **Parallel gateway** (diamond with a `+`). All outgoing paths execute concurrently. Later a paired parallel gateway can join them.
- **Inclusive gateway** (diamond with an `O`). Any subset of outgoing paths may execute based on conditions. Use sparingly — inclusive joins are a common source of modelling errors.
- **Event-based gateway** (diamond with a pentagon inside). The process waits for one of several events to occur and takes the path of whichever fires first. Useful for "wait for an approval reply OR a timeout".

### Connecting objects

Three kinds of lines.

- **Sequence flow** (solid arrow). "Next step within one participant." Stays inside a pool.
- **Message flow** (dashed arrow with an open arrowhead). "A message crosses between two participants." Always crosses a pool boundary.
- **Association** (dotted line). Attaches an artifact (data object, annotation) to a flow object. No execution semantics.

The sequence-vs-message rule is one of the most useful constraints BPMN gives you. If a line crosses between two pools and it is solid, your diagram is wrong — that boundary is a message exchange, not a hand-off within one participant.

### Swim lanes: pools and lanes

Swim lanes in BPMN come in two levels:

- **Pool.** A participant or organisation. Two different pools exchange messages, not sequence flow. Your company and a supplier are two pools.
- **Lane.** A role within a pool. Within your company, "Finance Operator", "Approver", and "AI Service" are lanes inside the one pool. Sequence flow is free to cross lanes within a pool.

A common novice mistake is to put an external SaaS vendor (e.g., the ERP, or the LLM provider) inside your own pool as a lane. That hides the fact that you are exchanging messages across an organisational boundary. If an auditor or `ai-governance-analyst` picks up the diagram, they want to see the message boundary at the pool line.

### Artifacts

Artifacts annotate the diagram without changing its execution semantics.

- **Data object.** A document, file, payload. Rendered as a page-corner-fold rectangle. "The invoice PDF" is a data object.
- **Data store.** A persistent store. "Dynamics ERP" or "the GL-code SharePoint spreadsheet" is a data store.
- **Group.** A dashed rounded rectangle around a cluster of flow objects. Pure visual grouping; no execution effect.
- **Annotation.** A free-text note tied to a flow object by an association. Use freely.

## A tiny BPMN diagram, rendered as ASCII

The vendor-invoice process from chapter 01, simplified, in one pool with three lanes. This is not production-grade — it is a sketch to anchor the vocabulary.

```
+------------------------------------------- Pool: Acme Finance --------------------------------------------+
|  Lane: Operator          Lane: AI Service              Lane: Approver                                     |
|                                                                                                           |
|   (O)  "PDF arrives"                                                                                      |
|    |  (message start)                                                                                     |
|    v                                                                                                      |
|  [ Open & review PDF ] --------> [ Extract fields ]                                                       |
|   (user task)                     (service task)                                                          |
|                                      |                                                                    |
|                                      v                                                                    |
|                                     <X> ------- confidence >= 0.9 --------+                               |
|                                      |                                     v                              |
|                                      | confidence < 0.9        [ Post to approver ]                       |
|                                      v                           (send task)                              |
|                               [ Operator reviews ]                        |                               |
|                                 (user task)                               v                               |
|                                      |                                   (O)  "Invoice booked"            |
|                                      +---------------------------------->  (end event)                    |
|                                                                                                           |
+-----------------------------------------------------------------------------------------------------------+
```

Reading it:

- The process starts with a **message start event** — a PDF arrives in the mailbox.
- The operator opens the PDF (**user task**).
- An **AI service task** extracts fields.
- An **exclusive gateway** branches on confidence. High-confidence invoices go straight to the approver; low-confidence invoices route to the operator for review and then on.
- The process ends with an **end event**.

Three things are explicit here that a boxes-and-arrows sketch would blur: the trigger type (message start), the decision shape (exclusive gateway with a condition), and the lane of the AI step (its own lane, so it is not pretending to be a human user task).

## When to reach for BPMN, swim lanes, or DMN

Three artefacts, three audiences, three decisions.

| Artefact | Audience | Use when |
|---|---|---|
| **Swim-lane one-pager** | Sponsor, approver, change-management stakeholder | You need sign-off on "who does what" without bogging the sponsor down in gateway types. Strip to pools + lanes + rectangles + arrows. |
| **BPMN 2.0 diagram** | Engineering handoff, peer specialist, auditor | You need the exception paths, trigger types, and decision gateways on paper. This is the artefact that round-trips through tools. |
| **DMN 1.4 decision table** | Inside a business-rule task or at a gateway condition that has non-trivial logic | The decision has more than two or three branches, or the logic will change independently of the flow. |

**DMN 1.4** (Decision Model and Notation, also from the OMG) complements BPMN. A BPMN business-rule task delegates to a DMN decision table. Typical pattern: BPMN describes the flow, DMN describes the decision inside one step. Learn to read a DMN decision table — rows as rules, columns as inputs on the left and outputs on the right, with a hit policy describing how multiple-match cases resolve.

For most mod-102 work, DMN is optional. Learn it when a gateway condition becomes a nested `if/else` with more than three clauses. Then pull it out into a decision table and reference it from the BPMN flow.

## The Camunda learning track as a working reference

Camunda is the de-facto practitioner tool-chain for BPMN 2.0 and DMN 1.4. Two resources matter.

- **Camunda Modeler** — the desktop modeller. Free. Opens and saves BPMN 2.0 and DMN 1.4 natively. Includes validation that will flag malformed diagrams before you hand them off.
- **Camunda documentation and Academy** — the learning materials (reference docs plus structured courses) that walk through modelling conventions, token semantics, and the engine's execution model.

You do not need to deploy a Camunda engine to model with Camunda Modeler. Many specialists use the modeller as a modelling tool only and let the downstream team pick the runtime (Camunda, Bedrock Flows, Power Automate, n8n). Chapter 03 names Camunda Modeler, bpmn.io, and draw.io as the three practical choices; pick whichever your organisation has already licensed or allowed.

## BPMN is a file format, not just a diagram

A durable advantage of BPMN 2.0 over "boxes in a slide deck" is that the diagram is also an XML file. Here is a minimal fragment showing one task and one exclusive gateway, so the shape of the file is familiar.

```xml
<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"
                  id="Definitions_1"
                  targetNamespace="http://example.com/bpmn">
  <bpmn:process id="InvoiceTriage" isExecutable="false">
    <bpmn:startEvent id="StartEvent_PDFArrives">
      <bpmn:outgoing>Flow_1</bpmn:outgoing>
    </bpmn:startEvent>

    <bpmn:serviceTask id="Task_ExtractFields" name="Extract fields">
      <bpmn:incoming>Flow_1</bpmn:incoming>
      <bpmn:outgoing>Flow_2</bpmn:outgoing>
    </bpmn:serviceTask>

    <bpmn:exclusiveGateway id="Gateway_Confidence" name="confidence &gt;= 0.9?">
      <bpmn:incoming>Flow_2</bpmn:incoming>
      <bpmn:outgoing>Flow_HighConf</bpmn:outgoing>
      <bpmn:outgoing>Flow_LowConf</bpmn:outgoing>
    </bpmn:exclusiveGateway>

    <bpmn:sequenceFlow id="Flow_1" sourceRef="StartEvent_PDFArrives" targetRef="Task_ExtractFields"/>
    <bpmn:sequenceFlow id="Flow_2" sourceRef="Task_ExtractFields" targetRef="Gateway_Confidence"/>
    <!-- Flow_HighConf and Flow_LowConf lead to subsequent elements, omitted here. -->
  </bpmn:process>
</bpmn:definitions>
```

You will not hand-author BPMN XML on a regular basis — the modeller writes it for you. You should be able to open the XML, recognise the shapes, and diff two versions in a pull request. That is the reading-level requirement.

## Reading-level expectations

By the end of this chapter you should be able to:

- Look at a BPMN 2.0 diagram and name every shape without a legend.
- Draw a small BPMN 2.0 process in Camunda Modeler, bpmn.io, or draw.io's BPMN shape set — not from memory of the XML schema, but by dragging shapes and setting their properties.
- Decide, for a given audience, whether the right artefact is a swim-lane one-pager, a full BPMN diagram, or a BPMN diagram with a DMN decision table attached.
- Read a DMN decision table at the "rules × inputs × outputs × hit policy" level. Hand-authoring DMN is not required.

You do *not* need to author BPMN XML from scratch, memorise the full shape catalogue, or configure a Camunda engine. Those are deeper than this role's required depth.

## Chapter summary

- BPMN 2.0 is the practitioner notation for workflow specialists. Swim-lane notation is the right subset for sponsor-facing one-pagers.
- Core vocabulary: events (start / intermediate / end, with throw / catch and marker types), activities (user / service / send / receive / manual / script / business-rule tasks, plus sub-processes), gateways (exclusive, parallel, inclusive, event-based), connecting objects (sequence flow, message flow, association), swim lanes (pools and lanes), and artifacts (data object, data store, group, annotation).
- Message flow crosses pool boundaries; sequence flow does not. Enforce the rule — it is what makes the diagram auditable.
- DMN 1.4 decision tables sit inside business-rule tasks when the decision has non-trivial logic. Optional for most mod-102 work, essential when a gateway condition grows past three branches.
- Camunda Modeler, bpmn.io, and draw.io (BPMN shape set) are the three working modellers. Camunda's documentation and Academy are the primary learning material.
- BPMN is a file format as well as a diagram. You read the XML; the modeller writes it.
- Chapter 03 uses this vocabulary to author the AS-IS and TO-BE maps for a candidate workflow.
