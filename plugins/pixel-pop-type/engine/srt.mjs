// Exports .srt subtitles and prepares phrases for translation.
// Usage:
//   node srt.mjs <video> <out.srt> [--language es] [--per-block 7] [--corrections '{"wasap":"WhatsApp"}'] [--phrases phrases.json]
//      Transcribes the video and writes the .srt. With --phrases it also saves the phrases with their timings
//      ([{start, end, text}]) so they can be translated and used in the "phrases" option of the captions layer.
//   node srt.mjs --from-phrases phrases.json <out.srt>
//      Writes the .srt from already-translated phrases.
// Ported from tipografia-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ENGINE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const phrasesIn = opt("--from-phrases"), language = opt("--language", "es"), perBlock = Number(opt("--per-block", "7")), phrasesOut = opt("--phrases");
const corrections = JSON.parse(opt("--corrections", "{}"));
const PY = fs.existsSync(path.join(ENGINE, ".venv/bin/python")) ? path.join(ENGINE, ".venv/bin/python") : path.join(ENGINE, ".venv/Scripts/python.exe");

const tc = (s) => {
  const ms = Math.max(0, Math.round(s * 1000));
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000), x = Math.floor((ms % 60000) / 1000), r = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")},${String(r).padStart(3, "0")}`;
};
// Splits a long phrase into two similar lines.
const twoLines = (t) => {
  if (t.length <= 32) return t;
  const ws = t.split(" ");
  let best = t, diff = Infinity;
  for (let i = 1; i < ws.length; i++) {
    const a = ws.slice(0, i).join(" "), b = ws.slice(i).join(" ");
    if (Math.abs(a.length - b.length) < diff) { diff = Math.abs(a.length - b.length); best = a + "\n" + b; }
  }
  return best;
};
const write = (phrases, out) => {
  fs.writeFileSync(out, phrases.map((f, i) => `${i + 1}\n${tc(f.start ?? f.from)} --> ${tc(f.end ?? f.to)}\n${twoLines(String(f.text).trim())}\n`).join("\n"));
  console.log(`srt: ${phrases.length} subtitles -> ${path.resolve(out)}`);
};

if (phrasesIn) {
  const out = args[0];
  if (!out) { console.log("Missing the output .srt path."); process.exit(1); }
  write(JSON.parse(fs.readFileSync(phrasesIn, "utf8")), out);
  process.exit(0);
}

const [video, out] = args;
if (!video || !out) { console.log("Usage: node srt.mjs <video> <out.srt> [--language es] [--per-block 7] [--phrases phrases.json]"); process.exit(1); }
// same transcription cache as render.mjs (a video that was already captioned is not transcribed again)
const fp = (() => {
  const st = fs.statSync(video), h = crypto.createHash("md5"), B = 4 << 20, buf = Buffer.alloc(B), fd = fs.openSync(video, "r");
  h.update(String(st.size));
  for (const pos of [0, Math.max(0, Math.floor(st.size / 2 - B / 2)), Math.max(0, st.size - B)]) h.update(buf.subarray(0, fs.readSync(fd, buf, 0, B, pos)));
  fs.closeSync(fd);
  return h.digest("hex");
})();
const CACHE = path.join(ENGINE, ".cache");
fs.mkdirSync(CACHE, { recursive: true });
const tj = path.join(CACHE, `words_${crypto.createHash("md5").update(["1", fp, language].join("|")).digest("hex").slice(0, 24)}.json`);
if (!fs.existsSync(tj)) {
  console.log("Transcribing...");
  execFileSync(PY, [path.join(ENGINE, "scripts/transcribe.py"), path.resolve(video), tj + ".tmp", language], { stdio: ["ignore", "ignore", "inherit"] });
  fs.renameSync(tj + ".tmp", tj);
} else console.log("transcription: cached");
const clean = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const words = JSON.parse(fs.readFileSync(tj, "utf8")).map((p) => {
  const fix = Object.entries(corrections).find(([a]) => clean(a) === clean(p.text));
  return { ...p, text: fix ? p.text.replace(/[\p{L}\p{N}]+/u, fix[1]) : p.text };
});
// blocks: up to N words, 42 characters, and breaks at pauses or punctuation
const phrases = [];
let cur = [];
const close = () => { if (cur.length) phrases.push({ start: cur[0].start, end: cur[cur.length - 1].end, text: cur.map((p) => p.text).join(" ") }); cur = []; };
for (const p of words) {
  const prev = cur[cur.length - 1];
  const chars = cur.reduce((n, x) => n + x.text.length + 1, 0) + p.text.length;
  if (cur.length && (cur.length >= perBlock || chars > 42 || p.start - prev.end > 0.5 || /[.?!…]$/.test(prev.text))) close();
  cur.push(p);
}
close();
phrases.forEach((f, i) => { const next = phrases[i + 1]; f.end = next && next.start - f.end < 0.5 ? next.start : f.end + 0.2; f.start = Math.round(f.start * 1000) / 1000; f.end = Math.round(f.end * 1000) / 1000; });
write(phrases, out);
if (phrasesOut) { fs.writeFileSync(phrasesOut, JSON.stringify(phrases, null, 1)); console.log(`phrases to translate -> ${path.resolve(phrasesOut)}`); }
