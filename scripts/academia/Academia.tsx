// Escenas de la academia, usando el compositor y los efectos de Pixel Pop.
import React from 'react';
import {
  AbsoluteFill,
  Composition,
  Img,
  Sequence,
  registerRoot,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { Edit } from './src/Edit';
import { useFonts, fontFamily, eOut, clamp } from './src/lib/base';
import { courses } from './catalogo';
const lime = '#d1ff00';
const style = {
  accent: '#6545f7',
  sticker: lime,
  titleFont: 'Anton.ttf',
  font: 'Montserrat-ExtraBold.ttf',
  bg: '#fffdf7',
  text: '#151515',
};
const all = (effect, opts = {}) => ({ effect, from: 0, to: 3, ...opts });
const caption = (s = 'classic', text = 'Tu voz importa') =>
  all('captions', {
    style: s,
    phrases: [{ text, start: 0.08, end: 2.92 }],
    emojis: { voz: '🔥' },
    y: s === 'behind' ? 0.176 : 0.71,
    ...(s === 'behind' ? { _cutout: 'fondo', size: 153 } : {}),
  });
const slides = ['latte-01.png', 'latte-02.png', 'latte-03.png'];
const cut = { _cutout: 'recorte' };
const fx = {
  'video-carousel': { image_files: slides, finger: true },
  'price-pop': { product: 'Café frío', before: '$15.000', now: '$12.000', note: 'Solo hoy', y: 0.59 },
  callouts: {
    points: [
      { text: 'Hielo', x: 0.38, y: 0.29, at: 0.2 },
      { text: 'Avena', x: 0.69, y: 0.57, at: 0.9 },
    ],
  },
  'product-card': {
    title: 'Latte frío',
    details: ['Doble espresso', 'Leche de avena'],
    price: '$12.000',
    point: { x: 0.55, y: 0.52 },
  },
  steps: {
    title: 'Latte frío',
    steps: ['Pon hielo', 'Agrega café', 'Vierte la leche'].map((text, i) => ({ text, at: 0.2 + i * 0.55 })),
  },
  compare: {
    left: { title: 'Latte', points: ['Espresso', 'Leche de avena'] },
    right: { title: 'Americano', points: ['Espresso', 'Agua y hielo'] },
  },
  location: { name: 'Café Sol', address: 'Calle 8, local 2', hours: 'De 8 a 18 h' },
  'ui-mockup': {
    type: 'chat',
    name: 'Café Sol',
    messages: [
      { sender: 'them', text: '¿Te guardo uno?', at: 0.25 },
      { sender: 'me', text: '¡Sí, con hielo!', at: 1 },
    ],
  },
  'cta-button': { kind: 'link', text: 'Pide tu café', url: 'example.com/cafe' },
  'name-tag': { name: 'Luna', role: 'Creadora visual', y: 0.68 },
  'title-behind': { _cutout: 'fondo', text: 'VOZ', color: lime, y: 0.18, size: 328 },
  quote: { text: 'Tu voz importa', author: 'Luna', highlight: 'importa' },
  keyword: { text: 'CREA', size: 340, y: 0.73 },
  poll: { question: '¿Cómo grabas?', options: ['Con móvil', 'Con cámara'] },
  'sizes-colors': {
    title: 'Salto',
    sizes: ['38', '39', '40', '41'],
    sold_out: ['39'],
    colors: ['negro', lime],
  },
  'tier-list': {
    title: 'Mis favoritos',
    items: ['Negro', 'Lima', 'Blanco'].map((text, i) => ({ text, tier: 'SAB'[i], at: 0.4 + i * 0.45 })),
  },
  'data-chart': {
    title: 'Pedidos por mes',
    data: [
      { label: 'Ene', value: 12 },
      { label: 'Feb', value: 23 },
      { label: 'Mar', value: 38 },
    ],
  },
  'glass-widgets': {
    widgets: [
      { title: 'Pedidos', value: '38' },
      { title: 'Meta mensual', progress: 76 },
    ],
  },
  stat: { value: '38', label: 'Pedidos este mes' },
  'zoom-in': { zoom: 1.7, from: 0.28, attack: 0.6 },
  'zoom-out': { zoom: 1.7 },
  'zoom-soft': { zoom: 1.33 },
  'beat-zoom': { _beats: [0, 0.5, 1, 1.5, 2, 2.5].map((n) => [n, 1]), zoom: 0.16 },
  shake: { from: 0.6, intensity: 2 },
  'whip-pan': { from: 1.18, to: 1.82, direction: 'right' },
  'zoom-transition': { from: 1.1, to: 1.9 },
  flash: { from: 1.32, to: 1.83 },
  glitch: { from: 1, to: 2 },
  'before-after': { before_file: 'voz.webp', after_file: 'lima.png' },
  'remove-bg': { ...cut, background: '#171717' },
  'replace-bg': { ...cut, color: lime },
  'blur-bg': { ...cut, background_file: 'noche.webp', blur: 24 },
  sticker: cut,
  'neon-outline': { ...cut, color: lime, thickness: 3 },
  'collage-halftone': { ...cut, title: 'EN FOCO', paper: lime },
  spotlight: cut,
  magnify: { point: [0.685, 0.44], text: 'Óptica' },
  pixelate: { box: [0.15, 0.18, 0.86, 0.35], intensity: 1.8 },
  'track-label': { text: 'Lente', point: [0.685, 0.44] },
  'dolly-zoom': { ...cut, zoom: 1.5 },
  'parallax-3d': { _depth: { path: 'parallax', layers: [0.05, 0.91] } },
  'color-auto': { _adjust: { r: 1.15, g: 1.08, b: 0.94, brightness: 1.14, contrast: 1.03 } },
  look: { style: 'vintage' },
  grain: { intensity: 1.9 },
  'color-pop': cut,
  'title-hook': { text: 'Una noche única', emphasize: 'única', y: 0.24 },
  countdown: { start: 3 },
  'chapter-card': { number: '01', title: 'La cabina' },
  'lower-third': { title: 'DJ Sol', subtitle: 'Artista invitada' },
  section: { title: 'El público', label: 'PARTE 2', y: 0.24 },
  'animated-text': { text: 'Sube el volumen', animation: 'bounce', size: 100, y: 0.48 },
  'progress-bar': { height: 32, markers: [1, 2] },
  'social-banner': { text: 'Síguenos', handles: [{ platform: 'Instagram', handle: '@sesion.nocturna' }] },
  'logo-sting': { logo_file: 'mark.svg', background: '#141414' },
  'end-screen': { cta: '¿Repetimos?', subtitle: 'Guarda esta sesión' },
};
function scene({ id, key: k, sample }, t) {
  let layers = fx[id] ? [all(id, fx[id])] : [];
  let media = k === 'camara' && !['magnify', 'track-label'].includes(id) ? 'voz' : k;
  if (['transition', 'whip-pan', 'flash', 'glitch', 'zoom-transition'].includes(id) && t >= 1.5)
    media = 'pasos';
  if (id === 'title-behind' || id === 'captions-behind') media = 'fondo';
  if (id === 'type')
    layers = [all('title-hook', { text: 'Tu voz', emphasize: 'voz', y: 0.52 }), caption('box')];
  if (id === 'captions' || id.startsWith('captions-')) layers = [caption(id.split('-')[1])];
  if (id === 'translate-captions') layers = [caption('minimal', 'Your voice matters')];
  if (id === 'video')
    layers = [all('zoom-in', { zoom: 1.5, from: 0.6 }), all('flash', { from: 0.72, to: 1.1 })];
  if (id === 'film-look') layers = [all(id), all('look', { style: 'cinema' })];
  if (id === 'color-match') layers = [all('look', { style: 'warm' })];
  if (id === 'green-screen')
    layers = [all('replace-bg', { ...cut, background_file: 'noche.webp', from: 0.45 })];
  if (id === 'blur-bg') layers = [all('replace-bg', { ...cut, background_file: 'noche.webp', blur: 25 })];
  if (id === 'video-edit')
    layers = [all('zoom-soft'), all('title-hook', { text: 'Sesión nocturna', emphasize: 'nocturna' })];
  if (id === 'video-assemble' || id === 'b-roll') {
    media = ['noche', 'camara', 'voz'][Math.floor(t)];
    layers = [all('zoom-soft'), all('flash', { from: 0.9, to: 1.13 })];
  }
  if (id === 'rewind') layers = [all('_vhs')];
  if (id === 'freeze') layers = [all('_freeze', { from: 0.8, to: 2, text: '¡Aquí!' })];
  if (id === 'fonts')
    layers = ['anton', 'inter', 'caveat'].map((font, i) =>
      all('animated-text', {
        font,
        text: 'Tu voz',
        animation: 'mask',
        size: 136,
        y: 0.51 + i * 0.15,
        from: i * 0.25,
      }),
    );
  if (id === 'sfx') layers = [all('flash', { from: 1.1, to: 1.44 })];
  if (id === 'collage-halftone')
    layers = [all('collage-halftone', { title: 'EN FOCO', paper: lime, _cutout: 'papel' })];
  if (id === 'carousel')
    layers = [all('video-carousel', { image_files: slides, mode: 'card', finger: false })];
  if (!layers.length) layers = [all('zoom-soft', { zoom: 1.12 })];
  return {
    layers,
    video: media + '.mp4',
    style: id === 'progress-bar' ? { ...style, accent: lime } : style,
    duration: 60,
    fps: 20,
    width: 540,
    height: 810,
    sound: false,
  };
}
const prints = {
  post: 'post',
  'story-frame': 'story',
  flyer: 'flyer',
  thumbnail: 'thumbnail',
  banner: 'banner',
};
const words = {
  'clean-voice': 'Ruido → Voz clara',
  'cut-silences': 'Voz · Pausa · Voz',
  music: 'Pista original',
  sfx: 'Obturador',
  'slow-mo': '× 0,5',
  'speed-up': '× 2',
  'speed-ramp': '× 2 → × 0,5 → × 1',
  stabilize: 'Inestable → Estable',
  reframe: 'Sigue el rostro',
  'reframe-object': 'Sigue la tabla',
  echo: 'Estela',
};
function Shot({ item, index }) {
  const f = useCurrentFrame(),
    t = f / 20,
    { id, name, sample } = item;
  useFonts(['Anton.ttf', 'InterMedium.ttf']);
  const info =
    words[id] ||
    (item.family === 'Studio' || id === 'srt' || id === 'audio-library' || id === 'video-generate'
      ? sample
      : null);
  const piece = prints[id];
  const plan = scene(item, t);
  const speed = { 'slow-mo': 0.5, 'speed-up': 2, 'speed-ramp': t < 0.6 ? 2 : 1 }[id];
  const pan = t / 3;
  let tr = '';
  if (speed || ['freeze', 'rewind', 'stabilize', 'echo', 'reframe', 'reframe-object'].includes(id)) {
    let x = pan * (speed || 1);
    if (id === 'speed-ramp')
      x = t < 0.6 ? t * 0.6 : t < 2 ? 0.36 + (t - 0.6) * 0.16 : 0.584 + (t - 2) * 0.416;
    if (id === 'freeze') x = (t < 0.8 ? t : t < 2 ? 0.8 : t - 1.2) / 1.8;
    if (id === 'rewind') x = 1 - pan;
    const jitter = id === 'stabilize' && t < 1.4 ? Math.sin(f * 24) * 3 : 0;
    tr =
      'scale(1.45) translate(' +
      (jitter + Math.sin(x * 6.28) * 8) +
      '%,' +
      (id === 'reframe-object' ? -14 : 10 * Math.cos(x * 6.28)) +
      '%)';
  }
  if (id === 'reframe') tr = 'scale(1.46) translateX(' + (-12 + 2 * Math.sin(t * 3)) + '%)';
  if (id === 'track-label') tr = 'scale(1.18) translateX(' + 7 * Math.sin(t * 2) + '%)';
  const text = info?.split('~') || [];
  const heading = fontFamily('Anton.ttf'),
    body = fontFamily('InterMedium.ttf');
  return (
    <AbsoluteFill style={{ background: '#151515', fontFamily: body, overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: tr }}>
        <Edit {...plan} />
      </AbsoluteFill>
      {id === 'echo' &&
        [1, 2, 3].map((d) => (
          <Img
            key={d}
            src={staticFile('skate.webp')}
            style={{
              position: 'absolute',
              width: '100%',
              mixBlendMode: 'lighten',
              opacity: 0.4,
              transform: 'translateX(' + (-d * 6 + 10 * Math.sin(t * 3)) + '%)',
            }}
          />
        ))}
      {id === 'transition' && (
        <Img
          src={staticFile('skate.webp')}
          style={{ width: '100%', position: 'absolute', opacity: clamp((2.2 - t) / 0.7) }}
        />
      )}
      {id === 'green-screen' && t < 0.55 && (
        <AbsoluteFill style={{ background: '#00da46' }}>
          <Img src={staticFile('layer1.png')} />
        </AbsoluteFill>
      )}
      {piece ? (
        <AbsoluteFill
          style={{ background: 'rgba(12,12,12,.65)', alignItems: 'center', justifyContent: 'center' }}
        >
          <Img
            src={staticFile(piece + '.png')}
            style={{
              width: '86%',
              maxHeight: '74%',
              objectFit: 'contain',
              transform: 'rotate(' + (-4 + pan * 6) + 'deg) scale(' + (0.75 + 0.25 * eOut(t * 2)) + ')',
              boxShadow: '0 25px 50px #0006',
            }}
          />
        </AbsoluteFill>
      ) : (
        info && (
          <AbsoluteFill
            style={{
              justifyContent: 'flex-end',
              padding: '0 56px 174px',
              background: 'linear-gradient(transparent 20%,#0003 36%,#090909ef 95%)',
            }}
          >
            {['music', 'clean-voice', 'cut-silences', 'sfx'].includes(id) && (
              <div style={{ display: 'flex', alignItems: 'center', height: 200, marginBottom: 52, gap: 8 }}>
                {Array.from({ length: 52 }, (_, i) => (
                  <div
                    key={i}
                    style={{
                      width: 10,
                      height:
                        id === 'cut-silences' && i > 17 && i < 31 && t < 1.6
                          ? 4
                          : 20 + 150 * Math.abs(Math.cos(i * 21 + t * 4) * Math.sin(i / 8 + f / 5)),
                      background: i / 52 < pan ? lime : 'white',
                    }}
                  />
                ))}
              </div>
            )}
            {text.map((line, i) => (
              <div
                key={i}
                style={{
                  fontFamily: heading,
                  fontSize: Math.min(122, 1530 / line.length),
                  lineHeight: 1.2,
                  color: i ? 'white' : lime,
                  opacity: eOut((t - i * 0.27) * 2.8),
                  transform: 'translateY(' + (1 - eOut((t - i * 0.27) * 2.8)) * 110 + 'px)',
                }}
              >
                {line}
              </div>
            ))}
          </AbsoluteFill>
        )
      )}
      <div
        style={{
          position: 'absolute',
          top: 36,
          left: 36,
          display: 'flex',
          fontFamily: body,
          fontSize: 37,
          lineHeight: 1.18,
        }}
      >
        <span style={{ padding: '15px 22px', background: lime, color: '#111' }}>
          {String(index + 1).padStart(2, '0')}
        </span>
        <span style={{ padding: '15px 22px', background: '#111', color: 'white' }}>{name}</span>
      </div>
    </AbsoluteFill>
  );
}
function Lesson({ items }) {
  return (
    <>
      {items.map((item, i) => (
        <Sequence key={item.id} from={60 * i} durationInFrames={60}>
          <Shot item={item} index={i} />
        </Sequence>
      ))}
    </>
  );
}
registerRoot(() => (
  <>
    {courses.map(({ key, items }) => (
      <Composition
        key={key}
        id={key}
        component={Lesson}
        width={1080}
        height={1620}
        fps={20}
        durationInFrames={items.length * 60}
        defaultProps={{ items }}
      />
    ))}
  </>
));
