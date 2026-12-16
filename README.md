# Tony Ethera — Agent Skills Library

> Running collection of the agent skills, plugins, repos, and directories I use across design engineering, architecture, and shipping software — built for both my agents and employers to inspect at [tony.ethera.studio](https://tony.ethera.studio/).

**17 sources** · **121 installable skills** · **5 directories** · Machine-readable index: [`skills.json`](./skills.json)

## Quick Install

```bash
# Interactive Spacebar picker — choose only the skills this project needs
npx skills add tonyethera/skills

# List available skills without installing
npx skills add tonyethera/skills -l

# Install specific skills globally for an agent
npx skills add tonyethera/skills -s grill-me emil-design-eng supabase-postgres-best-practices -g -y

# Bootstrap the entire library onto a fresh machine
npx skills add tonyethera/skills --all
```

> **Why vendored snapshots?** Every upstream skill in `skills/` is synced from its original open-source repo with full author attribution and license preserved. If an upstream repo is ever deleted or moved, `npm run sync` keeps the last working snapshot intact.

## Sources (Repos, Plugins & Packs)

| Title | Category | Description |
| --- | --- | --- |
| [**Matt Pocock**](https://github.com/mattpocock/skills) | SDLC & Planning | Small, composable skills for getting aligned on what we are building before writing code. My go-to when a problem is fuzzy or on long-lived codebases where domain design matters. |
| [**Addy Osmani**](https://github.com/addyosmani/agent-skills) | SDLC & Planning | Full 6-stage SDLC (Define, Plan, Build, Verify, Review, Ship) with anti-rationalization tables and reviewer personas. Reach for this on production builds, team shipping, security hardening, and web perf. |
| [**Lauren Tan Pstack**](https://github.com/cursor/plugins) | Verification & Review | Evidence-first engineering and verification stack ('the best spec is the code'). Reach for this when bugs are gnarly, migrations are risky, or long-running agents need hard proof it works. |
| [**Emil Kowalski**](https://github.com/emilkowalski/skills) | Design & Motion | Design engineering craft, spring physics, touch gestures, and animation restraint. Used heavily across web and mobile builds like Famealy. |
| [**ibelick**](https://github.com/ibelick/skills) | Design & Motion | Full design-engineering toolkit from Julien Thibeaut (ibelick): taste extraction and refinement, UI audits, spatial canvases, product photography/film, accessibility, metadata, and motion perf. |
| [**AWS**](https://github.com/aws/agent-toolkit-for-aws) | Cloud & Data | Official AWS toolkit for signing in, inspecting existing deployments, securing IAM and secrets, and building across Bedrock, CDK, serverless, and JS/Python SDKs. |
| [**Cloudflare**](https://github.com/cloudflare/skills) | Cloud & Data | Official Cloudflare skills for Workers, Pages, Wrangler and cf CLI, Next.js and framework deployments, Durable Objects, Agents SDK, and Turnstile. |
| [**Supabase**](https://github.com/supabase/agent-skills) | Cloud & Data | Official Supabase and Postgres engineering guardrails covering schema design, RLS security, migrations, and query performance. |
| [**Railway**](https://github.com/railwayapp/railway-skills) | Cloud & Data | Operate Railway services, databases, buckets, domains, and deployments directly from agents. |
| [**Obsidian**](https://github.com/obsidianmd/obsidian-skills) | Knowledge & Discovery | Official Obsidian plugin suite for vaults, Bases, JSON Canvas, headless sync, and clean web-to-markdown extraction. |
| [**Jane Street**](https://github.com/janestreet/agent_skills) | Knowledge & Discovery | Internal agent skills open-sourced by Jane Street, starting with structured Socratic tutoring to build real mastery instead of passive reading. |
| [**Monid**](https://github.com/monid-ai/cli) | Knowledge & Discovery | Unified CLI and tool marketplace for web scraping, data enrichment, social feeds, search, and structured API access. |
| [**Remotion**](https://github.com/remotion-dev/skills) | Design & Motion | Official Remotion skill suite for programmatic React videos: scaffolding, animations, captions, maps, elements, Studio editing, and rendering. |
| [**HyperFrames**](https://github.com/heygen-com/hyperframes) | Design & Motion | Official HeyGen HyperFrames suite for deterministic HTML-to-MP4 video production, 450+ visual blocks, Figma-to-video, slideshows, and Remotion porting. |
| [**Hairline**](https://github.com/lucasmarkes/hairline) | Design & Motion | Pointer-reactive isometric hairline diagrams and editorial figures for product pages and architecture visuals. |
| [**REA**](https://github.com/morluto/rea) | Engineering & Architecture | Reverse Engineer Anything — decompile and inspect shipped native, Electron/JS, mobile, firmware, and browser targets from runtime evidence. |
| [**REA Video**](https://github.com/JuneYaooo/rea-video) | Design & Motion | Reverse-engineer any video shot by shot — classify filmed, AI-generated, or coded footage, break down overlays and audio, and output VIDEO.md remake plans. |

## Skills by Category

_The **Description** column reflects what I personally use each skill for (distinct from the upstream `SKILL.md` description, which is also preserved in [`skills.json`](./skills.json))._

### SDLC & Planning (10)

| Skill | Pack | Description |
| --- | --- | --- |
| [**`grill-me`**](./skills/grill-me/SKILL.md) | [Matt Pocock](https://github.com/mattpocock/skills/tree/main/skills/productivity/grill-me) | Have the agent interrogate my plan and surface hidden decisions before touching code. |
| [**`to-spec`**](./skills/to-spec/SKILL.md) | [Matt Pocock](https://github.com/mattpocock/skills/tree/main/skills/engineering/to-spec) | Turn a rough idea or interview into a tight implementation spec. |
| [**`to-tickets`**](./skills/to-tickets/SKILL.md) | [Matt Pocock](https://github.com/mattpocock/skills/tree/main/skills/engineering/to-tickets) | Slice a spec into small, independently shippable vertical tickets. |
| [**`implement-spec`**](./skills/implement-spec/SKILL.md) | [Matt Pocock](https://github.com/mattpocock/skills/tree/main/skills/engineering/implement-spec) | Execute a written spec systematically against its acceptance criteria. |
| [**`spec-driven-development`**](./skills/spec-driven-development/SKILL.md) | [Addy Osmani](https://github.com/addyosmani/agent-skills/tree/main/skills/spec-driven-development) | Draft a structured PRD covering objectives, boundaries, code style, and testing before building. |
| [**`planning-and-task-breakdown`**](./skills/planning-and-task-breakdown/SKILL.md) | [Addy Osmani](https://github.com/addyosmani/agent-skills/tree/main/skills/planning-and-task-breakdown) | Break a PRD into atomic, verifiable tasks with clear acceptance criteria. |
| [**`incremental-implementation`**](./skills/incremental-implementation/SKILL.md) | [Addy Osmani](https://github.com/addyosmani/agent-skills/tree/main/skills/incremental-implementation) | Ship one thin vertical slice at a time with test-verify-commit discipline. |
| [**`constraint-driven-development`**](./skills/constraint-driven-development/SKILL.md) | [Addy Osmani](https://github.com/addyosmani/agent-skills/tree/main/skills/constraint-driven-development) | Interview and lock in explicit quality constraints into constraints.md up front. |
| [**`shipping-and-launch`**](./skills/shipping-and-launch/SKILL.md) | [Addy Osmani](https://github.com/addyosmani/agent-skills/tree/main/skills/shipping-and-launch) | Final pre-release checklist covering rollout, observability, and launch readiness. |
| [**`sharpen`**](./skills/sharpen/SKILL.md) | [Lauren Tan Pstack](https://github.com/cursor/plugins/tree/main/pstack/skills/sharpen) | Make a task deeper rather than bigger by rewriting the prompt from a top-practitioner angle. |

### Design & Motion (44)

| Skill | Pack | Description |
| --- | --- | --- |
| [**`prototype`**](./skills/prototype/SKILL.md) | [Matt Pocock](https://github.com/mattpocock/skills/tree/main/skills/engineering/prototype) | Spin up a fast throwaway prototype to sanity-check UI feel or state logic. |
| [**`emil-design-eng`**](./skills/emil-design-eng/SKILL.md) | [Emil Kowalski](https://github.com/emilkowalski/skills/tree/main/skills/emil-design-eng) | My baseline design-engineering taste and polish checklist for interactive interfaces. |
| [**`animate`**](./skills/animate/SKILL.md) | [Emil Kowalski](https://github.com/emilkowalski/skills/tree/main/skills/animate) | Craft purposeful, responsive web animations with natural easing and timing. |
| [**`animate-expo`**](./skills/animate-expo/SKILL.md) | [Emil Kowalski](https://github.com/emilkowalski/skills/tree/main/skills/animate-expo) | Build fluid 60fps animations in React Native / Expo apps. |
| [**`animation-performance`**](./skills/animation-performance/SKILL.md) | [Emil Kowalski](https://github.com/emilkowalski/skills/tree/main/skills/animation-performance) | Keep transitions compositor-friendly and jank-free across desktop and mobile. |
| [**`choreograph`**](./skills/choreograph/SKILL.md) | [Emil Kowalski](https://github.com/emilkowalski/skills/tree/main/skills/choreograph) | Sequence multi-element motion transitions so screens feel cohesive rather than noisy. |
| [**`gestures`**](./skills/gestures/SKILL.md) | [Emil Kowalski](https://github.com/emilkowalski/skills/tree/main/skills/gestures) | Tune drag, swipe, and spring gesture physics for native-feeling touch interfaces. |
| [**`apple-design`**](./skills/apple-design/SKILL.md) | [Emil Kowalski](https://github.com/emilkowalski/skills/tree/main/skills/apple-design) | Apply Apple HIG tactile conventions, spacing, and native visual hierarchy. |
| [**`mobile-native`**](./skills/mobile-native/SKILL.md) | [Emil Kowalski](https://github.com/emilkowalski/skills/tree/main/skills/mobile-native) | Make mobile web and native apps feel genuinely native instead of shrunk desktop sites. |
| [**`pick-ui-library`**](./skills/pick-ui-library/SKILL.md) | [Emil Kowalski](https://github.com/emilkowalski/skills/tree/main/skills/pick-ui-library) | Choose the right accessible primitive and component library for a given product. |
| [**`baseline-ui`**](./skills/baseline-ui/SKILL.md) | [ibelick](https://github.com/ibelick/skills/tree/main/skills/baseline-ui) | Fast deslop pass on UI code fixing spacing, hierarchy, typography, and small layout issues. |
| [**`component-canvas`**](./skills/component-canvas/SKILL.md) | [ibelick](https://github.com/ibelick/skills/tree/main/skills/component-canvas) | Build a full-screen pan-and-zoom canvas to inspect existing UI components and their variants side by side. |
| [**`create-canvas`**](./skills/create-canvas/SKILL.md) | [ibelick](https://github.com/ibelick/skills/tree/main/skills/create-canvas) | Build a freeform interactive canvas to explore, compare, and iterate on visual or product concepts. |
| [**`create-design-md`**](./skills/create-design-md/SKILL.md) | [ibelick](https://github.com/ibelick/skills/tree/main/skills/create-design-md) | Reconstruct a repo or site's visual system, design tokens, and UI guidance into a persistent DESIGN.md for agents. |
| [**`device-frames`**](./skills/device-frames/SKILL.md) | [ibelick](https://github.com/ibelick/skills/tree/main/skills/device-frames) | Place screenshots, recordings, or live UI inside realistic phone, tablet, laptop, monitor, or browser frames. |
| [**`extract-taste`**](./skills/extract-taste/SKILL.md) | [ibelick](https://github.com/ibelick/skills/tree/main/skills/extract-taste) | Turn any visual reference (URL, image, video, app) into a live, measured code canvas of its palette, type scale, signature moment, and key UI elements. |
| [**`filming-software`**](./skills/filming-software/SKILL.md) | [ibelick](https://github.com/ibelick/skills/tree/main/skills/filming-software) | Shoot product films and launch loops of software on real screens through a moving lens, rendered frame by frame to MP4. |
| [**`fixing-motion-performance`**](./skills/fixing-motion-performance/SKILL.md) | [ibelick](https://github.com/ibelick/skills/tree/main/skills/fixing-motion-performance) | Audit and fix layout thrashing, non-composited animations, scroll-linked jank, and expensive blur effects. |
| [**`photographing-software`**](./skills/photographing-software/SKILL.md) | [ibelick](https://github.com/ibelick/skills/tree/main/skills/photographing-software) | Create photographic images of software on real devices with camera depth of field, room light, and film finish. |
| [**`refine-taste`**](./skills/refine-taste/SKILL.md) | [ibelick](https://github.com/ibelick/skills/tree/main/skills/refine-taste) | Iterate a taste canvas closer to its source (v2, v3...) by comparing pieces against the original and steering from canvas comments. |
| [**`session-reels`**](./skills/session-reels/SKILL.md) | [ibelick](https://github.com/ibelick/skills/tree/main/skills/session-reels) | Turn past coding-agent sessions into a swipeable local web feed of short visual build reels exportable to MP4. |
| [**`ui-skills-root`**](./skills/ui-skills-root/SKILL.md) | [ibelick](https://github.com/ibelick/skills/tree/main/skills/ui-skills-root) | Select the smallest useful UI Skills context through the ui-skills CLI before starting UI work. |
| [**`remotion-best-practices`**](./skills/remotion-best-practices/SKILL.md) | [Remotion](https://github.com/remotion-dev/skills/tree/main/skills/remotion-best-practices) | Master router across all official Remotion skills and programmatic React video patterns. |
| [**`remotion-captions`**](./skills/remotion-captions/SKILL.md) | [Remotion](https://github.com/remotion-dev/skills/tree/main/skills/remotion-captions) | Transcribe speech and display or animate timed captions in Remotion videos. |
| [**`remotion-create`**](./skills/remotion-create/SKILL.md) | [Remotion](https://github.com/remotion-dev/skills/tree/main/skills/remotion-create) | Scaffold a new Remotion video project and compositions cleanly from scratch. |
| [**`remotion-docs`**](./skills/remotion-docs/SKILL.md) | [Remotion](https://github.com/remotion-dev/skills/tree/main/skills/remotion-docs) | Search official Remotion APIs and documentation directly during video builds. |
| [**`remotion-elements`**](./skills/remotion-elements/SKILL.md) | [Remotion](https://github.com/remotion-dev/skills/tree/main/skills/remotion-elements) | Install reusable Remotion Elements (titles, backgrounds, charts, caption styles) and register libraries. |
| [**`remotion-interactivity`**](./skills/remotion-interactivity/SKILL.md) | [Remotion](https://github.com/remotion-dev/skills/tree/main/skills/remotion-interactivity) | Structure Remotion markup so layers, timing, and styles stay editable inside Remotion Studio. |
| [**`remotion-maps`**](./skills/remotion-maps/SKILL.md) | [Remotion](https://github.com/remotion-dev/skills/tree/main/skills/remotion-maps) | Build animated geographic maps, camera routes, and marker paths in Remotion. |
| [**`remotion-markup`**](./skills/remotion-markup/SKILL.md) | [Remotion](https://github.com/remotion-dev/skills/tree/main/skills/remotion-markup) | Write idiomatic Remotion React markup for animations, typography, layout, timing, and visual effects. |
| [**`remotion-multimedia`**](./skills/remotion-multimedia/SKILL.md) | [Remotion](https://github.com/remotion-dev/skills/tree/main/skills/remotion-multimedia) | Handle media inspection, decoding, and asset pipelines with Mediabunny. |
| [**`remotion-render`**](./skills/remotion-render/SKILL.md) | [Remotion](https://github.com/remotion-dev/skills/tree/main/skills/remotion-render) | Export Remotion videos, still frames, or editable OpenTimelineIO timelines via CLI. |
| [**`remotion-studio`**](./skills/remotion-studio/SKILL.md) | [Remotion](https://github.com/remotion-dev/skills/tree/main/skills/remotion-studio) | Launch and preview compositions interactively inside Remotion Studio. |
| [**`hyperframes`**](./skills/hyperframes/SKILL.md) | [HyperFrames](https://github.com/heygen-com/hyperframes/tree/main/skills/hyperframes) | Core HyperFrames render contract and workflow for authoring, animating, and rendering deterministic HTML-to-MP4 videos. |
| [**`hyperframes-cli`**](./skills/hyperframes-cli/SKILL.md) | [HyperFrames](https://github.com/heygen-com/hyperframes/tree/main/skills/hyperframes-cli) | Use the HyperFrames CLI to scaffold projects, inspect frames, preview timelines, render, and recover from errors. |
| [**`hyperframes-registry`**](./skills/hyperframes-registry/SKILL.md) | [HyperFrames](https://github.com/heygen-com/hyperframes/tree/main/skills/hyperframes-registry) | Pull from ~450 editable HyperFrames visual blocks (titles, kinetic type, overlays, charts, maps, 3D, camera moves). |
| [**`media-use`**](./skills/media-use/SKILL.md) | [HyperFrames](https://github.com/heygen-com/hyperframes/tree/main/skills/media-use) | Source, generate, grade, and mix music, SFX, voiceover, cutouts, and footage for HyperFrames videos. |
| [**`reverse-any-video`**](./skills/reverse-any-video/SKILL.md) | [HyperFrames](https://github.com/heygen-com/hyperframes/tree/main/skills/reverse-any-video) | Recreate any reference video as an editable HyperFrames project verified frame-by-frame against the original. |
| [**`style-sampling`**](./skills/style-sampling/SKILL.md) | [HyperFrames](https://github.com/heygen-com/hyperframes/tree/main/skills/style-sampling) | Produce a new video in a proven visual format (collage, finance, science, or 3D explainer) on any topic. |
| [**`figma`**](./skills/figma/SKILL.md) | [HyperFrames](https://github.com/heygen-com/hyperframes/tree/main/skills/figma) | Turn Figma frames, brand tokens, components, and storyboards into reconstructed HyperFrames motion. |
| [**`slideshow`**](./skills/slideshow/SKILL.md) | [HyperFrames](https://github.com/heygen-com/hyperframes/tree/main/skills/slideshow) | Build live interactive HyperFrames slide decks with fragment reveals, hotspots, and presenter notes. |
| [**`remotion-to-hyperframes`**](./skills/remotion-to-hyperframes/SKILL.md) | [HyperFrames](https://github.com/heygen-com/hyperframes/tree/main/skills/remotion-to-hyperframes) | Port existing Remotion, Lottie, Three.js, Motion Canvas, or After Effects animations into HyperFrames. |
| [**`hairline-create`**](./skills/hairline-create/SKILL.md) | [Hairline](https://github.com/lucasmarkes/hairline/tree/main/skills/hairline-create) | Generate self-contained interactive isometric hairline figures that respond to cursor movement. |
| [**`rea-video`**](./skills/rea-video/SKILL.md) | [REA Video](https://github.com/JuneYaooo/rea-video/tree/main/skills/rea-video) | Dissect reference videos shot by shot (filmed vs AI vs coded, overlays, SFX/BGM, lighting) and produce structured VIDEO.md remake plans. |

### Engineering & Architecture (16)

| Skill | Pack | Description |
| --- | --- | --- |
| [**`domain-modeling`**](./skills/domain-modeling/SKILL.md) | [Matt Pocock](https://github.com/mattpocock/skills/tree/main/skills/engineering/domain-modeling) | Sharpen shared terminology, GLOSSARY.md, and ADRs so the codebase and agents speak one language. |
| [**`codebase-design`**](./skills/codebase-design/SKILL.md) | [Matt Pocock](https://github.com/mattpocock/skills/tree/main/skills/engineering/codebase-design) | Design deep modules and clean seams before abstracting or refactoring. |
| [**`pr`**](./skills/pr/SKILL.md) | [Matt Pocock](https://github.com/mattpocock/skills/tree/main/skills/engineering/pr) | Write clear, scannable pull request descriptions. |
| [**`performance-optimization`**](./skills/performance-optimization/SKILL.md) | [Addy Osmani](https://github.com/addyosmani/agent-skills/tree/main/skills/performance-optimization) | Audit and optimize frontend load speed, rendering performance, and Core Web Vitals. |
| [**`code-simplification`**](./skills/code-simplification/SKILL.md) | [Addy Osmani](https://github.com/addyosmani/agent-skills/tree/main/skills/code-simplification) | Simplify complex working code using Chesterton's fence discipline before deleting anything. |
| [**`architect`**](./skills/architect/SKILL.md) | [Lauren Tan Pstack](https://github.com/cursor/plugins/tree/main/pstack/skills/architect) | Think deeply through system boundaries and trade-offs before large structural changes. |
| [**`statechart`**](./skills/statechart/SKILL.md) | [Lauren Tan Pstack](https://github.com/cursor/plugins/tree/main/pstack/skills/statechart) | Check a TLA+ model or Lean 4 proof and render state transitions and counterexamples as Mermaid diagrams. |
| [**`fixing-metadata`**](./skills/fixing-metadata/SKILL.md) | [ibelick](https://github.com/ibelick/skills/tree/main/skills/fixing-metadata) | Audit and fix page titles, meta descriptions, canonicals, Open Graph tags, Twitter cards, favicons, and JSON-LD. |
| [**`aws-sdk-js-v3-usage`**](./skills/aws-sdk-js-v3-usage/SKILL.md) | [AWS](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core/skills/aws-sdk-js-v3-usage) | Idiomatic AWS SDK for JavaScript v3 (@aws-sdk/*) patterns for TypeScript and Node.js. |
| [**`aws-sdk-python-usage`**](./skills/aws-sdk-python-usage/SKILL.md) | [AWS](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core/skills/aws-sdk-python-usage) | Idiomatic boto3 and botocore patterns for Python services calling AWS APIs. |
| [**`workers-profiling`**](./skills/workers-profiling/SKILL.md) | [Cloudflare](https://github.com/cloudflare/skills/tree/main/skills/workers-profiling) | Profile CPU usage and memory allocation in deployed Workers and Durable Objects. |
| [**`nextjs-on-cloudflare`**](./skills/nextjs-on-cloudflare/SKILL.md) | [Cloudflare](https://github.com/cloudflare/skills/tree/main/skills/nextjs-on-cloudflare) | Build, migrate, and deploy Next.js apps on Cloudflare Workers using vinext or OpenNext. |
| [**`frameworks-on-cloudflare`**](./skills/frameworks-on-cloudflare/SKILL.md) | [Cloudflare](https://github.com/cloudflare/skills/tree/main/skills/frameworks-on-cloudflare) | Deploy Astro, SvelteKit, React Router, TanStack Start, Hono, and React SPAs onto Cloudflare Workers. |
| [**`remotion-saas`**](./skills/remotion-saas/SKILL.md) | [Remotion](https://github.com/remotion-dev/skills/tree/main/skills/remotion-saas) | Architect production SaaS apps with server-side or cloud Remotion video rendering. |
| [**`remotion-upgrade`**](./skills/remotion-upgrade/SKILL.md) | [Remotion](https://github.com/remotion-dev/skills/tree/main/skills/remotion-upgrade) | Safely upgrade Remotion and its related packages across a project. |
| [**`reverse-engineer-anything`**](./skills/reverse-engineer-anything/SKILL.md) | [REA](https://github.com/morluto/rea/tree/main/.agents/skills/reverse-engineer-anything) | Analyze shipped binaries, Electron/JS bundles, firmware, and browser apps via decompilation and passive runtime evidence. |

### Verification & Review (21)

| Skill | Pack | Description |
| --- | --- | --- |
| [**`tdd`**](./skills/tdd/SKILL.md) | [Matt Pocock](https://github.com/mattpocock/skills/tree/main/skills/engineering/tdd) | Red-green-refactor loop for core business logic and deterministic engines. |
| [**`diagnosing-bugs`**](./skills/diagnosing-bugs/SKILL.md) | [Matt Pocock](https://github.com/mattpocock/skills/tree/main/skills/engineering/diagnosing-bugs) | Structured root-cause diagnosis loop for tricky bugs and performance regressions. |
| [**`code-review`**](./skills/code-review/SKILL.md) | [Matt Pocock](https://github.com/mattpocock/skills/tree/main/skills/engineering/code-review) | Dual-axis branch/PR review checking both repo standards and spec fidelity. |
| [**`doubt-driven-development`**](./skills/doubt-driven-development/SKILL.md) | [Addy Osmani](https://github.com/addyosmani/agent-skills/tree/main/skills/doubt-driven-development) | Adversarial fresh-context review (claim -> extract -> doubt -> reconcile) on high-stakes decisions. |
| [**`security-and-hardening`**](./skills/security-and-hardening/SKILL.md) | [Addy Osmani](https://github.com/addyosmani/agent-skills/tree/main/skills/security-and-hardening) | Run a pre-launch security hardening pass on auth, inputs, and irreversible paths. |
| [**`blast-radius`**](./skills/blast-radius/SKILL.md) | [Lauren Tan Pstack](https://github.com/cursor/plugins/tree/main/pstack/skills/blast-radius) | Map every caller, dependency, and risk zone before touching shared infrastructure or migrations. |
| [**`interrogate`**](./skills/interrogate/SKILL.md) | [Lauren Tan Pstack](https://github.com/cursor/plugins/tree/main/pstack/skills/interrogate) | Adversarial multi-model stress test on a change or design where only findings proven by a real run survive. |
| [**`unslop`**](./skills/unslop/SKILL.md) | [Lauren Tan Pstack](https://github.com/cursor/plugins/tree/main/pstack/skills/unslop) | Cut AI tells and sterile phrasing from commit messages, PR descriptions, docs, and human-facing copy. |
| [**`swarm`**](./skills/swarm/SKILL.md) | [Lauren Tan Pstack](https://github.com/cursor/plugins/tree/main/pstack/skills/swarm) | Coordinate parallel agents on complex multi-part investigations or builds. |
| [**`arena`**](./skills/arena/SKILL.md) | [Lauren Tan Pstack](https://github.com/cursor/plugins/tree/main/pstack/skills/arena) | Run multi-axis / multi-model competitive reviews when stakes are high. |
| [**`principle-prove-it-works`**](./skills/principle-prove-it-works/SKILL.md) | [Lauren Tan Pstack](https://github.com/cursor/plugins/tree/main/pstack/skills/principle-prove-it-works) | Require real runtime evidence against the running app rather than trusting green unit tests alone. |
| [**`principle-fix-root-causes`**](./skills/principle-fix-root-causes/SKILL.md) | [Lauren Tan Pstack](https://github.com/cursor/plugins/tree/main/pstack/skills/principle-fix-root-causes) | Enforce fixing underlying failure mechanisms instead of patching symptoms. |
| [**`break-ui`**](./skills/break-ui/SKILL.md) | [Emil Kowalski](https://github.com/emilkowalski/skills/tree/main/skills/break-ui) | Stress-test UI edge cases: long strings, empty states, overflow, and rapid interaction. |
| [**`fixing-accessibility`**](./skills/fixing-accessibility/SKILL.md) | [ibelick](https://github.com/ibelick/skills/tree/main/skills/fixing-accessibility) | Audit and fix ARIA labels, keyboard navigation, focus management, contrast, and WCAG issues. |
| [**`improve-ui`**](./skills/improve-ui/SKILL.md) | [ibelick](https://github.com/ibelick/skills/tree/main/skills/improve-ui) | Read-only UI audit against a product's own design evidence producing self-contained improvement plans without losing identity. |
| [**`aws-iam`**](./skills/aws-iam/SKILL.md) | [AWS](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core/skills/aws-iam) | Verified IAM policy evaluation, trust policy, and permission debugging guardrails. |
| [**`aws-secrets-manager`**](./skills/aws-secrets-manager/SKILL.md) | [AWS](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core/skills/aws-secrets-manager) | Handle AWS Secrets Manager credentials, API keys, and tokens safely without leaking secrets into context. |
| [**`aws-security`**](./skills/aws-security/SKILL.md) | [AWS](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core/skills/aws-security) | AWS security service suitability, WAF/origin overlap, and firewall policy guardrails. |
| [**`aws-investigation`**](./skills/aws-investigation/SKILL.md) | [AWS](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core/skills/aws-investigation) | Investigate live AWS accounts from real deployed artifacts, service logs, and account query evidence. |
| [**`workers-development`**](./skills/workers-development/SKILL.md) | [Cloudflare](https://github.com/cloudflare/skills/tree/main/skills/workers-development) | Run, inspect, seed bindings, and debug Workers locally and in production observability. |
| [**`turnstile-spin`**](./skills/turnstile-spin/SKILL.md) | [Cloudflare](https://github.com/cloudflare/skills/tree/main/skills/turnstile-spin) | Wire up Cloudflare Turnstile bot protection across frontend forms and server-side siteverify. |

### Cloud & Data (18)

| Skill | Pack | Description |
| --- | --- | --- |
| [**`signing-in-to-aws`**](./skills/signing-in-to-aws/SKILL.md) | [AWS](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core/skills/signing-in-to-aws) | Authenticate via aws login, switch --profile across existing AWS accounts, and recover from expired sessions. |
| [**`amazon-bedrock`**](./skills/amazon-bedrock/SKILL.md) | [AWS](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core/skills/amazon-bedrock) | Build generative AI apps on Amazon Bedrock using Converse API, InvokeModel, and Knowledge Bases. |
| [**`aws-cdk`**](./skills/aws-cdk/SKILL.md) | [AWS](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core/skills/aws-cdk) | Author, deploy, and troubleshoot AWS infrastructure stacks with CDK in TypeScript or Python. |
| [**`aws-serverless`**](./skills/aws-serverless/SKILL.md) | [AWS](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core/skills/aws-serverless) | Architect and debug serverless workloads across Lambda, API Gateway, EventBridge, and Step Functions. |
| [**`aws-storage`**](./skills/aws-storage/SKILL.md) | [AWS](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core/skills/aws-storage) | Select, secure, and troubleshoot AWS S3, EFS, and EBS storage configurations and cost trade-offs. |
| [**`aws-database`**](./skills/aws-database/SKILL.md) | [AWS](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core/skills/aws-database) | Choose, configure, and operate AWS databases across RDS, Aurora, and DynamoDB. |
| [**`aws-networking`**](./skills/aws-networking/SKILL.md) | [AWS](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core/skills/aws-networking) | Configure and troubleshoot AWS networking across VPC, Route 53, CloudFront, and routing policies. |
| [**`aws-observability`**](./skills/aws-observability/SKILL.md) | [AWS](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core/skills/aws-observability) | Configure and debug CloudWatch observability, Application Signals, alarms, and telemetry. |
| [**`aws-billing-and-cost-management`**](./skills/aws-billing-and-cost-management/SKILL.md) | [AWS](https://github.com/aws/agent-toolkit-for-aws/tree/main/plugins/aws-core/skills/aws-billing-and-cost-management) | Analyze AWS spend, manage budgets, spot waste, and right-size resources. |
| [**`cloudflare`**](./skills/cloudflare/SKILL.md) | [Cloudflare](https://github.com/cloudflare/skills/tree/main/skills/cloudflare) | Choose the right Cloudflare products and troubleshoot 52x, 1xxx, and 403 edge errors. |
| [**`cf-cli`**](./skills/cf-cli/SKILL.md) | [Cloudflare](https://github.com/cloudflare/skills/tree/main/skills/cf-cli) | Use Cloudflare's official cf CLI 1.0 for init, dev, build, deploy, DNS, D1, KV, R2, and Wrangler migrations. |
| [**`wrangler`**](./skills/wrangler/SKILL.md) | [Cloudflare](https://github.com/cloudflare/skills/tree/main/skills/wrangler) | Run local dev, previews, deployments, and resource management for Wrangler-configured projects. |
| [**`workers-best-practices`**](./skills/workers-best-practices/SKILL.md) | [Cloudflare](https://github.com/cloudflare/skills/tree/main/skills/workers-best-practices) | Production guardrails for writing, reviewing, and configuring Cloudflare Workers. |
| [**`durable-objects`**](./skills/durable-objects/SKILL.md) | [Cloudflare](https://github.com/cloudflare/skills/tree/main/skills/durable-objects) | Build and review stateful coordination and persistent storage with Cloudflare Durable Objects. |
| [**`agents-sdk`**](./skills/agents-sdk/SKILL.md) | [Cloudflare](https://github.com/cloudflare/skills/tree/main/skills/agents-sdk) | Build, debug, and review stateful AI agents using the Cloudflare Agents SDK. |
| [**`supabase`**](./skills/supabase/SKILL.md) | [Supabase](https://github.com/supabase/agent-skills/tree/main/skills/supabase) | Work across Supabase Auth, SSR cookies, Edge Functions, Storage, and Realtime safely. |
| [**`supabase-postgres-best-practices`**](./skills/supabase-postgres-best-practices/SKILL.md) | [Supabase](https://github.com/supabase/agent-skills/tree/main/skills/supabase-postgres-best-practices) | Always load before altering tables, writing migrations, indexing, or auditing RLS policies. |
| [**`use-railway`**](./skills/use-railway/SKILL.md) | [Railway](https://github.com/railwayapp/railway-skills/tree/main/plugins/railway/skills/use-railway) | Provision services, configure env vars, debug build failures, and inspect logs on Railway. |

### Knowledge & Discovery (12)

| Skill | Pack | Description |
| --- | --- | --- |
| [**`research`**](./skills/research/SKILL.md) | [Matt Pocock](https://github.com/mattpocock/skills/tree/main/skills/engineering/research) | Investigate APIs and primary docs thoroughly and capture findings in markdown. |
| [**`writing-for-agents`**](./skills/writing-for-agents/SKILL.md) | [Matt Pocock](https://github.com/mattpocock/skills/tree/main/skills/productivity/writing-for-agents) | Author and tighten my own SKILL.md, AGENTS.md, and CLAUDE.md instructions. |
| [**`obsidian-markdown`**](./skills/obsidian-markdown/SKILL.md) | [Obsidian](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/obsidian-markdown) | Write and edit Obsidian Flavored Markdown with wikilinks, callouts, and frontmatter. |
| [**`obsidian-bases`**](./skills/obsidian-bases/SKILL.md) | [Obsidian](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/obsidian-bases) | Build structured .base database views, filters, and formulas inside Obsidian. |
| [**`obsidian-cli`**](./skills/obsidian-cli/SKILL.md) | [Obsidian](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/obsidian-cli) | Search, update, and automate my Obsidian vault directly from the command line. |
| [**`obsidian-headless`**](./skills/obsidian-headless/SKILL.md) | [Obsidian](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/obsidian-headless) | Run Obsidian Sync and Publish headlessly in CLI or CI workflows. |
| [**`json-canvas`**](./skills/json-canvas/SKILL.md) | [Obsidian](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/json-canvas) | Create and edit spatial .canvas boards for architecture and visual thinking. |
| [**`defuddle`**](./skills/defuddle/SKILL.md) | [Obsidian](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/defuddle) | Extract clean markdown and YouTube transcripts from URLs without scraper bloat. |
| [**`knap`**](./skills/knap/SKILL.md) | [Obsidian](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/knap) | Render structured JSON/CSV or Defuddle output into clean templated markdown notes. |
| [**`socratic-tutor`**](./skills/socratic-tutor/SKILL.md) | [Jane Street](https://github.com/janestreet/agent_skills/tree/master/socratic-tutor) | Turn the agent into a strict Socratic tutor ('teach me X') with diagnostic placement, a 0-5 subskill map, spaced review, and a final mastery check. |
| [**`monid`**](./skills/monid/SKILL.md) | [Monid](https://github.com/monid-ai/cli/tree/main/skills/monid) | Discover and execute hundreds of scraping, enrichment, search, and API endpoints through a single CLI. |
| [**`remotion-license`**](./skills/remotion-license/SKILL.md) | [Remotion](https://github.com/remotion-dev/skills/tree/main/skills/remotion-license) | Navigate Remotion licensing requirements, checkout setup, and team seats. |

## Directories

| Directory | Description |
| --- | --- |
| [**UI Skills**](https://www.ui-skills.com) _(Julien Thibeaut (ibelick))_ | Curated design-engineering skills directory, npx ui-skills CLI, MCP server, and UI Playbook. |
| [**skills.sh**](https://skills.sh) _(Vercel Labs)_ | Open agent skills directory and leaderboard powering the npx skills add ecosystem. |
| [**getdesign.md**](https://getdesign.md) _(getdesign.md)_ | Curated collection of DESIGN.md design-system breakdowns from top sites to drop into coding agents. |
| [**Context7**](https://context7.com) _(Upstash)_ | Live, version-specific library documentation directory and MCP server for coding agents. |
| [**MCP.so**](https://mcp.so) _(MCP.so)_ | Searchable directory of official and community Model Context Protocol (MCP) servers. |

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

Edit [`manifest.json`](./manifest.json) to add repos/plugins, customize your personal `description` or `labels`, or add to `directories`, then run:

```bash
npm run sync    # Pull latest upstream skills, keep backups if any vanish, rebuild docs
npm run build   # Fast local rebuild of skills.json & README.md after editing manifest.json
npm run check   # Validate manifest categories and synced SKILL.md files
```

To add your own custom skill, create `skills/<my-skill>/SKILL.md` and register a source with `"sync": "local"` in `manifest.json`.
