#!/usr/bin/env node
// pixelpop-compose: render a piece spec to PNG(s) with the project's design system.
//
//   node render.mjs --spec content/pieces/<piece>/compose.json [--project .] [--out <dir>]
//                   [--preset ig-portrait | --size 1080x1350] [--name post]
//   node render.mjs --presets            # list size presets
//
// Exit codes: 0 ok, 1 error, 2 rendered but with warnings (text overflow, missing image/logo/font).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { loadDesignSystem, DesignSystemError } from './lib/design-system.mjs';
import { buildHtml, TEMPLATES } from './lib/templates.mjs';
import { findChrome } from './lib/chrome.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PRESETS = JSON.parse(fs.readFileSync(path.join(HERE, 'presets.json'), 'utf8')).presets;

function parseArgs(argv) {
  const a = {};
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (!k.startsWith('--')) continue;
    const key = k.slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith('--')) a[key] = true;
    else { a[key] = next; i++; }
  }
  return a;
}

function findProject(start) {
  let d = path.resolve(start);
  while (true) {
    if (fs.existsSync(path.join(d, '.pixelpop'))) return d;
    const up = path.dirname(d);
    if (up === d) return null;
    d = up;
  }
}

export function resolveSize(spec, args) {
  const sizeArg = args.size || spec.size;
  const presetName = args.preset || spec.preset;
  if (sizeArg) {
    const m = String(sizeArg).match(/^(\d+)x(\d+)$/i);
    if (!m) throw new Error(`Bad --size "${sizeArg}" (use WIDTHxHEIGHT)`);
    const base = presetName && PRESETS[presetName] ? PRESETS[presetName] : {};
    return { name: presetName || 'custom', w: +m[1], h: +m[2], safe: spec.safe || base.safe };
  }
  if (!presetName) throw new Error('No size: give "preset" or "size" in the spec (the skill must ask the user first).');
  const p = PRESETS[presetName];
  if (!p) throw new Error(`Unknown preset "${presetName}". Known: ${Object.keys(PRESETS).join(', ')}`);
  return { name: presetName, ...p, safe: spec.safe || p.safe };
}

// Make every path in the spec absolute (relative to the spec file).
function absolutize(obj, baseDir) {
  const keys = new Set(['image', 'image_bg']);
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o)) {
      if (keys.has(k) && typeof v === 'string' && !/^(https?:|data:|file:)/.test(v)) o[k] = path.resolve(baseDir, v);
      else walk(v);
    }
  };
  walk(obj);
  return obj;
}

export async function render({ spec, specDir, projectDir, outDir, size, name, chromePath }) {
  const ds = loadDesignSystem(projectDir);
  const template = spec.template;
  if (!TEMPLATES.includes(template)) throw new Error(`Unknown template "${template}". Use: ${TEMPLATES.join(', ')}`);
  const slides = spec.slides?.length ? spec.slides : [spec];
  if (template !== 'carousel' && slides.length > 1) console.error(`[compose] ${template} with ${slides.length} slides: rendering each as a separate image.`);
  absolutize(spec, specDir);

  fs.mkdirSync(outDir, { recursive: true });
  const htmlDir = path.join(outDir, '.html');
  fs.mkdirSync(htmlDir, { recursive: true });

  const browser = await chromium.launch({ executablePath: chromePath || findChrome(), headless: true, args: ['--allow-file-access-from-files', '--font-render-hinting=none'] });
  const results = [];
  const warnings = [];
  if (spec.logo !== false && !ds.logo.primary && !ds.logo.inverse) warnings.push('No logo file found in design-system.md/assets; rendered without logo.');
  for (const role of ['heading', 'body']) {
    if (!ds.fonts[role].file) warnings.push(`No font file for ${role} ("${ds.fonts[role].family}"); using installed font or system fallback. Add it to .pixelpop/assets/fonts for exact typography.`);
  }
  try {
    const page = await browser.newPage({ viewport: { width: size.w, height: size.h }, deviceScaleFactor: 1 });
    for (let i = 0; i < slides.length; i++) {
      const html = buildHtml({ ds, spec, slide: slides[i], index: i, total: slides.length, size, template });
      const pad = String(i + 1).padStart(2, '0');
      const base = slides.length > 1 ? `${name}-${pad}` : name;
      const htmlPath = path.join(htmlDir, `${base}.html`);
      fs.writeFileSync(htmlPath, html);
      await page.goto('file://' + htmlPath);
      await page.waitForSelector('body[data-ready="1"]', { timeout: 30000 });
      const report = await page.evaluate(() => window.__report);
      const png = path.join(outDir, `${base}.png`);
      await page.screenshot({ path: png, clip: { x: 0, y: 0, width: size.w, height: size.h } });
      const slideWarn = [];
      if (report.overflow) slideWarn.push('Text still overflows at minimum size: shorten the copy.');
      if (report.textScale < 0.7) slideWarn.push(`Text shrunk to ${Math.round(report.textScale * 100)}%: consider shorter copy.`);
      if (report.missingImages.length) slideWarn.push(`Missing images: ${report.missingImages.join(', ')}`);
      for (const f of report.fontsLoaded) if (f.status === 'error') slideWarn.push(`Font failed to load: ${f.family}`);
      results.push({ file: png, slide: i + 1, ...report, warnings: slideWarn });
    }
  } finally {
    await browser.close();
  }
  const allWarnings = [...warnings, ...results.flatMap((r) => r.warnings.map((w) => `slide ${r.slide}: ${w}`))];
  const out = { template, size, designSystem: ds.source, files: results.map((r) => r.file), slides: results, warnings: allWarnings };
  fs.writeFileSync(path.join(outDir, `${name}.compose-report.json`), JSON.stringify(out, null, 2));
  return out;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.presets) {
    for (const [k, p] of Object.entries(PRESETS)) console.log(`${k.padEnd(20)} ${String(p.w).padStart(4)}x${String(p.h).padEnd(5)} ${p.templates.join('/').padEnd(22)} ${p.platform}`);
    return 0;
  }
  if (!args.spec) {
    console.error('usage: render.mjs --spec <compose.json> [--project DIR] [--out DIR] [--preset NAME | --size WxH] [--name NAME]');
    return 1;
  }
  const specPath = path.resolve(args.spec);
  const specDir = path.dirname(specPath);
  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const projectDir = args.project ? path.resolve(args.project) : findProject(specDir);
  if (!projectDir || !fs.existsSync(path.join(projectDir, '.pixelpop'))) {
    console.error('No .pixelpop/ found for this project. Run /brand first.');
    return 1;
  }
  const size = resolveSize(spec, args);
  const outDir = path.resolve(args.out || path.join(specDir, 'renders'));
  const name = args.name || spec.name || spec.template;
  const res = await render({ spec, specDir, projectDir, outDir, size, name });
  for (const f of res.files) console.log(f);
  console.log(`size ${size.w}x${size.h} (${size.name}) · ${res.files.length} file(s) · report ${path.join(outDir, `${name}.compose-report.json`)}`);
  if (res.warnings.length) {
    console.error('WARNINGS:\n- ' + res.warnings.join('\n- '));
    return 2;
  }
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().then((c) => process.exit(c)).catch((e) => {
    console.error(e instanceof DesignSystemError ? e.message : (e.stack || e.message));
    process.exit(1);
  });
}
