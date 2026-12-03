// Builds one continuous video from a multi-clip timeline (recorded clips, AI-generated clips, images, color cards),
// with transitions, B-roll, voice-over, music and SFX, then applies effect layers with render.mjs.
// Usage: node assemble.mjs <timeline.json> <out.mp4> [--draft] [--still 1.5,3] [--map]
//  --map    only prints where each clip lands in the output (seconds) and the total duration; renders nothing
//  --still  assembles, then renders control stills of the layers at those output seconds (like render.mjs)
//
// timeline.json
// {
//   "format": "vertical" | "horizontal" | "square" | "portrait" | {"w":1080,"h":1920},   (default vertical)
//   "fps": 30,
//   "clips": [                                   // played in order; times in each clip's own seconds
//     {"src": "raw/intro.mp4", "in": 0.5, "out": 6.2, "volume": 1, "fit": "cover",
//      "transition": {"type": "crossfade", "duration": 0.4}},          // transition INTO the next clip
//     {"src": "gen/shot2.mp4", "mute": true},
//     {"image": "assets/product.png", "duration": 3, "motion": "push-in"},   // push-in | push-out | pan-left | pan-right | none
//     {"color": "#111111", "duration": 1.2}
//   ],
//   "broll": [{"src": "broll/city.mp4", "at": 4.0, "duration": 2.5, "in": 0, "fit": "cover"}],   // picture only, over the output time
//   "voiceover": {"src": "vo.wav", "at": 0, "volume": 1},
//   "layers": [ ...render.mjs layers, times in OUTPUT seconds... ],
//   "style": {...}, "sound": true, "quality": "final" | "draft"
// }
// Transitions: cut, crossfade, dissolve, dip-black, dip-white, slide-left|right|up|down, push-left|right|up|down,
//   wipe-left|right|up|down, circle-open, circle-close, zoom-in, pixelize, radial, blur, squeeze, diagonal  (ffmpeg xfade)
//   and the energetic ones drawn by the engine over a cut: whip-pan, glitch, flash, zoom-transition, light-leak, film-burn.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ENGINE = path.dirname(fileURLToPath(import.meta.url));
const [tlFile, output, ...rest] = process.argv.slice(2);
if (!tlFile || (!output && !rest.includes("--map") && tlFile !== "--map")) {
  console.log("Usage: node assemble.mjs <timeline.json> <out.mp4> [--draft] [--still 1.5,3] [--map]");
  process.exit(1);
}
const MAP_ONLY = process.argv.includes("--map");
const iStill = rest.indexOf("--still");
const still = iStill >= 0 ? rest[iStill + 1] : null;
const DRAFT = rest.includes("--draft");
const tl = JSON.parse(fs.readFileSync(tlFile, "utf8"));
const base = path.dirname(path.resolve(tlFile));
const abs = (p) => path.resolve(base, String(p));
const run = (cmd, args) => execFileSync(cmd, args, { stdio: ["ignore", "pipe", "inherit"], maxBuffer: 1 << 26 }).toString();

const FORMATS = { vertical: [1080, 1920], horizontal: [1920, 1080], square: [1080, 1080], portrait: [1080, 1350] };
const [W, H] = typeof tl.format === "object" && tl.format ? [tl.format.w, tl.format.h] : FORMATS[tl.format ?? "vertical"] ?? FORMATS.vertical;
const FPS = Number(tl.fps ?? 30);

export const XFADE = {
  crossfade: "fade", dissolve: "dissolve", "dip-black": "fadeblack", "dip-white": "fadewhite",
  "slide-left": "slideleft", "slide-right": "slideright", "slide-up": "slideup", "slide-down": "slidedown",
  "push-left": "smoothleft", "push-right": "smoothright", "push-up": "smoothup", "push-down": "smoothdown",
  "wipe-left": "wipeleft", "wipe-right": "wiperight", "wipe-up": "wipeup", "wipe-down": "wipedown",
  "circle-open": "circleopen", "circle-close": "circleclose", "zoom-in": "zoomin", pixelize: "pixelize",
  radial: "radial", blur: "hblur", squeeze: "squeezeh", diagonal: "diagtl",
};
// drawn by the engine (render.mjs layer) centered on a hard cut
export const OVERLAY_TRANSITIONS = { "whip-pan": "whip-pan", glitch: "glitch", flash: "flash", "zoom-transition": "zoom-transition", "light-leak": "light-leak", "film-burn": "film-burn" };

