---
name: refine-ui-deslop
description: "Deslop & Strip AI UI Noise — Cut visual bloat directly in code: read-only cut plan, split monolithic files, fix layout, run baseline deslop, and remove gratuitous AI animations. Orchestrates: improve-ui, code-simplification, better-layout, baseline-ui, remove-animations."
---

<!-- Generated from workflows/refine-ui-deslop/WORKFLOW.md by scripts/sync.mjs — edit WORKFLOW.md instead. -->

## Step 0 · Preflight Check (Auto-Install Missing Skills & MCPs)

Before starting Step 1, verify every nested skill and MCP listed below is available:

1. **Check nested skills:** For each skill below, check whether it is already loaded in your available skills list or present on disk in `.agents/skills/<name>/SKILL.md`, `.claude/skills/<name>/SKILL.md`, `~/.agents/skills/<name>/SKILL.md`, `~/.gemini/config/skills/<name>/SKILL.md`, or `~/.claude/skills/<name>/SKILL.md`.
2. **Install any missing skills immediately:** If any nested skill is missing, run the exact upstream install command(s) below for the missing skill(s) only (project scope `-p -y`, or global `-g -y` if the user prefers):

```bash
npx --yes skills add ibelick/skills --skill improve-ui baseline-ui -p -y
npx --yes skills add addyosmani/agent-skills --skill code-simplification -p -y
npx --yes skills add jakubkrehel/skills --skill better-layout -p -y
npx --yes skills add emilkowalski/skills --skill remove-animations -p -y
```

3. **Load newly installed skills without restarting:** After installing any missing skill, read its `SKILL.md` directly from `.agents/skills/<name>/SKILL.md` (or `~/.agents/skills/<name>/SKILL.md`) when you reach that step so this workflow runs end-to-end in the current session.
4. **Check workflow MCPs:** Verify whether each MCP below is already active in your tools or configured in the user's MCP config (`~/.gemini/config/mcp_config.json`, `.mcp.json`, `~/.claude.json`, `.cursor/mcp.json`, `~/.cursor/mcp.json`, `opencode.json`, or `~/.config/opencode/opencode.json`).
   - If a **required** MCP is missing: install/add its entry below (preserving existing JSON keys) and tell the user if a session reload is needed to expose its tools.
   - If an **optional** MCP is missing: ask in one short line whether to wire it now or continue without it.

### Workflow MCPs

- **Playwright** (`playwright`, optional, stdio) — Inspect desktop and mobile screens after deslopping to verify clean hierarchy and zero overflow. · Config: `{ "command": "npx", "args": ["-y","@playwright/mcp@latest"] }`

## Workflow Skills (Execution Order)

1. `improve-ui` (ibelick) — Read-only audit + exact cut plan preserving the product's visual identity.
2. `code-simplification` (Addy Osmani) — Flatten oversized monolithic UI files and remove dead branches before restyling.
3. `better-layout` (Jakub Krehel) — Re-establish grouping, alignment, and focal hierarchy directly in code.
4. `baseline-ui` (ibelick) — Fast deslop pass on spacing, typography, borders, and surface restraint in code.
5. `remove-animations` (Emil Kowalski) — Find and delete distracting hover, fade, and bounce animations the AI sprinkled everywhere.

## Execution Instructions

After Step 0 passes, follow the steps below in strict order — activate and follow one nested skill at a time so competing rules never clash.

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
