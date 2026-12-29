// node scripts/academia/probar-cubes.cjs [--chromium]
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const cubes = require('../../docs/assets/color/cubes.js');
assert.deepEqual(
  readFileSync(require.resolve('../../docs/assets/color/cubes.js')),
  readFileSync(require.resolve('../../plugins/pixel-pop-video/skills/look/cubes.js')),
  'El plugin y la página deben utilizar el mismo archivo cubes.js',
);
const { parse, grade, serialize, apply, collections } = cubes;
assert.equal(cubes, globalThis.PPCubes);

const identity = ['0 0 0', '1 0 0', '0 1 0', '1 1 0', '0 0 1', '1 0 1', '0 1 1', '1 1 1'].join('\n');
const header = 'LUT_3D_SIZE 2\n';
const rgba = (...channels) => new Uint8ClampedArray(channels);
const transform = (lut, ...channels) => Array.from(apply(lut, rgba(...channels)));
const two = parse('\uFEFF# Archivo de prueba\r\nTITLE "LUT #1"\r\n' + header + identity);
assert.deepEqual(two, grade('natural', 1, 2));
const source = rgba(30, 140, 200, 255, 255, 0, 1, 0, 0, 255, 0, 191);
const dest = source.slice();
assert.equal(apply(two, dest), dest);
assert.deepEqual(dest, source);
assert.deepEqual(parse(serialize(two, 'A"\nLUT_1D_SIZE 1024')), two);

const domain = 'DOMAIN_MIN .2 -1 +0.0\nDOMAIN_MAX 8e-1 1 1.0 # tope\n';
const narrow = parse(domain + header + identity);
assert.deepEqual(parse(serialize(narrow)), narrow);
assert.deepEqual(transform(narrow, 25, 255, 99, 33, 205, 51, 4, 19), [0, 255, 99, 33, 255, 153, 4, 19]);
assert.deepEqual(
  transform(parse(header + 'LUT_3D_INPUT_RANGE 0 0.5\n' + identity), 54, 38, 150, 68),
  [108, 76, 255, 68],
);
// Solo el vértice blanco produce color. Los tres pesos intervienen en cada canal.
const corner = parse(header + '0 0 0\n'.repeat(7) + '1.2 .75 -.02');
const factor = (60 * 170 * 243) / 255 ** 2;
assert.deepEqual(transform(corner, 60, 170, 243, 13), [
  Math.round(factor * 1.2),
  Math.round(factor * 0.75),
  0,
  13,
]);
assert.deepEqual(transform(corner, 255, 255, 255, 9), [255, 191, 0, 9]);

for (const invalid of [
  '',
  'TITLE "Sin datos"',
  identity,
  header + identity.slice(0, -6),
  header + '0 0 0\n' + identity,
  header + header + identity,
  'LUT_3D_SIZE 80000',
  'LUT_3D_SIZE 2.0\n' + identity,
  'LUT_3D_SIZE 1\n0 0 0',
  'LUT_1D_SIZE 2\n' + header + identity,
  'SHAPER 1\n' + header + identity,
  domain + domain + header + identity,
  header + 'DOMAIN_MIN 1 2 3\n' + identity,
  header + 'LUT_3D_INPUT_RANGE 1 1\n' + identity,
  header + 'LUT_3D_INPUT_RANGE 0 1\n' + domain + identity,
  header + identity + '\nDOMAIN_MAX 1 1 1',
  header + identity + '\nTITLE "mal"',
  ...['NaN', 'Infinity', '1e99', '1,4', '0xff', '3a'].map((s) => header + identity.replace('0', s)),
])
  assert.throws(() => parse(invalid), Error, invalid);
for (const args of [['other'], ['constructor'], ['warm', NaN], ['cool', -1], ['bw', 2], ['warm', 1, 66]])
  assert.throws(() => grade(...args));
assert.throws(() => apply(two, rgba(1, 2, 3)));