const probe = (file) => {
  const pr = JSON.parse(run("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type:format=duration", "-of", "json", file]));
  return { sec: parseFloat(pr.format.duration), audio: pr.streams.some((s) => s.codec_type === "audio") };
};

// 1. durations of each clip and where it lands
const clips = (tl.clips ?? []).map((c, i) => {
  let dur;
  if (c.src) {
    const f = abs(c.src);
    if (!fs.existsSync(f)) { console.error(`Clip ${i + 1}: can't find ${c.src}`); process.exit(1); }
    const p = probe(f);
    const a = Number(c.in ?? 0), b = Math.min(p.sec, Number(c.out ?? p.sec));
    if (!(b > a)) { console.error(`Clip ${i + 1}: "out" must be after "in"`); process.exit(1); }
    dur = b - a;
    return { ...c, kind: "video", file: f, a, b, dur, hasAudio: p.audio && !c.mute };
  }
  if (c.image) {
    const f = abs(c.image);
    if (!fs.existsSync(f)) { console.error(`Clip ${i + 1}: can't find ${c.image}`); process.exit(1); }
    return { ...c, kind: "image", file: f, dur: Number(c.duration ?? 3), hasAudio: false };
  }
  if (c.color) return { ...c, kind: "color", dur: Number(c.duration ?? 1.5), hasAudio: false };
  console.error(`Clip ${i + 1} needs "src", "image" or "color"`); process.exit(1);
});
if (!clips.length) { console.error("The timeline has no clips."); process.exit(1); }
const trans = clips.map((c, i) => {
  if (i === clips.length - 1 || !c.transition) return { type: "cut", d: 0 };
  const type = String(c.transition.type ?? c.transition);
  if (type === "cut") return { type, d: 0 };
  if (!XFADE[type] && !OVERLAY_TRANSITIONS[type]) { console.error(`Unknown transition "${type}". Available: cut, ${[...Object.keys(XFADE), ...Object.keys(OVERLAY_TRANSITIONS)].join(", ")}`); process.exit(1); }
  const d = Math.min(Number(c.transition.duration ?? (OVERLAY_TRANSITIONS[type] ? 0.4 : 0.5)), c.dur / 2, clips[i + 1].dur / 2);
  return { type, d, xfade: !!XFADE[type] };
});
let t = 0;
const starts = clips.map((c, i) => { const s = t; t += c.dur - (trans[i].xfade ? trans[i].d : 0); return s; });
const total = starts[clips.length - 1] + clips[clips.length - 1].dur;
const map = clips.map((c, i) => ({ clip: i + 1, source: c.src ?? c.image ?? c.color, start: +starts[i].toFixed(3), end: +(starts[i] + c.dur).toFixed(3),
  transition_out: trans[i].type !== "cut" ? `${trans[i].type} ${trans[i].d.toFixed(2)}s` : undefined }));
if (MAP_ONLY) { console.log(JSON.stringify({ size: `${W}x${H}`, fps: FPS, duration: +total.toFixed(3), clips: map }, null, 1)); process.exit(0); }

