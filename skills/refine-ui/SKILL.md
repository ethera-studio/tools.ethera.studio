---
name: refine-ui
description: "How I Reduce a Busy AI UI into Core Components — Strip a cluttered AI-generated monolith down to a tight core component set, fix layout hierarchy, deslop surfaces, and lock rules into DESIGN.md. Orchestrates: improve-ui, component-canvas, code-simplification, better-layout, baseline-ui, emil-design-eng, create-design-md."
---

<!-- Generated from workflows/refine-ui/WORKFLOW.md by scripts/sync.mjs — edit WORKFLOW.md instead. -->

## Workflow Skills (Execution Order)

1. `improve-ui` (ibelick) — Read-only audit calling out visual clutter, competing hierarchy, and concrete cuts before editing code.
2. `component-canvas` (ibelick) — Render existing components side by side to spot near-duplicates and decide what collapses into a small core set.
3. `code-simplification` (Addy Osmani) — Delete dead branches and split monolithic component files instead of wrapping new abstractions around them.
4. `better-layout` (Jakub Krehel) — Re-establish grouping, alignment, and reading order in code so each view has one clear focal point.
5. `baseline-ui` (ibelick) — Fast deslop pass tightening spacing, typography, borders, and surface noise directly in code.
6. `emil-design-eng` (Emil Kowalski) — Final interaction bar: crisp hover/press/focus states, hit targets, and restrained motion.
7. `create-design-md` (ibelick) — Lock the pruned visual rules into DESIGN.md so future agent sessions do not drift back into clutter.

## Workflow MCPs

- **Playwright** (`playwright`, optional) — Inspect rendered screens and the component canvas across desktop and mobile viewports after each pass.

## Execution Instructions

Follow the steps below in order, activating each referenced skill as you reach its step.

# How I Reduce a Busy AI UI into Core Components

## Guardrails

- **Run one nested skill per step** — never stack competing style guides in the same pass
- **Subtract before adding** — delete redundant cards, pills, borders, and dead UI branches first
- **Pause after Step 1 and Step 2** — confirm the cut list and core component map before editing app code

## Step 1 · Audit & Cut the Noise (`improve-ui`)

- **Mode:** Read-only — do not edit source files yet
- **Action:** Run `/improve-ui` against the busiest screen(s) to surface visual clutter, competing focal points, and concrete cuts
- **Checkpoint:** Present a tight numbered cut list (what to remove, what to merge, what stays) and wait for approval

## Step 2 · Expose Duplicate Components (`component-canvas`)

- **Input:** Existing UI components across the monolith
- **Action:** Run `/component-canvas` to render every current button, card, input, badge, modal, and panel side by side
- **Goal:** Spot near-duplicates (e.g. 4 slightly different cards or 3 button styles) and collapse them into 1 core component per primitive
- **Checkpoint:** Confirm the target core component inventory before refactoring

## Step 3 · Break Up the Monolith (`code-simplification`)

- **Input:** Approved cut list + core component inventory
- **Action:** Run `/code-simplification` on oversized screen/component files
- **Rule:** Delete dead state, unused props, and redundant wrappers first — extract clean, shallow core components instead of adding indirection

## Step 4 · Fix Hierarchy & Layout (`better-layout`)

- **Input:** Simplified screens using the core components
- **Action:** Run `/better-layout` directly in code to lock grouping, alignment, spacing rhythm, and reading order
- **Rule:** One clear focal point per view — cut competing secondary widgets and crowded toolbars

## Step 5 · Deslop Surfaces & Type (`baseline-ui`)

- **Input:** Structurally clean screens
- **Action:** Run `/baseline-ui` directly in code to tighten type scale, borders, contrast, and spacing consistency
- **Check:** Remove decorative gradients, nested boxes, and unnecessary pills

## Step 6 · Interaction & Craft Pass (`emil-design-eng`)

- **Input:** Deslopped UI
- **Action:** Run `/emil-design-eng` to verify keyboard focus, hover/active restraint, touch targets, empty/long-text states, and layout stability
- **MCP:** Use `Playwright` (if configured) to verify desktop (`1440px`) and mobile (`390px`) with zero horizontal overflow

## Step 7 · Lock Rules Against Drift (`create-design-md`)

- **Input:** Cleaned reference screen + core components
- **Action:** Run `/create-design-md` to write `DESIGN.md` at the repo root capturing the reduced palette, spacing, core components, and explicit bans
- **Why:** Prevents the next AI session from re-introducing busy UI
