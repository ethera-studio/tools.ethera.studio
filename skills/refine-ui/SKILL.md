---
name: refine-ui
description: "How I Reduce a Busy AI UI into Core Components — Strip a cluttered AI-generated monolith down to a tight core component set, fix layout hierarchy, deslop surfaces, and lock rules into DESIGN.md. Orchestrates: improve-ui, component-canvas, code-simplification, better-layout, baseline-ui, emil-design-eng, create-design-md."
---

<!-- Generated from workflows/refine-ui/WORKFLOW.md by scripts/sync.mjs — edit WORKFLOW.md instead. -->

## Step 0 · Mandatory Preflight Check (Check All Dependencies & Ask First)

**HARD RULE:** Before reading app code, calling any MCP tool, or starting Step 1, check **every** dependency below in one fast read-only pass. **Never install anything silently, and never call an MCP whose runtime dependencies are missing.**

### 1. Audit Every Dependency First

- **Nested skills:** Check whether every skill listed under `Workflow Skills` is already loaded in your available skills list or present on disk in `.agents/skills/<name>/SKILL.md`, `.claude/skills/<name>/SKILL.md`, `~/.agents/skills/<name>/SKILL.md`, `~/.gemini/config/skills/<name>/SKILL.md`, or `~/.claude/skills/<name>/SKILL.md`.
- **Workflow MCPs:** Check whether each MCP below is both active in your current toolset and configured in the user's MCP config (`~/.gemini/config/mcp_config.json`, `.mcp.json`, `~/.claude.json`, `.cursor/mcp.json`, `~/.cursor/mcp.json`, `opencode.json`, or `~/.config/opencode/opencode.json`).
- **Runtime dependencies:** Run each `check` command below to verify required binaries/browsers/tools actually exist on this machine (do not assume an active MCP server has its browser/binary installed!).

### 2. Ask Before Installing (Stop If Anything Is Missing)

- If **everything is ready**: print a compact 1-line preflight summary (`Preflight ✓`) and proceed directly to Step 1.
- If **anything is missing** (skills, MCP configs, or runtime binaries): **STOP before Step 1**, show a short `✓ ready / ✗ missing` checklist, and ask explicitly:
  > *"You need [missing item(s)] to run `/refine-ui`. Do you want me to install them now (or skip optional items and continue without them)?"*
- **Wait for the user's answer before running any install command.**

### 3. Install Only Approved Items & Re-Verify

- **Missing nested skills** (install ONLY the missing ones after approval):

```bash
npx --yes skills add ibelick/skills --skill improve-ui component-canvas baseline-ui create-design-md -p -y
npx --yes skills add addyosmani/agent-skills --skill code-simplification -p -y
npx --yes skills add jakubkrehel/skills --skill better-layout -p -y
npx --yes skills add emilkowalski/skills --skill emil-design-eng -p -y
```

  After installing, read each newly installed skill's `SKILL.md` straight from `.agents/skills/<name>/SKILL.md` (or `~/.agents/skills/<name>/SKILL.md`) so the workflow continues in this same conversation without restarting.
- **Missing workflow MCPs** (wire ONLY after approval, preserving existing JSON keys; note that newly added MCPs require a new session/reload to expose their tools):

  - **Playwright** (`playwright`, optional, stdio) — Inspect rendered screens and the component canvas across desktop and mobile viewports after each pass. · Config: `{ "command": "npx", "args": ["-y","@playwright/mcp@latest","--headless","--timeout-navigation","15000"] }`
- **Missing runtime dependencies** (run ONLY after approval, then re-run `check` to confirm exit 0; on Linux/WSL, if an installer needs an interactive `sudo` password like `playwright install chrome`, ask the user to run that 1-line command in their own terminal instead of hanging a non-interactive agent shell):

  - **Chrome browser (for Playwright MCP)** (optional, for Playwright MCP) — Playwright MCP requires Chrome installed locally to open pages and capture desktop/mobile screenshots.
    - Check: `command -v google-chrome >/dev/null 2>&1 || command -v google-chrome-stable >/dev/null 2>&1 || test -x /opt/google/chrome/chrome || test -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`
    - Install: `npx --yes playwright install chrome`
- **Skipped optional items:** If the user declines an optional MCP or runtime dependency (or an MCP needs a session reload), **do not call that MCP later in the workflow** — proceed cleanly using source inspection / local fallbacks instead of crashing mid-run.

## Workflow Skills (Execution Order)

1. `improve-ui` (ibelick) — Read-only audit calling out visual clutter, competing hierarchy, and concrete cuts before editing code.
2. `component-canvas` (ibelick) — Render existing components side by side to spot near-duplicates and decide what collapses into a small core set.
3. `code-simplification` (Addy Osmani) — Delete dead branches and split monolithic component files instead of wrapping new abstractions around them.
4. `better-layout` (Jakub Krehel) — Re-establish grouping, alignment, and reading order in code so each view has one clear focal point.
5. `baseline-ui` (ibelick) — Fast deslop pass tightening spacing, typography, borders, and surface noise directly in code.
6. `emil-design-eng` (Emil Kowalski) — Final interaction bar: crisp hover/press/focus states, hit targets, and restrained motion.
7. `create-design-md` (ibelick) — Lock the pruned visual rules into DESIGN.md so future agent sessions do not drift back into clutter.

## Execution Instructions

After Step 0 passes, follow the steps below in strict order — activate and follow one nested skill at a time so competing rules never clash.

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
