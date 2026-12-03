// Surface effects: film grain, flash and glitch.
// Forked from efectos-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
// The glitch distorts everything underneath it; grain and flash go on top.
import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Layer, Plan, SfxPlan, clamp, eInOut, nn, num } from "../lib/base";

export const SURFACE_EFFECTS = ["grain", "flash", "glitch", "film-look"];

const activeLayer = (plan: Plan, effect: string, t: number) => plan.layers.find((c) => c.effect === effect && t >= c.from && t <= c.to);

// Film grain (texture that changes every frame).
export const Grain: React.FC<{ plan: Plan }> = ({ plan }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = f / fps;
  const c = activeLayer(plan, "grain", t);
  if (!c) return null;
  const L = c.to - c.from, s = t - c.from, fade = Math.min(0.3, L / 2);
  const k = eInOut(Math.min(s / fade, (L - s) / fade, 1)) * clamp(num(c.intensity, 1), 0, 2);
  // pre-made grain textures (8 frames that alternate): much faster than generating it every frame
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.45 * k, pointerEvents: "none" }}>
      <Img src={staticFile(`textures/grain_${f % 8}.jpg`)} style={{ width: W, height: H }} />
    </AbsoluteFill>
  );
};

// Flash: a burst that comes in fast and fades out smoothly (ideal on a cut or a change of idea).
export const Flash: React.FC<{ plan: Plan }> = ({ plan }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  let op = 0, color = "#FFFFFF";
  for (const c of plan.layers) {
    if (c.effect !== "flash") continue;
    const s = t - c.from, dur = Math.max(0.15, c.to - c.from);
    if (s < -0.06 || s > dur) continue;
    const v = s < 0 ? clamp((s + 0.06) / 0.06) : Math.pow(1 - s / dur, 2.2);
    if (v * clamp(num(c.intensity, 1), 0, 1) > op) { op = v * clamp(num(c.intensity, 1), 0, 1); color = String(c.color ?? "#FFFFFF"); }
  }
  return op > 0.001 ? <AbsoluteFill style={{ background: color, opacity: op, pointerEvents: "none" }} /> : null;
};

// Glitch: splits the colors and slices the image into strips that jump, in bursts.
export const WithGlitch: React.FC<{ plan: Plan; children: React.ReactNode }> = ({ plan, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const c = activeLayer(plan, "glitch", t);
  const on = c ? random(`g-${f}`) > 0.3 : false;
  if (!c || !on) return <AbsoluteFill>{children}</AbsoluteFill>;
  const i = clamp(num(c.intensity, 1), 0.2, 2);
  const d = (10 + random(`d-${f}`) * 18) * i;
  const id = `glitch-${f}`;
  return (
    <AbsoluteFill>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id={id} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
          <feOffset in="r" dx={d} dy={0} result="ro" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
          <feOffset in="b" dx={-d} dy={0} result="bo" />
          <feBlend in="ro" in2="g" mode="screen" result="rg" />
          <feBlend in="rg" in2="bo" mode="screen" result="rgb" />
          <feTurbulence type="fractalNoise" baseFrequency="0.00001 0.035" numOctaves={1} seed={f % 997} result="n" />
          <feColorMatrix in="n" type="matrix" values="1 0 0 0 0  0 0 0 0 0.5  0 0 0 0 0  0 0 0 0 1" result="n2" />
          <feDisplacementMap in="rgb" in2="n2" scale={90 * i} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: `url(#${id})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

export const surfaceSounds = (c: Layer): SfxPlan[] => {
  switch (c.effect) {
    case "flash": return [{ file: "flash.wav", at: c.from - 0.03, vol: 0.35 }];
    case "glitch": return [{ file: "glitch.wav", at: c.from, vol: 0.4 }];
    default: return [];
  }
};

// Film look: the color, halation, grain and vignette are done by ffmpeg before the render (render.mjs, fast);
// only the black bars go here, since they must stay fixed on top of everything.
export const FilmBars: React.FC<{ plan: Plan }> = ({ plan }) => {
  const f = useCurrentFrame();
  const { fps, height: H } = useVideoConfig();
  const t = f / fps;
  const c = activeLayer(plan, "film-look", t);
  if (!c || c.bars === false) return null;
  const L = c.to - c.from, s = t - c.from, fade = Math.min(Number(c.transition ?? 0.4), L / 2);
  const k = fade <= 0 ? 1 : eInOut(Math.min(s / fade, (L - s) / fade, 1));
  const h = nn(H * 0.075 * k);
  return (<>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h, background: "#000" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: h, background: "#000" }} />
  </>);
};
