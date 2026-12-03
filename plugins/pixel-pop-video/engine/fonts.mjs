// Renders the font sheet (catalog of free fonts + the brand's own fonts) as a PNG.
// Usage: node fonts.mjs <out.png> [--brand path/to/Brand-Bold.ttf,path/to/Brand-Regular.otf] [--sample "Your text"]
//        node fonts.mjs --list            -> prints the catalog (id, name, group, use) as JSON
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ENGINE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };

if (args.includes("--list")) {
  const src = fs.readFileSync(path.join(ENGINE, "src/lib/catalog.ts"), "utf8");
  const rows = [...src.matchAll(/\{ id: "([^"]+)", name: "([^"]+)", file: "([^"]+)", group: "([^"]+)", use: "([^"]+)" \}/g)]
    .map(([, id, name, file, group, use]) => ({ id, name, file, group, use }));
  console.log(JSON.stringify(rows, null, 1));
  process.exit(0);
}
const brandArg = opt("--brand", ""), sample = opt("--sample", "");
const out = args[0];
if (!out) { console.log('Usage: node fonts.mjs <out.png> [--brand a.ttf,b.otf] [--sample "Text"]'); process.exit(1); }
const brand = brandArg.split(",").map((x) => x.trim()).filter(Boolean).map((f) => {
  if (!fs.existsSync(f)) { console.error(`Font not found: ${f}`); process.exit(1); }
  const name = path.basename(f).replace(/[^\w.-]/g, "_");
  fs.copyFileSync(f, path.join(ENGINE, "public", "fonts", name));
  return name;
});

const browserOf = () => {
  if (process.env.PIXELPOP_BROWSER) return { exe: process.env.PIXELPOP_BROWSER, mode: process.env.PIXELPOP_CHROME_MODE || "chrome-for-testing" };
  const f = path.join(ENGINE, ".browser");
  if (fs.existsSync(f)) {
    const [p, m] = fs.readFileSync(f, "utf8").split(/\r?\n/).map((x) => x.trim());
    if (p && fs.existsSync(p)) return { exe: p, mode: process.env.PIXELPOP_CHROME_MODE || m || "headless-shell" };
  }
  return { exe: null, mode: process.env.PIXELPOP_CHROME_MODE || "headless-shell" };
};
const { exe: browserExecutable, mode: chromeMode } = browserOf();
const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");
const serveUrl = await bundle({ entryPoint: path.join(ENGINE, "src/index.ts"), publicDir: path.join(ENGINE, "public"), enableCaching: true });
const inputProps = { brand, sample };
const common = { serveUrl, inputProps, browserExecutable, chromeMode, logLevel: "error" };
const composition = await selectComposition({ ...common, id: "Catalog" });
await renderStill({ ...common, composition, output: path.resolve(out), frame: 0 });
console.log("fonts sheet:", path.resolve(out));
