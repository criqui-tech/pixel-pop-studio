// HTML/CSS templates. Everything here is deterministic: same spec + design system -> same PNG.
// The AI image (if any) is only a background/visual layer; text, logo and layout are composed here.
import { pathToFileURL } from 'node:url';
import { rgba, luminance, mix } from './design-system.mjs';

export const TEMPLATES = ['post', 'carousel', 'banner', 'flyer', 'thumbnail', 'story'];

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// *word* -> highlighted with accent color; line breaks kept.
const rich = (s) => esc(s).replace(/\*(.+?)\*/g, '<em class="hl">$1</em>').replace(/\n/g, '<br>');
const url = (p) => (p ? pathToFileURL(p).href : null);

function fontFaces(ds) {
  const out = [];
  for (const role of ['heading', 'body']) {
    const f = ds.fonts[role];
    if (f.file) {
      out.push(`@font-face{font-family:"PP-${role}";src:url("${url(f.file)}");font-weight:100 900;font-display:block;}`);
    }
  }
  return out.join('\n');
}

const stack = (ds, role) => {
  const f = ds.fonts[role];
  const fam = [f.file ? `"PP-${role}"` : null, f.family ? `"${f.family}"` : null].filter(Boolean).join(',');
  return `${fam}${fam ? ',' : ''}system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif`;
};

/**
 * Build one page of HTML.
 * @param {object} o
 *   ds: design tokens, spec: piece spec, slide: this slide's content, index, total,
 *   size: {w,h,safe}, template
 */
