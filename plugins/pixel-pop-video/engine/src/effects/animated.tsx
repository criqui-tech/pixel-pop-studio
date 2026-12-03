// ANIMATED TEXT: free text with one of 9 entrance animations.
// typewriter · slide · bounce · wave · blur · mask · outline · glitch · kinetic
// Ported from tipografia-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
import React from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import { Ctx, Layer, SfxPlan, clamp, eBack, eIn, eOut, faceBetween, finalStyle, fontFamily, lerp, nn, num } from "../lib/base";
import { linesOf } from "./texts";

const txt = (v: unknown, d = "") => (typeof v === "string" ? v : typeof v === "number" ? String(v) : d);
export const ANIMATIONS = ["typewriter", "slide", "bounce", "wave", "blur", "mask", "outline", "glitch", "kinetic"];
const DEFAULT_FONT: Record<string, string> = { typewriter: "vt323", kinetic: "anton", outline: "anton", glitch: "space-grotesk", wave: "fredoka", bounce: "luckiest-guy" };
// layer.font > the brand heading font for neutral animations > the animation's character font
export const animatedFonts = (c: Layer, ctx?: Ctx) => [typeof c.font === "string" && c.font ? c.font
  : DEFAULT_FONT[String(c.animation)] ?? ctx?.style?.titleFont ?? "montserrat"];

