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
const SKILLS_JSON_PATH = path.join(ROOT, "skills.json");
const README_PATH = path.join(ROOT, "README.md");

const args = process.argv.slice(2);
const DOCS_ONLY = args.includes("--docs-only");
const CHECK_ONLY = args.includes("--check");
const onlyIdx = args.indexOf("--only");
const ONLY_SOURCE = onlyIdx !== -1 ? args[onlyIdx + 1] : null;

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

function main() {
  const manifest = readJson(MANIFEST_PATH);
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
      const sourceInstallCommand = source.installCommand || `npx skills add ${installTarget}`;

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
      `Check passed: ${outputSources.length} sources, ${outputSkills.length} skills, ${normalizedDirectories.length} directories, ${normalizedUiLibraries.length} UI libraries.`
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
    installCommand: `npx -y github:${manifest.repo}`,
    stats: {
      totalSources: outputSources.length,
      totalSkills: outputSkills.length,
      totalDirectories: normalizedDirectories.length,
      totalUiLibraries: normalizedUiLibraries.length,
      byCategory,
      byKind,
    },
    categories: manifest.categories,
    sources: outputSources,
    skills: outputSkills,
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

  const prevReadme = fs.existsSync(README_PATH) ? fs.readFileSync(README_PATH, "utf8") : "";
  const indexChanged = JSON.stringify(stripVolatile(prevIndex)) !== JSON.stringify(stripVolatile(indexData));
  const readmeChanged = prevReadme !== nextReadme;

  if (!indexChanged && !readmeChanged) {
    console.log(
      `\nNo changes detected — skills.json and README.md are already up to date (${outputSources.length} sources, ${outputSkills.length} skills, ${normalizedDirectories.length} directories, ${normalizedUiLibraries.length} UI libraries).`
    );
  } else {
    if (indexChanged) {
      fs.writeFileSync(SKILLS_JSON_PATH, `${JSON.stringify(indexData, null, 2)}\n`, "utf8");
    }
    if (readmeChanged) {
      fs.writeFileSync(README_PATH, nextReadme, "utf8");
    }
    console.log(
      `\nUpdated ${[indexChanged && "skills.json", readmeChanged && "README.md"].filter(Boolean).join(" and ")} (${outputSources.length} sources, ${outputSkills.length} skills, ${normalizedDirectories.length} directories, ${normalizedUiLibraries.length} UI libraries).`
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
  lines.push(
    `**${data.stats.totalSources} sources** · **${data.stats.totalSkills} skills** · **${data.stats.totalDirectories} directories** · **${data.stats.totalUiLibraries} UI libraries** · Machine-readable index: [\`skills.json\`](./skills.json)`
  );
  lines.push("");
  lines.push("## Quick Install");
  lines.push("");
  lines.push("```bash");
  lines.push("# Interactive picker — Tab to expand, Space to toggle, Shift+Tab / Ctrl+G to switch Author <-> Category view");
  lines.push("# Detects your installed agents once and runs each author's upstream install command directly");
  lines.push(`npx -y github:${data.repo}`);
  lines.push("");
  lines.push("# Start directly in Category view (Design & UI, Video & Motion, Writing & Notes, etc.)");
  lines.push(`npx -y github:${data.repo} --by-category`);
  lines.push("");
  lines.push("# Uninstall installed groups or individual skills (by author or category)");
  lines.push(`npx -y github:${data.repo} remove`);
  lines.push("");
  lines.push("# Preview commands without installing");
  lines.push(`npx -y github:${data.repo} --dry-run`);
  lines.push("");
  lines.push("# List all indexed sources or categories and skills");
  lines.push(`npx -y github:${data.repo} --list`);
  lines.push(`npx -y github:${data.repo} --list --by-category`);
  lines.push("```");
  lines.push("");
  lines.push(
    `> **Upstream-first:** Nothing is forked or vendored into a flat directory. Running \`npx -y github:${data.repo}\` lets you pick authors or individual skills, then executes each author's own \`npx skills add <upstream>\` command so lockfiles, plugins, and updates stay native.`
  );
  lines.push("");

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

  // Section 2: Directories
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
