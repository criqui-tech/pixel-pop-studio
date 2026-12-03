// Quick end-to-end check of the installed engine (used by /studio-setup). No person, no speech, no internet needed.
// Usage: node smoke.mjs <out dir>   -> makes a 5 s test clip, renders 2 control stills and a 720p draft with
//        a zoom, a title hook, a keyword and a sound; prints SMOKE_OK <files> or SMOKE_FAIL <reason>.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ENGINE = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(process.argv[2] || path.join(ENGINE, ".cache", "smoke"));
fs.mkdirSync(out, { recursive: true });
const clip = path.join(out, "smoke_clip.mp4"), plan = path.join(out, "smoke_plan.json");
const step = (what, fn) => { try { return fn(); } catch (e) { console.log(`SMOKE_FAIL ${what}: ${String(e.stderr || e.message || e).split("\n").filter(Boolean).slice(-3).join(" | ")}`); process.exit(1); } };
step("test clip (ffmpeg)", () => execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", "testsrc2=size=1080x1920:rate=30", "-f", "lavfi", "-i", "sine=frequency=330:sample_rate=48000",
  "-t", "5", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", clip]));
fs.writeFileSync(plan, JSON.stringify({ format: "vertical", layers: [
  { effect: "zoom-in", from: 0.5, to: 2.0 },
  { effect: "title-hook", from: 0.1, to: 2.4, text: "Pixel Pop listo", emphasize: "listo" },
  { effect: "keyword", from: 3.0, to: 4.4, text: "OK" },
] }));
const render = (args) => execFileSync(process.execPath, [path.join(ENGINE, "render.mjs"), clip, plan, ...args], { cwd: ENGINE, stdio: ["ignore", "pipe", "pipe"], maxBuffer: 1 << 26 });
step("control stills", () => render([path.join(out, "smoke.png"), "--still", "1.2,3.6"]));
step("draft render", () => render([path.join(out, "smoke.mp4"), "--draft"]));
const files = ["smoke_1.2.png", "smoke_3.6.png", "smoke.mp4"].map((f) => path.join(out, f));
const miss = files.filter((f) => !fs.existsSync(f) || fs.statSync(f).size < 1000);
if (miss.length) { console.log(`SMOKE_FAIL missing output: ${miss.join(", ")}`); process.exit(1); }
console.log(`SMOKE_OK ${files.join(" ")}`);
