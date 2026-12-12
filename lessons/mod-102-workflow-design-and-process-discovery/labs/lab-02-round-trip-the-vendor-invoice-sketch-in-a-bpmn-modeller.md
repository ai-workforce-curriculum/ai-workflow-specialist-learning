# Lab 02 — Round-trip the vendor-invoice sketch in a BPMN modeller

**Estimated effort:** 90 minutes · **Output:** a working BPMN modeller on your machine, a hand-authored BPMN 2.0 file that reproduces the chapter-02 vendor-invoice sketch, a rendered PNG, and a one-line textual diff showing one change you made to the XML

## Objective

Make the BPMN tool-chain stop being abstract. By the end of the lab you have:

1. A BPMN modeller installed or opened in your browser.
2. A BPMN 2.0 file containing the three-lane vendor-invoice sketch from chapter 02 — one pool, three lanes, one message start event, two user tasks, one service task, one exclusive gateway, one send task, one end event, with sequence flow inside the pool.
3. A PNG export of that file legible at screen size.
4. A short diff showing you made a deliberate edit to the XML (e.g., renamed a task) and that the modeller round-tripped it.
5. The file committed into your desk repo under `mod-102/maps/`.

This is tooling and vocabulary, not design. The point is to build the reflex that when exercise 02 asks for an AS-IS file, you open the modeller and drag shapes; you do not stall at install.

## Why this is a lab, not an exercise

Exercise 02 authors the AS-IS and TO-BE maps for a *real* candidate out of the operator's interview transcript. That is the authoring skill. This lab is the mechanical prerequisite: install, draw a canonical shape set, export, re-open the XML, diff a change. You will do exercise 02 faster with the modeller already standing up.

## Prerequisites

- Chapter 02 read at least once (the core BPMN shapes, the swim-lane rules, the XML fragment).
- The vendor-invoice ASCII sketch from chapter 02 open in another tab — it is your reference while drawing.
- Desk repo from mod-101 lab 01 (and ideally mod-102 lab 01 so `mod-102/maps/` exists; create it in step 7 if not).
- Git installed locally.
- Internet access to download Camunda Modeler or open bpmn.io.

## Steps

### 1. Pick a modeller

Chapter 02 names three practical modellers. Pick one up front — all three export BPMN 2.0 XML.

- **Camunda Modeler** (desktop, free). First choice when you can install local software. Export is native BPMN 2.0 XML with validation feedback.
- **bpmn.io** (web, free). Second choice. Runs in the browser with no install; BPMN 2.0 XML and PNG export both available via the toolbar.
- **draw.io / diagrams.net** (web or desktop, free), with the BPMN 2.0 shape set. Third choice; use only if the first two are not available to you.

The rest of this lab shows commands for Camunda Modeler and bpmn.io equivalents. draw.io users: steps map 1:1 but the shape panel is under *Shapes → BPMN 2.0*.

**Expected output.** You name the modeller you will use for the rest of the lab.

### 2. Install or open the modeller

**Option A — Camunda Modeler (desktop).**

Download the release for your OS from Camunda's modeller download page (<https://camunda.com/download/modeler/>). On macOS, open the `.dmg` and drag `Camunda Modeler.app` to Applications. On Linux, extract the `.tar.gz`; on Windows, run the `.exe`. Launch it.

**Expected output.** The modeller opens with an empty diagram or a "New file" prompt. The version string in the title bar is at least v5.x.

**Option B — bpmn.io (web).**

Open <https://bpmn.io/> in a browser; click the *Toolkits* link and then the *bpmn.io demo* link to open the live modeller (URL is of the form `https://demo.bpmn.io/new`).

**Expected output.** A blank canvas opens with a palette on the left showing start events, tasks, gateways, pools, and data objects.

### 3. Start a new diagram and drop the pool

Create a new BPMN diagram. From the shape palette, drag a **participant** (pool) onto the canvas. Rename it **Acme Finance**.

In Camunda Modeler: *File → New File → BPMN Diagram*, then drag the pool shape (a long horizontal container with a participant label) from the palette.

In bpmn.io: click the participant tool in the left palette and click once on the canvas.

**Expected output.** A labelled pool spans most of the canvas horizontally. The default participant lane is present.

### 4. Add three lanes inside the pool

Right-click inside the pool (Camunda) or use the lane split option in the context menu (bpmn.io) to split the pool into three lanes, top to bottom:

1. **Operator**
2. **AI Service**
3. **Approver**

**Expected output.** The pool shows three horizontal lanes, each labelled.

**Why three lanes.** The chapter-02 sketch uses exactly these three. The AI Service lane is a separate lane *inside the pool* — not a separate pool — because the AI service runs inside your organisational boundary. (If you had used an external SaaS LLM API, chapter 02 would place it in a *second pool* so the message flow boundary is visible. The lab keeps it inside one pool for simplicity, matching the chapter.)

### 5. Place the start event in the Operator lane

Drag a **start event** into the Operator lane on the far left. Change the event marker to **message start** — an envelope icon inside the circle.

