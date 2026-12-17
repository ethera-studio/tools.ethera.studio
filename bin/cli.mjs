#!/usr/bin/env node
/**
 * Interactive upstream-first installer & uninstaller for Tony Ethera's Agent Skills Library.
 * Run via:
 *   npx -y github:tonyethera/skills         (install)
 *   npx -y github:tonyethera/skills remove  (uninstall installed groups or skills)
 *
 * - Auto-fetches latest skills.json from GitHub (2s timeout, falls back to local bundle)
 * - Groups multi-skill sources in manifest order (Authors -> Companies -> Standalone)
 * - Groups all 1-skill sources under "Other" at the bottom
 * - Collapsed by default; Tab (or <-/->) expands/collapses; Space toggles group or skill
 * - Shift+Tab / Ctrl+G (or Ctrl+Tab when forwarded) toggles Author <-> Category view
 * - Detects only the agents actually installed on your machine once, then runs each
 *   selected author's real upstream `npx skills add <target>` or `npx skills remove` command
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILLS_JSON_PATH = path.resolve(__dirname, "..", "skills.json");
const RAW_SKILLS_URL = "https://raw.githubusercontent.com/tonyethera/skills/main/skills.json";

const C = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  underline: "\x1b[4m",
  inverse: "\x1b[7m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
};

const LOGO_LINES = [
  "███████╗████████╗██╗  ██╗███████╗██████╗  █████╗ ",
  "██╔════╝╚══██╔══╝██║  ██║██╔════╝██╔══██╗██╔══██╗",
  "█████╗     ██║   ███████║█████╗  ██████╔╝███████║",
  "██╔══╝     ██║   ██╔══██║██╔══╝  ██╔══██╗██╔══██║",
  "███████╗   ██║   ██║  ██║███████╗██║  ██║██║  ██║",
  "╚══════╝   ╚═╝   ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝",
];
const LOGO_GRAYS = [250, 248, 245, 243, 240, 238];

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code, text) => (useColor ? `${code}${text}${C.reset}` : text);

function showLogo() {
  console.log("");
  LOGO_LINES.forEach((line, i) => {
    const code = `\x1b[38;5;${LOGO_GRAYS[i]}m`;
    console.log(useColor ? `${code}${line}${C.reset}` : line);
  });
  console.log("");
}

function parseArgs(argv) {
  const opts = {
    mode: null, // "install" | "remove" | null (prompted interactively)
    help: false,
    list: false,
    dryRun: false,
    offline: false,
    view: null, // "author" | "category" | null (prompted interactively)
    scope: null, // "project" | "global" | null (prompted interactively)
    yes: false,
    copy: false,
    symlink: false,
    agents: [],
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "remove" || a === "rm" || a === "uninstall" || a === "-r" || a === "--remove" || a === "--uninstall") {
      opts.mode = "remove";
    } else if (a === "install" || a === "add" || a === "--install") {
      opts.mode = "install";
    } else if (a === "-h" || a === "--help") opts.help = true;
    else if (a === "-l" || a === "--list") opts.list = true;
    else if (a === "-c" || a === "--by-category" || a === "--category") opts.view = "category";
    else if (a === "--by-author" || a === "--author") opts.view = "author";
    else if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--offline") opts.offline = true;
    else if (a === "-g" || a === "--global") opts.scope = "global";
    else if (a === "-p" || a === "--project") opts.scope = "project";
    else if (a === "-y" || a === "--yes") opts.yes = true;
    else if (a === "--copy") opts.copy = true;
    else if (a === "--symlink") opts.symlink = true;
    else if (a === "-a" || a === "--agent") {
      while (i + 1 < argv.length && !argv[i + 1].startsWith("-")) {
        opts.agents.push(argv[++i]);
      }
    }
  }
  return opts;
}

function printHelp() {
  showLogo();
  console.log(`${paint(C.bold, "tonyethera/skills")} — Interactive upstream agent skills installer & uninstaller

${paint(C.bold, "Usage:")}
  npx -y github:tonyethera/skills

  Walks you through: Action (Install / Remove) → Scope (Project / Global) →
  Group by (Author / Category) → Skill picker → Detected agents. No flags needed.

${paint(C.bold, "Picker controls:")}
  ↑ / ↓               Move cursor
  Tab / → / ←         Expand or collapse group
  Shift+Tab / Ctrl+G  Switch between By Author and By Category anytime
  Space               Toggle entire group or individual skill
  Type                Live-filter skills across all repos and categories
  Ctrl+A              Toggle all visible skills
  Enter               Confirm

${paint(C.bold, "Optional flags (skip prompts):")}
  install / remove     Skip action prompt
  -p / -g              Skip scope prompt (Project / Global)
  --by-author / -c     Skip grouping prompt (By Author / By Category)
  -a, --agent <list>   Skip agent prompt (e.g. antigravity cursor opencode)
  --copy / --symlink   Forward placement mode to npx skills add
  --dry-run            Print the upstream commands without executing them
  -l, --list           List skills non-interactively
  --offline            Use bundled skills.json without checking GitHub
  -h, --help           Show help
`);
}

async function loadCatalog(offline) {
  if (!offline && typeof fetch === "function") {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    try {
      const res = await fetch(`${RAW_SKILLS_URL}?t=${Math.floor(Date.now() / 60000)}`, {
        signal: controller.signal,
        cache: "no-store",
      });
      if (res.ok) {
        const remote = await res.json();
        if (remote && Array.isArray(remote.sources) && Array.isArray(remote.skills)) {
          clearTimeout(timer);
          return remote;
        }
      }
    } catch {
      // Fall back silently to bundled skills.json
    } finally {
      clearTimeout(timer);
    }
  }
  return JSON.parse(fs.readFileSync(SKILLS_JSON_PATH, "utf8"));
}

function detectInstalledAgents(scope) {
  const home = os.homedir();
  const has = (...relPaths) => relPaths.some((p) => fs.existsSync(path.join(home, p)));
  const claudeDir = process.env.CLAUDE_CONFIG_DIR || path.join(home, ".claude");
  const codexDir = process.env.CODEX_HOME || path.join(home, ".codex");
  const hermesDir = process.env.HERMES_HOME || path.join(home, ".hermes");

  const candidates = [
    {
      id: "antigravity",
      label: "Antigravity",
      hint: scope === "global" ? "~/.gemini/config/skills" : ".agents/skills",
      detected: has(".gemini/antigravity", ".gemini/antigravity-cli", ".gemini/antigravity-ide", ".gemini/config/config.json", ".gemini/config/skills"),
    },
    {
      id: "claude-code",
      label: "Claude Code",
      hint: scope === "global" ? "~/.claude/skills" : ".claude/skills",
      detected: fs.existsSync(claudeDir),
    },
    {
      id: "codex",
      label: "Codex",
      hint: scope === "global" ? "~/.agents/skills" : ".agents/skills",
      detected: fs.existsSync(codexDir),
    },
    {
      id: "cursor",
      label: "Cursor",
      hint: scope === "global" ? "~/.agents/skills" : ".agents/skills",
      detected: has(".cursor"),
    },
    {
      id: "gemini-cli",
      label: "Gemini CLI",
      hint: scope === "global" ? "~/.agents/skills" : ".agents/skills",
      detected: has(".gemini/settings.json"),
    },
    {
      id: "openclaw",
      label: "OpenClaw",
      hint: scope === "global" ? "~/.openclaw/skills" : "skills",
      detected: has(".openclaw"),
    },
    {
      id: "hermes-agent",
      label: "Hermes Agent",
      hint: scope === "global" ? "~/.hermes/skills" : ".hermes/skills",
      detected: fs.existsSync(hermesDir),
    },
    {
      id: "opencode",
      label: "OpenCode",
      hint: scope === "global" ? "~/.agents/skills" : ".agents/skills",
      detected: has(".config/opencode"),
    },
    {
      id: "windsurf",
      label: "Windsurf",
      hint: scope === "global" ? "~/.codeium/windsurf/skills" : ".windsurf/skills",
      detected: has(".codeium/windsurf"),
    },
  ];

  const found = candidates.filter((c) => c.detected);
  if (found.length) return found;
  // Fallback if none detected on a fresh machine
  return candidates.slice(0, 4);
}

function buildAuthorGroups(catalog) {
  const skillsById = new Map();
  for (const sk of catalog.skills || []) {
    skillsById.set(sk.id || `${sk.sourceId}/${sk.name}`, sk);
  }

  const groups = [];
  const otherItems = [];

  for (const src of catalog.sources || []) {
    const ids = src.skillIds || (src.skillNames || []).map((n) => `${src.id}/${n}`);
    const items = ids.map((id) => skillsById.get(id)).filter(Boolean);
    if (!items.length) continue;

    if (items.length === 1) {
      otherItems.push({
        ...items[0],
        source: src,
        displayLabel: `${items[0].name} ${paint(C.dim, `(${src.name})`)}`,
        searchText: `${items[0].name} ${src.name} ${items[0].category || ""} ${items[0].description || ""}`.toLowerCase(),
      });
    } else {
      groups.push({
        id: src.id,
        label: src.name,
        description: src.description || "",
        source: src,
        items: items.map((sk) => ({
          ...sk,
          source: src,
          displayLabel: sk.name,
          searchText: `${sk.name} ${src.name} ${sk.category || ""} ${sk.description || ""}`.toLowerCase(),
        })),
      });
    }
  }

  if (otherItems.length) {
    groups.push({
      id: "__other__",
      label: "Other",
      description: "Standalone single-skill repositories (each installs directly from its upstream author).",
      source: null,
      items: otherItems,
    });
  }

  return groups;
}

function buildCategoryGroups(catalog) {
  const sourceById = new Map();
  for (const src of catalog.sources || []) {
    sourceById.set(src.id, src);
  }

  const buckets = new Map();
  for (const cat of catalog.categories || []) {
    buckets.set(cat, []);
  }

  for (const sk of catalog.skills || []) {
    const src = sourceById.get(sk.sourceId) || null;
    const cat = sk.category || src?.category || "Other";
    if (!buckets.has(cat)) buckets.set(cat, []);
    const srcLabel = src?.name || sk.sourceName || sk.sourceId;
    buckets.get(cat).push({
      ...sk,
      source: src,
      displayLabel: `${sk.name} ${paint(C.dim, `(${srcLabel})`)}`,
      searchText: `${sk.name} ${srcLabel} ${cat} ${sk.description || ""}`.toLowerCase(),
    });
  }

  const groups = [];
  for (const [cat, items] of buckets.entries()) {
    if (!items.length) continue;
    const uniqueAuthors = [...new Set(items.map((it) => it.source?.name || it.sourceName || it.sourceId))];
    const previewAuthors =
      uniqueAuthors.length <= 5
        ? uniqueAuthors.join(", ")
        : `${uniqueAuthors.slice(0, 5).join(", ")} +${uniqueAuthors.length - 5} more`;
    groups.push({
      id: `cat:${cat}`,
      label: cat,
      description: `${items.length} skill${items.length === 1 ? "" : "s"} across ${previewAuthors}.`,
      source: null,
      items,
    });
  }

  return groups;
}

function readJsonSafe(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return null;
  }
}

function scanInstalledSkills(scope) {
  const home = os.homedir();
  const cwd = process.cwd();
  const claudeDir = process.env.CLAUDE_CONFIG_DIR || path.join(home, ".claude");
  const hermesDir = process.env.HERMES_HOME || path.join(home, ".hermes");

  const dirs =
    scope === "global"
      ? [
          path.join(home, ".agents", "skills"),
          path.join(home, ".gemini", "config", "skills"),
          path.join(claudeDir, "skills"),
          path.join(home, ".cursor", "skills"),
          path.join(home, ".config", "opencode", "skills"),
          path.join(home, ".openclaw", "skills"),
          path.join(hermesDir, "skills"),
          path.join(home, ".codeium", "windsurf", "skills"),
        ]
      : [
          path.join(cwd, ".agents", "skills"),
          path.join(cwd, ".claude", "skills"),
          path.join(cwd, ".hermes", "skills"),
          path.join(cwd, ".windsurf", "skills"),
        ];

  const names = new Set();
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    let entries = [];
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const skillMd = path.join(dir, entry.name, "SKILL.md");
      if (fs.existsSync(skillMd)) {
        names.add(entry.name);
      }
    }
  }

  const lockPath =
    scope === "global"
      ? path.join(home, ".agents", ".skill-lock.json")
      : path.join(cwd, "skills-lock.json");
  const lockData = readJsonSafe(lockPath);
  const lockSkills = (lockData && typeof lockData.skills === "object" && lockData.skills) || {};

  return { names, lockSkills };
}

function resolveInstalledMatches(catalog, scan) {
  const sourceById = new Map();
  for (const src of catalog.sources || []) sourceById.set(src.id, src);

  const byName = new Map();
  for (const sk of catalog.skills || []) {
    const arr = byName.get(sk.name) || [];
    arr.push(sk);
    byName.set(sk.name, arr);
  }

  const matchedIds = new Set();
  const unindexedItems = [];

  for (const name of [...scan.names].sort()) {
    const candidates = byName.get(name) || [];
    const lockEntry = scan.lockSkills[name];
    const lockSource = String(lockEntry?.source || "").toLowerCase();

    if (candidates.length) {
      let chosen = candidates[0];
      if (candidates.length > 1 && lockSource) {
        const exact = candidates.find((sk) => {
          const src = sourceById.get(sk.sourceId);
          const repo = String(src?.repo || "").toLowerCase();
          const target = String(src?.installTarget || "").toLowerCase();
          return repo === lockSource || target.includes(lockSource);
        });
        if (exact) chosen = exact;
      }
      matchedIds.add(chosen.id || `${chosen.sourceId}/${chosen.name}`);
    } else {
      const originLabel = lockEntry?.source || "local";
      unindexedItems.push({
        id: `__unindexed__/${name}`,
        name,
        sourceId: "__unindexed__",
        sourceName: originLabel,
        category: "Unindexed / Local",
        description: lockEntry?.source
          ? `Installed from ${lockEntry.source} (not in tonyethera/skills).`
          : "Locally installed skill (not in tonyethera/skills).",
        source: null,
        displayLabel: `${name} ${paint(C.dim, `(${originLabel})`)}`,
        searchText: `${name} ${originLabel} unindexed local`.toLowerCase(),
      });
    }
  }

  return { matchedIds, unindexedItems };
}

function buildInstalledGroups(catalog, scan) {
  const { matchedIds, unindexedItems } = resolveInstalledMatches(catalog, scan);
  const fullAuthors = buildAuthorGroups(catalog);
  const fullCategories = buildCategoryGroups(catalog);

  const filterGroups = (groups, isCategory) => {
    const out = [];
    for (const g of groups) {
      const items = g.items.filter((it) => matchedIds.has(it.id));
      if (!items.length) continue;
      let description = g.description;
      if (isCategory) {
        const authors = [...new Set(items.map((it) => it.source?.name || it.sourceName || it.sourceId))];
        const preview = authors.length <= 5 ? authors.join(", ") : `${authors.slice(0, 5).join(", ")} +${authors.length - 5} more`;
        description = `${items.length} installed skill${items.length === 1 ? "" : "s"} across ${preview}.`;
      }
      out.push({
        ...g,
        description,
        items,
      });
    }
    if (unindexedItems.length) {
      out.push({
        id: "__unindexed__",
        label: "Unindexed / Local",
        description: "Installed skills not listed in tonyethera/skills (safe to remove via npx skills remove).",
        source: null,
        items: unindexedItems,
      });
    }
    return out;
  };

  const authorGroups = filterGroups(fullAuthors, false);
  const categoryGroups = filterGroups(fullCategories, true);

  const itemById = new Map();
  for (const g of authorGroups) {
    for (const it of g.items) itemById.set(it.id, it);
  }

  return {
    authorGroups,
    categoryGroups,
    itemById,
    totalInstalled: matchedIds.size + unindexedItems.length,
  };
}

function printList(catalog, groups, view, headerMeta = null) {
  const viewTag = view === "category" ? " · by category" : " · by author";
  const summary =
    headerMeta || `${catalog.stats.totalSources} sources · ${catalog.stats.totalSkills} skills${viewTag}`;
  console.log(`\n${paint(C.bold, "tonyethera/skills")} ${paint(C.dim, `(${summary})`)}\n`);
  for (const g of groups) {
    const cmdHint = g.source ? paint(C.dim, `  ${g.source.installCommand}`) : "";
    console.log(`${paint(C.bold, g.label)} ${paint(C.dim, `(${g.items.length})`)}${cmdHint}`);
    for (const item of g.items) {
      const authorSuffix =
        view === "category" && item.sourceName
          ? ` ${paint(C.dim, `(${item.source?.name || item.sourceName})`)}`
          : "";
      const desc = item.description ? ` — ${item.description}` : "";
      console.log(`  ${paint(C.cyan, item.name)}${authorSuffix}${paint(C.dim, desc.slice(0, 96))}`);
    }
    console.log("");
  }
}

function truncate(str, width) {
  const s = String(str || "").replace(/\s+/g, " ").trim();
  if (s.length <= width) return s;
  return `${s.slice(0, Math.max(1, width - 1))}…`;
}

function stripAnsi(s) {
  return String(s || "").replace(/\x1b\[[0-9;]*m/g, "");
}

function countWrappedRows(lines, cols) {
  let rows = 0;
  for (const line of lines) {
    const len = stripAnsi(line).length;
    rows += Math.max(1, Math.ceil(len / Math.max(20, cols)));
  }
  return rows;
}

function runPicker(authorGroups, categoryGroups, totalSkills, pickerOpts = {}) {
  const { initialView = "author", mode: pickerMode = "install", scope = null, installedIds = null } = pickerOpts;
  const isRemove = pickerMode === "remove";

  return new Promise((resolve) => {
    const selected = new Set(); // skill composite IDs (preserved across view switches)
    const expandedByView = {
      author: new Set(),
      category: new Set(),
    };
    let viewMode = initialView === "category" ? "category" : "author";
    let query = "";
    let cursor = 0;
    let lastRows = 0;
    let settled = false;

    const getGroups = () => (viewMode === "category" ? categoryGroups : authorGroups);
    const getExpanded = () => expandedByView[viewMode];

    const silentOut = new (class {
      write() {}
    })();

    const rl = readline.createInterface({
      input: process.stdin,
      output: silentOut,
      terminal: false,
    });
    if (process.stdin.isTTY) process.stdin.setRawMode(true);
    readline.emitKeypressEvents(process.stdin, rl);

    function buildEntries() {
      const q = query.trim().toLowerCase();
      const entries = [];
      const expanded = getExpanded();
      for (const group of getGroups()) {
        const matched = q ? group.items.filter((it) => it.searchText.includes(q)) : group.items;
        if (!matched.length) continue;
        const isOpen = q ? true : expanded.has(group.id);
        entries.push({
          type: "group",
          group,
          items: matched,
          open: isOpen,
        });
        if (isOpen) {
          matched.forEach((item, idx) => {
            entries.push({
              type: "item",
              group,
              item,
              isLast: idx === matched.length - 1,
            });
          });
        }
      }
      return entries;
    }

    function render(mode = "active") {
      const cols = process.stdout.columns || 90;
      const termRows = process.stdout.rows || 32;
      const entries = buildEntries();
      if (cursor >= entries.length) cursor = Math.max(0, entries.length - 1);

      const lines = [];
      const bar = paint(C.dim, "│");
      const accent = isRemove ? C.red : C.green;

      if (mode === "submit") {
        const verb = isRemove ? "to remove" : "";
        const suffix = verb ? ` ${verb}` : "";
        lines.push(`${paint(accent, "◇")}  ${paint(C.bold, `Selected ${selected.size} skill${selected.size === 1 ? "" : "s"}${suffix}`)}`);
      } else if (mode === "cancel") {
        lines.push(`${paint(C.red, "■")}  ${paint(C.dim, "Cancelled")}`);
      } else {
        const authorTab =
          viewMode === "author" ? paint(C.cyan, paint(C.bold, "[By Author]")) : paint(C.dim, "By Author");
        const categoryTab =
          viewMode === "category" ? paint(C.cyan, paint(C.bold, "[By Category]")) : paint(C.dim, "By Category");
        const scopeTag = scope ? ` (${scope === "global" ? "Global" : "Project"})` : "";
        const titleBrand = isRemove
          ? `${paint(C.bold, "tonyethera/skills")} ${paint(C.red, paint(C.bold, `remove${scopeTag}`))}`
          : `${paint(C.bold, "tonyethera/skills")}${scopeTag ? paint(C.dim, scopeTag) : ""}`;
        const diamond = isRemove ? paint(C.red, "◆") : paint(C.cyan, "◆");
        const actionVerb = isRemove ? "remove" : "install";
        lines.push(
          `${diamond}  ${titleBrand}  ${authorTab} ${paint(C.dim, "/")} ${categoryTab} ${paint(C.dim, `(${selected.size}/${totalSkills} selected)`)}`
        );
        lines.push(`${bar}  ${paint(C.dim, "Search:")} ${query}${paint(C.inverse, " ")}`);
        lines.push(`${bar}  ${paint(C.dim, `↑↓ move · tab/←→ expand · space select · shift+tab/ctrl+g view · enter ${actionVerb}`)}`);
        lines.push(bar);

        if (!entries.length) {
          lines.push(`${bar}  ${paint(C.dim, "No matching skills")}`);
        } else {
          const maxVisible = Math.max(6, Math.min(20, termRows - 11));
          const start = Math.max(0, Math.min(cursor - Math.floor(maxVisible / 2), entries.length - maxVisible));
          const end = Math.min(entries.length, start + maxVisible);

          for (let i = start; i < end; i++) {
            const entry = entries[i];
            const isCur = i === cursor;
            const ptr = isCur ? paint(C.cyan, "❯") : " ";

            if (entry.type === "group") {
              const selCount = entry.items.filter((it) => selected.has(it.id)).length;
              const radio =
                selCount === entry.items.length
                  ? paint(accent, "●")
                  : selCount > 0
                  ? paint(C.yellow, "◐")
                  : paint(C.dim, "○");
              const chev = paint(C.dim, entry.open ? "▾" : "▸");
              const title = isCur ? paint(C.underline, paint(C.bold, entry.group.label)) : paint(C.bold, entry.group.label);
              const count =
                selCount > 0 && selCount < entry.items.length
                  ? paint(C.yellow, `(${selCount}/${entry.items.length})`)
                  : paint(C.dim, `(${entry.items.length})`);
              lines.push(`${bar} ${ptr} ${chev} ${radio} ${title} ${count}`);
            } else {
              const isSel = selected.has(entry.item.id);
              const radio = isSel ? paint(accent, "●") : paint(C.dim, "○");
              const branch = paint(C.dim, entry.isLast ? "└─" : "├─");
              const label = isCur ? paint(C.underline, entry.item.displayLabel) : entry.item.displayLabel;
              const installedBadge =
                !isRemove && installedIds && installedIds.has(entry.item.id)
                  ? ` ${paint(C.dim, paint(C.green, "✓"))}`
                  : "";
              lines.push(`${bar} ${ptr}   ${branch} ${radio} ${label}${installedBadge}`);
            }
          }

          const hiddenParts = [];
          if (start > 0) hiddenParts.push(`↑ ${start} more`);
          if (end < entries.length) hiddenParts.push(`↓ ${entries.length - end} more`);
          if (hiddenParts.length) {
            lines.push(`${bar}  ${paint(C.dim, hiddenParts.join("  "))}`);
          }
        }

        const cur = entries[cursor];
        let detail = "";
        if (cur?.type === "group") {
          const hint = cur.open ? "Tab/← collapse · Space toggles all" : "Tab/→ expand · Space selects all";
          const instCount =
            !isRemove && installedIds ? cur.items.filter((it) => installedIds.has(it.id)).length : 0;
          const instNote = instCount > 0 ? ` · ${instCount} installed` : "";
          detail = `${cur.group.description || `All ${cur.items.length} skills in ${cur.group.label}.`} [${hint}${instNote}]`;
        } else if (cur?.type === "item") {
          detail = cur.item.description || cur.item.upstreamDescription || cur.item.installCommand || "";
        }
        lines.push(bar);
        lines.push(`${bar}  ${paint(C.dim, truncate(detail, Math.max(30, cols - 6)))}`);
        lines.push(paint(C.dim, "└"));
      }

      const clear = lastRows > 0 ? `\x1b[${lastRows}A\x1b[J` : "";
      process.stdout.write(clear + lines.join("\n") + "\n");
      lastRows = countWrappedRows(lines, cols);
    }

    function cleanup() {
      process.stdin.removeListener("keypress", onKey);
      if (process.stdin.isTTY) process.stdin.setRawMode(false);
      rl.close();
    }

    function finish(val) {
      if (settled) return;
      settled = true;
      render(val ? "submit" : "cancel");
      cleanup();
      resolve(val);
    }

    function onKey(_str, key) {
      if (!key) return;
      const entries = buildEntries();
      const cur = entries[cursor];

      if (key.ctrl && key.name === "c") {
        finish(null);
        return;
      }
      if (key.name === "escape") {
        if (query) {
          query = "";
          cursor = 0;
          render();
        } else {
          finish(null);
        }
        return;
      }
      if (key.name === "return") {
        if (selected.size === 0) return;
        finish(selected);
        return;
      }
      if (key.name === "up" || (key.ctrl && key.name === "p")) {
        cursor = Math.max(0, cursor - 1);
        render();
        return;
      }
      if (key.name === "down" || (key.ctrl && key.name === "n")) {
        cursor = Math.min(Math.max(0, entries.length - 1), cursor + 1);
        render();
        return;
      }
      const isViewToggle =
        (key.name === "tab" && (key.shift || key.ctrl)) ||
        (key.ctrl && key.name === "g") ||
        key.sequence === "\x1b[9;5u" ||
        key.sequence === "\x1b[27;5;9~";
      if (isViewToggle) {
        viewMode = viewMode === "author" ? "category" : "author";
        cursor = 0;
        render();
        return;
      }
      if (key.name === "tab") {
        if (!query && cur) {
          const expanded = getExpanded();
          const gid = cur.group.id;
          if (expanded.has(gid)) {
            expanded.delete(gid);
            const nextEntries = buildEntries();
            const gIdx = nextEntries.findIndex((e) => e.type === "group" && e.group.id === gid);
            if (gIdx !== -1) cursor = gIdx;
          } else {
            expanded.add(gid);
          }
          render();
        }
        return;
      }
      if (key.name === "right") {
        if (!query && cur?.type === "group" && !cur.open) {
          getExpanded().add(cur.group.id);
          render();
        }
        return;
      }
      if (key.name === "left") {
        if (!query && cur) {
          const expanded = getExpanded();
          const gid = cur.group.id;
          if (expanded.has(gid)) {
            expanded.delete(gid);
            const nextEntries = buildEntries();
            const gIdx = nextEntries.findIndex((e) => e.type === "group" && e.group.id === gid);
            if (gIdx !== -1) cursor = gIdx;
            render();
          }
        }
        return;
      }
      if (key.name === "space") {
        if (cur?.type === "group") {
          const allSel = cur.items.every((it) => selected.has(it.id));
          for (const it of cur.items) {
            if (allSel) selected.delete(it.id);
            else selected.add(it.id);
          }
        } else if (cur?.type === "item") {
          if (selected.has(cur.item.id)) selected.delete(cur.item.id);
          else selected.add(cur.item.id);
        }
        render();
        return;
      }
      if (key.ctrl && key.name === "a") {
        const visibleItems = [];
        for (const e of entries) {
          if (e.type === "group") visibleItems.push(...e.items);
        }
        const allSel = visibleItems.length > 0 && visibleItems.every((it) => selected.has(it.id));
        for (const it of visibleItems) {
          if (allSel) selected.delete(it.id);
          else selected.add(it.id);
        }
        render();
        return;
      }
      if (key.name === "backspace") {
        if (query) {
          query = query.slice(0, -1);
          cursor = 0;
          render();
        }
        return;
      }
      if (key.sequence && !key.ctrl && !key.meta && key.sequence.length === 1 && key.sequence >= " ") {
        query += key.sequence;
        cursor = 0;
        render();
      }
    }

    process.stdin.on("keypress", onKey);
    render();
  });
}

function promptSelect({ title, submitPrefix, choices, defaultIdx = 0 }) {
  return new Promise((resolve) => {
    let idx = Math.max(0, Math.min(defaultIdx, choices.length - 1));
    let lastRows = 0;
    let settled = false;

    const silentOut = new (class {
      write() {}
    })();
    const rl = readline.createInterface({ input: process.stdin, output: silentOut, terminal: false });
    if (process.stdin.isTTY) process.stdin.setRawMode(true);
    readline.emitKeypressEvents(process.stdin, rl);

    function render(mode = "active") {
      const cols = process.stdout.columns || 90;
      const bar = paint(C.dim, "│");
      const lines = [];
      if (mode === "submit") {
        lines.push(`${paint(C.green, "◇")}  ${paint(C.bold, `${submitPrefix}: ${choices[idx].label}`)}`);
      } else if (mode === "cancel") {
        lines.push(`${paint(C.red, "■")}  ${paint(C.dim, "Cancelled")}`);
      } else {
        lines.push(`${paint(C.cyan, "◆")}  ${paint(C.bold, title)}`);
        choices.forEach((c, i) => {
          const ptr = i === idx ? paint(C.cyan, "❯") : " ";
          const radio = i === idx ? paint(C.green, "●") : paint(C.dim, "○");
          const label = i === idx ? paint(C.bold, c.label) : c.label;
          lines.push(`${bar} ${ptr} ${radio} ${label} ${paint(C.dim, `— ${c.hint}`)}`);
        });
        lines.push(paint(C.dim, "└"));
      }
      const clear = lastRows > 0 ? `\x1b[${lastRows}A\x1b[J` : "";
      process.stdout.write(clear + lines.join("\n") + "\n");
      lastRows = countWrappedRows(lines, cols);
    }

    function cleanup() {
      process.stdin.removeListener("keypress", onKey);
      if (process.stdin.isTTY) process.stdin.setRawMode(false);
      rl.close();
    }

    function finish(val) {
      if (settled) return;
      settled = true;
      render(val ? "submit" : "cancel");
      cleanup();
      resolve(val);
    }

    function onKey(_str, key) {
      if (!key) return;
      if ((key.ctrl && key.name === "c") || key.name === "escape") return finish(null);
      if (key.name === "up" || key.name === "left" || (key.ctrl && key.name === "p")) {
        idx = (idx - 1 + choices.length) % choices.length;
        render();
        return;
      }
      if (key.name === "down" || key.name === "right" || key.name === "tab" || (key.ctrl && key.name === "n")) {
        idx = (idx + 1) % choices.length;
        render();
        return;
      }
      if (key.name === "return") return finish(choices[idx].value);
    }

    process.stdin.on("keypress", onKey);
    render();
  });
}

function promptAction() {
  return promptSelect({
    title: "tonyethera/skills — What do you want to do?",
    submitPrefix: "Action",
    choices: [
      { value: "install", label: "Install", hint: "browse and install skills from upstream repos" },
      { value: "remove", label: "Remove", hint: "uninstall skills already on this machine" },
    ],
    defaultIdx: 0,
  });
}

function promptScope(action = "install") {
  const inHomeDir = path.resolve(process.cwd()) === path.resolve(os.homedir());
  return promptSelect({
    title: action === "remove" ? "Remove scope" : "Install scope",
    submitPrefix: "Scope",
    choices: [
      { value: "project", label: "Project", hint: "current directory (.agents/skills)" },
      { value: "global", label: "Global", hint: "home directory (~/.agents/skills + agent symlinks)" },
    ],
    defaultIdx: inHomeDir ? 1 : 0,
  });
}

function promptView() {
  return promptSelect({
    title: "Group skills by",
    submitPrefix: "View",
    choices: [
      { value: "author", label: "By Author", hint: "Matt Pocock, Pstack, AWS, Remotion, Other…" },
      { value: "category", label: "By Category", hint: "Design & UI, Video & Motion, Writing & Notes…" },
    ],
    defaultIdx: 0,
  });
}

function promptAgents(detected) {
  return new Promise((resolve) => {
    const selected = new Set(detected.map((a) => a.id));
    let cursor = 0;
    let lastRows = 0;
    let settled = false;

    const silentOut = new (class {
      write() {}
    })();
    const rl = readline.createInterface({ input: process.stdin, output: silentOut, terminal: false });
    if (process.stdin.isTTY) process.stdin.setRawMode(true);
    readline.emitKeypressEvents(process.stdin, rl);

    function render(mode = "active") {
      const cols = process.stdout.columns || 90;
      const bar = paint(C.dim, "│");
      const lines = [];
      if (mode === "submit") {
        const names = detected.filter((a) => selected.has(a.id)).map((a) => a.label).join(", ");
        lines.push(`${paint(C.green, "◇")}  ${paint(C.bold, `Agents: ${names}`)}`);
      } else if (mode === "cancel") {
        lines.push(`${paint(C.red, "■")}  ${paint(C.dim, "Cancelled")}`);
      } else {
        lines.push(`${paint(C.cyan, "◆")}  ${paint(C.bold, "Detected agents on this machine")} ${paint(C.dim, "(space toggle · ctrl+a all · enter confirm)")}`);
        detected.forEach((a, i) => {
          const isCur = i === cursor;
          const isSel = selected.has(a.id);
          const ptr = isCur ? paint(C.cyan, "❯") : " ";
          const radio = isSel ? paint(C.green, "●") : paint(C.dim, "○");
          const label = isCur ? paint(C.underline, paint(C.bold, a.label)) : a.label;
          lines.push(`${bar} ${ptr} ${radio} ${label} ${paint(C.dim, `(${a.hint})`)}`);
        });
        lines.push(paint(C.dim, "└"));
      }
      const clear = lastRows > 0 ? `\x1b[${lastRows}A\x1b[J` : "";
      process.stdout.write(clear + lines.join("\n") + "\n");
      lastRows = countWrappedRows(lines, cols);
    }

    function cleanup() {
      process.stdin.removeListener("keypress", onKey);
      if (process.stdin.isTTY) process.stdin.setRawMode(false);
      rl.close();
    }

    function finish(val) {
      if (settled) return;
      settled = true;
      render(val ? "submit" : "cancel");
      cleanup();
      resolve(val);
    }

    function onKey(_str, key) {
      if (!key) return;
      if ((key.ctrl && key.name === "c") || key.name === "escape") return finish(null);
      if (key.name === "up" || (key.ctrl && key.name === "p")) {
        cursor = Math.max(0, cursor - 1);
        render();
        return;
      }
      if (key.name === "down" || (key.ctrl && key.name === "n")) {
        cursor = Math.min(detected.length - 1, cursor + 1);
        render();
        return;
      }
      if (key.name === "space") {
        const id = detected[cursor].id;
        if (selected.has(id)) selected.delete(id);
        else selected.add(id);
        render();
        return;
      }
      if (key.ctrl && key.name === "a") {
        const allSel = detected.every((a) => selected.has(a.id));
        for (const a of detected) {
          if (allSel) selected.delete(a.id);
          else selected.add(a.id);
        }
        render();
        return;
      }
      if (key.name === "return") {
        if (selected.size === 0) return;
        finish(detected.filter((a) => selected.has(a.id)).map((a) => a.id));
      }
    }

    process.stdin.on("keypress", onKey);
    render();
  });
}

function buildAuthorPlans(catalog, selectedSet, opts) {
  const skillsById = new Map();
  for (const sk of catalog.skills || []) {
    skillsById.set(sk.id || `${sk.sourceId}/${sk.name}`, sk);
  }

  const plans = [];
  for (const src of catalog.sources || []) {
    const srcIds = src.skillIds || (src.skillNames || []).map((n) => `${src.id}/${n}`);
    const picked = srcIds.filter((id) => selectedSet.has(id)).map((id) => skillsById.get(id)).filter(Boolean);
    if (!picked.length) continue;

    const allInSource = picked.length === srcIds.length;
    const target = src.installTarget || src.repo;
    const args = ["--yes", "skills", "add", target];

    if (allInSource) {
      args.push("--skill", "*");
    } else {
      args.push("--skill", ...picked.map((s) => s.name));
    }

    if (opts.scope === "global") args.push("-g");
    else if (opts.scope === "project") args.push("-p");

    if (opts.agents.length) args.push("-a", ...opts.agents);
    if (opts.yes) args.push("-y");
    if (opts.copy) args.push("--copy");
    else if (opts.symlink) args.push("--symlink");

    const displayArgs = args.slice(4).map((a) => (a === "*" ? "'*'" : a));
    plans.push({
      source: src,
      pickedCount: picked.length,
      allInSource,
      cmd: "npx",
      args,
      display: `npx skills add ${target} ${displayArgs.join(" ")}`.trim(),
    });
  }
  return plans;
}

async function runRemoveMode(catalog, opts) {
  if (!opts.scope) {
    if (opts.list || !process.stdin.isTTY) {
      opts.scope = path.resolve(process.cwd()) === path.resolve(os.homedir()) ? "global" : "project";
    } else {
      const scope = await promptScope("remove");
      if (!scope) process.exit(0);
      opts.scope = scope;
    }
  }

  const scan = scanInstalledSkills(opts.scope);
  const installed = buildInstalledGroups(catalog, scan);

  if (installed.totalInstalled === 0) {
    console.log(paint(C.dim, `No skills installed in ${opts.scope} scope.`));
    return;
  }

  if (opts.list) {
    const view = opts.view || "author";
    const viewTag = view === "category" ? "by category" : "by author";
    printList(
      catalog,
      view === "category" ? installed.categoryGroups : installed.authorGroups,
      view,
      `${installed.totalInstalled} installed in ${opts.scope} · ${viewTag}`
    );
    return;
  }

  if (!process.stdin.isTTY) {
    console.error("Interactive remove picker requires a TTY. Run with `remove --list` to inspect installed skills.");
    process.exit(1);
  }

  if (!opts.view) {
    const view = await promptView();
    if (!view) process.exit(0);
    opts.view = view;
  }

  const selectedSet = await runPicker(installed.authorGroups, installed.categoryGroups, installed.totalInstalled, {
    initialView: opts.view,
    mode: "remove",
    scope: opts.scope,
  });
  if (!selectedSet || selectedSet.size === 0) {
    process.exit(0);
  }

  const names = [
    ...new Set([...selectedSet].map((id) => installed.itemById.get(id)?.name).filter(Boolean)),
  ].sort();

  const args = ["--yes", "skills", "remove", ...names];
  if (opts.scope === "global") args.push("-g");
  else if (opts.scope === "project") args.push("-p");
  if (opts.agents.length) args.push("-a", ...opts.agents);
  args.push("-y");

  const display = `npx skills remove ${args.slice(3).join(" ")}`;
  console.log("");
  console.log(
    paint(C.bold, `Uninstall plan (${names.length} skill${names.length === 1 ? "" : "s"} · ${opts.scope}):`)
  );
  console.log(`  ${paint(C.red, "$")} ${display}`);
  console.log("");

  if (opts.dryRun) {
    console.log(paint(C.dim, "Dry run complete — nothing removed."));
    return;
  }

  const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
  const res = spawnSync(npxCmd, args, { stdio: "inherit" });
  if (res.status !== 0) {
    console.error(paint(C.red, `Failed removing skills (exit ${res.status ?? 1}).`));
    process.exit(res.status ?? 1);
  }
  console.log("");
  console.log(paint(C.green, `Done — removed ${names.length} skill${names.length === 1 ? "" : "s"} cleanly.`));
  console.log(paint(C.dim, "Open a new agent conversation to reflect removed skills."));
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const catalog = await loadCatalog(opts.offline);

  if (opts.list) {
    if (opts.mode === "remove") {
      await runRemoveMode(catalog, opts);
      return;
    }
    const view = opts.view || "author";
    const groups = view === "category" ? buildCategoryGroups(catalog) : buildAuthorGroups(catalog);
    printList(catalog, groups, view);
    return;
  }

  if (!process.stdin.isTTY) {
    console.error("Interactive picker requires a TTY. Run with --list to inspect available skills.");
    process.exit(1);
  }

  showLogo();

  if (!opts.mode) {
    const mode = await promptAction();
    if (!mode) process.exit(0);
    opts.mode = mode;
  }

  if (opts.mode === "remove") {
    await runRemoveMode(catalog, opts);
    return;
  }

  if (!opts.scope) {
    const scope = await promptScope("install");
    if (!scope) process.exit(0);
    opts.scope = scope;
  }

  if (!opts.view) {
    const view = await promptView();
    if (!view) process.exit(0);
    opts.view = view;
  }

  const authorGroups = buildAuthorGroups(catalog);
  const categoryGroups = buildCategoryGroups(catalog);
  const scopeScan = scanInstalledSkills(opts.scope);
  const installedIds = resolveInstalledMatches(catalog, scopeScan).matchedIds;

  const selectedSet = await runPicker(authorGroups, categoryGroups, catalog.stats.totalSkills, {
    initialView: opts.view,
    mode: "install",
    scope: opts.scope,
    installedIds,
  });
  if (!selectedSet || selectedSet.size === 0) {
    process.exit(0);
  }

  if (!opts.agents.length) {
    const detected = detectInstalledAgents(opts.scope);
    const chosenAgents = await promptAgents(detected);
    if (!chosenAgents || !chosenAgents.length) process.exit(0);
    opts.agents = chosenAgents;
    // Since user already confirmed skills, scope, and agents once, skip repetitive per-repo prompts
    opts.yes = true;
  }

  const plans = buildAuthorPlans(catalog, selectedSet, opts);

  console.log("");
  console.log(paint(C.bold, `Upstream install plan (${plans.length} repo${plans.length === 1 ? "" : "s"} · ${selectedSet.size} skill${selectedSet.size === 1 ? "" : "s"}):`));
  for (const plan of plans) {
    console.log(`  ${paint(C.cyan, "$")} ${plan.display}`);
  }
  console.log("");

  if (opts.dryRun) {
    console.log(paint(C.dim, "Dry run complete — nothing installed."));
    return;
  }

  const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
  let failures = 0;

  for (let i = 0; i < plans.length; i++) {
    const plan = plans[i];
    console.log(paint(C.bold, `[${i + 1}/${plans.length}] ${plan.source.name}`) + paint(C.dim, ` (${plan.pickedCount} skill${plan.pickedCount === 1 ? "" : "s"})`));
    const res = spawnSync(npxCmd, plan.args, { stdio: "inherit" });
    if (res.status !== 0) {
      failures++;
      console.error(paint(C.red, `Failed installing from ${plan.source.name} (exit ${res.status ?? 1}).`));
    }
    console.log("");
  }

  if (failures > 0) {
    process.exit(1);
  }
  console.log(paint(C.green, "Done — installed directly from each upstream author."));
  console.log(paint(C.dim, "Open a new agent conversation to load newly installed skills."));
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
