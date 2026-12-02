// Applies an effects plan (one or several at once) to a video, in a single render.
// Usage: node render.mjs <video> <plan.json> <out.mp4> [--still 1.5,3] [--draft]
//  - plan.json: { "layers": [ { "effect": "zoom-in", "from": 2.1, "to": 3.0 }, ... ], "style": {...}, "sound": true }
//  - Detects the face and cuts out the person automatically when an effect needs it.
//  - With --still it only renders control stills (fast) at those seconds; it only computes the cutout for those frames.
//  - With --draft (or "quality": "draft" in the plan) it renders at 720p for a quick review; the final one at full quality.
//  - Caches (engine/.cache) the transcription, faces and cutouts: repeating a render with changes is much faster.
//  - The video comes out in the original's format (or vertical/horizontal if the plan asks) with audio at -14 LUFS.
// Forked from efectos-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
import { execFileSync, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TIME_EFFECTS, filter, mapTime, pieces, remapPlan } from "./timing.mjs";

const ENGINE = path.dirname(fileURLToPath(import.meta.url));
const [video, planFile, output, ...rest] = process.argv.slice(2);
if (!video || !planFile || !output) {
  console.log("Usage: node render.mjs <video> <plan.json> <out.mp4> [--still 1.5,3] [--draft]");
  process.exit(1);
}
const iStill = rest.indexOf("--still");
let still = iStill >= 0 ? rest[iStill + 1].split(",").map(Number) : null;
const PY = fs.existsSync(path.join(ENGINE, ".venv/bin/python")) ? path.join(ENGINE, ".venv/bin/python") : path.join(ENGINE, ".venv/Scripts/python.exe");
// Are PyTorch and Transformers installed? (SAM 2.1 and depth); if not, the methods without heavy AI are used
let samAvailable = null;
const hasSam = () => (samAvailable ??= spawnSync(PY, ["-c", "import torch, transformers"], { stdio: "ignore" }).status === 0);
const run = (cmd, args, env) => execFileSync(cmd, args, { stdio: ["ignore", "pipe", "inherit"], cwd: ENGINE, shell: process.platform === "win32", maxBuffer: 1 << 26, env: env ? { ...process.env, ...env } : process.env }).toString();

// Headless browser: PIXELPOP_BROWSER, else the path written by setup.sh in <engine>/.browser, else null (Remotion downloads its own chrome-headless-shell)
// Line 2 of .browser (or PIXELPOP_CHROME_MODE) is Remotion's chromeMode: "headless-shell" or "chrome-for-testing"
// (a regular Chrome/Chromium needs "chrome-for-testing", which uses the new headless mode).
const resolveBrowser = () => {
  const mode = process.env.PIXELPOP_CHROME_MODE;
  if (process.env.PIXELPOP_BROWSER) return { exe: process.env.PIXELPOP_BROWSER, mode: mode || "chrome-for-testing" };
  try {
    const f = path.join(ENGINE, ".browser");
    if (fs.existsSync(f)) {
      const [p, m] = fs.readFileSync(f, "utf8").split(/\r?\n/).map((x) => x.trim());
      if (p && fs.existsSync(p)) return { exe: p, mode: mode || m || "headless-shell" };
    }
  } catch {}
  return { exe: null, mode: mode || "headless-shell" };
};
const { exe: browserExecutable, mode: chromeMode } = resolveBrowser();

