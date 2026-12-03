// Scene: the video with everything that transforms it (camera, color, background).
// Forked from efectos-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
//  - Camera: zoom-in, zoom-soft, zoom-out, shake, dolly-zoom, reframe, beat-zoom.
//  - Camera transitions: whip-pan, zoom-transition.
//  - Color and background: look, color-auto, color-pop, blur-bg, replace-bg (they touch only the video, not the graphics).
// Graphics (price-pop, etc.) go on top and don't move with the camera.
import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Face, Layer, Plan, SfxPlan, clamp, eInOut, faceAt, faceBetween, lerp, nn, num } from "../lib/base";
import { ObjectLayers, objectPos } from "./objects";

export const CAMERA_EFFECTS = ["zoom-in", "zoom-soft", "zoom-out", "shake", "dolly-zoom", "reframe", "whip-pan", "zoom-transition", "beat-zoom"];
export const IMAGE_EFFECTS = ["look", "color-auto", "color-pop", "blur-bg", "replace-bg", "remove-bg"];
export const NEEDS_CUTOUT = ["dolly-zoom", "color-pop", "blur-bg", "replace-bg", "remove-bg"];

// Smooth in and out of an effect that lasts a whole section (0 → 1 → 0).
const presence = (c: Layer, t: number, fade = 0.3) => {
  const s = t - c.from, L = c.to - c.from;
  if (s < 0 || s > L) return 0;
  const f = Math.min(num(c.transition, fade), L / 2);
  return f <= 0 ? 1 : eInOut(Math.min(s / f, (L - s) / f, 1));
};

// ---------- reframe: horizontal video → vertical, following the face ----------
const videoSize = (plan: Plan, W: number, H: number) => {
  const asp = (plan.width ?? 9) / (plan.height ?? 16);
  return asp > W / H ? { vw: H * asp, vh: H } : { vw: W, vh: W / asp };
};
export const offset = (plan: Plan, t: number, W: number, H: number) => {
  const r = plan.layers.find((c) => c.effect === "reframe" && t >= c.from - 0.01 && t <= c.to + 0.01);
  if (!r) return 0;
  const { vw } = videoSize(plan, W, H);
  const margin = (vw - W) / 2;
  if (margin <= 0) return 0;
  // reframe-object: follows the object (average of ±smoothing so the camera doesn't shake)
  if (r._track) {
    const fps = plan.fps || 30, n = Math.max(1, Math.round(num(r.smoothing, 0.6) * fps / 2));
    let sx = 0, k = 0;
    for (let d = -n; d <= n; d += Math.max(1, Math.round(n / 6))) { const p = objectPos(r, Math.round(t * fps) + d); if (p) { sx += p.x; k++; } }
    if (k) return clamp(W * num(r.position, 0.5) - (sx / k) * W, -margin, margin);
  }
  const c = faceAt(plan.faces, t, num(r.smoothing, 0.6));
  return clamp(W * num(r.position, 0.5) - (c.x + c.w / 2) * W, -margin, margin);
};
export const facesOnScreen = (plan: Plan, W: number, H: number): Face[] | undefined =>
  plan.faces?.map((c) => ({ ...c, x: c.x + offset(plan, c.t, W, H) / W }));

