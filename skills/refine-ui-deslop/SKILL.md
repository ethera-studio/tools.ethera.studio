---
name: refine-ui-deslop
description: "Deslop & Strip AI UI Noise — Cut visual bloat directly in code: read-only cut plan, split monolithic files, fix layout, run baseline deslop, and remove gratuitous AI animations. Orchestrates: improve-ui, code-simplification, better-layout, baseline-ui, remove-animations."
---

<!-- Generated from workflows/refine-ui-deslop/WORKFLOW.md by scripts/sync.mjs — edit WORKFLOW.md instead. -->

## Workflow Skills (Execution Order)

1. `improve-ui` (ibelick) — Read-only audit + exact cut plan preserving the product's visual identity.
2. `code-simplification` (Addy Osmani) — Flatten oversized monolithic UI files and remove dead branches before restyling.
3. `better-layout` (Jakub Krehel) — Re-establish grouping, alignment, and focal hierarchy directly in code.
4. `baseline-ui` (ibelick) — Fast deslop pass on spacing, typography, borders, and surface restraint in code.
5. `remove-animations` (Emil Kowalski) — Find and delete distracting hover, fade, and bounce animations the AI sprinkled everywhere.

## Workflow MCPs

- **Playwright** (`playwright`, optional) — Inspect desktop and mobile screens after deslopping to verify clean hierarchy and zero overflow.

## Execution Instructions

Follow the steps below in order, activating each referenced skill as you reach its step.

# Deslop & Strip AI UI Noise

## Guardrails

- **Use when:** You want ibelick's strict deslop aesthetic + monolith file cleanup without building a full component canvas
- **Pause after Step 1:** Approve the cut plan before deleting code or changing layout

## Step 1 · Read-Only Cut Plan (`improve-ui`)

- **Mode:** Read-only — inspect the app before touching files
- **Action:** Run `/improve-ui` to identify visual noise, redundant chrome, and exact removals while preserving product identity
- **Checkpoint:** Confirm the cut list before editing

## Step 2 · Flatten Monolithic Files (`code-simplification`)

- **Input:** Approved cut list + bloated screen/component files
- **Action:** Run `/code-simplification` to delete dead branches and split giant files into small, legible components
- **Rule:** Never introduce new abstractions just to hide old complexity — remove first

## Step 3 · Fix Layout & Focal Point (`better-layout`)

- **Input:** Simplified component tree
- **Action:** Run `/better-layout` directly in code to lock grouping, alignment, and clear reading order

## Step 4 · Fast Baseline Deslop (`baseline-ui`)

- **Input:** Cleaned layout
- **Action:** Run `/baseline-ui` directly in code to tighten spacing, type hierarchy, borders, and surface contrast

## Step 5 · Strip Gratuitous Motion (`remove-animations`)

- **Input:** Deslopped screens
- **Action:** Run `/remove-animations` to delete unnecessary fades, bounces, and hover gimmicks on high-frequency UI
- **Verify:** Check desktop + mobile (via `Playwright` if configured) for crisp static rest state and zero overflow
