// Where a card goes without covering the face, in any format (vertical, horizontal, square, 4:5).
// Returns the position, the design width (cards are drawn at that width) and a scale in case it must shrink.
//  - Vertical: below the face; if it doesn't fit, above; if neither, smaller below.
//  - Horizontal (and square with room on one side): on the free side of the face, vertically centered.
//  - Square and 4:5: below the face, shrunk if needed.
import { Ctx, Layer, clamp, faceBetween } from "./base";

export type Spot = { left: number; top: number; width: number; scale: number };
type Options = { width?: number; minTop?: number; prefer?: "below" | "side" };

export const place = (layer: Layer, ctx: Ctx, CH: number, W: number, H: number, op: Options = {}): Spot => {
  const vertical = H >= W * 1.3;
  const pad = vertical ? 60 : 50;
  const width = Math.min(op.width ?? 920, W - 2 * pad);
  const limBottom = H * (vertical ? 0.86 : 0.95), limTop = H * (vertical ? 0.07 : 0.04);
  const centered = (w: number, top: number, scale = 1): Spot => ({ left: (W - w * scale) / 2, top, width: w, scale });
  if (typeof layer.y === "number") return centered(width, layer.y * H);
  const c = faceBetween(ctx.faces, layer.from, layer.to);
  const m = 0.035 * Math.min(W, H);
  const fx0 = c.x * W, fx1 = (c.x + c.w) * W, fy0 = (c.y - c.h * 0.3) * H, fy1 = (c.y + c.h * 1.12) * H;
  const cy = (c.y + c.h / 2) * H;

  // beside the face (horizontal or square with room)
  const left = fx0 - m - pad, right = W - fx1 - m - pad, side = Math.max(left, right);
  const beside = (w: number, scale: number): Spot => {
    const top = clamp(cy - (CH * scale) / 2, limTop, Math.max(limTop, limBottom - CH * scale));
    return { left: right >= left ? W - pad - w * scale : pad, top, width: w, scale };
  };
  const sideWidth = Math.min(width, 860);
  if (!vertical && W >= H * 0.9 && side >= sideWidth * 0.75) {
    const w = Math.min(sideWidth, side);
    return beside(w, Math.min(1, (limBottom - limTop) / CH));
  }
  // below the face
  const minTop = op.minTop ?? (vertical ? H * 0.45 : 0);
  const topB = Math.max(fy1 + m, minTop);
  if (topB + CH <= limBottom) return centered(width, vertical ? clamp(topB, minTop, limBottom - CH) : topB);
  // above the face
  if (fy0 - m - CH >= limTop && op.prefer !== "below") return centered(width, vertical ? H * 0.08 : limTop);
  // smaller: wherever it fits largest
  const eBelow = (limBottom - topB) / CH, eAbove = (fy0 - m - limTop) / CH;
  const eSide = !vertical && side > 280 ? Math.min(side / sideWidth, (limBottom - limTop) / CH) : 0;
  const best = Math.max(eBelow, op.prefer === "below" ? 0 : eAbove, eSide);
  if (best >= 0.5) {
    if (best === eSide) return beside(sideWidth, eSide);
    if (best === eBelow) return centered(width, topB, Math.min(1, eBelow));
    return centered(width, limTop, Math.min(1, eAbove));
  }
  // no clean spot: bottom, at half scale
  return centered(width, Math.max(limTop, limBottom - CH * 0.5), 0.5);
};
