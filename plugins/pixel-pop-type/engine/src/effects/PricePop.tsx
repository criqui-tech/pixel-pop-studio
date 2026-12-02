// /price-pop · Price tag with a discount that pops up next to the product without covering the face.
// Forked from efectos-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Ctx, SfxPlan, clamp, eBack, eIn, eOut, faceBetween, finalStyle, fontFamily, lerp, nn } from "../lib/base";

export type PriceCard = {
  product?: string;       // "Sérum de vitamina C"
  before?: string;        // "$89.900"
  now: string;            // "$59.900"
  discount?: string;      // "-33%" (computed when missing)
  note?: string;          // "Solo hoy" / "Envío gratis"
  from: number; to: number;   // seconds
  side?: "auto" | "left" | "right";
  y?: number;             // 0..1, top edge of the card (optional)
};

// ---------- prices ----------
type Price = { pre: string; n: number; suf: string; dec: number; thousandsSep: string; decSep: string };
const readPrice = (s?: string): Price | null => {
  if (!s) return null;
  const m = s.trim().match(/^([^\d]*)([\d][\d.,\s]*)([^\d]*)$/);
  if (!m) return null;
  let body = m[2].replace(/\s/g, "");
  let dec = 0, decSep = ",", thousandsSep = ".";
  const d = body.match(/([.,])(\d{1,2})$/);
  if (d && !(d[1] === "." && /\.\d{3}/.test(body) && d[2].length !== 2)) {
    // ends with 1 or 2 digits after a separator → they are decimals
    if (d[2].length <= 2) { dec = d[2].length; decSep = d[1]; thousandsSep = d[1] === "," ? "." : ","; body = body.slice(0, -d[0].length) + "." + d[2]; }
  }
  if (!dec) { const s1 = body.match(/[.,]/); thousandsSep = s1 ? s1[0] : "."; }
  const n = parseFloat(dec ? body.replace(/[.,](?=.*\.)/g, "") : body.replace(/[.,]/g, ""));
  return isFinite(n) ? { pre: m[1], n, suf: m[3], dec, thousandsSep, decSep } : null;
};
const write = (p: Price, n: number) => {
  const [int, frac] = n.toFixed(p.dec).split(".");
  const withThousands = int.replace(/\B(?=(\d{3})+(?!\d))/g, p.thousandsSep);
  return { pre: p.pre, num: frac ? withThousands + p.decSep + frac : withThousands, suf: p.suf };
};

