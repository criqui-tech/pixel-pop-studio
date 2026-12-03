// Sheet with every font of the library (used by /fonts). Rendered as an image with fonts.mjs.
// Brand fonts passed in "brand" (files already in public/fonts) are shown first.
// Ported from tipografia-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
import React from "react";
import { AbsoluteFill } from "remotion";
import { CATALOG } from "./lib/catalog";
import { fontFamily, useFonts } from "./lib/base";

export type CatalogProps = { brand?: string[]; sample?: string };

export const Catalog: React.FC<CatalogProps> = ({ brand = [], sample = "" }) => {
  useFonts([...CATALOG.map((c) => c.file), ...brand, "Montserrat-ExtraBold.ttf"]);
  const groups = [...new Set(CATALOG.map((c) => c.group))];
  const label = (s: string) => (sample ? sample : s);
  return (
    <AbsoluteFill style={{ background: "#F4F1EA", padding: "70px 70px", fontFamily: fontFamily("Montserrat-ExtraBold.ttf") }}>
      <div style={{ fontSize: 64, color: "#111", letterSpacing: "-0.02em" }}>Font library</div>
      <div style={{ fontSize: 26, color: "#6b6b6b", marginTop: 8, marginBottom: 30 }}>
        {CATALOG.length} free fonts (OFL / Apache, commercial use OK) · ask for them by name or id, e.g. "anton"
      </div>
      {brand.length ? (
        <div style={{ marginBottom: 30, padding: "18px 24px", background: "#fff", borderRadius: 18 }}>
          <div style={{ fontSize: 22, letterSpacing: "0.22em", color: "#FF3B30", marginBottom: 8 }}>YOUR BRAND</div>
          {brand.map((b) => (
            <div key={b} style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: "6px 0" }}>
              <span style={{ fontFamily: fontFamily(b), fontSize: 46, color: "#111", whiteSpace: "nowrap" }}>{label(b.replace(/\.(ttf|otf)$/i, ""))}</span>
              <span style={{ fontSize: 20, color: "#8a8a8a", marginLeft: 16 }}>{b}</span>
            </div>
          ))}
        </div>
      ) : null}
      <div style={{ columnCount: 3, columnGap: 70 }}>
        {groups.map((g) => (
          <div key={g} style={{ breakInside: "avoid", marginBottom: 34 }}>
            <div style={{ fontSize: 22, letterSpacing: "0.22em", color: "#FF3B30", marginBottom: 12 }}>{g.toUpperCase()}</div>
            {CATALOG.filter((c) => c.group === g).map((c) => (
              <div key={c.id} style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", borderBottom: "1px solid #DDD6C8", padding: "10px 0" }}>
                <span style={{ fontFamily: fontFamily(c.file), fontSize: c.id === "press-start" ? 26 : c.id === "monoton" ? 36 : 46, color: "#111", whiteSpace: "nowrap" }}>{label(c.name)}</span>
                <span style={{ fontSize: 20, color: "#8a8a8a", marginLeft: 16, whiteSpace: "nowrap" }}>{c.id}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 70, bottom: 36, fontSize: 20, color: "#9a9a9a" }}>Google Fonts · SIL OFL 1.1 and Apache 2.0 · font sheet ported from tipografia-converzzo (MIT)</div>
    </AbsoluteFill>
  );
};
