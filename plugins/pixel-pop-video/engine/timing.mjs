// Time effects: slow-mo, speed-up, speed-ramp, freeze, rewind and cut-silences.
// Forked from efectos-converzzo (MIT, © 2026 Converzzo) and translated to English. See NOTICE.md.
// They change the video's duration, so they are done before the render with ffmpeg:
//  1. a new video is built with the speed-changed sections (with their audio),
//  2. the times of the other layers (given in the original video's time) are mapped to the new time,
//  3. freeze and rewind leave a graphic layer (_freeze, _vhs) for the text and the look.
export const TIME_EFFECTS = ["slow-mo", "speed-up", "freeze", "rewind", "speed-ramp"];

const n = (v, d) => (typeof v === "number" && isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && isFinite(+v) ? +v : d);

// Builds the pieces of the new video from the plan (original times).
// `cuts`: sections [a, b] of the original that are removed (detected silences).
export function pieces(layers, dur, cuts = []) {
  const time = layers.filter((c) => TIME_EFFECTS.includes(c.effect)).sort((a, b) => a.from - b.from);
  const end = (c) => (c.effect === "freeze" ? c.from : c.to);   // freeze happens at an instant; its "to" is how long the pause lasts
  for (let i = 1; i < time.length; i++)
    if (time[i].from < end(time[i - 1]) - 0.01) throw new Error(`Time effects can't overlap: ${time[i - 1].effect} and ${time[i].effect}.`);
  const out = [];
  let t = 0;
  const normal = (a, b) => { if (b - a > 0.02) out.push({ type: "normal", a, b }); };
  for (const c of time) {
    const a = Math.max(0, Math.min(dur, c.from)), b = Math.max(a, Math.min(dur, c.to));
    if (c.effect === "freeze") {
      normal(t, a);
      out.push({ type: "freeze", a, dur: Math.max(0.3, b - a), layer: c });
      t = a;                               // the video continues from where it froze
      continue;
    }
    normal(t, a);
    if (c.effect === "slow-mo") out.push({ type: "speed", a, b, v: Math.min(0.9, Math.max(0.2, n(c.speed, 0.5))), layer: c });
    if (c.effect === "speed-up") out.push({ type: "speed", a, b, v: Math.min(8, Math.max(1.25, n(c.speed, 2))), layer: c });
    if (c.effect === "speed-ramp") {
      // ramp: the speed eases from 1 to "speed", holds, and goes back to 1 (cosine curve in short steps)
      const v = Math.min(6, Math.max(0.15, n(c.speed, 0.3)));
      const r = Math.min((b - a) * 0.4, Math.max(0.1, n(c.ramp, 0.5))), K = 6;
      // a single piece with speed steps (so it's interpolated once and memory doesn't fill up)
      const steps = [];
      const section = (x0, x1, vel) => { if (x1 - x0 >= 0.005) steps.push({ a: x0, b: x1, v: vel }); };
      const curve = (k) => 1 + (v - 1) * (1 - Math.cos(Math.PI * (k + 0.5) / K)) / 2;
      for (let k = 0; k < K; k++) section(a + (r * k) / K, a + (r * (k + 1)) / K, curve(k));
      section(a + r, b - r, v);
      for (let k = K - 1; k >= 0; k--) section(b - (r * (k + 1)) / K, b - (r * k) / K, curve(k));
      out.push({ type: "ramp", a, b, steps, layer: c });
    }
    if (c.effect === "rewind") {
      out.push({ type: "normal", a, b });
      out.push({ type: "reverse", a, b, v: Math.min(6, Math.max(1.5, n(c.speed, 3))), layer: c });
      if (c.repeat !== false) { t = a; continue; }   // plays the section again after rewinding
    }
    t = b;
  }
  normal(t, dur);
  // remove silences from the normal pieces (sections with speed effects are left alone)
  const final = [];
  for (const p of out) {
    if (p.type !== "normal" || !cuts.length) { final.push(p); continue; }
    let a = p.a;
    for (const [ca, cb] of cuts) {
      if (cb <= a || ca >= p.b) continue;
      if (ca - a > 0.02) final.push({ type: "normal", a, b: ca, cut: true });
      a = Math.max(a, cb);
    }
    if (p.b - a > 0.02) final.push({ type: "normal", a, b: p.b });
  }
  out.length = 0; out.push(...final);
  // duration of each piece in the new video
  let acc = 0;
  for (const p of out) {
    p.d = p.type === "normal" ? p.b - p.a : p.type === "freeze" ? p.dur : p.type === "ramp" ? p.steps.reduce((n, x) => n + (x.b - x.a) / x.v, 0) : (p.b - p.a) / p.v;
    p.start = acc; acc += p.d;
  }
  return { pieces: out, newDuration: acc, hasTime: time.length > 0 || cuts.length > 0 };
}