const work = fs.mkdtempSync(path.join(os.tmpdir(), "pixelpop_assemble_"));
try {
  // 2. normalize every clip: same size, fps, pixel format and a stereo 48 kHz audio track
  const fit = (c) => (c.fit === "contain"
    ? `scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=${c.pad_color ?? "black"}`
    : `scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H}`);
  const norm = clips.map((c, i) => {
    const out = path.join(work, `c${i}.mp4`);
    const vcodec = ["-c:v", "libx264", "-crf", DRAFT ? "23" : "16", "-preset", DRAFT ? "veryfast" : "fast", "-pix_fmt", "yuv420p", "-r", String(FPS)];
    const silent = ["-f", "lavfi", "-t", c.dur.toFixed(3), "-i", "anullsrc=r=48000:cl=stereo"];
    const acodec = ["-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2"];
    console.log(`clip ${i + 1}/${clips.length}: ${c.kind} ${c.dur.toFixed(2)}s`);
    if (c.kind === "video") {
      const vol = Number(c.volume ?? 1);
      run("ffmpeg", ["-y", "-loglevel", "error", "-ss", c.a.toFixed(3), "-t", c.dur.toFixed(3), "-i", c.file, ...(c.hasAudio ? [] : silent),
        "-vf", `${fit(c)},setsar=1,fps=${FPS}`, ...(c.hasAudio ? ["-af", `volume=${vol},aresample=48000`] : []),
        "-map", "0:v:0", "-map", c.hasAudio ? "0:a:0" : "1:a:0", ...vcodec, ...acodec, "-shortest", out]);
    } else if (c.kind === "image") {
      const frames = Math.round(c.dur * FPS), Z = 1.15;
      const m = String(c.motion ?? "push-in");
      const z = m === "push-in" ? `1+${(Z - 1).toFixed(3)}*on/${frames}` : m === "push-out" ? `${Z}-${(Z - 1).toFixed(3)}*on/${frames}` : m === "none" ? "1" : `${Z}`;
      const x = m === "pan-left" ? `(iw-iw/zoom)*(1-on/${frames})` : m === "pan-right" ? `(iw-iw/zoom)*on/${frames}` : "iw/2-(iw/zoom/2)";
      // render at 2x then zoompan, so the motion stays smooth
      run("ffmpeg", ["-y", "-loglevel", "error", "-loop", "1", "-i", c.file, ...silent,
        "-vf", `scale=${W * 2}:${H * 2}:force_original_aspect_ratio=increase,crop=${W * 2}:${H * 2},zoompan=z='${z}':x='${x}':y='ih/2-(ih/zoom/2)':d=${frames}:s=${W}x${H}:fps=${FPS},setsar=1`,
        "-frames:v", String(frames), "-map", "0:v", "-map", "1:a", ...vcodec, ...acodec, "-shortest", out]);
    } else {
      run("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", `color=c=${String(c.color).replace("#", "0x")}:s=${W}x${H}:r=${FPS}:d=${c.dur.toFixed(3)}`, ...silent,
        "-map", "0:v", "-map", "1:a", ...vcodec, ...acodec, "-shortest", out]);
    }
    return out;
  });

  // 3. chain clips with transitions (xfade + acrossfade; overlay transitions are hard cuts plus an engine layer)
  const joined = path.join(work, "joined.mp4");
  if (norm.length === 1) fs.copyFileSync(norm[0], joined);
  else {
    const inputs = norm.flatMap((f) => ["-i", f]);
    const g = [];
    let v = "[0:v]", a = "[0:a]", acc = clips[0].dur;
    for (let i = 1; i < norm.length; i++) {
      const tr = trans[i - 1];
      const vo = `[v${i}]`, ao = `[a${i}]`;
      // xfade/concat need identical timebase, frame rate and pixel format on both sides
      g.push(`${v}fps=${FPS},settb=AVTB,format=yuv420p[pv${i}]`, `[${i}:v]fps=${FPS},settb=AVTB,format=yuv420p[nv${i}]`);
      v = `[pv${i}]`;
      const nv = `[nv${i}]`;
      if (tr.xfade) {
        const off = (acc - tr.d).toFixed(3);
        g.push(`${v}${nv}xfade=transition=${XFADE[tr.type]}:duration=${tr.d.toFixed(3)}:offset=${off}${vo}`);
        g.push(`${a}[${i}:a]acrossfade=d=${tr.d.toFixed(3)}:c1=tri:c2=tri${ao}`);
        acc += clips[i].dur - tr.d;
      } else {
        g.push(`${v}${a}${nv}[${i}:a]concat=n=2:v=1:a=1${vo}${ao}`);
        acc += clips[i].dur;
      }
      v = vo; a = ao;
    }
    console.log("joining clips...");
    run("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", g.join(";"), "-map", v, "-map", a,
      "-c:v", "libx264", "-crf", DRAFT ? "23" : "16", "-preset", DRAFT ? "veryfast" : "fast", "-pix_fmt", "yuv420p", "-r", String(FPS), "-c:a", "aac", "-b:a", "192k", joined]);
  }

  // 4. B-roll (picture only, the main audio keeps playing) and voice-over
  let current = joined;
  const broll = (tl.broll ?? []).map((b, i) => {
    const f = abs(b.src);
    if (!fs.existsSync(f)) { console.error(`B-roll ${i + 1}: can't find ${b.src}`); process.exit(1); }
    return { ...b, file: f, at: Number(b.at), dur: Number(b.duration ?? 2), in: Number(b.in ?? 0) };
  });
  const vo = tl.voiceover?.src ? { ...tl.voiceover, file: abs(tl.voiceover.src) } : null;
  if (broll.length || vo) {
    const out = path.join(work, "dressed.mp4");
    const inputs = ["-i", current, ...broll.flatMap((b) => ["-ss", b.in.toFixed(3), "-t", b.dur.toFixed(3), "-i", b.file]), ...(vo ? ["-i", vo.file] : [])];
    const g = [];
    let v = "[0:v]";
    broll.forEach((b, i) => {
      const k = i + 1, fade = Math.min(0.2, b.dur / 4);
      g.push(`[${k}:v]${fit(b)},setsar=1,fps=${FPS},format=yuva420p,fade=t=in:st=0:d=${fade}:alpha=1,fade=t=out:st=${(b.dur - fade).toFixed(3)}:d=${fade}:alpha=1,setpts=PTS-STARTPTS+${b.at.toFixed(3)}/TB[b${k}]`);
      g.push(`${v}[b${k}]overlay=eof_action=pass:enable='between(t,${b.at.toFixed(3)},${(b.at + b.dur).toFixed(3)})'[o${k}]`);
      v = `[o${k}]`;
    });
    let a = "[0:a]";
    if (vo) {
      const k = broll.length + 1, ms = Math.round(Number(vo.at ?? 0) * 1000);
      g.push(`[${k}:a]aresample=48000,volume=${Number(vo.volume ?? 1)},adelay=${ms}|${ms}[vo]`);
      g.push(`[0:a][vo]amix=inputs=2:duration=first:normalize=0[amix]`);
      a = "[amix]";
    }
    console.log(`adding ${broll.length} B-roll clip(s)${vo ? " and the voice-over" : ""}...`);
    run("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", g.length ? g.join(";") : "[0:v]null[vx]", "-map", g.length && broll.length ? v : "0:v", "-map", vo ? a : "0:a",
      "-c:v", "libx264", "-crf", DRAFT ? "23" : "16", "-preset", DRAFT ? "veryfast" : "fast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", out]);
    current = out;
  }

  // 5. effect layers: user layers (output time) + overlay transitions on their cuts, rendered by render.mjs
  const layers = [...(tl.layers ?? [])];
  clips.forEach((c, i) => {
    const tr = trans[i];
    if (tr.type === "cut" || tr.xfade) return;
    const cut = starts[i] + c.dur;
    layers.push({ effect: OVERLAY_TRANSITIONS[tr.type], from: +Math.max(0, cut - tr.d / 2).toFixed(3), to: +Math.min(total, cut + tr.d / 2).toFixed(3), ...(c.transition?.options ?? {}) });
  });
  if (!layers.length && !still) {
    run("ffmpeg", ["-y", "-loglevel", "error", "-i", current, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", path.resolve(output)]);
    console.log("done:", path.resolve(output));
  } else {
    const plan = { layers, style: tl.style ?? {}, sound: tl.sound ?? true, format: "original", ...(DRAFT || tl.quality === "draft" ? { quality: "draft" } : {}) };
    // relative *_file paths in layers are relative to the timeline: keep them working from the temp plan
    for (const l of plan.layers) for (const k of Object.keys(l)) {
      if (k.endsWith("_file") && typeof l[k] === "string") l[k] = abs(l[k]);
      if (k.endsWith("_files") && Array.isArray(l[k])) l[k] = l[k].map(abs);
      if (l.effect === "sfx" && Array.isArray(l.sounds)) l.sounds = l.sounds.map((s) => (s.file ? { ...s, file: abs(s.file) } : s));
    }
    const pf = path.join(work, "plan.json");
    fs.writeFileSync(pf, JSON.stringify(plan, null, 1));
    const args = [path.join(ENGINE, "render.mjs"), current, pf, path.resolve(output), ...(still ? ["--still", still] : []), ...(DRAFT ? ["--draft"] : [])];
    execFileSync(process.execPath, args, { stdio: "inherit", cwd: ENGINE });
  }
  fs.writeFileSync(path.resolve(output).replace(/\.(mp4|mov|webm|png)$/i, "") + ".map.json", JSON.stringify({ duration: +total.toFixed(3), clips: map }, null, 1));
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