// ---------- virtual camera ----------
type Move = { s: number; tx: number; ty: number; rot: number; blur?: number };
const movement = (c: Layer, t: number, fps: number): Move | null => {
  const s = t - c.from, L = Math.max(0.05, c.to - c.from);
  if (s < 0 || s > L) return null;
  const m: Move = { s: 1, tx: 0, ty: 0, rot: 0 };
  switch (c.effect) {
    case "zoom-in": {             // noticeable but smooth zoom toward the face
      const z = num(c.zoom, 1.25), dur = Math.min(num(c.attack, 0.45), L * 0.8);
      const enter = eInOut(s / dur);
      const exit = c.return === "smooth" ? eInOut(clamp((s - (L - 0.4)) / 0.4)) : 0;
      m.s = 1 + (z - 1) * enter * (1 - exit);
      break;
    }
    case "zoom-soft": {           // slow, cinematic push-in
      const z = num(c.zoom, 1.18);
      const riseEnd = c.return === "smooth" ? Math.max(0.1, L - 0.5) : L;
      const exit = c.return === "smooth" ? eInOut(clamp((s - (L - 0.5)) / 0.5)) : 0;
      m.s = 1 + (z - 1) * eInOut(s / riseEnd) * (1 - exit);
      break;
    }
    case "zoom-out": {            // the shot opens up to reveal
      const z = num(c.zoom, 1.45);
      m.s = z - (z - 1) * eInOut(s / L);
      break;
    }
    case "shake": {               // camera shake (only if the person asks for it)
      const i = num(c.intensity, 1);
      const decay = Math.pow(1 - s / L, 2);
      const f = Math.round(t * fps);
      const r = (k: string) => random(`${k}-${f}-${c.from}`) * 2 - 1;
      m.tx = r("x") * 30 * i * decay; m.ty = r("y") * 22 * i * decay; m.rot = r("r") * 1.6 * i * decay;
      m.s = 1 + 0.07 * i * decay;
      break;
    }
    case "beat-zoom": {           // a zoom punch on each beat (or every 2, 4…) that falls off fast
      const beats = ((Array.isArray(c._beats) ? c._beats : []) as number[][]).filter((_, i) => i % Math.max(1, Math.round(num(c.every, 1))) === 0);
      const z = num(c.zoom, 0.07), decay = num(c.decay, 0.2);
      let k = 0;
      for (const [tb, fz] of beats) {
        const dt = t - tb;
        if (dt < -0.04 || dt > decay * 4) continue;
        const shape = dt < 0 ? 1 + dt / 0.04 : Math.exp(-dt / decay);          // rises in 40 ms and falls
        k = Math.max(k, shape * (c.variable_strength === false ? 1 : 0.55 + 0.45 * num(fz, 1)));
      }
      m.s = 1 + z * k;
      break;
    }
    case "_alternate": {          // silence cuts: one section normal, the next a bit closer (hides the jump)
      const cuts = (Array.isArray(c.cuts) ? c.cuts : []) as number[];
      const n = cuts.filter((x) => x <= t + 1e-4).length;
      m.s = n % 2 === 1 ? num(c.zoom, 1.08) : 1;
      break;
    }
    case "zoom-transition": {     // fast zoom in up to the cut and out opening up (like passing through the image)
      const z = num(c.zoom, 2.2), p = s / L;
      m.s = nn(p < 0.5 ? lerp(1, z, Math.pow(p * 2, 2.2)) : lerp(z, 1, 1 - Math.pow(1 - (p - 0.5) * 2, 2.2)));
      m.blur = nn(Math.sin(clamp(p) * Math.PI) * 9);
      break;
    }
    default: return null;
  }
  return m;
};
// Whip pan: the image shoots off to one side and comes back in from the other, with motion blur.
const whipPan = (plan: Plan, t: number, W: number) => {
  const c = plan.layers.find((x) => x.effect === "whip-pan" && t >= x.from && t <= x.to);
  if (!c) return null;
  const p = (t - c.from) / Math.max(0.05, c.to - c.from);
  const dir = c.direction === "right" ? 1 : -1;
  const x = p < 0.5 ? Math.pow(p * 2, 2.4) * 0.5 : 0.5 + (1 - Math.pow(1 - (p - 0.5) * 2, 2.4)) * 0.5;   // 0 → 1 (one full width)
  const vel = Math.sin(clamp(p) * Math.PI);
  return { dx: dir * x * W, blur: vel * 38 };
};

export const sceneSounds = (c: Layer): SfxPlan[] => {
  switch (c.effect) {
    case "zoom-in": return [{ file: "whoosh.wav", at: c.from - 0.05, vol: 0.3 }];
    case "zoom-out": return [{ file: "whoosh.wav", at: c.from, vol: 0.3 }];
    case "shake": return [{ file: "boom.wav", at: c.from, vol: 0.7 }];
    case "dolly-zoom": return [{ file: "riser.wav", at: c.from, vol: 0.4 }];
    case "whip-pan": return [{ file: "whoosh.wav", at: c.from, vol: 0.5 }];
    case "zoom-transition": return [{ file: "whoosh.wav", at: c.from + (c.to - c.from) * 0.15, vol: 0.45 }];
    default: return [];
  }
};

// ---------- color looks ----------
const LOOKS: Record<string, string> = {
  warm: "sepia(0.18) saturate(1.18) hue-rotate(-6deg) contrast(1.05) brightness(1.02)",
  cool: "saturate(0.92) hue-rotate(8deg) contrast(1.06) brightness(1.02)",
  cinema: "contrast(1.14) saturate(0.82) brightness(0.97)",
  bw: "grayscale(1) contrast(1.18) brightness(1.03)",
  vintage: "sepia(0.38) contrast(0.9) saturate(0.85) brightness(1.06)",
  vivid: "saturate(1.35) contrast(1.08)",
};
// Blends a filter with the original image by intensity (0..1) using two layers.
const activeLook = (plan: Plan, t: number) => {
  const c = plan.layers.find((x) => x.effect === "look" && t >= x.from && t <= x.to);
  if (!c) return null;
  const name = String(c.style ?? c.look ?? "cinema").toLowerCase().replace("black and white", "bw").replace("b&w", "bw");
  return { filter: LOOKS[name] ?? LOOKS.cinema, name, k: presence(c, t) * clamp(num(c.intensity, 1), 0, 1) };
};

