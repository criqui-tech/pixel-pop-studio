// Motion graphics (2): collage-halftone and video-carousel.
import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Ctx, Layer, SfxPlan, clamp, eBack, eInOut, eOut, finalStyle, fontFamily, lerp, nn } from "../lib/base";

const txt = (v: unknown, d = "") => (typeof v === "string" ? v : typeof v === "number" ? String(v) : d);

// =====================================================================
// COLLAGE HALFTONE: the cut-out person as printed paper (halftone dots) over kraft paper,
// with a white cut-out border, "stop motion" movement and torn papers.
// =====================================================================
export const CollageHalftone: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = f / fps, s = t - layer.from, L = layer.to - layer.from;
  if (s < 0 || s > L || typeof layer._cutout !== "string") return null;
  const E = finalStyle(ctx.style);
  const paper = txt(layer.paper, "#C9A57A");
  const ink = txt(layer.ink, "#1B1B1B");
  const accent = txt(layer.accent, E.accent);
  const title = txt(layer.title);
  // stop motion: the position changes every 3 frames
  const step = Math.floor(f / 3);
  const jx = (random(`jx${step}`) - 0.5) * 8, jy = (random(`jy${step}`) - 0.5) * 8, jr = (random(`jr${step}`) - 0.5) * 1.2;
  const enter = eOut(clamp(s / 0.3)), exit = clamp((s - (L - 0.25)) / 0.25);
  const person = `${layer._cutout}/${String(f).padStart(6, "0")}.webp`;
  const paperId = `kraft-${layer.from}`;
  return (
    <AbsoluteFill style={{ opacity: enter * (1 - exit) }}>
      {/* kraft paper with fibers */}
      <AbsoluteFill style={{ background: paper }}>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.55 }}>
          <filter id={paperId}><feTurbulence type="fractalNoise" baseFrequency="0.012 0.18" numOctaves={3} seed={7} /><feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.2  0 0 0 0.9 0" /></filter>
          <rect width={W} height={H} filter={`url(#${paperId})`} />
        </svg>
      </AbsoluteFill>
      {/* torn colored papers behind */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${-20 + jx} ${H * 0.18} L ${W * 0.62} ${H * 0.12 + jy} L ${W * 0.66} ${H * 0.3} L ${W * 0.4} ${H * 0.34} L ${-20} ${H * 0.31} Z`} fill={accent} opacity={0.9} />
        <path d={`M ${W * 0.35} ${H * 0.62 + jy} L ${W + 20} ${H * 0.57} L ${W + 20} ${H * 0.8} L ${W * 0.5} ${H * 0.84 + jx} Z`} fill={ink} opacity={0.85} />
      </svg>
      {/* person: already comes as printed paper (halftone, white border and shadow) from cutout.py */}
      <AbsoluteFill style={{ transform: `translate(${jx}px, ${jy}px) rotate(${jr}deg) scale(1.02)` }}>
        <Img src={staticFile(person)} style={{ position: "absolute", width: W, height: H }} />
      </AbsoluteFill>
      {title ? (
        <div style={{ position: "absolute", left: 50, right: 50, bottom: H * 0.17, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10 }}>
          {title.split(/\s+/).map((w, i) => {
            const a = eBack(clamp((s - 0.2 - i * 0.12) / 0.3), 2);
            const r = (random(`t${i}${Math.floor(f / 4)}`) - 0.5) * 6;
            return (
              <span key={i} style={{ display: "inline-block", background: i % 2 ? "#fff" : ink, color: i % 2 ? ink : "#fff", padding: "6px 18px",
                fontFamily: fontFamily(E.titleFont), fontSize: 70, textTransform: "uppercase", transform: `rotate(${r}deg) scale(${nn(a)})`,
                boxShadow: "0 6px 12px rgba(0,0,0,.3)" }}>{w}</span>
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
export const collageSounds = (c: Layer): SfxPlan[] => [{ file: "shutter.wav", at: c.from, vol: 0.5 }];

// =====================================================================
// VIDEO CAROUSEL: the images of an Instagram carousel slide by like in the app
// (swipe, page dots and a slow zoom), over the video or fullscreen.
// =====================================================================
export const VideoCarousel: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = f / fps, s = t - layer.from, L = layer.to - layer.from;
  if (s < 0 || s > L) return null;
  const E = finalStyle(ctx.style);
  const imgs = (Array.isArray(layer.image_files) ? layer.image_files : []).filter((x): x is string => typeof x === "string");
  if (!imgs.length) return null;
  const n = imgs.length;
  const card = layer.mode === "card";
  const perSlide = L / n, trans = Math.min(0.45, perSlide * 0.3);
  const idx = Math.min(n - 1, Math.floor(s / perSlide));
  const within = s - idx * perSlide;
  const swiping = idx < n - 1 && within > perSlide - trans ? eInOut((within - (perSlide - trans)) / trans) : 0;
  const enter = eOut(clamp(s / 0.35)), exit = clamp((s - (L - 0.3)) / 0.3);
  // slide size (4:5, like Instagram)
  const sw = card ? W * 0.78 : W, sh = sw * 1.25;
  const sy = card ? (H - sh) / 2 - 40 : (H - sh) / 2;
  const kb = (i: number) => 1 + 0.05 * clamp((s - i * perSlide) / perSlide);
  return (
    <AbsoluteFill style={{ opacity: enter * (1 - exit) }}>
      {!card ? (
        <AbsoluteFill>
          {/* the blur is done on a small version and scaled up: much faster */}
          <div style={{ width: W / 8, height: H / 8, overflow: "hidden", transform: "scale(8.6)", transformOrigin: "0 0", willChange: "transform" }}>
            <Img src={staticFile(imgs[idx])} style={{ width: W / 8, height: H / 8, objectFit: "cover", filter: "blur(5px) brightness(.55) saturate(1.2)" }} />
          </div>
        </AbsoluteFill>
      ) : null}
      <div style={{ position: "absolute", left: (W - sw) / 2, top: sy, width: sw, height: sh, overflow: "hidden", borderRadius: card ? 28 : 0,
        boxShadow: card ? "0 30px 70px rgba(0,0,0,.45)" : undefined, transform: card ? `scale(${nn(lerp(0.9, 1, enter))})` : undefined }}>
        {[idx, idx + 1].filter((i) => i < n).map((i) => (
          <div key={i} style={{ position: "absolute", inset: 0, transform: `translateX(${((i - idx) - swiping) * sw}px)` }}>
            <Img src={staticFile(imgs[i])} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${kb(i)})` }} />
          </div>
        ))}
        {n > 1 ? (
          <div style={{ position: "absolute", right: 22, top: 22, padding: "6px 16px", borderRadius: 999, background: "rgba(0,0,0,.55)", color: "#fff",
            fontFamily: fontFamily(E.font), fontSize: 26 }}>{Math.min(n, idx + 1 + (swiping > 0.5 ? 1 : 0))}/{n}</div>
        ) : null}
      </div>
      {n > 1 ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: sy + sh + 28, display: "flex", justifyContent: "center", gap: 12 }}>
          {imgs.map((_, i) => {
            const act = i === idx ? 1 - swiping : i === idx + 1 ? swiping : 0;
            return <div key={i} style={{ width: lerp(14, 16, act), height: lerp(14, 16, act), borderRadius: 99, background: act > 0.5 ? E.accent : "rgba(255,255,255,.55)" }} />;
          })}
        </div>
      ) : null}
      {/* swiping hand/finger, suggested with a circle */}
      {swiping > 0 && swiping < 1 && layer.finger !== false ? (
        <div style={{ position: "absolute", left: lerp(W * 0.75, W * 0.25, swiping) - 40, top: sy + sh * 0.6, width: 80, height: 80, borderRadius: 99,
          background: "rgba(255,255,255,.45)", border: "3px solid rgba(255,255,255,.85)", opacity: Math.sin(swiping * Math.PI) }} />
      ) : null}
    </AbsoluteFill>
  );
};
export const carouselSounds = (c: Layer): SfxPlan[] => {
  const n = Array.isArray(c.image_files) ? c.image_files.length : 0;
  const L = c.to - c.from, per = L / Math.max(1, n), tr = Math.min(0.45, per * 0.3);
  return Array.from({ length: Math.max(0, n - 1) }, (_, i) => ({ file: "swoosh_down.wav", at: c.from + (i + 1) * per - tr, vol: 0.3 }));
};
