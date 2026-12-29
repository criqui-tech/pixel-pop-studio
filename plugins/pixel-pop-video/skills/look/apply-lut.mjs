/** Pixel Pop Video 0.3.7 · one local FFmpeg pass, camera transform before the creative grade. */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import './cubes.js';

const { parse, grade, serialize } = globalThis.PPCubes;
const usage = [
  'node apply-lut.mjs ORIGINAL SALIDA.mp4 [--technical cámara.cube] [--creative estilo.cube | --style NOMBRE [--intensity 0..1]] [--preview]',
  'Elige uno de los 30 acabados para todo el clip. Con --preview obtienes hasta tres segundos de muestra.',
  ...Object.values(globalThis.PPCubes.collections).map(({ name, styles }) => name.padEnd(11) + styles.join(', ')),
].join('\n');

function readCube(filename) {
  const file = path.resolve(filename);
  const stat = fs.statSync(file);
  if (path.extname(file).toLowerCase() !== '.cube' || !stat.isFile())
    throw new Error('Elige una LUT 3D local en formato .cube.');
  if (stat.size > 16 * 1024 ** 2) throw new Error('La LUT supera los 16 MB.');
  return parse(fs.readFileSync(file, 'utf8'));
}

function run() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      technical: { type: 'string' },
      creative: { type: 'string' },
      style: { type: 'string' },
      intensity: { type: 'string' },
      preview: { type: 'boolean' },
      help: { type: 'boolean' },
    },
  });
  if (values.help) return console.log(usage);
  if (
    positionals.length !== 2 ||
    !(values.technical || values.creative || values.style) ||
    Object.values(values).some((v) => typeof v === 'string' && !v.trim())
  )
    throw new Error(usage);
  if (values.creative && values.style) throw new Error('Elige un solo acabado. Usa --creative o --style.');
  if (values.intensity !== undefined && !values.style)
    throw new Error('--intensity requiere un estilo de Pixel Pop y un número entre 0 y 1.');

  const [input, output] = positionals.map((file) => path.resolve(file));
  if (!fs.statSync(input).isFile()) throw new Error('Elige un archivo de video local.');
  if (!/\.(mp4|mov)$/i.test(output)) throw new Error('Elige una salida .mp4 o .mov.');
  if (fs.existsSync(output)) throw new Error('La salida ya existe. Elige un nombre nuevo.');

  const technical = values.technical && readCube(values.technical);
  const creative = values.creative
    ? readCube(values.creative)
    : values.style && grade(values.style, Number(values.intensity ?? 1));
  if (
    technical &&
    creative &&
    technical.size === creative.size &&
    technical.min.every((v, i) => v === creative.min[i] && technical.max[i] === creative.max[i]) &&
    technical.data.every((v, i) => v === creative.data[i])
  )
    throw new Error('La LUT técnica y la creativa son iguales. Usa esa LUT solo una vez.');

  const local = ['-v', 'error', '-protocol_whitelist', 'file'];
  const { streams } = JSON.parse(
    execFileSync(
      'ffprobe',
      [
        ...local,
        '-of',
        'json',
        '-show_entries',
        'stream=codec_type,codec_name,pix_fmt,color_space:stream_disposition=attached_pic',
        input,
      ],
      { encoding: 'utf8' },
    ),
  );
  const video = streams.find((s) => s.codec_type === 'video' && !s.disposition?.attached_pic);
  if (!video) throw new Error('El archivo no contiene una pista de video.');
  const audio = streams.filter((s) => s.codec_type === 'audio');
  const audioOptions = ['-c:a', 'copy'];
  audio.forEach(({ codec_name }, i) => {
    if (/\.mp4$/i.test(output) && !['aac', 'mp3', 'ac3', 'eac3', 'alac'].includes(codec_name))
      audioOptions.push('-c:a:' + i, 'aac', '-b:a:' + i, '256k');
  });

  // Honor the source YUV matrix when tagged. 709 is the fallback for untagged HD camera video.
  const matrix = ['bt470bg', 'smpte170m', 'bt2020nc', 'smpte240m'].includes(video.color_space)
    ? video.color_space
    : 'bt709';
  const pixelFormat =
    !values.preview && /^yuv(420|422|444)p(10le)?$/.test(video.pix_fmt) ? video.pix_fmt : 'yuv420p';
  const filters = ['scale=in_color_matrix=' + matrix + ':out_range=full', 'format=gbrp16le'];
  const folder = fs.mkdtempSync(path.join(path.dirname(output), '.pixel-pop-lut-'));
  try {
    // Only fixed basenames reach the filter parser, even when user paths contain quotes or commas.
    for (const [name, lut] of [
      ['technical', technical],
      ['creative', creative],
    ]) {
      if (!lut) continue;
      // Honor nonzero DOMAIN_MIN explicitly on FFmpeg versions that only scale the domain.
      const { min, max } = lut;
      if (min.some((v, i) => v !== 0 || max[i] !== 1)) {
        const channels = ['r', 'g', 'b'].map(
          (key, i) => `${key}='clip((val/maxval-(${min[i]}))/(${max[i] - min[i]}),0,1)*maxval'`,
        );
        filters.push('lutrgb=' + channels.join(':'));
      }
      const unit = { ...lut, min: [0, 0, 0], max: [1, 1, 1] };
      fs.writeFileSync(path.join(folder, name + '.cube'), serialize(unit, name));
      filters.push('lut3d=file=' + name + '.cube:interp=trilinear');
    }
    filters.push('scale=in_range=full:out_color_matrix=bt709:out_range=tv', 'format=' + pixelFormat);
    const staged = path.join(folder, 'result' + path.extname(output).toLowerCase());
    execFileSync(
      'ffmpeg',
      [
        '-nostdin',
        '-n',
        ...local,
        '-i',
        input,
        '-map',
        '0:V:0',
        '-map',
        '0:a?',
        ...(values.preview ? ['-t', '3'] : []),
        '-vf',
        filters.join(','),
        '-c:v',
        'libx264',
        '-crf',
        '15',
        '-preset',
        'fast',
        '-colorspace',
        'bt709',
        '-color_trc',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_range',
        'tv',
        ...audioOptions,
        '-movflags',
        '+faststart',
        staged,
      ],
      { cwd: folder, stdio: ['ignore', 'ignore', 'inherit'] },
    );

    // Publish only completed renders, never overwrite a file created during a long export.
    try {
      fs.linkSync(staged, output);
    } catch (err) {
      if (!['ENOTSUP', 'EOPNOTSUPP', 'EPERM', 'ENOSYS', 'EXDEV'].includes(err.code)) throw err;
      fs.copyFileSync(staged, output, fs.constants.COPYFILE_EXCL);
    }
    console.log(output);
  } finally {
    fs.rmSync(folder, { recursive: true, force: true });
  }
}

try {
  run();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
