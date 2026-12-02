// Production graphics for longer videos: lower third, social banner, progress bar, chapter card, end screen,
// and two light-based transitions drawn over a cut (light leak, film burn).
// All of them read colors and fonts from the plan's style (the brand's design system).
import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Ctx, Layer, SfxPlan, clamp, eBack, eIn, eInOut, eOut, faceBetween, finalStyle, fontFamily, lerp, num } from "../lib/base";

const txt = (v: unknown, d = "") => (typeof v === "string" ? v : typeof v === "number" ? String(v) : d);
const useLife = (layer: Layer, inDur = 0.45, outDur = 0.35) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps, s = t - layer.from, L = layer.to - layer.from;
  return { t, s, L, inside: s >= -0.02 && s <= L + 0.02, enter: eOut(clamp(s / inDur)), exit: eIn(clamp((s - (L - outDur)) / outDur)) };
};
const shadow = "0 18px 44px rgba(0,0,0,.30), 0 3px 10px rgba(0,0,0,.14)";
// vertical video safe zone (see platform-specs): keep clear of the UI
const safe = (W: number, H: number) => (H >= W * 1.3 ? { top: 0.12 * H, bottom: 0.78 * H, side: 60 } : { top: 0.06 * H, bottom: 0.9 * H, side: 0.05 * W });

// =====================================================================
// LOWER THIRD: name + role (or topic) bar that slides in from the side
// options: title, subtitle, side ("left" | "right"), y (0..1), style ("bar" | "pill" | "minimal")
// =====================================================================
export const LowerThird: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const z = safe(W, H);
  const title = txt(layer.title ?? layer.name), sub = txt(layer.subtitle ?? layer.role);
  const right = layer.side === "right";
  const face = faceBetween(ctx.faces, layer.from, layer.to);
  const auto = Math.min(z.bottom - 170, Math.max((face.y + face.h) * H + 80, H * 0.62));
  const top = typeof layer.y === "number" ? layer.y * H : auto;
  const look = String(layer.look ?? layer.style ?? "bar");
  const k = v.enter * (1 - v.exit);
  const slide = (1 - v.enter) * 120 + v.exit * 80;
  const box: React.CSSProperties = look === "minimal"
    ? { padding: "10px 0" }
    : { background: look === "pill" ? E.bg : E.bg, borderRadius: look === "pill" ? 999 : 14, padding: look === "pill" ? "18px 40px" : "18px 30px", boxShadow: shadow };
  return (
    <div style={{ position: "absolute", top, [right ? "right" : "left"]: z.side, display: "flex", flexDirection: right ? "row-reverse" : "row", alignItems: "stretch",
      opacity: k, transform: `translateX(${(right ? 1 : -1) * slide}px)` }}>
      {look !== "pill" ? <div style={{ width: 12, borderRadius: 6, background: E.accent, [right ? "marginLeft" : "marginRight"]: 14, transformOrigin: "bottom", transform: `scaleY(${eBack(clamp(v.s / 0.35))})` }} /> : null}
      <div style={{ ...box, textAlign: right ? "right" : "left" }}>
        <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: W < H ? 54 : 48, color: look === "minimal" ? "#fff" : E.text, lineHeight: 1.05, whiteSpace: "nowrap",
          textShadow: look === "minimal" ? "0 3px 14px rgba(0,0,0,.6)" : undefined }}>{title}</div>
        {sub ? <div style={{ fontFamily: fontFamily(E.font), fontSize: W < H ? 32 : 28, marginTop: 8, whiteSpace: "nowrap",
          color: look === "minimal" ? E.accent : E.muted, opacity: eOut(clamp((v.s - 0.2) / 0.35)) }}>{sub}</div> : null}
      </div>
    </div>
  );
};
export const lowerThirdSounds = (c: Layer): SfxPlan[] => [{ file: "whoosh.wav", at: c.from, vol: 0.22 }];

