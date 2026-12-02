// Dynamic word-by-word captions.
// Styles: "classic" (white with outline, the spoken word in color), "box" (the spoken word inside a box),
//         "pop" (each word pops in with a jump), "karaoke" (words get painted as they are said).
// Forked from efectos-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Ctx, Layer, clamp, eBack, faceBetween, finalStyle, fontFamily, nn, num } from "../lib/base";

type Word = { text: string; start: number; end: number };
type Block = { words: Word[]; from: number; to: number };

// Groups the words into short blocks that read at a glance.
export const blocks = (words: Word[], maxWords: number, maxChars: number): Block[] => {
  const out: Block[] = [];
  let cur: Word[] = [];
  const close = () => { if (cur.length) out.push({ words: cur, from: cur[0].start, to: cur[cur.length - 1].end }); cur = []; };
  for (const p of words) {
    const prev = cur[cur.length - 1];
    const chars = cur.reduce((n, x) => n + x.text.length + 1, 0) + p.text.length;
    if (cur.length && (cur.length >= maxWords || chars > maxChars || p.start - prev.end > 0.35 || /[.?!…]$/.test(prev.text))) close();
    cur.push(p);
  }
  close();
  // each block stays on screen until the next one starts (if the pause is short)
  for (let i = 0; i < out.length; i++) {
    const next = out[i + 1];
    out[i].to = next && next.from - out[i].to < 0.6 ? next.from : out[i].to + 0.25;
  }
  return out;
};

export const Captions: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const f = useCurrentFrame();
  const { fps, height: H } = useVideoConfig();
  const t = f / fps;
  if (t < layer.from || t > layer.to) return null;
  const E = finalStyle(ctx.style);
  const corr = (layer.corrections ?? {}) as Record<string, string>;
  const upper = layer.uppercase !== false;
  const words = ((Array.isArray(layer.words) ? layer.words : []) as Word[])
    .filter((p) => p.end >= layer.from && p.start <= layer.to)
    .map((p) => {
      const k = p.text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
      const fix = Object.entries(corr).find(([a]) => a.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "") === k);
      return { ...p, text: fix ? p.text.replace(/[\p{L}\p{N}]+/u, fix[1]) : p.text };
    });
  const style = String(layer.style ?? "classic");
  const bs = blocks(words, Math.round(num(layer.words_per_block, 3)), 18);
  const b = bs.find((x) => t >= x.from && t < x.to);
  if (!b) return null;
  const fs = num(layer.size, 78);
  // position: below the face, inside the Reels safe zone
  const face = faceBetween(ctx.faces, b.from, b.to);
  const yAuto = Math.min(H * 0.76, Math.max(H * 0.6, (face.y + face.h) * H + 140));
  const y = layer.position === "center" ? H * 0.5 : layer.position === "top" ? H * 0.2 : typeof layer.y === "number" ? layer.y * H : yAuto;
  const highlight = String(layer.color ?? E.sticker);
  const enter = eBack(clamp((t - b.from) / 0.18), 2);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y - fs * 0.6, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `${fs * 0.08}px ${fs * 0.34}px`,
      transform: style === "pop" ? undefined : `scale(${nn(0.92 + 0.08 * enter)})` }}>
      {b.words.map((p, i) => {
        const said = t >= p.start - 0.03;
        const now = said && (i === b.words.length - 1 || t < b.words[i + 1].start - 0.03);
        const text = upper ? p.text.toUpperCase() : p.text;
        const jump = eBack(clamp((t - p.start + 0.03) / 0.16), 2.4);
        const base: React.CSSProperties = {
          fontFamily: fontFamily(E.titleFont), fontSize: fs, lineHeight: 1.05, letterSpacing: "-0.02em", position: "relative", display: "inline-block",
          WebkitTextStroke: `${fs * 0.11}px #000`, paintOrder: "stroke fill", textShadow: "0 6px 18px rgba(0,0,0,.45)",
        };
        if (style === "box") {
          return (
            <span key={i} style={{ ...base, color: "#fff", padding: "2px 14px", WebkitTextStroke: now ? "0px" : base.WebkitTextStroke,
              background: now ? E.accent : "transparent", borderRadius: 14, textShadow: now ? "none" : base.textShadow,
              transform: now ? `scale(${1 + 0.06 * clamp(jump)})` : undefined }}>{text}</span>
          );
        }
        if (style === "pop") {
          return <span key={i} style={{ ...base, color: now ? highlight : "#fff", opacity: said ? 1 : 0, transform: `scale(${said ? nn(jump) : 0})` }}>{text}</span>;
        }
        if (style === "karaoke") {
          return <span key={i} style={{ ...base, color: said ? highlight : "#fff" }}>{text}</span>;
        }
        return <span key={i} style={{ ...base, color: now ? highlight : "#fff", transform: now ? `scale(${1 + 0.04 * clamp(jump)})` : undefined }}>{text}</span>;
      })}
    </div>
  );
};