// Original time → new video time (the first time that instant appears).
export function mapTime(t, ps) {
  for (const p of ps) {
    if (p.type === "normal" && t >= p.a - 1e-6 && t <= p.b + 1e-6) return p.start + (t - p.a);
    if (p.type === "speed" && t >= p.a && t <= p.b) return p.start + (t - p.a) / p.v;
    if (p.type === "freeze" && Math.abs(t - p.a) < 1e-6) return p.start;
    if (p.type === "ramp" && t >= p.a && t <= p.b) {
      let acc = p.start;
      for (const x of p.steps) { if (t <= x.b) return acc + (t - x.a) / x.v; acc += (x.b - x.a) / x.v; }
      return acc;
    }
  }
  // if it falls in a removed section (silence), it goes to the start of what follows
  const next = ps.find((p) => (p.type === "normal" || p.type === "speed" || p.type === "ramp") && p.a >= t);
  if (next) return next.start;
  const last = ps[ps.length - 1];
  return last ? last.start + last.d : t;
}

// ffmpeg filter that builds the new video. Each piece reads its own section of the file (-ss/-t per input):
// that way ffmpeg doesn't keep the whole video in memory for each piece (important with many pieces, as in the ramp).
// Returns { inputs, graph }: inputs = -ss/-t/-i arguments for ffmpeg.
export function filter(ps, fps, withAudio, file) {
  const N = ps.length;
  const sc = "scale='if(gt(a,9/16),-2,1080)':'if(gt(a,9/16),1920,-2)':flags=lanczos";
  const inputs = [], v = [], a = [];
  const atempo = (x) => { const f = []; while (x < 0.5) { f.push("atempo=0.5"); x /= 0.5; } while (x > 2) { f.push("atempo=2"); x /= 2; } f.push(`atempo=${x.toFixed(4)}`); return f.join(","); };
  ps.forEach((p, i) => {
    const ini = p.a, dur = p.type === "freeze" ? 0.2 : Math.max(0.04, p.b - p.a);
    inputs.push("-ss", ini.toFixed(4), "-t", (dur + 0.05).toFixed(4), "-i", file);
    const vin = `[${i}:v]${sc},fps=${fps},format=yuv420p,trim=duration=${dur.toFixed(4)},setpts=PTS-STARTPTS`, ain = `[${i}:a:0]aformat=sample_rates=48000:channel_layouts=stereo,atrim=duration=${dur.toFixed(4)},asetpts=PTS-STARTPTS`;
    const vo = `[v${i}]`, ao = `[a${i}]`;
    const silence = `anullsrc=r=48000:cl=stereo,atrim=duration=${p.d.toFixed(4)}${ao}`;
    if (p.type === "normal") {
      v.push(`${vin}${vo}`);
      a.push(withAudio ? `${ain}${ao}` : silence);
    } else if (p.type === "speed") {
      const smooth = p.v < 1 && p.layer.smooth !== false;
      const interp = p.v < 1 ? (smooth ? `,minterpolate=fps=${fps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1` : `,minterpolate=fps=${fps}:mi_mode=blend`) : `,fps=${fps}`;
      v.push(`${vin},setpts=PTS/${p.v}${interp}${vo}`);
      const mute = p.layer.audio === "silent";
      a.push(withAudio && !mute ? `${ain},${atempo(p.v)}${ao}` : silence);
    } else if (p.type === "ramp") {
      // new time = sum of each stretched step (piecewise expression for setpts); interpolated to more frames first
      const vmin = Math.min(...p.steps.map((x) => x.v));
      const mult = vmin < 1 ? Math.min(4, Math.ceil(1 / vmin)) : 1;
      let acc = 0, expr = "";
      const parts = p.steps.map((x) => { const r = { t0: x.a - p.a, t1: x.b - p.a, v: x.v, acc }; acc += (x.b - x.a) / x.v; return r; });
      for (let k = parts.length - 1; k >= 0; k--) {
        const q = parts[k], section = `((T-${q.t0.toFixed(4)})/${q.v.toFixed(4)}+${q.acc.toFixed(4)})`;
        expr = k === parts.length - 1 ? section : `if(lt(T,${q.t1.toFixed(4)}),${section},${expr})`;   // quoted: commas aren't escaped
      }
      const interp = mult > 1 && p.layer.smooth !== false ? `,minterpolate=fps=${fps * mult}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1` : mult > 1 ? `,fps=${fps * mult}` : "";
      v.push(`${vin}${interp},setpts='(${expr})/TB',fps=${fps}${vo}`);
      if (withAudio && p.layer.audio === "slow") {
        const K = p.steps.length;
        a.push(`${ain},asplit=${K}${p.steps.map((_, k) => `[r${i}_${k}]`).join("")}`);
        p.steps.forEach((x, k) => a.push(`[r${i}_${k}]atrim=start=${(x.a - p.a).toFixed(4)}:end=${(x.b - p.a).toFixed(4)},asetpts=PTS-STARTPTS,${atempo(x.v)}[q${i}_${k}]`));
        a.push(`${p.steps.map((_, k) => `[q${i}_${k}]`).join("")}concat=n=${K}:v=0:a=1${ao}`);
      } else a.push(silence);
    } else if (p.type === "reverse") {
      v.push(`${vin},reverse,setpts=PTS/${p.v},fps=${fps}${vo}`);
      a.push(withAudio ? `${ain},areverse,${atempo(p.v)},volume=0.45${ao}` : silence);
    } else if (p.type === "freeze") {
      const frames = Math.max(1, Math.round(p.d * fps));
      v.push(`${vin},trim=end_frame=1,loop=loop=${frames - 1}:size=1:start=0,setpts=N/(${fps}*TB)${vo}`);
      a.push(silence);
    }
  });
  const concat = `${ps.map((_, i) => `[v${i}][a${i}]`).join("")}concat=n=${N}:v=1:a=1[vout][aout]`;
  return { inputs, graph: [...v, ...a, concat].join(";") };
}