// =====================================================================
// SOCIAL BANNER: platform handle(s) + follow invite (never "follow me for more")
// options: handles: [{platform: "instagram", handle: "@brand"}], text ("Más tutoriales así en el perfil"), position ("top" | "bottom")
// =====================================================================
const ICONS: Record<string, string> = { instagram: "IG", tiktok: "TT", youtube: "YT", linkedin: "in", x: "X", facebook: "f", whatsapp: "WA", web: "www" };
export const SocialBanner: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer, 0.5, 0.35);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const z = safe(W, H);
  const handles = (Array.isArray(layer.handles) ? layer.handles : []) as { platform?: string; handle?: string }[];
  const text = txt(layer.text);
  const top = layer.position === "top" ? z.top + 20 : z.bottom - 150 - (text ? 50 : 0);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
      opacity: 1 - v.exit, transform: `translateY(${(1 - v.enter) * 60 + v.exit * 30}px)` }}>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center", maxWidth: W - 2 * z.side }}>
        {handles.map((h, i) => {
          const d = eBack(clamp((v.s - 0.08 * i) / 0.4), 1.6);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, background: E.bg, borderRadius: 999, padding: "12px 28px 12px 12px", boxShadow: shadow,
              transform: `scale(${Math.max(0, d)})` }}>
              <div style={{ width: 56, height: 56, borderRadius: 999, background: E.accent, color: E.bg, display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: fontFamily(E.titleFont), fontSize: 24 }}>{ICONS[String(h.platform ?? "").toLowerCase()] ?? "@"}</div>
              <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: W < H ? 40 : 34, color: E.text, whiteSpace: "nowrap" }}>{txt(h.handle)}</div>
            </div>
          );
        })}
      </div>
      {text ? <div style={{ fontFamily: fontFamily(E.font), fontSize: W < H ? 36 : 30, color: "#fff", textShadow: "0 3px 14px rgba(0,0,0,.6)",
        opacity: eOut(clamp((v.s - 0.3) / 0.4)), textAlign: "center", padding: `0 ${z.side}px` }}>{text}</div> : null}
    </div>
  );
};
export const socialBannerSounds = (c: Layer): SfxPlan[] => [{ file: "pop.wav", at: c.from + 0.05, vol: 0.3 }];

