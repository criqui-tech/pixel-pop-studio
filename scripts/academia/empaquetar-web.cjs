// node scripts/academia/empaquetar-web.cjs · Requiere el comando zip.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const docs = path.resolve(__dirname, '../../docs');
const dist = path.resolve(__dirname, '../../dist');
const archive = 'pixel-pop-studio-web.zip';
// Mismos recursos que el paso de preparación de .github/workflows/pages.yml.
const files = [
  'sistema.html', 'style.css', 'app.js', 'catalogo.js', 'detalles.js',
  'casos-video.js', 'casos-creativos.js', 'tareas.js', 'assets', 'demos',
];

// Las muestras se incrustan una sola vez para poder leer el canvas bajo file://.
const embedded = new Set();
const clips = {};
for (const id of ['voz', 'skate', 'noche']) {
  const file = path.join(docs, 'assets/color', id + '.mp4');
  embedded.add(file);
  clips[id] = 'data:video/mp4;base64,' + fs.readFileSync(file, 'base64');
}
const html = fs.readFileSync(path.join(docs, 'index.html'), 'utf8');
if (!html.includes('</head>')) throw new Error('Falta </head> en docs/index.html');
const script = '<script>globalThis.PPClips = ' + JSON.stringify(clips) + ';</script>\n  ';

fs.mkdirSync(dist, { recursive: true });
const tmp = fs.mkdtempSync(path.join(dist, '.web-'));
const site = path.join(tmp, 'site');
try {
  fs.mkdirSync(site);
  fs.writeFileSync(path.join(site, 'index.html'), html.replace('</head>', script + '</head>'));
  for (const file of files) {
    fs.cpSync(path.join(docs, file), path.join(site, file), {
      recursive: true,
      filter: (src) => !embedded.has(src) && !path.basename(src).startsWith('.'),
    });
  }
  // Generar un ZIP nuevo evita conservar archivos antiguos al volver a empaquetar.
  execFileSync('zip', ['-qXr', path.join(tmp, archive), '.'], { cwd: site });
  fs.renameSync(path.join(tmp, archive), path.join(dist, archive));
  console.log(path.join(dist, archive));
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
