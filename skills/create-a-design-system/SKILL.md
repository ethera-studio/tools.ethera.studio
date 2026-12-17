---
name: create-a-design-system
description: "How I Create a Design System — Extract visual taste, lock tokens into DESIGN.md, pick primitives, inspect every component on a canvas, and polish interaction feel. Orchestrates: extract-taste, refine-taste, create-design-md, pick-ui-library, component-canvas, emil-design-eng."
---

<!-- Generated from workflows/create-a-design-system/WORKFLOW.md by scripts/sync.mjs — edit WORKFLOW.md instead. -->

## Step 0 · Preflight Check (Auto-Install Missing Skills & MCPs)

Before starting Step 1, verify every nested skill and MCP listed below is available:

1. **Check nested skills:** For each skill below, check whether it is already loaded in your available skills list or present on disk in `.agents/skills/<name>/SKILL.md`, `.claude/skills/<name>/SKILL.md`, `~/.agents/skills/<name>/SKILL.md`, `~/.gemini/config/skills/<name>/SKILL.md`, or `~/.claude/skills/<name>/SKILL.md`.
2. **Install any missing skills immediately:** If any nested skill is missing, run the exact upstream install command(s) below for the missing skill(s) only (project scope `-p -y`, or global `-g -y` if the user prefers):

```bash
npx --yes skills add ibelick/skills --skill extract-taste refine-taste create-design-md component-canvas -p -y
npx --yes skills add emilkowalski/skills --skill pick-ui-library emil-design-eng -p -y
```

3. **Load newly installed skills without restarting:** After installing any missing skill, read its `SKILL.md` directly from `.agents/skills/<name>/SKILL.md` (or `~/.agents/skills/<name>/SKILL.md`) when you reach that step so this workflow runs end-to-end in the current session.
4. **Check workflow MCPs:** Verify whether each MCP below is already active in your tools or configured in the user's MCP config (`~/.gemini/config/mcp_config.json`, `.mcp.json`, `~/.claude.json`, `.cursor/mcp.json`, `~/.cursor/mcp.json`, `opencode.json`, or `~/.config/opencode/opencode.json`).
   - If a **required** MCP is missing: install/add its entry below (preserving existing JSON keys) and tell the user if a session reload is needed to expose its tools.
   - If an **optional** MCP is missing: ask in one short line whether to wire it now or continue without it.

### Workflow MCPs

- **Context7** (`context7`, optional, http) — Pull current docs for Base UI, Radix, and Tailwind v4 so generated components never use stale APIs. · Config: `{ "url": "https://mcp.context7.com/mcp" }`
- **Playwright** (`playwright`, optional, stdio) — Open the component canvas in a real browser to verify layout, focus order, and mobile breakpoints. · Config: `{ "command": "npx", "args": ["-y","@playwright/mcp@latest"] }`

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