// =====================================================================
// PROGRESS BAR: thin bar that fills over the span (tutorials, long videos); optional step markers
// options: position ("top" | "bottom"), height (px), markers: [seconds], label
// =====================================================================
export const ProgressBar: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer, 0.3, 0.3);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const h = num(layer.height, 10);
  const z = safe(W, H);
  const top = layer.position === "bottom" ? z.bottom + 40 : Math.max(0, z.top - 60);
  const p = clamp(v.s / v.L);
  const markers = (Array.isArray(layer.markers) ? layer.markers : []) as number[];
  return (
    <div style={{ position: "absolute", left: z.side, right: z.side, top, height: h, borderRadius: h, background: "rgba(255,255,255,.28)", overflow: "visible",
      opacity: v.enter * (1 - v.exit) }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${p * 100}%`, borderRadius: h, background: E.accent }} />
      {markers.map((m, i) => {
        const x = clamp((m - layer.from) / v.L);
        return <div key={i} style={{ position: "absolute", left: `${x * 100}%`, top: -h * 0.6, width: h * 2.2, height: h * 2.2, marginLeft: -h * 1.1, borderRadius: 99,
          background: x <= p ? E.accent : "rgba(255,255,255,.7)", border: `3px solid ${E.bg}` }} />;
      })}
    </div>
  );
};

// =====================================================================
// CHAPTER CARD: section separator ("01 · El problema"); full screen or as a band over the video
// options: number, title, subtitle, mode ("full" | "band")
// =====================================================================
export const ChapterCard: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer, 0.5, 0.4);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const full = layer.mode !== "band";
  const n = txt(layer.number), title = txt(layer.title), sub = txt(layer.subtitle);
  const wipe = eInOut(clamp(v.s / 0.45)), out = eInOut(v.exit);
  const big = W < H ? 92 : 84;
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: full ? 0 : H * 0.36, height: full ? H : H * 0.28, background: E.bg,
        clipPath: `inset(0 ${out * 100}% 0 ${(1 - wipe) * 100}%)` }} />
      <div style={{ position: "relative", textAlign: "center", padding: "0 70px", opacity: eOut(clamp((v.s - 0.25) / 0.35)) * (1 - v.exit),
        transform: `translateY(${(1 - eOut(clamp((v.s - 0.25) / 0.4))) * 40}px)` }}>
        {n ? <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: big * 0.55, color: E.accent, letterSpacing: "0.12em" }}>{n.padStart(2, "0")}</div> : null}
        <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: big, color: E.text, lineHeight: 1.02, letterSpacing: "-0.02em" }}>{title}</div>
        {sub ? <div style={{ fontFamily: fontFamily(E.font), fontSize: big * 0.4, color: E.muted, marginTop: 18 }}>{sub}</div> : null}
      </div>
    </AbsoluteFill>
  );
};
export const chapterSounds = (c: Layer): SfxPlan[] => [{ file: "swoosh_up.wav", at: c.from, vol: 0.3 }];

// =====================================================================
// END SCREEN: single CTA + logo + handle, full screen over a brand background
// options: cta (text), subtitle, logo_file, handle, background ("brand" | "blur")
// =====================================================================
export const EndScreen: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer, ctx }) => {
  const v = useLife(layer, 0.55, 0.3);
  const { width: W, height: H } = useVideoConfig();
  if (!v.inside) return null;
  const E = finalStyle(ctx.style);
  const cta = txt(layer.cta), sub = txt(layer.subtitle), handle = txt(layer.handle);
  const logo = typeof layer.logo_file === "string" ? layer.logo_file : null;
  const bg = eOut(clamp(v.s / 0.4));
  const pop = eBack(clamp((v.s - 0.2) / 0.5), 1.4);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <AbsoluteFill style={{ background: layer.background === "blur" ? "rgba(0,0,0,.55)" : E.bg, opacity: bg, backdropFilter: layer.background === "blur" ? "blur(18px)" : undefined }} />
      <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 34, padding: "0 80px", textAlign: "center" }}>
        {logo ? <Img src={staticFile(logo)} style={{ maxWidth: W * 0.42, maxHeight: H * 0.14, objectFit: "contain", transform: `scale(${Math.max(0, pop)})` }} /> : null}
        <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: W < H ? 84 : 72, lineHeight: 1.05, color: layer.background === "blur" ? "#fff" : E.text,
          opacity: eOut(clamp((v.s - 0.35) / 0.4)), transform: `translateY(${(1 - eOut(clamp((v.s - 0.35) / 0.4))) * 30}px)` }}>{cta}</div>
        {sub ? <div style={{ fontFamily: fontFamily(E.font), fontSize: W < H ? 40 : 34, color: layer.background === "blur" ? "#eee" : E.muted, opacity: eOut(clamp((v.s - 0.5) / 0.4)) }}>{sub}</div> : null}
        {handle ? <div style={{ fontFamily: fontFamily(E.titleFont), fontSize: W < H ? 44 : 38, color: E.bg === E.accent ? E.text : E.accent, background: layer.background === "blur" ? E.bg : "transparent",
          padding: "10px 30px", borderRadius: 999, opacity: eOut(clamp((v.s - 0.6) / 0.4)) }}>{handle}</div> : null}
      </div>
    </AbsoluteFill>
  );
};
export const endScreenSounds = (c: Layer): SfxPlan[] => [{ file: "riser.wav", at: Math.max(0, c.from - 0.6), vol: 0.25 }, { file: "impact.wav", at: c.from + 0.2, vol: 0.3 }];

// =====================================================================
// LIGHT LEAK / FILM BURN: warm light sweeping over a cut (use as a transition: centered on the cut, 0.4–1 s)
// options: color (light leak), intensity
// =====================================================================
export const LightLeak: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer }) => {
  const v = useLife(layer, 0.01, 0.01);
  if (!v.inside) return null;
  const p = clamp(v.s / v.L), k = Math.sin(Math.PI * p) * clamp(num(layer.intensity, 1), 0, 1.5);
  const c = txt(layer.color, "#FFB36B");
  const x = lerp(-30, 130, p);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: k }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 90% at ${x}% 40%, ${c} 0%, rgba(255,120,60,.55) 35%, rgba(0,0,0,0) 70%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(${lerp(100, 140, p)}deg, rgba(255,240,200,0) 20%, rgba(255,235,190,.85) ${lerp(30, 70, p)}%, rgba(255,240,200,0) 85%)` }} />
    </AbsoluteFill>
  );
};
export const FilmBurn: React.FC<{ layer: Layer; ctx: Ctx }> = ({ layer }) => {
  const v = useLife(layer, 0.01, 0.01);
  const { fps } = useVideoConfig();
  if (!v.inside) return null;
  const p = clamp(v.s / v.L), k = Math.sin(Math.PI * p) * clamp(num(layer.intensity, 1), 0, 1.5);
  const flick = 0.85 + 0.15 * Math.sin(v.s * fps * 1.7);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: k * flick,
        background: `radial-gradient(circle at ${lerp(85, 40, p)}% ${lerp(15, 60, p)}%, #fff6d8 0%, #ffb02e ${lerp(8, 30, p)}%, #c4300c ${lerp(20, 55, p)}%, rgba(60,0,0,0) ${lerp(35, 85, p)}%)` }} />
      <AbsoluteFill style={{ background: "#fff3dc", opacity: Math.pow(Math.max(0, k - 0.7) / 0.3, 2) }} />
    </AbsoluteFill>
  );
};
export const lightSounds = (c: Layer): SfxPlan[] => [{ file: "whoosh.wav", at: c.from, vol: 0.2 }];
