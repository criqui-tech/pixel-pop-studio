// Ejecutar con Node, sin dependencias de navegador ni instalación del motor.
const { readFileSync, existsSync } = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const { courses, seconds } = require('../../docs/catalogo.js');
const details = require('../../docs/detalles.js');
const cases = { ...require('../../docs/casos-creativos.js'), ...require('../../docs/casos-video.js') };
const { grupos, primeras } = require('../../docs/tareas.js');
const docs = path.resolve(__dirname, '../../docs');
const file = (name) => path.join(docs, name);
const text = (name) => readFileSync(file(name), 'utf8');
const ids = new Set();
const totals = { Studio: 0, Video: 0, Type: 0 };

function checkMovie(name, duration, sound = true, folder = 'demos') {
  const bytes = readFileSync(file(folder + '/' + name + '.mp4'));
  const header = bytes.indexOf('mvhd') + 4;
  assert.ok(header > 3 && header < bytes.indexOf('mdat'), name + ' necesita inicio rápido');
  const v1 = bytes[header] === 1;
  const rate = bytes.readUInt32BE(header + (v1 ? 20 : 12));
  const ticks = v1 ? Number(bytes.readBigUInt64BE(header + 24)) : bytes.readUInt32BE(header + 16);
  assert.ok(Math.abs(ticks / rate - duration) < 0.1, name + ' tiene una duración incorrecta');
  assert.ok(
    bytes.includes('avc1') && (!sound || bytes.includes('mp4a')),
    name + ' necesita video H.264 y audio AAC',
  );
}

assert.equal(courses.length, 6);
checkMovie('demo', 18);
for (const id of ['voz', 'skate', 'noche']) checkMovie(id, 5, false, 'assets/color');
assert.equal(primeras.length, 3);
for (const lesson of primeras) {
  assert.equal(lesson.pasos.length, 3);
  checkMovie(lesson.id, 9, false);
  for (const src of [lesson.id, lesson.foto]) assert.ok(existsSync(file('assets/' + src + '.webp')), src);
}
for (const course of courses) {
  const { key, items } = course;
  checkMovie(key, items.length * seconds);
  assert.ok(existsSync(file('assets/' + key + '.webp')), key);
  for (const [i, item] of items.entries()) {
    const { id, name, family, start, prompt, sample } = item;
    assert.ok(/^[a-z0-9-]+$/.test(id) && !ids.has(id), id);
    ids.add(id);
    assert.ok(existsSync(file('assets/miniaturas/' + id + '.webp')), id);
    const { uso, fijate, variantes, plantilla = prompt } = cases[id];
    assert.ok(uso.trim() && fijate.trim(), id);
    assert.equal(variantes.length, 2, id);
    const fields = [...plantilla.matchAll(/\[([^=\]]+)=([^\]]+)\]/g)];
    assert.deepEqual(
      fields.map((m) => m[0]),
      [...prompt.matchAll(/\[([^=\]]+)=([^\]]+)\]/g)].map((m) => m[0]),
      id,
    );
    for (const row of variantes) {
      assert.equal(row.length, 1 + fields.length, id);
      assert.ok(
        row.every((v) => v.trim() && v.length <= 160),
        id,
      );
    }
    totals[family]++;
    assert.equal(start, i * seconds, id);
    assert.ok(name.trim() && (details[id] || sample)?.trim(), id);
    assert.match(prompt, /\[[^=\]]+=[^\]]+\]/, id);
    const instruction = plantilla.replace(/\[([^=\]]+)=([^\]]+)\]/g, (_, label, value) => {
      assert.ok(label.trim() && value.trim(), id);
      return value;
    });
    assert.doesNotMatch(instruction, /\[|\]|undefined/, id);
    if (id === 'generate' || id === 'video-generate') {
      assert.match(instruction, /espera mi aprobación/i);
      assert.match(sample, /USD .*Sin generar/);
    }
  }
}
assert.deepEqual(totals, { Studio: 25, Video: 68, Type: 31 });
const list = grupos.flatMap((g) => g.ids);
assert.equal(list.length, 124);
assert.deepEqual(ids, new Set(list));
assert.deepEqual(ids, new Set(Object.keys(cases)));
const manual = process.argv[2] || file('COMMANDS.es.md');
if (existsSync(manual)) {
  const contents = readFileSync(manual, 'utf8');
  const commands = [...contents.matchAll(/^(?:#### |\| )`\/([a-z0-9-]+)`/gm)].map((m) => m[1]);
  assert.deepEqual(ids, new Set(commands), 'El manual y la landing deben cubrir las mismas herramientas');
}
for (const page of ['index.html', 'sistema.html', 'style.css']) {
  for (const [, asset] of text(page).matchAll(/(?:src="|href="|url\()([^"#:)]+)(?:\)|")/g)) {
    assert.ok(existsSync(file(asset.split('?')[0])), page + ' → ' + asset);
  }
}
require('node:vm').createScript(text('app.js'), { filename: 'app.js' });
require('node:vm').createScript(text('assets/color/studio.js'), { filename: 'studio.js' });
console.log('13 videos y 372 ejemplos verificados.', ids.size, 'herramientas.', totals);
