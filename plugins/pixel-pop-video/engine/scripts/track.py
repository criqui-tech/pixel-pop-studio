"""Tracks points in the video so labels move with the object.
Usage: python track.py video.mp4 from to fps reference points.json output.json [mask_folder]
 - points.json: [[x, y], ...] normalized 0..1 over the final framing, at the "reference" second.
 - output.json: for each point, a list of [x, y] per frame from "from" to "to".
Method: Lucas-Kanade optical flow over several details around each point (the median of the motion is used,
so a lost detail doesn't drag the label). Forward and backward from the reference.
With mask_folder (frames of the object cut out by sam.py), details are only searched inside the object and, if there
are few near the point, the point moves with the motion of the whole object (rotation, scale and translation).
"""
import functools, json, os, subprocess, sys
import cv2
import numpy as np

video, start, end, fps, ref = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
points = json.load(open(sys.argv[6]))
W, H = (int(x) for x in os.environ.get("OUTPUT_SIZE", "1080x1920").split("x"))
SCL = 0.5                                   # tracked at half resolution (faster, just as precise for this)
w, h = int(W * SCL), int(H * SCL)
f0, f1 = round(start * fps), round(end * fps)
fr = max(0, round(ref * fps))
out_from, out_to = f0, f1
f0, f1 = min(f0, fr), max(f1, fr)        # also read up to the reference if it falls outside the span
n = max(1, f1 - f0 + 1)
cmd = ["ffmpeg", "-v", "error", "-ss", f"{f0 / fps:.4f}", "-i", video, "-frames:v", str(n),
       "-vf", f"fps={fps},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},scale={w}:{h}",
       "-f", "rawvideo", "-pix_fmt", "gray", "-"]
data = subprocess.run(cmd, capture_output=True, check=True).stdout
frames = [np.frombuffer(data[i * w * h:(i + 1) * w * h], np.uint8).reshape(h, w) for i in range(len(data) // (w * h))]
if not frames:
    sys.exit("Couldn't read frames from the video.")
n = len(frames)
iref = min(n - 1, max(0, round(ref * fps) - f0))
RADIUS = int(min(w, h) * 0.06)
FOLDER = sys.argv[8] if len(sys.argv) > 8 else None
KERNEL = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))


def object_mask(i):
    """Mask of the object in frame i (or None if there is none)."""
    if not FOLDER:
        return None
    p = os.path.join(FOLDER, f"{f0 + i:06d}.webp")
    if not os.path.exists(p):
        return None
    a = cv2.imread(p, cv2.IMREAD_UNCHANGED)
    if a is None or a.ndim < 3 or a.shape[2] < 4:
        return None
    m = cv2.resize(a[..., 3], (w, h), interpolation=cv2.INTER_AREA)
    return cv2.dilate((m > 127).astype(np.uint8) * 255, KERNEL)


MASKS = [object_mask(i) for i in range(n)] if FOLDER else [None] * n
LK = dict(winSize=(21, 21), maxLevel=3, criteria=(cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 30, 0.01))


def features(img, p, i):
    m = np.zeros_like(img)
    cv2.circle(m, (int(p[0]), int(p[1])), RADIUS, 255, -1)
    if MASKS[i] is not None and cv2.countNonZero(cv2.bitwise_and(m, MASKS[i])) > 30:
        m = cv2.bitwise_and(m, MASKS[i])
    d = cv2.goodFeaturesToTrack(img, 25, 0.01, 4, mask=m)
    return d if d is not None else np.array([[p]], np.float32)


@functools.lru_cache(maxsize=None)
def object_motion(a, b):
    """Motion of the whole object between frames a and b (rotation + scale + translation), or None."""
    if MASKS[a] is None:
        return None
    d = cv2.goodFeaturesToTrack(frames[a], 200, 0.01, 6, mask=MASKS[a])
    if d is None or len(d) < 8:
        return None
    new, ok, _ = cv2.calcOpticalFlowPyrLK(frames[a], frames[b], d, None, **LK)
    ok = ok.reshape(-1) == 1
    if ok.sum() < 8:
        return None
    M, _ = cv2.estimateAffinePartial2D(d[ok], new[ok], method=cv2.RANSAC, ransacReprojThreshold=2.0)
    return M


def walk(order):
    pos = {}
    for k, (x, y) in enumerate(points):
        p = np.array([x * w, y * h], np.float32)
        feats = features(frames[order[0]], p, order[0])
        pos[(k, order[0])] = p.copy()
        for a, b in zip(order[:-1], order[1:]):
            new, ok, _ = cv2.calcOpticalFlowPyrLK(frames[a], frames[b], feats, None, **LK)
            ok = ok.reshape(-1) == 1
            M = object_motion(a, b) if ok.sum() < 6 else None
            if M is not None:                                   # few details near the point: it moves with the object
                p = M[:, :2] @ p + M[:, 2]
                feats = features(frames[b], p, b)
            elif ok.sum() >= 3:
                mov = np.median((new[ok] - feats[ok]).reshape(-1, 2), axis=0)
                p = p + mov
                feats = new[ok].reshape(-1, 1, 2)
            if len(feats) < 8 or (b - order[0]) % 10 == 0:     # details are refreshed every 10 frames
                feats = features(frames[b], p, b)
            p = np.clip(p, [0, 0], [w - 1, h - 1])
            pos[(k, b)] = p.copy()
    return pos


forward = walk(list(range(iref, n)))
backward = walk(list(range(iref, -1, -1)))
output = []
for k in range(len(points)):
    track = np.array([(forward.get((k, i)) if i >= iref else backward.get((k, i))) for i in range(n)], np.float32)
    # light smoothing so the label doesn't jitter
    smooth = np.copy(track)
    for i in range(n):
        a, b = max(0, i - 2), min(n, i + 3)
        smooth[i] = track[a:b].mean(axis=0)
    smooth = smooth[out_from - f0: out_to - f0 + 1]    # only the effect's span
    output.append([[round(float(x / w), 4), round(float(y / h), 4)] for x, y in smooth])
json.dump(output, open(sys.argv[7], "w"))
print(f"track: {len(points)} points, {n} frames")
