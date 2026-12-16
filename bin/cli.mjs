#!/usr/bin/env node
/**
 * Interactive upstream-first installer for Tony Ethera's Agent Skills Library.
 * Run via: npx github:tonyethera/skills
 *
 * - Groups multi-skill sources in manifest order (Authors -> Companies -> Standalone)
 * - Groups all 1-skill sources under "Other" at the bottom
 * - Collapsed by default; Tab (or <-/->) expands/collapses; Space toggles group or skill
 * - Executes each selected author's real upstream `npx skills add <target>` command
 */

import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILLS_JSON_PATH = path.resolve(__dirname, "..", "skills.json");
const RAW_SKILLS_URL = "https://raw.githubusercontent.com/tonyethera/skills/refs/heads/main/skills.json";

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
    refresh: false,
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
    else if (a === "--dry-run") opts.dryRun = true;
    else if (a === "--refresh") opts.refresh = true;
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
  npx github:tonyethera/skills [options]

${paint(C.bold, "Controls:")}
  ↑ / ↓          Move cursor
  Tab / → / ←    Expand or collapse author group
  Space          Toggle entire author group or individual skill
  Type           Live-filter skills across all repos
  Ctrl+A         Toggle all visible skills
  Enter          Confirm & run each selected author's upstream install command

${paint(C.bold, "Options:")}
  -p, --project        Install to current project (.agents/skills)
  -g, --global         Install globally (~/.agents/skills)
  -a, --agent <list>   Forward target agent(s) to npx skills add (e.g. claude-code cursor)
  -y, --yes            Skip confirmation prompts inside npx skills add
  --copy / --symlink   Forward placement mode to npx skills add
  --dry-run            Print the upstream author commands without running them
  -l, --list           List all grouped sources and skills
  --refresh            Fetch latest skills.json from GitHub instead of local bundle
  -h, --help           Show help
`);
}

async function loadCatalog(refresh) {
  if (refresh) {
    try {
      const res = await fetch(`${RAW_SKILLS_URL}?t=${Date.now()}`, { cache: "no-store" });
      if (res.ok) return await res.json();
    } catch {
      // Fall back to local skills.json
    }
  }
  return JSON.parse(fs.readFileSync(SKILLS_JSON_PATH, "utf8"));
}

function buildGroups(catalog) {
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
        searchText: `${items[0].name} ${src.name} ${items[0].description || ""}`.toLowerCase(),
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
          searchText: `${sk.name} ${src.name} ${sk.description || ""}`.toLowerCase(),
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

function printList(catalog, groups) {
  console.log(`\n${paint(C.bold, "tonyethera/skills")} ${paint(C.dim, `(${catalog.stats.totalSources} sources · ${catalog.stats.totalSkills} skills)`)}\n`);
  for (const g of groups) {
    const cmdHint = g.source ? paint(C.dim, `  ${g.source.installCommand}`) : "";
    console.log(`${paint(C.bold, g.label)} ${paint(C.dim, `(${g.items.length})`)}${cmdHint}`);
    for (const item of g.items) {
      const desc = item.description ? ` — ${item.description}` : "";
      console.log(`  ${paint(C.cyan, item.name)}${paint(C.dim, desc.slice(0, 96))}`);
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

function runPicker(groups, totalSkills) {
  return new Promise((resolve) => {
    const selected = new Set(); // skill composite IDs
    const expanded = new Set(); // collapsed by default!
    let query = "";
    let cursor = 0;
    let lastRows = 0;
    let settled = false;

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
      for (const group of groups) {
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
        lines.push(`${paint(C.cyan, "◆")}  ${paint(C.bold, "tonyethera/skills")} ${paint(C.dim, `(${selected.size}/${totalSkills} selected)`)}`);
        lines.push(`${bar}  ${paint(C.dim, "Search:")} ${query}${paint(C.inverse, " ")}`);
        lines.push(`${bar}  ${paint(C.dim, "↑↓ move · tab/←→ expand · space select · ctrl+a all · enter install")}`);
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

        // Focused detail footer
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
      if (key.name === "tab") {
        if (!query && cur) {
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
          expanded.add(cur.group.id);
          render();
        }
        return;
      }
      if (key.name === "left") {
        if (!query && cur) {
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
      { value: "global", label: "Global", hint: "home directory (~/.agents/skills)" },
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
    if (opts.symlink) args.push("--symlink");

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

  const catalog = await loadCatalog(opts.refresh);
  const groups = buildGroups(catalog);

  if (opts.list) {
    printList(catalog, groups);
    return;
  }

  if (!process.stdin.isTTY) {
    console.error("Interactive picker requires a TTY. Run with --list to inspect available skills.");
    process.exit(1);
  }

  const selectedSet = await runPicker(groups, catalog.stats.totalSkills);
  if (!selectedSet || selectedSet.size === 0) {
    process.exit(0);
  }

  if (!opts.scope) {
    const scope = await promptScope();
    if (!scope) process.exit(0);
    opts.scope = scope;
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
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
