"""Segments and tracks objects in the video with SAM 2.1 (Meta, Apache 2.0) from a point or a box.
Usage: python sam.py video.mp4 from to fps reference objects.json output_folder
 - objects.json: [{"point": [x, y]} or {"box": [x0, y0, x1, y1]}, with optional "negatives": [[x, y], ...]], normalized 0..1
   over the final framing, at the "reference" second (where the object is clearly visible).
 - Saves in the folder:
     000123.webp  the frame with transparency (only the object, or the union of the objects), same as cutout.py
     track.json   {"from": frame, "track": [per object: [x, y, width, height, area] per frame, 0..1]}
 - SAM_FRAMES="120,245": only those frames (fast control stills).
 - SAM_STEP=n: SAM every n frames and optical flow in between. Default 1 with a graphics card and 2 without one.
 - SAM_CACHE=file.npz: saves/reuses SAM's masks (several effects on the same object don't repeat the computation).
 - SAM_MODEL: Hugging Face model (default facebook/sam2.1-hiera-small).
 - SAM_OUTPUT: "cutout" (default, the object in its own color), "pixelate:N" (the object pixelated in N px blocks)
   or "blur:N" (the object blurred). SAM_SHAPE: "mask" (the silhouette, default) or "box" (rounded rectangle).
Goes forward and backward from the reference with constant memory, so it works for long videos.
"""
import json, os, subprocess, sys, time
import cv2
import numpy as np

video, start, end, fps, ref = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
objects = json.load(open(sys.argv[6]))
output = sys.argv[7]
os.makedirs(output, exist_ok=True)
W, H = (int(x) for x in os.environ.get("OUTPUT_SIZE", "1080x1920").split("x"))
MODELS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "models")

import torch
from transformers import Sam2VideoModel, Sam2VideoProcessor
from transformers.utils import logging as tlog
tlog.set_verbosity_error()

if os.environ.get("PIXELPOP_CPU") == "1":
    dev = "cpu"
elif torch.cuda.is_available():
    dev = "cuda"
elif getattr(torch.backends, "mps", None) and torch.backends.mps.is_available():
    dev = "mps"
else:
    dev = "cpu"
DTYPE = torch.bfloat16 if dev == "cuda" else torch.float32
STEP = max(1, int(os.environ.get("SAM_STEP") or (1 if dev != "cpu" else 2)))
REPO = os.environ.get("SAM_MODEL", "facebook/sam2.1-hiera-small")
print(f"accelerator: {dev} (SAM 2.1, every {STEP} frame{'s' if STEP > 1 else ''})", file=sys.stderr, flush=True)
try:
    model = Sam2VideoModel.from_pretrained(REPO, cache_dir=os.path.join(MODELS, "hf")).to(dev, dtype=DTYPE).eval()
except Exception:
    if dev == "cpu":
        raise
    dev, DTYPE = "cpu", torch.float32           # if the graphics card can't, continue on the CPU
    model = Sam2VideoModel.from_pretrained(REPO, cache_dir=os.path.join(MODELS, "hf")).eval()
proc = Sam2VideoProcessor.from_pretrained(REPO, cache_dir=os.path.join(MODELS, "hf"))

f0, f1 = round(start * fps), round(end * fps) + 1
fr = max(0, round(ref * fps))                          # the reference may be outside the span: SAM starts there and walks to it
ONLY = sorted(f for f in (int(x) for x in os.environ.get("SAM_FRAMES", "").split(",") if x.strip().isdigit()) if f0 <= f <= f1)
SCL = min(1.0, 1024 / max(W, H))                       # what SAM sees (works at 1024)
w, h = int(W * SCL) // 2 * 2, int(H * SCL) // 2 * 2
EM = 512 / max(W, H)                                   # size the masks are stored at between steps
mw, mh = int(W * EM) // 2 * 2, int(H * EM) // 2 * 2


