---
title: "Deslop & Strip AI UI Noise"
slug: "refine-ui-deslop"
date: 2026-12-17
excerpt: "Cut visual bloat directly in code: read-only cut plan, split monolithic files, fix layout, run baseline deslop, and remove gratuitous AI animations."
tags:
  - ui
  - workflow
  - deslop
status: draft
---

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