// cache: whatever was already computed for the same video (transcription, faces, cutouts) is reused
const CACHE = path.join(ENGINE, ".cache");
const CACHE_VERSION = "1";                       // bump if the way something is computed changes
const fingerprint = (file) => {                  // fast: size + three chunks of the file
  const st = fs.statSync(file), h = crypto.createHash("md5"), B = 4 << 20, buf = Buffer.alloc(B), fd = fs.openSync(file, "r");
  h.update(String(st.size));
  for (const pos of [0, Math.max(0, Math.floor(st.size / 2 - B / 2)), Math.max(0, st.size - B)]) h.update(buf.subarray(0, fs.readSync(fd, buf, 0, B, pos)));
  fs.closeSync(fd);
  return h.digest("hex");
};
const cacheKey = (...parts) => crypto.createHash("md5").update([CACHE_VERSION, ...parts].join("|")).digest("hex").slice(0, 24);
const touch = (dir) => { fs.mkdirSync(dir, { recursive: true }); const t = new Date(); fs.utimesSync(dir, t, t); return dir; };
const link = (from, to) => { try { fs.linkSync(from, to); } catch { fs.copyFileSync(from, to); } };
const cleanCache = () => {                       // keeps at most ~4 GB and nothing older than 14 days
  if (!fs.existsSync(CACHE)) return;
  const size = (d) => fs.readdirSync(d).reduce((n, x) => n + fs.statSync(path.join(d, x)).size, 0);
  const items = fs.readdirSync(CACHE).map((x) => ({ d: path.join(CACHE, x), t: fs.statSync(path.join(CACHE, x)).mtimeMs }))
    .map((x) => ({ ...x, n: fs.statSync(x.d).isDirectory() ? size(x.d) : fs.statSync(x.d).size })).sort((a, b) => b.t - a.t);
  let total = 0;
  for (const x of items) {
    total += x.n;
    if (total > 4e9 || Date.now() - x.t > 14 * 864e5) fs.rmSync(x.d, { recursive: true, force: true });
  }
};
const NEED_CUTOUT = ["dolly-zoom", "color-pop", "blur-bg", "replace-bg", "collage-halftone", "pixelate", "spotlight", "neon-outline", "sticker", "echo", "remove-bg"];
const NEED_TRACK = ["magnify", "track-label", "reframe"];     // reframe only when it follows an object
const KNOWN = [...TIME_EFFECTS, "cut-silences", "captions", "clean-voice", "music", "zoom-in", "zoom-soft", "zoom-out", "shake", "dolly-zoom", "reframe", "whip-pan", "zoom-transition", "look", "color-auto", "replace-bg", "color-pop", "blur-bg", "grain", "flash", "glitch", "price-pop", "before-after", "cta-button", "steps", "compare", "product-card", "location", "title-hook", "name-tag", "stat", "callouts", "sizes-colors", "data-chart", "logo-sting", "tier-list", "ui-mockup", "glass-widgets", "collage-halftone", "video-carousel", "color-match", "film-look", "sfx", "pixelate", "spotlight", "neon-outline", "sticker", "echo", "magnify", "track-label", "reframe-object", "green-screen", "remove-bg", "stabilize", "beat-zoom", "parallax-3d", "lower-third", "social-banner", "progress-bar", "chapter-card", "end-screen", "light-leak", "film-burn",
  "title-behind", "quote", "keyword", "section", "countdown", "poll", "animated-text"];
// typography that draws text behind the person also needs the person cutout
const needsCutout = (c) => NEED_CUTOUT.includes(c.effect) || c.effect === "title-behind" || (c.effect === "captions" && c.style === "behind");

// 1. video info
const probe = (file) => {
  const pr = JSON.parse(run("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type,r_frame_rate,width,height:stream_side_data=rotation:format=duration", "-of", "json", file]));
  const st = pr.streams.find((x) => x.codec_type === "video");
  const [a, b] = st.r_frame_rate.split("/").map(Number);
  const fps = Math.min(60, Math.round((a / (b || 1)) * 1000) / 1000);
  const sec = parseFloat(pr.format.duration);
  const rotated = Math.abs(st.side_data_list?.[0]?.rotation ?? 0) === 90;
  const [width, height] = rotated ? [st.height, st.width] : [st.width, st.height];
  return { fps, sec, width, height, audio: pr.streams.some((x) => x.codec_type === "audio") };
};
let info = probe(path.resolve(video));

let plan = JSON.parse(fs.readFileSync(planFile, "utf8"));
// reframe-object = reframe that follows an object instead of the face
// brand / custom fonts (.ttf/.otf paths): copied into public/fonts and used by file name
const ownFont = (v) => {
  if (typeof v !== "string" || !/\.(ttf|otf)$/i.test(v)) return v;
  const tries = path.isAbsolute(v) ? [v] : [path.resolve(path.dirname(path.resolve(planFile)), v), path.resolve(v), path.resolve(".pixelpop/assets/fonts", path.basename(v))];
  const o = tries.find((x) => fs.existsSync(x));
  if (!o) return path.basename(v);
  const name = path.basename(o).replace(/[^\w.-]/g, "_");
  fs.copyFileSync(o, path.join(ENGINE, "public", "fonts", name));
  return name;
};
if (plan.style) for (const k of ["font", "titleFont", "captionFont"]) plan.style[k] = ownFont(plan.style[k]);
for (const c of plan.layers ?? []) if (c.font) c.font = ownFont(c.font);
for (const c of plan.layers ?? []) if (c.effect === "reframe-object") { c.effect = "reframe"; c._object = true; }
// green-screen = replace-bg with a color key (with no new background: it stays transparent, like remove-bg)
for (const c of plan.layers ?? []) if (c.effect === "green-screen") { c.effect = c.background_file || c.color ? "replace-bg" : "remove-bg"; c.subject = "green"; }
// remove-bg with no background color: the video comes out with transparency (.mov ProRes 4444 or .webm)
const ALPHA = (plan.layers ?? []).some((c) => c.effect === "remove-bg" && typeof c.background !== "string");
// output format: "original" (keeps the video's aspect ratio; default), "vertical" (1080x1920), "horizontal" (1920x1080),
// "square" (1080x1080) or "portrait" (1080x1350, Instagram's 4:5 feed)
const format = String(plan.format ?? ((plan.layers ?? []).some((c) => c.effect === "reframe") ? "vertical" : "original"));
const even = (n) => Math.round(n / 2) * 2;
const FIXED = { vertical: { w: 1080, h: 1920 }, horizontal: { w: 1920, h: 1080 }, square: { w: 1080, h: 1080 }, portrait: { w: 1080, h: 1350 } };
const outputFor = (a, b) => FIXED[format] ? FIXED[format]
  : a >= b ? { w: 1920, h: even((1920 * b) / a) } : { w: 1080, h: even((1080 * b) / a) };
