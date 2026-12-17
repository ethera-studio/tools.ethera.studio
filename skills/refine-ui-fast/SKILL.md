---
name: refine-ui-fast
description: "Fast In-App UI Cleanup (Jakub Trio) — Tight 3-step pass for busy screens directly in code: ranked audit across layout and copy, layout restructuring, and crisp surface polish. Orchestrates: better-interface, better-layout, better-ui."
---

<!-- Generated from workflows/refine-ui-fast/WORKFLOW.md by scripts/sync.mjs — edit WORKFLOW.md instead. -->

## Workflow Skills (Execution Order)

1. `better-interface` (Jakub Krehel) — Audit the screen across layout, copy, typography, color, and polish into one ranked cut list.
2. `better-layout` (Jakub Krehel) — Restructure grouping, alignment, reading order, and responsive hierarchy directly in code.
3. `better-ui` (Jakub Krehel) — Clean up surfaces, borders, radii, shadows, optical alignment, and icon states directly in code.

## Workflow MCPs

- **Playwright** (`playwright`, optional) — Inspect before/after screenshots across desktop and mobile without leaving the terminal.

## Execution Instructions

Follow the steps below in order, activating each referenced skill as you reach its step.

# Fast In-App UI Cleanup (Jakub Trio)

## Guardrails

- **Use when:** Structure is mostly intact, but the screen feels busy, noisy, or over-worded
- **Skip component canvas:** Go straight from ranked audit to targeted in-place code edits
- **Pause after Step 1:** Confirm which ranked issues to fix before modifying code

## Step 1 · Ranked Screen Audit (`better-interface`)

- **Mode:** Read-only report
- **Action:** Run `/better-interface` on the target screen or flow
- **Output:** One ranked list covering layout clutter, bloated labels/copy, typography, contrast, and polish
- **Checkpoint:** Pick the top cuts to execute (default: all P0/P1 structural and copy cuts)

## Step 2 · Restructure Layout in Code (`better-layout`)

- **Input:** Approved cuts from Step 1
- **Action:** Run `/better-layout` directly in code to simplify groups, align rails, tighten hierarchy, and trim redundant UI copy
- **Rule:** One primary focal zone per view; merge scattered controls into one predictable place

## Step 3 · Polish Surfaces & States (`better-ui`)

- **Input:** Cleaned layout
- **Action:** Run `/better-ui` directly in code to normalize borders, radii, shadows, icon sizing, and interactive states
- **Verify:** Check desktop + mobile (via `Playwright` if configured) for zero overflow and clean visual hierarchy
