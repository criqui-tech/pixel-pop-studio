// node scripts/academia/miniaturas.cjs [carpeta-de-mp4] [carpeta-de-salida]
// Necesita ffmpeg y cwebp. Usa el catálogo para conservar la sincronía al mover capítulos.
const { execFileSync } = require('node:child_process');
const { mkdirSync, writeFileSync } = require('node:fs');
const path = require('node:path');
const { courses, seconds } = require('../../docs/catalogo.js');

const inputDir = path.resolve(process.argv[2] || path.join(__dirname, '../../docs/demos'));
const outputDir = path.resolve(process.argv[3] || path.join(__dirname, '../../docs/assets/miniaturas'));

// Segundos desde el inicio del capítulo. Las transiciones, los cambios de velocidad
// y los gestos del carrusel tienen momentos muy breves que interesa conservar.
const instantes = {
  post: 1.6,
  carousel: 0.65,
  'video-carousel': 1.15,
  'price-pop': 2.2,
  'ui-mockup': 1.7,
  'cta-button': 1.25,
  captions: 0.65,
  'captions-emoji': 1.25,
  'captions-impact': 1.55,
  'captions-typewriter': 2.35,
  'captions-neon': 1.4,
  'captions-bubble': 1.35,
  'captions-karaoke': 1.3,
  'captions-highlighter': 1.45,
  'captions-3d': 1.35,
  'captions-pop': 1.35,
  'captions-box': 1.45,
  'captions-elegant': 1.55,
  'captions-handwritten': 1.55,
  video: 0.9,
  'zoom-in': 1.8,
  'zoom-out': 2.4,
  'zoom-soft': 1.35,
  'beat-zoom': 1.05,
  shake: 0.75,
  'reframe-object': 1.55,
  stabilize: 1.15,
  'slow-mo': 1.35,
  'speed-up': 1.85,
  'speed-ramp': 1.75,
  freeze: 1.45,
  rewind: 1.65,
  echo: 1.2,
  transition: 1.85,
  'whip-pan': 1.4,
  'zoom-transition': 1.55,
  flash: 1.5,
  glitch: 1.2,
  'before-after': 2.25,
  'green-screen': 0.4,
  'dolly-zoom': 1.5,
  'parallax-3d': 1.25,
  'video-assemble': 1.65,
  countdown: 1.45,
  'b-roll': 2.25,
  'cut-silences': 1.15,
  'audio-library': 1.85,
  sfx: 1.25,
  'progress-bar': 1.75,
};

// Coordenadas en el video original de 540 × 810. El rótulo de capítulo termina
// en la línea 55. Los textos inferiores y los subtítulos requieren encuadres distintos.
function encuadre({ id, key, family, sample }) {
  if (id === 'progress-bar') return [540, 56];
  if (['captions-behind', 'title-behind', 'before-after'].includes(id)) return [540, 60];
  if (id === 'name-tag' || id === 'quote') return [440, 150, 12];
  if (['captions-impact', 'captions-3d', 'captions-retro', 'captions-highlighter'].includes(id))
    return [540, 112];
  if (id === 'fonts') return [500, 124];
  if (id === 'captions') return [520, 90];
  if (id.startsWith('captions') || id === 'translate-captions') return [410, 164];
  if (key === 'voz') return [540, 128];
  if (['banner', 'thumbnail', 'flyer', 'story-frame', 'post'].includes(id)) return [540, 80];
  if (family === 'Studio' || sample) return [540, 142];
  if (id === 'grain') return [320, 110];
  if (id === 'film-look') return [540, 152];
  if (id === 'magnify') return [460, 106];
  if (key === 'camara') return [540, 64];
  if (key === 'skate') {
    if (id === 'beat-zoom') return [410, 80, 106];
    if (id === 'shake') return [460, 114];
    if (['video', 'zoom-in', 'zoom-out', 'zoom-soft', 'freeze'].includes(id)) return [540, 56];
    if (['transition', 'whip-pan', 'zoom-transition', 'flash', 'glitch'].includes(id)) return [540, 62];
    return [540, 135];
  }
  if (['clean-voice', 'cut-silences', 'music', 'sfx', 'lower-third', 'social-banner'].includes(id))
    return [540, 140];
  if (id === 'price-pop' || id === 'product-card') return [450, 132, 12];
  if (id === 'callouts') return [540, 62];
  if (['chapter-card', 'logo-sting', 'end-screen'].includes(id)) return [390, 170];
  return [540, 88];
}

function poster(video, item) {
  const offset = instantes[item.id] ?? 2.1;
  if (offset >= seconds) throw new Error('Instante fuera del capítulo de ' + item.id);
  const [width, y, x = (540 - width) / 2] = encuadre(item);
  const filter = [
    'scale=540:810',
    'crop=' + [width, (width * 6) / 5, x, y].join(':'),
    'scale=150:180:flags=lanczos',
  ].join(',');
  const frame = execFileSync('ffmpeg', [
    '-nostdin',
    '-v',
    'error',
    '-ss',
    (item.start + offset).toFixed(3),
    '-i',
    video,
    '-vf',
    filter,
    '-frames:v',
    '1',
    '-an',
    '-c:v',
    'png',
    '-f',
    'image2pipe',
    '-',
  ]);
  // cwebp también funciona con las instalaciones de FFmpeg sin codificador WebP.
  return execFileSync('cwebp', ['-quiet', '-q', '84', '-m', '5', '-o', '-', '--', '-'], { input: frame });
}

mkdirSync(outputDir, { recursive: true });
let count = 0;
let bytes = 0;
for (const course of courses) {
  const video = path.join(inputDir, course.key + '.mp4');
  for (const item of course.items) {
    const file = poster(video, item);
    writeFileSync(path.join(outputDir, item.id + '.webp'), file);
    bytes += file.length;
    count++;
  }
}
console.log(count, 'miniaturas de 150 × 180 px.', (bytes / 1e6).toFixed(3), 'MB en', outputDir);
