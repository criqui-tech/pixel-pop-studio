// Universal graphics: title-hook, name-tag, stat, callouts and sizes-colors.
// Forked from efectos-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Ctx, Layer, SfxPlan, clamp, eBack, eIn, eOut, faceBetween, finalStyle, fontFamily, lerp, nn, num } from "../lib/base";
import { place } from "../lib/placement";

const txt = (v: unknown, d = "") => (typeof v === "string" ? v : typeof v === "number" ? String(v) : d);
const useLife = (layer: Layer) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps, s = t - layer.from, L = layer.to - layer.from;
  return { f, fps, t, s, L, inside: s >= -0.02 && s <= L + 0.02, enter: eBack(clamp(s / 0.42), 1.5), exit: eIn(clamp((s - (L - 0.3)) / 0.3)) };
};
const shadow = "0 22px 50px rgba(0,0,0,.32), 0 4px 10px rgba(0,0,0,.15)";

// =====================================================================
// TITLE HOOK: big title at the start, word by word, with an emphasized word
// =====================================================================
export const TitleHook: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const text = txt(layer.text);
  const emphasize = txt(layer.emphasize).toLowerCase().split(/\s+/).filter(Boolean);
  const words = text.split(/\s+/).filter(Boolean);
  const length = text.length;
  const fs = length > 48 ? 76 : length > 30 ? 92 : 112;
  // above the face if there is room; otherwise in the lower part
  const c = faceBetween(ctx.faces, layer.from, layer.to);
  const lines = Math.ceil((length * fs * 0.56) / (W - 140));
  const height = lines * fs * 1.12 + 40;
  const above = c.y * H - height - 40 > H * 0.08;
  const top = typeof layer.y === "number" ? layer.y * H : above ? Math.max(H * 0.1, c.y * H - height - 50) : Math.min(H * 0.86 - height, (c.y + c.h) * H + 80);
  const step = Math.min(0.12, 0.9 / Math.max(1, words.length));
  let i = 0;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${fs * 0.08}px ${fs * 0.24}px`,
      opacity: 1 - v.exit, transform: `translateY(${-v.exit * 30}px)` }}>
      {words.map((p, k) => {
        const clean = p.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
        const hl = emphasize.some((r) => r.replace(/[^\p{L}\p{N}]/gu, "") === clean);
        const a = clamp((v.s - (i++) * step) / 0.32);
        const box = hl ? eOut(clamp((v.s - (k * step + 0.2)) / 0.3)) : 0;
        return (
          <span key={k} style={{ position: "relative", display: "inline-block", fontFamily: fontFamily(E.titleFont), fontSize: fs, lineHeight: 1.08, letterSpacing: "-0.03em",
            color: hl ? E.stickerText : "#fff", textShadow: hl ? "none" : "0 4px 18px rgba(0,0,0,.55), 0 2px 4px rgba(0,0,0,.4)",
            opacity: clamp(a * 2), transform: `translateY(${(1 - eBack(a, 2)) * 40}px) scale(${nn(lerp(0.7, 1, eBack(a, 2)))})`, padding: hl ? "0 14px" : 0, zIndex: 1 }}>
            {hl ? <span style={{ position: "absolute", inset: "4px 0", background: E.sticker, borderRadius: 12, transformOrigin: "left center", transform: `scaleX(${box})`, zIndex: -1, transition: "none" }} /> : null}
            {p}
          </span>
        );
      })}
    </div>
  );
};
export const titleHookSounds = (c: Layer): SfxPlan[] => [{ file: "whoosh.wav", at: c.from, vol: 0.35 }];

// =====================================================================
// NAME TAG (lower third)
// =====================================================================
export const NameTag: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const name = txt(layer.name), role = txt(layer.role), handle = txt(layer.handle);
  const c = faceBetween(ctx.faces, layer.from, layer.to);
  const CH = 150 + (handle ? 40 : 0);
  const top = typeof layer.y === "number" ? layer.y * H : clamp((c.y + c.h) * H + 90, H * 0.55, H * 0.84 - CH);
  const bar = eOut(clamp(v.s / 0.35)), box = eOut(clamp((v.s - 0.12) / 0.45));
  const t1 = eOut(clamp((v.s - 0.3) / 0.35)), t2 = eOut(clamp((v.s - 0.45) / 0.35));
  const out = v.exit;
  return (
    <div style={{ position: "absolute", left: 60, top, display: "flex", alignItems: "stretch", opacity: 1 - out, transform: `translateX(${-out * 60}px)` }}>
      <div style={{ width: 14, borderRadius: 8, background: E.accent, transformOrigin: "top", transform: `scaleY(${bar})` }} />
      <div style={{ marginLeft: 14, background: E.bg, borderRadius: 18, padding: "20px 30px", boxShadow: shadow, clipPath: `inset(0 ${(1 - box) * 100}% 0 0 round 18px)` }}>
        <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: 50, color: E.text, letterSpacing: "-0.02em", lineHeight: 1.05, whiteSpace: "nowrap",
          opacity: t1, transform: `translateY(${(1 - t1) * 14}px)` }}>{name}</div>
        {role ? <div style={{ fontFamily: fontFamily(E.font), fontSize: 32, color: E.text, opacity: 0.7 * t2, marginTop: 8, whiteSpace: "nowrap", transform: `translateY(${(1 - t2) * 12}px)` }}>{role}</div> : null}
        {handle ? <div style={{ fontFamily: fontFamily(E.font), fontSize: 28, color: E.accent, opacity: t2, marginTop: 6, whiteSpace: "nowrap" }}>{handle}</div> : null}
      </div>
    </div>
  );
};
export const nameTagSounds = (c: Layer): SfxPlan[] => [{ file: "whoosh.wav", at: c.from, vol: 0.25 }];

// =====================================================================
// STAT: number that counts up, with its label
// =====================================================================
type Num = { pre: string; n: number; suf: string; dec: number; sep: string; decSep: string };
const readNum = (s: string): Num | null => {
  const m = s.trim().match(/^([^\d]*)([\d][\d.,]*)([^\d]*)$/);
  if (!m) return null;
  let body = m[2], dec = 0, decSep = ",", sep = ".";
  const d = body.match(/([.,])(\d{1,2})$/);
  if (d) { dec = d[2].length; decSep = d[1]; sep = d[1] === "," ? "." : ","; body = body.slice(0, -d[0].length).replace(/[.,]/g, "") + "." + d[2]; }
  else { const s1 = body.match(/[.,]/); sep = s1 ? s1[0] : "."; body = body.replace(/[.,]/g, ""); }
  const n = parseFloat(body);
  return isFinite(n) ? { pre: m[1], n, suf: m[3], dec, sep, decSep } : null;
};
const fmt = (p: Num, n: number) => {
  const [e, fr] = n.toFixed(p.dec).split(".");
  const withThousands = e.length > 3 ? e.replace(/\B(?=(\d{3})+(?!\d))/g, p.sep) : e;
  return p.pre + (fr ? withThousands + p.decSep + fr : withThousands) + p.suf;
};
export const Stat: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const value = txt(layer.value), label = txt(layer.label);
  const p = readNum(value);
  const count = eOut(clamp((v.s - 0.2) / Math.min(1.4, v.L * 0.5)));
  const fromN = num(layer.from_value, 0);
  const shown = p ? fmt(p, count >= 1 ? p.n : lerp(fromN, p.n, count)) : value;
  const fs = Math.min(150, (W - 200) / Math.max(4, value.length * 0.62));
  const c = faceBetween(ctx.faces, layer.from, layer.to);
  const CH = fs * 1.1 + (label ? 70 : 0) + 60;
  const top = typeof layer.y === "number" ? layer.y * H : (c.y + c.h) * H + 60 + CH < H * 0.86 ? Math.max(H * 0.5, (c.y + c.h) * H + 60) : H * 0.09;
  const hit = count >= 1 ? Math.sin(clamp((v.s - 0.2 - Math.min(1.4, v.L * 0.5)) / 0.25) * Math.PI) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", opacity: clamp(v.enter * 3) * (1 - v.exit),
      transform: `translateY(${(1 - v.enter) * 60}px) scale(${nn(lerp(0.85, 1, v.enter))})` }}>
      <div style={{ background: E.bg, borderRadius: 34, padding: "26px 54px 30px", boxShadow: shadow, textAlign: "center" }}>
        <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: fs, color: E.accent, lineHeight: 1, letterSpacing: "-0.04em", fontVariantNumeric: "tabular-nums",
          transform: `scale(${1 + 0.07 * hit})` }}>{shown}</div>
        {label ? <div style={{ fontFamily: fontFamily(E.font), fontSize: 40, color: E.text, marginTop: 12, opacity: eOut(clamp((v.s - 0.5) / 0.3)) }}>{label}</div> : null}
      </div>
    </div>
  );
};
export const statSounds = (c: Layer): SfxPlan[] => {
  const dur = Math.min(1.4, (c.to - c.from) * 0.5);
  return [{ file: "pop.wav", at: c.from, vol: 0.4 }, ...[0.25, 0.4, 0.55, 0.7, 0.85].map((k) => ({ file: "tick.wav", at: c.from + 0.2 + dur * k, vol: 0.3 })),
    { file: "ding.wav", at: c.from + 0.2 + dur, vol: 0.35 }];
};

// =====================================================================
// CALLOUTS: labels that point at parts of a product or dish
// =====================================================================
type Point = { text: string; x: number; y: number; at?: number; track?: [number, number][]; side?: string; above?: boolean };
export const Callouts: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const pts = (Array.isArray(layer.points) ? layer.points : []) as Point[];
  const title = txt(layer.title);
  // each label goes out toward its own corner (by where the point is relative to the center of all of them), and never switches side
  const cx = pts.reduce((a, p) => a + num(p.x, 0.5), 0) / Math.max(1, pts.length);
  const cy = pts.reduce((a, p) => a + num(p.y, 0.5), 0) / Math.max(1, pts.length);
  return (
    <AbsoluteFill style={{ opacity: 1 - v.exit, pointerEvents: "none" }}>
      {title ? (
        <div style={{ position: "absolute", left: 60, right: 60, top: H * 0.07, display: "flex",
          // if the face is at the top center, the title moves to the free corner
          justifyContent: (() => { const c = faceBetween(ctx.faces, layer.from, layer.to); if (c.y > 0.25) return "center"; return c.x + c.w / 2 > 0.5 ? "flex-start" : "flex-end"; })() }}>
          <div style={{ background: E.text, color: E.bg, fontFamily: fontFamily(E.titleFont), fontSize: 50, padding: "14px 32px", borderRadius: 18, boxShadow: shadow,
            transform: `scale(${nn(v.enter)})` }}>{title}</div>
        </div>
      ) : null}
      {pts.map((p, i) => {
        const at = typeof p.at === "number" ? p.at : layer.from + 0.3 + i * Math.min(0.7, (layer.to - layer.from - 1) / Math.max(1, pts.length));
        const s = v.t - at;
        if (s < 0) return null;
        // with tracking, the point follows the object frame by frame
        const k = Math.max(0, Math.min((p.track?.length ?? 1) - 1, v.f - Math.round(layer.from * v.fps)));
        const [qx, qy] = p.track?.length ? p.track[k] : [num(p.x, 0.5), num(p.y, 0.5)];
        const px = clamp(qx) * W, py = clamp(qy) * H;
        const right = p.side ? p.side === "right" : pts.length > 1 ? num(p.x, 0.5) >= cx : px < W / 2;
        const above = typeof p.above === "boolean" ? p.above : pts.length > 1 ? num(p.y, 0.5) <= cy : true;
        const lx = right ? Math.min(W - 60, px + 190) : Math.max(60, px - 190), ly = Math.max(70, Math.min(H - 70, above ? py - 110 : py + 110));
        const line = eOut(clamp(s / 0.3)), tag = eBack(clamp((s - 0.2) / 0.35), 1.8);
        return (
          <React.Fragment key={i}>
            <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
              <circle cx={px} cy={py} r={12 + 12 * ((s * 1.3) % 1)} fill="none" stroke="#fff" strokeWidth={3} opacity={1 - ((s * 1.3) % 1)} />
              <circle cx={px} cy={py} r={10} fill="#fff" stroke={E.accent} strokeWidth={5} />
              <path d={`M ${px} ${py} L ${lerp(px, lx, 0.35)} ${ly} L ${lx} ${ly}`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round"
                pathLength={1} strokeDasharray={`${line} 1`} style={{ filter: "drop-shadow(0 2px 5px rgba(0,0,0,.45))" }} />
            </svg>
            <div style={{ position: "absolute", top: ly - 34, ...(right ? { left: lx } : { right: W - lx }), background: E.bg, color: E.text, borderRadius: 999,
              padding: "12px 26px", fontFamily: fontFamily(E.font), fontSize: 34, whiteSpace: "nowrap", boxShadow: shadow,
              transform: `scale(${nn(tag)})`, transformOrigin: right ? "left center" : "right center" }}>{p.text}</div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};
export const calloutsSounds = (c: Layer): SfxPlan[] => {
  const pts = (Array.isArray(c.points) ? c.points : []) as Point[];
  return pts.map((p, i) => ({ file: "pop.wav", at: (typeof p.at === "number" ? p.at : c.from + 0.3 + i * Math.min(0.7, (c.to - c.from - 1) / Math.max(1, pts.length))) + 0.2, vol: 0.4 }));
};

// =====================================================================
// SIZES AND COLORS
// =====================================================================
// Color names (Spanish by default, English also accepted) → hex.
const COLORS: Record<string, string> = {
  negro: "#111111", blanco: "#F7F7F5", gris: "#9CA3AF", "gris oscuro": "#4B5563", beige: "#E8D9C0", crema: "#F3E9D2", cafe: "#7B5137", café: "#7B5137", marron: "#7B5137", marrón: "#7B5137",
  rojo: "#E11D2E", vinotinto: "#6B1027", vino: "#6B1027", rosado: "#F4A6C0", rosa: "#F4A6C0", fucsia: "#E5348F", morado: "#7C3AED", lila: "#C4B5FD",
  azul: "#2563EB", "azul oscuro": "#1E3A8A", "azul marino": "#1E2A4A", celeste: "#7DD3FC", verde: "#16A34A", "verde oliva": "#6B7F3A", menta: "#A7F3D0",
  amarillo: "#FACC15", mostaza: "#C9A227", naranja: "#F97316", dorado: "#C9A44C", plateado: "#C0C4CC", denim: "#4A6FA5", nude: "#E3BFA3",
  black: "#111111", white: "#F7F7F5", gray: "#9CA3AF", grey: "#9CA3AF", "dark gray": "#4B5563", cream: "#F3E9D2", brown: "#7B5137",
  red: "#E11D2E", burgundy: "#6B1027", wine: "#6B1027", pink: "#F4A6C0", fuchsia: "#E5348F", purple: "#7C3AED", lilac: "#C4B5FD",
  blue: "#2563EB", "dark blue": "#1E3A8A", navy: "#1E2A4A", "light blue": "#7DD3FC", green: "#16A34A", olive: "#6B7F3A", mint: "#A7F3D0",
  yellow: "#FACC15", mustard: "#C9A227", orange: "#F97316", gold: "#C9A44C", silver: "#C0C4CC",
};
export const SizesColors: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const title = txt(layer.title);
  const sizes = (Array.isArray(layer.sizes) ? layer.sizes : []).map((x) => txt(x));
  const soldOut = new Set((Array.isArray(layer.sold_out) ? layer.sold_out : []).map((x) => txt(x).toLowerCase()));
  const colors = (Array.isArray(layer.colors) ? layer.colors : []).map((x) => {
    if (typeof x === "string") return { name: x, hex: COLORS[x.toLowerCase()] ?? (x.startsWith("#") ? x : "#CCCCCC") };
    const o = x as { name?: string; hex?: string };
    return { name: txt(o.name), hex: txt(o.hex, COLORS[txt(o.name).toLowerCase()] ?? "#CCCCCC") };
  });
  const CH = 90 + (title ? 64 : 0) + (sizes.length ? 130 : 0) + (colors.length ? 150 : 0);
  const z = place(layer, ctx, CH, W, H, { width: Math.min(W - 160, 860) });
  const CW = z.width, top = z.top;
  const chip = 92;
  return (
    <div style={{ position: "absolute", left: z.left, top, width: CW, opacity: clamp(v.enter * 3) * (1 - v.exit), transformOrigin: "0 0", transform: `scale(${z.scale}) translateY(${(1 - v.enter) * 60}px) scale(${nn(lerp(0.92, 1, v.enter))})` }}>
      <div style={{ background: E.bg, borderRadius: 30, padding: "28px 32px", boxShadow: shadow }}>
        {title ? <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: 44, color: E.text, letterSpacing: "-0.02em", marginBottom: 18 }}>{title}</div> : null}
        {sizes.length ? (
          <>
            <div style={{ fontFamily: fontFamily(E.font), fontSize: 26, color: E.muted, letterSpacing: "0.08em", marginBottom: 10 }}>{txt(layer.sizes_label, "TALLAS")}</div>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 22 }}>
              {sizes.map((t, i) => {
                const a = eBack(clamp((v.s - 0.3 - i * 0.08) / 0.3), 2);
                const no = soldOut.has(t.toLowerCase());
                return (
                  <div key={i} style={{ minWidth: chip, height: chip * 0.78, padding: "0 16px", borderRadius: 16, border: `3px solid ${no ? "#DDD" : E.text}`, display: "flex",
                    alignItems: "center", justifyContent: "center", fontFamily: fontFamily(E.titleFont), fontSize: 34, color: no ? "#BBB" : E.text, position: "relative",
                    transform: `scale(${nn(a)})`, boxSizing: "border-box" }}>
                    {t}
                    {no ? <div style={{ position: "absolute", left: 8, right: 8, top: "50%", height: 3, background: "#BBB", transform: "rotate(-20deg)" }} /> : null}
                  </div>
                );
              })}
            </div>
          </>
        ) : null}
        {colors.length ? (
          <>
            <div style={{ fontFamily: fontFamily(E.font), fontSize: 26, color: E.muted, letterSpacing: "0.08em", marginBottom: 12 }}>{txt(layer.colors_label, "COLORES")}</div>
            <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
              {colors.map((col, i) => {
                const a = eBack(clamp((v.s - 0.6 - sizes.length * 0.08 - i * 0.1) / 0.3), 2);
                return (
                  <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, transform: `scale(${nn(a)})` }}>
                    <div style={{ width: 66, height: 66, borderRadius: 99, background: col.hex, border: "4px solid #fff", boxShadow: "0 0 0 2px #DDD, 0 6px 14px rgba(0,0,0,.18)" }} />
                    <div style={{ fontFamily: fontFamily(E.font), fontSize: 24, color: E.text, opacity: 0.8 }}>{col.name}</div>
                  </div>
                );
              })}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};
export const sizesSounds = (c: Layer): SfxPlan[] => [{ file: "pop.wav", at: c.from, vol: 0.4 }, { file: "tick.wav", at: c.from + 0.35, vol: 0.4 }, { file: "tick.wav", at: c.from + 0.7, vol: 0.4 }];
