#!/usr/bin/env node
/**
 * Interactive upstream-first installer for Tony Ethera's Agent Skills Library.
 * Run via: npx -y github:tonyethera/skills
 *
 * - Auto-fetches latest skills.json from GitHub (2s timeout, falls back to local bundle)
 * - Groups multi-skill sources in manifest order (Authors -> Companies -> Standalone)
 * - Groups all 1-skill sources under "Other" at the bottom
 * - Collapsed by default; Tab (or <-/->) expands/collapses; Space toggles group or skill
 * - Shift+Tab / Ctrl+G (or Ctrl+Tab when forwarded) toggles Author <-> Category view
 * - Detects only the agents actually installed on your machine once, then runs each
 *   selected author's real upstream `npx skills add <target>` command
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

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (code, text) => (useColor ? `${code}${text}${C.reset}` : text);

function parseArgs(argv) {
  const opts = {
    help: false,
    list: false,
    dryRun: false,
    offline: false,
    view: "author", // "author" | "category"
    scope: null, // "project" | "global" | null
    yes: false,
    copy: false,
    symlink: false,
    agents: [],
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "-h" || a === "--help") opts.help = true;
    else if (a === "-l" || a === "--list") opts.list = true;
    else if (a === "-c" || a === "--by-category" || a === "--category") opts.view = "category";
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
  console.log(`
${paint(C.bold, "tonyethera/skills")} — Interactive upstream agent skills installer

${paint(C.bold, "Usage:")}
  npx -y github:tonyethera/skills [options]

${paint(C.bold, "Controls:")}
  ↑ / ↓               Move cursor
  Tab / → / ←         Expand or collapse group
  Shift+Tab / Ctrl+G  Switch between By Author and By Category view (Ctrl+Tab if forwarded)
  Space               Toggle entire group or individual skill
  Type                Live-filter skills across all repos and categories
  Ctrl+A              Toggle all visible skills
  Enter               Confirm & run each selected author's upstream install command

${paint(C.bold, "Options:")}
  -c, --by-category    Start in Category view (works with --list too)
  -p, --project        Install to current project (.agents/skills)
  -g, --global         Install globally (~/.agents/skills + selected agent folders)
  -a, --agent <list>   Target agent IDs (e.g. antigravity claude-code codex cursor)
  -y, --yes            Skip prompts inside npx skills add (enabled automatically after agent pick)
  --copy / --symlink   Forward placement mode to npx skills add
  --dry-run            Print the upstream author commands without running them
  -l, --list           List all grouped sources or categories and skills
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

function printList(catalog, groups, view) {
  const viewTag = view === "category" ? " · by category" : " · by author";
  console.log(`\n${paint(C.bold, "tonyethera/skills")} ${paint(C.dim, `(${catalog.stats.totalSources} sources · ${catalog.stats.totalSkills} skills${viewTag})`)}\n`);
  for (const g of groups) {
    const cmdHint = g.source ? paint(C.dim, `  ${g.source.installCommand}`) : "";
    console.log(`${paint(C.bold, g.label)} ${paint(C.dim, `(${g.items.length})`)}${cmdHint}`);
    for (const item of g.items) {
      const authorSuffix = view === "category" ? ` ${paint(C.dim, `(${item.source?.name || item.sourceName || item.sourceId})`)}` : "";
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

function runPicker(authorGroups, categoryGroups, totalSkills, initialView = "author") {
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

      if (mode === "submit") {
        lines.push(`${paint(C.green, "◇")}  ${paint(C.bold, `Selected ${selected.size} skill${selected.size === 1 ? "" : "s"}`)}`);
      } else if (mode === "cancel") {
        lines.push(`${paint(C.red, "■")}  ${paint(C.dim, "Cancelled")}`);
      } else {
        const authorTab =
          viewMode === "author" ? paint(C.cyan, paint(C.bold, "[By Author]")) : paint(C.dim, "By Author");
        const categoryTab =
          viewMode === "category" ? paint(C.cyan, paint(C.bold, "[By Category]")) : paint(C.dim, "By Category");
        lines.push(
          `${paint(C.cyan, "◆")}  ${paint(C.bold, "tonyethera/skills")}  ${authorTab} ${paint(C.dim, "/")} ${categoryTab} ${paint(C.dim, `(${selected.size}/${totalSkills} selected)`)}`
        );
        lines.push(`${bar}  ${paint(C.dim, "Search:")} ${query}${paint(C.inverse, " ")}`);
        lines.push(`${bar}  ${paint(C.dim, "↑↓ move · tab/←→ expand · space select · shift+tab/ctrl+g view · enter install")}`);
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
                  ? paint(C.green, "●")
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
              const radio = isSel ? paint(C.green, "●") : paint(C.dim, "○");
              const branch = paint(C.dim, entry.isLast ? "└─" : "├─");
              const label = isCur ? paint(C.underline, entry.item.displayLabel) : entry.item.displayLabel;
              lines.push(`${bar} ${ptr}   ${branch} ${radio} ${label}`);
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
          detail = `${cur.group.description || `All ${cur.items.length} skills in ${cur.group.label}.`} [${hint}]`;
        } else if (cur?.type === "item") {
          detail = cur.item.description || cur.item.upstreamDescription || cur.item.installCommand;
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

function promptScope() {
  return new Promise((resolve) => {
    const choices = [
      { value: "project", label: "Project", hint: "current directory (.agents/skills)" },
      { value: "global", label: "Global", hint: "home directory (~/.agents/skills + agent symlinks)" },
    ];
    let idx = 0;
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
        lines.push(`${paint(C.green, "◇")}  ${paint(C.bold, `Scope: ${choices[idx].label}`)}`);
      } else if (mode === "cancel") {
        lines.push(`${paint(C.red, "■")}  ${paint(C.dim, "Cancelled")}`);
      } else {
        lines.push(`${paint(C.cyan, "◆")}  ${paint(C.bold, "Install scope")}`);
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
      if (key.name === "up" || key.name === "down" || key.name === "tab") {
        idx = idx === 0 ? 1 : 0;
        render();
        return;
      }
      if (key.name === "return") return finish(choices[idx].value);
    }

    process.stdin.on("keypress", onKey);
    render();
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

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const catalog = await loadCatalog(opts.offline);
  const authorGroups = buildAuthorGroups(catalog);
  const categoryGroups = buildCategoryGroups(catalog);

  if (opts.list) {
    printList(catalog, opts.view === "category" ? categoryGroups : authorGroups, opts.view);
    return;
  }

  if (!process.stdin.isTTY) {
    console.error("Interactive picker requires a TTY. Run with --list to inspect available skills.");
    process.exit(1);
  }

  const selectedSet = await runPicker(authorGroups, categoryGroups, catalog.stats.totalSkills, opts.view);
  if (!selectedSet || selectedSet.size === 0) {
    process.exit(0);
  }

  if (!opts.scope) {
    const scope = await promptScope();
    if (!scope) process.exit(0);
    opts.scope = scope;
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
