---
name: refine-ui-deslop
description: "Deslop & Strip AI UI Noise — Cut visual bloat directly in code: read-only cut plan, split monolithic files, fix layout, run baseline deslop, and remove gratuitous AI animations. Orchestrates: improve-ui, code-simplification, better-layout, baseline-ui, remove-animations."
---

<!-- Generated from workflows/refine-ui-deslop/WORKFLOW.md by scripts/sync.mjs — edit WORKFLOW.md instead. -->

## Step 0 · Mandatory Preflight Check (Check All Dependencies & Ask First)

**HARD RULE:** Before reading app code, calling any MCP tool, or starting Step 1, check **every** dependency below in one fast read-only pass. **Never install anything silently, and never call an MCP whose runtime dependencies are missing.**

### 1. Audit Every Dependency First

- **Nested skills:** Check whether every skill listed under `Workflow Skills` is already loaded in your available skills list or present on disk in `.agents/skills/<name>/SKILL.md`, `.claude/skills/<name>/SKILL.md`, `~/.agents/skills/<name>/SKILL.md`, `~/.gemini/config/skills/<name>/SKILL.md`, or `~/.claude/skills/<name>/SKILL.md`.
- **Workflow MCPs:** Check whether each MCP below is both active in your current toolset and configured in the user's MCP config (`~/.gemini/config/mcp_config.json`, `.mcp.json`, `~/.claude.json`, `.cursor/mcp.json`, `~/.cursor/mcp.json`, `opencode.json`, or `~/.config/opencode/opencode.json`).
- **Runtime dependencies:** Run each `check` command below to verify required binaries/browsers/tools actually exist on this machine (do not assume an active MCP server has its browser/binary installed!).

### 2. Ask Before Installing (Stop If Anything Is Missing)

- If **everything is ready**: print a compact 1-line preflight summary (`Preflight ✓`) and proceed directly to Step 1.
- If **anything is missing** (skills, MCP configs, or runtime binaries): **STOP before Step 1**, show a short `✓ ready / ✗ missing` checklist, and ask explicitly:
  > *"You need [missing item(s)] to run `/refine-ui-deslop`. Do you want me to install them now (or skip optional items and continue without them)?"*
- **Wait for the user's answer before running any install command.**

### 3. Install Only Approved Items & Re-Verify

- **Missing nested skills** (install ONLY the missing ones after approval):

```bash
npx --yes skills add ibelick/skills --skill improve-ui baseline-ui -p -y
npx --yes skills add addyosmani/agent-skills --skill code-simplification -p -y
npx --yes skills add jakubkrehel/skills --skill better-layout -p -y
npx --yes skills add emilkowalski/skills --skill remove-animations -p -y
```

  After installing, read each newly installed skill's `SKILL.md` straight from `.agents/skills/<name>/SKILL.md` (or `~/.agents/skills/<name>/SKILL.md`) so the workflow continues in this same conversation without restarting.
- **Missing workflow MCPs** (wire ONLY after approval, preserving existing JSON keys; note that newly added MCPs require a new session/reload to expose their tools):

  - **Playwright** (`playwright`, optional, stdio) — Inspect desktop and mobile screens after deslopping to verify clean hierarchy and zero overflow. · Config: `{ "command": "npx", "args": ["-y","@playwright/mcp@latest","--headless","--timeout-navigation","15000"] }`
- **Missing runtime dependencies** (run ONLY after approval, then re-run `check` to confirm exit 0; on Linux/WSL, if an installer needs an interactive `sudo` password like `playwright install chrome`, ask the user to run that 1-line command in their own terminal instead of hanging a non-interactive agent shell):

  - **Chrome browser (for Playwright MCP)** (optional, for Playwright MCP) — Playwright MCP requires Chrome installed locally to open pages and capture desktop/mobile screenshots.
    - Check: `command -v google-chrome >/dev/null 2>&1 || command -v google-chrome-stable >/dev/null 2>&1 || test -x /opt/google/chrome/chrome || test -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`
    - Install: `npx --yes playwright install chrome`
- **Skipped optional items:** If the user declines an optional MCP or runtime dependency (or an MCP needs a session reload), **do not call that MCP later in the workflow** — proceed cleanly using source inspection / local fallbacks instead of crashing mid-run.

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
