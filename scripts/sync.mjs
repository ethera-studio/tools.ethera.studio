#!/usr/bin/env node
/**
 * Sync upstream agent skills defined in manifest.json into skills/,
 * preserve cached snapshots if any upstream repo disappears,
 * and generate skills.json (machine-readable index) + README.md (human library).
 *
 * Usage:
 *   node scripts/sync.mjs              # Full upstream sync + regenerate skills.json & README.md
 *   node scripts/sync.mjs --docs-only  # Regenerate skills.json & README.md from local skills/ without network
 *   node scripts/sync.mjs --check      # Validate manifest.json, resource links, and synced skills/
 *   node scripts/sync.mjs --only <id>  # Sync only one source id, then regenerate docs
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const MANIFEST_PATH = path.join(ROOT, "manifest.json");
const SKILLS_DIR = path.join(ROOT, "skills");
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
    } else {
      fields[key] = rawVal.replace(/^["']|["']$/g, "").trim();
    }
  }

  return {
    name: fields.name || "",
    description: fields.description || "",
  };
}

function findSkillDirs(baseDir) {
  const results = new Map();
  if (!fs.existsSync(baseDir)) return results;

  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    if (entries.some((e) => e.isFile() && e.name === "SKILL.md")) {
      const slug = path.basename(dir);
      if (!results.has(slug)) {
        results.set(slug, dir);
      }
      return;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (entry.name === ".git" || entry.name === "node_modules") continue;
      walk(path.join(dir, entry.name));
    }
  }

  walk(baseDir);
  return results;
}

function copyDirClean(src, dest) {
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === ".DS_Store") continue;
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirClean(s, d);
    } else if (entry.isFile()) {
      fs.copyFileSync(s, d);
    }
  }
}

function runGit(gitArgs, cwd) {
  return execFileSync("git", gitArgs, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

function cloneSourceRepo(source, tempRoot) {
  const branch = source.branch || "main";
  const repoUrl = `https://github.com/${source.repo}.git`;
  const targetDir = path.join(tempRoot, source.id.replace(/[^a-zA-Z0-9_-]/g, "_"));

  if (source.subdir) {
    runGit(
      ["clone", "--depth", "1", "--filter=blob:none", "--sparse", "--branch", branch, repoUrl, targetDir],
      tempRoot
    );
    runGit(["sparse-checkout", "set", "--cone", source.subdir], targetDir);
  } else {
    runGit(["clone", "--depth", "1", "--single-branch", "--branch", branch, repoUrl, targetDir], tempRoot);
  }

  const commitSha = runGit(["rev-parse", "HEAD"], targetDir);
  const commitDate = runGit(["show", "-s", "--format=%cI", "HEAD"], targetDir);
  return { dir: targetDir, commitSha, commitDate };
}

function findLicenseFile(dir) {
  if (!fs.existsSync(dir)) return null;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && /^license(\..+)?$/i.test(entry.name)) {
      return path.join(dir, entry.name);
    }
  }
  return null;
}

function escapeMd(text = "") {
  return String(text).replace(/\|/g, "\\|").replace(/\r?\n+/g, " ").trim();
}

function formatLabels(labels = []) {
  if (!labels.length) return "—";
  return labels.map((l) => `\`${l}\``).join(" ");
}

function formatResourceRefs(resources = []) {
  if (!resources.length) return "—";
  return resources
    .map((r) => (r.url ? `[${escapeMd(r.shortTitle || r.title)}](${r.url})` : `[${escapeMd(r.shortTitle || r.title)}](#resources--field-notes)`))
    .join("<br>");
}

function shortenTitle(title) {
  return title.length > 46 ? `${title.slice(0, 43)}...` : title;
}

function uniqueStrings(arr = []) {
  return [...new Set(arr.filter(Boolean))];
}

function validateManifest(manifest) {
  const errors = [];
  const sourceIds = new Set();
  const categories = new Set(manifest.categories || []);

  for (const src of manifest.sources || []) {
    if (!src.id) errors.push("A source entry is missing an `id`.");
    if (sourceIds.has(src.id)) errors.push(`Duplicate source id: ${src.id}`);
    sourceIds.add(src.id);

    if (!categories.has(src.category)) {
      errors.push(`Source "${src.id}" uses undeclared category "${src.category}".`);
    }
    if (src.sync === "vendor" && !src.repo) {
      errors.push(`Vendored source "${src.id}" is missing \`repo\`.`);
    }
    for (const [skillSlug, override] of Object.entries(src.skills || {})) {
      if (override.category && !categories.has(override.category)) {
        errors.push(`Skill "${skillSlug}" in "${src.id}" uses undeclared category "${override.category}".`);
      }
    }
  }

  return errors;
}

function main() {
  const manifest = readJson(MANIFEST_PATH);
  if (!manifest) {
    console.error("Missing manifest.json");
    process.exit(1);
  }

  const manifestErrors = validateManifest(manifest);
  if (manifestErrors.length) {
    console.error("Manifest validation errors:");
    for (const err of manifestErrors) console.error(`  - ${err}`);
    process.exit(1);
  }

  const previousIndex = readJson(SKILLS_JSON_PATH, { sources: [], skills: [] });
  const prevSourceMap = new Map((previousIndex.sources || []).map((s) => [s.id, s]));
  const prevSkillMap = new Map((previousIndex.skills || []).map((s) => [s.name, s]));

  fs.mkdirSync(SKILLS_DIR, { recursive: true });

  const tempRoot = !DOCS_ONLY && !CHECK_ONLY ? fs.mkdtempSync(path.join(os.tmpdir(), "tony-skills-sync-")) : null;
  const outputSkills = [];
  const outputSources = [];
  const seenOutputSlugs = new Map();
  const warnings = [];
  const nowIso = new Date().toISOString();

  try {
    for (const source of manifest.sources) {
      const repoUrl = source.url || (source.repo ? `https://github.com/${source.repo}` : null);
      const branch = source.branch || "main";
      const prevSource = prevSourceMap.get(source.id);

      if (source.sync === "reference") {
        outputSources.push({
          id: source.id,
          name: source.name,
          kind: source.kind,
          sync: source.sync,
          repo: source.repo || null,
          branch: source.repo ? branch : null,
          subdir: source.subdir || "",
          url: repoUrl,
          installCommand: source.installCommand || null,
          license: source.license || null,
          official: !!source.official,
          tag: source.tag || source.category,
          category: source.category,
          labels: uniqueStrings(source.labels || []),
          description: source.description || "",
          status: "reference",
          commitSha: null,
          lastSynced: nowIso,
          skillNames: [],
        });
        continue;
      }

      if (source.sync === "local") {
        const requested = Array.isArray(source.include) ? source.include : [];
        const skillNames = [];
        for (const slug of requested) {
          const destDir = path.join(SKILLS_DIR, slug);
          const skillMdPath = path.join(destDir, "SKILL.md");
          if (!fs.existsSync(skillMdPath)) {
            warnings.push(`[MISSING LOCAL] Expected custom skill at skills/${slug}/SKILL.md`);
            continue;
          }
          if (seenOutputSlugs.has(slug)) {
            throw new Error(`Skill name collision: "${slug}" declared in both "${seenOutputSlugs.get(slug)}" and "${source.id}".`);
          }
          seenOutputSlugs.set(slug, source.id);
          skillNames.push(slug);

          const fm = parseFrontmatter(fs.readFileSync(skillMdPath, "utf8"));
          const ov = (source.skills && source.skills[slug]) || {};
          outputSkills.push({
            name: slug,
            frontmatterName: fm.name || slug,
            sourceId: source.id,
            sourceName: source.name,
            kind: source.kind,
            sync: "local",
            tag: ov.tag || source.tag || source.category,
            category: ov.category || source.category,
            labels: uniqueStrings([...(source.labels || []), ...(ov.labels || [])]),
            description: ov.description || source.description || "",
            upstreamDescription: fm.description || "",
            skillPath: `skills/${slug}/SKILL.md`,
            repoUrl,
            upstreamUrl: null,
            commitSha: null,
            license: source.license || "MIT",
            status: "local",
            lastSynced: nowIso,
          });
        }
        outputSources.push({
          id: source.id,
          name: source.name,
          kind: source.kind,
          sync: "local",
          repo: source.repo || null,
          branch: null,
          subdir: "",
          url: repoUrl,
          installCommand: `npx skills add ${manifest.repo} -s ${skillNames.join(" ")}`,
          license: source.license || "MIT",
          category: source.category,
          labels: uniqueStrings(source.labels || []),
          description: source.description || "",
          status: "local",
          commitSha: null,
          lastSynced: nowIso,
          skillNames,
        });
        continue;
      }

      // Vendored upstream source
      const shouldFetch = !DOCS_ONLY && !CHECK_ONLY && (!ONLY_SOURCE || ONLY_SOURCE === source.id);
      let cloned = null;
      let upstreamMap = new Map();
      let sourceStatus = prevSource?.status || "synced";
      let commitSha = prevSource?.commitSha || null;
      let commitDate = prevSource?.commitDate || null;

      if (shouldFetch) {
        process.stdout.write(`Syncing ${source.id} (${source.repo})... `);
        try {
          cloned = cloneSourceRepo(source, tempRoot);
          commitSha = cloned.commitSha;
          commitDate = cloned.commitDate;
          const searchRoot = source.subdir ? path.join(cloned.dir, source.subdir) : cloned.dir;
          upstreamMap = findSkillDirs(searchRoot);
          sourceStatus = "synced";
          console.log(`ok (${upstreamMap.size} discovered @ ${commitSha.slice(0, 7)})`);
        } catch (err) {
          sourceStatus = "cached-upstream-unavailable";
          warnings.push(`[UPSTREAM UNAVAILABLE] ${source.id} (${source.repo}): ${err.message.split("\n")[0]} — keeping cached snapshots.`);
          console.log("FAILED (keeping cached snapshots)");
        }
      }

      // Resolve selected upstream skill names
      let selectedUpstreamNames = [];
      if (source.include === "*") {
        const excludeSet = new Set(source.exclude || []);
        if (upstreamMap.size > 0) {
          selectedUpstreamNames = [...upstreamMap.keys()].filter((k) => !excludeSet.has(k)).sort();
        } else if (prevSource?.skillNames?.length) {
          selectedUpstreamNames = prevSource.skillNames.filter((k) => !excludeSet.has(k));
        }
      } else if (Array.isArray(source.include)) {
        const excludeSet = new Set(source.exclude || []);
        selectedUpstreamNames = source.include.filter((k) => !excludeSet.has(k));
      }

      const renameMap = source.rename || {};
      const skillNames = [];
      const rootLicensePath = cloned ? findLicenseFile(cloned.dir) : null;
      const subdirLicensePath = cloned && source.subdir ? findLicenseFile(path.join(cloned.dir, path.dirname(source.subdir))) : null;

      for (const upstreamSlug of selectedUpstreamNames) {
        const outSlug = renameMap[upstreamSlug] || upstreamSlug;
        if (seenOutputSlugs.has(outSlug)) {
          throw new Error(`Skill name collision: "${outSlug}" declared in both "${seenOutputSlugs.get(outSlug)}" and "${source.id}". Use \`rename\` in manifest.json.`);
        }
        seenOutputSlugs.set(outSlug, source.id);

        const destDir = path.join(SKILLS_DIR, outSlug);
        const destSkillMd = path.join(destDir, "SKILL.md");
        const prevSkill = prevSkillMap.get(outSlug);

        let skillStatus = prevSkill?.status || "synced";
        let upstreamRelPath = prevSkill?.upstreamPath || null;

        if (shouldFetch && cloned) {
          const foundDir = upstreamMap.get(upstreamSlug);
          if (foundDir) {
            copyDirClean(foundDir, destDir);
            // Copy upstream LICENSE if skill folder does not already carry one
            if (!findLicenseFile(destDir)) {
              const lic = subdirLicensePath || rootLicensePath;
              if (lic) {
                fs.copyFileSync(lic, path.join(destDir, "LICENSE.upstream"));
              }
            }
            upstreamRelPath = path.relative(cloned.dir, foundDir).split(path.sep).join("/");
            skillStatus = "synced";
          } else if (fs.existsSync(destSkillMd)) {
            skillStatus = "cached-upstream-missing";
            warnings.push(`[MISSING UPSTREAM SKILL] "${upstreamSlug}" no longer found in ${source.repo} — keeping cached skills/${outSlug}.`);
          } else {
            skillStatus = "missing";
            warnings.push(`[NOT FOUND] "${upstreamSlug}" not found in ${source.repo} and no cached copy exists.`);
            continue;
          }
        } else {
          if (!fs.existsSync(destSkillMd)) {
            warnings.push(`[MISSING LOCAL SNAPSHOT] skills/${outSlug}/SKILL.md missing (run \`npm run sync\`).`);
            continue;
          }
          if (shouldFetch && !cloned) {
            skillStatus = "cached-upstream-unavailable";
          }
        }

        const fm = parseFrontmatter(fs.readFileSync(destSkillMd, "utf8"));
        const ov = (source.skills && (source.skills[outSlug] || source.skills[upstreamSlug])) || {};
        const upstreamUrl = upstreamRelPath
          ? `https://github.com/${source.repo}/tree/${branch}/${upstreamRelPath}`
          : source.subdir
            ? `https://github.com/${source.repo}/tree/${branch}/${source.subdir}`
            : repoUrl;

        skillNames.push(outSlug);
        outputSkills.push({
          name: outSlug,
          upstreamName: upstreamSlug,
          frontmatterName: fm.name || outSlug,
          sourceId: source.id,
          sourceName: source.name,
          kind: source.kind,
          sync: "vendor",
          tag: ov.tag || source.tag || source.category,
          category: ov.category || source.category,
          labels: uniqueStrings([...(source.labels || []), ...(ov.labels || [])]),
          description: ov.description || "",
          upstreamDescription: fm.description || "",
          skillPath: `skills/${outSlug}/SKILL.md`,
          upstreamPath: upstreamRelPath,
          repoUrl,
          upstreamUrl,
          commitSha,
          license: source.license || null,
          status: skillStatus,
          lastSynced: shouldFetch ? nowIso : prevSkill?.lastSynced || nowIso,
        });
      }

      outputSources.push({
        id: source.id,
        name: source.name,
        kind: source.kind,
        sync: "vendor",
        repo: source.repo,
        branch,
        subdir: source.subdir || "",
        url: source.subdir
          ? `https://github.com/${source.repo}/tree/${branch}/${source.subdir}`
          : repoUrl,
        repoUrl,
        installCommand: `npx skills add ${manifest.repo} -s ${skillNames.join(" ")}`,
        license: source.license || null,
        official: !!source.official,
        tag: source.tag || source.category,
        category: source.category,
        labels: uniqueStrings(source.labels || []),
        description: source.description || "",
        status: sourceStatus,
        commitSha,
        commitDate,
        lastSynced: shouldFetch ? nowIso : prevSource?.lastSynced || nowIso,
        skillNames,
      });
    }

    // Remove orphaned directories in skills/ that are no longer in manifest.json (only during full sync)
    if (!DOCS_ONLY && !CHECK_ONLY && !ONLY_SOURCE) {
      for (const entry of fs.readdirSync(SKILLS_DIR, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        if (!seenOutputSlugs.has(entry.name)) {
          fs.rmSync(path.join(SKILLS_DIR, entry.name), { recursive: true, force: true });
          console.log(`Removed unreferenced skill folder: skills/${entry.name}`);
        }
      }
    }
  } finally {
    if (tempRoot) {
      fs.rmSync(tempRoot, { recursive: true, force: true });
    }
  }

  // Validate and resolve resources
  const validSourceIds = new Set(outputSources.map((s) => s.id));
  const validSkillNames = new Set(outputSkills.map((s) => s.name));
  const normalizedResources = (manifest.resources || []).map((r) => {
    const unknownLinks = (r.linksTo || []).filter((t) => !validSourceIds.has(t) && !validSkillNames.has(t));
    if (unknownLinks.length) {
      warnings.push(`[RESOURCE LINK] Resource "${r.id}" links to unknown targets: ${unknownLinks.join(", ")}`);
    }
    return {
      id: r.id,
      title: r.title,
      shortTitle: r.shortTitle || shortenTitle(r.title),
      type: r.type,
      url: r.url || null,
      author: r.author || null,
      tip: r.tip || "",
      linksTo: r.linksTo || [],
    };
  });

  // Attach joined resources onto each source and each skill
  const resourcesForTarget = (targets) => {
    const set = new Set(targets);
    return normalizedResources.filter((r) => r.linksTo.some((id) => set.has(id)));
  };

  for (const src of outputSources) {
    src.resources = resourcesForTarget([src.id]).map(({ id, title, shortTitle, type, url, tip }) => ({
      id,
      title,
      shortTitle,
      type,
      url,
      tip,
    }));
  }

  for (const sk of outputSkills) {
    // Prefer direct skill resources first, then parent pack resources (deduplicated)
    const direct = normalizedResources.filter((r) => r.linksTo.includes(sk.name));
    const inherited = normalizedResources.filter((r) => !r.linksTo.includes(sk.name) && r.linksTo.includes(sk.sourceId));
    sk.resources = [...direct, ...inherited].map(({ id, title, shortTitle, type, url, tip }) => ({
      id,
      title,
      shortTitle,
      type,
      url,
      tip,
      inherited: !direct.some((d) => d.id === id),
    }));
  }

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
    console.log(`Check passed: ${outputSources.length} sources, ${outputSkills.length} skills, ${normalizedResources.length} resources.`);
    return;
  }

  // Build stats
  const byCategory = {};
  const byKind = {};
  for (const sk of outputSkills) {
    byCategory[sk.category] = (byCategory[sk.category] || 0) + 1;
  }
  for (const src of outputSources) {
    byKind[src.kind] = (byKind[src.kind] || 0) + 1;
  }

  const indexData = {
    schemaVersion: 1,
    generatedAt: nowIso,
    owner: manifest.owner,
    repo: manifest.repo,
    repoUrl: `https://github.com/${manifest.repo}`,
    installCommand: `npx skills add ${manifest.repo}`,
    stats: {
      totalSources: outputSources.length,
      totalSkills: outputSkills.length,
      totalResources: normalizedResources.length,
      byCategory,
      byKind,
    },
    categories: manifest.categories,
    sources: outputSources,
    skills: outputSkills,
    resources: normalizedResources,
  };

  fs.writeFileSync(SKILLS_JSON_PATH, `${JSON.stringify(indexData, null, 2)}\n`, "utf8");
  fs.writeFileSync(README_PATH, generateReadme(indexData), "utf8");

  console.log(`\nGenerated skills.json and README.md (${outputSources.length} sources, ${outputSkills.length} skills, ${normalizedResources.length} resources).`);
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
    "> Running collection of the agent skills, plugins, repos, and field notes I use across design engineering, architecture, and shipping software — built for both my agents and employers to inspect at [tony.ethera.studio](https://tony.ethera.studio/)."
  );
  lines.push("");
  lines.push(
    `**${data.stats.totalSources} sources** · **${data.stats.totalSkills} installable skills** · **${data.stats.totalResources} resources & tips** · Machine-readable index: [\`skills.json\`](./skills.json)`
  );
  lines.push("");
  lines.push("## Quick Install");
  lines.push("");
  lines.push("```bash");
  lines.push("# Interactive Spacebar picker — choose only the skills this project needs");
  lines.push(`npx skills add ${data.repo}`);
  lines.push("");
  lines.push("# List available skills without installing");
  lines.push(`npx skills add ${data.repo} -l`);
  lines.push("");
  lines.push("# Install specific skills globally for an agent");
  lines.push(`npx skills add ${data.repo} -s grill-me emil-design-eng supabase-postgres-best-practices -g -y`);
  lines.push("");
  lines.push("# Bootstrap the entire library onto a fresh machine");
  lines.push(`npx skills add ${data.repo} --all`);
  lines.push("```");
  lines.push("");
  lines.push("> **Why vendored snapshots?** Every upstream skill in `skills/` is synced from its original open-source repo with full author attribution and license preserved. If an upstream repo is ever deleted or moved, `npm run sync` keeps the last working snapshot intact.");
  lines.push("");

  // Section 1: Sources (Repos, Plugins, Standalone Skills)
  lines.push("## Sources (Repos, Plugins & Packs)");
  lines.push("");
  lines.push("| Source | Type | Category | Labels | Description | Resources | Skills |");
  lines.push("| --- | --- | --- | --- | --- | --- | ---: |");

  for (const src of data.sources) {
    const nameCell = src.url ? `[**${escapeMd(src.name)}**](${src.url})` : `**${escapeMd(src.name)}**`;
    const typeCell = `\`${src.kind}\``;
    const catCell = escapeMd(src.category);
    const labelCell = formatLabels([
      ...(src.official ? ["official"] : []),
      ...(src.labels || []),
    ]);
    const descCell = escapeMd(src.description || "—");
    const resCell = formatResourceRefs(src.resources);
    const countCell =
      src.sync === "reference"
        ? src.installCommand
          ? `\`${escapeMd(src.installCommand)}\``
          : "ref"
        : String(src.skillNames.length);
    lines.push(`| ${nameCell} | ${typeCell} | ${catCell} | ${labelCell} | ${descCell} | ${resCell} | ${countCell} |`);
  }
  lines.push("");

  // Section 2: Individual Skills grouped by Category
  lines.push("## Skills by Category");
  lines.push("");
  lines.push("_The **Description** column reflects what I personally use each skill for (distinct from the upstream `SKILL.md` description, which is also preserved in [`skills.json`](./skills.json))._");
  lines.push("");

  for (const cat of data.categories) {
    const catSkills = data.skills.filter((s) => s.category === cat);
    if (!catSkills.length) continue;

    lines.push(`### ${cat} (${catSkills.length})`);
    lines.push("");
    lines.push("| Skill | Pack | Type | Labels | Description | Resources |");
    lines.push("| --- | --- | --- | --- | --- | --- |");

    for (const sk of catSkills) {
      const skillLink = `[**\`${sk.name}\`**](./${sk.skillPath})`;
      const packLink = sk.upstreamUrl
        ? `[${escapeMd(sk.sourceName)}](${sk.upstreamUrl})`
        : escapeMd(sk.sourceName);
      const typeCell = `\`${sk.kind}\``;
      const labelCell = formatLabels(sk.labels);
      const descCell = escapeMd(sk.description || sk.upstreamDescription || "—");
      // Keep skill-level Resources cell crisp: prioritize direct links, or fall back to first 2 pack resources
      const directResources = sk.resources.filter((r) => !r.inherited);
      const shownResources = directResources.length ? directResources : sk.resources.slice(0, 2);
      const resCell = formatResourceRefs(shownResources);
      lines.push(`| ${skillLink} | ${packLink} | ${typeCell} | ${labelCell} | ${descCell} | ${resCell} |`);
    }
    lines.push("");
  }

  // Section 3: Resources & Field Notes
  lines.push("## Resources & Field Notes");
  lines.push("");
  lines.push("| Resource | Type | Links To | Notes & Tips |");
  lines.push("| --- | --- | --- | --- |");
  for (const res of data.resources) {
    const titleCell = res.url ? `[**${escapeMd(res.title)}**](${res.url})` : `**${escapeMd(res.title)}**`;
    const authorSuffix = res.author ? ` _(${escapeMd(res.author)})_` : "";
    const typeCell = `\`${res.type}\``;
    const linksCell = (res.linksTo || []).map((id) => `\`${id}\``).join(" ");
    const tipCell = escapeMd(res.tip || "—");
    lines.push(`| ${titleCell}${authorSuffix} | ${typeCell} | ${linksCell} | ${tipCell} |`);
  }
  lines.push("");

  // Section 4: Maintenance
  lines.push("## Maintaining This Library");
  lines.push("");
  lines.push("Edit [`manifest.json`](./manifest.json) to add repos/plugins, customize your personal `description` or `labels`, or attach new `resources` and tips, then run:");
  lines.push("");
  lines.push("```bash");
  lines.push("npm run sync    # Pull latest upstream skills, keep backups if any vanish, rebuild docs");
  lines.push("npm run build   # Fast local rebuild of skills.json & README.md after editing manifest.json");
  lines.push("npm run check   # Validate manifest links, categories, and synced SKILL.md files");
  lines.push("```");
  lines.push("");
  lines.push("To add your own custom skill, create `skills/<my-skill>/SKILL.md` and register a source with `\"sync\": \"local\"` in `manifest.json`.");
  lines.push("");

  return lines.join("\n");
}

main();
