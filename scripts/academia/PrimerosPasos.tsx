// Cada ejemplo parte de una misma foto y va añadiendo capas del motor Pixel Pop.
import React from 'react';
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from 'remotion';
import { Edit } from './src/Edit';

const lime = '#cefa09';
const style = {
  accent: '#101010',
  sticker: lime,
  stickerText: '#101010',
  titleFont: 'Anton.ttf',
  font: 'Inter.ttf',
  bg: '#fffef8',
  text: '#171715',
};
const effect = (effect, from, params = {}) => ({ effect, from, to: 9.6, ...params });
const title = (text, y, size, from, animation = 'mask', color = '#fffef8') =>
  effect('animated-text', from, { text, y, size, animation, font: 'Anton.ttf', color, accent: lime });
const plans = {
  oferta: {
    base: 'cafe',
    layers: [
      effect('zoom-soft', 0, { zoom: 1.12 }),
      title('CAFÉ FRÍO', 0.166, 205, 0.18, 'mask'),
      effect('price-pop', 3, {
        product: 'Café frío',
        before: '$15.000',
        now: '$12.000',
        note: 'Solo hoy',
        y: 0.52,
      }),
      effect('cta-button', 6, { kind: 'link', text: 'Pide el tuyo', y: 0.805, color: '#101010' }),
    ],
  },
  portada: {
    base: 'fondo',
    layers: [
      effect('replace-bg', 0, { _cutout: 'retrato', background_file: 'layer0.png' }),
      effect('title-behind', 3, { _cutout: 'retrato', text: 'VOZ', color: lime, y: 0.162, size: 310 }),
      effect('name-tag', 6, { name: 'Luna', role: 'Creadora visual', y: 0.76 }),
    ],
  },
  evento: {
    base: 'noche',
    layers: [
      effect('zoom-soft', 0, { zoom: 1.18 }),
      effect('countdown', 0, { start: 3, to: 3.02 }),
      title('SESIÓN', 0.25, 218, 3.02, 'slide'),
      title('NOCTURNA', 0.404, 210, 3.26, 'mask', lime),
      title('VIERNES · 21 H', 0.713, 97, 6, 'outline', lime),
      title('SALA NORTE', 0.824, 110, 6.32, 'mask'),
    ],
  },
};

function Example({ id }) {
  const frame = useCurrentFrame();
  const config = plans[id];
  // Un barrido abre el video. Al terminar queda visible el diseño completo.
  const x = frame / 12;
  const left = x * 1.35;
  return (
    <AbsoluteFill>
      <Edit
        video={config.base + '-largo.mp4'}
        layers={config.layers}
        style={style}
        duration={180}
        fps={20}
        width={540}
        height={810}
        sound={false}
      />
      {frame < 12 && (
        <AbsoluteFill
          style={{
            background: lime,
            transform: 'translateX(' + left * 100 + '%) skewX(-9deg) scaleX(1.24)',
            borderLeft: '32px solid #101010',
          }}
        />
      )}
    </AbsoluteFill>
  );
}
registerRoot(() => (
  <>
    {Object.keys(plans).map((id) => (
      <Composition
        key={id}
        id={id}
        component={Example}
        width={1080}
        height={1620}
        fps={20}
        durationInFrames={180}
        defaultProps={{ id }}
      />
    ))}
  </>
));
