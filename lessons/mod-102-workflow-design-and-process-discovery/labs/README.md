# Labs for mod-102-workflow-design-and-process-discovery

Guided, step-by-step hands-on labs for the Workflow Design, Process Discovery, and Before-and-After Mapping module. Each lab has a duration, prerequisites, numbered steps with commands, expected output at each step, and a short checkpoint.

Labs are *practice*, not *exercises*. The five exercises in this module author open-ended deliverables (an intake + interviews for a candidate, an AS-IS/TO-BE pair in BPMN, a baseline for one process, a scored backlog of five candidates, and an eight-step pattern-classification drill). The labs build the long-lived scaffolding and tooling you re-use across every exercise and every subsequent module in the track.

| # | Lab | Builds | Pairs with chapter |
|---|---|---|---|
| 01 | [Scaffold mod-102 templates in your desk repo](lab-01-scaffold-mod-102-templates-in-your-desk-repo.md) | A `mod-102/` folder tree and eleven reusable Markdown templates — intake, pain-points, over-promise log, delta, baseline, projection, savings split, backlog, sponsor summary, spike brief, step-classification | 01, 03, 04, 05, 06 |
| 02 | [Round-trip the vendor-invoice sketch in a BPMN modeller](lab-02-round-trip-the-vendor-invoice-sketch-in-a-bpmn-modeller.md) | A working BPMN modeller and a hand-authored reproduction of chapter 02's three-lane vendor-invoice sketch, with an XML round-trip | 02 |
| 03 | [Build a baseline-and-anti-conflation calculator](lab-03-build-a-baseline-and-anti-conflation-calculator.md) | A terminal-native Python script pair that applies chapter 04's baseline formula and anti-conflation split, with a self-check that reproduces the chapter's worked example | 04 |

## Order

Run lab 01 first — labs 02 and 03 commit files into the `mod-102/` folder tree it scaffolds. Labs 02 and 03 are independent of each other; take them in either order.

After all three, the exercises in this module (and every module that follows) have a place to land their deliverables, a BPMN modeller to open, and a calculator to run.

## What labs are not

- Labs are **not** vendor sign-ups or UI click-throughs. The first platform-specific lab in this track lives in mod-103.
- Labs are **not** replacements for the exercises. Lab 01 does not fill in the intake; exercise 01 does. Lab 02 does not author an AS-IS from a real interview; exercise 02 does. Lab 03 does not populate a baseline for your candidate; exercise 03 does. The labs give the exercises a home, a tool, and a calculator.
