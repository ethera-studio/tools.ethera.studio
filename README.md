# Tony Ethera — Agent Skills Library

> Running collection of the agent skills, plugins, directories, and UI libraries I use across design engineering, architecture, and shipping software — live at [tony.ethera.studio/#stack](https://tony.ethera.studio/#stack).

**40 sources** · **345 skills** · **4 workflows** · **4 MCPs** · **6 directories** · **25 UI libraries** · Machine-readable index: [`skills.json`](./skills.json)

## Quick Install

```bash
# One command — guides you through Install/Remove -> Project/Global -> By Author / By Category / By Workflow -> Agents
npx ethera-skills

# Or jump straight to a workflow (installs its upstream skills + /workflow playbook + MCP setup)
npx ethera-skills --workflow create-a-design-system
```

> **Upstream-first:** Nothing is forked or vendored into a flat directory. Running `npx ethera-skills` lets you pick authors, categories, or end-to-end workflows, then executes each author's own `npx skills add <upstream>` command so lockfiles, plugins, and updates stay native.

## Workflows

| Workflow | Category | Stack | Install |
| --- | --- | --- | --- |
| [**How I Create a Design System**](./workflows/create-a-design-system/WORKFLOW.md) | Design & UI | 6 skills + `/create-a-design-system` + 2 MCPs | `npx ethera-skills --workflow create-a-design-system` |
| [**How I Reduce a Busy AI UI into Core Components**](./workflows/refine-ui/WORKFLOW.md) | Design & UI | 7 skills + `/refine-ui` + 1 MCP | `npx ethera-skills --workflow refine-ui` |
| [**Deslop & Strip AI UI Noise**](./workflows/refine-ui-deslop/WORKFLOW.md) | Design & UI | 5 skills + `/refine-ui-deslop` + 1 MCP | `npx ethera-skills --workflow refine-ui-deslop` |
| [**Fast In-App UI Cleanup (Jakub Trio)**](./workflows/refine-ui-fast/WORKFLOW.md) | Design & UI | 3 skills + `/refine-ui-fast` + 1 MCP | `npx ethera-skills --workflow refine-ui-fast` |

## Sources

| Title | Category | Description | When to use |
| --- | --- | --- | --- |
| [**Matt Pocock**](https://github.com/mattpocock/skills) | Planning & SDLC | Composable planning, domain modeling, TDD, and PR review skills. | Requirements are fuzzy or architecture needs alignment before coding. |
| [**Addy Osmani**](https://github.com/addyosmani/agent-skills) | Planning & SDLC | Full 6-stage SDLC (Define → Ship) with reviewer personas and checklists. | Production builds needing strict specs, security hardening, and web perf. |
| [**Lauren Tan Pstack**](https://github.com/cursor/plugins/tree/main/pstack) | Planning & SDLC | Evidence-first engineering, verification, and adversarial multi-model review. | Bugs are gnarly, migrations are risky, or agents need hard runtime proof. |
| [**Michael Shimeles (rstack)**](https://github.com/michaelshimeles/rstack) | Planning & SDLC | Worktree feature isolation, service-layer code structure, evidence-driven testing, visual before/after diffs, and Greptile PR review loops. | Shipping features in isolated worktrees with evidence-backed testing, visual proof, and bounded Greptile review loops. |
| [**Emil Kowalski**](https://github.com/emilkowalski/skills) | Design & UI | Design engineering craft, spring physics, touch gestures, and animation restraint. | Polishing web or mobile UIs so transitions and interactions feel tactile. |
| [**ibelick**](https://github.com/ibelick/skills) | Design & UI | Taste extraction, UI audits, spatial canvases, product media, and a11y/SEO fixes. | Translating visual references into code or auditing UI taste and motion perf. |
| [**Jakub Krehel**](https://github.com/jakubkrehel/skills) | Design & UI | Modular interface craft covering UI surfaces, motion, typography, OKLCH color, and a11y. | Polishing optical alignment, type scales, OKLCH palettes, and responsive interface craft. |
| [**AWS**](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core) | Cloud & Infra | Official AWS toolkit for CLI auth, live inspection, IAM, Bedrock, CDK, and SDKs. | Operating existing AWS accounts, debugging deployed stacks, or wiring Bedrock. |
| [**Cloudflare**](https://github.com/cloudflare/skills) | Cloud & Infra | Official skills for Workers, Pages, Wrangler/cf CLI, Next.js, Durable Objects, and Turnstile. | Deploying edge apps, debugging 52x/403 errors, or building Cloudflare agents. |
| [**Supabase**](https://github.com/supabase/agent-skills) | Cloud & Infra | Official Supabase and Postgres guardrails for schemas, RLS, Auth, and SQL perf. | Before altering tables, writing migrations, indexing, or auditing RLS policies. |
| [**Railway**](https://github.com/railwayapp/railway-skills) | Cloud & Infra | Official skill for operating Railway services, databases, buckets, and deployments. | Provisioning infra, configuring env vars, or diagnosing live build logs. |
| [**Obsidian**](https://github.com/obsidianmd/obsidian-skills) | Writing & Notes | Official suite for vaults, Bases, JSON Canvas, headless sync, and Defuddle. | Automating vault workflows, visual canvases, or clean web/YouTube extraction. |
| [**Jane Street**](https://github.com/janestreet/agent_skills) | Diagrams & Research | Open-sourced internal Socratic tutoring skill built for deep technical mastery. | Learning a new concept via active diagnostic drills instead of passive reading. |
| [**Monid**](https://github.com/monid-ai/cli) | Diagrams & Research | Unified CLI and tool marketplace for scraping, enrichment, search, and APIs. | Need structured web, social, or company data without building a custom scraper. |
| [**Remotion**](https://github.com/remotion-dev/skills) | Video & Motion | Official React video suite for compositions, captions, maps, Studio, and rendering. | Building data-driven or component-based programmatic videos in React. |
| [**HyperFrames**](https://github.com/heygen-com/hyperframes) | Video & Motion | Official HeyGen suite for deterministic HTML-to-MP4 video, 450+ blocks, and Figma motion. | Authoring launch films, explainers, or remakes in plain HTML/CSS with no React. |
| [**Hairline**](https://github.com/lucasmarkes/hairline) | Design & UI | Pointer-reactive isometric hairline diagrams as self-contained HTML/SVG figures. | Interactive editorial or architectural illustrations for product pages. |
| [**REA**](https://github.com/morluto/rea/tree/main/.cursor-plugin) | Engineering & Architecture | Reverse Engineer Anything — decompile and inspect shipped binaries, JS, and apps. | Claims require analyzing a compiled binary, Electron bundle, or runtime app. |
| [**REA Video**](https://github.com/JuneYaooo/rea-video) | Video & Motion | Shot-by-shot video reverse engineering outputting structured VIDEO.md remake plans. | Dissecting a reference video's shots, overlays, audio, and exact remake steps. |
| [**Show Me**](https://github.com/humanlayer/skills/tree/main/plugins/show-me) | Diagrams & Research | Fast inline chat visuals — call trees, file trees, component trees, diffs, and Mermaid. | Want a quick 5-second diagram right in CLI chat instead of walls of prose. |
| [**Visual Explainer**](https://github.com/nicobailon/visual-explainer) | Diagrams & Research | Rich standalone HTML pages, animated explainers, slide decks, and browser layout checks. | Deep architecture reviews, PR diffs, or motion explainers opened in a browser. |
| [**Beautiful Mermaid**](https://github.com/lukilabs/beautiful-mermaid) | Diagrams & Research | Zero-DOM renderer turning Mermaid into crisp Unicode/ASCII terminal boxes or themed SVGs. | Need clean terminal ASCII diagrams or fast synchronous SVGs without ugly defaults. |
| [**Stageshow**](https://github.com/benjitaylor/skills) | Video & Motion | Animated faux product UI, bento grids, and cursor walkthroughs in React and plain CSS. | Mocking polished hero product shots, feature cards, or animated marketing demos. |
| [**Logo Design**](https://github.com/kaankiziltug/logo-design-skill) | Design & UI | Structured SVG brand identity workflow backed by a 1,400+ real-world logo reference set. | Designing geometric vector marks with real SVG craft audits and review gates. |
| [**Icon Design**](https://github.com/Jaksenc/icon-design) | Design & UI | Match existing app icon sets (Lucide, Heroicons, Radix) or draw crisp custom SVG sets. | Auditing mismatched SVG folders or drawing custom 16px/24px icons cleanly. |
| [**Shaders**](https://github.com/gokayfem/shader-skills) | 3D, Shaders & Games | Procedural GLSL for Shadertoy and WebGL2 with 275 functions, 25 modules, and a bundler. | Writing, debugging, and bundling custom WebGL2 or Shadertoy fragment shaders. |
| [**Inkworks**](https://github.com/Moh4696/inkworks-skill) | 3D, Shaders & Games | Interactive animated 3D how-it-works explainers drawn like technical engineering sheets. | Explaining mechanical systems or hardware flows as interactive 3D line drawings. |
| [**reav**](https://github.com/kunchenguid/reav) | Video & Motion | Timecoded video craft analyzer measuring hooks, pacing, cuts, audio, and framing into recipes. | Extracting measurable pacing, cut timing, loudness, and framing rules from a video. |
| [**Text to CAD**](https://github.com/earthtojake/text-to-cad) | 3D, Shaders & Games | Parametric 3D CAD, engineering drawings, FEA, PCBs, and 3D printing via build123d. | Designing physical parts exported as STEP, STL, GLB, or DXF with manufacturing checks. |
| [**Papercraft**](https://github.com/xikhar/papercraft) | Design & UI | Handcrafted pop-up book and folded cardstock 3D scenes, web pages, and animations. | Giving interactive scenes or web stories a tactile folded-paper diorama aesthetic. |
| [**Pixelcore**](https://github.com/xikhar/pixelcore) | Design & UI | Lit pixel-art games, loops, and UI screens on a zero-dependency WebGL2 deferred engine. | Building pixel art with real-time 2D shadows, bloom, reflections, and controlled palettes. |
| [**Sprite Stacking**](https://github.com/danielwh2/sprite-stacking) | 3D, Shaders & Games | Carve four orthographic pixel-art views into rotatable fake-3D sprite stacks and turntables. | Turning 2D pixel art into rotatable 2.5D sprites for Canvas, Godot, Unity, or Phaser. |
| [**Living ASCII**](https://github.com/yusen-dev/living-ascii) | Video & Motion | Turn still images into seamless looping 3D ASCII strand animations in Three.js and shaders. | Making static artwork breathe as looping kinetic ASCII motion video (MP4). |
| [**Three.js Cinematic**](https://github.com/michaelheina/threejs-cinematic-skill-for-agents) | 3D, Shaders & Games | Turn reference images into real-time cinematic Three.js trailer scenes with post-processing. | Directing multi-shot WebGL trailers with volumetric atmosphere, lens FX, and camera cuts. |
| [**Splat Walkthrough**](https://github.com/michaelrubloff/splat-walkthrough) | 3D, Shaders & Games | Direct 3D Gaussian Splat scans (.ply/.spz) into realistic handheld walkthrough videos. | Turning real-world splat scans into cinematic walkthroughs via Remotion or HyperFrames. |
| [**Sketch to 3D**](https://github.com/dannystuart/sketch-to-3d) | 3D, Shaders & Games | Animate any 3D model as a self-drawing marker sketch that wipes into the real render. | Creating hand-drawn product reveal animations for video or interactive web embeds. |
| [**Image to Sculpt**](https://github.com/gokayfem/image-to-sculpt) | 3D, Shaders & Games | Convert one image into a watertight, measured 3D Blender sculpt with build timelapse. | Reconstructing an object photo into a verified 3D mesh with replayable Blender steps. |
| [**See-Through**](https://github.com/Mariaareadne1/see-through) | 3D, Shaders & Games | Build explodable 3D interactive gadgets in clear late-90s plastic or chrome as single HTML. | Mocking up tactile hand-sized hardware with working buttons and exploded internal parts. |
| [**Game-Anything**](https://github.com/HKUDS/Game-Anything) | 3D, Shaders & Games | Agent-native game creation suite turning any topic or domain into an original playable game. | Building full playable interactive learning or domain-rule games with playtest loops. |
| [**Reference to Game**](https://github.com/gokayfem/reference-to-game) | 3D, Shaders & Games | Convert visual references, clips, or asset sheets into style-faithful Three.js web games. | Prototyping a playable Three.js game that preserves a reference's exact art direction. |

## MCPs

| MCP | Description |
| --- | --- |
| [**Executor**](https://executor.sh) _(Useful Software Co)_ | Unified MCP gateway to search, inspect, and run connected integrations through one endpoint. |
| [**Paper**](https://paper.design/docs/mcp) _(Paper)_ | Read, inspect, and write HTML/CSS-native layouts, artboards, and design tokens directly on Paper canvases. |
| [**Figma**](https://developers.figma.com/docs/figma-mcp-server/) _(Figma)_ | Pull Figma frames, variables, design tokens, and Code Connect component mappings straight into coding agents. |
| [**Supabase**](https://supabase.com/docs/guides/ai-tools/mcp) _(Supabase)_ | Manage Postgres schemas, SQL queries, migrations, edge functions, logs, and preview branches directly from agents. |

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
