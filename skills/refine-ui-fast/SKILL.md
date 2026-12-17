---
name: refine-ui-fast
description: "Fast In-App UI Cleanup (Jakub Trio) — Tight 3-step pass for busy screens directly in code: ranked audit across layout and copy, layout restructuring, and crisp surface polish. Orchestrates: better-interface, better-layout, better-ui."
---

<!-- Generated from workflows/refine-ui-fast/WORKFLOW.md by scripts/sync.mjs — edit WORKFLOW.md instead. -->

## Step 0 · Mandatory Preflight Check (Check All Dependencies & Ask First)

**HARD RULE:** Before reading app code, calling any MCP tool, or starting Step 1, check **every** dependency below in one fast read-only pass. **Never install anything silently, and never call an MCP whose runtime dependencies are missing.**

### 1. Audit Every Dependency First

- **Nested skills:** Check whether every skill listed under `Workflow Skills` is already loaded in your available skills list or present on disk in `.agents/skills/<name>/SKILL.md`, `.claude/skills/<name>/SKILL.md`, `~/.agents/skills/<name>/SKILL.md`, `~/.gemini/config/skills/<name>/SKILL.md`, or `~/.claude/skills/<name>/SKILL.md`.
- **Workflow MCPs:** Check whether each MCP below is both active in your current toolset and configured in the user's MCP config (`~/.gemini/config/mcp_config.json`, `.mcp.json`, `~/.claude.json`, `.cursor/mcp.json`, `~/.cursor/mcp.json`, `opencode.json`, or `~/.config/opencode/opencode.json`).
- **Runtime dependencies:** Run each `check` command below to verify required binaries/browsers/tools actually exist on this machine (do not assume an active MCP server has its browser/binary installed!).

### 2. Ask Before Installing (Stop If Anything Is Missing)

- If **everything is ready**: print a compact 1-line preflight summary (`Preflight ✓`) and proceed directly to Step 1.
- If **anything is missing** (skills, MCP configs, or runtime binaries): **STOP before Step 1**, show a short `✓ ready / ✗ missing` checklist, and ask explicitly:
  > *"You need [missing item(s)] to run `/refine-ui-fast`. Do you want me to install them now (or skip optional items and continue without them)?"*
- **Wait for the user's answer before running any install command.**

### 3. Install Only Approved Items & Re-Verify

- **Missing nested skills** (install ONLY the missing ones after approval):

```bash
npx --yes skills add jakubkrehel/skills --skill better-interface better-layout better-ui -p -y
```

  After installing, read each newly installed skill's `SKILL.md` straight from `.agents/skills/<name>/SKILL.md` (or `~/.agents/skills/<name>/SKILL.md`) so the workflow continues in this same conversation without restarting.
- **Missing workflow MCPs** (wire ONLY after approval, preserving existing JSON keys; note that newly added MCPs require a new session/reload to expose their tools):

  - **Playwright** (`playwright`, optional, stdio) — Inspect before/after screenshots across desktop and mobile without leaving the terminal. · Config: `{ "command": "npx", "args": ["-y","@playwright/mcp@latest","--headless","--timeout-navigation","15000"] }`
- **Missing runtime dependencies** (run ONLY after approval, then re-run `check` to confirm exit 0; on Linux/WSL, if an installer needs an interactive `sudo` password like `playwright install chrome`, ask the user to run that 1-line command in their own terminal instead of hanging a non-interactive agent shell):

  - **Chrome browser (for Playwright MCP)** (optional, for Playwright MCP) — Playwright MCP requires Chrome installed locally to open pages and capture desktop/mobile screenshots.
    - Check: `command -v google-chrome >/dev/null 2>&1 || command -v google-chrome-stable >/dev/null 2>&1 || test -x /opt/google/chrome/chrome || test -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`
    - Install: `npx --yes playwright install chrome`
- **Skipped optional items:** If the user declines an optional MCP or runtime dependency (or an MCP needs a session reload), **do not call that MCP later in the workflow** — proceed cleanly using source inspection / local fallbacks instead of crashing mid-run.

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
