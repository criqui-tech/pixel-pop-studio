"""Cuts the person out of the background over a span of the video and saves WebP with transparency (output size).
Usage: python cutout.py video.mp4 from to fps output_folder [collage|object|green]
With "collage" the person comes out already turned into printed paper (halftone dots, white border and shadow) for collage-halftone.
Each image is named with its frame number (000123.webp). Used by dolly-zoom and the background effects.
Main model: Robust Video Matting (ResNet50, GPL-3.0, downloaded at install): precise and stable cutout across frames.
If it isn't there, it uses MediaPipe Selfie Segmenter (Apache 2.0).
"""
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks.python import vision
from mediapipe.tasks.python.core.base_options import BaseOptions

video, start, end, fps, output = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
COLLAGE = len(sys.argv) > 6 and sys.argv[6] == "collage"
OBJECT = len(sys.argv) > 6 and sys.argv[6] == "object"      # cuts out the main object (a dish, a product) instead of the person
GREEN = len(sys.argv) > 6 and sys.argv[6] == "green"        # green (or blue) screen: color key, no models
os.makedirs(output, exist_ok=True)
W, H = (int(x) for x in os.environ.get("OUTPUT_SIZE", "1080x1920").split("x"))   # size of the final video
MODELS = os.path.join(os.path.dirname(__file__), "..", "models")
RVM = os.path.join(MODELS, "rvm_resnet50_fp32.onnx")
USE_RVM = os.path.exists(RVM) and os.path.getsize(RVM) > 50_000_000 and not OBJECT and not GREEN
if USE_RVM:
    from gpu import Session
    rvm = Session(RVM)
    state = [np.zeros([1, 1, 1, 1], np.float32)] * 4
    DSR = np.array([0.25 if max(W, H) >= 1600 else 0.4], np.float32)
elif not GREEN:
    seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
        base_options=BaseOptions(model_asset_path=os.path.join(MODELS, "selfie_segmenter.tflite")), running_mode=vision.RunningMode.VIDEO,
        output_confidence_masks=True, output_category_mask=False))
if OBJECT:
    # main object: U2-Net (object + whatever holds it) and IS-Net (only the object); downloaded the first time
    import urllib.request
    from gpu import Session
    def model(name):
        p = os.path.join(MODELS, name)
        if not os.path.exists(p) or os.path.getsize(p) < 50_000_000:
            print(f"Downloading {name} (first time only)...", flush=True)
            urllib.request.urlretrieve(f"https://github.com/danielgatis/rembg/releases/download/v0.0.0/{name}", p + ".tmp")
            os.replace(p + ".tmp", p)
        return Session(p)
    u2 = model("u2net.onnx")
    isn = model("isnet-general-use.onnx")

    def saliency(session, rgb, side, mean, std):
        x = (cv2.resize(rgb, (side, side)).astype(np.float32) / 255 - mean) / std
        o = session.run(None, {session.get_inputs()[0].name: x.transpose(2, 0, 1)[None].astype(np.float32)})[0][0, 0]
        o = (o - o.min()) / (o.max() - o.min() + 1e-6)
        return cv2.resize(o, (W, H))
    OBJ_EDGE = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(min(W, H) * 0.07) | 1,) * 2)

    def object_mask(rgb, prev_hull):
        u = saliency(u2, rgb, 320, (0.485, 0.456, 0.406), (0.229, 0.224, 0.225))
        hull = prev_hull
        if hull is None or object_mask.k % 2 == 0:          # IS-Net every 2 frames (the object moves slowly)
            i = saliency(isn, rgb, 1024, (0.5, 0.5, 0.5), (1, 1, 1))
            n_, lbl, st, _ = cv2.connectedComponentsWithStats((i > 0.5).astype(np.uint8), 8)
            if n_ > 1:
                biggest = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
                pts = cv2.findNonZero((lbl == biggest).astype(np.uint8))
                hull = np.zeros((H, W), np.uint8)
                cv2.fillConvexPoly(hull, cv2.convexHull(pts), 1)
        object_mask.k += 1
        if hull is None:
            return u, None
        zone = cv2.GaussianBlur(cv2.dilate(hull, OBJ_EDGE).astype(np.float32), (0, 0), 4)
        m = np.maximum(cv2.GaussianBlur(hull.astype(np.float32), (0, 0), 2), u * zone)   # inside the object + its real edge (without the hands)
        return np.clip(m, 0, 1), hull
    object_mask.k = 0
    hull = None
