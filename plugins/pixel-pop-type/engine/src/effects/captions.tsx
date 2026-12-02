// Word-by-word captions in 16 styles. Each style has its own command in pixel-pop-type (/captions-<style>).
// Words come from the transcription (render.mjs) or from already-translated "phrases" (timings are spread by length).
// Styles: classic, box, pop, karaoke, impact, minimal, typewriter, neon, highlighter, bubble, behind, emoji,
//         elegant, 3d, retro, handwritten.
// Ported from tipografia-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Ctx, Layer, clamp, eBack, eOut, faceBetween, finalStyle, fontFamily, lerp, nn, num } from "../lib/base";

type Word = { text: string; start: number; end: number };
type Block = { words: Word[]; from: number; to: number };
// phrases use start/end (like words) so cut-silences and speed changes remap them automatically
type Phrase = { start: number; end: number; text: string };

// Base setup of each style (everything can be changed from the layer).
// brandFont: the style uses the brand's heading font by default (generic styles); the rest keep their character font.
type Cfg = { font: string; maxWords: number; maxChars: number; size: number; upper: boolean; brandFont?: boolean };
export const CAPTION_STYLES: Record<string, Cfg> = {
  classic: { font: "montserrat", maxWords: 3, maxChars: 18, size: 78, upper: true, brandFont: true },
  box: { font: "montserrat", maxWords: 3, maxChars: 18, size: 78, upper: true, brandFont: true },
  pop: { font: "montserrat", maxWords: 3, maxChars: 18, size: 80, upper: true, brandFont: true },
  karaoke: { font: "montserrat", maxWords: 3, maxChars: 18, size: 78, upper: true, brandFont: true },
  impact: { font: "anton", maxWords: 2, maxChars: 12, size: 150, upper: true },
  minimal: { font: "inter-medium", maxWords: 5, maxChars: 30, size: 54, upper: false },
  typewriter: { font: "vt323", maxWords: 4, maxChars: 22, size: 84, upper: false },
  neon: { font: "righteous", maxWords: 3, maxChars: 16, size: 84, upper: true },
  highlighter: { font: "poppins", maxWords: 4, maxChars: 22, size: 70, upper: false },
  bubble: { font: "inter", maxWords: 5, maxChars: 26, size: 56, upper: false },
  behind: { font: "anton", maxWords: 2, maxChars: 11, size: 250, upper: true },
  emoji: { font: "montserrat", maxWords: 3, maxChars: 18, size: 78, upper: true, brandFont: true },
  elegant: { font: "playfair", maxWords: 4, maxChars: 22, size: 78, upper: false },
  "3d": { font: "bowlby-one", maxWords: 2, maxChars: 13, size: 96, upper: true },
  retro: { font: "press-start", maxWords: 3, maxChars: 14, size: 48, upper: true },
  handwritten: { font: "caveat", maxWords: 4, maxChars: 22, size: 96, upper: false },
};
const cfgOf = (layer: Layer) => CAPTION_STYLES[String(layer.style ?? "classic")] ?? CAPTION_STYLES.classic;
// The font a caption layer uses: layer.font > style.captionFont > brand heading font (generic styles) > the style's font.
const captionFont = (layer: Layer, ctx: Ctx) => {
  const c = cfgOf(layer);
  if (typeof layer.font === "string" && layer.font) return layer.font;
  if (ctx.style?.captionFont) return ctx.style.captionFont;
  if (c.brandFont && ctx.style?.titleFont) return ctx.style.titleFont;
  return c.font;
};
// Fonts the layer uses (loaded before rendering).
export const captionFonts = (layer: Layer, ctx: Ctx) => [captionFont(layer, ctx), ...(layer.style === "elegant" ? ["playfair-italic"] : [])];

