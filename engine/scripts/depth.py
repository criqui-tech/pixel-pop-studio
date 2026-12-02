"""Turns one frame of the video (or a photo) into depth layers for the parallax 3D effect.
Usage: python depth.py video_or_image second output_folder [layers]
Saves layer0.png (background, opaque) … layerN.png (the nearest, with transparency) and depth.json with each one's depth.
Depth: Depth Anything V2 Small (Apache 2.0). What lies behind each layer is filled in (inpainting) so that
no holes appear when the camera moves.
"""
import json, os, subprocess, sys
import cv2
import numpy as np

src, sec, output = sys.argv[1], float(sys.argv[2]), sys.argv[3]
N = max(2, min(5, int(sys.argv[4]) if len(sys.argv) > 4 else 3))
os.makedirs(output, exist_ok=True)
W, H = (int(x) for x in os.environ.get("OUTPUT_SIZE", "1080x1920").split("x"))
MODELS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "models")

# 1. the frame, already in the final framing
raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{sec:.3f}", "-i", src, "-frames:v", "1",
                      "-vf", f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                     capture_output=True, check=True).stdout
img = np.frombuffer(raw[:W * H * 3], np.uint8).reshape(H, W, 3).copy()

# 2. depth (higher = nearer)
import torch
from transformers import AutoImageProcessor, AutoModelForDepthEstimation
from transformers.utils import logging as tlog
tlog.set_verbosity_error()
REPO = os.environ.get("DEPTH_MODEL", "depth-anything/Depth-Anything-V2-Small-hf")
dev = "cuda" if torch.cuda.is_available() else "mps" if getattr(torch.backends, "mps", None) and torch.backends.mps.is_available() else "cpu"
if os.environ.get("PIXELPOP_CPU") == "1":
    dev = "cpu"
proc = AutoImageProcessor.from_pretrained(REPO, cache_dir=os.path.join(MODELS, "hf"))
model = AutoModelForDepthEstimation.from_pretrained(REPO, cache_dir=os.path.join(MODELS, "hf")).to(dev).eval()
with torch.inference_mode():
    out = model(**{k: v.to(dev) for k, v in proc(images=img, return_tensors="pt").items()}).predicted_depth
depth = torch.nn.functional.interpolate(out[None], size=(H, W), mode="bicubic", align_corners=False)[0, 0].cpu().numpy()
depth = (depth - np.percentile(depth, 1)) / (np.percentile(depth, 99) - np.percentile(depth, 1) + 1e-6)
depth = np.clip(depth, 0, 1).astype(np.float32)
depth = cv2.bilateralFilter(depth, 9, 0.1, 9)            # depth edges snapped to the image's edges

# 3. cuts between layers where depth jumps (multi-level Otsu): so a person or object isn't split in two
hist, edges = np.histogram(depth, bins=64, range=(0, 1))
p_ = hist / hist.sum(); centers = (edges[:-1] + edges[1:]) / 2


def best_cut(k, from_i):
    """Best k cuts (bin indices) from from_i: maximizes between-class variance (simple recursive search)."""
    if k == 0:
        return 0.0, []
    best = (-1.0, [])
    for i in range(from_i + 2, 64 - 2 * k + 1, 1 if k == 1 else 2):
        w = p_[from_i:i].sum()
        mu = (p_[from_i:i] * centers[from_i:i]).sum() / max(w, 1e-9)
        rest, cs = best_cut(k - 1, i)
        if k == 1:
            w2 = p_[i:].sum(); mu2 = (p_[i:] * centers[i:]).sum() / max(w2, 1e-9)
            rest = w2 * mu2 * mu2
        v = w * mu * mu + rest
        if v > best[0]:
            best = (v, [i] + cs)
    return best


cuts = [float(edges[i]) for i in best_cut(N - 1, 0)[1]]
e = 0.03
CH = 512 / max(W, H)
cw, ch = int(W * CH), int(H * CH)


def fill(base, cover):
    """Fills in (inpainting) what is in 'cover' at low resolution and blends it softly with the image."""
    if not cover.any():
        return base
    m = cv2.resize(cover.astype(np.uint8) * 255, (cw, ch), interpolation=cv2.INTER_NEAREST)
    m = cv2.dilate(m, np.ones((7, 7), np.uint8))
    small = cv2.inpaint(cv2.resize(base, (cw, ch), interpolation=cv2.INTER_AREA), m, 9, cv2.INPAINT_TELEA)
    small = cv2.GaussianBlur(small, (0, 0), 1.2)
    big = cv2.resize(small, (W, H), interpolation=cv2.INTER_CUBIC)
    a = cv2.GaussianBlur(cv2.resize(m, (W, H)).astype(np.float32) / 255, (0, 0), 3)[..., None]
    return (base * (1 - a) + big * a).astype(np.uint8)


layers = []
for i in range(N):
    lo_cut = cuts[i - 1] if i > 0 else -1.0
    near = depth >= (cuts[i] if i < N - 1 else 2.0)      # what goes in front of this layer: filled in behind
    rgb = fill(img, near)
    alpha = np.ones((H, W), np.float32) if i == 0 else np.clip((depth - (lo_cut - e)) / (2 * e), 0, 1)
    alpha = cv2.GaussianBlur(alpha, (0, 0), 1.5)
    cv2.imwrite(os.path.join(output, f"layer{i}.png"), cv2.cvtColor(np.dstack([rgb, (alpha * 255).astype(np.uint8)]), cv2.COLOR_RGBA2BGRA))
    lo, hi = (0.0 if i == 0 else cuts[i - 1]), (1.0 if i == N - 1 else cuts[i])
    layers.append(round((lo + hi) / 2, 3))
json.dump({"layers": layers}, open(os.path.join(output, "depth.json"), "w"))
print(f"depth: {N} layers ({dev})")
