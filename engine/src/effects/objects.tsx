// Effects on a cut-out and tracked person or object (RVM for people, SAM 2.1 for objects).
//  - Inside the scene (they move with the camera): pixelate, spotlight, neon-outline, sticker, echo.
//  - Graphics that follow the object: magnify, track-label.
// render.mjs leaves on each layer: _cutout (folder with 000123.webp frames with transparency) and _track (object box per frame).
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Ctx, Layer, Plan, SfxPlan, clamp, eBack, eIn, eInOut, eOut, finalStyle, fontFamily, nn, num } from "../lib/base";

export const OBJECT_EFFECTS = ["pixelate", "spotlight", "neon-outline", "sticker", "echo"];
export const FOLLOW_EFFECTS = ["magnify", "track-label"];
const txt = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const frameSrc = (layer: Layer, f: number) => staticFile(`${layer._cutout}/${String(f).padStart(6, "0")}.webp`);
const presence = (c: Layer, t: number, fade = 0.3) => {
  const s = t - c.from, L = c.to - c.from;
  if (s < 0 || s > L) return 0;
  const k = Math.min(num(c.transition, fade), L / 2);
  return k <= 0 ? 1 : eInOut(Math.min(s / k, (L - s) / k, 1));
};

// Object box at frame f (0..1), smoothed ±2 frames. null if unknown.
type Track = { from: number; track: (number[] | null)[][] };
export const objectPos = (layer: Layer, f: number) => {
  const p = layer._track as Track | undefined;
  const rows = p?.track?.[0];
  if (!rows) return null;
  const sel: number[][] = [];
  for (let k = -2; k <= 2; k++) { const x = rows[f - p!.from + k]; if (x) sel.push(x); }
  if (!sel.length) return null;
  const m = (i: number) => sel.reduce((s, x) => s + x[i], 0) / sel.length;
  return { x: m(0), y: m(1), w: m(2), h: m(3) };
};
// is there a cut-out frame for f? (only inside the layer's range)
const hasFrame = (layer: Layer, f: number, fps: number) => typeof layer._cutout === "string" && f >= Math.round(layer.from * fps) && f <= Math.round(layer.to * fps) + 1;

