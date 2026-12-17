# Tony Ethera — Agent Skills Library

> Running collection of the agent skills, plugins, directories, and UI libraries I use across design engineering, architecture, and shipping software — live at [tony.ethera.studio/#stack](https://tony.ethera.studio/#stack).

**20 sources** · **259 skills** · **6 directories** · **25 UI libraries** · Machine-readable index: [`skills.json`](./skills.json)

## Quick Install

```bash
# Interactive picker — Tab to expand authors, Space to toggle a pack or individual skills
# Detects your installed agents once and runs each author's upstream install command directly
npx -y github:tonyethera/skills

# Preview commands without installing
npx -y github:tonyethera/skills --dry-run

# List all indexed sources and skills
npx -y github:tonyethera/skills --list
```

> **Upstream-first:** Nothing is forked or vendored into a flat directory. Running `npx -y github:tonyethera/skills` lets you pick authors or individual skills, then executes each author's own `npx skills add <upstream>` command so lockfiles, plugins, and updates stay native.

## Sources

| Title | Category | Description | When to use |
| --- | --- | --- | --- |
| [**Matt Pocock**](https://github.com/mattpocock/skills) | SDLC & Planning | Composable planning, domain modeling, TDD, and PR review skills. | Requirements are fuzzy or architecture needs alignment before coding. |
| [**Addy Osmani**](https://github.com/addyosmani/agent-skills) | SDLC & Planning | Full 6-stage SDLC (Define → Ship) with reviewer personas and checklists. | Production builds needing strict specs, security hardening, and web perf. |
| [**Lauren Tan Pstack**](https://github.com/cursor/plugins/tree/main/pstack) | Verification & Review | Evidence-first engineering, verification, and adversarial multi-model review. | Bugs are gnarly, migrations are risky, or agents need hard runtime proof. |
| [**Emil Kowalski**](https://github.com/emilkowalski/skills) | Design & Motion | Design engineering craft, spring physics, touch gestures, and animation restraint. | Polishing web or mobile UIs so transitions and interactions feel tactile. |
| [**ibelick**](https://github.com/ibelick/skills) | Design & Motion | Taste extraction, UI audits, spatial canvases, product media, and a11y/SEO fixes. | Translating visual references into code or auditing UI taste and motion perf. |
| [**AWS**](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core) | Cloud & Data | Official AWS toolkit for CLI auth, live inspection, IAM, Bedrock, CDK, and SDKs. | Operating existing AWS accounts, debugging deployed stacks, or wiring Bedrock. |
| [**Cloudflare**](https://github.com/cloudflare/skills) | Cloud & Data | Official skills for Workers, Pages, Wrangler/cf CLI, Next.js, Durable Objects, and Turnstile. | Deploying edge apps, debugging 52x/403 errors, or building Cloudflare agents. |
| [**Supabase**](https://github.com/supabase/agent-skills) | Cloud & Data | Official Supabase and Postgres guardrails for schemas, RLS, Auth, and SQL perf. | Before altering tables, writing migrations, indexing, or auditing RLS policies. |
| [**Railway**](https://github.com/railwayapp/railway-skills) | Cloud & Data | Official skill for operating Railway services, databases, buckets, and deployments. | Provisioning infra, configuring env vars, or diagnosing live build logs. |
| [**Obsidian**](https://github.com/obsidianmd/obsidian-skills) | Knowledge & Discovery | Official suite for vaults, Bases, JSON Canvas, headless sync, and Defuddle. | Automating vault workflows, visual canvases, or clean web/YouTube extraction. |
| [**Jane Street**](https://github.com/janestreet/agent_skills) | Knowledge & Discovery | Open-sourced internal Socratic tutoring skill built for deep technical mastery. | Learning a new concept via active diagnostic drills instead of passive reading. |
| [**Monid**](https://github.com/monid-ai/cli) | Knowledge & Discovery | Unified CLI and tool marketplace for scraping, enrichment, search, and APIs. | Need structured web, social, or company data without building a custom scraper. |
| [**Remotion**](https://github.com/remotion-dev/skills) | Design & Motion | Official React video suite for compositions, captions, maps, Studio, and rendering. | Building data-driven or component-based programmatic videos in React. |
| [**HyperFrames**](https://github.com/heygen-com/hyperframes) | Design & Motion | Official HeyGen suite for deterministic HTML-to-MP4 video, 450+ blocks, and Figma motion. | Authoring launch films, explainers, or remakes in plain HTML/CSS with no React. |
| [**Hairline**](https://github.com/lucasmarkes/hairline) | Design & Motion | Pointer-reactive isometric hairline diagrams as self-contained HTML/SVG figures. | Interactive editorial or architectural illustrations for product pages. |
| [**REA**](https://github.com/morluto/rea/tree/main/.cursor-plugin) | Engineering & Architecture | Reverse Engineer Anything — decompile and inspect shipped binaries, JS, and apps. | Claims require analyzing a compiled binary, Electron bundle, or runtime app. |
| [**REA Video**](https://github.com/JuneYaooo/rea-video) | Design & Motion | Shot-by-shot video reverse engineering outputting structured VIDEO.md remake plans. | Dissecting a reference video's shots, overlays, audio, and exact remake steps. |
| [**Show Me**](https://github.com/humanlayer/skills/tree/main/plugins/show-me) | Knowledge & Discovery | Fast inline chat visuals — call trees, file trees, component trees, diffs, and Mermaid. | Want a quick 5-second diagram right in CLI chat instead of walls of prose. |
| [**Visual Explainer**](https://github.com/nicobailon/visual-explainer) | Design & Motion | Rich standalone HTML pages, animated explainers, slide decks, and browser layout checks. | Deep architecture reviews, PR diffs, or motion explainers opened in a browser. |
| [**Beautiful Mermaid**](https://github.com/lukilabs/beautiful-mermaid) | Design & Motion | Zero-DOM renderer turning Mermaid into crisp Unicode/ASCII terminal boxes or themed SVGs. | Need clean terminal ASCII diagrams or fast synchronous SVGs without ugly defaults. |

## Directories

| Directory | Description |
| --- | --- |
| [**UI Skills**](https://www.ui-skills.com) _(Julien Thibeaut (ibelick))_ | Curated design-engineering skills directory, npx ui-skills CLI, MCP server, and UI Playbook. |
| [**skills.sh**](https://skills.sh) _(Vercel Labs)_ | Open agent skills directory and leaderboard powering the npx skills add ecosystem. |
| [**getdesign.md**](https://getdesign.md) _(getdesign.md)_ | Curated collection of DESIGN.md design-system breakdowns from top sites to drop into coding agents. |
| [**Context7**](https://context7.com) _(Upstash)_ | Live, version-specific library documentation directory and MCP server for coding agents. |
| [**MCP.so**](https://mcp.so) _(MCP.so)_ | Searchable directory of official and community Model Context Protocol (MCP) servers. |
| [**Codrops Discover**](https://tympanus.net/codrops/discover/) _(Codrops)_ | Curated directory of creative frontend experiments, WebGL demos, open-source libraries, and design engineering tools. |

## UI Libraries

| Library | Description |
| --- | --- |
| [**shadcn/ui**](https://ui.shadcn.com) _(shadcn)_ | Open-code React and Tailwind component system built on accessible primitives you own in your repo. |
| [**21st.dev**](https://21st.dev) _(21st.dev)_ | Production React and Tailwind component registry with MCP and agent skills built for design engineers. |
| [**Base UI**](https://base-ui.com) _(MUI / Base UI)_ | Unstyled, accessible React component primitives for building custom design systems. |
| [**Radix UI**](https://www.radix-ui.com) _(WorkOS)_ | Unstyled, accessible React primitives for dialogs, popovers, tabs, dropdowns, and menus. |
| [**React Aria**](https://react-spectrum.adobe.com/react-aria/) _(Adobe)_ | Extensive accessible React hooks and primitives covering date pickers, tables, trees, drag-and-drop, and color pickers. |
| [**Ark UI**](https://ark-ui.com) _(Chakra Systems)_ | Headless state-machine component suite (Zag.js) across React, Vue, Solid, and Svelte. |
| [**coss ui**](https://coss.com/ui) _(coss)_ | Copy-paste React and Tailwind product UI library built natively on Base UI. |
| [**Origin UI**](https://originui.com) _(Origin UI)_ | Minimal copy-paste Tailwind and React UI building blocks for inputs, tables, calendars, and navigation. |
| [**Untitled UI React**](https://www.untitledui.com/react) _(Untitled UI)_ | Broad B2B SaaS React and Tailwind component library built on React Aria for dashboards, settings, and tables. |
| [**HeroUI**](https://www.heroui.com) _(HeroUI)_ | Full general-purpose React, Tailwind, and React Aria UI library with polished defaults out of the box. |
| [**Mantine**](https://mantine.dev) _(Mantine)_ | Batteries-included React suite with 120+ components, 70+ hooks, forms, dates, charts, spotlight, and rich text. |
| [**Chakra UI**](https://chakra-ui.com) _(Chakra Systems)_ | Full modular React design-system library (v3 on Ark UI) with clean theming and broad component coverage. |
| [**MUI**](https://mui.com) _(MUI)_ | Enterprise React UI suite with Material UI and MUI X DataGrid, Tree View, Date Pickers, and Charts. |
| [**Ant Design**](https://ant.design) _(Ant Group)_ | Enterprise B2B React component system built for dense data tables, admin panels, and complex forms. |
| [**Motion Primitives**](https://motion-primitives.com) _(Julien Thibeaut (ibelick))_ | Open-source React and Tailwind motion component kit for restrained product micro-interactions. |
| [**Animate UI**](https://animate-ui.com) _(Animate UI)_ | Animated shadcn and Base UI primitives, interactive components, and motion icons for React. |
| [**Magic UI**](https://magicui.design) _(Magic UI)_ | Animated React and Tailwind components built for landing pages and product launches. |
| [**React Bits**](https://reactbits.dev) _(David Haz)_ | Open-source collection of interactive React components, text animations, and shader backgrounds. |
| [**Aceternity UI**](https://ui.aceternity.com) _(Aceternity)_ | Copy-paste animated hero, card, and visual marketing components for Tailwind CSS and Motion. |
| [**Cult UI**](https://www.cult-ui.com) _(Cult UI)_ | Crafted shadcn-compatible React components and interactive product UI patterns. |
| [**prompt-kit**](https://www.prompt-kit.com) _(Julien Thibeaut (ibelick))_ | shadcn-based UI component kit for AI chat threads, reasoning steps, prompts, and agent interfaces. |
| [**AI Elements**](https://ai-sdk.dev/elements) _(Vercel)_ | Vercel's shadcn-based UI components for AI SDK apps covering streaming messages, tool calls, and citations. |
| [**Tamagui**](https://tamagui.dev) _(Tamagui)_ | Universal React Native and Web UI kit with an optimizing style compiler for cross-platform apps. |
| [**React Native Reusables**](https://reactnativereusables.com) _(React Native Reusables)_ | shadcn/ui port for React Native and Expo built with NativeWind and accessible RN primitives. |
| [**gluestack-ui**](https://gluestack.io) _(gluestack)_ | Copy-paste universal React Native and Next.js component library styled with NativeWind. |

## Maintaining This Library

Edit [`manifest.json`](./manifest.json) to add or remove repos, descriptions, directories, or UI libraries, then run:

```bash
npm run sync    # Index every skill from every upstream repo and rebuild skills.json & README.md
npm run build   # Fast local rebuild of skills.json & README.md after editing descriptions
npm run check   # Validate manifest.json and skills.json
```