// Maps the plan to the new time and adds the graphic layers for freeze and rewind.
export function remapPlan(plan, ps) {
  const layers = [];
  for (const c of plan.layers) {
    if (TIME_EFFECTS.includes(c.effect) || c.effect === "cut-silences") continue;
    const from = mapTime(c.from, ps), to = Math.max(from + 0.05, mapTime(c.to, ps));
    // internal instants are adjusted too: "at" (steps), "start"/"end", and those ending in "_at" (before_at, after_at)
    const adjust = (o) => Array.isArray(o) ? o.map(adjust) : o && typeof o === "object"
      ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" && (k === "at" || k === "start" || k === "end" || k.endsWith("_at")) ? mapTime(v, ps) : adjust(v)])) : o;
    layers.push({ ...adjust(c), from, to });
  }
  for (const p of ps) {
    if (p.type === "freeze") layers.push({ effect: "_freeze", from: p.start, to: p.start + p.d, text: p.layer.text, arrow: p.layer.arrow, color: p.layer.color });
    if (p.type === "reverse") layers.push({ effect: "_vhs", from: p.start, to: p.start + p.d, text: p.layer.text ?? "REBOBINANDO" });
    if (p.type === "speed" && p.layer.label) layers.push({ effect: "_label", from: p.start, to: p.start + p.d, text: p.layer.label });
  }
  // silence cuts: alternate zoom on each cut so the jump isn't noticeable (unless asked without zoom)
  const cs = plan.layers.find((c) => c.effect === "cut-silences");
  if (cs && cs.alternate_zoom !== false) {
    const marks = ps.filter((p) => p.cut).map((p) => p.start + p.d);
    const total = ps.length ? ps[ps.length - 1].start + ps[ps.length - 1].d : 0;
    if (marks.length) layers.unshift({ effect: "_alternate", from: 0, to: total, cuts: marks, zoom: cs.zoom ?? 1.08 });
  }
  return { ...plan, layers };
}
