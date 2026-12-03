// Shared pieces used by every effect: types, animation, fonts, faces and sounds.
// Forked from efectos-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
import React from "react";
import { Audio, Sequence, continueRender, delayRender, staticFile, useVideoConfig } from "remotion";
import { fontFile } from "./catalog";

export type Face = { t: number; x: number; y: number; w: number; h: number }; // normalized 0..1 over the output frame
export type Style = {
  font?: string;          // body font: file inside public/fonts, or a catalog id/name (Montserrat by default)
  titleFont?: string;     // heading font
  captionFont?: string;   // if set, every caption style uses it (unless the layer asks for another font)
  bg?: string; text?: string; muted?: string; accent?: string; sticker?: string; stickerText?: string;
};
// A layer = one effect applied over a time range of the video. Options depend on the effect.
export type Layer = { effect: string; from: number; to: number; [option: string]: unknown };
export type Plan = {
  video: string;          // path inside public/ (set by render.mjs)
  duration: number;       // frames (set by render.mjs)
  fps: number;            // (set by render.mjs)
  width?: number; height?: number;   // original video size (set by render.mjs)
  output?: { w: number; h: number }; // final video size (set by render.mjs from "format")
  format?: string;        // "original" (default), "vertical", "horizontal", "square" or "portrait"
  faces?: Face[];         // (set by render.mjs)
  style?: Style;
  sound?: boolean;        // effect sounds (on by default)
  _alpha?: boolean;       // video with transparency (remove-bg); set by render.mjs
  layers: Layer[];
};
// What graphic effects receive.
export type Ctx = { style?: Style; faces?: Face[]; video?: string; width?: number; height?: number };
export type SfxPlan = { file: string; at: number; vol?: number; src?: string };  // src: path inside public/ (library sounds copied by render.mjs)

export const BASE_STYLE: Required<Style> = {
  font: "Montserrat-ExtraBold.ttf", titleFont: "Montserrat-Black.ttf", captionFont: "",
  bg: "#FFFFFF", text: "#111111", muted: "#8A8A8A", accent: "#FF3B30", sticker: "#FFD60A", stickerText: "#111111",
};
export const finalStyle = (s?: Style): Required<Style> => ({ ...BASE_STYLE, ...(s ?? {}) });

// ---------- animation ----------
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const eOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const eIn = (t: number) => Math.pow(clamp(t), 3);
export const eInOut = (t: number) => { const x = clamp(t); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const eBack = (t: number, s = 1.7) => { const x = clamp(t) - 1; return 1 + (s + 1) * x * x * x + s * x * x; };
export const num = (v: unknown, def: number) => (typeof v === "number" && isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && isFinite(+v) ? +v : def);
// Never-negative: wrap scale()/size/blur values driven by easing with overshoot (the "kinetic" fix).
export const nn = (x: number) => Math.max(0, x);

// ---------- fonts ----------
const loaded = new Set<string>();
const familyOf = (file: string) => "F_" + file.replace(/[^a-zA-Z0-9]/g, "_");
// Accepts a catalog id ("anton"), a name ("Bebas Neue") or a file in public/fonts.
export const fontFamily = (font: string) => familyOf(fontFile(font)) + ", sans-serif";
export const useFonts = (fonts: string[]) => {
  const files = [...new Set(fonts.filter((x) => typeof x === "string" && x).map(fontFile))];
  const pending = files.filter((a) => !loaded.has(a));
  const [h] = React.useState(() => (pending.length ? delayRender("fonts") : null));
  React.useEffect(() => {
    if (!h) return;
    Promise.all(pending.map((a) => new FontFace(familyOf(a), `url(${staticFile("fonts/" + a)})`, { weight: "1 1000" }).load()
      .then((f) => { (document.fonts as unknown as Set<FontFace>).add(f); loaded.add(a); })))
      .catch((e) => console.warn("font", e)).finally(() => continueRender(h));
  }, [h]); // eslint-disable-line react-hooks/exhaustive-deps
};

// ---------- faces ----------
const DEFAULT_FACE: Face = { t: 0, x: 0.375, y: 0.2, w: 0.25, h: 0.18 };
// Average face box between two seconds.
export const faceBetween = (faces: Face[] | undefined, from: number, to: number): Face => {
  const sel = (faces ?? []).filter((c) => c.t >= from - 0.2 && c.t <= to + 0.2 && c.w > 0);
  if (!sel.length) return { ...DEFAULT_FACE, t: from };
  const avg = (k: keyof Face) => sel.reduce((s, c) => s + c[k], 0) / sel.length;
  return { t: from, x: avg("x"), y: avg("y"), w: avg("w"), h: avg("h") };
};
// Smoothed face at one instant (average of ±window seconds).
export const faceAt = (faces: Face[] | undefined, t: number, window = 0.4): Face => faceBetween(faces, t - window + 0.2, t + window - 0.2);

// ---------- sound ----------
export const Sfx: React.FC<SfxPlan> = ({ file, at, vol = 0.5, src }) => {
  const { fps } = useVideoConfig();
  return (
    <Sequence from={Math.max(0, Math.round(at * fps))} durationInFrames={Math.round(fps * 2)} layout="none">
      <Audio src={staticFile(src ?? "sfx/" + file)} volume={vol} />
    </Sequence>
  );
};