// Groups the words into short blocks that read at a glance.
export const blocks = (words: Word[], maxWords: number, maxChars: number): Block[] => {
  const out: Block[] = [];
  let cur: Word[] = [];
  const close = () => { if (cur.length) out.push({ words: cur, from: cur[0].start, to: cur[cur.length - 1].end }); cur = []; };
  for (const p of words) {
    const prev = cur[cur.length - 1];
    const chars = cur.reduce((n, x) => n + x.text.length + 1, 0) + p.text.length;
    if (cur.length && (cur.length >= maxWords || chars > maxChars || p.start - prev.end > 0.35 || /[.?!…,;:]$/.test(prev.text))) close();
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

// Translated phrases -> blocks whose words share the phrase time according to their length.
const fromPhrases = (phrases: Phrase[]): Block[] =>
  phrases.filter((f) => typeof f.text === "string" && f.end > f.start).map((f) => {
    const ws = f.text.trim().split(/\s+/).filter(Boolean);
    const total = ws.reduce((n, w) => n + w.length + 2, 0);
    const dur = (f.end - f.start) * 0.92;
    let t = f.start;
    const words = ws.map((w) => { const d = (dur * (w.length + 2)) / total; const p = { text: w, start: t, end: t + d }; t += d; return p; });
    return { words, from: f.start, to: f.end };
  });

const emojiSrc = (e: string) => `emoji/${[...e].map((c) => c.codePointAt(0)!.toString(16)).filter((c) => c !== "fe0f").join("-")}.svg`;
const clean = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

export const Captions: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = f / fps;
  if (t < layer.from || t > layer.to) return null;
  const E = finalStyle(ctx.style);
  const style = CAPTION_STYLES[String(layer.style)] ? String(layer.style) : "classic";
  const cfg = cfgOf(layer);
  const font = captionFont(layer, ctx);
  const corr = (layer.corrections ?? {}) as Record<string, string>;
  const upper = typeof layer.uppercase === "boolean" ? layer.uppercase : cfg.upper;
  const maxWords = Math.round(num(layer.words_per_block, cfg.maxWords));
  const bs: Block[] = Array.isArray(layer.phrases)
    ? fromPhrases(layer.phrases as Phrase[])
    : blocks(((Array.isArray(layer.words) ? layer.words : []) as Word[])
      .filter((p) => p.end >= layer.from && p.start <= layer.to)
      .map((p) => {
        const fix = Object.entries(corr).find(([a]) => clean(a) === clean(p.text));
        return { ...p, text: fix ? p.text.replace(/[\p{L}\p{N}]+/u, fix[1]) : p.text };
      }), maxWords, Math.max(cfg.maxChars, maxWords * 6));
  const b = bs.find((x) => t >= x.from && t < x.to);
  if (!b) return null;
  const fs = num(layer.size, cfg.size);
  const highlight = String(layer.color ?? (style === "elegant" ? "#F3D9B1" : style === "neon" ? "#FF4FD8" : E.sticker));
  // position: below the face, inside the Reels safe zone
  const face = faceBetween(ctx.faces, b.from, b.to);
  const belowFace = Math.min(H * 0.76, Math.max(H * 0.6, (face.y + face.h) * H + 140));
  const yBase = style === "minimal" ? Math.min(H * 0.78, belowFace + 60) : style === "behind" ? (face.y + face.h * 0.05) * H : belowFace;
  const y = layer.position === "center" ? H * 0.5 : layer.position === "top" ? H * 0.2 : typeof layer.y === "number" ? layer.y * H : yBase;
  const sb = t - b.from;
  const enterB = eBack(clamp(sb / 0.18), 2);
  const fam = fontFamily(font);
  const stroke = (k: number, c = "#000") => ({ WebkitTextStroke: `${fs * k}px ${c}`, paintOrder: "stroke fill" } as React.CSSProperties);
  const shadow = "0 6px 18px rgba(0,0,0,.45)";

  const word = (p: Word, i: number) => {
    const said = t >= p.start - 0.03;
    const now = said && (i === b.words.length - 1 || t < b.words[i + 1].start - 0.03);
    const text = upper ? p.text.toUpperCase() : p.text;
    const sp = t - p.start + 0.03;
    const jump = eBack(clamp(sp / 0.16), 2.4);
    const base: React.CSSProperties = { fontFamily: fam, fontSize: fs, lineHeight: 1.05, position: "relative", display: "inline-block", whiteSpace: "pre" };
    switch (style) {
      case "box":
        return <span key={i} style={{ ...base, letterSpacing: "-0.02em", color: "#fff", padding: "2px 14px", borderRadius: 14,
          ...(now ? { background: E.accent } : { ...stroke(0.11), textShadow: shadow }), transform: now ? `scale(${1 + 0.06 * clamp(jump)})` : undefined }}>{text}</span>;
      case "pop":
        return <span key={i} style={{ ...base, letterSpacing: "-0.02em", ...stroke(0.11), textShadow: shadow, color: now ? highlight : "#fff", opacity: said ? 1 : 0, transform: `scale(${said ? nn(jump) : 0})` }}>{text}</span>;
      case "karaoke":
        return <span key={i} style={{ ...base, letterSpacing: "-0.02em", ...stroke(0.11), textShadow: shadow, color: said ? highlight : "#fff" }}>{text}</span>;
      case "impact":
        return <span key={i} style={{ ...base, lineHeight: 0.95, ...stroke(0.08), textShadow: "0 10px 30px rgba(0,0,0,.55)", color: now ? highlight : "#fff",
          transform: `scale(${now ? 1 + 0.08 * (1 - clamp(sp / 0.25)) : 1})` }}>{text}</span>;
      case "minimal":
        return <span key={i} style={{ ...base, color: "#fff", opacity: said ? 1 : 0.45, textShadow: "0 2px 12px rgba(0,0,0,.6)", letterSpacing: "-0.01em" }}>{text}</span>;
      case "typewriter": {
        const dur = Math.max(0.12, Math.min(p.end - p.start, text.length * 0.06));
        const n = said ? Math.ceil(text.length * clamp(sp / dur)) : 0;
        const typing = now && n < text.length;
        const cursor = (now || (i === b.words.length - 1 && said)) && (typing || Math.floor(f / (fps * 0.4)) % 2 === 0);
        return (
          <span key={i} style={{ ...base, color: "#fff" }}>
            <span>{text.slice(0, n)}</span><span style={{ opacity: 0 }}>{text.slice(n)}</span>
            {cursor ? <span style={{ position: "absolute", left: `${(n / Math.max(1, text.length)) * 100}%`, top: "8%", width: fs * 0.42, height: "84%", background: highlight }} /> : null}
          </span>
        );
      }
      case "neon": {
        const c = now ? highlight : "#7DF9FF";
        const flicker = said && sp < 0.22 ? (random(`n${i}${b.from}${Math.floor(sp * 30)}`) > 0.45 ? 1 : 0.25) : 1;
        return <span key={i} style={{ ...base, letterSpacing: "0.02em", color: said ? "#FFFFFF" : "rgba(255,255,255,.25)", opacity: flicker,
          textShadow: said ? `0 0 4px ${c}, 0 0 12px ${c}, 0 0 26px ${c}, 0 0 48px ${c}` : "none", WebkitTextStroke: said ? `2px ${c}` : undefined }}>{text}</span>;
      }
      case "highlighter": {
        const m = now ? eOut(clamp(sp / 0.2)) : 0;
        return (
          <span key={i} style={{ ...base, color: m > 0.5 ? "#111" : "#fff", padding: "0 10px", ...(m > 0.5 ? {} : { ...stroke(0.06), textShadow: shadow }), zIndex: 1 }}>
            <span style={{ position: "absolute", left: 0, right: 0, top: "12%", bottom: "6%", background: highlight, borderRadius: 10, transform: `skewX(-8deg) scaleX(${m})`, transformOrigin: "left", zIndex: -1 }} />
            {text}
          </span>
        );
      }
      case "bubble":
        return <span key={i} style={{ ...base, color: now ? E.accent : "#111", letterSpacing: "-0.01em" }}>{text}</span>;
      case "behind":
        return <span key={i} style={{ ...base, lineHeight: 0.9, color: highlight === E.sticker ? "#fff" : highlight, opacity: said ? 1 : 0,
          transform: `translateY(${said ? (1 - eOut(clamp(sp / 0.25))) * 60 : 60}px)`, textShadow: "0 12px 40px rgba(0,0,0,.35)" }}>{text}</span>;
      case "elegant": {
        const a = said ? eOut(clamp(sp / 0.3)) : 0;
        return <span key={i} style={{ ...base, fontFamily: now ? fontFamily("playfair-italic") : fam, color: now ? highlight : "#fff", opacity: a,
          transform: `translateY(${(1 - a) * 18}px)`, textShadow: "0 3px 16px rgba(0,0,0,.55)", letterSpacing: "0.005em" }}>{text}</span>;
      }
      case "3d": {
        const depth = Array.from({ length: 10 }, (_, k) => `${k + 1}px ${k + 1}px 0 #5A3A00`).join(", ");
        return <span key={i} style={{ ...base, color: now ? highlight : "#fff", ...stroke(0.05, "#111"), textShadow: `${depth}, 12px 14px 22px rgba(0,0,0,.5)`,
          transform: `rotate(${now ? -3 : 0}deg) scale(${now ? 1 + 0.1 * clamp(jump) : said ? 1 : 0.92})`, opacity: said ? 1 : 0.55 }}>{text}</span>;
      }
      case "retro": {
        const pal = ["#FF4D4D", "#FFD60A", "#4DFF88", "#4DD2FF", "#FF7BF2"];
        const visible = said && sp >= 0;
        const step = visible ? Math.min(1, Math.floor(sp / 0.05) / 3) : 0;
        return <span key={i} style={{ ...base, lineHeight: 1.35, color: pal[(Math.round(b.from * 10) + i) % pal.length], textShadow: "6px 6px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000",
          opacity: visible ? 1 : 0, transform: `scale(${lerp(0.4, 1, step)})` }}>{text}</span>;
      }
      case "handwritten": {
        const dur = Math.max(0.15, Math.min(0.45, p.end - p.start));
        const r = said ? clamp(sp / dur) : 0;
        return (
          <span key={i} style={{ ...base, color: now ? highlight : "#fff", textShadow: "0 3px 12px rgba(0,0,0,.6)", clipPath: `inset(-20% ${(1 - r) * 100}% -20% -5%)` }}>
            {text}
            {now ? (
              <svg viewBox="0 0 100 12" preserveAspectRatio="none" style={{ position: "absolute", left: "-2%", width: "104%", bottom: "-4%", height: fs * 0.16, overflow: "visible" }}>
                <path d="M2 8 C 30 3, 60 11, 98 5" fill="none" stroke={highlight} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp((sp - 0.1) / 0.3)} vectorEffect="non-scaling-stroke" />
              </svg>
            ) : null}
          </span>
        );
      }
      default: // classic and emoji
        return <span key={i} style={{ ...base, letterSpacing: "-0.02em", ...stroke(0.11), textShadow: shadow, color: now ? highlight : "#fff",
          transform: now ? `scale(${1 + 0.04 * clamp(jump)})` : undefined }}>{text}</span>;
    }
  };

  const gap = style === "impact" || style === "behind" ? `${fs * 0.02}px ${fs * 0.2}px` : `${fs * 0.08}px ${fs * 0.3}px`;
  const row = (
    <div style={{ position: "absolute", left: style === "behind" ? 20 : 60, right: style === "behind" ? 20 : 60, top: y - fs * 0.6, display: "flex", flexWrap: "wrap", justifyContent: "center", gap,
      transform: style === "pop" || style === "behind" || style === "elegant" ? undefined : style === "impact" ? `scale(${lerp(1.25, 1, eOut(clamp(sb / 0.15)))})` : `scale(${nn(0.92 + 0.08 * enterB)})` }}>
      {b.words.map(word)}
    </div>
  );

  if (style === "typewriter") {
    return (
      <div style={{ position: "absolute", left: 50, right: 50, top: y - fs * 0.75, display: "flex", justifyContent: "center" }}>
        <div style={{ background: "rgba(10,10,10,.72)", borderRadius: 18, padding: `${fs * 0.12}px ${fs * 0.3}px`, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${fs * 0.32}px`, maxWidth: W - 100 }}>
          {b.words.map(word)}
        </div>
      </div>
    );
  }
  if (style === "bubble") {
    const a = eBack(clamp(sb / 0.25), 1.8);
    return (
      <div style={{ position: "absolute", left: 70, right: 70, top: y - fs * 0.7, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", background: "#fff", borderRadius: 36, padding: `${fs * 0.32}px ${fs * 0.5}px`, display: "flex", flexWrap: "wrap", justifyContent: "center",
          gap: `${fs * 0.06}px ${fs * 0.28}px`, boxShadow: "0 14px 34px rgba(0,0,0,.3)", transform: `scale(${nn(a)})`, transformOrigin: "20% 100%", maxWidth: W - 160 }}>
          {b.words.map(word)}
          <svg width={48} height={34} viewBox="0 0 48 34" style={{ position: "absolute", left: 46, bottom: -26 }}><path d="M0 0 H40 L6 34 Z" fill="#fff" /></svg>
        </div>
      </div>
    );
  }
  if (style === "emoji") {
    const em = (layer.emojis ?? {}) as Record<string, string>;
    const withEmoji = b.words.map((p) => ({ p, e: Object.entries(em).find(([k]) => clean(k) === clean(p.text))?.[1] })).filter((x) => x.e && t >= x.p.start - 0.03);
    const last = withEmoji[withEmoji.length - 1];
    const sz = 200;
    return (
      <>
        {row}
        {last ? (() => {
          const a = eBack(clamp((t - last.p.start + 0.03) / 0.3), 2.2);
          return <Img src={staticFile(emojiSrc(last.e!))} onError={() => undefined} style={{ position: "absolute", left: W / 2 - sz / 2, top: y - fs * 0.6 - sz - 10, width: sz, height: sz,
            transform: `scale(${nn(a)}) rotate(${(1 - clamp(a)) * -25}deg)`, filter: "drop-shadow(0 8px 14px rgba(0,0,0,.35))" }} />;
        })() : null}
      </>
    );
  }
  if (style === "behind" && typeof layer._cutout === "string") {
    return (
      <AbsoluteFill>
        {row}
        <Img src={staticFile(`${layer._cutout}/${String(f).padStart(6, "0")}.webp`)} style={{ position: "absolute", width: W, height: H }} />
      </AbsoluteFill>
    );
  }
  return row;
};
