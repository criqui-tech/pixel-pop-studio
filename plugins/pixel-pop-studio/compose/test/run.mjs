// Compose smoke test: renders every template from the fictional demo brand and checks PNG sizes.
//   node test/run.mjs          (from compose/)
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { render, resolveSize } from '../render.mjs';
import { loadDesignSystem, DesignSystemError } from '../lib/design-system.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const demo = path.join(HERE, 'fixtures/demo');
const piece = path.join(demo, 'piece');
const out = path.join(HERE, 'out');
fs.rmSync(out, { recursive: true, force: true });

function pngSize(file) {
  const b = fs.readFileSync(file);
  assert.equal(b.toString('ascii', 1, 4), 'PNG', `${file} is not a PNG`);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

async function run(spec, expectCount) {
  const size = resolveSize(spec, {});
  const res = await render({ spec, specDir: piece, projectDir: demo, outDir: out, size, name: spec.name });
  assert.equal(res.files.length, expectCount, `${spec.name}: expected ${expectCount} files`);
  for (const f of res.files) {
    assert.deepEqual(pngSize(f), { w: size.w, h: size.h }, `${f} wrong size`);
  }
  const hard = res.warnings.filter((w) => !/No font file/.test(w));
  assert.deepEqual(hard, [], `${spec.name}: unexpected warnings`);
  console.log(`ok  ${spec.name.padEnd(10)} ${size.w}x${size.h} x${res.files.length}`);
  return res;
}

// 1. design-system parsing (json block + markdown fallback + missing file)
const ds = loadDesignSystem(demo);
assert.equal(ds.colors.primary, '#1F3A2E');
assert.ok(ds.logo.primary.endsWith('logo.svg') && ds.logo.inverse.endsWith('logo-white.svg'));
const md = loadDesignSystem(path.join(HERE, 'fixtures/md-only'));
assert.equal(md.colors.primary, '#0A2463');
assert.equal(md.colors.accent, '#FB3640');
assert.equal(md.fonts.heading.family, 'Avenir Next');
assert.equal(md.fonts.heading.weight, 700);
assert.ok(md.logo.primary?.endsWith('logo.svg'));
assert.throws(() => loadDesignSystem(HERE), DesignSystemError);
console.log('ok  design-system parsing');

// 2. renders — the required check is the 1080x1350 single post
const read = (f) => JSON.parse(fs.readFileSync(path.join(piece, f), 'utf8'));
await run(read('post.json'), 1);
await run(read('carousel.json'), 5);
for (const spec of read('extras.json')) await run(spec, 1);
console.log(`\nall compose tests passed · PNGs in ${out}`);
