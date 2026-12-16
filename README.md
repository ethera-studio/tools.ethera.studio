# Tony Ethera — Agent Skills Library

> Running collection of the agent skills, plugins, repos, and directories I use across design engineering, architecture, and shipping software — built for both my agents and employers to inspect at [tony.ethera.studio](https://tony.ethera.studio/).

**10 sources** · **69 installable skills** · **1 directory** · Machine-readable index: [`skills.json`](./skills.json)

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

| Title | Type | Category | Labels | Description | Skills |
| --- | --- | --- | --- | --- | ---: |
| [**Matt Pocock Skills**](https://github.com/mattpocock/skills) | `skill-repo` | SDLC & Planning | `daily-driver` `planning` | Small, composable skills for getting aligned on what we are building before writing code. My go-to when a problem is fuzzy or on long-lived codebases where domain design matters. | 13 |
| [**Addy Osmani Agent Skills**](https://github.com/addyosmani/agent-skills) | `skill-repo` | SDLC & Planning | `sdlc` `production` | Full 6-stage SDLC (Define, Plan, Build, Verify, Review, Ship) with anti-rationalization tables and reviewer personas. Reach for this on production builds, team shipping, security hardening, and web perf. | 9 |
| [**pstack (Lauren Tan)**](https://github.com/cursor/plugins) | `plugin` | Verification & Review | `official` `cursor` `verification` | Evidence-first engineering and verification stack ('the best spec is the code'). Reach for this when bugs are gnarly, migrations are risky, or long-running agents need hard proof it works. | 10 |
| [**Emil Kowalski Skills**](https://github.com/emilkowalski/skills) | `skill-repo` | Design & Motion | `daily-driver` `motion` | Design engineering craft, spring physics, touch gestures, and animation restraint. Used heavily across web and mobile builds like Famealy. | 10 |
| [**Hairline**](https://github.com/lucasmarkes/hairline) | `skill-repo` | Design & Motion | `isometric` `svg` | Pointer-reactive isometric hairline diagrams and editorial figures for product pages and architecture visuals. | 1 |
| [**ibelick Skills**](https://github.com/ibelick/skills) | `skill-repo` | Design & Motion | `taste` `design-eng` | Full design-engineering toolkit from Julien Thibeaut (ibelick): taste extraction and refinement, UI audits, spatial canvases, product photography/film, accessibility, metadata, and motion perf. | 15 |
| [**Supabase Agent Skills**](https://github.com/supabase/agent-skills) | `skill-repo` | Cloud & Data | `official` `daily-driver` `postgres` | Official Supabase and Postgres engineering guardrails covering schema design, RLS security, migrations, and query performance. | 2 |
| [**Railway Skills**](https://github.com/railwayapp/railway-skills) | `plugin` | Cloud & Data | `official` `infra` `deploy` | Operate Railway services, databases, buckets, domains, and deployments directly from agents. | 1 |
| [**Obsidian Skills**](https://github.com/obsidianmd/obsidian-skills) | `plugin` | Knowledge & Discovery | `official` `vaults` `cli` | Official Obsidian plugin suite for vaults, Bases, JSON Canvas, headless sync, and clean web-to-markdown extraction. | 7 |
| [**Jane Street Agent Skills**](https://github.com/janestreet/agent_skills) | `skill-repo` | Knowledge & Discovery | `official` `learning` | Internal agent skills open-sourced by Jane Street, starting with structured Socratic tutoring to build real mastery instead of passive reading. | 1 |

## Skills by Category

_The **Description** column reflects what I personally use each skill for (distinct from the upstream `SKILL.md` description, which is also preserved in [`skills.json`](./skills.json))._

### SDLC & Planning (10)

| Skill | Pack | Type | Labels | Description |
| --- | --- | --- | --- | --- |
| [**`grill-me`**](./skills/grill-me/SKILL.md) | [Matt Pocock Skills](https://github.com/mattpocock/skills/tree/main/skills/productivity/grill-me) | `skill-repo` | `daily-driver` `planning` `discovery` | Have the agent interrogate my plan and surface hidden decisions before touching code. |
| [**`to-spec`**](./skills/to-spec/SKILL.md) | [Matt Pocock Skills](https://github.com/mattpocock/skills/tree/main/skills/engineering/to-spec) | `skill-repo` | `daily-driver` `planning` | Turn a rough idea or interview into a tight implementation spec. |
| [**`to-tickets`**](./skills/to-tickets/SKILL.md) | [Matt Pocock Skills](https://github.com/mattpocock/skills/tree/main/skills/engineering/to-tickets) | `skill-repo` | `daily-driver` `planning` | Slice a spec into small, independently shippable vertical tickets. |
| [**`implement-spec`**](./skills/implement-spec/SKILL.md) | [Matt Pocock Skills](https://github.com/mattpocock/skills/tree/main/skills/engineering/implement-spec) | `skill-repo` | `daily-driver` `planning` `execution` | Execute a written spec systematically against its acceptance criteria. |
| [**`spec-driven-development`**](./skills/spec-driven-development/SKILL.md) | [Addy Osmani Agent Skills](https://github.com/addyosmani/agent-skills/tree/main/skills/spec-driven-development) | `skill-repo` | `sdlc` `production` `prd` | Draft a structured PRD covering objectives, boundaries, code style, and testing before building. |
| [**`planning-and-task-breakdown`**](./skills/planning-and-task-breakdown/SKILL.md) | [Addy Osmani Agent Skills](https://github.com/addyosmani/agent-skills/tree/main/skills/planning-and-task-breakdown) | `skill-repo` | `sdlc` `production` `planning` | Break a PRD into atomic, verifiable tasks with clear acceptance criteria. |
| [**`incremental-implementation`**](./skills/incremental-implementation/SKILL.md) | [Addy Osmani Agent Skills](https://github.com/addyosmani/agent-skills/tree/main/skills/incremental-implementation) | `skill-repo` | `sdlc` `production` `execution` | Ship one thin vertical slice at a time with test-verify-commit discipline. |
| [**`constraint-driven-development`**](./skills/constraint-driven-development/SKILL.md) | [Addy Osmani Agent Skills](https://github.com/addyosmani/agent-skills/tree/main/skills/constraint-driven-development) | `skill-repo` | `sdlc` `production` `quality-bar` | Interview and lock in explicit quality constraints into constraints.md up front. |
| [**`shipping-and-launch`**](./skills/shipping-and-launch/SKILL.md) | [Addy Osmani Agent Skills](https://github.com/addyosmani/agent-skills/tree/main/skills/shipping-and-launch) | `skill-repo` | `sdlc` `production` `release` | Final pre-release checklist covering rollout, observability, and launch readiness. |
| [**`sharpen`**](./skills/sharpen/SKILL.md) | [pstack (Lauren Tan)](https://github.com/cursor/plugins/tree/main/pstack/skills/sharpen) | `plugin` | `cursor` `verification` `prompting` `craft` | Make a task deeper rather than bigger by rewriting the prompt from a top-practitioner angle. |

### Design & Motion (23)

| Skill | Pack | Type | Labels | Description |
| --- | --- | --- | --- | --- |
| [**`prototype`**](./skills/prototype/SKILL.md) | [Matt Pocock Skills](https://github.com/mattpocock/skills/tree/main/skills/engineering/prototype) | `skill-repo` | `daily-driver` `planning` `prototyping` | Spin up a fast throwaway prototype to sanity-check UI feel or state logic. |
| [**`emil-design-eng`**](./skills/emil-design-eng/SKILL.md) | [Emil Kowalski Skills](https://github.com/emilkowalski/skills/tree/main/skills/emil-design-eng) | `skill-repo` | `daily-driver` `motion` `ui` | My baseline design-engineering taste and polish checklist for interactive interfaces. |
| [**`animate`**](./skills/animate/SKILL.md) | [Emil Kowalski Skills](https://github.com/emilkowalski/skills/tree/main/skills/animate) | `skill-repo` | `daily-driver` `motion` `web` | Craft purposeful, responsive web animations with natural easing and timing. |
| [**`animate-expo`**](./skills/animate-expo/SKILL.md) | [Emil Kowalski Skills](https://github.com/emilkowalski/skills/tree/main/skills/animate-expo) | `skill-repo` | `daily-driver` `motion` `mobile` `expo` | Build fluid 60fps animations in React Native / Expo apps. |
| [**`animation-performance`**](./skills/animation-performance/SKILL.md) | [Emil Kowalski Skills](https://github.com/emilkowalski/skills/tree/main/skills/animation-performance) | `skill-repo` | `daily-driver` `motion` `perf` | Keep transitions compositor-friendly and jank-free across desktop and mobile. |
| [**`choreograph`**](./skills/choreograph/SKILL.md) | [Emil Kowalski Skills](https://github.com/emilkowalski/skills/tree/main/skills/choreograph) | `skill-repo` | `daily-driver` `motion` | Sequence multi-element motion transitions so screens feel cohesive rather than noisy. |
| [**`gestures`**](./skills/gestures/SKILL.md) | [Emil Kowalski Skills](https://github.com/emilkowalski/skills/tree/main/skills/gestures) | `skill-repo` | `daily-driver` `motion` `mobile` `interaction` | Tune drag, swipe, and spring gesture physics for native-feeling touch interfaces. |
| [**`apple-design`**](./skills/apple-design/SKILL.md) | [Emil Kowalski Skills](https://github.com/emilkowalski/skills/tree/main/skills/apple-design) | `skill-repo` | `daily-driver` `motion` `ios` `craft` | Apply Apple HIG tactile conventions, spacing, and native visual hierarchy. |
| [**`mobile-native`**](./skills/mobile-native/SKILL.md) | [Emil Kowalski Skills](https://github.com/emilkowalski/skills/tree/main/skills/mobile-native) | `skill-repo` | `daily-driver` `motion` `mobile` `ios` | Make mobile web and native apps feel genuinely native instead of shrunk desktop sites. |
| [**`pick-ui-library`**](./skills/pick-ui-library/SKILL.md) | [Emil Kowalski Skills](https://github.com/emilkowalski/skills/tree/main/skills/pick-ui-library) | `skill-repo` | `daily-driver` `motion` `ui` `architecture` | Choose the right accessible primitive and component library for a given product. |
| [**`hairline-create`**](./skills/hairline-create/SKILL.md) | [Hairline](https://github.com/lucasmarkes/hairline/tree/main/skills/hairline-create) | `skill-repo` | `isometric` `svg` `visuals` | Generate self-contained interactive isometric hairline figures that respond to cursor movement. |
| [**`baseline-ui`**](./skills/baseline-ui/SKILL.md) | [ibelick Skills](https://github.com/ibelick/skills/tree/main/skills/baseline-ui) | `skill-repo` | `taste` `design-eng` `ui` `cleanup` | Fast deslop pass on UI code fixing spacing, hierarchy, typography, and small layout issues. |
| [**`component-canvas`**](./skills/component-canvas/SKILL.md) | [ibelick Skills](https://github.com/ibelick/skills/tree/main/skills/component-canvas) | `skill-repo` | `taste` `design-eng` `canvas` `components` | Build a full-screen pan-and-zoom canvas to inspect existing UI components and their variants side by side. |
| [**`create-canvas`**](./skills/create-canvas/SKILL.md) | [ibelick Skills](https://github.com/ibelick/skills/tree/main/skills/create-canvas) | `skill-repo` | `taste` `design-eng` `canvas` `exploration` | Build a freeform interactive canvas to explore, compare, and iterate on visual or product concepts. |
| [**`create-design-md`**](./skills/create-design-md/SKILL.md) | [ibelick Skills](https://github.com/ibelick/skills/tree/main/skills/create-design-md) | `skill-repo` | `taste` `design-eng` `design-system` `tokens` | Reconstruct a repo or site's visual system, design tokens, and UI guidance into a persistent DESIGN.md for agents. |
| [**`device-frames`**](./skills/device-frames/SKILL.md) | [ibelick Skills](https://github.com/ibelick/skills/tree/main/skills/device-frames) | `skill-repo` | `taste` `design-eng` `mockups` `launch` | Place screenshots, recordings, or live UI inside realistic phone, tablet, laptop, monitor, or browser frames. |
| [**`extract-taste`**](./skills/extract-taste/SKILL.md) | [ibelick Skills](https://github.com/ibelick/skills/tree/main/skills/extract-taste) | `skill-repo` | `taste` `design-eng` `canvas` | Turn any visual reference (URL, image, video, app) into a live, measured code canvas of its palette, type scale, signature moment, and key UI elements. |
| [**`filming-software`**](./skills/filming-software/SKILL.md) | [ibelick Skills](https://github.com/ibelick/skills/tree/main/skills/filming-software) | `skill-repo` | `taste` `design-eng` `video` `launch` | Shoot product films and launch loops of software on real screens through a moving lens, rendered frame by frame to MP4. |
| [**`fixing-motion-performance`**](./skills/fixing-motion-performance/SKILL.md) | [ibelick Skills](https://github.com/ibelick/skills/tree/main/skills/fixing-motion-performance) | `skill-repo` | `taste` `design-eng` `motion` `perf` | Audit and fix layout thrashing, non-composited animations, scroll-linked jank, and expensive blur effects. |
| [**`photographing-software`**](./skills/photographing-software/SKILL.md) | [ibelick Skills](https://github.com/ibelick/skills/tree/main/skills/photographing-software) | `skill-repo` | `taste` `design-eng` `photography` `launch` | Create photographic images of software on real devices with camera depth of field, room light, and film finish. |
| [**`refine-taste`**](./skills/refine-taste/SKILL.md) | [ibelick Skills](https://github.com/ibelick/skills/tree/main/skills/refine-taste) | `skill-repo` | `taste` `design-eng` `iteration` | Iterate a taste canvas closer to its source (v2, v3...) by comparing pieces against the original and steering from canvas comments. |
| [**`session-reels`**](./skills/session-reels/SKILL.md) | [ibelick Skills](https://github.com/ibelick/skills/tree/main/skills/session-reels) | `skill-repo` | `taste` `design-eng` `recap` `video` | Turn past coding-agent sessions into a swipeable local web feed of short visual build reels exportable to MP4. |
| [**`ui-skills-root`**](./skills/ui-skills-root/SKILL.md) | [ibelick Skills](https://github.com/ibelick/skills/tree/main/skills/ui-skills-root) | `skill-repo` | `taste` `design-eng` `constraints` `cli` | Select the smallest useful UI Skills context through the ui-skills CLI before starting UI work. |

### Engineering & Architecture (8)

| Skill | Pack | Type | Labels | Description |
| --- | --- | --- | --- | --- |
| [**`domain-modeling`**](./skills/domain-modeling/SKILL.md) | [Matt Pocock Skills](https://github.com/mattpocock/skills/tree/main/skills/engineering/domain-modeling) | `skill-repo` | `daily-driver` `planning` `architecture` `glossary` | Sharpen shared terminology, GLOSSARY.md, and ADRs so the codebase and agents speak one language. |
| [**`codebase-design`**](./skills/codebase-design/SKILL.md) | [Matt Pocock Skills](https://github.com/mattpocock/skills/tree/main/skills/engineering/codebase-design) | `skill-repo` | `daily-driver` `planning` `architecture` `deep-modules` | Design deep modules and clean seams before abstracting or refactoring. |
| [**`pr`**](./skills/pr/SKILL.md) | [Matt Pocock Skills](https://github.com/mattpocock/skills/tree/main/skills/engineering/pr) | `skill-repo` | `daily-driver` `planning` `git` | Write clear, scannable pull request descriptions. |
| [**`performance-optimization`**](./skills/performance-optimization/SKILL.md) | [Addy Osmani Agent Skills](https://github.com/addyosmani/agent-skills/tree/main/skills/performance-optimization) | `skill-repo` | `sdlc` `production` `web-perf` `core-web-vitals` | Audit and optimize frontend load speed, rendering performance, and Core Web Vitals. |
| [**`code-simplification`**](./skills/code-simplification/SKILL.md) | [Addy Osmani Agent Skills](https://github.com/addyosmani/agent-skills/tree/main/skills/code-simplification) | `skill-repo` | `sdlc` `production` `refactoring` | Simplify complex working code using Chesterton's fence discipline before deleting anything. |
| [**`architect`**](./skills/architect/SKILL.md) | [pstack (Lauren Tan)](https://github.com/cursor/plugins/tree/main/pstack/skills/architect) | `plugin` | `cursor` `verification` `architecture` | Think deeply through system boundaries and trade-offs before large structural changes. |
| [**`statechart`**](./skills/statechart/SKILL.md) | [pstack (Lauren Tan)](https://github.com/cursor/plugins/tree/main/pstack/skills/statechart) | `plugin` | `cursor` `verification` `formal-verification` `tla-plus` | Check a TLA+ model or Lean 4 proof and render state transitions and counterexamples as Mermaid diagrams. |
| [**`fixing-metadata`**](./skills/fixing-metadata/SKILL.md) | [ibelick Skills](https://github.com/ibelick/skills/tree/main/skills/fixing-metadata) | `skill-repo` | `taste` `design-eng` `metadata` `og` | Audit and fix page titles, meta descriptions, canonicals, Open Graph tags, Twitter cards, favicons, and JSON-LD. |

### Verification & Review (15)

| Skill | Pack | Type | Labels | Description |
| --- | --- | --- | --- | --- |
| [**`tdd`**](./skills/tdd/SKILL.md) | [Matt Pocock Skills](https://github.com/mattpocock/skills/tree/main/skills/engineering/tdd) | `skill-repo` | `daily-driver` `planning` `testing` | Red-green-refactor loop for core business logic and deterministic engines. |
| [**`diagnosing-bugs`**](./skills/diagnosing-bugs/SKILL.md) | [Matt Pocock Skills](https://github.com/mattpocock/skills/tree/main/skills/engineering/diagnosing-bugs) | `skill-repo` | `daily-driver` `planning` `debugging` | Structured root-cause diagnosis loop for tricky bugs and performance regressions. |
| [**`code-review`**](./skills/code-review/SKILL.md) | [Matt Pocock Skills](https://github.com/mattpocock/skills/tree/main/skills/engineering/code-review) | `skill-repo` | `daily-driver` `planning` `review` | Dual-axis branch/PR review checking both repo standards and spec fidelity. |
| [**`doubt-driven-development`**](./skills/doubt-driven-development/SKILL.md) | [Addy Osmani Agent Skills](https://github.com/addyosmani/agent-skills/tree/main/skills/doubt-driven-development) | `skill-repo` | `sdlc` `production` `adversarial-review` | Adversarial fresh-context review (claim -> extract -> doubt -> reconcile) on high-stakes decisions. |
| [**`security-and-hardening`**](./skills/security-and-hardening/SKILL.md) | [Addy Osmani Agent Skills](https://github.com/addyosmani/agent-skills/tree/main/skills/security-and-hardening) | `skill-repo` | `sdlc` `production` `security` | Run a pre-launch security hardening pass on auth, inputs, and irreversible paths. |
| [**`blast-radius`**](./skills/blast-radius/SKILL.md) | [pstack (Lauren Tan)](https://github.com/cursor/plugins/tree/main/pstack/skills/blast-radius) | `plugin` | `cursor` `verification` `migrations` `risk` | Map every caller, dependency, and risk zone before touching shared infrastructure or migrations. |
| [**`interrogate`**](./skills/interrogate/SKILL.md) | [pstack (Lauren Tan)](https://github.com/cursor/plugins/tree/main/pstack/skills/interrogate) | `plugin` | `cursor` `verification` `adversarial-review` `multi-model` | Adversarial multi-model stress test on a change or design where only findings proven by a real run survive. |
| [**`unslop`**](./skills/unslop/SKILL.md) | [pstack (Lauren Tan)](https://github.com/cursor/plugins/tree/main/pstack/skills/unslop) | `plugin` | `cursor` `verification` `daily-driver` `writing` | Cut AI tells and sterile phrasing from commit messages, PR descriptions, docs, and human-facing copy. |
| [**`swarm`**](./skills/swarm/SKILL.md) | [pstack (Lauren Tan)](https://github.com/cursor/plugins/tree/main/pstack/skills/swarm) | `plugin` | `cursor` `verification` `multi-agent` | Coordinate parallel agents on complex multi-part investigations or builds. |
| [**`arena`**](./skills/arena/SKILL.md) | [pstack (Lauren Tan)](https://github.com/cursor/plugins/tree/main/pstack/skills/arena) | `plugin` | `cursor` `verification` `multi-model` `review` | Run multi-axis / multi-model competitive reviews when stakes are high. |
| [**`principle-prove-it-works`**](./skills/principle-prove-it-works/SKILL.md) | [pstack (Lauren Tan)](https://github.com/cursor/plugins/tree/main/pstack/skills/principle-prove-it-works) | `plugin` | `cursor` `verification` `evidence` | Require real runtime evidence against the running app rather than trusting green unit tests alone. |
| [**`principle-fix-root-causes`**](./skills/principle-fix-root-causes/SKILL.md) | [pstack (Lauren Tan)](https://github.com/cursor/plugins/tree/main/pstack/skills/principle-fix-root-causes) | `plugin` | `cursor` `verification` `debugging` | Enforce fixing underlying failure mechanisms instead of patching symptoms. |
| [**`break-ui`**](./skills/break-ui/SKILL.md) | [Emil Kowalski Skills](https://github.com/emilkowalski/skills/tree/main/skills/break-ui) | `skill-repo` | `daily-driver` `motion` `ui-qa` | Stress-test UI edge cases: long strings, empty states, overflow, and rapid interaction. |
| [**`fixing-accessibility`**](./skills/fixing-accessibility/SKILL.md) | [ibelick Skills](https://github.com/ibelick/skills/tree/main/skills/fixing-accessibility) | `skill-repo` | `taste` `design-eng` `accessibility` `wcag` | Audit and fix ARIA labels, keyboard navigation, focus management, contrast, and WCAG issues. |
| [**`improve-ui`**](./skills/improve-ui/SKILL.md) | [ibelick Skills](https://github.com/ibelick/skills/tree/main/skills/improve-ui) | `skill-repo` | `taste` `design-eng` `ui-audit` `design-system` | Read-only UI audit against a product's own design evidence producing self-contained improvement plans without losing identity. |

### Cloud & Data (3)

| Skill | Pack | Type | Labels | Description |
| --- | --- | --- | --- | --- |
| [**`supabase`**](./skills/supabase/SKILL.md) | [Supabase Agent Skills](https://github.com/supabase/agent-skills/tree/main/skills/supabase) | `skill-repo` | `daily-driver` `postgres` `supabase` `auth` `rls` | Work across Supabase Auth, SSR cookies, Edge Functions, Storage, and Realtime safely. |
| [**`supabase-postgres-best-practices`**](./skills/supabase-postgres-best-practices/SKILL.md) | [Supabase Agent Skills](https://github.com/supabase/agent-skills/tree/main/skills/supabase-postgres-best-practices) | `skill-repo` | `daily-driver` `postgres` `sql` | Always load before altering tables, writing migrations, indexing, or auditing RLS policies. |
| [**`use-railway`**](./skills/use-railway/SKILL.md) | [Railway Skills](https://github.com/railwayapp/railway-skills/tree/main/plugins/railway/skills/use-railway) | `plugin` | `infra` `deploy` `railway` | Provision services, configure env vars, debug build failures, and inspect logs on Railway. |

### Knowledge & Discovery (10)

| Skill | Pack | Type | Labels | Description |
| --- | --- | --- | --- | --- |
| [**`research`**](./skills/research/SKILL.md) | [Matt Pocock Skills](https://github.com/mattpocock/skills/tree/main/skills/engineering/research) | `skill-repo` | `daily-driver` `planning` `research` | Investigate APIs and primary docs thoroughly and capture findings in markdown. |
| [**`writing-for-agents`**](./skills/writing-for-agents/SKILL.md) | [Matt Pocock Skills](https://github.com/mattpocock/skills/tree/main/skills/productivity/writing-for-agents) | `skill-repo` | `daily-driver` `planning` `meta` `skills` | Author and tighten my own SKILL.md, AGENTS.md, and CLAUDE.md instructions. |
| [**`obsidian-markdown`**](./skills/obsidian-markdown/SKILL.md) | [Obsidian Skills](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/obsidian-markdown) | `plugin` | `vaults` `cli` `obsidian` `notes` | Write and edit Obsidian Flavored Markdown with wikilinks, callouts, and frontmatter. |
| [**`obsidian-bases`**](./skills/obsidian-bases/SKILL.md) | [Obsidian Skills](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/obsidian-bases) | `plugin` | `vaults` `cli` `obsidian` `databases` | Build structured .base database views, filters, and formulas inside Obsidian. |
| [**`obsidian-cli`**](./skills/obsidian-cli/SKILL.md) | [Obsidian Skills](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/obsidian-cli) | `plugin` | `vaults` `cli` `obsidian` | Search, update, and automate my Obsidian vault directly from the command line. |
| [**`obsidian-headless`**](./skills/obsidian-headless/SKILL.md) | [Obsidian Skills](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/obsidian-headless) | `plugin` | `vaults` `cli` `obsidian` `sync` | Run Obsidian Sync and Publish headlessly in CLI or CI workflows. |
| [**`json-canvas`**](./skills/json-canvas/SKILL.md) | [Obsidian Skills](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/json-canvas) | `plugin` | `vaults` `cli` `obsidian` `canvas` | Create and edit spatial .canvas boards for architecture and visual thinking. |
| [**`defuddle`**](./skills/defuddle/SKILL.md) | [Obsidian Skills](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/defuddle) | `plugin` | `vaults` `cli` `extraction` `research` | Extract clean markdown and YouTube transcripts from URLs without scraper bloat. |
| [**`knap`**](./skills/knap/SKILL.md) | [Obsidian Skills](https://github.com/obsidianmd/obsidian-skills/tree/main/plugins/obsidian/skills/knap) | `plugin` | `vaults` `cli` `templates` | Render structured JSON/CSV or Defuddle output into clean templated markdown notes. |
| [**`socratic-tutor`**](./skills/socratic-tutor/SKILL.md) | [Jane Street Agent Skills](https://github.com/janestreet/agent_skills/tree/master/socratic-tutor) | `skill-repo` | `learning` `mastery` `teach` | Turn the agent into a strict Socratic tutor ('teach me X') with diagnostic placement, a 0-5 subskill map, spaced review, and a final mastery check. |

## Directories

| Directory | Description |
| --- | --- |
| [**UI Skills**](https://www.ui-skills.com) _(Julien Thibeaut (ibelick))_ | Curated design-engineering skills directory, npx ui-skills CLI, MCP server, and UI Playbook. |

## Maintaining This Library

Edit [`manifest.json`](./manifest.json) to add repos/plugins, customize your personal `description` or `labels`, or add to `directories`, then run:

```bash
npm run sync    # Pull latest upstream skills, keep backups if any vanish, rebuild docs
npm run build   # Fast local rebuild of skills.json & README.md after editing manifest.json
npm run check   # Validate manifest categories and synced SKILL.md files
```

To add your own custom skill, create `skills/<my-skill>/SKILL.md` and register a source with `"sync": "local"` in `manifest.json`.
