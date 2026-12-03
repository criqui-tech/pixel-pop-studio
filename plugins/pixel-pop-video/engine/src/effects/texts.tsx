// On-screen texts: title-behind, quote, keyword, section, countdown and poll.
// Ported from tipografia-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Ctx, Layer, SfxPlan, clamp, eBack, eIn, eInOut, eOut, faceBetween, finalStyle, fontFamily, lerp, nn, num } from "../lib/base";

const txt = (v: unknown, d = "") => (typeof v === "string" ? v : typeof v === "number" ? String(v) : d);
const useLife = (layer: Layer) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps, s = t - layer.from, L = layer.to - layer.from;
  return { f, fps, t, s, L, inside: s >= -0.02 && s <= L + 0.02, out: eIn(clamp((s - (L - 0.3)) / 0.3)) };
};
const fontOf = (layer: Layer, def: string) => (typeof layer.font === "string" && layer.font ? layer.font : def);
// Default fonts of each text effect (for preloading). The brand's heading font wins where it makes sense.
export const textFonts = (layer: Layer, ctx: Ctx): string[] => {
  const E = finalStyle(ctx.style);
  const own = typeof layer.font === "string" && layer.font ? [layer.font] : [];
  switch (layer.effect) {
    case "title-behind": case "keyword": return own.length ? own : ["anton"];
    case "quote": return [...(own.length ? own : ["playfair"]), "playfair", "playfair-italic", E.font];
    case "countdown": return [...(own.length ? own : ["anton", "space-grotesk"]), E.font];
    case "section": case "poll": return [...(own.length ? own : [E.titleFont]), E.font, "anton"];
    default: return own;
  }
};
// Below the face (Reels safe zone).
const belowFace = (ctx: Ctx, layer: Layer, H: number) => {
  const c = faceBetween(ctx.faces, layer.from, layer.to);
  return Math.min(H * 0.74, Math.max(H * 0.58, (c.y + c.h) * H + 110));
};
const yOf = (layer: Layer, H: number, auto: number) =>
  typeof layer.y === "number" ? layer.y * H : layer.position === "top" ? H * 0.12 : layer.position === "center" ? H * 0.42 : layer.position === "bottom" ? H * 0.66 : auto;

// Splits a text into short lines (or keeps the user's line breaks: "\n" or "/").
export const linesOf = (text: string, maxChars: number) => {
  if (/[\n/]/.test(text)) return text.split(/\s*[\n/]\s*/).filter(Boolean);
  const ws = text.split(/\s+/).filter(Boolean), out: string[] = [];
  let cur = "";
  for (const w of ws) { if (cur && (cur + " " + w).length > maxChars) { out.push(cur); cur = w; } else cur = cur ? cur + " " + w : w; }
  if (cur) out.push(cur);
  return out;
};

// =====================================================================
// TITLE BEHIND: giant text behind the person (the person stays in front)
// =====================================================================
export const TitleBehind: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const upper = layer.uppercase !== false;
  const lines = linesOf(txt(layer.text), 9).map((l) => (upper ? l.toUpperCase() : l));
  const font = fontOf(layer, "anton");
  const charW = num(layer.char_width, 0.53);
  const c = faceBetween(ctx.faces, layer.from, layer.to);
  const sizes = lines.map((l) => Math.min(num(layer.size, 380), (W - 40) / Math.max(1, l.length * charW)));
  const total = sizes.reduce((n, x) => n + x * 0.9, 0);
  const center = typeof layer.y === "number" ? layer.y * H : (c.y + c.h * 0.05) * H;
  let top = center - total / 2;
  const color = txt(layer.color, "#FFFFFF");
  return (
    <AbsoluteFill style={{ opacity: 1 - v.out }}>
      {lines.map((l, i) => {
        const fs = sizes[i], y0 = top;
        top += fs * 0.9;
        return (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: y0, height: fs * 0.95, display: "flex", justifyContent: "center", overflow: "hidden" }}>
            {[...l].map((ch, k) => {
              const a = eOut(clamp((v.s - i * 0.12 - k * 0.03) / 0.4));
              return <span key={k} style={{ fontFamily: fontFamily(font), fontSize: fs, lineHeight: 1, color: i === Number(layer.accent_line ?? -1) ? E.sticker : color, whiteSpace: "pre",
                display: "inline-block", transform: `translateY(${(1 - a) * fs}px)`, textShadow: "0 10px 40px rgba(0,0,0,.25)" }}>{ch}</span>;
            })}
          </div>
        );
      })}
      {typeof layer._cutout === "string" ? (
        <Img src={staticFile(`${layer._cutout}/${String(v.f).padStart(6, "0")}.webp`)} style={{ position: "absolute", width: W, height: H }} />
      ) : null}
    </AbsoluteFill>
  );
};
export const titleBehindSounds = (c: Layer): SfxPlan[] => [{ file: "whoosh.wav", at: c.from, vol: 0.35 }];