// ---------- inside the scene ----------
export const ObjectLayers: React.FC<{ plan: Plan; filter?: string }> = ({ plan, filter }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = f / fps;
  const active = plan.layers.filter((c) => OBJECT_EFFECTS.includes(c.effect) && t >= c.from && t <= c.to);
  if (!active.length) return null;
  const base: React.CSSProperties = { position: "absolute", left: 0, top: 0, width: W, height: H };
  return (
    <>
      {active.map((c, i) => {
        // pixelate covers from the first frame (nothing private peeks out during a transition), unless one is requested
        const k = c.effect === "pixelate" && c.transition === undefined ? 1 : presence(c, t, 0.3);
        const id = `obj-${i}-${Math.round(c.from * 100)}`;
        const ok = hasFrame(c, f, fps);
        switch (c.effect) {
          case "pixelate": {
            if (ok) return <Img key={i} src={frameSrc(c, f)} style={{ ...base, opacity: k }} />;
            // no tracking: cover a fixed box with blur
            const bx = Array.isArray(c.box) ? (c.box as number[]) : null;
            if (!bx) return null;
            return <div key={i} style={{ position: "absolute", left: bx[0] * W, top: bx[1] * H, width: (bx[2] - bx[0]) * W, height: (bx[3] - bx[1]) * H,
              borderRadius: 18, backdropFilter: `blur(${num(c.intensity, 1) * 26}px)`, opacity: k }} />;
          }
          case "spotlight": {         // everything darkens except the object, which keeps a slight glow
            const dark = clamp(num(c.darkness, 0.65), 0.2, 0.95);
            return (
              <React.Fragment key={i}>
                <AbsoluteFill style={{ background: `rgba(0,0,0,${(dark * k).toFixed(3)})`, backdropFilter: num(c.blur, 0) > 0 ? `blur(${num(c.blur, 0) * k}px)` : undefined }} />
                {ok ? <Img src={frameSrc(c, f)} style={{ ...base, filter: `${filter ?? ""} drop-shadow(0 0 ${Math.round(W / 60)}px rgba(255,255,255,${(0.35 * k).toFixed(2)}))` }} /> : null}
              </React.Fragment>
            );
          }
          case "neon-outline": {      // line of light around the silhouette
            if (!ok) return null;
            const color = txt(c.color, "#00E5FF");
            const g = Math.max(2, num(c.thickness, 1) * W / 360);
            const pulse = 1 + 0.18 * Math.sin(t * Math.PI * 2 * num(c.pulse, 1.2));
            return (
              <React.Fragment key={i}>
                <svg width={0} height={0} style={{ position: "absolute" }}>
                  <filter id={id} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
                    <feMorphology in="SourceAlpha" operator="dilate" radius={g} result="d" />
                    <feComposite in="d" in2="SourceAlpha" operator="out" result="ring" />
                    <feFlood floodColor={color} result="c" />
                    <feComposite in="c" in2="ring" operator="in" result="line" />
                    <feGaussianBlur in="line" stdDeviation={g * 2.2 * pulse} result="glow" />
                    <feGaussianBlur in="line" stdDeviation={g * 6 * pulse} result="halo" />
                    <feMerge><feMergeNode in="halo" /><feMergeNode in="glow" /><feMergeNode in="glow" /><feMergeNode in="line" /></feMerge>
                  </filter>
                </svg>
                <Img src={frameSrc(c, f)} style={{ ...base, filter: `url(#${id})`, opacity: k }} />
              </React.Fragment>
            );
          }
          case "sticker": {           // the object pops out as a sticker: white border, shadow and a small jump forward
            if (!ok) return null;
            const s = t - c.from, L = c.to - c.from;
            const enter = eBack(clamp(s / 0.45), 2.2), exit = eIn(clamp((s - (L - 0.3)) / 0.3));
            const p = objectPos(c, f) ?? { x: 0.5, y: 0.5, w: 0.3, h: 0.3 };
            const sc = nn(1 + (num(c.scale, 1.08) - 1) * enter * (1 - exit));
            const rot = num(c.rotation, -4) * enter * (1 - exit);
            const b = Math.max(3, num(c.border, 1) * W / 120);
            return (
              <React.Fragment key={i}>
                <svg width={0} height={0} style={{ position: "absolute" }}>
                  <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
                    <feMorphology in="SourceAlpha" operator="dilate" radius={b} result="d" />
                    <feGaussianBlur in="d" stdDeviation={0.8} result="ds" />
                    <feFlood floodColor={txt(c.color, "#FFFFFF")} result="white" />
                    <feComposite in="white" in2="ds" operator="in" result="border" />
                    <feMerge><feMergeNode in="border" /><feMergeNode in="SourceGraphic" /></feMerge>
                  </filter>
                </svg>
                <div style={{ ...base, transformOrigin: `${p.x * W}px ${p.y * H}px`, transform: `scale(${sc}) rotate(${rot}deg)`, opacity: 1 - exit * 0.999,
                  filter: `drop-shadow(0 ${W / 90}px ${W / 70}px rgba(0,0,0,.35))` }}>
                  <Img src={frameSrc(c, f)} style={{ ...base, filter: `url(#${id}) ${filter ?? ""}` }} />
                </div>
              </React.Fragment>
            );
          }
          case "echo": {              // trail: copies of previous frames that fade out
            if (!ok) return null;
            const n = clamp(Math.round(num(c.copies, 4)), 1, 8), sep = Math.max(1, Math.round(num(c.spacing, 3)));
            const f0 = Math.round(c.from * fps);
            const color = txt(c.color, "");
            return (
              <React.Fragment key={i}>
                {Array.from({ length: n }, (_, j) => n - j).map((j) => {
                  const fj = Math.max(f0, f - j * sep);
                  if (fj === f) return null;
                  const op = (0.55 * (1 - j / (n + 1))) * k;
                  const tint = color ? `drop-shadow(0 0 ${Math.round(W / 80)}px ${color}) brightness(1.1)` : "";
                  return <Img key={j} src={frameSrc(c, fj)} style={{ ...base, opacity: op, filter: tint || undefined }} />;
                })}
                <Img src={frameSrc(c, f)} style={{ ...base, filter: filter || undefined }} />
              </React.Fragment>
            );
          }
          default: return null;
        }
      })}
    </>
  );
};

