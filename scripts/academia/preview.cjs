// Sirve la misma subruta que Pages, con rangos HTTP para los capítulos de video.
const fs = require('node:fs'),
  http = require('node:http'),
  path = require('node:path');
const dir = path.resolve(process.argv[2] || path.join(__dirname, '../../docs')),
  base = '/pixel-pop-studio/';
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const file = path.resolve(dir, url.pathname.slice(base.length) || 'index.html');
  if (
    !url.pathname.startsWith(base) ||
    !file.startsWith(dir + path.sep) ||
    !fs.existsSync(file) ||
    !fs.statSync(file).isFile()
  ) {
    res.writeHead(404).end();
    return;
  }
  const size = fs.statSync(file).size,
    range = req.headers.range?.match(/bytes=(\d+)-(\d*)/);
  const start = +(range?.[1] || 0),
    end = Math.min(+(range?.[2] || size - 1), size - 1);
  if (start > end) {
    res.writeHead(416, { 'Content-Range': 'bytes */' + size }).end();
    return;
  }
  const headers = {
    'Accept-Ranges': 'bytes',
    'Content-Type':
      {
        zip: 'application/zip',
        png: 'image/png',
        txt: 'text/plain',
        html: 'text/html',
        svg: 'image/svg+xml',
        css: 'text/css',
        js: 'text/javascript',
        webp: 'image/webp',
        mp4: 'video/mp4',
        woff2: 'font/woff2',
      }[file.split('.').pop()] || 'application/octet-stream',
    'Content-Length': end - start + 1,
  };
  if (range) headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + size;
  res.writeHead(range ? 206 : 200, headers);
  if (req.method === 'HEAD') return res.end();
  const body = fs.createReadStream(file, { start, end });
  res.on('close', () => body.destroy());
  body.on('error', () => res.destroy()).pipe(res);
});

if (require.main === module) {
  server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
    console.log('http://127.0.0.1:' + server.address().port + base);
  });
}
module.exports = { dir, base, server };
