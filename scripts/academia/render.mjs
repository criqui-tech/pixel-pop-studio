import { bundle } from '@remotion/bundler';
import { openBrowser, renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import { courses } from './catalogo.js';

const first = process.argv[3] === 'ejemplos';
const color = process.argv[3] === 'color';
const scenes = color ? ['voz', 'skate', 'noche'] : ['oferta', 'portada', 'evento'];
const list = first || color ? scenes.map((key) => ({ key, title: key })) : courses;
const serveUrl = await bundle({
  entryPoint: path.resolve(color ? 'Color.tsx' : first ? 'PrimerosPasos.tsx' : 'Academia.tsx'),
  publicDir: path.resolve('public'),
  enableCaching: false,
});
const options = {
  browserExecutable: process.env.PIXELPOP_CHROME || null,
  chromiumOptions: { gl: 'angle' },
};
const browser = await openBrowser('chrome', options);
try {
  const common = { ...options, serveUrl, puppeteerInstance: browser, logLevel: 'error' };
  for (const p of list) {
    const composition = await selectComposition({ ...common, id: p.key });
    if (process.argv[2] === 'prueba') {
      await renderStill({
        ...common,
        composition,
        output: path.resolve('salida', p.key + '.png'),
        frame: color ? 48 : first ? 156 : 3 * 60 + 32,
        scale: 0.5,
      });
    } else {
      await renderMedia({
        ...common,
        composition,
        codec: 'h264',
        outputLocation: path.resolve(p.key + '.mp4'),
        concurrency: 4,
        scale: 0.5,
        muted: true,
        crf: 20,
        imageFormat: 'jpeg',
        jpegQuality: 92,
        x264Preset: 'veryfast',
      });
    }
    console.log(p.title);
  }
} finally {
  await browser.close({ silent: true });
}