CLEANUP_KERNEL = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))

# ---- green screen: the background color is measured automatically (or comes in KEY_COLOR="#00b140") ----
key_cbcr = None


def key_color(rgb):
    """Background color: the mean of the most saturated pixels on the frame's border (where the cloth almost always is)."""
    if os.environ.get("KEY_COLOR"):
        h = os.environ["KEY_COLOR"].lstrip("#")
        c = np.array([[[int(h[i:i + 2], 16) for i in (0, 2, 4)]]], np.uint8)
    else:
        b = max(8, min(W, H) // 12)
        border = np.concatenate([rgb[:b].reshape(-1, 3), rgb[-b:].reshape(-1, 3), rgb[:, :b].reshape(-1, 3), rgb[:, -b:].reshape(-1, 3)])
        ycc = cv2.cvtColor(border[None], cv2.COLOR_RGB2YCrCb)[0].astype(np.float32)
        sat = np.hypot(ycc[:, 1] - 128, ycc[:, 2] - 128)
        c = border[sat >= np.percentile(sat, 60)].mean(axis=0).astype(np.uint8)[None, None]
    return cv2.cvtColor(c, cv2.COLOR_RGB2YCrCb)[0, 0, 1:].astype(np.float32)


def green_mask(rgb):
    global key_cbcr
    if key_cbcr is None:
        key_cbcr = key_color(rgb)
    ycc = cv2.cvtColor(rgb, cv2.COLOR_RGB2YCrCb).astype(np.float32)
    d = np.hypot(ycc[..., 1] - key_cbcr[0], ycc[..., 2] - key_cbcr[1])     # distance to the cloth color
    t1, t2 = 18.0, 42.0                                                    # tolerance and edge softness
    a = np.clip((d - t1) / (t2 - t1), 0, 1)
    a = cv2.morphologyEx(a, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))       # removes loose specks
    a = refine_edges(ycc[..., 0] / 255, a, r=4, eps=1e-3)
    # remove the green spill (despill): the background's dominant channel can't exceed the mean of the other two
    f = rgb.astype(np.float32)
    dom = int(np.argmax(cv2.cvtColor(np.array([[[128, *key_cbcr]]], np.uint8).astype(np.uint8), cv2.COLOR_YCrCb2RGB)[0, 0]))
    others = [i for i in range(3) if i != dom]
    cap = f[..., others].mean(axis=2)
    f[..., dom] = np.minimum(f[..., dom], cap + 6)
    return a, f.astype(np.uint8)


def people_only(m):
    """Removes loose blobs in the background: keeps the main figure (and other big people)."""
    n, labels, stats, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8), 8)
    if n <= 2:
        return m
    areas = stats[1:, cv2.CC_STAT_AREA]
    biggest = areas.max()
    keep = np.isin(labels, [k + 1 for k, a in enumerate(areas) if a >= biggest * 0.25]).astype(np.uint8)
    zone = cv2.GaussianBlur(cv2.dilate(keep, CLEANUP_KERNEL).astype(np.float32), (0, 0), 6)
    return m * np.clip(zone, 0, 1)


def refine_edges(guide, m, r=8, eps=2e-3):
    """Guided filter: snaps the mask's edge to the image's real edges (hair, shoulders)."""
    box = lambda x: cv2.boxFilter(x, -1, (2 * r + 1, 2 * r + 1))
    mi, mm = box(guide), box(m)
    a = (box(guide * m) - mi * mm) / (box(guide * guide) - mi * mi + eps)
    b = mm - a * mi
    return np.clip(box(a) * guide + box(b), 0, 1)


# ---- collage style: real halftone (dot size depends on the light), white scissor-cut border and shadow ----
CELL = 9 if H > W else 7     # slightly finer dots in landscape (the face comes out bigger)
yy, xx = np.mgrid[0:H, 0:W]
dx = (xx % CELL) - CELL / 2 + 0.5
dy = (yy % CELL) - CELL / 2 + 0.5
DIST = np.sqrt(dx * dx + dy * dy)
KERNEL = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))