export function buildHtml({ ds, spec, slide, index = 0, total = 1, size, template }) {
  const { w, h } = size;
  const u = Math.sqrt(w * h) / Math.sqrt(1080 * 1350);
  const px = (n) => `${Math.round(n * u * 10) / 10}px`;
  const safe = size.safe || { top: 60, right: 60, bottom: 60, left: 60 };
  const gap = ds.spacing * u;
  const pad = {
    top: Math.max(safe.top, gap), right: Math.max(safe.right, gap),
    bottom: Math.max(safe.bottom, gap), left: Math.max(safe.left, gap),
  };
  const c = ds.colors;
  const bg = slide.background || spec.background || {};
  const bgImage = bg.image || slide.image_bg || null;
  const theme = slide.theme || spec.theme || (bgImage ? 'image' : 'brand');
  // text color depends on what is behind it
  const surface = theme === 'light' ? c.background : theme === 'surface' ? c.surface : theme === 'brand' ? c.primary : '#000000';
  const onDark = theme === 'image' ? true : luminance(surface) < 0.45;
  const ink = theme === 'image' ? '#FFFFFF' : theme === 'brand' ? c.on_primary : (onDark ? '#FFFFFF' : c.text);
  const inkMuted = theme === 'image' ? 'rgba(255,255,255,.82)' : rgba(ink, 0.78);
  const logoPath = (onDark && ds.logo.inverse) ? ds.logo.inverse : (ds.logo.primary || ds.logo.inverse);
  const showLogo = spec.logo !== false && slide.logo !== false && !!logoPath;
  // highlight color must contrast with the surface
  const hl = theme === 'brand' && c.accent.toLowerCase() === c.primary.toLowerCase() ? c.on_primary : c.accent;

  const layers = [];
  // --- background layer -------------------------------------------------
  const span = template === 'carousel' && bg.span !== false && bgImage && (spec.background?.image === bgImage);
  if (bgImage) {
    const style = span
      ? `width:${w * total}px;height:${h}px;left:${-index * w}px;object-position:${bg.position || 'center'};`
      : `width:100%;height:100%;left:0;object-position:${bg.position || 'center'};`;
    layers.push(`<img class="bg" src="${url(bgImage)}" style="${style}">`);
    const ov = bg.overlay ?? 0.55;
    const dir = { top: 'to bottom', bottom: 'to top', left: 'to right', right: 'to left', center: null }[slide.layout || spec.layout || defaultLayout(template, w, h)] || 'to top';
    layers.push(dir
      ? `<div class="shade" style="background:linear-gradient(${dir}, rgba(0,0,0,${ov}) 0%, rgba(0,0,0,${ov * 0.6}) 45%, rgba(0,0,0,0) 80%);"></div>`
      : `<div class="shade" style="background:rgba(0,0,0,${ov * 0.75});"></div>`);
  } else {
    layers.push(`<div class="shade" style="background:${surface};"></div>`);
    if (theme === 'brand') {
      layers.push(`<div class="shade" style="background:radial-gradient(circle at 85% 10%, ${rgba(c.secondary, 0.55)} 0%, transparent 45%), radial-gradient(circle at 0% 100%, ${rgba(mix(c.primary, '#000000', 0.35), 0.8)} 0%, transparent 55%);"></div>`);
    }
  }
  // --- carousel continuity ribbon -----------------------------------------
  if (template === 'carousel' && spec.continuity !== false && total > 1) {
    layers.push(ribbon({ w, h, total, index, color: c.accent, stroke: 22 * u, opacity: spec.ribbon_opacity ?? 0.28 }));
  }

  const body = TEMPLATE_BODIES[template]({ spec, slide, index, total, w, h, u, px, pad, ds, ink, inkMuted, logoPath, showLogo, url, hl });

  const css = `
${fontFaces(ds)}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${w}px;height:${h}px;overflow:hidden;background:#000}
.stage{position:relative;width:${w}px;height:${h}px;overflow:hidden;color:${ink};font-family:${stack(ds, 'body')};font-weight:${ds.fonts.body.weight};-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
.bg{position:absolute;top:0;object-fit:cover;z-index:0}
.shade{position:absolute;inset:0;z-index:1}
.ribbon{position:absolute;top:0;z-index:2;pointer-events:none}
.content{position:absolute;z-index:3;left:${pad.left}px;right:${pad.right}px;top:${pad.top}px;bottom:${pad.bottom}px;display:flex;flex-direction:column;gap:${px(28)};overflow:hidden}
.h{font-family:${stack(ds, 'heading')};font-weight:${ds.fonts.heading.weight};line-height:1.05;padding-bottom:.04em;letter-spacing:-0.02em;overflow-wrap:break-word;hyphens:manual;text-wrap:balance}
.hl{font-style:normal;color:${hl}}
.kicker{align-self:flex-start;font-family:${stack(ds, 'heading')};font-weight:700;text-transform:uppercase;letter-spacing:.12em;font-size:${px(26)};padding:${px(12)} ${px(22)};border-radius:${px(999)};background:${c.accent};color:${c.on_accent}}
.body{font-size:${px(38)};line-height:1.3;color:${inkMuted};text-wrap:pretty}
.cta{align-self:flex-start;display:inline-flex;align-items:center;gap:${px(14)};font-family:${stack(ds, 'heading')};font-weight:700;font-size:${px(34)};padding:${px(22)} ${px(40)};border-radius:${px(ds.radius)};background:${c.accent};color:${c.on_accent}}
.logo{display:block;object-fit:contain;object-position:left center}
.meta{display:flex;align-items:center;line-height:1.25;flex:0 0 auto;justify-content:space-between;gap:${px(24)};font-size:${px(26)};color:${inkMuted};font-weight:600}
.spacer{flex:1 1 auto;min-height:0}
ul.bullets{list-style:none;display:flex;flex-direction:column;gap:${px(18)}}
ul.bullets li{display:flex;gap:${px(18)};font-size:${px(36)};line-height:1.25;color:${ink}}
ul.bullets li::before{content:"";flex:0 0 ${px(18)};height:${px(18)};margin-top:${px(12)};border-radius:50%;background:${c.accent}}
${body.css || ''}`;

  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head>
<body><div class="stage">${layers.join('\n')}${body.html}</div>
<script>${FIT_SCRIPT}</script></body></html>`;
}

function defaultLayout(template, w, h) {
  if (template === 'thumbnail') return 'left';
  if (template === 'banner') return w / h > 2.2 ? 'left' : 'center';
  return 'bottom';
}

function ribbon({ w, h, total, index, color, stroke, opacity }) {
  // One smooth wave across the whole carousel; each slide shows its window, so it crosses slide edges.
  const W = w * total;
  const pts = [];
  for (let i = 0; i <= total * 2; i++) {
    const x = (i * w) / 2;
    const y = i % 2 === 0 ? h * (i % 4 === 0 ? 0.9 : 0.78) : h * (i % 4 === 1 ? 0.62 : 0.97);
    pts.push([x, y]);
  }
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += ` C ${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`;
  }
  return `<svg class="ribbon" width="${W}" height="${h}" style="left:${-index * w}px;opacity:${opacity}" viewBox="0 0 ${W} ${h}"><path d="${d}" fill="none" stroke="${color}" stroke-width="${stroke}" stroke-linecap="round"/></svg>`;
}

const logoTag = (o, heightPx, extra = '') => (o.showLogo ? `<img class="logo" src="${o.url(o.logoPath)}" style="height:${heightPx};max-width:45%;${extra}">` : '');
const kicker = (s) => (s.kicker ? `<div class="kicker">${rich(s.kicker)}</div>` : '');
const bodyP = (s, px, size) => (s.body ? `<p class="body" data-fit data-min="14" style="font-size:${px(size)}">${rich(s.body)}</p>` : '');
const bullets = (s) => (s.bullets?.length ? `<ul class="bullets" data-fit data-min="14">${s.bullets.map((b) => `<li><span>${rich(b)}</span></li>`).join('')}</ul>` : '');
const ctaBtn = (s) => (s.cta ? `<div class="cta">${rich(s.cta)}</div>` : '');
const handle = (spec, s) => esc(s.handle ?? spec.handle ?? '');

const TEMPLATE_BODIES = {
  post(o) {
    const { slide: s, spec, px } = o;
    const layout = s.layout || spec.layout || 'bottom';
    const just = { top: 'flex-start', center: 'center', bottom: 'flex-end' }[layout] || 'flex-end';
    return {
      html: `<div class="content" style="justify-content:space-between">
  <div class="meta">${logoTag(o, px(70))}<span>${handle(spec, s)}</span></div>
  <div style="flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:${just};gap:${px(28)};${layout === 'center' ? 'text-align:center;align-items:center' : ''}">
    ${kicker(s)}
    <h1 class="h" data-fit data-min="20" style="font-size:${px(s.headline_size || 104)}">${rich(s.headline)}</h1>
    ${bodyP(s, px, 38)}
    ${bullets(s)}
    ${ctaBtn(s)}
  </div>
</div>`,
    };
  },

  story(o) {
    const { slide: s, spec, px } = o;
    const layout = s.layout || spec.layout || 'center';
    const just = { top: 'flex-start', center: 'center', bottom: 'flex-end' }[layout] || 'center';
    return {
      html: `<div class="content" style="justify-content:space-between">
  <div class="meta">${logoTag(o, px(80))}<span>${handle(spec, s)}</span></div>
  <div style="flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:${just};gap:${px(34)}">
    ${kicker(s)}
    <h1 class="h" data-fit data-min="22" style="font-size:${px(s.headline_size || 120)}">${rich(s.headline)}</h1>
    ${bodyP(s, px, 42)}
    ${bullets(s)}
  </div>
  ${s.cta ? `<div class="cta" style="align-self:center;font-size:${px(40)};padding:${px(26)} ${px(54)}">${rich(s.cta)}</div>` : ''}
</div>`,
    };
  },

  carousel(o) {
    const { slide: s, spec, px, index, total } = o;
    const role = s.role || (index === 0 ? 'cover' : index === total - 1 && total > 1 ? 'cta' : 'content');
    const counter = spec.counter === false ? '' : `<span style="font-variant-numeric:tabular-nums">${index + 1}/${total}</span>`;
    const arrow = index < total - 1 && spec.swipe_hint !== false
      ? `<span class="arrow" style="font-size:${px(54)};line-height:1.25">${esc(spec.swipe_hint_text || '→')}</span>` : '';
    const top = `<div class="meta">${logoTag(o, px(64))}${counter}</div>`;
    const bottom = `<div class="meta"><span>${handle(spec, s)}</span>${arrow}</div>`;
    let mid;
    if (role === 'cover') {
      mid = `${kicker(s)}<h1 class="h" data-fit data-min="22" style="font-size:${px(s.headline_size || 120)}">${rich(s.headline)}</h1>${bodyP(s, px, 40)}`;
    } else if (role === 'cta') {
      mid = `<h2 class="h" data-fit data-min="20" style="font-size:${px(s.headline_size || 96)}">${rich(s.headline)}</h2>${bodyP(s, px, 38)}${ctaBtn(s)}`;
    } else {
      const num = s.number ?? (spec.numbered === false ? null : index);
      mid = `${num != null ? `<div class="num" style="font-family:inherit">${esc(num)}</div>` : ''}${kicker(s)}
      <h2 class="h" data-fit data-min="20" style="font-size:${px(s.headline_size || 84)}">${rich(s.headline)}</h2>
      ${s.image ? `<div class="frame" style="flex:1 1 0;min-height:${px(200)}"><img src="${o.url(s.image)}"></div>` : ''}
      ${bodyP(s, px, 38)}${bullets(s)}`;
    }
    return {
      css: `.num{font-family:inherit;font-weight:800;font-size:${px(30)};width:${px(72)};height:${px(72)};border-radius:50%;display:flex;align-items:center;justify-content:center;background:${o.ds.colors.accent};color:${o.ds.colors.on_accent}}
.frame{border-radius:${px(o.ds.radius)};overflow:hidden}.frame img{width:100%;height:100%;object-fit:cover;display:block}`,
      html: `<div class="content" style="justify-content:space-between">${top}
  <div style="flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:${role === 'content' ? 'center' : 'flex-end'};gap:${px(30)}">${mid}</div>
  ${bottom}</div>`,
    };
  },

  banner(o) {
    const { slide: s, spec, px, w, h, pad } = o;
    // row layout when the banner (or its safe area, e.g. YouTube's central strip) is very wide
    const wide = w / h > 2.2 || (w - pad.left - pad.right) / (h - pad.top - pad.bottom) > 2.2;
    if (wide) {
      return {
        html: `<div class="content" style="flex-direction:row;align-items:center;gap:${px(48)}">
  <div style="flex:1 1 auto;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:${px(14)};height:100%">
    <h1 class="h" data-fit data-min="10" style="font-size:${px(s.headline_size || 110)}">${rich(s.headline)}</h1>
    ${s.body ? `<p class="body" data-fit data-min="9" style="font-size:${px(44)}">${rich(s.body)}</p>` : ''}
  </div>
  <div style="flex:0 0 auto;display:flex;flex-direction:column;align-items:flex-end;justify-content:center;gap:${px(18)};height:100%">
    ${logoTag(o, px(90), 'object-position:right center;max-width:none')}
    ${s.cta ? `<div class="cta" style="align-self:flex-end">${rich(s.cta)}</div>` : ''}
    ${handle(spec, s) ? `<span class="meta" style="font-size:${px(36)}">${handle(spec, s)}</span>` : ''}
  </div>
</div>`,
      };
    }
    return {
      html: `<div class="content" style="justify-content:center;align-items:center;text-align:center;gap:${px(30)}">
  ${logoTag(o, px(110), 'object-position:center')}
  ${kicker(s).replace('align-self:flex-start', '')}
  <h1 class="h" data-fit data-min="12" style="font-size:${px(s.headline_size || 120)}">${rich(s.headline)}</h1>
  ${bodyP(s, px, 44)}
  ${s.cta ? `<div class="cta" style="align-self:center">${rich(s.cta)}</div>` : ''}
  ${handle(spec, s) ? `<span class="meta" style="font-size:${px(36)}">${handle(spec, s)}</span>` : ''}
</div>`,
    };
  },

  flyer(o) {
    const { slide: s, spec, px, ds } = o;
    const img = s.image || null;
    const details = (s.details || []).map((d) => `<div class="det"><span class="dl">${rich(d.label)}</span><span class="dv">${rich(d.value)}</span></div>`).join('');
    return {
      css: `.hero{position:absolute;left:0;right:0;top:0;height:${s.image_height || 48}%;z-index:2;overflow:hidden;border-bottom-left-radius:${px(ds.radius * 2)};border-bottom-right-radius:${px(ds.radius * 2)}}
.hero img{width:100%;height:100%;object-fit:cover}
.dets{display:grid;grid-template-columns:repeat(${Math.min(3, Math.max(1, (s.details || []).length))},1fr);gap:${px(20)}}
.det{display:flex;flex-direction:column;gap:${px(6)};padding:${px(20)};border-radius:${px(ds.radius)};background:${rgba(o.ink === '#FFFFFF' ? '#FFFFFF' : '#000000', 0.08)}}
.dl{font-size:${px(22)};text-transform:uppercase;letter-spacing:.1em;color:${o.inkMuted};font-weight:700}
.dv{font-size:${px(34)};font-weight:700}`,
      html: `${img ? `<div class="hero"><img src="${o.url(img)}"></div>` : ''}
<div class="content" style="${img ? `top:calc(${s.image_height || 48}% + ${px(48)})` : ''};justify-content:space-between">
  <div style="display:flex;flex-direction:column;gap:${px(24)};flex:1 1 auto;min-height:0">
    ${kicker(s)}
    <h1 class="h" data-fit data-min="18" style="font-size:${px(s.headline_size || (img ? 92 : 120))}">${rich(s.headline)}</h1>
    ${bodyP(s, px, 36)}
    ${bullets(s)}
    ${details ? `<div class="dets">${details}</div>` : ''}
  </div>
  <div class="meta" style="gap:${px(30)}">${logoTag(o, px(76))}${s.cta ? `<div class="cta">${rich(s.cta)}</div>` : ''}<span>${handle(spec, s)}</span></div>
</div>`,
    };
  },

  thumbnail(o) {
    const { slide: s, px, ds } = o;
    return {
      css: `.tt{text-transform:${s.uppercase === false ? 'none' : 'uppercase'};-webkit-text-stroke:${px(3)} rgba(0,0,0,.35);text-shadow:0 ${px(8)} ${px(24)} rgba(0,0,0,.55);line-height:.95}
.tt .hl{background:${ds.colors.accent};color:${ds.colors.on_accent};-webkit-text-stroke:0;text-shadow:none;padding:0 ${px(12)};border-radius:${px(10)};box-decoration-break:clone;-webkit-box-decoration-break:clone}`,
      html: `<div class="content" style="right:${s.text_right ?? '42%'};justify-content:center;gap:${px(24)}">
  ${logoTag(o, px(70))}
  <h1 class="h tt" data-fit data-min="24" style="font-size:${px(s.headline_size || 170)}">${rich(s.headline)}</h1>
  ${s.body ? `<p class="body" data-fit data-min="16" style="font-size:${px(48)};color:#fff;font-weight:700">${rich(s.body)}</p>` : ''}
</div>`,
    };
  },
};

// Runs in the page: shrink [data-fit] text until nothing overflows; expose a report.
const FIT_SCRIPT = `
(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  const content = document.querySelector('.content');
  const fits = [...document.querySelectorAll('[data-fit]')];
  const over = (el) => el.scrollHeight > el.clientHeight + 6 || el.scrollWidth > el.clientWidth + 2;
  const anyOver = () => over(content) || fits.some(e => e.scrollWidth > e.clientWidth + 2) ||
    [...content.querySelectorAll(':scope > div')].some(over);
  let scale = 1, steps = 0;
  const base = fits.map(e => parseFloat(getComputedStyle(e).fontSize));
  while (anyOver() && steps < 80) {
    scale *= 0.96; steps++;
    let moved = false;
    fits.forEach((e, i) => {
      const min = parseFloat(e.dataset.min || 12);
      const s = Math.max(min, base[i] * scale);
      if (s < parseFloat(e.style.fontSize || base[i]) - 0.01) moved = true;
      e.style.fontSize = s + 'px';
    });
    if (!moved) break;
  }
  const missingImages = [...document.images].filter(i => !i.naturalWidth).map(i => i.getAttribute('src'));
  const fontsLoaded = [...document.fonts].map(f => ({ family: f.family, status: f.status }));
  window.__report = { overflow: anyOver(), textScale: Math.round(scale * 100) / 100, missingImages, fontsLoaded };
  document.body.dataset.ready = '1';
})();`;
