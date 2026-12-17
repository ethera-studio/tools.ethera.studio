---
name: refine-ui-fast
description: "Fast In-App UI Cleanup (Jakub Trio) — Tight 3-step pass for busy screens directly in code: ranked audit across layout and copy, layout restructuring, and crisp surface polish. Orchestrates: better-interface, better-layout, better-ui."
---

<!-- Generated from workflows/refine-ui-fast/WORKFLOW.md by scripts/sync.mjs — edit WORKFLOW.md instead. -->

## Step 0 · Preflight Check (Auto-Install Missing Skills & MCPs)

Before starting Step 1, verify every nested skill and MCP listed below is available:

1. **Check nested skills:** For each skill below, check whether it is already loaded in your available skills list or present on disk in `.agents/skills/<name>/SKILL.md`, `.claude/skills/<name>/SKILL.md`, `~/.agents/skills/<name>/SKILL.md`, `~/.gemini/config/skills/<name>/SKILL.md`, or `~/.claude/skills/<name>/SKILL.md`.
2. **Install any missing skills immediately:** If any nested skill is missing, run the exact upstream install command(s) below for the missing skill(s) only (project scope `-p -y`, or global `-g -y` if the user prefers):

```bash
npx --yes skills add jakubkrehel/skills --skill better-interface better-layout better-ui -p -y
```

3. **Load newly installed skills without restarting:** After installing any missing skill, read its `SKILL.md` directly from `.agents/skills/<name>/SKILL.md` (or `~/.agents/skills/<name>/SKILL.md`) when you reach that step so this workflow runs end-to-end in the current session.
4. **Check workflow MCPs:** Verify whether each MCP below is already active in your tools or configured in the user's MCP config (`~/.gemini/config/mcp_config.json`, `.mcp.json`, `~/.claude.json`, `.cursor/mcp.json`, `~/.cursor/mcp.json`, `opencode.json`, or `~/.config/opencode/opencode.json`).
   - If a **required** MCP is missing: install/add its entry below (preserving existing JSON keys) and tell the user if a session reload is needed to expose its tools.
   - If an **optional** MCP is missing: ask in one short line whether to wire it now or continue without it.

### Workflow MCPs

- **Playwright** (`playwright`, optional, stdio) — Inspect before/after screenshots across desktop and mobile without leaving the terminal. · Config: `{ "command": "npx", "args": ["-y","@playwright/mcp@latest"] }`

## Workflow Skills (Execution Order)

1. `better-interface` (Jakub Krehel) — Audit the screen across layout, copy, typography, color, and polish into one ranked cut list.
2. `better-layout` (Jakub Krehel) — Restructure grouping, alignment, reading order, and responsive hierarchy directly in code.
3. `better-ui` (Jakub Krehel) — Clean up surfaces, borders, radii, shadows, optical alignment, and icon states directly in code.

## Execution Instructions

After Step 0 passes, follow the steps below in strict order — activate and follow one nested skill at a time so competing rules never clash.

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