const outSize = outputFor(info.width, info.height);
process.env.OUTPUT_SIZE = `${outSize.w}x${outSize.h}`;
// draft: renders at 720p (same composition, scaled) and the cutout is computed at that size
const DRAFT = rest.includes("--draft") || plan.quality === "draft";
const SCALE = DRAFT ? Math.min(1, 720 / Math.min(outSize.w, outSize.h)) : 1;
const cutoutSize = `${even(outSize.w * SCALE)}x${even(outSize.h * SCALE)}`;
console.log(`Output format: ${outSize.w}x${outSize.h}${DRAFT ? ` (draft at ${cutoutSize})` : ""}`);
for (const c of plan.layers ?? []) {
  if (!KNOWN.includes(c.effect)) { console.error(`Unknown effect: ${c.effect}. Available: ${KNOWN.join(", ")}`); process.exit(1); }
  if (!(c.to > c.from)) { console.error(`Layer ${c.effect} needs "from" less than "to".`); process.exit(1); }
}
if ((plan.layers ?? []).some((c) => c.effect === "reframe") && (plan.layers ?? []).some((c) => c.effect === "dolly-zoom"))
  console.warn("Warning: dolly-zoom doesn't combine with reframe over the same span; use them at different moments.");

// 2. temporary copy inside public/
const id = "_in_" + Date.now();
const dirIn = path.join(ENGINE, "public", id);
fs.mkdirSync(dirIn, { recursive: true });

