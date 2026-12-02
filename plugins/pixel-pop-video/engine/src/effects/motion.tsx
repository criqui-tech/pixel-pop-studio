// Motion graphics: data-chart, logo-sting, tier-list, ui-mockup and glass-widgets.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Ctx, Layer, SfxPlan, clamp, eBack, eIn, eInOut, eOut, faceBetween, finalStyle, fontFamily, lerp, nn, num } from "../lib/base";
import { place } from "../lib/placement";

const txt = (v: unknown, d = "") => (typeof v === "string" ? v : typeof v === "number" ? String(v) : d);
const useLife = (layer: Layer) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps, s = t - layer.from, L = layer.to - layer.from;
  return { f, t, s, L, inside: s >= -0.02 && s <= L + 0.02, enter: eBack(clamp(s / 0.42), 1.5), exit: eIn(clamp((s - (L - 0.3)) / 0.3)) };
};
const shadow = "0 24px 56px rgba(0,0,0,.33), 0 4px 12px rgba(0,0,0,.15)";
// Where a card goes in any format without covering the face (see lib/placement.ts).
const spot = (layer: Layer, ctx: Ctx, CH: number, W: number, H: number) => {
  const z = place(layer, ctx, CH, W, H, { width: W <= H ? W - 120 : 860 });
  return { left: z.left, width: z.width, top: z.top, scale: z.scale };
};
const fmt = (n: number, dec: number) => {
  const [e, f] = n.toFixed(dec).split(".");
  return (e.length > 3 ? e.replace(/\B(?=(\d{3})+(?!\d))/g, ".") : e) + (f ? "," + f : "");
};