// ---------- magnify: a circle that enlarges the object and follows it ----------
export const Magnify: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = f / fps, s = t - layer.from, L = layer.to - layer.from;
  if (s < 0 || s > L) return null;
  const p = objectPos(layer, f) ?? (Array.isArray(layer.point) ? { x: num((layer.point as number[])[0], 0.5), y: num((layer.point as number[])[1], 0.5), w: 0.15, h: 0.15 } : null);
  if (!p || !ctx.video) return null;
  const E = finalStyle(ctx.style);
  const z = num(layer.zoom, 2.4);
  const R = Math.min(W, H) * num(layer.size, 0.2);
  const enter = eBack(clamp(s / 0.45), 1.6), exit = eIn(clamp((s - (L - 0.3)) / 0.3));
  const k = nn(enter * (1 - exit));
  // the circle goes on the side with more room and never on top of the object
  const ox = p.x * W, oy = p.y * H;
  const right = layer.side ? layer.side === "right" : p.x < 0.5;
  const dist = R + Math.max(p.w * W, p.h * H) * 0.55 + W * 0.04;
  const lx = clamp(ox + (right ? dist : -dist), R + 20, W - R - 20);
  const ly = clamp(oy - (layer.above === false ? -R * 0.4 : R * 0.4), R + 20, H - R - 20);
  // video inside the circle: the object's point ends up in the center
  const asp = (ctx.width || W) / (ctx.height || H);
  const vw = asp > W / H ? H * asp : W, vh = asp > W / H ? H : W / asp;
  const vx = (W - vw) / 2, vy = (H - vh) / 2;
  const border = Math.max(4, W / 220);
  return (
    <AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", opacity: k }}>
        <line x1={ox} y1={oy} x2={lx} y2={ly} stroke="#fff" strokeWidth={border * 0.7} strokeLinecap="round" style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,.4))" }} />
        <circle cx={ox} cy={oy} r={border * 2.2} fill={txt(layer.color, E.accent)} stroke="#fff" strokeWidth={border * 0.7} />
      </svg>
      <div style={{ position: "absolute", left: lx - R, top: ly - R, width: 2 * R, height: 2 * R, borderRadius: "50%", overflow: "hidden",
        border: `${border}px solid #fff`, boxShadow: "0 18px 50px rgba(0,0,0,.45)", transform: `scale(${k})`, background: "#000" }}>
        <div style={{ position: "absolute", left: R - ox * z, top: R - oy * z, width: W * z, height: H * z }}>
          <OffthreadVideo src={staticFile(ctx.video)} muted style={{ position: "absolute", left: vx * z, top: vy * z, width: vw * z, height: vh * z }} />
        </div>
        <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "radial-gradient(circle at 30% 25%, rgba(255,255,255,.28), transparent 45%)" }} />
      </div>
      {layer.text ? (
        <div style={{ position: "absolute", left: lx - R * 1.3, width: R * 2.6, top: ly + R + 16, textAlign: "center", opacity: k,
          fontFamily: fontFamily(E.titleFont), fontSize: Math.round(Math.min(W, H) / 22), color: "#fff", textShadow: "0 3px 14px rgba(0,0,0,.6)" }}>{txt(layer.text)}</div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- label that follows the object ----------
export const TrackLabel: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = f / fps, s = t - layer.from, L = layer.to - layer.from;
  if (s < 0 || s > L) return null;
  const p = objectPos(layer, f) ?? (Array.isArray(layer.point) ? { x: num((layer.point as number[])[0], 0.5), y: num((layer.point as number[])[1], 0.5), w: 0.1, h: 0.1 } : null);
  if (!p) return null;
  const E = finalStyle(ctx.style);
  const title = txt(layer.text ?? layer.title), sub = txt(layer.subtext);
  const U = Math.min(W, H) / 1080;
  const fsT = Math.round(46 * U), fsS = Math.round(30 * U);
  const enter = eOut(clamp(s / 0.4)), exit = eIn(clamp((s - (L - 0.3)) / 0.3));
  const width = Math.max(title.length * fsT * 0.66, sub.length * fsS * 0.6) + 72 * U;
  const height = (sub ? 118 : 80) * U, gap = 130 * U;
  const objTop = (p.y - p.h * 0.5) * H, objBottom = (p.y + p.h * 0.5) * H;
  // where the label fits: above the object, below, or beside it if the object takes almost the full height
  const fitsAbove = objTop - gap - height > 24 * U, fitsBelow = objBottom + gap + height < H - 24 * U;
  const mode = layer.above === false ? (fitsBelow ? "below" : fitsAbove ? "above" : "side") : fitsAbove ? "above" : fitsBelow ? "below" : "side";
  let ax = p.x * W, ay = objTop, lx = 0, ly = 0;          // anchor on the object and center of the label
  if (mode === "above") { lx = ax; ly = objTop - gap - height / 2; }
  else if (mode === "below") { ay = objBottom; lx = ax; ly = objBottom + gap + height / 2; }
  else {
    const toRight = p.x < 0.5;
    ax = (p.x + (toRight ? 1 : -1) * p.w * 0.5) * W; ay = p.y * H;
    lx = ax + (toRight ? 1 : -1) * (gap + width / 2); ly = ay;
  }
  lx = clamp(lx, width / 2 + 30 * U, W - width / 2 - 30 * U);
  ly = clamp(ly, height / 2 + 24 * U, H - height / 2 - 24 * U);
  // the line goes from the object to the nearest edge of the label
  const bx = mode === "side" ? lx + (ax < lx ? -width / 2 : width / 2) : lx;
  const by = mode === "above" ? ly + height / 2 : mode === "below" ? ly - height / 2 : ly;
  return (
    <AbsoluteFill style={{ opacity: 1 - exit }}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <line x1={ax} y1={ay} x2={ax + (bx - ax) * enter} y2={ay + (by - ay) * enter}
          stroke="#fff" strokeWidth={4 * U} strokeLinecap="round" style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,.4))" }} />
        <circle cx={ax} cy={ay} r={10 * U} fill={E.accent} stroke="#fff" strokeWidth={4 * U} />
      </svg>
      <div style={{ position: "absolute", left: lx - width / 2, top: ly - height / 2, width, height, boxSizing: "border-box", padding: `${14 * U}px ${32 * U}px`, borderRadius: 22 * U,
        background: E.bg, boxShadow: "0 18px 40px rgba(0,0,0,.3)", textAlign: "center", transform: `scale(${nn(eBack(clamp((s - 0.15) / 0.4), 1.6))})`,
        display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: fsT, color: E.text, lineHeight: 1.1, whiteSpace: "nowrap" }}>{title}</div>
        {sub ? <div style={{ fontFamily: fontFamily(E.font), fontSize: fsS, color: E.muted, marginTop: 4 * U, whiteSpace: "nowrap" }}>{sub}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

export const objectSounds = (c: Layer): SfxPlan[] => {
  switch (c.effect) {
    case "sticker": return [{ file: "pop.wav", at: c.from, vol: 0.45 }];
    case "magnify": return [{ file: "whoosh.wav", at: c.from, vol: 0.3 }];
    case "track-label": return [{ file: "pop.wav", at: c.from + 0.15, vol: 0.4 }];
    case "neon-outline": return [{ file: "riser.wav", at: c.from, vol: 0.2 }];
    case "parallax-3d": return [{ file: "whoosh.wav", at: c.from, vol: 0.3 }];
    default: return [];
  }
};

// ---------- parallax 3D: a still from the video (or an image) split into depth layers, with camera movement ----------
export const Parallax3D: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = f / fps, s = t - layer.from, L = layer.to - layer.from;
  const info = layer._depth as { path: string; layers: number[] } | undefined;
  if (s < 0 || s > L || !info) return null;
  const p = eInOut(clamp(s / L));
  const enter = clamp(s / 0.2), exit = clamp((L - s) / 0.2);
  const push = num(layer.push, 1), lateral = num(layer.lateral, 1), vertical = num(layer.vertical, 0);
  const dir = layer.direction === "left" ? -1 : 1;
  return (
    <AbsoluteFill style={{ opacity: Math.min(enter, exit), background: "#000", overflow: "hidden" }}>
      {info.layers.map((d, i) => {
        const sc = 1.06 + 0.14 * push * d * p + 0.03 * d;
        const tx = dir * lateral * (d - 0.35) * W * 0.07 * (p - 0.5) * 2;
        const ty = vertical * (d - 0.35) * H * 0.04 * (p - 0.5) * 2;
        return <Img key={i} src={staticFile(`${info.path}/layer${i}.png`)} style={{ position: "absolute", left: 0, top: 0, width: W, height: H,
          transformOrigin: "50% 50%", transform: `translate(${tx}px, ${ty}px) scale(${sc})` }} />;
      })}
    </AbsoluteFill>
  );
};
