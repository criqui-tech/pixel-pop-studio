#!/usr/bin/env node
// Validates the marketplace: manifests, plugin paths, SKILL.md frontmatter, unique command names across plugins.
// Usage: node scripts/validate.mjs   (exit code 1 on any error)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const warn = [];
const err = (m) => errors.push(m);

const readJson = (p) => {
  try { return JSON.parse(fs.readFileSync(p, "utf8")); }
  catch (e) { err(`${path.relative(ROOT, p)}: invalid JSON (${e.message})`); return null; }
};

const frontmatter = (text) => {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return null;
  const out = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    const quoted = /^".*"$/.test(v) || /^'.*'$/.test(v);
    // plain YAML scalars cannot contain ": " or " #" and cannot start with an indicator character
    if (!quoted && (/: | #/.test(v) || /^[\[\]{}&*!|>%@`"']/.test(v))) out._yamlError = `${kv[1]} must be quoted (contains ": ", " #" or starts with an indicator)`;
    if (quoted) v = v.slice(1, -1).replace(/\\"/g, '"');
    out[kv[1]] = v;
  }
  return out;
};

const market = readJson(path.join(ROOT, ".claude-plugin/marketplace.json"));
const seen = new Map(); // skill name -> plugin
let agents = 0;
if (market) {
  if (!market.name) err("marketplace.json: missing name");
  if (!Array.isArray(market.plugins) || !market.plugins.length) err("marketplace.json: no plugins");
  for (const p of market.plugins ?? []) {
    const dir = path.join(ROOT, p.source ?? "");
    if (!fs.existsSync(dir)) { err(`plugin ${p.name}: source ${p.source} does not exist`); continue; }
    const manifest = readJson(path.join(dir, ".claude-plugin/plugin.json"));
    if (!manifest) continue;
    if (manifest.name !== p.name) err(`plugin ${p.name}: plugin.json name is "${manifest.name}"`);
    if (manifest.version !== p.version) err(`plugin ${p.name}: version mismatch marketplace ${p.version} vs plugin.json ${manifest.version}`);
    const vfile = path.join(dir, "VERSION");
    if (fs.existsSync(vfile) && fs.readFileSync(vfile, "utf8").trim() !== manifest.version) err(`plugin ${p.name}: VERSION file differs from plugin.json`);

    // plugin agents: agents/<name>.md with name + description frontmatter
    const agentsDir = path.join(dir, "agents");
    if (fs.existsSync(agentsDir)) {
      for (const a of fs.readdirSync(agentsDir).filter((x) => x.endsWith(".md"))) {
        const file = path.join(agentsDir, a), rel = path.relative(ROOT, file);
        const fm = frontmatter(fs.readFileSync(file, "utf8"));
        if (!fm) { err(`${rel}: missing frontmatter`); continue; }
        if (fm._yamlError) err(`${rel}: frontmatter YAML: ${fm._yamlError}`);
        if (fm.name !== a.replace(/\.md$/, "")) err(`${rel}: name "${fm.name}" must equal file name`);
        if (!fm.description || fm.description.length < 40) err(`${rel}: description too short`);
        agents++;
      }
    }

    const skillsDir = path.join(dir, "skills");
    if (!fs.existsSync(skillsDir)) { warn.push(`plugin ${p.name}: no skills yet`); continue; }
    for (const s of fs.readdirSync(skillsDir)) {
      const file = path.join(skillsDir, s, "SKILL.md");
      if (!fs.statSync(path.join(skillsDir, s)).isDirectory()) continue;
      if (!fs.existsSync(file)) { err(`${p.name}/skills/${s}: missing SKILL.md`); continue; }
      const text = fs.readFileSync(file, "utf8");
      const fm = frontmatter(text);
      const rel = path.relative(ROOT, file);
      if (!fm) { err(`${rel}: missing frontmatter`); continue; }
      if (fm._yamlError) err(`${rel}: frontmatter YAML: ${fm._yamlError}`);
      if (fm.name !== s) err(`${rel}: name "${fm.name}" must equal folder "${s}"`);
      if (!/^[a-z0-9-]{1,64}$/.test(fm.name ?? "")) err(`${rel}: name must be kebab-case ≤64 chars`);
      if (!fm.description || fm.description.length < 40) err(`${rel}: description too short`);
      if ((fm.description ?? "").length > 1024) err(`${rel}: description > 1024 chars`);
      if (seen.has(fm.name)) err(`${rel}: command /${fm.name} also defined in ${seen.get(fm.name)}`);
      seen.set(fm.name, p.name);
      // relative references to plugin files must exist
      for (const ref of text.matchAll(/`<base dir>\/\.\.\/\.\.\/([^`"\s]+)`/g)) {
        if (ref[1].startsWith("../")) continue; // sibling plugin, optional
        const target = path.join(dir, ref[1]);
        if (!fs.existsSync(target)) err(`${rel}: references missing file ${ref[1]}`);
      }
    }
  }
}

// the Codex version (scripts/build-codex.mjs) must be regenerated whenever manifests or agents change
{
  const { spawnSync } = await import("node:child_process");
  const r = spawnSync(process.execPath, [path.join(ROOT, "scripts/build-codex.mjs"), "--check"], { encoding: "utf8" });
  if (r.status !== 0) err(`codex build out of date:\n${(r.stderr || r.stdout).trim()}`);
}

for (const w of warn) console.log(`warn: ${w}`);
if (errors.length) { for (const e of errors) console.error(`error: ${e}`); process.exit(1); }
console.log(`ok: ${seen.size} skills and ${agents} agents across ${market?.plugins?.length ?? 0} plugins`);