// Colores de control. El modo --chromium compara los filtros CSS vigentes del motor
// sobre una rejilla adicional de muestras de piel, luces y sombras en RGB.
const filters = readFileSync(path.join(__dirname, '../../engine/src/effects/camera.tsx'), 'utf8').match(
  /const LOOKS:[^{]+\{([^}]+)\}/,
)[1];
const css = Object.fromEntries(Array.from(filters.matchAll(/(\w+): "([^"]+)"/g), (m) => [m[1], m[2]]));
const fixture = {
  warm: [228, 149, 116, 74, 92, 207],
  cool: [203, 148, 108, 94, 78, 205],
  cinema: [199, 141, 113, 71, 76, 187],
  bw: [162, 162, 162, 87, 87, 87],
  vintage: [205, 166, 137, 108, 106, 160],
  vivid: [231, 138, 93, 69, 77, 253],
};
assert.deepEqual(Object.keys(css), Object.keys(fixture));
assert.deepEqual(Object.keys(collections).sort(), ['cine', 'clasicos', 'noche', 'retrato', 'viajes']);
for (const { name, styles } of Object.values(collections)) {
  assert.ok(name.trim());
  assert.equal(styles.length, 6, name);
}
assert.deepEqual([...collections.clasicos.styles].sort(), Object.keys(css).sort());
const all = Object.values(collections).flatMap(({ styles }) => styles);
assert.equal(new Set(all).size, 30);
assert.ok(!all.includes('natural'));

// Comprueba tanto el espacio de color completo como una paleta compartida en 8 bits.
const palette = [];
for (let r = 0; r <= 255; r += 51)
  for (let g = 0; g <= 255; g += 51) for (let b = 0; b <= 255; b += 51) palette.push(r, g, b, 255);
const signatures = new Set([palette.join(',')]);
const sample = [205, 141, 110, 255, 78, 83, 205, 255];
for (const name of all) {
  const lut = grade(name);
  assert.equal(lut.size, 33);
  assert.ok(lut.data.every((v) => v >= 0 && v <= 1), name + ' fuera de rango');
  const full = transform(lut, ...palette);
  assert.deepEqual(transform(grade(name), ...palette), full, name + ' no se puede reproducir');
  assert.ok(!signatures.has(full.join(',')), name + ' duplica otro acabado o la identidad');
  signatures.add(full.join(','));
  assert.deepEqual(transform(grade(name, 0), ...palette), palette);
  const half = transform(grade(name, 0.5), ...palette);
  half.forEach((v, i) => assert.ok(Math.abs(v - (full[i] + palette[i]) / 2) <= 1, name));
  // Conserva la precisión del archivo descargado sin depender del redondeo de vídeo.
  const parsed = parse(serialize(lut, name));
  assert.equal(parsed.size, lut.size);
  assert.ok(parsed.data.every((v, i) => Math.abs(lut.data[i] - v) < 1e-6), name);
  if (fixture[name]) {
    const result = transform(lut, ...sample);
    assert.deepEqual(result.filter((_, i) => i % 4 !== 3), fixture[name]);
    assert.deepEqual(transform(parsed, ...sample), result);
  }
}
console.log('LUTs correctas. 30 estilos, 5 colecciones, intensidad, exportación, RGB, alfa y dominios.');

async function compareBrowser() {
  const { chromium } = require(
    process.env.PLAYWRIGHT_CORE || '../../plugins/pixel-pop-studio/compose/node_modules/playwright-core',
  );
  const browser = await chromium.launch({ executablePath: process.env.PIXELPOP_CHROME });
  try {
    const page = await browser.newPage();
    const pixels = [...sample, ...palette];
    const refs = await page.evaluate(
      ({ css, pixels }) => {
        const original = document.createElement('canvas'),
          filtered = document.createElement('canvas');
        original.width = filtered.width = pixels.length / 4;
        original.height = filtered.height = 1;
        original
          .getContext('2d')
          .putImageData(new ImageData(new Uint8ClampedArray(pixels), original.width), 0, 0);
        const ctx = filtered.getContext('2d', { willReadFrequently: true });
        return Object.entries(css).map(([name, filter]) => {
          ctx.filter = filter;
          ctx.drawImage(original, 0, 0);
          return [name, Array.from(ctx.getImageData(0, 0, filtered.width, 1).data)];
        });
      },
      { css, pixels },
    );
    for (const [style, ref] of refs) {
      const actual = transform(grade(style), ...pixels);
      const errors = actual.map((v, i) => Math.abs(ref[i] - v));
      const avg = errors.reduce((a, b) => a + b) / ((3 * pixels.length) / 4);
      const max = Math.max(...errors);
      console.log(style, 'error medio', avg.toFixed(2), 'máximo', max);
      // Canvas cuantiza en 8 bits y la LUT de 33 puntos interpola los cortes de cada filtro.
      assert.ok(avg < 1.5 && max <= 4, style);
    }
  } finally {
    await browser.close();
  }
}
if (process.argv.includes('--chromium'))
  compareBrowser().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