export const AnimatedText: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = f / fps, s = t - layer.from, L = layer.to - layer.from;
  if (s < -0.02 || s > L + 0.02) return null;
  const E = finalStyle(ctx.style);
  const anim = ANIMATIONS.includes(String(layer.animation)) ? String(layer.animation) : "slide";
  const font = animatedFonts({ ...layer, animation: anim }, ctx)[0];
  const upper = typeof layer.uppercase === "boolean" ? layer.uppercase : !["typewriter", "wave", "bounce"].includes(anim);
  const text = upper ? txt(layer.text).toUpperCase() : txt(layer.text);
  const color = txt(layer.color, "#FFFFFF");
  const accent = txt(layer.accent, E.sticker);
  const leave = eIn(clamp((s - (L - 0.3)) / 0.3));
  const c = faceBetween(ctx.faces, layer.from, layer.to);
  const yAuto = Math.min(H * 0.72, Math.max(H * 0.58, (c.y + c.h) * H + 140));
  const y = typeof layer.y === "number" ? layer.y * H : layer.position === "top" ? H * 0.14 : layer.position === "center" ? H * 0.45 : yAuto;
  const fs = num(layer.size, text.length > 40 ? 70 : text.length > 20 ? 92 : 120);
  const lines = linesOf(text, Math.max(8, Math.floor((W - 140) / (fs * 0.6))));
  const shadow = "0 6px 22px rgba(0,0,0,.5)";
  const base: React.CSSProperties = { fontFamily: fontFamily(font), fontSize: fs, lineHeight: 1.08, color, whiteSpace: "pre", display: "inline-block" };
  const box = (children: React.ReactNode) => (
    <div style={{ position: "absolute", left: 60, right: 60, top: y - fs * 0.6, display: "flex", flexDirection: "column", alignItems: "center", gap: fs * 0.06, opacity: 1 - leave,
      transform: `translateY(${-leave * 20}px)`, textAlign: "center" }}>{children}</div>
  );
  const chars = lines.map((l) => [...l]);
  const total = chars.reduce((n, x) => n + x.length, 0);
  let idx = 0;

  switch (anim) {
    case "typewriter": {
      const speed = Math.min(0.06, (L * 0.6) / Math.max(1, total));
      const n = Math.floor(s / speed);
      return box(
        <div style={{ background: layer.background === false ? "transparent" : "rgba(10,10,10,.7)", borderRadius: 18, padding: `${fs * 0.1}px ${fs * 0.3}px` }}>
          {chars.map((l, i) => {
            const from = idx; idx += l.length;
            const vis = clamp(n - from, 0, l.length);
            const cursorHere = n >= from && (n < idx || i === chars.length - 1);
            return (
              <div key={i} style={{ ...base, display: "block", textShadow: shadow }}>
                {l.slice(0, vis).join("")}<span style={{ opacity: 0 }}>{l.slice(vis).join("")}</span>
                {cursorHere && (n < total || Math.floor(f / (fps * 0.4)) % 2 === 0) ? <span style={{ color: accent }}>▌</span> : null}
              </div>
            );
          })}
        </div>,
      );
    }
    case "slide": {
      const ws = lines.map((l) => l.split(" "));
      let k = 0;
      return box(ws.map((l, i) => (
        <div key={i} style={{ display: "flex", gap: fs * 0.25, overflow: "hidden", padding: "0 10px" }}>
          {l.map((w, j) => {
            const a = eOut(clamp((s - (k++) * 0.08) / 0.45));
            return <span key={j} style={{ ...base, textShadow: shadow, opacity: a, transform: `translateX(${(1 - a) * -180}px)` }}>{w}</span>;
          })}
        </div>
      )));
    }
    case "bounce":
      return box(chars.map((l, i) => (
        <div key={i}>{l.map((ch, j) => {
          const a = clamp((s - (idx++) * 0.035) / 0.5);
          return <span key={j} style={{ ...base, textShadow: shadow, opacity: a > 0 ? 1 : 0, color: (idx % 4 === 0) ? accent : color,
            transform: `translateY(${(1 - eBack(a, 3)) * -260}px) scale(${nn(lerp(0.5, 1, eBack(a, 2)))})` }}>{ch}</span>;
        })}</div>
      )));
    case "wave":
      return box(chars.map((l, i) => (
        <div key={i}>{l.map((ch, j) => {
          const k = idx++;
          const a = eOut(clamp((s - k * 0.03) / 0.3));
          return <span key={j} style={{ ...base, textShadow: shadow, opacity: a, transform: `translateY(${Math.sin(s * 5 - k * 0.45) * fs * 0.12 + (1 - a) * 40}px)` }}>{ch}</span>;
        })}</div>
      )));
    case "blur":
      return box(chars.map((l, i) => (
        <div key={i}>{l.map((ch, j) => {
          const a = eOut(clamp((s - (idx++) * 0.03) / 0.5));
          return <span key={j} style={{ ...base, textShadow: shadow, opacity: a, filter: a < 0.98 ? `blur(${(1 - a) * 18}px)` : undefined, transform: `scale(${lerp(1.4, 1, a)})` }}>{ch}</span>;
        })}</div>
      )));
    case "mask":
      return box(lines.map((l, i) => {
        const a = eOut(clamp((s - i * 0.14) / 0.5));
        return (
          <div key={i} style={{ overflow: "hidden", padding: "0 6px" }}>
            <span style={{ ...base, textShadow: shadow, transform: `translateY(${(1 - a) * 110}%)` }}>{l}</span>
          </div>
        );
      }));
    case "outline": {
      const fill = eOut(clamp((s - 0.5) / 0.7));
      return box(lines.map((l, i) => {
        const a = eOut(clamp((s - i * 0.12) / 0.4));
        return (
          <div key={i} style={{ position: "relative", opacity: a, transform: `translateY(${(1 - a) * 30}px)` }}>
            <span style={{ ...base, color: "transparent", WebkitTextStroke: `${Math.max(2, fs * 0.025)}px ${color}` }}>{l}</span>
            <span style={{ ...base, position: "absolute", left: 0, top: 0, color: accent, clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)` }}>{l}</span>
          </div>
        );
      }));
    }
    case "glitch": {
      const strong = s < 0.6 ? 1 - s / 0.6 : random(`g${Math.floor(f / 3)}`) > 0.93 ? 0.6 : 0;
      const dx = (random(`gx${f}`) - 0.5) * 30 * strong, dy = (random(`gy${f}`) - 0.5) * 10 * strong;
      const appear = clamp(s / 0.1);
      return box(lines.map((l, i) => (
        <div key={i} style={{ position: "relative", opacity: appear }}>
          {strong > 0 ? <>
            <span style={{ ...base, position: "absolute", left: dx, top: dy, color: "#00E5FF", mixBlendMode: "screen", opacity: 0.9 }}>{l}</span>
            <span style={{ ...base, position: "absolute", left: -dx, top: -dy, color: "#FF2D55", mixBlendMode: "screen", opacity: 0.9 }}>{l}</span>
          </> : null}
          <span style={{ ...base, textShadow: shadow, transform: `translateX(${strong > 0.3 ? (random(`gs${f}${i}`) - 0.5) * 24 : 0}px)` }}>{l}</span>
        </div>
      )));
    }
    case "kinetic": {
      const ws = text.split(/\s+/).filter(Boolean);
      const d = (L * 0.88) / Math.max(1, ws.length);
      const k = Math.min(ws.length - 1, Math.floor(s / d));
      const sk = s - k * d;
      const w = ws[k] ?? "";
      const size = Math.min(num(layer.size, 300), (W - 80) / Math.max(1, w.length * 0.5));
      const a = eOut(clamp(sk / 0.12));
      const rot = (k % 3 - 1) * 4;
      return (
        <div style={{ position: "absolute", left: 0, right: 0, top: (typeof layer.y === "number" ? layer.y * H : layer.position === "center" ? H * 0.45 : layer.position === "top" ? H * 0.16 : yAuto + size * 0.3) - size * 0.55,
          display: "flex", justifyContent: "center", opacity: 1 - leave }}>
          <span style={{ ...base, fontSize: size, lineHeight: 1, color: k % 2 ? accent : color, textShadow: shadow, WebkitTextStroke: `${size * 0.025}px #000`, paintOrder: "stroke fill",
            transform: `scale(${lerp(1.6, 1, a)}) rotate(${rot}deg)`, opacity: a }}>{w}</span>
        </div>
      );
    }
  }
  return null;
};
export const animatedSounds = (c: Layer): SfxPlan[] => {
  const a = String(c.animation);
  const L = c.to - c.from;
  if (a === "typewriter") {
    const n = Math.min(60, String(c.text ?? "").length), speed = Math.min(0.06, (L * 0.6) / Math.max(1, n));
    return Array.from({ length: Math.ceil(n / 2) }, (_, k) => ({ file: "key.wav", at: c.from + k * 2 * speed, vol: 0.18 }));
  }
  if (a === "kinetic") {
    const ws = String(c.text ?? "").split(/\s+/).filter(Boolean), d = (L * 0.88) / Math.max(1, ws.length);
    return ws.map((_, k) => ({ file: "pop.wav", at: c.from + k * d, vol: 0.3 }));
  }
  if (a === "glitch") return [{ file: "glitch.wav", at: c.from, vol: 0.35 }];
  return [{ file: "whoosh.wav", at: c.from, vol: 0.3 }];
};