// Full scene.
export const Scene: React.FC<{ plan: Plan }> = ({ plan }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = f / fps;
  const { vw, vh } = videoSize(plan, W, H);
  const dx = offset(plan, t, W, H);

  // 1. camera: combined movements
  let S = 1, TX = 0, TY = 0, ROT = 0, BLUR = 0;
  const active: Layer[] = [];
  for (const c of plan.layers) {
    const m = movement(c, t, fps);
    if (!m) continue;
    active.push(c);
    S *= m.s; TX += m.tx; TY += m.ty; ROT += m.rot; BLUR = Math.max(BLUR, m.blur ?? 0);
  }
  // Fixed anchor per effect: the average face over the whole section (doesn't move frame to frame → no jitter).
  const dolly = plan.layers.find((c) => c.effect === "dolly-zoom" && t >= c.from && t <= c.to);
  const anchorRef = active.find((c) => c.effect !== "_alternate") ?? dolly ?? active[0];
  const face = anchorRef ? faceBetween(plan.faces, anchorRef.from, anchorRef.to) : faceAt(plan.faces, t);
  const ax = clamp((face.x + face.w / 2) * W + dx, W * 0.2, W * 0.8);
  const ay = clamp((face.y + face.h / 2) * H, H * 0.15, H * 0.7);

  // 2. cut-out person (dolly-zoom, color-pop, blur-bg)
  const withCutout = plan.layers.find((c) => NEEDS_CUTOUT.includes(c.effect) && t >= c.from && t <= c.to && typeof c._cutout === "string");
  let bgS = 1;
  if (dolly && typeof dolly._cutout === "string") {
    const z = num(dolly.zoom, 1.35);
    const p = eInOut((t - dolly.from) / Math.max(0.1, dolly.to - dolly.from));
    bgS = nn((dolly.direction === "close" ? lerp(1, z, p) : lerp(z, 1, p)) / z);
    S *= z;
  }
  S = nn(S);

  // 3. filters for the background and the person
  const look = activeLook(plan, t);
  const pop = plan.layers.find((c) => c.effect === "color-pop" && t >= c.from && t <= c.to);
  const blurred = plan.layers.find((c) => c.effect === "blur-bg" && t >= c.from && t <= c.to);
  const kPop = pop ? presence(pop, t, 0.35) : 0;
  const kBlur = blurred ? presence(blurred, t, 0.4) : 0;
  const newBg = plan.layers.find((c) => c.effect === "replace-bg" && t >= c.from && t <= c.to);
  const kBg = newBg ? presence(newBg, t, 0.35) : 0;
  const auto = plan.layers.find((c) => c.effect === "color-auto" && t >= c.from && t <= c.to && c._adjust);
  const adj = auto ? (auto._adjust as { r: number; g: number; b: number; brightness: number; contrast: number }) : null;
  const kAuto = auto ? presence(auto, t, 0.3) * clamp(num(auto.intensity, 1), 0, 1) : 0;
  const bgFilter = [
    kPop > 0 ? `grayscale(${kPop.toFixed(3)}) contrast(${(1 + 0.12 * kPop).toFixed(3)})` : "",
    kBlur > 0 ? `blur(${nn(num(blurred!.blur, 12) * kBlur).toFixed(2)}px)` : "",
  ].filter(Boolean).join(" ");
  const bgScale = bgS * (1 + 0.04 * kBlur);   // a bit larger when blurring so edges don't show

  // automatic correction: color matrix (balance) + brightness/contrast, blended by intensity
  const autoId = `auto-${plan.video.replace(/[^a-z0-9]/gi, "")}`;
  const mix = (v: number) => (1 + (v - 1) * kAuto).toFixed(4);
  const autoFilter = adj && kAuto > 0 ? `url(#${autoId}) brightness(${mix(adj.brightness)}) contrast(${mix(adj.contrast)})` : "";
  const autoDefs = adj && kAuto > 0 ? (
    <svg width={0} height={0} style={{ position: "absolute" }}>
      <filter id={autoId} colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values={`${mix(adj.r)} 0 0 0 0  0 ${mix(adj.g)} 0 0 0  0 0 ${mix(adj.b)} 0 0  0 0 0 1 0`} />
      </filter>
    </svg>
  ) : null;
  const theVideo = <OffthreadVideo src={staticFile(plan.video)} style={{ position: "absolute", width: vw, height: vh, left: (W - vw) / 2 + dx, top: (H - vh) / 2 }} />;
  // new background (replace-bg): image, video or color behind the person
  const bgBlur = newBg && newBg.blur ? `blur(${nn(num(newBg.blur, 0))}px)` : undefined;
  const replacedBg = newBg && kBg > 0 ? (
    <AbsoluteFill style={{ opacity: kBg, background: typeof newBg.color === "string" ? newBg.color : "#111" }}>
      {typeof newBg.background_file === "string" ? (/\.(mp4|mov|webm|m4v)$/i.test(newBg.background_file)
        ? <OffthreadVideo src={staticFile(newBg.background_file)} muted style={{ width: W, height: H, objectFit: "cover", filter: bgBlur }} />
        : <Img src={staticFile(newBg.background_file)} style={{ width: W, height: H, objectFit: "cover", filter: bgBlur }} />) : null}
    </AbsoluteFill>
  ) : null;
  const video = (
    <AbsoluteFill style={{ filter: autoFilter || undefined }}>
      {kBlur > 0 ? (
        // blurred background: the video is drawn at 1/4 size, blurred there (cheap) and scaled up
        <AbsoluteFill style={{ transformOrigin: `${ax}px ${ay}px`, transform: `scale(${bgScale})` }}>
          <div style={{ width: W / 4, height: H / 4, overflow: "hidden", transform: "scale(4)", transformOrigin: "0 0", willChange: "transform",
            filter: `${kPop > 0 ? `grayscale(${kPop.toFixed(3)}) ` : ""}blur(${(nn(num(blurred!.blur, 12) * kBlur) / 4).toFixed(2)}px)` }}>
            <OffthreadVideo src={staticFile(plan.video)} style={{ position: "absolute", width: vw / 4, height: vh / 4, left: ((W - vw) / 2 + dx) / 4, top: (H - vh) / 8 }} />
          </div>
          {kBlur < 1 ? <AbsoluteFill style={{ opacity: 1 - kBlur }}>{theVideo}</AbsoluteFill> : null}
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ transformOrigin: `${ax}px ${ay}px`, transform: `scale(${bgScale})`, filter: bgFilter || undefined }}>{theVideo}</AbsoluteFill>
      )}
      {replacedBg}
    </AbsoluteFill>
  );
  const person = withCutout ? (
    <Img src={staticFile(`${withCutout._cutout}/${String(f).padStart(6, "0")}.webp`)}
      style={{ position: "absolute", left: 0, top: 0, width: W, height: H, filter: autoFilter || undefined }} />
  ) : null;
  const camera = (content: React.ReactNode) => (
    <AbsoluteFill style={{ transformOrigin: `${ax}px ${ay}px`, transform: `translate(${TX}px, ${TY}px) rotate(${ROT}deg) scale(${S})` }}>
      {content}
    </AbsoluteFill>
  );
  const wp = whipPan(plan, t, W);
  // with whip-pan the scene repeats on the sides so black never shows while it slides
  const withWhipPan = (node: React.ReactNode) => !wp ? node : (
    <AbsoluteFill style={{ filter: `url(#whip-pan-${f})` }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={`whip-pan-${f}`} x="-10%" y="0" width="120%" height="100%"><feGaussianBlur stdDeviation={`${wp.blur.toFixed(1)} 0`} /></filter>
      </svg>
      {[-1, 0, 1].map((k) => <AbsoluteFill key={k} style={{ transform: `translateX(${wp.dx - Math.sign(wp.dx || 1) * 0 + k * W}px)` }}>{node}</AbsoluteFill>)}
    </AbsoluteFill>
  );
  const withBlur = (node: React.ReactNode) => (BLUR > 0.3 ? <AbsoluteFill style={{ filter: `blur(${BLUR.toFixed(2)}px)` }}>{node}</AbsoluteFill> : node);
  // remove-bg: only the person (or object) over transparent or over a flat color
  const rb = plan.layers.find((c) => c.effect === "remove-bg" && t >= c.from && t <= c.to);
  const baseLayer = rb && person
    ? <AbsoluteFill style={{ background: typeof rb.background === "string" ? rb.background : "transparent" }}>{camera(<>{person}<ObjectLayers plan={plan} filter={autoFilter || undefined} /></>)}</AbsoluteFill>
    : withBlur(withWhipPan(camera(<>{video}{person}<ObjectLayers plan={plan} filter={autoFilter || undefined} /></>)));

  return (
    <AbsoluteFill style={{ background: plan._alpha ? "transparent" : "#000", overflow: "hidden" }}>
      {autoDefs}
      {baseLayer}
      {look && look.k > 0 && !rb ? (
        // the version with the look on top, with opacity = intensity (so it eases in and out)
        <AbsoluteFill style={{ opacity: look.k, filter: look.filter }}>{withBlur(withWhipPan(camera(<>{video}{person}<ObjectLayers plan={plan} filter={autoFilter || undefined} /></>)))}</AbsoluteFill>
      ) : null}
      {look && look.k > 0 && (look.name === "cinema" || look.name === "vintage") ? (
        <AbsoluteFill style={{ opacity: look.k * 0.55, background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,.55) 100%)" }} />
      ) : null}
    </AbsoluteFill>
  );
};