// =====================================================================
// QUOTE: highlighted sentence with big quote marks and author
// =====================================================================
export const Quote: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const text = txt(layer.text), author = txt(layer.author);
  const ws = text.split(/\s+/).filter(Boolean);
  const fs = num(layer.size, text.length > 90 ? 50 : text.length > 55 ? 58 : 68);
  const top = yOf(layer, H, belowFace(ctx, layer, H) - 40);
  const accent = txt(layer.color, E.sticker);
  const font = fontOf(layer, "playfair");
  const step = Math.min(0.08, (v.L * 0.5) / Math.max(1, ws.length));
  const marked = txt(layer.highlight).toLowerCase().split(/\s+/).filter(Boolean).map((x) => x.replace(/[^\p{L}\p{N}]/gu, ""));
  const open = eBack(clamp(v.s / 0.4), 1.6);
  return (
    <AbsoluteFill style={{ opacity: 1 - v.out }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: top - 160, bottom: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,.62) 22%, rgba(0,0,0,.78) 100%)", opacity: eOut(clamp(v.s / 0.3)) }} />
      <div style={{ position: "absolute", left: 80, right: 80, top }}>
        <div style={{ fontFamily: fontFamily("playfair"), fontSize: 220, lineHeight: 0.6, height: 110, color: accent, transform: `scale(${nn(open)})`, transformOrigin: "left top" }}>“</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: `${fs * 0.1}px ${fs * 0.24}px`, marginTop: 10 }}>
          {ws.map((w, i) => {
            const a = eOut(clamp((v.s - 0.2 - i * step) / 0.35));
            const hl = marked.includes(w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""));
            return <span key={i} style={{ fontFamily: fontFamily(hl ? "playfair-italic" : font), fontSize: fs, lineHeight: 1.18, color: hl ? accent : "#fff", opacity: a,
              transform: `translateY(${(1 - a) * 16}px)`, display: "inline-block" }}>{w}</span>;
          })}
        </div>
        {author ? (
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 34, opacity: eOut(clamp((v.s - 0.3 - ws.length * step) / 0.4)) }}>
            <div style={{ width: lerp(0, 70, eOut(clamp((v.s - 0.3 - ws.length * step) / 0.4))), height: 4, background: accent, borderRadius: 2 }} />
            <span style={{ fontFamily: fontFamily(E.font), fontSize: 34, color: "rgba(255,255,255,.85)", letterSpacing: "0.04em" }}>{author}</span>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
export const quoteSounds = (c: Layer): SfxPlan[] => [{ file: "swoosh_up.wav", at: c.from, vol: 0.3 }];

