// Business effects: before-after, cta-button, steps, compare, product-card and location.
// All of them use the plan style (colors and fonts) and place themselves without covering the face.
// Forked from efectos-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
import React from "react";
import { AbsoluteFill, Freeze, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Ctx, Layer, SfxPlan, clamp, eBack, eIn, eInOut, eOut, faceBetween, finalStyle, fontFamily, lerp, nn, num } from "../lib/base";
import { place } from "../lib/placement";

// ---------- shared helpers ----------
const txt = (v: unknown, d = "") => (typeof v === "string" ? v : typeof v === "number" ? String(v) : d);
const list = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => (typeof x === "string" ? x : txt((x as { text?: unknown })?.text))).filter(Boolean) : []);

// Height where a card of height CH goes: below the face; if it doesn't fit, above. `y` (0..1) pins it by hand.
const placeY = (layer: Layer, ctx: Ctx, CH: number, H: number) => {
  if (typeof layer.y === "number") return layer.y * H;
  const c = faceBetween(ctx.faces, layer.from, layer.to);
  const below = (c.y + c.h) * H, limit = H * 0.86 - CH;
  if (below + 60 <= limit) return clamp(below + 60, H * 0.46, limit);
  return Math.max(H * 0.07, c.y * H - CH - 50 > H * 0.07 ? H * 0.08 : H * 0.07);
};
// Bouncy entrance and soft exit in the last 0.3 s.
const useLife = (layer: Layer) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps, s = t - layer.from, L = layer.to - layer.from;
  return { f, fps, t, s, L, inside: s >= -0.02 && s <= L + 0.02, enter: eBack(clamp(s / 0.42), 1.5), exit: eIn(clamp((s - (L - 0.3)) / 0.3)) };
};
const card = (bg: string): React.CSSProperties => ({ background: bg, borderRadius: 30, boxShadow: "0 26px 60px rgba(0,0,0,.33), 0 4px 12px rgba(0,0,0,.15)" });
const Check: React.FC<{ color: string; t: number; size?: number }> = ({ color, t, size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill={color} />
    <path d="M12 22.5 L19 29.5 L32 15" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${t} 1`} /></svg>
);
const Cross: React.FC<{ color: string; size?: number }> = ({ color, size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 44 44"><circle cx="22" cy="22" r="22" fill={color} />
    <path d="M15 15 L29 29 M29 15 L15 29" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></svg>
);

// =====================================================================
// 1. STEPS: numbered list that appears as each step is said
// =====================================================================
export const Steps: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const steps = (Array.isArray(layer.steps) ? layer.steps : []).map((p, i, arr) => {
    const o = (typeof p === "string" ? { text: p } : p) as { text?: string; at?: number };
    const at = typeof o.at === "number" ? o.at : layer.from + 0.5 + (i * (layer.to - layer.from - 1)) / Math.max(1, arr.length);
    return { text: txt(o.text), at };
  });
  const title = txt(layer.title);
  const fs = steps.length > 4 ? 34 : 40, row = fs * 1.9;
  const CH = 60 + (title ? 70 : 0) + steps.length * row;
  const z = place(layer, ctx, CH, W, H, { width: W - 140 });
  const CW = z.width, top = z.top;
  return (
    <div style={{ position: "absolute", left: z.left, top, width: CW, opacity: clamp(v.enter * 3) * (1 - v.exit),
      transformOrigin: "0 0", transform: `scale(${z.scale}) translateY(${(1 - v.enter) * 70}px) scale(${nn(lerp(0.92, 1, v.enter))})` }}>
      <div style={{ ...card(E.bg), padding: "28px 34px" }}>
        {title ? <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: 44, color: E.text, letterSpacing: "-0.02em", marginBottom: 16 }}>{title}</div> : null}
        {steps.map((p, i) => {
          const a = clamp((v.t - p.at + 0.1) / 0.35);
          const current = v.t >= p.at - 0.1 && (i === steps.length - 1 || v.t < steps[i + 1].at - 0.1);
          const done = i < steps.length - 1 && v.t >= steps[i + 1].at - 0.1;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, height: row, opacity: a <= 0 ? 0.18 : done ? 0.55 : 1,
              transform: `translateX(${(1 - eOut(a)) * -30}px)` }}>
              <div style={{ width: fs * 1.35, height: fs * 1.35, flex: "none", borderRadius: 99, display: "flex", alignItems: "center", justifyContent: "center",
                background: current || done ? E.accent : "#E6E6E6", color: current || done ? "#fff" : E.muted, fontFamily: fontFamily(E.titleFont), fontSize: fs * 0.75,
                transform: `scale(${current ? 1 + 0.12 * Math.sin(clamp((v.t - p.at) / 0.3) * Math.PI) : 1})` }}>{i + 1}</div>
              <div style={{ fontFamily: fontFamily(E.font), fontSize: fs, color: E.text, lineHeight: 1.1, textDecoration: done ? "line-through" : undefined,
                textDecorationColor: E.accent, textDecorationThickness: 4 }}>{p.text}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
export const stepsSounds = (c: Layer): SfxPlan[] => {
  const steps = Array.isArray(c.steps) ? c.steps : [];
  return [{ file: "pop.wav", at: c.from, vol: 0.4 }, ...steps.map((p, i) => {
    const at = typeof (p as { at?: number })?.at === "number" ? (p as { at: number }).at : c.from + 0.5 + (i * (c.to - c.from - 1)) / Math.max(1, steps.length);
    return { file: "tick.wav", at, vol: 0.5 };
  })];
};

// =====================================================================
// 2. COMPARE: two columns (them vs us, option A vs B)
// =====================================================================
export const Compare: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const leftCol = (layer.left ?? {}) as { title?: string; points?: unknown };
  const rightCol = (layer.right ?? {}) as { title?: string; points?: unknown };
  const pl = list(leftCol.points), pr = list(rightCol.points);
  const rows = Math.max(pl.length, pr.length);
  const winner = layer.winner === "left" ? "left" : layer.winner === "none" ? "" : "right";
  const step = Math.min(0.6, Math.max(0.25, (v.L - 1.4) / Math.max(1, rows)));
  const fs = 32, row = 74, CH = 120 + rows * row + 40;
  const z = place(layer, ctx, CH, W, H, { width: Math.min(W - 100, 980) });
  const CW = z.width, top = z.top;
  const col = (title: string, points: string[], side: "left" | "right") => {
    const wins = winner === side, other = winner && !wins;
    return (
      <div style={{ flex: 1, padding: "0 10px" }}>
        <div style={{ textAlign: "center", padding: "12px 0", borderRadius: 16, background: wins ? E.accent : "#ECECEC", color: wins ? "#fff" : E.text,
          fontFamily: fontFamily(E.titleFont), fontSize: 36, marginBottom: 18 }}>{title}</div>
        {Array.from({ length: rows }).map((_, i) => {
          const a = clamp((v.s - 0.5 - i * step) / 0.3);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, height: row, opacity: eOut(a), transform: `translateY(${(1 - eOut(a)) * 16}px)` }}>
              {points[i] ? (wins || !winner ? <Check color="#22C55E" t={a} size={38} /> : other ? <Cross color="#EF4444" size={38} /> : null) : null}
              <div style={{ fontFamily: fontFamily(E.font), fontSize: fs, color: E.text, lineHeight: 1.08, opacity: other ? 0.7 : 1 }}>{points[i] ?? ""}</div>
            </div>
          );
        })}
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: z.left, top, width: CW, opacity: clamp(v.enter * 3) * (1 - v.exit), transformOrigin: "0 0", transform: `scale(${z.scale}) translateY(${(1 - v.enter) * 70}px)` }}>
      <div style={{ ...card(E.bg), padding: "26px 18px", display: "flex", position: "relative" }}>
        {col(txt(leftCol.title, "Ellos"), pl, "left")}
        <div style={{ width: 3, background: "#EEE", margin: "70px 4px 10px" }} />
        {col(txt(rightCol.title, "Nosotros"), pr, "right")}
        <div style={{ position: "absolute", left: "50%", top: 18, transform: `translateX(-50%) scale(${nn(eBack(clamp((v.s - 0.25) / 0.35), 2))})`,
          width: 76, height: 76, borderRadius: 99, background: E.sticker, color: E.stickerText, display: "flex", alignItems: "center", justifyContent: "center",
          fontFamily: fontFamily(E.titleFont), fontSize: 30, border: "5px solid #fff", boxShadow: "0 8px 18px rgba(0,0,0,.25)" }}>VS</div>
      </div>
    </div>
  );
};
export const compareSounds = (c: Layer): SfxPlan[] => [{ file: "pop.wav", at: c.from, vol: 0.45 }, { file: "stamp.wav", at: c.from + 0.28, vol: 0.4 }];

// =====================================================================
// 3. PRODUCT CARD: product or outfit card with a line pointing at the product
// =====================================================================
export const ProductCard: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const title = txt(layer.title), details = list(layer.details), price = txt(layer.price);
  const CW = 470, CH = 80 + (title.length > 20 ? 92 : 50) + details.length * 52 + (price ? 80 : 0);
  const point = layer.point as { x?: number; y?: number } | undefined;
  const px = point && typeof point.x === "number" ? point.x * W : null, py = point && typeof point.y === "number" ? point.y * H : null;
  let left: number, top: number;
  if (px !== null && py !== null) {
    left = px > W / 2 ? Math.max(40, px - CW - 120) : Math.min(W - CW - 40, px + 120);
    top = clamp(py - CH / 2 - 120, H * 0.07, H * 0.86 - CH);
  } else {
    const c = faceBetween(ctx.faces, layer.from, layer.to);
    left = (c.x + c.w / 2) > 0.55 ? 50 : W - CW - 50;
    top = placeY(layer, ctx, CH, H);
  }
  const line = eOut(clamp((v.s - 0.15) / 0.4));
  const ex = px !== null ? (px > W / 2 ? left + CW : left) : 0, ey = top + 60;
  return (
    <AbsoluteFill style={{ opacity: 1 - v.exit, pointerEvents: "none" }}>
      {px !== null && py !== null ? (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <circle cx={px} cy={py} r={14 + 10 * ((v.s * 1.5) % 1)} fill="none" stroke="#fff" strokeWidth={3} opacity={1 - ((v.s * 1.5) % 1)} />
          <circle cx={px} cy={py} r={11} fill="#fff" stroke={E.accent} strokeWidth={5} />
          <path d={`M ${px} ${py} L ${lerp(px, ex, 0.5)} ${ey} L ${ex} ${ey}`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round"
            pathLength={1} strokeDasharray={`${line} 1`} style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,.4))" }} />
        </svg>
      ) : null}
      <div style={{ position: "absolute", left, top, width: CW, opacity: clamp((v.s - 0.35) / 0.15), transform: `scale(${nn(lerp(0.9, 1, eBack(clamp((v.s - 0.35) / 0.4))))})`,
        transformOrigin: px !== null && px > W / 2 ? "100% 20%" : "0% 20%" }}>
        <div style={{ ...card(E.bg), padding: "28px 32px" }}>
          <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: 42, color: E.text, lineHeight: 1.05, letterSpacing: "-0.02em" }}>{title}</div>
          <div style={{ height: 4, width: 70, background: E.accent, borderRadius: 4, margin: "14px 0 10px" }} />
          {details.map((d, i) => {
            const a = eOut(clamp((v.s - 0.6 - i * 0.15) / 0.3));
            return <div key={i} style={{ fontFamily: fontFamily(E.font), fontSize: 30, color: E.text, opacity: 0.85 * a, lineHeight: "52px", transform: `translateX(${(1 - a) * 14}px)` }}>· {d}</div>;
          })}
          {price ? (
            <div style={{ display: "inline-block", marginTop: 14, padding: "10px 22px", borderRadius: 14, background: E.text, color: E.bg,
              fontFamily: fontFamily(E.titleFont), fontSize: 40, transform: `scale(${nn(eBack(clamp((v.s - 0.6 - details.length * 0.15) / 0.35)))})`, transformOrigin: "left center" }}>{price}</div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};
export const cardSounds = (c: Layer): SfxPlan[] => [{ file: "whoosh.wav", at: c.from + 0.1, vol: 0.25 }, { file: "pop.wav", at: c.from + 0.35, vol: 0.45 }];

// =====================================================================
// 4. CTA BUTTON: pulsing call-to-action button with a finger tap.
//    kind "whatsapp" (green chat button + number), "link" (link/arrow icon + url) or "phone" (call icon + number)
// =====================================================================
type CtaKind = "whatsapp" | "link" | "phone";
const ctaKind = (layer: Layer): CtaKind => {
  if (layer.kind === "whatsapp" || layer.kind === "link" || layer.kind === "phone") return layer.kind;
  return txt(layer.url) && !txt(layer.number) ? "link" : "whatsapp";
};
const CTA_DEFAULT_TEXT: Record<CtaKind, string> = { whatsapp: "Escríbenos por WhatsApp", link: "Visita el enlace", phone: "Llámanos" };
const CtaIcon: React.FC<{ kind: CtaKind; color: string }> = ({ kind, color }) => (
  <svg width={96} height={96} viewBox="0 0 96 96" style={{ flex: "none" }}>
    <circle cx="48" cy="48" r="48" fill="#fff" />
    {kind === "whatsapp" ? (
      <>
        {/* generic chat icon */}
        <path d="M26 30 h44 a8 8 0 0 1 8 8 v20 a8 8 0 0 1 -8 8 h-24 l-14 12 v-12 h-6 a8 8 0 0 1 -8 -8 v-20 a8 8 0 0 1 8 -8z" fill={color} />
        <circle cx="36" cy="48" r="4.5" fill="#fff" /><circle cx="48" cy="48" r="4.5" fill="#fff" /><circle cx="60" cy="48" r="4.5" fill="#fff" />
      </>
    ) : kind === "phone" ? (
      // phone handset
      <g transform="translate(22 22) scale(2.2)">
        <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" fill={color} />
      </g>
    ) : (
      // link: box with an arrow going out
      <g fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
        <path d="M44 28 h-10 a6 6 0 0 0 -6 6 v28 a6 6 0 0 0 6 6 h28 a6 6 0 0 0 6 -6 v-10" />
        <path d="M46 50 L70 26 M54 26 h16 v16" />
      </g>
    )}
  </svg>
);
export const CtaButton: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const kind = ctaKind(layer);
  const color = txt(layer.color, kind === "whatsapp" ? "#25D366" : kind === "phone" ? "#0A84FF" : E.accent);
  const text = txt(layer.text, CTA_DEFAULT_TEXT[kind]);
  // second line: the number (whatsapp, phone) or the url without protocol (link); the subtext replaces the url in "link"
  const url = txt(layer.url).replace(/^https?:\/\//i, "").replace(/\/$/, "");
  const second = kind === "link" ? txt(layer.subtext, url) : txt(layer.number);
  const sub = kind === "link" ? "" : txt(layer.subtext);
  const CH = 150 + (second ? 60 : 0) + (sub ? 50 : 0);
  const z = place(layer, ctx, CH, W, H, { width: Math.min(W - 160, 900), minTop: H >= W * 1.3 ? H * 0.62 : undefined, prefer: "below" });
  const CW = z.width, top = z.top;
  const tap = Math.min(v.L - 0.6, 1.2);
  const tq = clamp((v.s - tap) / 0.45);
  const press = v.s > tap && v.s < tap + 0.18 ? 0.95 : 1;
  const pulse = (v.s * 1.1) % 1;
  return (
    <div style={{ position: "absolute", left: z.left, top, width: CW, opacity: clamp(v.enter * 3) * (1 - v.exit),
      transformOrigin: "0 0", transform: `scale(${z.scale}) translateY(${(1 - v.enter) * 80}px) scale(${nn(lerp(0.85, 1, v.enter) * press)})` }}>
      <div style={{ position: "absolute", inset: -10 - pulse * 26, borderRadius: 60, border: `4px solid ${color}`, opacity: 0.6 * (1 - pulse) }} />
      <div style={{ ...card(color), borderRadius: 48, padding: "28px 36px", display: "flex", alignItems: "center", gap: 26 }}>
        <CtaIcon kind={kind} color={color} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: text.length > 24 ? 40 : 46, color: "#fff", lineHeight: 1.05, letterSpacing: "-0.02em" }}>{text}</div>
          {second ? <div style={{ fontFamily: fontFamily(E.font), fontSize: kind === "link" && second.length > 26 ? 30 : 36, color: "#fff", opacity: 0.95, marginTop: 8,
            letterSpacing: "0.02em", overflowWrap: "anywhere" }}>{second}</div> : null}
          {sub ? <div style={{ fontFamily: fontFamily(E.font), fontSize: 28, color: "#fff", opacity: 0.85, marginTop: 6 }}>{sub}</div> : null}
        </div>
      </div>
      {/* finger tap */}
      {v.s > tap ? (
        <div style={{ position: "absolute", left: CW * 0.72, top: CH * 0.45, width: 70, height: 70, marginLeft: -35, marginTop: -35, borderRadius: 99,
          background: "rgba(255,255,255,.55)", transform: `scale(${0.4 + tq * 1.4})`, opacity: 1 - tq }} />
      ) : null}
    </div>
  );
};
export const ctaSounds = (c: Layer): SfxPlan[] => [{ file: "pop.wav", at: c.from, vol: 0.5 }, { file: "tick.wav", at: c.from + Math.min(c.to - c.from - 0.6, 1.2), vol: 0.7 }];

// =====================================================================
// 5. LOCATION: illustrated mini map with pin, name, address and hours
// =====================================================================
export const Location: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const name = txt(layer.name), address = txt(layer.address), hours = txt(layer.hours);
  const MAP = 230, CH = MAP + 60 + (name ? 56 : 0) + (address ? 46 : 0) + (hours ? 64 : 0);
  const z = place(layer, ctx, CH, W, H, { width: Math.min(W - 160, 900) });
  const CW = z.width, top = z.top;
  const route = eInOut(clamp((v.s - 0.3) / 0.8));
  const pin = eBack(clamp((v.s - 0.9) / 0.4), 2);
  const mw = CW - 40;
  return (
    <div style={{ position: "absolute", left: z.left, top, width: CW, opacity: clamp(v.enter * 3) * (1 - v.exit), transformOrigin: "0 0", transform: `scale(${z.scale}) translateY(${(1 - v.enter) * 70}px) scale(${nn(lerp(0.92, 1, v.enter))})` }}>
      <div style={{ ...card(E.bg), padding: 20 }}>
        <svg width={mw} height={MAP} style={{ display: "block", borderRadius: 20, background: "#EEF1EC" }}>
          {/* illustrated blocks and streets */}
          {[0, 1, 2, 3, 4, 5].map((i) => [0, 1, 2].map((j) => (
            <rect key={`${i}-${j}`} x={14 + i * (mw / 6)} y={14 + j * 74} width={mw / 6 - 22} height={56} rx={8} fill={(i + j) % 4 === 0 ? "#D9EBD3" : "#E2E5DF"} />
          )))}
          <path d={`M 30 ${MAP - 20} C ${mw * 0.3} ${MAP - 30}, ${mw * 0.35} 60, ${mw * 0.62} 92`} fill="none" stroke={E.accent} strokeWidth={8}
            strokeLinecap="round" strokeDasharray="1 0" pathLength={1} style={{ strokeDasharray: `${route} 1` }} />
          <circle cx={30} cy={MAP - 20} r={10} fill="#fff" stroke={E.text} strokeWidth={4} />
          <g transform={`translate(${mw * 0.62} ${92}) scale(${nn(pin)}) translate(0 ${(1 - clamp(pin)) * -40})`}>
            <ellipse cx={0} cy={4} rx={16} ry={6} fill="rgba(0,0,0,.2)" />
            <path d="M0 0 C -26 -30 -26 -62 0 -62 C 26 -62 26 -30 0 0 Z" fill={E.accent} />
            <circle cx={0} cy={-40} r={10} fill="#fff" />
          </g>
        </svg>
        <div style={{ padding: "18px 14px 6px" }}>
          {name ? <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: 44, color: E.text, letterSpacing: "-0.02em", lineHeight: 1.1 }}>{name}</div> : null}
          {address ? <div style={{ fontFamily: fontFamily(E.font), fontSize: 30, color: E.text, opacity: 0.75, marginTop: 8 }}>{address}</div> : null}
          {hours ? (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginTop: 14, padding: "8px 18px", borderRadius: 999, background: "#E8F8EE", color: "#15803D",
              fontFamily: fontFamily(E.font), fontSize: 28, opacity: eOut(clamp((v.s - 1.2) / 0.3)) }}>
              <span style={{ width: 12, height: 12, borderRadius: 99, background: "#22C55E", display: "inline-block" }} />{hours}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
export const locationSounds = (c: Layer): SfxPlan[] => [{ file: "pop.wav", at: c.from, vol: 0.4 }, { file: "stamp.wav", at: c.from + 0.95, vol: 0.45 }];

// =====================================================================
// 6. BEFORE / AFTER: split screen with a sliding bar
// =====================================================================
const Media: React.FC<{ source: string | number; ctx: Ctx; from: number; still: boolean }> = ({ source, ctx, from, still }) => {
  const { fps, width: W, height: H } = useVideoConfig();
  const style: React.CSSProperties = { position: "absolute", width: W, height: H, objectFit: "cover" };
  if (typeof source === "string") {
    const isVideo = /\.(mp4|mov|webm|m4v)$/i.test(source);
    if (!isVideo) return <Img src={staticFile(source)} style={style} />;
    const v = <OffthreadVideo src={staticFile(source)} muted style={style} />;
    return <Sequence from={Math.round(from * fps)} layout="none">{still ? <Freeze frame={0}>{v}</Freeze> : v}</Sequence>;
  }
  // one instant of the same video
  const v = <OffthreadVideo src={staticFile(ctx.video ?? "")} muted trimBefore={Math.max(0, Math.round(source * fps))} style={style} />;
  return <Sequence from={Math.round(from * fps)} layout="none">{still ? <Freeze frame={0}>{v}</Freeze> : v}</Sequence>;
};
export const BeforeAfter: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const srcBefore = (typeof layer.before_file === "string" ? layer.before_file : num(layer.before_at, 0)) as string | number;
  const srcAfter = (typeof layer.after_file === "string" ? layer.after_file : num(layer.after_at, layer.from)) as string | number;
  const still = layer.static !== false;
  const horizontal = layer.split === "horizontal";
  const [lBefore, lAfter] = Array.isArray(layer.labels) ? [txt(layer.labels[0], "ANTES"), txt(layer.labels[1], "DESPUÉS")] : ["ANTES", "DESPUÉS"];
  // bar: appears at the edge, sweeps almost to the other side and settles in the middle
  const s = v.s;
  const pos = s < 0.35 ? 1 : s < 1.3 ? lerp(1, 0.12, eInOut((s - 0.35) / 0.95)) : s < 2.1 ? lerp(0.12, 0.5, eInOut((s - 1.3) / 0.8)) : 0.5;
  const fade = clamp(s / 0.25) * (1 - v.exit);
  const clip = horizontal ? `inset(0 0 ${(1 - pos) * 100}% 0)` : `inset(0 ${(1 - pos) * 100}% 0 0)`;
  const lx = horizontal ? 0 : pos * W, ly = horizontal ? pos * H : 0;
  const pill = (t: string, bg: string, color: string, st: React.CSSProperties) => (
    <div style={{ position: "absolute", padding: "12px 26px", borderRadius: 999, background: bg, color, fontFamily: fontFamily(E.titleFont), fontSize: 40,
      letterSpacing: "0.04em", boxShadow: "0 10px 24px rgba(0,0,0,.3)", ...st }}>{t}</div>
  );
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <AbsoluteFill><Media source={srcAfter} ctx={ctx} from={layer.from} still={still} /></AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clip }}><Media source={srcBefore} ctx={ctx} from={layer.from} still={still} /></AbsoluteFill>
      <div style={horizontal ? { position: "absolute", left: 0, right: 0, top: ly - 3, height: 6, background: "#fff" } : { position: "absolute", top: 0, bottom: 0, left: lx - 3, width: 6, background: "#fff" }} />
      <div style={{ position: "absolute", left: (horizontal ? W / 2 : lx) - 44, top: (horizontal ? ly : H * 0.5) - 44, width: 88, height: 88, borderRadius: 99, background: "#fff",
        boxShadow: "0 8px 22px rgba(0,0,0,.35)", display: "flex", alignItems: "center", justifyContent: "center", color: E.text, fontFamily: fontFamily(E.titleFont), fontSize: 34,
        transform: horizontal ? "rotate(90deg)" : undefined }}>‹ ›</div>
      {pill(lBefore, E.text, E.bg, horizontal ? { left: 50, top: 150 } : { left: 50, top: 150, opacity: clamp(pos * 3 - 0.3) })}
      {pill(lAfter, E.accent, "#fff", horizontal ? { left: 50, top: H / 2 + 50 } : { right: 50, top: 150, opacity: clamp((1 - pos) * 3 - 0.3) })}
    </AbsoluteFill>
  );
};
export const beforeAfterSounds = (c: Layer): SfxPlan[] => [{ file: "whoosh.wav", at: c.from + 0.35, vol: 0.35 }, { file: "whoosh.wav", at: c.from + 1.3, vol: 0.25 }];
