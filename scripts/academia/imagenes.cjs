// Pixel Pop Studio · compone los diseños fijos antes de pasarlos a Video.
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

function compose(spec) {
  const name = spec.name + '.json';
  fs.writeFileSync(name, JSON.stringify({ logo: false, theme: 'image', ...spec }));
  execFileSync(process.execPath, ['compose/render.mjs', '--spec', name, '--out', 'public'], {
    stdio: 'inherit',
  });
}
compose({
  template: 'carousel',
  name: 'latte',
  size: '1080x1350',
  background: { image: 'public/cafe.webp', overlay: 0.36 },
  continuity: true,
  counter: true,
  swipe_hint: true,
  numbered: true,
  slides: [
    {
      role: 'cover',
      kicker: 'Edición de verano',
      headline: 'CAFÉ *FRÍO*',
      body: 'Tres ingredientes y mucho hielo.',
    },
    { role: 'content', headline: 'DOBLE *ESPRESSO*', body: 'Leche de avena y una pizca de canela.' },
    { role: 'cta', headline: 'SOLO *HOY*', body: 'De $15.000 a $12.000', cta: 'Pide el tuyo' },
  ],
});

for (const [template, headline, size, photo, extra] of [
  ['post', 'CAFÉ *FRÍO*', '1080x1350', 'cafe', { body: 'Tres ingredientes y mucho hielo.' }],
  ['story', '¿FRÍO O *CALIENTE*?', '1080x1920', 'cafe', { layout: 'top' }],
  ['banner', 'MUÉVETE A *TU RITMO*', '1600x650', 'pasos', { layout: 'left' }],
  ['thumbnail', '¿SOLO *UN PAR*?', '1280x720', 'pasos', {}],
  ['flyer', 'SESIÓN *NOCTURNA*', '1080x1350', 'noche', { body: 'Viernes · 21 h · Sala Norte' }],
]) {
  compose({
    template,
    headline,
    size,
    name: template,
    background: { image: 'public/' + photo + '.webp', overlay: 0.36 },
    ...extra,
  });
}