In Camunda Modeler: click the start event, open the context menu (the "wrench" icon), and pick *Message Start Event*.

In bpmn.io: click the start event, open the wrench icon, and pick *Message Start Event*.

Rename it: `PDF arrives`.

**Expected output.** A thin circle with an envelope glyph sits at the left of the Operator lane; its label reads `PDF arrives`.

### 6. Place the activities and the gateway

From left to right, drag the shapes in. Snap each to its lane. Use sequence-flow arrows (solid, closed arrowhead) between them — all inside one pool, so sequence flow is correct.

- **Operator lane**: a **user task** labelled `Open & review PDF`.
- **AI Service lane**: a **service task** labelled `Extract fields`.
- **AI Service lane**: an **exclusive gateway** (diamond with an `X`) labelled `confidence ≥ 0.9?`.
- **Operator lane**: a **user task** labelled `Operator reviews` — this is the low-confidence branch.
- **AI Service lane**: a **send task** labelled `Post to approver` — this is the high-confidence branch.
- **Approver lane**: an **end event** labelled `Invoice booked`.

Wire them:

- `PDF arrives` → `Open & review PDF` (sequence flow).
- `Open & review PDF` → `Extract fields` (sequence flow crosses lanes within the same pool, which is allowed).
- `Extract fields` → `confidence ≥ 0.9?` (sequence flow).
- `confidence ≥ 0.9?` → `Operator reviews` (label this flow `no`).
- `confidence ≥ 0.9?` → `Post to approver` (label this flow `yes`).
- `Operator reviews` → `Post to approver` (sequence flow; the two branches re-join).
- `Post to approver` → `Invoice booked` (sequence flow into the Approver lane's end event).

**Why mark the task types.** Chapter 02 names the task-type markers (user task, service task, send task) as what distinguishes them in BPMN. The modeller renders them with corner glyphs; confirm the glyph is visible on each. If a task has no glyph, it defaults to a generic task and your diagram is less precise than the chapter demands.

**Expected output.** The diagram layout matches the chapter-02 ASCII sketch. Each task shows its type glyph in the top-left corner. The two gateway branches are labelled `yes` and `no`.

### 7. Validate the diagram

The modellers surface warnings that a BPMN-literate reviewer would otherwise raise.

In Camunda Modeler: look at the *Problems* panel at the bottom. Zero warnings is the target. Typical first-pass warnings: `Sequence flow has no source` (unwired arrow), `Task has no name` (forgotten label), `End event is unreachable` (missed a sequence flow).

In bpmn.io: open the *Validate* button in the toolbar (or use the linting panel in the newer builds). Address each warning.

**Expected output.** Zero warnings. If you cannot reach zero, write the remaining warning verbatim into a `mod-102/02-notation/lab-02-warnings.md` note and address it when you learn the fix — do not export a file you know is invalid.

### 8. Export BPMN XML and PNG

Both modellers export via *File → Save As…* (Camunda) or the *Download as BPMN* / *Download as PNG* buttons (bpmn.io).

Save the BPMN into your desk repo:

```bash
mkdir -p ~/desk/workflow-specialist-desk/mod-102/maps
# then save-as from the modeller to:
#   ~/desk/workflow-specialist-desk/mod-102/maps/2026-12-12-vendor-invoice-sketch.bpmn
# and the PNG to:
#   ~/desk/workflow-specialist-desk/mod-102/maps/2026-12-12-vendor-invoice-sketch.png
```

**Expected output.** `ls mod-102/maps/` lists the two files. `file mod-102/maps/*.bpmn` reports XML; `file mod-102/maps/*.png` reports PNG.

### 9. Open the XML in a text editor and locate each shape

Chapter 02 is explicit: BPMN is a file format as well as a diagram. You do not hand-author it, but you should be able to open it and recognise the shapes.

Open the `.bpmn` file in your editor of choice. Scroll through it and locate:

- The `<bpmn:process …>` element wrapping the whole flow.
- The `<bpmn:startEvent …>` with a child `<bpmn:messageEventDefinition …>` — this is the message start marker.
- Three `<bpmn:userTask>` elements or `<bpmn:serviceTask>` / `<bpmn:sendTask>` elements. Count them — you should see the four task types: 2 user tasks, 1 service task, 1 send task.
- The `<bpmn:exclusiveGateway …>` and its two outgoing `<bpmn:sequenceFlow …>` elements with condition labels.
- The `<bpmn:endEvent …>`.
- The lane elements inside the `<bpmn:laneSet>`.

**Expected output.** You can point at the file lines that correspond to each shape on the canvas. If you cannot, open chapter 02's XML fragment side-by-side and re-read.

### 10. Make a deliberate edit and re-open

Rename one task — say, change `Open & review PDF` to `Open, triage & review PDF` — by editing the `name` attribute in the XML:

```xml
<bpmn:userTask id="Task_OpenPDF" name="Open & review PDF">
```

becomes:

```xml
<bpmn:userTask id="Task_OpenPDF" name="Open, triage &amp; review PDF">
```

Note the XML-escaped `&amp;` — BPMN XML is XML; literal `&` must be escaped.

Save the file and re-open it in the modeller. Confirm the task label on the canvas updates.

**Expected output.** The task renders with the new name in the modeller.

**Why this matters.** A pull-request diff on a BPMN file that renames a task is one line. Chapter 02 names this round-trip as the practical reason to use BPMN over slide-deck boxes-and-arrows. You just proved it works.

### 11. Capture a textual diff

From the repo root, run:

```bash
cd ~/desk/workflow-specialist-desk
git diff mod-102/maps/2026-12-12-vendor-invoice-sketch.bpmn | head -20
```

**Expected output.** A unified diff showing the renamed task's `name="…"` attribute. If git has not seen the file yet, substitute a manual diff against a backup copy you made in step 8.

### 12. Commit

```bash
git add mod-102/maps/2026-12-12-vendor-invoice-sketch.bpmn \
         mod-102/maps/2026-12-12-vendor-invoice-sketch.png
git commit -m "Add vendor-invoice BPMN sketch (chapter-02 reproduction) per mod-102 lab 02"
```

**Expected output.** `git log --oneline` shows the new commit. `git show --stat HEAD` reports two files added, one BPMN, one PNG.

## Checkpoint

You pass this lab when all of the following are true:

- [ ] A BPMN modeller is installed or openable from your machine on demand (Camunda Modeler, bpmn.io, or draw.io with the BPMN shape set).
- [ ] `mod-102/maps/2026-12-12-vendor-invoice-sketch.bpmn` exists, is valid XML, and contains at least: one `<bpmn:startEvent>` with `<bpmn:messageEventDefinition>`, at least one `<bpmn:userTask>`, one `<bpmn:serviceTask>`, one `<bpmn:sendTask>`, one `<bpmn:exclusiveGateway>` with exactly two outgoing `<bpmn:sequenceFlow>`s, one `<bpmn:endEvent>`, and a `<bpmn:laneSet>` with three lanes.
- [ ] `mod-102/maps/2026-12-12-vendor-invoice-sketch.png` is a readable rendering — labels not cut off, shapes not overlapping.
- [ ] The modeller's validation panel reports zero warnings on the file, OR a `mod-102/02-notation/lab-02-warnings.md` note lists the remaining warnings verbatim with a plan.
- [ ] You can open the XML in a text editor and point at the line corresponding to each shape on the canvas.
- [ ] The round-trip edit worked: you changed a task's `name` attribute in the XML and the modeller re-rendered the diagram with the new label.
- [ ] The commit is on `main`.

If any check fails, redo the step that produces it. The round-trip is the lab's point; do not continue to exercise 02 until it works end-to-end once.

## Where this lab fits

- **Feeds** exercise 02 (BPMN AS-IS and TO-BE mapping for one process). Exercise 02 opens in a modeller you already have standing up.
- **Reused by** every subsequent module that touches process maps — mod-103 (platform orchestration specs), mod-107 (agent configuration inside a workflow step), mod-110 (deployment hand-off package).
- **Does not duplicate** exercise 02 (which authors AS-IS and TO-BE maps for a real candidate from the operator interview) or any other exercise. The lab reproduces the chapter-02 canonical sketch; the exercise generates novel maps from discovery notes.

## Stretch (optional)

- **Add a second pool for an external vendor.** Drop a second pool labelled `External PDF-OCR vendor`. Replace the inline `Extract fields` service task with a send/receive pair: a `Send PDF` send task in the AI Service lane, a `Return extracted fields` task in the vendor pool, and a `Receive extracted fields` receive task in the AI Service lane. Connect the three with **message flow** (dashed, open arrowhead) across the pool boundary. Confirm the modeller rejects sequence flow across pools — if you try to draw a solid arrow across the boundary, it should refuse or warn. This exercises the chapter-02 message-vs-sequence rule in the tool.
- **Attach a DMN decision table.** Replace the `confidence ≥ 0.9?` exclusive gateway with a business-rule task that references a DMN file. Camunda Modeler exports DMN natively; bpmn.io has a sister DMN modeller at <https://demo.bpmn.io/dmn>. Author a tiny two-rule table (`confidence ≥ 0.9` → `high`, `confidence < 0.9` → `low`) with a `UNIQUE` hit policy. Reference it from the business-rule task.
- **Export a swim-lane one-pager.** Make a copy of the BPMN file as `…-sponsor.bpmn`, strip the task-type glyphs, convert the exclusive gateway to a plain decision diamond, replace the message start event with a plain start, and rewrite labels into the sponsor's vocabulary. Export a PNG. This is the chapter-02 swim-lane-one-pager for the sponsor; the original BPMN stays as the engineering handoff.
- **Pair-review.** Hand the PNG to a peer who has read chapter 02 and ask them to name every shape without a legend. Any shape they cannot name is one the chapter expected you to render clearly; redraw it.
