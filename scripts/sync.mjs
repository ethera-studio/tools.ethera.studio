#!/usr/bin/env node
/**
 * Index every skill from every upstream repo defined in manifest.json
 * (without vendoring duplicate files into skills/), preserving each author's
 * native upstream install command and generating skills.json + README.md.
 *
 * Usage:
 *   node scripts/sync.mjs              # Full upstream index sync + regenerate skills.json & README.md
 *   node scripts/sync.mjs --docs-only  # Rebuild README.md & metadata overrides from existing skills.json without network
 *   node scripts/sync.mjs --check      # Validate manifest.json and skills.json integrity
 *   node scripts/sync.mjs --only <id>  # Re-index only one source id from upstream, keeping others cached
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const MANIFEST_PATH = path.join(ROOT, "manifest.json");
const PACKAGE_JSON_PATH = path.join(ROOT, "package.json");
const SKILLS_JSON_PATH = path.join(ROOT, "skills.json");
const README_PATH = path.join(ROOT, "README.md");
const WORKFLOWS_DIR = path.join(ROOT, "workflows");

const args = process.argv.slice(2);
const DOCS_ONLY = args.includes("--docs-only");
const CHECK_ONLY = args.includes("--check");
const onlyIdx = args.indexOf("--only");
const ONLY_SOURCE = onlyIdx !== -1 ? args[onlyIdx + 1] : null;

function normalizeLf(str) {
  return String(str).replace(/\r\n/g, "\n");
}

function getCliCommand(manifest) {
  const pkg = readJson(PACKAGE_JSON_PATH, {});
  return pkg?.name && !pkg.name.startsWith("@") ? `npx ${pkg.name}` : `npx -y github:${manifest.repo}`;
}

function readJson(filePath, fallback = null) {
  if (!fs.existsSync(filePath)) return fallback;
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return { name: "", description: "" };
  const lines = match[1].split(/\r?\n/);
  const fields = {};

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1];
    const rawVal = kv[2].trim();

    if (rawVal === ">" || rawVal === ">-" || rawVal === "|" || rawVal === "|-") {
      const block = [];
      i++;
      while (i < lines.length && (/^\s+/.test(lines[i]) || lines[i].trim() === "")) {
        block.push(lines[i].replace(/^\s{2}/, "").trim());
        i++;
      }
      i--;
      fields[key] = block.filter(Boolean).join(" ").trim();
    } else if (rawVal === "") {
      // Skip nested YAML maps/lists unless needed
      fields[key] = "";
    } else {
      let cleaned = rawVal;
      if (
        (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
        (cleaned.startsWith("'") && cleaned.endsWith("'"))
      ) {
        cleaned = cleaned.slice(1, -1);
      }
      fields[key] = cleaned.replace(/\\"/g, '"').trim();
    }
  }

  return {
    name: fields.name || "",
    description: fields.description || "",
  };
}

function walkForSkillDirs(baseDir) {
  const found = [];
  if (!fs.existsSync(baseDir)) return found;

  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    if (entries.some((e) => e.isFile() && e.name === "SKILL.md")) {
      found.push(dir);
      return;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith(".") && dir === baseDir && !baseDir.includes("/.")) continue;
      if (entry.name === ".git" || entry.name === "node_modules") continue;
      walk(path.join(dir, entry.name));
    }
  }

  walk(baseDir);
  return found.sort();
}

function cloneRepoSparse(repo, branch, subdir, tempParent) {
  const targetDir = path.join(tempParent, repo.replace(/[^\w.-]+/g, "_"));
  const url = `https://github.com/${repo}.git`;
  const cloneArgs = ["clone", "--depth", "1", "--filter=blob:none", "--no-checkout", "--branch", branch, url, targetDir];

  execFileSync("git", cloneArgs, { stdio: "pipe" });

  if (subdir) {
    execFileSync("git", ["-C", targetDir, "sparse-checkout", "init", "--no-cone"], { stdio: "pipe" });
    execFileSync(
      "git",
      ["-C", targetDir, "sparse-checkout", "set", `/${subdir}/`, "/*LICENSE*", "/*license*"],
      { stdio: "pipe" }
    );
  }
  execFileSync("git", ["-C", targetDir, "checkout", branch], { stdio: "pipe" });

  const sha = execFileSync("git", ["-C", targetDir, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  const commitDate = execFileSync("git", ["-C", targetDir, "show", "-s", "--format=%cI", "HEAD"], {
    encoding: "utf8",
  }).trim();

  return { dir: targetDir, sha, commitDate };
}

function escapeMd(text) {
  return String(text || "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
}

function uniqueStrings(arr) {
  return [...new Set((arr || []).filter(Boolean))];
}

function summarizeUpstream(text, maxLen = 200) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (!clean) return "";
  if (clean.length <= maxLen) return clean;
  const firstSentence = clean.match(/^(.{40,}?[.!?])(?:\s|$)/);
  if (firstSentence && firstSentence[1].length <= maxLen) return firstSentence[1];
  return `${clean.slice(0, maxLen).replace(/\s+\S*$/, "")}…`;
}

function inferSkillCategory(sk, fallbackCategory, validCategories) {
  const name = String(sk.name || "").toLowerCase();
  const text = `${name} ${String(sk.upstreamDescription || "").toLowerCase()}`;

  const pick = (cat) => (validCategories.has(cat) ? cat : fallbackCategory);

  if (/\b(video|film|reel|remotion|hyperframes|motion|animat|choreograph|gesture|storyboard|footage|slideshow)\b/.test(text)) {
    return pick("Video & Motion");
  }
  if (/\b(shader|glsl|three\.?js|3d|splat|sculpt|cad|game|sprite|unity|godot)\b/.test(text)) {
    return pick("3D, Shaders & Games");
  }
  if (/\b(writing|write-?copy|prose|unslop|markdown|obsidian|diátaxis|diataxis|docs|documentation|blog|article|copywriting|perfect-docs)\b/.test(text)) {
    return pick("Writing & Notes");
  }
  if (/\b(mermaid|diagram|statechart|canvas|visual-explainer|show-me|research|tutor|socratic|explain)\b/.test(text)) {
    return pick("Diagrams & Research");
  }
  if (/\b(tdd|test|testing|debug|diagnos|review|audit|verif|security|hardening|benchmark|interrogate|arena|bug|root-cause)\b/.test(text)) {
    return pick("Testing, Debug & Review");
  }
  if (/\b(ui|ux|design|typography|color|layout|accessibility|wcag|viewport|component|icon|logo|interface|taste|apple-design|mobile-native)\b/.test(text)) {
    return pick("Design & UI");
  }
  if (/\b(architect|domain-model|codebase|refactor|migration|deprecat|api-and-interface|typescript|swift|ci-cd|observability|performance|deep-module|blast-radius|boundary)\b/.test(text)) {
    return pick("Engineering & Architecture");
  }
  if (/\b(aws|cloudflare|supabase|railway|postgres|wrangler|serverless|cloud|infra|deploy)\b/.test(text)) {
    return pick("Cloud & Infra");
  }
  return fallbackCategory;
}

function stripFrontmatter(markdown) {
  return String(markdown || "").replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "").trim();
}

function normalizeDeps(rawDeps, ownerLabel, warnings) {
  const out = [];
  for (const dep of Array.isArray(rawDeps) ? rawDeps : []) {
    if (!dep?.id || !dep?.name || !dep?.check || !dep?.install) {
      warnings.push(`${ownerLabel} has a dependency missing id, name, check, or install.`);
      continue;
    }
    out.push({
      id: dep.id,
      name: dep.name,
      required: dep.required !== false,
      check: dep.check,
      install: dep.install,
      when: dep.when || "",
    });
  }
  return out;
}

function buildOrchestratorSkillMd(wf, workflowMdRaw) {
  const body = stripFrontmatter(workflowMdRaw);
  const skillList = wf.skills.map((s) => s.name).join(", ");
  const descRaw = `${wf.title} — ${wf.excerpt || "Multi-step agent workflow."} Orchestrates: ${skillList}.`
    .replace(/\s+/g, " ")
    .replace(/"/g, '\\"')
    .trim();

  // Gather all runtime deps (workflow-level + per-MCP)
  const allDeps = [];
  const seenDepIds = new Set();
  for (const dep of wf.deps || []) {
    if (seenDepIds.has(dep.id)) continue;
    seenDepIds.add(dep.id);
    allDeps.push({ ...dep, scopeLabel: "workflow" });
  }
  for (const mcp of wf.mcps || []) {
    for (const dep of mcp.deps || []) {
      if (seenDepIds.has(dep.id)) continue;
      seenDepIds.add(dep.id);
      allDeps.push({ ...dep, scopeLabel: `${mcp.name} MCP` });
    }
  }

  const lines = [
    "---",
    `name: ${wf.id}`,
    `description: "${descRaw}"`,
    "---",
    "",
    `<!-- Generated from workflows/${wf.id}/WORKFLOW.md by scripts/sync.mjs — edit WORKFLOW.md instead. -->`,
    "",
    "## Step 0 · Mandatory Preflight Check (Check All Dependencies & Ask First)",
    "",
    "**HARD RULE:** Before reading app code, calling any MCP tool, or starting Step 1, check **every** dependency below in one fast read-only pass. **Never install anything silently, and never call an MCP whose runtime dependencies are missing.**",
    "",
    "### 1. Audit Every Dependency First",
    "",
    "- **Nested skills:** Check whether every skill listed under `Workflow Skills` is already loaded in your available skills list or present on disk in `.agents/skills/<name>/SKILL.md`, `.claude/skills/<name>/SKILL.md`, `~/.agents/skills/<name>/SKILL.md`, `~/.gemini/config/skills/<name>/SKILL.md`, or `~/.claude/skills/<name>/SKILL.md`.",
  ];

  if (wf.mcps.length) {
    lines.push(
      "- **Workflow MCPs:** Check whether each MCP below is both active in your current toolset and configured in the user's MCP config (`~/.gemini/config/mcp_config.json`, `.mcp.json`, `~/.claude.json`, `.cursor/mcp.json`, `~/.cursor/mcp.json`, `opencode.json`, or `~/.config/opencode/opencode.json`)."
    );
  }
  if (allDeps.length) {
    lines.push(
      "- **Runtime dependencies:** Run each `check` command below to verify required binaries/browsers/tools actually exist on this machine (do not assume an active MCP server has its browser/binary installed!)."
    );
  }

  lines.push("");
  lines.push("### 2. Ask Before Installing (Stop If Anything Is Missing)");
  lines.push("");
  lines.push(
    "- If **everything is ready**: print a compact 1-line preflight summary (`Preflight ✓`) and proceed directly to Step 1."
  );
  lines.push(
    "- If **anything is missing** (skills, MCP configs, or runtime binaries): **STOP before Step 1**, show a short `✓ ready / ✗ missing` checklist, and ask explicitly:"
  );
  lines.push(
    `  > *"You need [missing item(s)] to run \`/${wf.id}\`. Do you want me to install them now (or skip optional items and continue without them)?"*`
  );
  lines.push("- **Wait for the user's answer before running any install command.**");
  lines.push("");
  lines.push("### 3. Install Only Approved Items & Re-Verify");
  lines.push("");
  lines.push("- **Missing nested skills** (install ONLY the missing ones after approval):");
  lines.push("");
  lines.push("```bash");

  const byTarget = new Map();
  for (const s of wf.skills) {
    const target = s.installTarget || s.sourceId;
    const arr = byTarget.get(target) || [];
    arr.push(s.name);
    byTarget.set(target, arr);
  }
  for (const [target, names] of byTarget.entries()) {
    lines.push(`npx --yes skills add ${target} --skill ${names.join(" ")} -p -y`);
  }
  lines.push("```");
  lines.push("");
  lines.push(
    "  After installing, read each newly installed skill's `SKILL.md` straight from `.agents/skills/<name>/SKILL.md` (or `~/.agents/skills/<name>/SKILL.md`) so the workflow continues in this same conversation without restarting."
  );

  if (wf.mcps.length) {
    lines.push("- **Missing workflow MCPs** (wire ONLY after approval, preserving existing JSON keys; note that newly added MCPs require a new session/reload to expose their tools):");
    lines.push("");
    for (const mcp of wf.mcps) {
      const req = mcp.required ? "required" : "optional";
      const when = mcp.when ? ` — ${mcp.when}` : "";
      const spec =
        mcp.transport === "http"
          ? `\`{ "url": "${mcp.url}" }\``
          : `\`{ "command": "${mcp.command}", "args": ${JSON.stringify(mcp.args || [])} }\``;
      const envNote =
        Array.isArray(mcp.envVars) && mcp.envVars.length
          ? ` (requires env: ${mcp.envVars.map((v) => `\`${v}\``).join(", ")})`
          : "";
      lines.push(`  - **${mcp.name}** (\`${mcp.id}\`, ${req}, ${mcp.transport})${when} · Config: ${spec}${envNote}`);
    }
  }

  if (allDeps.length) {
    lines.push("- **Missing runtime dependencies** (run ONLY after approval, then re-run `check` to confirm exit 0; on Linux/WSL, if an installer needs an interactive `sudo` password like `playwright install chrome`, ask the user to run that 1-line command in their own terminal instead of hanging a non-interactive agent shell):");
    lines.push("");
    for (const dep of allDeps) {
      const req = dep.required ? "required" : "optional";
      const when = dep.when ? ` — ${dep.when}` : "";
      lines.push(`  - **${dep.name}** (${req}, for ${dep.scopeLabel})${when}`);
      lines.push(`    - Check: \`${dep.check}\``);
      lines.push(`    - Install: \`${dep.install}\``);
    }
  }

  lines.push(
    "- **Skipped optional items:** If the user declines an optional MCP or runtime dependency (or an MCP needs a session reload), **do not call that MCP later in the workflow** — proceed cleanly using source inspection / local fallbacks instead of crashing mid-run."
  );

  lines.push("");
  lines.push("## Workflow Skills (Execution Order)");
  lines.push("");

  wf.skills.forEach((s, idx) => {
    const stepNum = s.step || idx + 1;
    const role = s.role ? ` — ${s.role}` : "";
    lines.push(`${stepNum}. \`${s.name}\` (${s.sourceName})${role}`);
  });

  lines.push("");
  lines.push("## Execution Instructions");
  lines.push("");
  lines.push(
    "After Step 0 passes, follow the steps below in strict order — activate and follow one nested skill at a time so competing rules never clash."
  );
  lines.push("");
  lines.push(body);
  lines.push("");

  return lines.join("\n");
}

function loadAndValidateWorkflows(manifest, outputSkills, validCategories, warnings) {
  const workflows = [];
  const cliCommand = getCliCommand(manifest);
  if (!fs.existsSync(WORKFLOWS_DIR)) return workflows;

  const skillById = new Map(outputSkills.map((sk) => [sk.id, sk]));
  const existingSkillNames = new Set(outputSkills.map((sk) => sk.name));
  const entries = fs
    .readdirSync(WORKFLOWS_DIR, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !e.name.startsWith(".") && !e.name.startsWith("_"))
    .sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const dirSlug = entry.name;
    const wfDir = path.join(WORKFLOWS_DIR, dirSlug);
    const jsonPath = path.join(wfDir, "workflow.json");
    const mdPath = path.join(wfDir, "WORKFLOW.md");

    if (!fs.existsSync(jsonPath)) {
      warnings.push(`Workflow directory "workflows/${dirSlug}" is missing workflow.json.`);
      continue;
    }
    if (!fs.existsSync(mdPath)) {
      warnings.push(`Workflow "${dirSlug}" is missing workflows/${dirSlug}/WORKFLOW.md.`);
      continue;
    }

    let rawWf;
    try {
      rawWf = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    } catch (err) {
      warnings.push(`Workflow "${dirSlug}" has invalid JSON in workflow.json: ${err.message}`);
      continue;
    }

    const wfId = String(rawWf.id || dirSlug).trim();
    if (wfId !== dirSlug) {
      warnings.push(`Workflow "${dirSlug}" has id "${wfId}" that does not match its directory name.`);
    }
    if (!rawWf.title) {
      warnings.push(`Workflow "${wfId}" is missing required field "title".`);
    }
    if (!validCategories.has(rawWf.category)) {
      warnings.push(`Workflow "${wfId}" has unknown category "${rawWf.category}".`);
    }

    const rawSkills = Array.isArray(rawWf.skills) ? rawWf.skills : [];
    if (!rawSkills.length) {
      warnings.push(`Workflow "${wfId}" must declare at least one skill.`);
    }

    const normalizedSkills = [];
    const seenSkillIds = new Set();
    rawSkills.forEach((item, idx) => {
      const refId = typeof item === "string" ? item : item?.id;
      if (!refId) {
        warnings.push(`Workflow "${wfId}" has an invalid skill entry at index ${idx}.`);
        return;
      }
      const resolved = skillById.get(refId);
      if (!resolved) {
        warnings.push(`Workflow "${wfId}" references unknown skill "${refId}" (not found in skills.json).`);
        return;
      }
      if (seenSkillIds.has(refId)) return;
      seenSkillIds.add(refId);

      normalizedSkills.push({
        id: resolved.id,
        name: resolved.name,
        sourceId: resolved.sourceId,
        sourceName: resolved.sourceName,
        step: typeof item === "object" && item.step ? Number(item.step) : idx + 1,
        role: (typeof item === "object" && item.role) || resolved.description || "",
        installTarget: resolved.installTarget,
        installCommand: resolved.installCommand,
        upstreamSkillUrl: resolved.upstreamSkillUrl,
      });
    });

    const normalizedMcps = [];
    for (const mcp of Array.isArray(rawWf.mcps) ? rawWf.mcps : []) {
      if (!mcp?.id || !mcp?.name || !mcp?.transport) {
        warnings.push(`Workflow "${wfId}" has an MCP missing id, name, or transport.`);
        continue;
      }
      if (mcp.transport === "stdio" && !mcp.command) {
        warnings.push(`Workflow "${wfId}" stdio MCP "${mcp.id}" is missing "command".`);
        continue;
      }
      if (mcp.transport === "http" && !mcp.url) {
        warnings.push(`Workflow "${wfId}" http MCP "${mcp.id}" is missing "url".`);
        continue;
      }
      const mcpDeps = normalizeDeps(mcp.deps, `Workflow "${wfId}" MCP "${mcp.id}"`, warnings);
      normalizedMcps.push({
        id: mcp.id,
        name: mcp.name,
        required: mcp.required !== false,
        transport: mcp.transport,
        ...(mcp.command ? { command: mcp.command } : {}),
        ...(Array.isArray(mcp.args) ? { args: mcp.args } : {}),
        ...(mcp.url ? { url: mcp.url } : {}),
        auth: mcp.auth || (Array.isArray(mcp.envVars) && mcp.envVars.length ? "env" : "none"),
        ...(Array.isArray(mcp.envVars) && mcp.envVars.length ? { envVars: mcp.envVars } : {}),
        when: mcp.when || "",
        ...(mcp.docsUrl ? { docsUrl: mcp.docsUrl } : {}),
        ...(mcpDeps.length ? { deps: mcpDeps } : {}),
      });
    }

    const normalizedDeps = normalizeDeps(rawWf.deps, `Workflow "${wfId}"`, warnings);

    const orchestrator = rawWf.orchestrator !== false;
    if (orchestrator && existingSkillNames.has(wfId)) {
      warnings.push(
        `Workflow "${wfId}" orchestrator skill name collides with existing skill "${wfId}". Rename the workflow or set "orchestrator": false.`
      );
    }

    const workflowMdRaw = fs.readFileSync(mdPath, "utf8");
    const mdFm = parseFrontmatter(workflowMdRaw);
    const status = rawWf.status || "draft";

    const wfRecord = {
      id: wfId,
      title: rawWf.title || mdFm.name || wfId,
      excerpt: rawWf.excerpt || "",
      category: rawWf.category || "",
      status,
      orchestrator,
      orchestratorSkill: orchestrator ? wfId : null,
      orchestratorInstallTarget: orchestrator ? manifest.repo : null,
      orchestratorInstallCommand: orchestrator ? `npx skills add ${manifest.repo} --skill ${wfId}` : null,
      installCommand: `${cliCommand} --workflow ${wfId}`,
      workflowRelPath: `workflows/${wfId}/WORKFLOW.md`,
      workflowMdUrl: `https://github.com/${manifest.repo}/blob/main/workflows/${wfId}/WORKFLOW.md`,
      articleUrl: `https://tony.ethera.studio/writing/${wfId}`,
      skillCount: normalizedSkills.length,
      mcpCount: normalizedMcps.length,
      skillIds: normalizedSkills.map((s) => s.id),
      skills: normalizedSkills,
      mcps: normalizedMcps,
      ...(normalizedDeps.length ? { deps: normalizedDeps } : {}),
    };

    if (orchestrator && normalizedSkills.length) {
      const targetSkillDir = path.join(ROOT, "skills", wfId);
      const targetSkillMd = path.join(targetSkillDir, "SKILL.md");
      const expectedMd = buildOrchestratorSkillMd(wfRecord, workflowMdRaw);

      if (CHECK_ONLY) {
        if (!fs.existsSync(targetSkillMd)) {
          warnings.push(`Missing compiled orchestrator skill at skills/${wfId}/SKILL.md (run \`npm run build\`).`);
        } else {
          const currentMd = normalizeLf(fs.readFileSync(targetSkillMd, "utf8"));
          if (currentMd !== normalizeLf(expectedMd)) {
            warnings.push(`Compiled orchestrator skill skills/${wfId}/SKILL.md is out of date (run \`npm run build\`).`);
          }
        }
      } else {
        fs.mkdirSync(targetSkillDir, { recursive: true });
        const currentMd = fs.existsSync(targetSkillMd) ? normalizeLf(fs.readFileSync(targetSkillMd, "utf8")) : "";
        if (currentMd !== normalizeLf(expectedMd)) {
          fs.writeFileSync(targetSkillMd, expectedMd, "utf8");
        }
      }
    }

    workflows.push(wfRecord);
  }

  return workflows;
}

function main() {
  const manifest = readJson(MANIFEST_PATH);
  const cliCommand = getCliCommand(manifest);
  if (!manifest) {
    console.error("Missing manifest.json");
    process.exit(1);
  }

  const prevIndex = readJson(SKILLS_JSON_PATH, { sources: [], skills: [] });
  const prevSourceById = new Map((prevIndex.sources || []).map((s) => [s.id, s]));
  const prevSkillsBySource = new Map();
  for (const sk of prevIndex.skills || []) {
    const arr = prevSkillsBySource.get(sk.sourceId) || [];
    arr.push(sk);
    prevSkillsBySource.set(sk.sourceId, arr);
  }

  const validCategories = new Set(manifest.categories || []);
  const warnings = [];
  const outputSources = [];
  const outputSkills = [];
  const nowIso = new Date().toISOString();

  const tempRoot = !DOCS_ONLY && !CHECK_ONLY ? fs.mkdtempSync(path.join(os.tmpdir(), "tony-skills-index-")) : null;

  try {
    for (const source of manifest.sources) {
      if (!validCategories.has(source.category)) {
        warnings.push(`Source "${source.id}" has unknown category "${source.category}"`);
      }

      const prevSource = prevSourceById.get(source.id);
      const branch = source.branch || "main";
      const installTarget = source.installTarget || source.repo;
      const repoUrl =
        source.url ||
        (source.installTarget && /^https?:\/\//.test(source.installTarget) ? source.installTarget : null) ||
        (source.repo ? `https://github.com/${source.repo}` : null);

      const shouldFetch = !DOCS_ONLY && !CHECK_ONLY && (!ONLY_SOURCE || ONLY_SOURCE === source.id);
      let sourceStatus = prevSource?.status || "synced";
      let commitSha = prevSource?.commitSha || null;
      let commitDate = prevSource?.commitDate || null;
      let discoveredList = null;

      if (source.sync === "local") {
        const requested = Array.isArray(source.include) ? source.include : [];
        discoveredList = [];
        for (const slug of requested) {
          const skillMdPath = path.join(ROOT, "skills", slug, "SKILL.md");
          if (!fs.existsSync(skillMdPath)) {
            warnings.push(`[MISSING LOCAL] Expected local skill at skills/${slug}/SKILL.md`);
            continue;
          }
          const fm = parseFrontmatter(fs.readFileSync(skillMdPath, "utf8"));
          const relPath = `skills/${slug}/SKILL.md`;
          discoveredList.push({
            name: fm.name || slug,
            frontmatterName: fm.name || slug,
            upstreamDescription: fm.description || "",
            upstreamRelPath: relPath,
            upstreamSkillUrl: `https://github.com/${manifest.repo}/blob/main/${relPath}`,
          });
        }
        sourceStatus = "local";
      } else if (shouldFetch && source.repo) {
        process.stdout.write(`Indexing ${source.id} (${source.repo})... `);
        try {
          const cloned = cloneRepoSparse(source.repo, branch, source.subdir || "", tempRoot);
          commitSha = cloned.sha;
          commitDate = cloned.commitDate;
          const searchBase = source.subdir ? path.join(cloned.dir, source.subdir) : cloned.dir;
          const skillDirs = walkForSkillDirs(searchBase);

          discoveredList = [];
          const seenInSource = new Set();
          for (const dir of skillDirs) {
            const skillMdPath = path.join(dir, "SKILL.md");
            const fm = parseFrontmatter(fs.readFileSync(skillMdPath, "utf8"));
            const dirSlug = path.basename(dir);
            const slug = fm.name || dirSlug;
            if (seenInSource.has(slug)) continue;
            seenInSource.add(slug);

            const relRepoPath = path.relative(cloned.dir, skillMdPath).split(path.sep).join("/");
            discoveredList.push({
              name: slug,
              frontmatterName: fm.name || dirSlug,
              upstreamDescription: fm.description || "",
              upstreamRelPath: relRepoPath,
              upstreamSkillUrl: `https://github.com/${source.repo}/blob/${branch}/${relRepoPath}`,
            });
          }

          discoveredList.sort((a, b) => a.name.localeCompare(b.name));
          sourceStatus = "synced";
          console.log(`ok (${discoveredList.length} skills @ ${commitSha.slice(0, 7)})`);
        } catch (err) {
          sourceStatus = "cached";
          const msg = err?.stderr?.toString().trim() || err?.message || String(err);
          warnings.push(`[UPSTREAM UNREACHABLE] ${source.id} (${source.repo}): keeping cached index. (${msg.split("\n")[0]})`);
          console.log("cached (upstream unreachable)");
        }
      }

      // Fall back to previously indexed skills when --docs-only, --check, --only <other>, or upstream failed
      if (!discoveredList) {
        const prevList = prevSkillsBySource.get(source.id) || [];
        discoveredList = prevList.map((sk) => ({
          name: sk.name,
          frontmatterName: sk.frontmatterName || sk.name,
          upstreamDescription: sk.upstreamDescription || "",
          upstreamRelPath: sk.upstreamRelPath || sk.skillPath || "",
          upstreamSkillUrl: sk.upstreamSkillUrl || sk.upstreamUrl || repoUrl,
        }));
      }

      const excludeSet = new Set(source.exclude || []);
      const hasExcludedSkills = excludeSet.size > 0;
      let selected = discoveredList.filter((sk) => !excludeSet.has(sk.name));
      if (Array.isArray(source.include)) {
        const includeSet = new Set(source.include);
        selected = selected.filter((sk) => includeSet.has(sk.name));
      }

      if (CHECK_ONLY && selected.length === 0) {
        warnings.push(`Source "${source.id}" has 0 indexed skills in skills.json (run \`npm run sync\`).`);
      }

      const skillIds = [];
      const skillNames = [];

      for (const sk of selected) {
        const ov = (source.skills && source.skills[sk.name]) || {};
        const skillCat =
          ov.category ||
          (source.autoClassify ? inferSkillCategory(sk, source.category, validCategories) : source.category);
        if (!validCategories.has(skillCat)) {
          warnings.push(`Skill "${source.id}/${sk.name}" has unknown category "${skillCat}"`);
        }

        const compositeId = `${source.id}/${sk.name}`;
        skillIds.push(compositeId);
        skillNames.push(sk.name);

        outputSkills.push({
          id: compositeId,
          name: sk.name,
          frontmatterName: sk.frontmatterName,
          sourceId: source.id,
          sourceName: source.name,
          kind: source.kind,
          sync: source.sync === "local" ? "local" : "index",
          official: !!source.official,
          tag: ov.tag || source.tag || skillCat,
          category: skillCat,
          labels: uniqueStrings([...(source.labels || []), ...(ov.labels || [])]),
          description: ov.description || summarizeUpstream(sk.upstreamDescription) || source.description || "",
          upstreamDescription: sk.upstreamDescription || "",
          upstreamRelPath: sk.upstreamRelPath,
          upstreamSkillUrl: sk.upstreamSkillUrl,
          repoUrl,
          installTarget,
          installCommand: `npx skills add ${installTarget} --skill ${sk.name}`,
          commitSha,
          license: source.license || "MIT",
          status: sourceStatus,
          lastSynced: nowIso,
        });
      }

      const skillSelector = hasExcludedSkills && skillNames.length ? ` --skill ${skillNames.join(" ")}` : "";
      const sourceInstallCommand = source.installCommand || `npx skills add ${installTarget}${skillSelector}`;

      outputSources.push({
        id: source.id,
        name: source.name,
        kind: source.kind,
        sync: source.sync === "local" ? "local" : "index",
        official: !!source.official,
        tag: source.tag || source.category,
        repo: source.repo || null,
        branch,
        subdir: source.subdir || "",
        url: repoUrl,
        repoUrl,
        installTarget,
        installCommand: sourceInstallCommand,
        ...(hasExcludedSkills ? { hasExcludedSkills } : {}),
        license: source.license || "MIT",
        category: source.category,
        labels: uniqueStrings(source.labels || []),
        description: source.description || "",
        whenToUse: source.whenToUse || "",
        status: sourceStatus,
        commitSha,
        commitDate,
        lastSynced: nowIso,
        skillCount: skillNames.length,
        skillIds,
        skillNames,
      });
    }
  } finally {
    if (tempRoot && fs.existsSync(tempRoot)) {
      fs.rmSync(tempRoot, { recursive: true, force: true });
    }
  }

  const normalizedMcps = (manifest.mcps || []).map((m) => ({
    id: m.id,
    title: m.title,
    shortTitle: m.shortTitle || m.title,
    url: m.url || null,
    author: m.author || null,
    description: m.description || "",
  }));

  const normalizedDirectories = (manifest.directories || []).map((d) => ({
    id: d.id,
    title: d.title,
    shortTitle: d.shortTitle || d.title,
    url: d.url || null,
    author: d.author || null,
    description: d.description || "",
  }));

  const normalizedUiLibraries = (manifest.uiLibraries || []).map((lib) => ({
    id: lib.id,
    title: lib.title,
    shortTitle: lib.shortTitle || lib.title,
    url: lib.url || null,
    author: lib.author || null,
    description: lib.description || "",
  }));

  const normalizedWorkflows = loadAndValidateWorkflows(manifest, outputSkills, validCategories, warnings);

  if (CHECK_ONLY) {
    if (warnings.length) {
      console.error("Validation failed with issues:");
      for (const w of warnings) console.error(`  - ${w}`);
      process.exit(1);
    }
    if (!fs.existsSync(SKILLS_JSON_PATH) || !fs.existsSync(README_PATH)) {
      console.error("Missing generated skills.json or README.md. Run `npm run sync`.");
      process.exit(1);
    }
    console.log(
      `Check passed: ${outputSources.length} sources, ${outputSkills.length} skills, ${normalizedWorkflows.length} workflows, ${normalizedMcps.length} MCPs, ${normalizedDirectories.length} directories, ${normalizedUiLibraries.length} UI libraries.`
    );
    return;
  }

  const byCategory = {};
  const byKind = {};
  for (const sk of outputSkills) {
    byCategory[sk.category] = (byCategory[sk.category] || 0) + 1;
  }
  for (const src of outputSources) {
    byKind[src.kind] = (byKind[src.kind] || 0) + 1;
  }

  const indexData = {
    schemaVersion: 3,
    generatedAt: nowIso,
    owner: manifest.owner,
    repo: manifest.repo,
    repoUrl: `https://github.com/${manifest.repo}`,
    installCommand: cliCommand,
    stats: {
      totalSources: outputSources.length,
      totalSkills: outputSkills.length,
      totalWorkflows: normalizedWorkflows.length,
      totalMcps: normalizedMcps.length,
      totalDirectories: normalizedDirectories.length,
      totalUiLibraries: normalizedUiLibraries.length,
      byCategory,
      byKind,
    },
    categories: manifest.categories,
    sources: outputSources,
    skills: outputSkills,
    workflows: normalizedWorkflows,
    mcps: normalizedMcps,
    directories: normalizedDirectories,
    uiLibraries: normalizedUiLibraries,
  };

  const nextReadme = generateReadme(indexData);

  const stripVolatile = (doc) => ({
    ...doc,
    generatedAt: undefined,
    sources: (doc.sources || []).map((s) => ({
      ...s,
      lastSynced: undefined,
      commitSha: undefined,
      commitDate: undefined,
    })),
    skills: (doc.skills || []).map((sk) => ({
      ...sk,
      lastSynced: undefined,
      commitSha: undefined,
    })),
  });

  const prevReadme = fs.existsSync(README_PATH) ? normalizeLf(fs.readFileSync(README_PATH, "utf8")) : "";
  const indexChanged = JSON.stringify(stripVolatile(prevIndex)) !== JSON.stringify(stripVolatile(indexData));
  const readmeChanged = prevReadme !== normalizeLf(nextReadme);

  if (!indexChanged && !readmeChanged) {
    console.log(
      `\nNo changes detected — skills.json and README.md are already up to date (${outputSources.length} sources, ${outputSkills.length} skills, ${normalizedWorkflows.length} workflows, ${normalizedMcps.length} MCPs, ${normalizedDirectories.length} directories, ${normalizedUiLibraries.length} UI libraries).`
    );
  } else {
    if (indexChanged) {
      fs.writeFileSync(SKILLS_JSON_PATH, `${JSON.stringify(indexData, null, 2)}\n`, "utf8");
    }
    if (readmeChanged) {
      fs.writeFileSync(README_PATH, nextReadme, "utf8");
    }
    console.log(
      `\nUpdated ${[indexChanged && "skills.json", readmeChanged && "README.md"].filter(Boolean).join(" and ")} (${outputSources.length} sources, ${outputSkills.length} skills, ${normalizedWorkflows.length} workflows, ${normalizedMcps.length} MCPs, ${normalizedDirectories.length} directories, ${normalizedUiLibraries.length} UI libraries).`
    );
  }
  if (warnings.length) {
    console.warn("\nWarnings:");
    for (const w of warnings) console.warn(`  - ${w}`);
  }
}

function generateReadme(data) {
  const lines = [];
  lines.push("# Tony Ethera — Agent Skills Library");
  lines.push("");
  lines.push(
    "> Running collection of the agent skills, plugins, directories, and UI libraries I use across design engineering, architecture, and shipping software — live at [tony.ethera.studio/#stack](https://tony.ethera.studio/#stack)."
  );
  lines.push("");
  const hasWorkflows = Boolean(data.workflows && data.workflows.length);
  const workflowStat = hasWorkflows
    ? ` · **${data.stats.totalWorkflows} workflow${data.stats.totalWorkflows === 1 ? "" : "s"}**`
    : "";
  lines.push(
    `**${data.stats.totalSources} sources** · **${data.stats.totalSkills} skills**${workflowStat} · **${data.stats.totalMcps || 0} MCPs** · **${data.stats.totalDirectories} directories** · **${data.stats.totalUiLibraries} UI libraries** · Machine-readable index: [\`skills.json\`](./skills.json)`
  );
  lines.push("");
  lines.push("## Quick Install");
  lines.push("");
  lines.push("```bash");
  const installCmd = data.installCommand || `npx -y github:${data.repo}`;
  if (hasWorkflows) {
    lines.push("# One command — guides you through Install/Remove -> Project/Global -> By Author / By Category / By Workflow -> Agents");
    lines.push(installCmd);
    lines.push("");
    lines.push("# Or jump straight to a workflow (installs its upstream skills + /workflow playbook + MCP setup)");
    lines.push(`${installCmd} --workflow ${data.workflows[0].id}`);
  } else {
    lines.push("# One command — guides you through Install/Remove -> Project/Global -> By Author / By Category -> Agents");
    lines.push(installCmd);
  }
  lines.push("```");
  lines.push("");
  lines.push(
    hasWorkflows
      ? `> **Upstream-first:** Nothing is forked or vendored into a flat directory. Running \`${installCmd}\` lets you pick authors, categories, or end-to-end workflows, then executes each author's own \`npx skills add <upstream>\` command so lockfiles, plugins, and updates stay native.`
      : `> **Upstream-first:** Nothing is forked or vendored into a flat directory. Running \`${installCmd}\` lets you pick authors or categories, then executes each author's own \`npx skills add <upstream>\` command so lockfiles, plugins, and updates stay native.`
  );
  lines.push("");

  // Section 0: Workflows
  if (data.workflows && data.workflows.length) {
    lines.push("## Workflows");
    lines.push("");
    lines.push("| Workflow | Category | Stack | Install |");
    lines.push("| --- | --- | --- | --- |");
    for (const wf of data.workflows) {
      const titleCell = `[**${escapeMd(wf.title)}**](./${wf.workflowRelPath})`;
      const catCell = escapeMd(wf.category);
      const mcpPart = wf.mcpCount ? ` + ${wf.mcpCount} MCP${wf.mcpCount === 1 ? "" : "s"}` : "";
      const orchPart = wf.orchestrator ? ` + \`/${wf.id}\`` : "";
      const stackCell = `${wf.skillCount} skills${orchPart}${mcpPart}`;
      const cmdCell = `\`${wf.installCommand}\``;
      lines.push(`| ${titleCell} | ${catCell} | ${stackCell} | ${cmdCell} |`);
    }
    lines.push("");
  }

  // Section 1: Sources
  lines.push("## Sources");
  lines.push("");
  lines.push("| Title | Category | Description | When to use |");
  lines.push("| --- | --- | --- | --- |");

  for (const src of data.sources) {
    const nameCell = src.repoUrl ? `[**${escapeMd(src.name)}**](${src.repoUrl})` : `**${escapeMd(src.name)}**`;
    const catCell = escapeMd(src.category);
    const descCell = escapeMd(src.description || "—");
    const whenCell = escapeMd(src.whenToUse || "—");
    lines.push(`| ${nameCell} | ${catCell} | ${descCell} | ${whenCell} |`);
  }
  lines.push("");

  // Section 2: MCPs
  if (data.mcps && data.mcps.length) {
    lines.push("## MCPs");
    lines.push("");
    lines.push("| MCP | Description |");
    lines.push("| --- | --- |");
    for (const mcp of data.mcps) {
      const titleCell = mcp.url ? `[**${escapeMd(mcp.title)}**](${mcp.url})` : `**${escapeMd(mcp.title)}**`;
      const authorSuffix = mcp.author ? ` _(${escapeMd(mcp.author)})_` : "";
      const descCell = escapeMd(mcp.description || "—");
      lines.push(`| ${titleCell}${authorSuffix} | ${descCell} |`);
    }
    lines.push("");
  }

  // Section 3: Directories
  lines.push("## Directories");
  lines.push("");
  lines.push("| Directory | Description |");
  lines.push("| --- | --- |");
  for (const dir of data.directories) {
    const titleCell = dir.url ? `[**${escapeMd(dir.title)}**](${dir.url})` : `**${escapeMd(dir.title)}**`;
    const authorSuffix = dir.author ? ` _(${escapeMd(dir.author)})_` : "";
    const descCell = escapeMd(dir.description || "—");
    lines.push(`| ${titleCell}${authorSuffix} | ${descCell} |`);
  }
  lines.push("");

  // Section 3: UI Libraries
  if (data.uiLibraries && data.uiLibraries.length) {
    lines.push("## UI Libraries");
    lines.push("");
    lines.push("| Library | Description |");
    lines.push("| --- | --- |");
    for (const lib of data.uiLibraries) {
      const titleCell = lib.url ? `[**${escapeMd(lib.title)}**](${lib.url})` : `**${escapeMd(lib.title)}**`;
      const authorSuffix = lib.author ? ` _(${escapeMd(lib.author)})_` : "";
      const descCell = escapeMd(lib.description || "—");
      lines.push(`| ${titleCell}${authorSuffix} | ${descCell} |`);
    }
    lines.push("");
  }

  // Section 4: Maintenance
  lines.push("## Maintaining This Library");
  lines.push("");
  lines.push("Edit [`manifest.json`](./manifest.json) to add or remove repos, descriptions, directories, or UI libraries, then run:");
  lines.push("");
  lines.push("```bash");
  lines.push("npm run sync    # Index every skill from every upstream repo and rebuild skills.json & README.md");
  lines.push("npm run build   # Fast local rebuild of skills.json & README.md after editing descriptions");
  lines.push("npm run check   # Validate manifest.json and skills.json");
  lines.push("```");
  lines.push("");

  return lines.join("\n");
}

main();
