// Reads .pixelpop/design-system.md (+ assets/) into tokens for the templates.
//
// Preferred: a fenced ```json block (see compose/README.md, "Design system tokens").
// Fallback: tolerant markdown parsing of lines like
//   - Primary: #FF3366        | Primary | #FF3366 |       primary — #FF3366
//   - Heading font: Inter Bold (assets/fonts/Inter-Bold.ttf)
//   - Logo: assets/logo.svg     - Logo (inverse / white): assets/logo-white.svg
import fs from 'node:fs';
import path from 'node:path';

const COLOR_ROLES = {
  primary: ['primary', 'primario', 'primaria', 'principal', 'brand', 'marca'],
  secondary: ['secondary', 'secundario', 'secundaria'],
  accent: ['accent', 'acento', 'highlight', 'destacado'],
  background: ['background', 'bg', 'fondo'],
  surface: ['surface', 'superficie', 'card', 'tarjeta'],
  text: ['text', 'texto', 'foreground', 'ink'],
  muted: ['muted', 'gris', 'grey', 'gray', 'neutral', 'apagado'],
};

export class DesignSystemError extends Error {}

export function loadDesignSystem(projectDir) {
  const base = path.join(projectDir, '.pixelpop');
  const file = path.join(base, 'design-system.md');
  if (!fs.existsSync(file)) {
    throw new DesignSystemError(`Missing ${file}. Run /brand to create the design system first.`);
  }
  const md = fs.readFileSync(file, 'utf8');
  let tokens = parseJsonBlock(md) || parseMarkdown(md);
  tokens = normalize(tokens, base);
  const missing = [];
  if (!tokens.colors.primary) missing.push('primary color');
  if (!tokens.fonts.heading.family) missing.push('heading font');
  if (missing.length) {
    throw new DesignSystemError(`${file} is missing: ${missing.join(', ')}. Run /brand to complete it (never invent brand tokens).`);
  }
  tokens.source = file;
  return tokens;
}

function parseJsonBlock(md) {
  const re = /```json\s*\n([\s\S]*?)```/g;
  let m;
  while ((m = re.exec(md))) {
    try {
      const obj = JSON.parse(m[1]);
      if (obj && (obj.colors || obj.fonts)) return obj;
    } catch { /* ignore other json blocks */ }
  }
  return null;
}

function parseMarkdown(md) {
  const t = { colors: {}, fonts: {}, logo: {} };
  for (const raw of md.split('\n')) {
    const line = raw.replace(/\*\*|__|`/g, '').trim();
    if (!line) continue;
    const lower = line.toLowerCase();
    const hex = line.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/);
    if (hex) {
      for (const [role, words] of Object.entries(COLOR_ROLES)) {
        if (!t.colors[role] && words.some((w) => new RegExp(`(^|[^a-z])${w}([^a-z]|$)`).test(lower.split('#')[0]))) {
          t.colors[role] = hex[0];
          break;
        }
      }
      continue;
    }
    const fontFile = line.match(/([\w./-]+\.(?:ttf|otf|woff2?))/i);
    const isHeading = /(heading|headline|display|titular|t[ií]tulo)/.test(lower);
    const isBody = /(body|texto|cuerpo|paragraph|p[aá]rrafo)/.test(lower);
    if ((isHeading || isBody) && /(font|fuente|tipograf|typeface|family)/.test(lower)) {
      const val = line.split(/[:—–|]/).slice(1).join(':').replace(/\(.*?\)/g, '').replace(/\|/g, '').trim();
      const family = val.replace(/\b(thin|light|regular|medium|semibold|bold|extrabold|black|\d{3})\b/gi, '').trim();
      const weightMatch = val.match(/\b(\d{3})\b/) || val.match(/\b(black|extrabold|bold|semibold|medium|regular|light)\b/i);
      const role = isHeading ? 'heading' : 'body';
      if (!t.fonts[role]) t.fonts[role] = { family, file: fontFile?.[1], weight: weightMatch?.[1] };
      continue;
    }
    if (/logo/.test(lower)) {
      const f = line.match(/([\w./-]+\.(?:svg|png|webp|jpe?g))/i);
      if (f) {
        if (/(inverse|invert|white|blanco|negativo|light|dark ?bg|fondo oscuro)/.test(lower)) t.logo.inverse ??= f[1];
        else t.logo.primary ??= f[1];
      }
    }
  }
  return t;
}

const WEIGHTS = { light: 300, regular: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800, black: 900 };

function normalize(t, base) {
  const colors = { ...(t.colors || {}) };
  colors.background ??= '#FFFFFF';
  colors.text ??= luminance(colors.background) > 0.5 ? '#111111' : '#FFFFFF';
  colors.secondary ??= colors.primary;
  colors.accent ??= colors.secondary || colors.primary;
  colors.surface ??= colors.background;
  colors.muted ??= mix(colors.text || '#111111', colors.background, 0.45);
  colors.on_primary ??= colors.primary ? (luminance(colors.primary) > 0.55 ? '#111111' : '#FFFFFF') : '#FFFFFF';
  colors.on_accent ??= colors.accent ? (luminance(colors.accent) > 0.55 ? '#111111' : '#FFFFFF') : '#FFFFFF';

  const font = (f, fallbackWeight) => {
    if (!f) return { family: null };
    if (typeof f === 'string') f = { family: f };
    const w = f.weight == null ? fallbackWeight : (WEIGHTS[String(f.weight).toLowerCase()] || Number(f.weight) || fallbackWeight);
    return { family: f.family || null, file: resolveAsset(base, f.file), weight: w };
  };
  const fonts = { heading: font(t.fonts?.heading, 800), body: font(t.fonts?.body, 400) };
  if (!fonts.body.family) fonts.body = { ...fonts.heading, weight: 400 };

  const logoIn = typeof t.logo === 'string' ? { primary: t.logo } : (t.logo || {});
  const logo = { primary: resolveAsset(base, logoIn.primary), inverse: resolveAsset(base, logoIn.inverse) };

  return {
    colors, fonts, logo,
    radius: Number(t.radius ?? 28),
    spacing: Number(t.spacing ?? 72),
    style: t.style || {},
    raw: t,
  };
}

function resolveAsset(base, rel) {
  if (!rel) return null;
  const candidates = [path.resolve(base, rel), path.resolve(base, 'assets', rel), path.resolve(base, '..', rel)];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

export function hexToRgb(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function mix(a, b, t) {
  const ca = hexToRgb(a), cb = hexToRgb(b);
  return '#' + ca.map((v, i) => Math.round(v * (1 - t) + cb[i] * t).toString(16).padStart(2, '0')).join('');
}

export function rgba(hex, alpha) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}