// =====================================================================
// DATA CHART: bars, line or donut with real values
// =====================================================================
type Datum = { label: string; value: number };
export const DataChart: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const data = ((Array.isArray(layer.data) ? layer.data : []) as Datum[]).map((d) => ({ label: txt(d.label), value: num(d.value, 0) }));
  if (!data.length) return null;
  const type = txt(layer.type, "bars");
  const title = txt(layer.title), pre = txt(layer.prefix), suf = txt(layer.suffix);
  const dec = Math.round(num(layer.decimals, 0));
  const hi = typeof layer.highlight === "number" ? layer.highlight : data.reduce((bi, d, i, a) => (d.value > a[bi].value ? i : bi), 0);
  const AH = type === "donut" ? 380 : 420, CH = AH + (title ? 90 : 0) + 110;
  const { left: LX, width: CW, top, scale: SC } = spot(layer, ctx, CH, W, H);
  const max = Math.max(...data.map((d) => d.value), 1);
  const start = 0.35, dur = Math.min(1.6, v.L * 0.45);
  const grow = (i: number) => eOut(clamp((v.s - start - i * 0.12) / dur));
  const grey = "rgba(0,0,0,.12)";
  let chart: React.ReactNode = null;
  const aw = CW - 80;
  if (type === "line") {
    const pts = data.map((d, i) => ({ x: 70 + (i * (aw - 140)) / Math.max(1, data.length - 1), y: AH - 70 - (d.value / max) * (AH - 130) }));
    const path = pts.map((p, i) => `${i ? "L" : "M"} ${p.x} ${p.y}`).join(" ");
    const stroke = eInOut(clamp((v.s - start) / dur));
    chart = (
      <svg width={aw} height={AH}>
        {[0, 1, 2, 3].map((k) => <line key={k} x1={0} x2={aw} y1={60 + k * ((AH - 130) / 3)} y2={60 + k * ((AH - 130) / 3)} stroke={grey} strokeWidth={2} />)}
        <path d={`${path} L ${pts[pts.length - 1].x} ${AH - 70} L ${pts[0].x} ${AH - 70} Z`} fill={E.accent} opacity={0.12 * stroke} />
        <path d={path} fill="none" stroke={E.accent} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${stroke} 1`} />
        {pts.map((p, i) => {
          const a = eBack(clamp((v.s - start - (i / Math.max(1, pts.length - 1)) * dur) / 0.3), 2.2);
          return (
            <g key={i} opacity={clamp(a)}>
              <circle cx={p.x} cy={p.y} r={i === hi ? 14 : 10} fill="#fff" stroke={E.accent} strokeWidth={6} transform={`translate(${p.x} ${p.y}) scale(${nn(a)}) translate(${-p.x} ${-p.y})`} />
              <text x={p.x} y={p.y - 26} textAnchor="middle" fontFamily={fontFamily(E.titleFont)} fontSize={i === hi ? 38 : 30} fill={E.text}>{pre + fmt(data[i].value, dec) + suf}</text>
              <text x={p.x} y={AH - 26} textAnchor="middle" fontFamily={fontFamily(E.font)} fontSize={26} fill={E.muted}>{data[i].label}</text>
            </g>
          );
        })}
      </svg>
    );
  } else if (type === "donut") {
    const total = data.reduce((n, d) => n + d.value, 0) || 1;
    const R = 150, cx = 190, cy = AH / 2, progress = eInOut(clamp((v.s - start) / dur));
    const tones = [E.accent, E.text, E.sticker, "#60A5FA", "#34D399", "#A78BFA", "#F472B6"];
    let acc = 0;
    chart = (
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <svg width={380} height={AH}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={grey} strokeWidth={56} />
          {data.map((d, i) => {
            const fr = d.value / total, ini = acc; acc += fr;
            const visible = clamp((progress - ini) / fr);
            return <circle key={i} cx={cx} cy={cy} r={R} fill="none" stroke={tones[i % tones.length]} strokeWidth={i === hi ? 64 : 56}
              pathLength={1} strokeDasharray={`${fr * visible} 1`} strokeDashoffset={-ini} transform={`rotate(-90 ${cx} ${cy})`} />;
          })}
          <text x={cx} y={cy + 16} textAnchor="middle" fontFamily={fontFamily(E.titleFont)} fontSize={52} fill={E.text}>{Math.round((data[hi].value / total) * 100 * progress)}%</text>
        </svg>
        <div>
          {data.map((d, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18, opacity: eOut(clamp((v.s - start - i * 0.15) / 0.3)) }}>
              <div style={{ width: 26, height: 26, borderRadius: 8, background: tones[i % tones.length] }} />
              <div style={{ fontFamily: fontFamily(i === hi ? E.titleFont : E.font), fontSize: 32, color: E.text }}>{d.label}</div>
            </div>
          ))}
        </div>
      </div>
    );
  } else {
    const n = data.length, gap = 26, bw = Math.min(150, (aw - gap * (n - 1)) / n);
    chart = (
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap, height: AH }}>
        {data.map((d, i) => {
          const k = grow(i), height = (d.value / max) * (AH - 140) * k;
          return (
            <div key={i} style={{ width: bw, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: i === hi ? 40 : 32, color: E.text, marginBottom: 10, opacity: clamp(k * 3) }}>{pre + fmt(d.value * k, dec) + suf}</div>
              <div style={{ width: "100%", height, borderRadius: "16px 16px 6px 6px", background: i === hi ? E.accent : "rgba(0,0,0,.18)" }} />
              <div style={{ fontFamily: fontFamily(E.font), fontSize: 26, color: E.muted, marginTop: 12, height: 34, whiteSpace: "nowrap" }}>{d.label}</div>
            </div>
          );
        })}
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", left: LX, top, width: CW, opacity: clamp(v.enter * 3) * (1 - v.exit), transformOrigin: "0 0", transform: `scale(${SC}) translateY(${(1 - v.enter) * 70}px) scale(${nn(lerp(0.94, 1, v.enter))})` }}>
      <div style={{ background: E.bg, borderRadius: 34, padding: "30px 40px", boxShadow: shadow }}>
        {title ? <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: 46, color: E.text, letterSpacing: "-0.02em", marginBottom: 14 }}>{title}</div> : null}
        {chart}
        {txt(layer.source) ? <div style={{ fontFamily: fontFamily(E.font), fontSize: 22, color: E.muted, marginTop: 6 }}>Fuente: {txt(layer.source)}</div> : null}
      </div>
    </div>
  );
};
export const chartSounds = (c: Layer): SfxPlan[] => [{ file: "pop.wav", at: c.from, vol: 0.4 }, { file: "whoosh.wav", at: c.from + 0.35, vol: 0.25 },
  { file: "ding.wav", at: c.from + 0.35 + Math.min(1.6, (c.to - c.from) * 0.45), vol: 0.3 }];

// =====================================================================
// LOGO STING: animated logo entrance (fullscreen or corner)
// =====================================================================
export const LogoSting: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const logo = typeof layer.logo_file === "string" ? layer.logo_file : null;
  const text = txt(layer.text);
  const style = txt(layer.style, "pop");
  const corner = layer.position === "corner";
  const background = txt(layer.background, E.text);
  const L = v.L, s = v.s;
  const out = eIn(clamp((s - (L - 0.4)) / 0.4));
  const mark = (size: number, extra: React.CSSProperties = {}) => logo
    ? <Img src={staticFile(logo)} style={{ width: size, height: size, objectFit: "contain", ...extra }} />
    : <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: size * 0.32, color: corner ? E.text : E.bg, ...extra }}>{text || "LOGO"}</div>;
  if (corner) {
    const a = eBack(clamp(s / 0.45), 2);
    return (
      <div style={{ position: "absolute", right: 60, top: 150, opacity: 1 - out, transform: `scale(${nn(nn(a) * lerp(1, 0.7, out))})`, transformOrigin: "right top" }}>
        <div style={{ background: E.bg, borderRadius: 26, padding: 18, boxShadow: shadow }}>{mark(150)}</div>
      </div>
    );
  }
  // fullscreen: colored background that enters as a circle, logo, shine and an exit that reveals the video
  const circle = eInOut(clamp(s / 0.45));
  const radius = Math.hypot(W, H) * (circle * (1 - out));
  const a = style === "reveal" ? eOut(clamp((s - 0.35) / 0.6)) : eBack(clamp((s - 0.3) / 0.5), 2.4);
  const shine = clamp((s - 0.8) / 0.6);
  const ring = clamp((s - 0.45) / 0.7);
  const size = Math.min(W * 0.5, 520);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background, clipPath: `circle(${radius}px at 50% 50%)` }} />
      <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: 1 - out }}>
        <div style={{ position: "absolute", width: size * 1.4, height: size * 1.4, borderRadius: 999, border: `6px solid ${E.accent}`, opacity: (1 - ring) * clamp(ring * 5),
          transform: `scale(${0.6 + ring * 0.8})` }} />
        <div style={{ position: "relative", overflow: "hidden", transform: style === "reveal" ? undefined : `scale(${nn(a)})`,
          clipPath: style === "reveal" ? `inset(0 ${(1 - a) * 100}% 0 0)` : undefined }}>
          {mark(size)}
          <div style={{ position: "absolute", top: -50, bottom: -50, width: 90, left: lerp(-140, size + 60, shine), opacity: shine > 0 && shine < 1 ? 0.8 : 0,
            background: "linear-gradient(90deg, transparent, rgba(255,255,255,.9), transparent)", transform: "rotate(18deg)" }} />
        </div>
        {text && logo ? (
          <div style={{ marginTop: 34, fontFamily: fontFamily(E.font), fontSize: 44, color: E.bg, letterSpacing: "0.06em",
            opacity: eOut(clamp((s - 0.7) / 0.4)), transform: `translateY(${(1 - eOut(clamp((s - 0.7) / 0.4))) * 20}px)` }}>{text}</div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const logoSounds = (c: Layer): SfxPlan[] => c.position === "corner" ? [{ file: "pop.wav", at: c.from, vol: 0.4 }]
  : [{ file: "whoosh.wav", at: c.from, vol: 0.4 }, { file: "stamp.wav", at: c.from + 0.32, vol: 0.5 }, { file: "ding.wav", at: c.from + 0.8, vol: 0.3 }];

// =====================================================================
// TIER LIST: S/A/B/C board where each item drops in when it is named
// =====================================================================
type Item = { text: string; tier: string; at?: number };
export const TierList: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H, fps } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const COL: Record<string, string> = { S: "#FF4D4D", A: "#FF9F43", B: "#FFD43B", C: "#7ED957", D: "#4FC3F7", F: "#B39DDB" };
  const tiers = ((Array.isArray(layer.tiers) ? layer.tiers : ["S", "A", "B", "C"]) as (string | { label: string; color?: string })[])
    .map((x, i) => typeof x === "string" ? { label: x, color: COL[x.toUpperCase()] ?? Object.values(COL)[i % 6] } : { label: x.label, color: x.color ?? COL[x.label.toUpperCase()] ?? Object.values(COL)[i % 6] });
  const items = ((Array.isArray(layer.items) ? layer.items : []) as Item[]).map((it, i, arr) => ({
    text: txt(it.text), tier: txt(it.tier).toUpperCase(),
    at: typeof it.at === "number" ? it.at : layer.from + 0.8 + (i * (layer.to - layer.from - 1.6)) / Math.max(1, arr.length),
  }));
  const title = txt(layer.title);
  const opaque = layer.background === "opaque";
  const zoneTop = H * (opaque ? 0.5 : 0.5), zoneH = H * (opaque ? 0.5 : 0.36);
  const pad = 26, gap = 10, tit = title ? 86 : 0, rows = tiers.length;
  const rowH = Math.min(150, (zoneH - pad * 2 - tit - gap * (rows - 1)) / rows);
  const LBL = Math.round(rowH * 0.95);
  const perRow = Math.max(1, ...tiers.map((tr) => items.filter((i) => i.tier === tr.label.toUpperCase()).length));
  const lane = W - pad * 2 - LBL - 12;
  const chipW = Math.min(240, (lane - 16 - (perRow - 1) * 10) / perRow);
  const boardH = tit + rows * rowH + (rows - 1) * gap + pad * 2;
  const enter = eOut(clamp(v.s / 0.45)), exit = eIn(clamp((v.s - (v.L - 0.45)) / 0.45));
  return (
    <div style={{ position: "absolute", left: 0, top: opaque ? zoneTop : zoneTop + (zoneH - boardH) / 2, width: W, height: opaque ? H - zoneTop : boardH,
      transform: `translateY(${(1 - enter) * 1000 + exit * 1100}px)` }}>
      <div style={{ position: "absolute", inset: opaque ? 0 : `0 ${pad - 12}px`, top: tit, borderRadius: opaque ? 0 : 30, background: opaque ? "#141414" : "rgba(20,20,20,.86)", boxShadow: shadow }} />
      {title ? <div style={{ position: "absolute", left: pad, top: 0, padding: "12px 26px", borderRadius: 999, background: "#141414", color: "#fff",
        fontFamily: fontFamily(E.titleFont), fontSize: 36, letterSpacing: "0.03em", whiteSpace: "nowrap" }}>{title}</div> : null}
      {tiers.map((tr, r) => {
        const k = eBack(clamp((v.s - 0.15 - r * 0.06) / 0.4));
        const y = tit + pad + r * (rowH + gap);
        return (
          <React.Fragment key={r}>
            <div style={{ position: "absolute", left: pad, top: y, width: LBL, height: rowH, borderRadius: 20, background: tr.color, color: "#141414",
              display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fontFamily(E.titleFont), fontSize: rowH * 0.55, transform: `scale(${nn(k)})` }}>{tr.label}</div>
            <div style={{ position: "absolute", left: pad + LBL + 12, top: y, width: lane, height: rowH, borderRadius: 20, background: "rgba(255,255,255,.07)", opacity: clamp(k) }} />
          </React.Fragment>
        );
      })}
      {items.map((it, n) => {
        const r = tiers.findIndex((tr) => tr.label.toUpperCase() === it.tier);
        const c0 = it.at - 6 / fps;
        if (r < 0 || v.t < c0) return null;
        const col = items.filter((o) => o.tier === it.tier).indexOf(it);
        const p = clamp((v.t - c0) / (10 / fps));
        const x = pad + LBL + 20 + col * (chipW + 10), y = tit + pad + r * (rowH + gap) + rowH * 0.12;
        const hl = v.t >= it.at + 4 / fps ? clamp(1 - (v.t - it.at - 4 / fps) / (8 / fps)) : 0;
        const fs = Math.min(36, ((chipW - 26) / Math.max(4, it.text.length)) * 1.75);
        return (
          <div key={n} style={{ position: "absolute", left: x, top: y, width: chipW, height: rowH * 0.76, borderRadius: 16, background: "#fff", color: "#141414",
            display: "flex", alignItems: "center", justifyContent: "center", padding: "0 10px", boxSizing: "border-box", textAlign: "center",
            fontFamily: fontFamily(E.titleFont), fontSize: fs, lineHeight: 1.05,
            transform: `translateY(${lerp(-1000 - r * 140, 0, eBack(p))}px) rotate(${lerp(-20, col % 2 ? 2 : -2, eOut(p))}deg) scale(${nn(lerp(1.3, 1, eOut(p)))})`,
            boxShadow: `0 12px 22px rgba(0,0,0,.35), 0 0 0 ${6 * hl}px ${E.accent}` }}>{it.text}</div>
        );
      })}
    </div>
  );
};
export const tierSounds = (c: Layer): SfxPlan[] => {
  const items = (Array.isArray(c.items) ? c.items : []) as Item[];
  return [{ file: "whoosh.wav", at: c.from, vol: 0.35 }, ...items.map((it, i) => ({
    file: "pop.wav", vol: 0.5, at: (typeof it.at === "number" ? it.at : c.from + 0.8 + (i * (c.to - c.from - 1.6)) / Math.max(1, items.length)) - 0.05,
  }))];
};

// =====================================================================
// UI MOCKUP: chat, notifications or AI prompt (generic)
// =====================================================================
type Msg = { sender?: string; text: string; at?: number };
type Notif = { app?: string; title?: string; text: string; at?: number };
export const UiMockup: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const type = txt(layer.type, "chat");
  const timeOf = (i: number, n: number, at?: number) => (typeof at === "number" ? at : layer.from + 0.4 + (i * (layer.to - layer.from - 1.2)) / Math.max(1, n));

  if (type === "notification") {
    const ns = (Array.isArray(layer.notifications) ? layer.notifications : []) as Notif[];
    const visible = ns.map((n, i) => ({ ...n, at: timeOf(i, ns.length, n.at) })).filter((n) => v.t >= n.at - 0.05);
    // in vertical they drop at the top (like on a phone); in other formats they go where they don't cover the face
    const zn = W <= H * 0.7 ? null : place(layer, ctx, Math.max(1, ns.length) * 150, W, H, { width: 820 });
    return (
      <div style={{ position: "absolute", ...(zn ? { left: zn.left, top: zn.top, width: zn.width, transformOrigin: "0 0", transform: `scale(${zn.scale})` } : { left: 40, right: 40, top: 120 }), opacity: 1 - v.exit }}>
        {visible.slice().reverse().map((n, k) => {
          const a = eBack(clamp((v.t - n.at) / 0.4), 1.4);
          return (
            <div key={n.text + k} style={{ marginBottom: 16, borderRadius: 34, padding: "22px 26px", background: "rgba(245,245,247,.86)", backdropFilter: "blur(24px)",
              boxShadow: "0 16px 40px rgba(0,0,0,.25)", display: "flex", gap: 20, alignItems: "center",
              transform: `translateY(${(1 - a) * -160}px) scale(${nn(lerp(0.9, 1, clamp(a)))})`, opacity: clamp(a * 2) * (k > 2 ? 0 : 1 - k * 0.12) }}>
              <div style={{ width: 84, height: 84, borderRadius: 20, background: E.accent, flex: "none", display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontFamily: fontFamily(E.titleFont), fontSize: 40 }}>{txt(n.app, "•").slice(0, 1).toUpperCase()}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: fontFamily(E.font), fontSize: 26, color: "#6B7280" }}>
                  <span>{txt(n.app, "App").toUpperCase()}</span><span>ahora</span></div>
                {n.title ? <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: 34, color: "#111", marginTop: 4 }}>{n.title}</div> : null}
                <div style={{ fontFamily: fontFamily(E.font), fontSize: 30, color: "#222", marginTop: 2, lineHeight: 1.2 }}>{n.text}</div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (type === "prompt") {
    const p = (layer.prompt ?? {}) as { text?: string; answer?: string };
    const text = txt(p.text), ans = txt(p.answer);
    const typing = clamp((v.s - 0.4) / Math.max(0.6, Math.min(2.2, text.length * 0.045)));
    const sent = 0.4 + Math.max(0.6, Math.min(2.2, text.length * 0.045)) + 0.25;
    const thinking = v.s > sent && v.s < sent + 0.9;
    const r = clamp((v.s - sent - 0.9) / Math.max(0.8, Math.min(2.5, ans.length * 0.03)));
    const CH = ans ? 300 : 200;
    const { left: LX, width: CW, top, scale: SC } = spot(layer, ctx, CH, W, H);
    return (
      <div style={{ position: "absolute", left: LX, top, width: CW, opacity: clamp(v.enter * 3) * (1 - v.exit), transformOrigin: "0 0", transform: `scale(${SC}) translateY(${(1 - v.enter) * 60}px)` }}>
        <div style={{ background: "#FAFAF7", borderRadius: 30, padding: 28, boxShadow: shadow, fontFamily: fontFamily(E.font) }}>
          {v.s > sent ? (
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 18 }}>
              <div style={{ background: "#ECEAE3", borderRadius: "22px 22px 6px 22px", padding: "16px 22px", fontSize: 30, color: "#222", maxWidth: "80%" }}>{text}</div>
            </div>
          ) : null}
          {thinking ? <div style={{ display: "flex", gap: 10, padding: "10px 6px 20px" }}>{[0, 1, 2].map((k) => (
            <div key={k} style={{ width: 16, height: 16, borderRadius: 99, background: E.accent, opacity: 0.35 + 0.65 * Math.abs(Math.sin(v.s * 6 - k * 0.7)) }} />))}</div> : null}
          {r > 0 ? <div style={{ fontSize: 30, color: "#222", lineHeight: 1.35, padding: "0 6px 18px" }}>{ans.slice(0, Math.floor(ans.length * r))}</div> : null}
          <div style={{ border: "2px solid #E3E1DA", borderRadius: 24, padding: "18px 20px", display: "flex", alignItems: "center", gap: 16, background: "#fff" }}>
            <div style={{ flex: 1, fontSize: 30, color: v.s > sent || typing > 0 ? "#222" : "#9CA3AF" }}>
              {v.s > sent ? "Escribe un mensaje…" : typing > 0 ? text.slice(0, Math.floor(text.length * typing)) : "Escribe un mensaje…"}
              {v.s <= sent && typing > 0 && Math.floor(v.f / 8) % 2 === 0 ? <span style={{ color: E.accent }}>|</span> : null}
            </div>
            <div style={{ width: 62, height: 62, borderRadius: 99, background: typing >= 1 ? E.accent : "#D9D7D0", display: "flex", alignItems: "center", justifyContent: "center",
              transform: `scale(${v.s > sent - 0.25 && v.s < sent ? 0.88 : 1})` }}>
              <svg width={28} height={28} viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // chat (default)
  const ms = ((Array.isArray(layer.messages) ? layer.messages : []) as Msg[]).map((m, i, a) => ({ ...m, at: timeOf(i, a.length, m.at) }));
  const visible = ms.filter((m) => v.t >= m.at);
  const next = ms.find((m) => v.t < m.at && m.at - v.t < 0.8 && m.sender !== "me");
  const CH = 560;
  const { left: LX, width: CW, top, scale: SC } = spot(layer, ctx, CH, W, H);
  const name = txt(layer.name, "Cliente");
  return (
    <div style={{ position: "absolute", left: LX, top, width: CW, opacity: clamp(v.enter * 3) * (1 - v.exit), transformOrigin: "0 0", transform: `scale(${SC}) translateY(${(1 - v.enter) * 60}px)` }}>
      <div style={{ background: "#F2EFEA", borderRadius: 30, overflow: "hidden", boxShadow: shadow, fontFamily: fontFamily(E.font) }}>
        <div style={{ background: "#fff", padding: "18px 24px", display: "flex", alignItems: "center", gap: 16, borderBottom: "1px solid #E5E5E5" }}>
          <div style={{ width: 58, height: 58, borderRadius: 99, background: E.accent, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fontFamily(E.titleFont), fontSize: 28 }}>{name.slice(0, 1)}</div>
          <div><div style={{ fontFamily: fontFamily(E.titleFont), fontSize: 30, color: "#111" }}>{name}</div><div style={{ fontSize: 22, color: "#16A34A" }}>en línea</div></div>
        </div>
        <div style={{ padding: "20px 22px", height: CH - 120, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 12, overflow: "hidden" }}>
          {visible.slice(-5).map((m, i) => {
            const me = m.sender === "me";
            const a = eBack(clamp((v.t - m.at) / 0.3), 1.6);
            return (
              <div key={i} style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: "78%", background: me ? E.accent : "#fff", color: me ? "#fff" : "#111",
                borderRadius: me ? "22px 22px 6px 22px" : "22px 22px 22px 6px", padding: "14px 20px", fontSize: 30, lineHeight: 1.25, boxShadow: "0 2px 6px rgba(0,0,0,.08)",
                transform: `scale(${nn(a)})`, transformOrigin: me ? "right bottom" : "left bottom" }}>{m.text}</div>
            );
          })}
          {next ? <div style={{ alignSelf: "flex-start", background: "#fff", borderRadius: 22, padding: "18px 22px", display: "flex", gap: 8 }}>{[0, 1, 2].map((k) => (
            <div key={k} style={{ width: 14, height: 14, borderRadius: 99, background: "#9CA3AF", transform: `translateY(${Math.sin(v.s * 10 - k) * 4}px)` }} />))}</div> : null}
        </div>
      </div>
    </div>
  );
};
export const mockupSounds = (c: Layer): SfxPlan[] => {
  const list = (Array.isArray(c.messages) ? c.messages : Array.isArray(c.notifications) ? c.notifications : []) as { at?: number }[];
  const base: SfxPlan[] = [{ file: "pop.wav", at: c.from, vol: 0.35 }];
  return [...base, ...list.map((m, i) => ({ file: "tick.wav", vol: 0.55, at: typeof m.at === "number" ? m.at : c.from + 0.4 + (i * (c.to - c.from - 1.2)) / Math.max(1, list.length) }))];
};

// =====================================================================
// GLASS WIDGETS: frosted-glass cards with data around the person
// =====================================================================
type Widget = { type?: string; title?: string; value?: string | number; detail?: string; progress?: number; data?: number[] };
export const GlassWidgets: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const ws = ((Array.isArray(layer.widgets) ? layer.widgets : []) as Widget[]).slice(0, 4);
  const c = faceBetween(ctx.faces, layer.from, layer.to);
  const cx = (c.x + c.w / 2) * W, top = c.y * H, bottom = (c.y + c.h) * H;
  const cw = 430, ch = 230;
  // free spots around the person: try positions on the sides and above/below, drop those touching
  // the face (with margin for hair and chin) and pick the ones closest to it, without overlapping each other.
  // If they don't all fit, try smaller.
  const fx0 = c.x * W - 30, fx1 = (c.x + c.w) * W + 30, fy0 = top - c.h * H * 0.3 - 20, fy1 = bottom + c.h * H * 0.15 + 20;
  const search = (e: number) => {
    const w = cw * e, h = ch * e;
    const hits = (x: number, y: number, x2: number, y2: number, w2: number, h2: number) => x < x2 + w2 && x + w > x2 && y < y2 + h2 && y + h > y2;
    const xs = [40, W - w - 40, W * 0.25 - w / 2, W * 0.75 - w / 2].map((x) => clamp(x, 30, W - w - 30));
    const ys = [110, H * 0.25, H * 0.42, H * 0.6, H * 0.8 - h].map((y) => clamp(y, 60, H - h - 60));
    const candidates = xs.flatMap((x) => ys.map((y) => ({ x, y }))).filter((p) => !hits(p.x, p.y, fx0, fy0, fx1 - fx0, fy1 - fy0))
      .sort((p, q) => Math.hypot(p.x + w / 2 - cx, p.y + h / 2 - (top + bottom) / 2) - Math.hypot(q.x + w / 2 - cx, q.y + h / 2 - (top + bottom) / 2));
    const spots: { x: number; y: number }[] = [];
    for (const p of candidates) {
      if (spots.length >= ws.length) break;
      if (spots.some((q) => hits(p.x, p.y, q.x - 20, q.y - 20, w + 40, h + 40))) continue;
      spots.push(p);
    }
    return spots;
  };
  let sc = 1, spots = search(1);
  for (const e of [0.82, 0.68]) { if (spots.length >= ws.length) break; sc = e; spots = search(e); }
  spots.sort((p, q) => p.y - q.y || p.x - q.x);       // reading order: top to bottom
  while (spots.length < ws.length) spots.push({ x: 40, y: H * 0.8 - ch * sc - spots.length * 20 });
  const glass: React.CSSProperties = { background: "rgba(255,255,255,.18)", backdropFilter: "blur(22px) saturate(1.4)", WebkitBackdropFilter: "blur(22px) saturate(1.4)",
    border: "1.5px solid rgba(255,255,255,.45)", borderRadius: 34, boxShadow: "0 20px 50px rgba(0,0,0,.25), inset 0 1px 0 rgba(255,255,255,.6)", padding: "24px 28px", color: "#fff" };
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 1 - v.exit }}>
      {ws.map((w, i) => {
        const a = eBack(clamp((v.s - 0.15 - i * 0.18) / 0.45), 1.6);
        const float = Math.sin(v.s * 1.6 + i * 1.3) * 8;
        const P = spots[i % spots.length];
        const type = w.type ?? (Array.isArray(w.data) ? "chart" : typeof w.progress === "number" ? "progress" : "number");
        const k = eOut(clamp((v.s - 0.4 - i * 0.18) / 1.0));
        return (
          <div key={i} style={{ position: "absolute", left: P.x, top: P.y, width: cw, ...glass, opacity: clamp(a * 2), transformOrigin: "0 0", transform: `scale(${sc}) translateY(${float + (1 - clamp(a)) * 40}px) scale(${nn(lerp(0.8, 1, nn(a)))})` }}>
            <div style={{ fontFamily: fontFamily(E.font), fontSize: 26, opacity: 0.9, textShadow: "0 1px 3px rgba(0,0,0,.25)" }}>{txt(w.title)}</div>
            {type === "chart" ? (
              <svg width={cw - 56} height={110} style={{ marginTop: 10 }}>
                {(w.data ?? []).map((d, j, arr) => {
                  const mx = Math.max(...arr, 1), bw = (cw - 56 - (arr.length - 1) * 10) / arr.length, h = (d / mx) * 100 * eOut(clamp((v.s - 0.5 - j * 0.08) / 0.6));
                  return <rect key={j} x={j * (bw + 10)} y={110 - h} width={bw} height={h} rx={8} fill={j === arr.length - 1 ? E.sticker : "rgba(255,255,255,.75)"} />;
                })}
              </svg>
            ) : type === "progress" ? (
              <>
                <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: 64, marginTop: 4, textShadow: "0 2px 8px rgba(0,0,0,.25)" }}>{Math.round(num(w.progress, 0) * k)}%</div>
                <div style={{ height: 14, borderRadius: 99, background: "rgba(255,255,255,.3)", marginTop: 10 }}>
                  <div style={{ height: "100%", width: `${num(w.progress, 0) * k}%`, borderRadius: 99, background: E.sticker }} /></div>
              </>
            ) : (
              <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: 72, marginTop: 4, lineHeight: 1, textShadow: "0 2px 8px rgba(0,0,0,.25)" }}>{txt(w.value)}</div>
            )}
            {w.detail ? <div style={{ fontFamily: fontFamily(E.font), fontSize: 24, opacity: 0.85, marginTop: 10 }}>{w.detail}</div> : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
export const widgetsSounds = (c: Layer): SfxPlan[] => {
  const ws = (Array.isArray(c.widgets) ? c.widgets : []).slice(0, 4);
  return ws.map((_, i) => ({ file: "pop.wav", at: c.from + 0.15 + i * 0.18, vol: 0.35 }));
};
