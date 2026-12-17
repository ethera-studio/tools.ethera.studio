---
name: create-a-design-system
description: "How I Create a Design System — Extract visual taste, lock tokens into DESIGN.md, pick primitives, inspect every component on a canvas, and polish interaction feel. Orchestrates: extract-taste, refine-taste, create-design-md, pick-ui-library, component-canvas, emil-design-eng."
---

<!-- Generated from workflows/create-a-design-system/WORKFLOW.md by scripts/sync.mjs — edit WORKFLOW.md instead. -->

## Step 0 · Mandatory Preflight Check (Check All Dependencies & Ask First)

**HARD RULE:** Before reading app code, calling any MCP tool, or starting Step 1, check **every** dependency below in one fast read-only pass. **Never install anything silently, and never call an MCP whose runtime dependencies are missing.**

### 1. Audit Every Dependency First

- **Nested skills:** Check whether every skill listed under `Workflow Skills` is already loaded in your available skills list or present on disk in `.agents/skills/<name>/SKILL.md`, `.claude/skills/<name>/SKILL.md`, `~/.agents/skills/<name>/SKILL.md`, `~/.gemini/config/skills/<name>/SKILL.md`, or `~/.claude/skills/<name>/SKILL.md`.
- **Workflow MCPs:** Check whether each MCP below is both active in your current toolset and configured in the user's MCP config (`~/.gemini/config/mcp_config.json`, `.mcp.json`, `~/.claude.json`, `.cursor/mcp.json`, `~/.cursor/mcp.json`, `opencode.json`, or `~/.config/opencode/opencode.json`).
- **Runtime dependencies:** Run each `check` command below to verify required binaries/browsers/tools actually exist on this machine (do not assume an active MCP server has its browser/binary installed!).

### 2. Ask Before Installing (Stop If Anything Is Missing)

- If **everything is ready**: print a compact 1-line preflight summary (`Preflight ✓`) and proceed directly to Step 1.
- If **anything is missing** (skills, MCP configs, or runtime binaries): **STOP before Step 1**, show a short `✓ ready / ✗ missing` checklist, and ask explicitly:
  > *"You need [missing item(s)] to run `/create-a-design-system`. Do you want me to install them now (or skip optional items and continue without them)?"*
- **Wait for the user's answer before running any install command.**

### 3. Install Only Approved Items & Re-Verify

- **Missing nested skills** (install ONLY the missing ones after approval):

```bash
npx --yes skills add ibelick/skills --skill extract-taste refine-taste create-design-md component-canvas -p -y
npx --yes skills add emilkowalski/skills --skill pick-ui-library emil-design-eng -p -y
```

  After installing, read each newly installed skill's `SKILL.md` straight from `.agents/skills/<name>/SKILL.md` (or `~/.agents/skills/<name>/SKILL.md`) so the workflow continues in this same conversation without restarting.
- **Missing workflow MCPs** (wire ONLY after approval, preserving existing JSON keys; note that newly added MCPs require a new session/reload to expose their tools):

  - **Context7** (`context7`, optional, http) — Pull current docs for Base UI, Radix, and Tailwind v4 so generated components never use stale APIs. · Config: `{ "url": "https://mcp.context7.com/mcp" }`
  - **Playwright** (`playwright`, optional, stdio) — Open the component canvas in a real browser to verify layout, focus order, and mobile breakpoints. · Config: `{ "command": "npx", "args": ["-y","@playwright/mcp@latest","--headless","--timeout-navigation","15000"] }`
- **Missing runtime dependencies** (run ONLY after approval, then re-run `check` to confirm exit 0; on Linux/WSL, if an installer needs an interactive `sudo` password like `playwright install chrome`, ask the user to run that 1-line command in their own terminal instead of hanging a non-interactive agent shell):

  - **Chrome browser (for Playwright MCP)** (optional, for Playwright MCP) — Playwright MCP requires Chrome installed locally to open pages and capture screenshots.
    - Check: `command -v google-chrome >/dev/null 2>&1 || command -v google-chrome-stable >/dev/null 2>&1 || test -x /opt/google/chrome/chrome || test -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`
    - Install: `npx --yes playwright install chrome`
- **Skipped optional items:** If the user declines an optional MCP or runtime dependency (or an MCP needs a session reload), **do not call that MCP later in the workflow** — proceed cleanly using source inspection / local fallbacks instead of crashing mid-run.

## Workflow Skills (Execution Order)

1. `extract-taste` (ibelick) — Pull palette, type scale, spacing, and signature details from visual references onto a live canvas.
2. `refine-taste` (ibelick) — Iterate the canvas across v2/v3 until generic defaults are stripped out.
3. `create-design-md` (ibelick) — Lock tokens, surfaces, typography, and guardrails into a persistent DESIGN.md.
4. `pick-ui-library` (Emil Kowalski) — Pick the right unstyled primitive base (Base UI, Radix, or React Aria) before writing components.
5. `component-canvas` (ibelick) — Build and inspect every core component and variant side by side on a pan-and-zoom canvas.
6. `emil-design-eng` (Emil Kowalski) — Final craft pass on states, hit targets, focus rings, and tactile motion.

## Execution Instructions

After Step 0 passes, follow the steps below in strict order — activate and follow one nested skill at a time so competing rules never clash.

# How I Create a Design System

## Step 1 · Extract Taste (`extract-taste`)

- **Input:** 3–5 concrete references (live URLs, screenshots, or product clips) — never vague adjectives
- **Action:** Run `/extract-taste` to generate a live code canvas measuring palette, type scale, radii, borders, and spacing
- **Output:** Working taste canvas in the browser showing real proportions, not a static moodboard

## Step 2 · Strip Defaults (`refine-taste`)

- **Input:** V1 taste canvas + quick notes on what feels generic or off-brand
- **Action:** Run `/refine-taste` for 1–2 tight rounds comparing side by side against the references
- **Rule:** Cut anything ornamental — drop extra shadows, tighten border contrast, lock 1 display font + 1 body/mono pair

## Step 3 · Lock the Spec (`create-design-md`)

- **Input:** Approved taste canvas
- **Action:** Run `/create-design-md` to write `DESIGN.md` at the repo root
- **Contents:** Color tokens, spacing scale, typography ramp, radius rules, interaction states, and explicit anti-patterns
- **Why:** Every future agent session reads `DESIGN.md` before touching a component

## Step 4 · Pick Primitives (`pick-ui-library`)

- **Input:** Target stack (React web, React Native, or B2B dashboard) + `DESIGN.md`
- **Action:** Run `/pick-ui-library` to lock the headless primitive layer (`Base UI`, `Radix`, or `React Aria`)
- **MCP:** Use `Context7` to fetch current primitive + Tailwind v4 docs before scaffolding tokens
- **Rule:** One primitive foundation per repo — never mix two dialog/popover libraries

## Step 5 · Build on a Component Canvas (`component-canvas`)

- **Input:** `DESIGN.md` + core component list (button, input, card, dialog, tabs, drawer, table)
- **Action:** Run `/component-canvas` to render every component and every state (default, hover, focus, pressed, disabled, error) side by side
- **MCP:** Use `Playwright` to inspect desktop (`1440px`) and mobile (`390px`) views + audit `>= 44px` touch targets

## Step 6 · Interaction & Craft Pass (`emil-design-eng`)

- **Input:** Complete component canvas
- **Action:** Run `/emil-design-eng` to audit easing, hover/press restraint, layout shift, keyboard focus, and empty/long-text edge cases
- **Ship bar:** Zero horizontal overflow, zero generic bounce animations, every interactive control crisp on mouse + keyboard + touch