try {
  let source = path.resolve(video);
  const layer = (e) => (plan.layers ?? []).find((c) => c.effect === e);

  // clean-voice: reduces background noise, removes rumble and gives the voice presence (whole video)
  const cv = layer("clean-voice");
  if (cv && info.audio) {
    const nr = { light: 8, medium: 14, strong: 22 }[cv.intensity] ?? 14;
    console.log("Cleaning the voice...");
    const clean = path.join(dirIn, "clean.mp4");
    run("ffmpeg", ["-y", "-loglevel", "error", "-i", source, "-map", "0:v:0", "-map", "0:a:0", "-c:v", "copy",
      "-af", `highpass=f=80,afftdn=nr=${nr}:nf=-42:tn=1,deesser=i=0.35,acompressor=threshold=-20dB:ratio=3:attack=10:release=160:makeup=2,equalizer=f=3500:t=q:w=1.2:g=2`,
      "-c:a", "aac", "-b:a", "256k", clean]);
    source = clean;
  }

  // stabilize: removes handheld camera shake (before everything else)
  const st = layer("stabilize");
  if (st) {
    const strength = { light: 0.6, medium: 1, strong: 2 }[st.strength] ?? Number(st.strength ?? 1);
    console.log("Stabilizing...");
    const stable = path.join(dirIn, "stable.mp4");
    console.log(run(PY, [path.join(ENGINE, "scripts/stabilize.py"), source, stable, String(strength), String(st.from), String(st.to)]).trim());
    source = stable;
  }

  // color-match: copies the color of a reference image onto the video (3D LUT applied before everything)
  const cm = layer("color-match");
  if (cm && typeof cm.reference_file === "string") {
    const ref = path.resolve(path.dirname(path.resolve(planFile)), cm.reference_file);
    if (!fs.existsSync(ref)) { console.error(`Can't find the reference ${cm.reference_file}.`); process.exit(1); }
    const lut = path.join(dirIn, "reference.cube");
    console.log(run(PY, [path.join(ENGINE, "scripts/reference_lut.py"), source, ref, lut, String(cm.intensity ?? 0.75)]).trim());
    const withColor = path.join(dirIn, "color.mp4");
    run("ffmpeg", ["-y", "-loglevel", "error", "-i", source, "-vf", `lut3d=${lut.replace(/\\/g, "/").replace(/:/g, "\\:")}`, "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-c:a", "copy", withColor]);
    source = withColor;
  }

  // film-look: cinema color, halation on the highlights, grain and vignette with ffmpeg (much faster than in the browser)
  const fl = layer("film-look");
  if (fl) {
    const k = Math.max(0, Math.min(1, Number(fl.intensity ?? 1)));
    const en = `enable='between(t,${fl.from},${fl.to})'`;
    const q = (x) => x.toFixed(3);
    const vf = [
      `format=yuv420p,split=2[a0][b]`,
      `[a0]format=gbrp[a]`,
      `[b]lutyuv=y='if(gt(val,205),val,16)':u=128:v=128,format=gbrp,gblur=sigma=22,colorchannelmixer=rr=1:gg=0.4:bb=0.18[h]`,
      `[a][h]blend=all_mode=screen:all_opacity=${q(0.38 * k)}:${en}[m]`,
      `[m]curves=r='0/${q(0.025 * k)} 0.5/${q(0.5 - 0.02 * k)} 1/${q(1 - 0.02 * k)}':g='0/${q(0.035 * k)} 0.5/0.5 1/${q(1 - 0.03 * k)}':b='0/${q(0.055 * k)} 0.5/${q(0.5 - 0.03 * k)} 1/${q(1 - 0.09 * k)}':${en}`,
      `eq=contrast=${q(1 + 0.1 * k)}:saturation=${q(1 - 0.12 * k)}:${en}`,
      `noise=alls=${Math.round(9 * k)}:allf=t:${en}`,
      `vignette=angle=${q(0.55 * k + 0.05)}:${en}`,
      `format=yuv420p`,
    ].join(";").replace(/;(?=curves|eq|noise|vignette|format)/g, ",");
    const film = path.join(dirIn, "film.mp4");
    console.log("Applying film look...");
    run("ffmpeg", ["-y", "-loglevel", "error", "-i", source, "-filter_complex", vf, "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-c:a", "copy", film]);
    source = film;
  }

  // transcription of the original (only once): used by cut-silences and captions
  const cs = layer("cut-silences");
  const capsNoWords = (plan.layers ?? []).filter((c) => c.effect === "captions" && !Array.isArray(c.words) && !Array.isArray(c.phrases));
  let words = null;
  if ((cs || capsNoWords.length) && info.audio) {
    console.log("Transcribing...");
    const language = String((capsNoWords[0] ?? cs).language ?? "es");
    const tj = path.join(touch(CACHE), `words_${cacheKey(fingerprint(source), language)}.json`);
    if (!fs.existsSync(tj)) run(PY, [path.join(ENGINE, "scripts/transcribe.py"), source, tj + ".tmp", language]), fs.renameSync(tj + ".tmp", tj);
    else console.log("transcription: cached");
    words = JSON.parse(fs.readFileSync(tj, "utf8"));
    capsNoWords.forEach((c) => { c.words = words; });   // in original time: they adjust themselves if the duration changes
  }

  // cut-silences: removes long pauses between words (and the silence at the start and end)
  let cuts = [];
  if (cs && words && words.length) {
    const threshold = Math.max(0.2, Number(cs.threshold ?? 0.45)), margin = Number(cs.margin ?? 0.12);
    const gaps = [[0, words[0].start], ...words.slice(1).map((w, i) => [words[i].end, w.start]), [words[words.length - 1].end, info.sec]];
    gaps.forEach(([a, b], i) => {
      if (b - a < threshold) return;
      const ca = i === 0 ? 0 : a + margin, cb = i === gaps.length - 1 ? info.sec : b - margin;
      if (cb - ca >= 0.15) cuts.push([ca, cb]);
    });
    console.log(`cut-silences: ${cuts.length} pauses (${cuts.reduce((n, [a, b]) => n + b - a, 0).toFixed(1)} s shorter)`);
  } else if (cs && info.audio) {
    // no words (video without clear speech): by audio level
    const threshold = Math.max(0.2, Number(cs.threshold ?? 0.45)), margin = Number(cs.margin ?? 0.12), noise = Number(cs.noise_db ?? -38);
    const r = spawnSync("ffmpeg", ["-hide_banner", "-i", source, "-map", "0:a:0", "-af", `silencedetect=noise=${noise}dB:d=${threshold}`, "-f", "null", "-"], { encoding: "utf8", maxBuffer: 1 << 26 });
    const starts = [...r.stderr.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
    const ends = [...r.stderr.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
    starts.forEach((a, i) => {
      const b = ends[i] ?? info.sec;
      const ca = a <= 0.05 ? 0 : a + margin, cb = b >= info.sec - 0.05 ? info.sec : b - margin;
      if (cb - ca >= 0.15) cuts.push([ca, cb]);
    });
    console.log(`cut-silences: ${cuts.length} pauses (${cuts.reduce((n, [a, b]) => n + b - a, 0).toFixed(1)} s shorter)`);
  }

  // time effects: first a new video is built with the changed speeds
  const pz = pieces(plan.layers ?? [], info.sec, cuts);
  if (pz.hasTime) {
    console.log("Adjusting timing (silences, slow motion, freeze, rewind)...");
    const ft = filter(pz.pieces, Math.round(info.fps), info.audio, source);
    run("ffmpeg", ["-y", "-loglevel", "error", ...ft.inputs, "-filter_complex", ft.graph, "-map", "[vout]", "-map", "[aout]",
      "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-c:a", "aac", "-b:a", "256k", path.join(dirIn, "video.mp4")]);
    plan = remapPlan(plan, pz.pieces);
    // control stills are also requested in original-video time
    if (still) for (let i = 0; i < still.length; i++) {
      const pause = pz.pieces.find((p) => p.type === "freeze" && Math.abs(p.a - still[i]) < 0.05);
      still[i] = Math.round((pause ? pause.start + Math.min(0.9, pause.d / 2) : mapTime(still[i], pz.pieces)) * 100) / 100;
    }
    info = probe(path.join(dirIn, "video.mp4"));
  } else {
    fs.copyFileSync(source, path.join(dirIn, "video.mp4"));
  }
  const src = path.join(dirIn, "video.mp4");
  // files that some layers bring (e.g. before_file / after_file): they are copied next to the video
  (plan.layers ?? []).forEach((c, i) => {
    // sfx sounds taken from the audio library (or earshot): {"file": "/path/whoosh.wav", "at": 2.1}
    if (c.effect === "sfx" && Array.isArray(c.sounds)) c.sounds.forEach((s, j) => {
      if (typeof s?.file !== "string") return;
      const o = path.resolve(path.dirname(path.resolve(planFile)), s.file);
      if (!fs.existsSync(o)) { console.error(`Can't find the sound ${s.file}.`); process.exit(1); }
      const name = `layer${i}_sfx_${j}${path.extname(o).toLowerCase()}`;
      fs.copyFileSync(o, path.join(dirIn, name));
      s.src = `${id}/${name}`;
      delete s.file;
    });
    for (const k of Object.keys(c)) {
      if (k.endsWith("_files") && Array.isArray(c[k])) {   // lists of files (e.g. image_files of video-carousel)
        c[k] = c[k].map((rel, j) => {
          const o = path.resolve(path.dirname(path.resolve(planFile)), String(rel));
          if (!fs.existsSync(o)) { console.error(`Can't find the file ${rel} (${k} of ${c.effect}).`); process.exit(1); }
          const name = `layer${i}_${k}_${j}${path.extname(o).toLowerCase()}`;
          fs.copyFileSync(o, path.join(dirIn, name));
          return `${id}/${name}`;
        });
        continue;
      }
      if (!k.endsWith("_file") || typeof c[k] !== "string" || k === "reference_file") continue;
      const orig = path.resolve(path.dirname(path.resolve(planFile)), c[k]);
      if (!fs.existsSync(orig)) { console.error(`Can't find the file ${c[k]} (${k} of ${c.effect}).`); process.exit(1); }
      const name = `layer${i}_${k}${path.extname(orig).toLowerCase()}`;
      fs.copyFileSync(orig, path.join(dirIn, name));
      c[k] = `${id}/${name}`;
    }
  });
  const hSrc = fingerprint(src);
  if (!plan.faces) {
    const facesJson = path.join(touch(CACHE), `faces_${cacheKey(hSrc, process.env.OUTPUT_SIZE)}.json`);
    if (!fs.existsSync(facesJson)) run(PY, [path.join(ENGINE, "scripts/faces.py"), src, facesJson + ".tmp"]), fs.renameSync(facesJson + ".tmp", facesJson);
    else console.log("faces: cached");
    plan.faces = JSON.parse(fs.readFileSync(facesJson, "utf8"));
  }
  // parallax-3d: depth layers from one frame of the video (at "at", "from" by default) or from an image
  (plan.layers ?? []).forEach((c, i) => {
    if (c.effect !== "parallax-3d") return;
    if (!hasSam()) { console.error("parallax-3d needs PyTorch and Transformers (installed with the engine)."); process.exit(1); }
    const img = typeof c.image_file === "string" ? path.join(dirIn, c.image_file.replace(`${id}/`, "")) : src;
    const sec = typeof c.image_file === "string" ? 0 : Number(c.at ?? c.from);
    const nLayers = c.depth_layers ?? 3;
    const cache = touch(path.join(CACHE, "parallax_" + cacheKey(typeof c.image_file === "string" ? fingerprint(img) : hSrc, sec, process.env.OUTPUT_SIZE, nLayers)));
    if (!fs.existsSync(path.join(cache, "depth.json")))
      console.log(run(PY, [path.join(ENGINE, "scripts/depth.py"), img, String(sec), cache, String(nLayers)]).trim());
    else console.log("parallax: cached");
    const dir = path.join(dirIn, `parallax_${i}`);
    fs.mkdirSync(dir, { recursive: true });
    for (const x of fs.readdirSync(cache)) link(path.join(cache, x), path.join(dir, x));
    c._depth = { path: `${id}/parallax_${i}`, layers: JSON.parse(fs.readFileSync(path.join(cache, "depth.json"), "utf8")).layers };
  });
  // beat-zoom: beats of the music (if there is /music) or of the video's audio
  (plan.layers ?? []).forEach((c) => {
    if (c.effect !== "beat-zoom") return;
    const mu = (plan.layers ?? []).find((x) => x.effect === "music" && typeof x.music_file === "string");
    const audioSrc = mu ? path.join(ENGINE, "public", mu.music_file) : src;
    const r = JSON.parse(run(PY, [path.join(ENGINE, "scripts/beats.py"), audioSrc, String(c.from), String(c.to), String(mu ? mu.from : 0)]).trim());
    c._beats = r.beats;
    console.log(`beat-zoom: ${r.bpm} BPM, ${r.beats.length} beats`);
  });
  // color-auto: measures the color of the span and stores the correction
  (plan.layers ?? []).forEach((c) => {
    if (c.effect !== "color-auto" || c._adjust) return;
    c._adjust = JSON.parse(run(PY, [path.join(ENGINE, "scripts/color.py"), src, String(c.from), String(c.to)]).trim().split("\n").pop());
    console.log("color-auto:", JSON.stringify(c._adjust));
  });
  // cutouts: person (RVM), paper (collage) or object (SAM 2.1 with a point or a box; otherwise U2-Net/IS-Net)
  const objectsOf = (c) => {
    const list = Array.isArray(c.objects) ? c.objects : c.point || c.box ? [{ point: c.point, box: c.box, negatives: c.negatives }] : [];
    return list.map((o) => Object.fromEntries(Object.entries(o).filter(([, v]) => Array.isArray(v)))).filter((o) => o.point || o.box);
  };
  const frameName = (f) => `${String(f).padStart(6, "0")}.webp`;
  // computes (or takes from cache) the folder of cut-out frames and links it into public/; returns the path for the plan
  const cutout = (c, i, type, objects, stillsOnly, extra = {}) => {
    const useSam = type === "object" && objects.length && hasSam();
    const ref = Number(c.reference ?? (c.from + c.to) / 2);
    const cache = touch(path.join(CACHE, "cutout_" + cacheKey(hSrc, c.from, c.to, info.fps, type, cutoutSize, useSam ? JSON.stringify(objects) + ref + JSON.stringify(extra) : JSON.stringify(extra))));
    const complete = path.join(cache, "complete");
    const f0 = Math.round(c.from * info.fps), f1 = f0 + Math.max(1, Math.round((c.to - c.from) * info.fps)) + 1;
    if (!fs.existsSync(complete)) {
      // for control stills only those stills' frames are needed
      // echo also needs the previous frames of each still
      const wanted = stillsOnly ? still.map((s) => Math.round(s * info.fps)).flatMap((f) => c.effect !== "echo" ? [f]
        : Array.from({ length: Math.round(Number(c.copies ?? 4)) + 1 }, (_, j) => f - j * Math.max(1, Math.round(Number(c.spacing ?? 3))))) : [];
      const missing = stillsOnly ? [...new Set(wanted)].filter((f) => f >= f0 && f <= f1 && !fs.existsSync(path.join(cache, frameName(f)))) : null;
      if (!missing || missing.length) {
        if (useSam) {
          const oj = path.join(dirIn, `objects_${i}.json`);
          fs.writeFileSync(oj, JSON.stringify(objects));
          console.log(run(PY, [path.join(ENGINE, "scripts/sam.py"), src, String(c.from), String(c.to), String(info.fps), String(ref), oj, cache],
            { OUTPUT_SIZE: cutoutSize, SAM_FRAMES: missing ? missing.join(",") : "", SAM_CACHE: path.join(CACHE, `sam_${cacheKey(hSrc, JSON.stringify(objects), ref, cutoutSize)}.npz`), ...extra }).trim());
        } else {
          if (type === "object" && objects.length) console.log("Warning: SAM 2.1 isn't installed; using the automatic object cutout.");
          run(PY, [path.join(ENGINE, "scripts/cutout.py"), src, String(c.from), String(c.to), String(info.fps), cache, ...(type === "person" ? [] : [type])],
            { OUTPUT_SIZE: cutoutSize, CUTOUT_FRAMES: missing ? missing.join(",") : "", ...extra });
        }
        if (!missing) fs.writeFileSync(complete, "");
      } else console.log("cutout: cached");
    } else console.log("cutout: cached");
    const dir = path.join(dirIn, `cutout_${i}`);
    fs.mkdirSync(dir, { recursive: true });
    for (const x of fs.readdirSync(cache)) if (x.endsWith(".webp")) link(path.join(cache, x), path.join(dir, x));
    const tj = path.join(cache, "track.json");
    return { path: `${id}/cutout_${i}`, track: fs.existsSync(tj) ? JSON.parse(fs.readFileSync(tj, "utf8")) : null, cache };
  };
  (plan.layers ?? []).forEach((c, i) => {
    if (!needsCutout(c)) return;
    const objs = objectsOf(c);
    const type = c.effect === "collage-halftone" ? "collage" : c.subject === "green" ? "green" : c.subject === "object" || c.effect === "pixelate" || (objs.length && c.subject !== "person") ? "object" : "person";
    if (c.effect === "pixelate" && !(objs.length && hasSam())) {
      // without SAM (or without point/box) there is no tracking: a fixed box is covered
      if (!Array.isArray(c.box)) { console.error("pixelate needs a \"point\" or \"box\" over what should be covered."); process.exit(1); }
      console.log("Warning: pixelate without SAM 2.1: covering a fixed box (it doesn't follow movement).");
      return;
    }
    const extra = c.effect === "pixelate" ? { SAM_OUTPUT: `${c.style === "blur" ? "blur" : "pixelate"}:${Number(c.size ?? (c.style === "blur" ? 30 : 24))}`, SAM_SHAPE: c.shape === "box" ? "box" : "mask" } : {};
    if (type === "green" && typeof c.key_color === "string") extra.KEY_COLOR = c.key_color;
    const r = cutout(c, i, type, type === "object" ? objs : [], !!still, extra);
    c._cutout = r.path;
    if (r.track) c._track = r.track;
  });
  // effects that follow an object (magnify, track-label, reframe-object): the object's box in every frame
  (plan.layers ?? []).forEach((c, i) => {
    if (!NEED_TRACK.includes(c.effect) || (c.effect === "reframe" && !c._object)) return;
    const objs = objectsOf(c);
    if (!objs.length) { console.error(`${c.effect === "reframe" ? "reframe-object" : c.effect} needs a "point" or "box" of the object (at the "reference" second).`); process.exit(1); }
    const ref = Number(c.reference ?? (c.from + c.to) / 2);
    if (hasSam() && !(still && c.effect === "reframe")) {
      const r = cutout({ ...c, reference: ref }, `p${i}`, "object", objs, !!still);
      c._track = r.track;
      return;
    }
    // without SAM: optical flow on the object's center (the box keeps its size)
    const o = objs[0];
    const cx = o.point ? o.point[0] : (o.box[0] + o.box[2]) / 2, cy = o.point ? o.point[1] : (o.box[1] + o.box[3]) / 2;
    const cw = o.box ? o.box[2] - o.box[0] : 0.15, ch = o.box ? o.box[3] - o.box[1] : 0.15;
    const pj = path.join(dirIn, `center_${i}.json`), sj = path.join(dirIn, `track_${i}.json`);
    fs.writeFileSync(pj, JSON.stringify([[cx, cy]]));
    console.log(run(PY, [path.join(ENGINE, "scripts/track.py"), src, String(c.from), String(c.to), String(info.fps), String(ref), pj, sj], { OUTPUT_SIZE: cutoutSize }).trim());
    const track = JSON.parse(fs.readFileSync(sj, "utf8"))[0];
    c._track = { from: Math.round(c.from * info.fps), track: [track.map(([x, y]) => [x, y, cw, ch, 0])] };
  });
  // tracking: labels that follow the object (callouts with "track": true).
  // With "object" (point or box of the dish or product) and SAM 2.1, details are only searched on the object: they don't stick to hands or background.
  (plan.layers ?? []).forEach((c, i) => {
    if (c.effect !== "callouts" || !c.track || !Array.isArray(c.points) || !c.points.length) return;
    const pj = path.join(dirIn, `points_${i}.json`), sj = path.join(dirIn, `tracks_${i}.json`);
    fs.writeFileSync(pj, JSON.stringify(c.points.map((p) => [Number(p.x ?? 0.5), Number(p.y ?? 0.5)])));
    const obj = c.object ? objectsOf(c.object) : [];
    const ref = Number(c.reference ?? c.from);
    const mask = obj.length && !still && hasSam() ? cutout({ ...c, reference: ref }, `obj${i}`, "object", obj, false).cache : null;
    console.log(run(PY, [path.join(ENGINE, "scripts/track.py"), src, String(c.from), String(c.to), String(info.fps), String(ref), pj, sj, ...(mask ? [mask] : [])],
      { OUTPUT_SIZE: cutoutSize }).trim());
    const tracks = JSON.parse(fs.readFileSync(sj, "utf8"));
    c.points.forEach((p, k) => { p.track = tracks[k]; });
  });
  const fps = info.fps, duration = Math.ceil(info.sec * fps);
  Object.assign(plan, { video: `${id}/video.mp4`, fps, duration, width: info.width, height: info.height, output: outSize, _alpha: ALPHA });
  if (process.env.PIXELPOP_FINAL_PLAN) fs.writeFileSync(process.env.PIXELPOP_FINAL_PLAN, JSON.stringify(plan));   // for the automated tests
  // a single bundle and a single browser for all stills and the video
  const { bundle } = await import("@remotion/bundler");
  const { openBrowser, renderMedia, renderStill, selectComposition } = await import("@remotion/renderer");
  console.log("Preparing the render...");
  const serveUrl = await bundle({ entryPoint: path.join(ENGINE, "src/index.ts"), publicDir: path.join(ENGINE, "public"), enableCaching: true });
  // browser GPU: on Mac and Windows it uses the graphics card (if there is none, Chrome falls back to software by itself). PIXELPOP_GL overrides.
  const gl = process.env.PIXELPOP_GL || (process.platform === "linux" ? null : "angle");
  const chromiumOptions = gl ? { gl } : {};
  let browser;
  try {
    browser = await openBrowser("chrome", { browserExecutable, chromiumOptions, chromeMode });
  } catch (e) {
    if (browserExecutable) throw e;
    console.error(`Couldn't open the headless browser (${e?.message ?? e}).`);
    console.error("Run setup.sh again: it installs a fallback browser and saves its path in the engine's .browser file (or set PIXELPOP_BROWSER to a Chrome/Chromium executable).");
    process.exit(1);
  }
  const common = { serveUrl, inputProps: plan, puppeteerInstance: browser, browserExecutable, chromiumOptions, chromeMode, logLevel: "error" };
  const composition = await selectComposition({ ...common, id: "Edit" });

  if (still) {
    for (const s of still) {
      const out = output.replace(/\.(png|mp4)$/i, "") + `_${s}.png`;
      await renderStill({ ...common, composition, output: path.resolve(out), frame: Math.min(duration - 1, Math.round(s * fps)), scale: SCALE });
      console.log("still:", out);
    }
    await browser.close({ silent: true });
  } else {
    // with transparency: ProRes 4444 (.mov, opened by Premiere, Final Cut, DaVinci and CapCut) or VP9 (.webm, for the web)
    const webm = ALPHA && /\.webm$/i.test(output);
    const final = ALPHA ? path.resolve(output.replace(/\.(mp4|mov|webm)$/i, "") + (webm ? ".webm" : ".mov")) : path.resolve(output);
    const raw = path.join(os.tmpdir(), id + "_render" + (ALPHA ? (webm ? ".webm" : ".mov") : ".mp4"));
    const threads = Number(process.env.PIXELPOP_THREADS) || Math.max(1, Math.min(8, Math.floor(os.cpus().length / 2)));
    const codec = !ALPHA ? { codec: "h264", crf: DRAFT ? 23 : 17 }
      : webm ? { codec: "vp9", imageFormat: "png", pixelFormat: "yuva420p", crf: 20 }
      : { codec: "prores", proResProfile: "4444", imageFormat: "png", pixelFormat: "yuva444p10le" };
    let last = -1;
    await renderMedia({ ...common, composition, ...codec, outputLocation: raw, concurrency: threads, scale: SCALE,
      onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p > last) { last = p; console.log(`render: ${p * 10}%`); } } });
    await browser.close({ silent: true });
    const mu = layer("music");
    if (mu && typeof mu.music_file === "string") {
      // background music that ducks by itself when there is voice + final audio at -14 LUFS
      const a = Math.max(0, mu.from), b = Math.min(info.sec, mu.to), vol = Number(mu.volume ?? 0.22);
      const fi = Math.min(1.5, (b - a) / 4), fo = Math.min(2.5, (b - a) / 3);
      const duck = mu.duck_under_voice === false ? "[m]anull[md]" : "[m][key]sidechaincompress=threshold=0.025:ratio=10:attack=15:release=380:makeup=1[md]";
      run("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, "-stream_loop", "-1", "-i", path.join(ENGINE, "public", mu.music_file),
        "-filter_complex", `[0:a]asplit=2[voice][key];[1:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${(b - a).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${fi.toFixed(2)},afade=t=out:st=${(b - a - fo).toFixed(2)}:d=${fo.toFixed(2)},volume=${vol},adelay=${Math.round(a * 1000)}|${Math.round(a * 1000)}[m];${duck};[voice][md]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1:LRA=11[out]`,
        "-map", "0:v", "-map", "[out]", "-c:v", "copy", ...(webm ? ["-c:a", "libopus"] : ["-c:a", "aac"]), "-b:a", "192k", "-ar", "48000", final]);
    } else {
      // audio at -14 LUFS (the Reels/TikTok standard)
      run("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1:LRA=11", ...(webm ? ["-c:a", "libopus"] : ["-c:a", "aac"]), "-b:a", "192k", "-ar", "48000", final]);
    }
    fs.rmSync(raw, { force: true });
    console.log("done:", final);
  }
} finally {
  fs.rmSync(dirIn, { recursive: true, force: true });
  try { cleanCache(); } catch {}
  // Remotion stores copies of the project in the temp folder on every render: delete them so the disk doesn't fill up.
  for (const d of fs.readdirSync(os.tmpdir())) if (d.startsWith("remotion-webpack-bundle-")) fs.rmSync(path.join(os.tmpdir(), d), { recursive: true, force: true });
}
