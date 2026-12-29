// Integration test. Builds all media locally with FFmpeg in a new temporary folder.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import '../../plugins/pixel-pop-video/skills/look/cubes.js';

const skill = fileURLToPath(
  new URL('../../plugins/pixel-pop-video/skills/look/apply-lut.mjs', import.meta.url),
);
const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "pp look ' & , "));
const run = (file, args) => execFileSync(file, args, { cwd });
const look = (...args) => run(process.execPath, [skill, ...args]);
const invalid = (...args) =>
  assert.notEqual(spawnSync(process.execPath, [skill, ...args], { cwd }).status, 0);
const probe = (file) =>
  JSON.parse(run('ffprobe', ['-v', 'error', '-of', 'json', '-show_streams', file])).streams;
const rgb = (file) => [
  ...run('ffmpeg', [
    '-v',
    'error',
    '-i',
    file,
    '-frames:v',
    '1',
    '-vf',
    'scale=1:1,format=rgb24',
    '-f',
    'rawvideo',
    '-',
  ]),
];
const write = (file, data) => fs.writeFileSync(path.join(cwd, file), data);

try {
  const src = "Vídeo de prueba, 10 bit's.mov";
  const tech = 'Técnica [ficticia], test.cube';
  const art = "Color de L'été.cube";
  // Two noncommutative LUTs. Blue -> red -> black, or blue -> magenta -> magenta if reversed.
  const lut = (transform) =>
    'LUT_3D_SIZE 2\n' +
    Array.from({ length: 8 }, (_, i) => transform(i & 1, (i >> 1) & 1, i >> 2).join(' ')).join('\n') +
    '\n';
  write(
    tech,
    lut((r, g, b) => [b, g, r]),
  );
  write(
    art,
    lut((r, g, b) => [1 - r, g, b]),
  );
  write('domain.cube', 'DOMAIN_MIN 0.5 0.5 0.5\nDOMAIN_MAX 1.5 1.5 1.5\n' + lut((r, g, b) => [r, g, b]));
  write('invalid.cube', 'LUT_3D_SIZE 33\n0 0 0\n');
  run('ffmpeg', [
    '-v',
    'error',
    '-f',
    'lavfi',
    '-i',
    'color=blue:s=128x192:r=25:d=4,format=rgb24,scale=out_color_matrix=bt709,format=yuv422p10le',
    '-f',
    'lavfi',
    '-i',
    'anullsrc=r=48000:cl=stereo:d=4',
    '-c:v',
    'libx264',
    '-colorspace',
    'bt709',
    '-c:a',
    'pcm_s16le',
    src,
  ]);
  const before = fs.readFileSync(path.join(cwd, src));
  look(src, 'prueba.mp4', '--creative', art, '--technical', tech, '--preview');
  const [v, a] = probe('prueba.mp4');
  assert.equal(v.width, 128);
  assert.equal(v.height, 192);
  assert.equal(v.r_frame_rate, '25/1');
  assert.equal(v.color_space, 'bt709');
  assert.equal(a.codec_name, 'aac');
  assert.ok(Math.abs(+v.duration - 3) < 0.05 && Math.abs(+a.duration - 3) < 0.05);
  assert.ok(
    rgb('prueba.mp4').every((n) => n < 12),
    'Technical LUT must run first',
  );
  look(src, 'técnica.mov', '--technical', tech);
  const [full, audio] = probe('técnica.mov');
  assert.equal(audio.codec_name, 'pcm_s16le');
  assert.equal(full.pix_fmt, 'yuv422p10le');
  assert.equal(+full.duration, 4);
  assert.ok(rgb('técnica.mov')[0] > 235);
  look(src, 'creativa.mp4', '--creative', art);
  const [r, g, b] = rgb('creativa.mp4');
  assert.ok(r > 230 && g < 10 && b > 230);
  look(src, 'domain.mp4', '--technical', 'domain.cube');
  assert.ok(Math.abs(rgb('domain.mp4')[2] - 128) < 10);
  run('ffmpeg', ['-v', 'error', '-i', 'prueba.mp4', '-map', '0:v', '-c', 'copy', 'silent.mp4']);
  look('silent.mp4', 'solo.mp4', '--style', 'warm', '--intensity', '0.6');
  assert.equal(probe('solo.mp4').length, 1);
  look(src, 'mono.mp4', '--technical', tech, '--style', 'bw', '--intensity', '1');
  const gray = rgb('mono.mp4');
  assert.ok(Math.max(...gray) - Math.min(...gray) < 3 && gray[0] > 20);
  const { grade, serialize } = globalThis.PPCubes;
  write('mono.cube', serialize(grade('bw')));
  look(src, 'download.mp4', '--technical', tech, '--creative', 'mono.cube');
  assert.deepEqual(rgb('download.mp4'), gray);

  // La misma intensidad debe quedar incorporada en el .cube que se descarga.
  write('marea.cube', serialize(grade('marea', 0.65)));
  look(src, 'marea.mp4', '--technical', tech, '--style', 'marea', '--intensity', '0.65', '--preview');
  look(src, 'marea-lut.mp4', '--technical', tech, '--creative', 'marea.cube', '--preview');
  assert.deepEqual(rgb('marea.mp4'), rgb('marea-lut.mp4'));

  invalid(src, src, '--technical', tech);
  invalid(src, 'prueba.mp4', '--creative', art);
  invalid(src, 'bad.mp4', '--technical', 'invalid.cube');
  invalid(src, 'bad.mp4', '--technical', art, '--creative', art);
  invalid(src, 'bad.mp4', '--style', 'warm', '--creative', art);
  invalid(src, 'bad.mp4', '--style', 'cinema', '--intensity', '2');
  invalid(src, 'bad.mp4', '--style', 'inexistente');
  invalid(src, 'bad.mp4', '--creative', art, '--intensity', '0.5');
  invalid(src, 'bad.mp4');
  assert.ok(!fs.existsSync(path.join(cwd, 'bad.mp4')));
  assert.deepEqual(fs.readFileSync(path.join(cwd, src)), before);
  assert.ok(!fs.readdirSync(cwd).some((f) => f.startsWith('.pixel-pop-lut-')));
  console.log('OK · LUTs en orden, audio, 10 bits, muestra, resolución, estilos y originales.');
} finally {
  fs.rmSync(cwd, { recursive: true, force: true });
}