// =====================================================================
// KEYWORD: one huge word that hits the screen
// =====================================================================
export const Keyword: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const text = layer.uppercase === false ? txt(layer.text) : txt(layer.text).toUpperCase();
  const font = fontOf(layer, "anton");
  const lines = linesOf(text, 10);
  const maxLen = Math.max(...lines.map((l) => l.length), 1);
  const fs = Math.min(num(layer.size, 400), (W - 70) / (maxLen * num(layer.char_width, 0.5)));
  const full = layer.fullscreen === true;
  const bg = txt(layer.background, E.accent);
  const cp = faceBetween(ctx.faces, layer.from, layer.to);
  const textH = lines.length * fs * 0.92;
  const y = full ? H / 2 : yOf(layer, H, Math.min(H * 0.8 - textH / 2, Math.max(belowFace(ctx, layer, H), (cp.y + cp.h) * H + 50 + textH / 2)));
  const hit = eOut(clamp(v.s / 0.16));
  const shake = v.s < 0.2 ? Math.sin(v.s * 90) * (1 - v.s / 0.2) * 10 : 0;
  return (
    <AbsoluteFill style={{ opacity: 1 - v.out }}>
      {full ? <AbsoluteFill style={{ background: bg, opacity: eOut(clamp(v.s / 0.1)) }} /> : null}
      <div style={{ position: "absolute", left: 0, right: 0, top: y - textH / 2, display: "flex", flexDirection: "column", alignItems: "center",
        transform: `translateX(${shake}px) scale(${lerp(1.7, 1, hit) * (1 + 0.03 * clamp((v.s - 0.16) / Math.max(0.1, v.L)))})` }}>
        {lines.map((l, i) => (
          <div key={i} style={{ fontFamily: fontFamily(font), fontSize: fs, lineHeight: 0.92, color: txt(layer.color, full ? "#fff" : E.sticker), opacity: hit, whiteSpace: "pre",
            WebkitTextStroke: full ? undefined : `${fs * 0.03}px #000`, paintOrder: "stroke fill", textShadow: full ? "none" : "0 14px 40px rgba(0,0,0,.5)" }}>{l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
export const keywordSounds = (c: Layer): SfxPlan[] => [{ file: "impact.wav", at: c.from, vol: 0.45 }];

// =====================================================================
// SECTION: section divider ("Part 2", "Step 3") above the face or full screen
// =====================================================================
export const Section: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const label = txt(layer.label, "PART 1"), title = txt(layer.title);
  const font = fontOf(layer, E.titleFont);
  const accent = txt(layer.color, E.sticker);
  if (layer.mode === "fullscreen") {
    const curtain = eInOut(clamp(v.s / 0.35)), leave = eInOut(clamp((v.s - (v.L - 0.35)) / 0.35));
    const number = label.match(/\d+/)?.[0];
    return (
      <AbsoluteFill style={{ background: txt(layer.background, "#111"), clipPath: `inset(0 ${leave * 100}% 0 ${(1 - curtain) * 100}%)` }}>
        {number ? <div style={{ position: "absolute", right: -40, bottom: -120, fontFamily: fontFamily("anton"), fontSize: 900, lineHeight: 1, color: "rgba(255,255,255,.07)" }}>{number}</div> : null}
        <div style={{ position: "absolute", left: 90, right: 90, top: H * 0.4 }}>
          <div style={{ fontFamily: fontFamily(E.font), fontSize: 40, letterSpacing: "0.3em", color: accent, opacity: eOut(clamp((v.s - 0.3) / 0.3)) }}>{label.toUpperCase()}</div>
          <div style={{ width: lerp(0, 160, eOut(clamp((v.s - 0.35) / 0.4))), height: 8, background: accent, margin: "26px 0 30px", borderRadius: 4 }} />
          <div style={{ fontFamily: fontFamily(font), fontSize: title.length > 22 ? 88 : 112, lineHeight: 1.02, color: "#fff", letterSpacing: "-0.02em",
            opacity: eOut(clamp((v.s - 0.45) / 0.35)), transform: `translateY(${(1 - eOut(clamp((v.s - 0.45) / 0.35))) * 40}px)` }}>{title}</div>
        </div>
      </AbsoluteFill>
    );
  }
  const c = faceBetween(ctx.faces, layer.from, layer.to);
  const top = typeof layer.y === "number" ? layer.y * H : Math.max(H * 0.08, c.y * H - 300);
  const a = eOut(clamp(v.s / 0.4));
  return (
    <div style={{ position: "absolute", left: 70, top, opacity: 1 - v.out, transform: `translateX(${-v.out * 60}px)` }}>
      <div style={{ display: "inline-block", background: accent, color: E.stickerText, fontFamily: fontFamily(E.font), fontSize: 34, letterSpacing: "0.18em", padding: "10px 22px", borderRadius: 10,
        clipPath: `inset(0 ${(1 - a) * 100}% 0 0)` }}>{label.toUpperCase()}</div>
      {title ? (
        <div style={{ marginTop: 14, maxWidth: W - 140, overflow: "hidden" }}>
          <div style={{ fontFamily: fontFamily(font), fontSize: title.length > 24 ? 70 : 88, lineHeight: 1.04, color: "#fff", letterSpacing: "-0.02em", textShadow: "0 6px 24px rgba(0,0,0,.55)",
            transform: `translateY(${(1 - eOut(clamp((v.s - 0.2) / 0.4))) * 110}%)` }}>{title}</div>
        </div>
      ) : null}
    </div>
  );
};
export const sectionSounds = (c: Layer): SfxPlan[] => [{ file: c.mode === "fullscreen" ? "whoosh.wav" : "swoosh_up.wav", at: c.from, vol: 0.35 }];

// =====================================================================
// COUNTDOWN: big 3-2-1, or an offer clock (HH:MM:SS) that ticks down live
// =====================================================================
const toSec = (s: string) => s.split(":").map(Number).reduce((n, x) => n * 60 + (isFinite(x) ? x : 0), 0);
const toClock = (n: number) => { const s = Math.max(0, Math.floor(n)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return [h, m, x].map((k) => String(k).padStart(2, "0")); };
export const Countdown: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const accent = txt(layer.color, E.accent);
  if (layer.mode === "clock") {
    const parts = toClock(toSec(txt(layer.time, "00:10:00")) - v.s);
    const units = Array.isArray(layer.units) && layer.units.length === 3 ? (layer.units as unknown[]).map((x) => txt(x)) : ["HRS", "MIN", "SEC"];
    const top = yOf(layer, H, belowFace(ctx, layer, H));
    const a = eBack(clamp(v.s / 0.4), 1.6);
    return (
      <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - v.out, transform: `scale(${nn(a)})` }}>
        {txt(layer.text) ? <div style={{ fontFamily: fontFamily(E.font), fontSize: 38, color: "#fff", marginBottom: 16, textShadow: "0 3px 12px rgba(0,0,0,.6)", letterSpacing: "0.04em" }}>{txt(layer.text)}</div> : null}
        <div style={{ display: "flex", gap: 14 }}>
          {parts.map((p, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", background: "#111", borderRadius: 22, padding: "14px 20px", minWidth: 150, boxShadow: "0 16px 36px rgba(0,0,0,.35)" }}>
              <span style={{ fontFamily: fontFamily(fontOf(layer, "space-grotesk")), fontSize: 100, lineHeight: 1, color: "#fff", fontVariantNumeric: "tabular-nums" }}>{p}</span>
              <span style={{ fontFamily: fontFamily(E.font), fontSize: 22, color: accent, letterSpacing: "0.2em", marginTop: 6 }}>{units[i]}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }
  const n = Math.max(1, Math.round(num(layer.start, 3)));
  const end = txt(layer.final);
  const spans = n + (end ? 1 : 0), d = v.L / spans;
  const k = Math.min(spans - 1, Math.floor(v.s / d)), sk = v.s - k * d;
  const value = k < n ? String(n - k) : end;
  const hit = eBack(clamp(sk / 0.25), 2);
  const cc = faceBetween(ctx.faces, layer.from, layer.to);
  const r = 200, cy = typeof layer.y === "number" ? layer.y * H : Math.min(H * 0.72, Math.max(H * 0.5, (cc.y + cc.h) * H + r + 50));
  const prog = clamp(sk / d);
  return (
    <AbsoluteFill style={{ opacity: 1 - v.out }}>
      {layer.dim !== false ? <AbsoluteFill style={{ background: "rgba(0,0,0,.45)", opacity: eOut(clamp(v.s / 0.2)) }} /> : null}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <circle cx={W / 2} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,.25)" strokeWidth={14} />
        {k < n ? <circle cx={W / 2} cy={cy} r={r} fill="none" stroke={accent} strokeWidth={14} strokeLinecap="round" strokeDasharray={2 * Math.PI * r}
          strokeDashoffset={2 * Math.PI * r * prog} transform={`rotate(-90 ${W / 2} ${cy})`} /> : null}
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: cy - 160, height: 320, display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: fontFamily(fontOf(layer, "anton")), fontSize: value.length > 3 ? 130 : 260, color: "#fff", transform: `scale(${nn(hit)})`, textShadow: "0 12px 40px rgba(0,0,0,.5)" }}>{value}</div>
    </AbsoluteFill>
  );
};
export const countdownSounds = (c: Layer): SfxPlan[] => {
  if (c.mode === "clock") return [{ file: "pop.wav", at: c.from, vol: 0.35 }];
  const n = Math.max(1, Math.round(num(c.start, 3))), tr = n + (typeof c.final === "string" && c.final ? 1 : 0), d = (c.to - c.from) / tr;
  return Array.from({ length: tr }, (_, k) => ({ file: k < n ? "tick.wav" : "ding.wav", at: c.from + k * d, vol: 0.45 }));
};

// =====================================================================
// POLL: poll-style card that invites comments
// =====================================================================
export const Poll: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const question = txt(layer.question);
  const options = (Array.isArray(layer.options) ? layer.options : []).map((x) => txt(x)).slice(0, 4);
  const pct = (Array.isArray(layer.percentages) ? layer.percentages : []).map((x) => num(x, 0));
  const chosen = typeof layer.chosen === "number" ? layer.chosen : -1;
  const accent = txt(layer.color, E.accent);
  const width = W - 200;
  const top = yOf(layer, H, belowFace(ctx, layer, H) - 30);
  const a = eBack(clamp(v.s / 0.45), 1.5);
  const tTap = 0.6 + options.length * 0.12;
  const showPct = pct.length === options.length ? eOut(clamp((v.s - tTap - 0.2) / 0.7)) : 0;
  return (
    <div style={{ position: "absolute", left: (W - width) / 2, top, width, background: "#fff", borderRadius: 34, padding: "34px 34px 30px",
      boxShadow: "0 24px 60px rgba(0,0,0,.35)", opacity: 1 - v.out, transform: `scale(${nn(a)}) rotate(${(1 - clamp(a)) * -4}deg)` }}>
      <div style={{ fontFamily: fontFamily(fontOf(layer, E.titleFont)), fontSize: question.length > 40 ? 44 : 52, lineHeight: 1.1, color: "#111", textAlign: "center", marginBottom: 26 }}>{question}</div>
      {options.map((o, i) => {
        const ap = eOut(clamp((v.s - 0.35 - i * 0.12) / 0.3));
        const sel = i === chosen && v.s > tTap;
        const p = pct[i] ?? 0;
        return (
          <div key={i} style={{ position: "relative", height: 84, borderRadius: 20, background: "#F1F1F3", marginTop: i ? 14 : 0, overflow: "hidden", opacity: ap,
            transform: `translateY(${(1 - ap) * 20}px)`, outline: sel ? `4px solid ${accent}` : "none" }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p * showPct}%`, background: sel ? accent : "#D9D9DE", opacity: sel ? 0.9 : 1 }} />
            <div style={{ position: "absolute", inset: "0 26px", display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: fontFamily(E.font), fontSize: 36, color: "#111" }}>
              <span>{o}</span>{showPct > 0 ? <span>{Math.round(p * showPct)}%</span> : null}
            </div>
          </div>
        );
      })}
      {chosen >= 0 && v.s > tTap - 0.3 && v.s < tTap + 0.5 ? (
        <div style={{ position: "absolute", left: width * 0.72, top: 34 + 26 + 60 + chosen * 98 + 20, width: 70, height: 70, borderRadius: 99, background: "rgba(0,0,0,.18)",
          border: "4px solid rgba(0,0,0,.35)", transform: `scale(${1 - 0.2 * Math.sin(clamp((v.s - tTap + 0.3) / 0.8) * Math.PI)})` }} />
      ) : null}
    </div>
  );
};
export const pollSounds = (c: Layer): SfxPlan[] => [{ file: "pop.wav", at: c.from, vol: 0.4 },
  ...(typeof c.chosen === "number" ? [{ file: "click.wav", at: c.from + 0.6 + (Array.isArray(c.options) ? c.options.length : 2) * 0.12, vol: 0.4 }] : [])];