// ---------- one card ----------
export const PricePop: React.FC<{ layer: PriceCard; ctx: Ctx }> = ({ layer: t, ctx: props }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const E = finalStyle(props.style);
  const fT = fontFamily(E.titleFont), fB = fontFamily(E.font);
  const s = f / fps - t.from;
  const length = t.to - t.from;
  if (s < -0.05 || s > length + 0.05) return null;
  const k = clamp((length - 0.35) / 2.3, 0.45, 1);           // compresses the choreography when the window is short
  const p = (a: number, d: number) => clamp((s - a * k) / (d * k));

  const before = readPrice(t.before), now = readPrice(t.now);
  const discount = t.discount ?? (before && now && before.n > now.n ? `-${Math.round((1 - now.n / before.n) * 100)}%` : undefined);

  // sizes
  const CW = 500;
  const nameLength = (t.product ?? "").length;
  const CH = 60 + (t.product ? (nameLength > 22 ? 80 : 44) : 0) + (before ? 52 : 0) + 120 + (t.note ? 70 : 0);
  const end = now ? write(now, now.n) : { pre: "", num: t.now, suf: "" };
  const fsPrice = Math.min(112, 392 / (end.num.length * 0.68 + end.pre.length * 0.4 + end.suf.length * 0.42));

  // placement: below the chin, on the side with more room; if it doesn't fit, above
  const c = faceBetween(props.faces, t.from, t.to);
  const belowFace = (c.y + c.h) * H;
  const bottomLimit = H * 0.86 - CH;                             // Reels safe zone at the bottom
  let top = t.y !== undefined ? t.y * H : clamp(belowFace + 70, H * 0.5, bottomLimit);
  if (t.y === undefined && belowFace + 70 > bottomLimit) top = H * 0.08;
  const cx = (c.x + c.w / 2) * W;
  const side = t.side && t.side !== "auto" ? t.side : cx > W * 0.58 ? "left" : cx < W * 0.42 ? "right" : "left";
  const left = side === "left" ? 56 : W - CW - 120;

  // choreography
  const enter = eBack(p(0, 0.42), 1.5);
  const exit = eIn(clamp((s - (length - 0.3)) / 0.3));
  const lands = 1.35;
  const roll = eOut(p(0.75, 0.6));
  const hit = s > lands * k ? Math.sin(clamp((s - lands * k) / (0.22 * k)) * Math.PI) : 0;
  const float = s > 1.6 * k ? Math.sin((s - 1.6 * k) * 2.4) * 4 : 0;
  const value = before && now ? lerp(before.n, now.n, roll) : now?.n ?? 0;
  const price = now ? write(now, roll >= 1 || !before ? now.n : value) : { pre: "", num: t.now, suf: "" };
  const strike = eOut(p(0.55, 0.25));
  const stamp = eBack(p(1.38, 0.3), 2.2);
  const shine = p(1.9, 0.6);

  return (
    <div style={{ position: "absolute", left, top, width: CW, transformOrigin: "30% 100%",
      transform: `translateY(${(1 - enter) * 90 + exit * 30 + float}px) scale(${nn(lerp(0.85, 1, enter) * lerp(1, 0.9, exit))}) rotate(${lerp(-7, -2, enter)}deg)`,
      opacity: clamp(enter * 3) * (1 - exit) }}>
      {/* card */}
      <div style={{ position: "relative", background: E.bg, borderRadius: 34, padding: "30px 34px 28px 66px", overflow: "hidden",
        boxShadow: "0 26px 60px rgba(0,0,0,.35), 0 4px 12px rgba(0,0,0,.18)" }}>
        {/* tag hole */}
        <div style={{ position: "absolute", left: 24, top: 34, width: 22, height: 22, borderRadius: 99, background: "rgba(0,0,0,.14)", boxShadow: "inset 0 2px 4px rgba(0,0,0,.25)" }} />
        {t.product ? (
          <div style={{ fontFamily: fB, fontSize: 27, lineHeight: 1.2, color: E.text, opacity: 0.8 * eOut(p(0.15, 0.25)), textTransform: "uppercase", letterSpacing: "0.04em",
            transform: `translateY(${(1 - eOut(p(0.15, 0.25))) * 14}px)`, maxWidth: 360 }}>{t.product}</div>
        ) : null}
        {before ? (
          <div style={{ position: "relative", display: "inline-block", marginTop: 10, fontFamily: fB, fontSize: 34, color: E.muted, opacity: eOut(p(0.3, 0.2)) }}>
            {t.before}
            <div style={{ position: "absolute", left: -4, top: "52%", height: 5, borderRadius: 4, background: E.accent, width: `calc(${strike * 100}% + ${strike * 8}px)`, transform: "rotate(-4deg)" }} />
          </div>
        ) : null}
        <div style={{ fontFamily: fT, color: E.text, lineHeight: 1, marginTop: 6, whiteSpace: "nowrap", letterSpacing: "-0.03em",
          transform: `scale(${1 + hit * 0.08})`, transformOrigin: "left center", opacity: before ? 1 : eOut(p(0.6, 0.2)) }}>
          <span style={{ fontSize: fsPrice * 0.55, verticalAlign: "top", position: "relative", top: fsPrice * 0.08 }}>{price.pre}</span>
          <span style={{ fontSize: fsPrice, fontVariantNumeric: "tabular-nums" }}>{price.num}</span>
          <span style={{ fontSize: fsPrice * 0.42 }}>{price.suf}</span>
        </div>
        {t.note ? (
          <div style={{ display: "inline-block", marginTop: 14, padding: "9px 20px", borderRadius: 999, background: E.accent, color: "#fff", fontFamily: fB, fontSize: 26,
            transform: `scale(${nn(eBack(p(1.6, 0.3)))})`, transformOrigin: "left center" }}>{t.note}</div>
        ) : null}
        {/* shine */}
        <div style={{ position: "absolute", top: -40, bottom: -40, width: 120, left: lerp(-200, CW + 100, shine), opacity: shine > 0 && shine < 1 ? 1 : 0,
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,.75), transparent)", transform: "rotate(18deg)" }} />
      </div>
      {/* discount stamp */}
      {discount ? (
        <div style={{ position: "absolute", right: -52, top: -56, width: 150, height: 150, borderRadius: 999, background: E.sticker, color: E.stickerText,
          display: "flex", alignItems: "center", justifyContent: "center", fontFamily: fT, fontSize: discount.length > 4 ? 38 : 46, letterSpacing: "-0.03em",
          boxShadow: "0 14px 30px rgba(0,0,0,.3)", border: "5px solid rgba(255,255,255,.9)",
          transform: `scale(${nn(lerp(2.2, 1, stamp)) * (stamp > 0 ? 1 : 0)}) rotate(${lerp(25, -14, stamp)}deg)`, opacity: clamp(stamp * 4) }}>{discount}</div>
      ) : null}
    </div>
  );
};

// Tag sounds: pop on entry, count ticks, ding when it lands and the stamp hit.
export const priceSounds = (t: PriceCard): SfxPlan[] => {
  const k = clamp((t.to - t.from - 0.35) / 2.3, 0.45, 1);
  const withRoll = !!(readPrice(t.before) && readPrice(t.now));
  const stamp = !!(t.discount || withRoll);
  return [
    { file: "pop.wav", at: t.from, vol: 0.55 },
    ...(withRoll ? [0.8, 0.92, 1.04, 1.16].map((a) => ({ file: "tick.wav", at: t.from + a * k, vol: 0.35 })) : []),
    { file: "ding.wav", at: t.from + 1.35 * k, vol: 0.32 },
    ...(stamp ? [{ file: "stamp.wav", at: t.from + 1.4 * k, vol: 0.6 }] : []),
  ];
};
