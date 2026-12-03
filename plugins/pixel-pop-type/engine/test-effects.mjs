// Automated test of the graphic effects in several formats (vertical, horizontal, square, portrait).
// Usage: node test-effects.mjs <person_video> <output_folder> [--formats vertical,horizontal,square,portrait] [--effects price-pop,product-card]
// For each format it renders a still of each effect and another of the video without effects, compares both to know which pixels
// the effect painted and checks: that it doesn't cover the face, that it isn't cut off against the edge and that it is visible (not empty).
// Leaves one contact sheet per format (sheet_<format>.jpg) and a report (report.json); prints the problems.
// Forked from efectos-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ENGINE = path.dirname(fileURLToPath(import.meta.url));
const [video, folder, ...rest] = process.argv.slice(2);
if (!video || !folder) { console.log("Usage: node test-effects.mjs <person_video> <output_folder> [--formats ...] [--effects ...]"); process.exit(1); }
const option = (k, d) => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1].split(",") : d; };
const FORMATS = option("--formats", ["vertical", "horizontal", "square", "portrait"]);
const PY = fs.existsSync(path.join(ENGINE, ".venv/bin/python")) ? path.join(ENGINE, ".venv/bin/python") : path.join(ENGINE, ".venv/Scripts/python.exe");
fs.mkdirSync(folder, { recursive: true });
const abs = path.resolve(folder);

// graphic effects with sample data; "at" is relative to the start of each effect's window
const DEMOS = {
  "price-pop": { product: "Sérum vitamina C", before: "$89.900", now: "$59.900", note: "Solo hoy" },
  "product-card": { title: "Chaqueta denim", details: ["Tallas S a XL", "100% algodón", "Azul clásico"], price: "$149.900", point: { x: 0.55, y: 0.75 } },
  "sizes-colors": { title: "Camiseta básica", sizes: ["S", "M", "L", "XL"], sold_out: ["XL"], colors: ["negro", "blanco", "beige"] },
  "data-chart": { type: "bars", title: "Seguidores por mes", suffix: "K", data: [{ label: "Ene", value: 120 }, { label: "Feb", value: 210 }, { label: "Mar", value: 300 }, { label: "Abr", value: 410 }] },
  "steps": { title: "Cómo pedir", steps: [{ text: "Escríbenos", at: 0.3 }, { text: "Elige tu talla", at: 0.8 }, { text: "Recibe en casa", at: 1.3 }] },
  "compare": { left: { title: "Otros", points: ["Envío en 8 días", "Sin garantía"] }, right: { title: "Nosotros", points: ["Envío en 24 h", "Garantía de 1 año"] }, winner: "right" },
  "cta-button": { text: "Pídelo por WhatsApp", number: "300 123 4567" },
  "cta-button#link": { kind: "link", text: "Compra en la tienda", url: "https://example.com/tienda" },
  "cta-button#phone": { kind: "phone", number: "300 123 4567" },
  "location": { name: "Café La Esquina", address: "Cra. 7 #23-45, Pereira", hours: "Abierto hoy · 7 a.m. – 8 p.m." },
  "tier-list": { title: "TIER LIST · IA", items: [{ text: "Editor", tier: "S", at: 0.3 }, { text: "Diseño", tier: "A", at: 0.7 }, { text: "Notas", tier: "B", at: 1.1 }] },
  "ui-mockup": { type: "chat", name: "Laura", messages: [{ sender: "them", text: "Hola, ¿tienen envíos?", at: 0.3 }, { sender: "me", text: "¡Sí! A todo el país", at: 0.9 }] },
  "ui-mockup#notification": { type: "notification", notifications: [{ app: "Tienda", title: "Nueva venta", text: "$59.900 · Sérum", at: 0.3 }, { app: "Tienda", title: "Nueva venta", text: "$89.900 · Kit", at: 0.8 }] },
  "ui-mockup#prompt": { type: "prompt", prompt: "Crea un guion para un reel de 30 segundos" },
  "glass-widgets": { widgets: [{ title: "Ventas hoy", value: "$2,4M", detail: "+18% vs ayer" }, { title: "Meta mensual", progress: 72 }, { title: "Esta semana", data: [3, 5, 4, 7, 6, 9] }] },
  "callouts": { title: "Bowl", points: [{ text: "Granola", x: 0.4, y: 0.75, at: 0.2 }, { text: "Fresas", x: 0.6, y: 0.7, at: 0.5 }] },
  "before-after": { before_at: 0.5, after_at: 1.5 },
};
const effects = option("--effects", Object.keys(DEMOS)).filter((e) => DEMOS[e]);
const WINDOW = 3, STILL = 2.2;   // each effect in its own 3 s window; the still, once it has entered

// long test video: the clip looped
const long = path.join(abs, "_long.mp4");
const secs = effects.length * WINDOW + 1;
execFileSync("ffmpeg", ["-y", "-v", "error", "-stream_loop", "-1", "-i", path.resolve(video), "-t", String(secs), "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-an", long]);

const plan = (format, withEffects) => ({
  format, sound: false,
  layers: withEffects ? effects.map((e, k) => {
    const d = k * WINDOW, base = e.split("#")[0];
    const op = JSON.parse(JSON.stringify(DEMOS[e]), (key, v) => (key === "at" || key === "before_at" || key === "after_at") && typeof v === "number" ? v + d : v);
    return { effect: base, from: d + 0.1, to: d + WINDOW - 0.1, ...op };
  }) : [],
});
const times = effects.map((_, k) => +(k * WINDOW + STILL).toFixed(2));
const report = {};
for (const format of FORMATS) {
  const dir = path.join(abs, format);
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, withFx] of [["base", false], ["fx", true]]) {
    const pj = path.join(dir, `${name}.json`);
    fs.writeFileSync(pj, JSON.stringify(plan(format, withFx)));
    console.log(`${format}: stills ${name === "base" ? "without effects" : "with effects"}...`);
    execFileSync("node", [path.join(ENGINE, "render.mjs"), long, pj, path.join(dir, `${name}.png`), "--still", times.join(",")],
      { cwd: ENGINE, stdio: ["ignore", "ignore", "inherit"], env: { ...process.env, PIXELPOP_FINAL_PLAN: path.join(dir, `plan_${name}.json`) } });
  }
  // analysis in Python: difference from the base, face and edges
  const faces = JSON.parse(fs.readFileSync(path.join(dir, "plan_fx.json"), "utf8")).faces ?? [];
  const cases = effects.map((e, k) => ({ effect: e, t: times[k], fx: path.join(dir, `fx_${times[k]}.png`), base: path.join(dir, `base_${times[k]}.png`) }));
  fs.writeFileSync(path.join(dir, "cases.json"), JSON.stringify({ cases, faces }));
  const output = execFileSync(PY, [path.join(ENGINE, "scripts/review.py"), path.join(dir, "cases.json"), path.join(abs, `sheet_${format}.jpg`)], { encoding: "utf8" });
  report[format] = JSON.parse(output);
}
fs.writeFileSync(path.join(abs, "report.json"), JSON.stringify(report, null, 2));
let problems = 0;
for (const [format, rows] of Object.entries(report)) for (const r of rows) if (r.problems.length) { problems++; console.log(`✗ ${format.padEnd(10)} ${r.effect.padEnd(30)} ${r.problems.join("; ")}`); }
console.log(problems ? `${problems} problems. Contact sheets in ${abs}` : `All good. Contact sheets in ${abs}`);
fs.rmSync(long, { force: true });
