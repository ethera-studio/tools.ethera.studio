---
name: beautiful-mermaid
description: Render Mermaid diagrams into crisp Unicode/ASCII terminal box art or themed zero-DOM SVGs using lukilabs/beautiful-mermaid. Use when you need clean terminal-native architecture/sequence/state/ER/XY diagrams without hand-aligning ASCII, or fast synchronous SVG diagrams in React, Markdown, or HTML.
---

# Beautiful Mermaid

Use [`beautiful-mermaid`](https://github.com/lukilabs/beautiful-mermaid) (MIT, zero DOM dependencies, synchronous ELK layout) to turn standard Mermaid syntax into clean Unicode/ASCII art for CLI output or themed SVGs for web/docs.

## Supported Diagram Types

- Flowcharts (`graph TD`, `graph LR`, `flowchart`)
- State diagrams (`stateDiagram-v2`)
- Sequence diagrams (`sequenceDiagram`)
- Class diagrams (`classDiagram`)
- Entity-Relationship diagrams (`erDiagram`)
- XY charts (`xychart-beta` — bar, line, combined)

## Quick Usage

Install in a project or run ephemerally with `bun` / `node`:

```bash
npm install beautiful-mermaid
```

### 1. Crisp Terminal ASCII / Unicode Output

```ts
import { renderMermaidASCII } from "beautiful-mermaid";

const diagram = renderMermaidASCII(`
  graph LR
    Client --> API --> Postgres
`);
console.log(diagram);
```

Prefer this over hand-drawing ASCII boxes when explaining non-trivial flows, state machines, or sequences in CLI output.

### 2. Zero-DOM Synchronous SVG Output

```ts
import { renderMermaidSVG } from "beautiful-mermaid";

const svg = renderMermaidSVG(mermaidCode, {
  bg: "#000000",
  fg: "#ffffff",
  transparent: true,
});
```

- Synchronous by default (safe inside React `useMemo()` with zero flash).
- Use `renderMermaidSVGAsync()` when async execution is preferred.
- Supports 15 built-in themes, Shiki/VS Code themes, and 2-color mono mode via `bg` and `fg`.
