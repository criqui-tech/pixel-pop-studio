// Graphics for the time effects (the speed change itself is done by timing.mjs before the render).
// Forked from efectos-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
//  _freeze: short flash, vignette, text with a hand-drawn arrow toward the face.
//  _vhs: rewinding-tape look (lines, noise band, "◀◀").
//  _label: a short label, for example "0.5x" or "x4".
import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { Ctx, Layer, SfxPlan, clamp, eBack, eOut, faceBetween, finalStyle, fontFamily, lerp, nn } from "../lib/base";

const span = (c: Layer, t: number) => ({ s: t - c.from, L: c.to - c.from, inside: t >= c.from && t <= c.to });

export const Freeze: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const { s, L, inside } = span(layer, f / fps);
  if (!inside) return null;
  const E = finalStyle(ctx.style);
  const color = String(layer.color ?? E.accent);
  const text = typeof layer.text === "string" ? layer.text : "";
  const exit = clamp((s - (L - 0.2)) / 0.2);
  const face = faceBetween(ctx.faces, layer.from, layer.to);
  const cx = (face.x + face.w / 2) * W, cy = (face.y + face.h / 2) * H;
  // text below the face (or above if the face is very low)
  const below = (face.y + face.h) * H < H * 0.62;
  const ty = below ? Math.min(H * 0.78, (face.y + face.h) * H + 260) : Math.max(H * 0.1, face.y * H - 300);
  const tx = W / 2;
  const enter = eBack(clamp((s - 0.12) / 0.3), 1.4);
  const draw = eOut(clamp((s - 0.3) / 0.45));
  // hand-drawn arrow from the text toward the edge of the face
  const x0 = tx + (cx < W / 2 ? 120 : -120), y0 = ty + (below ? -40 : 40);
  const x1 = cx + (cx < W / 2 ? face.w * W * 0.55 : -face.w * W * 0.55), y1 = cy + (below ? face.h * H * 0.45 : -face.h * H * 0.2);
  const mx = (x0 + x1) / 2 + (below ? 90 : -90), my = (y0 + y1) / 2;
  const ang = Math.atan2(y1 - my, x1 - mx);
  const tip = (d: number) => `M ${x1 - 34 * Math.cos(ang - d)} ${y1 - 34 * Math.sin(ang - d)} L ${x1} ${y1} L ${x1 - 34 * Math.cos(ang + d)} ${y1 - 34 * Math.sin(ang + d)}`;
  return (
    <AbsoluteFill style={{ opacity: 1 - exit, pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "#fff", opacity: clamp(0.6 - s / 0.18) }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(0,0,0,.45) 100%)" }} />
      {text ? (
        <>
          <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
            <path d={`M ${x0} ${y0} Q ${mx} ${my} ${x1} ${y1}`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round"
              pathLength={1} strokeDasharray={`${draw} 1`} style={{ filter: "drop-shadow(0 4px 8px rgba(0,0,0,.4))" }} />
            {draw >= 1 ? <path d={tip(0.5)} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" /> : null}
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: ty - 60, display: "flex", justifyContent: "center" }}>
            <div style={{ transform: `scale(${nn(enter)}) rotate(-3deg)`, background: color, color: "#fff", fontFamily: fontFamily(E.titleFont),
              fontSize: text.length > 18 ? 52 : 64, padding: "18px 34px", borderRadius: 18, maxWidth: W * 0.8, textAlign: "center", lineHeight: 1.05,
              boxShadow: "0 18px 40px rgba(0,0,0,.35)", letterSpacing: "-0.02em" }}>{text}</div>
          </div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

export const Vhs: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const f = useCurrentFrame();
  const { fps, height: H } = useVideoConfig();
  const { s, L, inside } = span(layer, f / fps);
  if (!inside) return null;
  const E = finalStyle(ctx.style);
  const k = clamp(Math.min(s / 0.08, (L - s) / 0.08, 1));
  const band = ((s * 1.7) % 1) * (H + 200) - 100;
  const blink = Math.floor(f / Math.max(1, Math.round(fps / 4))) % 2 === 0;
  return (
    <AbsoluteFill style={{ opacity: k, pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "rgba(40,60,140,.18)", mixBlendMode: "color" }} />
      <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,.22) 0px, rgba(0,0,0,.22) 2px, transparent 2px, transparent 5px)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: band, height: 70 + random(`b${f}`) * 60, background: "rgba(255,255,255,.16)", filter: "blur(6px)",
        transform: `translateX(${(random(`x${f}`) - 0.5) * 40}px)` }} />
      <div style={{ position: "absolute", left: 70, top: 170, color: "#fff", fontFamily: fontFamily(E.titleFont), fontSize: 64, letterSpacing: "0.04em",
        textShadow: "3px 0 rgba(255,0,60,.8), -3px 0 rgba(0,200,255,.8)", opacity: blink ? 1 : 0.75 }}>
        ◀◀ {String(layer.text ?? "REBOBINANDO")}
      </div>
    </AbsoluteFill>
  );
};

export const Label: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { s, L, inside } = span(layer, f / fps);
  if (!inside) return null;
  const E = finalStyle(ctx.style);
  const a = eBack(clamp(s / 0.3)), b = clamp((s - (L - 0.2)) / 0.2);
  return (
    <div style={{ position: "absolute", right: 70, top: 170, transform: `scale(${nn(nn(a) * lerp(1, 0.6, b))})`, opacity: 1 - b, background: "rgba(0,0,0,.6)",
      color: "#fff", fontFamily: fontFamily(E.titleFont), fontSize: 54, padding: "12px 28px", borderRadius: 999 }}>{String(layer.text)}</div>
  );
};

export const timeSounds = (c: Layer): SfxPlan[] => {
  switch (c.effect) {
    case "_freeze": return [{ file: "freeze.wav", at: c.from, vol: 0.55 }];
    case "_vhs": return [{ file: "rewind.wav", at: c.from, vol: 0.5 }];
    default: return [];
  }
};