def read(a, b):
    """Frames a..b (inclusive) at the final size, cropped the same as the output video."""
    cmd = ["ffmpeg", "-v", "error", "-ss", f"{a / fps:.4f}", "-i", video, "-frames:v", str(b - a + 1),
           "-vf", f"fps={fps},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    f = a
    while f <= b:
        buf = p.stdout.read(W * H * 3)
        if len(buf) < W * H * 3:
            break
        yield f, np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        f += 1
    p.stdout.close(); p.wait()


def backwards(a, b, block=48):
    """Frames from b down to a (b >= a), read in blocks so the whole video isn't held in memory."""
    stop = b
    while stop >= a:
        begin = max(a, stop - block + 1)
        yield from reversed(list(read(begin, stop)))
        stop = begin - 1


def prompts(k):
    o = objects[k]
    kw = {}
    pts = ([[float(o["point"][0]) * w, float(o["point"][1]) * h]] if "point" in o else []) + [[float(x) * w, float(y) * h] for x, y in o.get("negatives", [])]
    if pts:
        kw.update(input_points=[[pts]], input_labels=[[[1] * (1 if "point" in o else 0) + [0] * len(o.get("negatives", []))]])
    if "box" in o:
        x0, y0, x1, y1 = o["box"]
        kw.update(input_boxes=[[[x0 * w, y0 * h, x1 * w, y1 * h]]])
    return kw


def prune(ses, idx):
    """Constant memory: deletes old frames and outputs SAM no longer uses."""
    if ses.processed_frames:
        for k in [k for k in ses.processed_frames if k < idx - 1]:
            del ses.processed_frames[k]
    for d in ses.output_dict_per_obj.values():
        nc = d["non_cond_frame_outputs"]
        for k in [k for k in nc if k < idx - 20]:
            del nc[k]


keys = {}                                              # SAM masks per frame (uint8, n x mh x mw)
CACHE = os.environ.get("SAM_CACHE")
complete = None                                        # (step, from, to) if the cache holds a complete pass
if CACHE and os.path.exists(CACHE):
    try:
        z = np.load(CACHE)
        keys = {int(k[2:]): z[k] for k in z.files if k.startswith("m_")}
        complete = tuple(int(x) for x in z["complete"]) if "complete" in z.files else None
        if keys and next(iter(keys.values())).shape[1:] != (mh, mw):
            keys, complete = {}, None
    except Exception:
        keys, complete = {}, None


def walk(frames, want):
    """Streaming SAM. 'frames' starts at the reference; only runs on those that satisfy 'want'."""
    ses = proc.init_video_session(inference_device=dev, dtype=DTYPE)
    i = 0
    with torch.inference_mode():
        for f, img in frames:
            if not want(f):
                continue
            small = cv2.resize(img, (w, h), interpolation=cv2.INTER_AREA)
            inp = proc(images=small, device=dev, return_tensors="pt")
            if i == 0:
                for k in range(len(objects)):
                    proc.add_inputs_to_inference_session(ses, frame_idx=0, obj_ids=k + 1, original_size=inp.original_sizes[0], **prompts(k))
            out = model(inference_session=ses, frame=inp.pixel_values[0].to(DTYPE), frame_idx=i)
            m = proc.post_process_masks([out.pred_masks.float()], original_sizes=[[mh, mw]], binarize=False)[0]
            keys[f] = (torch.sigmoid(m[:, 0]).cpu().numpy() * 255).astype(np.uint8)
            prune(ses, i)
            i += 1


t0 = time.time()
covers = complete and complete[0] <= STEP and complete[1] <= f0 and complete[2] >= f1
if ONLY:
    if not (covers or all(f in keys for f in ONLY)):
        # control stills: SAM jumps 3 frames at a time from the reference to each requested frame
        step = max(STEP, 3)
        fwd = set(range(fr, max(ONLY + [fr]) + 1, step)) | {f for f in ONLY if f >= fr}
        bwd = set(range(fr, min(ONLY + [fr]) - 1, -step)) | {f for f in ONLY if f <= fr}
        walk(((f, img) for a in sorted(fwd) for f, img in read(a, a)), lambda f: True)
        if len(bwd) > 1:
            walk(((f, img) for a in sorted(bwd, reverse=True) for f, img in read(a, a)), lambda f: True)
    else:
        print("sam: masks cached", file=sys.stderr, flush=True)
elif not covers:
    keys = {}
    ends = (f0, f1)
    if f1 > fr or fr == f0:
        walk(read(fr, f1), lambda f: (f - fr) % STEP == 0 or f in ends)
    if f0 < fr:
        walk(backwards(f0, fr), lambda f: (fr - f) % STEP == 0 or f in ends)
    complete = (STEP, f0, f1)
else:
    print("sam: masks cached", file=sys.stderr, flush=True)
print(f"sam: {len(keys)} key frames in {time.time() - t0:.0f} s", file=sys.stderr, flush=True)
if CACHE:
    try:
        extra = {"complete": np.array(complete)} if complete else {}
        np.savez_compressed(CACHE + ".tmp.npz", **{f"m_{k}": v for k, v in keys.items()}, **extra)
        os.replace(CACHE + ".tmp.npz", CACHE)
    except Exception as e:
        print(f"sam: couldn't save the cache ({e})", file=sys.stderr)
if not ONLY:
    keys = {k: v for k, v in keys.items() if f0 <= k <= f1}
order = sorted(keys)
if not order:
    sys.exit("SAM couldn't read frames from the video.")


def guided(guide, m, r=6, eps=1e-3):
    """Guided filter: snaps the mask's edge to the image's real edges."""
    box = lambda x: cv2.boxFilter(x, -1, (2 * r + 1, 2 * r + 1))
    mi, mm = box(guide), box(m)
    a = (box(guide * m) - mi * mm) / (box(guide * guide) - mi * mi + eps)
    b = mm - a * mi
    return np.clip(box(a) * guide + box(b), 0, 1)


dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
grid = np.dstack(np.meshgrid(np.arange(mw, dtype=np.float32), np.arange(mh, dtype=np.float32)))


def carry(m, gray_from, gray_to):
    """Moves a key frame's mask to the current frame with optical flow."""
    flow_map = grid + dis.calc(gray_to, gray_from, None)
    return np.stack([cv2.remap(c, flow_map[..., 0], flow_map[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE) for c in m])


# final mask of each frame: SAM's or, between key frames, that of the two neighbors carried with optical flow
MODE, _, VALUE = os.environ.get("SAM_OUTPUT", "cutout").partition(":")
VALUE = float(VALUE or (24 if MODE == "pixelate" else 30))
BOX = os.environ.get("SAM_SHAPE") == "box"


def cover(img, union):
    """For pixelate or blur: treated image and a mask a bit larger than the object (so nothing peeks out)."""
    if MODE == "pixelate":
        b = max(4, int(VALUE * W / 1080))
        small = cv2.resize(img, (max(1, W // b), max(1, H // b)), interpolation=cv2.INTER_AREA)
        out = cv2.resize(small, (W, H), interpolation=cv2.INTER_NEAREST)
    else:
        out = cv2.GaussianBlur(img, (0, 0), VALUE * W / 1080)
    hard = (union > 0.4).astype(np.uint8)
    if BOX and hard.any():
        ys, xs = np.nonzero(hard)
        pad = int(0.04 * max(W, H))
        x0, y0, x1, y1 = max(0, xs.min() - pad), max(0, ys.min() - pad), min(W - 1, xs.max() + pad), min(H - 1, ys.max() + pad)
        hard = np.zeros_like(hard)
        r = int(min(x1 - x0, y1 - y0) * 0.12)
        cv2.rectangle(hard, (x0 + r, y0), (x1 - r, y1), 1, -1); cv2.rectangle(hard, (x0, y0 + r), (x1, y1 - r), 1, -1)
        for cx, cy in ((x0 + r, y0 + r), (x1 - r, y0 + r), (x0 + r, y1 - r), (x1 - r, y1 - r)):
            cv2.circle(hard, (cx, cy), r, 1, -1)
    else:
        k = int(0.012 * max(W, H)) | 1
        hard = cv2.dilate(hard, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k)))
    alpha = cv2.GaussianBlur(hard.astype(np.float32), (0, 0), max(1.5, 0.002 * max(W, H)))
    return out, alpha


track = [[None] * (f1 - f0 + 1) for _ in objects]
previous, done = None, 0
gray = lambda img: cv2.cvtColor(cv2.resize(img, (mw, mh), interpolation=cv2.INTER_AREA), cv2.COLOR_RGB2GRAY)


def emit(f, img, m):
    global previous, done
    for k in range(len(objects)):               # box of each object (for magnify, spotlight, labels that follow it…)
        ys, xs = np.nonzero(m[k] > 0.5)
        if len(xs) > 8:
            x0, x1, y0, y1 = xs.min() / mw, xs.max() / mw, ys.min() / mh, ys.max() / mh
            track[k][f - f0] = [round((x0 + x1) / 2, 4), round((y0 + y1) / 2, 4), round(x1 - x0, 4), round(y1 - y0, 4), round(len(xs) / (mw * mh), 5)]
    union = cv2.resize(m.max(axis=0), (W, H), interpolation=cv2.INTER_CUBIC)
    union = guided(cv2.cvtColor(img, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255, np.clip(union, 0, 1))
    union = np.clip((union - 0.5) * 1.8 + 0.5, 0, 1)
    if previous is not None and not ONLY:
        union = 0.75 * union + 0.25 * previous   # less flicker on the edge
    previous = union
    if MODE != "cutout":
        img, union = cover(img, union)
    rgba = np.dstack([img, (union * 255).astype(np.uint8)])
    cv2.imwrite(os.path.join(output, f"{f:06d}.webp"), cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 92])
    done += 1


# mask of each frame: SAM's or, between key frames, that of the two neighbors carried with optical flow.
# Frames between two keys wait in 'pending' until the next key is read.
mask = lambda f: keys[f].astype(np.float32) / 255
if ONLY:
    for f in ONLY:
        for _, img in read(f, f):
            if f in keys:
                emit(f, img, mask(f))
            else:                                # frame between keys of a complete pass: carried from the nearest key
                k = min(keys, key=lambda x: abs(x - f))
                _, ik = next(read(k, k))
                emit(f, img, carry(mask(k), gray(ik), gray(img)))
else:
    prev_key, g_prev, pending = None, None, []
    for f, img in read(f0, f1):
        if f not in keys:
            pending.append((f, img, gray(img)))
            continue
        g = gray(img)
        for fp, ip, gp in pending:
            mb = carry(mask(f), g, gp)
            if prev_key is None:
                emit(fp, ip, mb)
            else:
                p = (fp - prev_key) / (f - prev_key)
                emit(fp, ip, (1 - p) * carry(mask(prev_key), g_prev, gp) + p * mb)
        pending = []
        emit(f, img, mask(f))
        prev_key, g_prev = f, g
    for fp, ip, gp in pending:                 # after the last key (video shorter than expected)
        emit(fp, ip, carry(mask(prev_key), g_prev, gp))

# object hidden for a moment: the last known position is kept
for k in range(len(objects)):
    last = next((p for p in track[k] if p), None)
    for i, p in enumerate(track[k]):
        if p:
            last = p
        elif not ONLY:
            track[k][i] = last
json.dump({"from": f0, "track": track}, open(os.path.join(output, "track.json"), "w"))
print(f"sam: {len(objects)} object(s), {done} frames, {time.time() - t0:.0f} s")