def collage(rgb, m):
    gray = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255
    gray = np.clip((gray - 0.5) * 1.5 + 0.55, 0, 1)
    cells = cv2.resize(gray, (W // CELL + 1, H // CELL + 1), interpolation=cv2.INTER_AREA)
    lum = cv2.resize(cells, (W // CELL + 1, H // CELL + 1))[yy // CELL, xx // CELL]
    radius = (1 - lum) * CELL * 0.72
    ink = np.clip(radius - DIST + 0.5, 0, 1)                    # dot with a soft edge
    paper = np.array([242, 236, 226], np.float32)
    color = paper[None, None, :] * (1 - ink[..., None]) + np.array([27, 27, 27], np.float32) * ink[..., None]
    inside = (m > 0.5).astype(np.uint8)
    border = cv2.dilate(inside, KERNEL)
    shifted = np.zeros_like(border, np.float32)
    shifted[16:] = border[:-16]                                   # shadow 16 px lower (without wrapping around)
    shadow = cv2.GaussianBlur(shifted, (0, 0), 9) * 0.38
    a_person = m
    a_border = border.astype(np.float32)
    out = np.zeros((H, W, 4), np.float32)
    # shadow (black) -> border (white) -> person (halftone)
    out[..., 3] = np.maximum(shadow, a_border)
    white = np.full((H, W, 3), 255, np.float32)
    base = white * a_border[..., None]
    out[..., :3] = color * a_person[..., None] + base * (1 - a_person[..., None])
    out[..., :3] = np.where(a_border[..., None] > 0, out[..., :3], 0)
    return np.dstack([out[..., :3], out[..., 3] * 255]).clip(0, 255).astype(np.uint8)


f0 = round(start * fps)
n = max(1, round((end - start) * fps)) + 2
WARMUP = 12 if USE_RVM else 0            # RVM uses the previous frames: start a bit earlier so the first one comes out clean
# CUTOUT_FRAMES="120,245": only those frames (fast control stills); otherwise the whole span
ONLY = sorted(int(x) for x in os.environ.get("CUTOUT_FRAMES", "").split(",") if x.strip().isdigit())


def span(a, b, save_from):
    """Processes frames a..b (inclusive) and saves those from 'save_from' on."""
    global state, hull
    if USE_RVM:
        state = [np.zeros([1, 1, 1, 1], np.float32)] * 4
    if OBJECT:
        hull = None
    cmd = ["ffmpeg", "-v", "error", "-ss", f"{a / fps:.4f}", "-i", video, "-frames:v", str(b - a + 1),
           "-vf", f"fps={fps},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    prev, done = None, 0
    for f in range(a, b + 1):
        buf = p.stdout.read(W * H * 3)
        if len(buf) < W * H * 3:
            break
        rgb = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        if GREEN:
            m, rgb = green_mask(rgb)
        elif OBJECT:
            m, hull = object_mask(rgb, hull)
            if prev is not None:
                m = 0.6 * m + 0.4 * prev
            prev = m
        elif USE_RVM:
            src = (rgb.astype(np.float32) / 255).transpose(2, 0, 1)[None]
            _, pha, *state = rvm.run(None, {"src": src, "r1i": state[0], "r2i": state[1], "r3i": state[2], "r4i": state[3], "downsample_ratio": DSR})
            if f < save_from:
                continue
            m = people_only(pha[0, 0].astype(np.float32))
        else:
            small = cv2.resize(rgb, (W // 2, H // 2))
            img = mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(small))
            m = seg.segment_for_video(img, int(f * 1000 / fps)).confidence_masks[-1].numpy_view().astype(np.float32)
            m = cv2.resize(m.reshape(m.shape[0], m.shape[1]), (W, H))
            m = refine_edges(cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255, m)
            m = np.clip((m - 0.5) * 1.6 + 0.5, 0, 1)
            if prev is not None:
                m = 0.65 * m + 0.35 * prev          # less flicker between frames
            prev = m
        if f < save_from:
            continue
        rgba = np.dstack([rgb, (m * 255).astype(np.uint8)])
        if COLLAGE:
            rgba = collage(rgb, m)
        cv2.imwrite(os.path.join(output, f"{f:06d}.webp"), cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA), [cv2.IMWRITE_WEBP_QUALITY, 92])
        done += 1
    p.stdout.close(); p.wait()
    return done


hull = None
if ONLY:
    total = sum(span(max(0, f - WARMUP), f, f) for f in ONLY if f0 <= f <= f0 + n)
else:
    total = span(max(0, f0 - WARMUP), f0 + n - 1, f0)
print(f"cutout ({'green screen' if GREEN else 'object' if OBJECT else 'RVM' if USE_RVM else 'MediaPipe'}): {total} frames")
