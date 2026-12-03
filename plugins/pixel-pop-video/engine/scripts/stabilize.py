"""Stabilizes a handheld video: removes the shake and leaves a smooth camera move.
Usage: python stabilize.py video.mp4 output.mp4 [strength 0.5..3] [from] [to]
Method: tracks background details frame by frame (optical flow + RANSAC), builds the camera path, smooths it
and corrects each frame with a small zoom so no black borders show. Outside [from, to] the video stays the same
(with a smooth ease in and out of the correction). Audio is copied untouched.
"""
import json, subprocess, sys
import cv2
import numpy as np

video, output = sys.argv[1], sys.argv[2]
strength = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate:stream_side_data=rotation",
                                "-of", "json", video], capture_output=True, text=True).stdout)["streams"][0]
a, b = (int(x) for x in pr["r_frame_rate"].split("/"))
fps = a / (b or 1)
W, H = pr["width"], pr["height"]
if abs(int((pr.get("side_data_list") or [{}])[0].get("rotation", 0) or 0)) == 90:
    W, H = H, W
start = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
end = float(sys.argv[5]) if len(sys.argv) > 5 else 1e9


def frames(width, height, gray=False):
    cmd = ["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={width}:{height}", "-f", "rawvideo", "-pix_fmt", "gray" if gray else "rgb24", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    size = width * height * (1 if gray else 3)
    while True:
        buf = p.stdout.read(size)
        if len(buf) < size:
            break
        yield np.frombuffer(buf, np.uint8).reshape((height, width) if gray else (height, width, 3))
    p.stdout.close(); p.wait()


# 1. motion between frames (at 640 px, faster and good enough)
scl = 640 / max(W, H)
w, h = int(W * scl) // 2 * 2, int(H * scl) // 2 * 2
moves, prev = [], None
for g in frames(w, h, gray=True):
    if prev is not None:
        p0 = cv2.goodFeaturesToTrack(prev, 300, 0.01, 12)
        m = None
        if p0 is not None and len(p0) >= 10:
            p1, ok, _ = cv2.calcOpticalFlowPyrLK(prev, g, p0, None, winSize=(21, 21), maxLevel=3)
            ok = ok.reshape(-1) == 1
            if ok.sum() >= 10:
                c = np.array([w / 2, h / 2], np.float32)          # measured from the center: so rotation and translation don't mix
                m, _ = cv2.estimateAffinePartial2D(p0[ok] - c, p1[ok] - c, method=cv2.RANSAC, ransacReprojThreshold=3)
        if m is None:
            moves.append((0.0, 0.0, 0.0, 0.0))
        else:
            moves.append((m[0, 2] / scl, m[1, 2] / scl, float(np.arctan2(m[1, 0], m[0, 0])), float(np.log(np.hypot(m[0, 0], m[1, 0])))))
    prev = g
n = len(moves) + 1
mv = np.array([(0, 0, 0, 0)] + moves, np.float64)
camera_path = np.cumsum(mv, axis=0)                  # camera path (x, y, rotation, scale)

# 2. smooth path: gaussian average (more strength = steadier camera)
sigma = max(1.0, strength * fps * 0.6)
r = int(sigma * 3)
k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2); k /= k.sum()
pad = np.pad(camera_path, ((r, r), (0, 0)), mode="edge")
smooth = np.stack([np.convolve(pad[:, j], k, mode="valid") for j in range(4)], axis=1)
corr = smooth - camera_path
# only inside the span (with half a second of ease in and out)
t = np.arange(n) / fps
weight = np.clip(np.minimum((t - start) / 0.5 + 1, (end - t) / 0.5 + 1), 0, 1)
corr *= weight[:, None]

# 3. just enough zoom to hide the borders (15 % max)
mx = np.percentile(np.abs(corr[:, 0]), 98) * 2 / W, np.percentile(np.abs(corr[:, 1]), 98) * 2 / H
zoom = float(min(1.15, 1 + max(mx) + np.percentile(np.abs(corr[:, 2]), 98) * 0.6 + 0.01))
# never more correction than the zoom covers (so no borders appear)
corr[:, 0] = np.clip(corr[:, 0], -(zoom - 1) * W / 2 * 0.95, (zoom - 1) * W / 2 * 0.95)
corr[:, 1] = np.clip(corr[:, 1], -(zoom - 1) * H / 2 * 0.95, (zoom - 1) * H / 2 * 0.95)
corr[:, 2] = np.clip(corr[:, 2], -0.05, 0.05)
print(f"stabilize: {n} frames, zoom {zoom:.3f}", flush=True)

out = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", f"{fps}", "-i", "-",
                        "-i", video, "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-crf", "15", "-preset", "fast", "-pix_fmt", "yuv420p",
                        "-c:a", "copy", "-shortest", output], stdin=subprocess.PIPE)
for i, img in enumerate(frames(W, H)):
    dx, dy, da, ds = corr[min(i, n - 1)]
    s = zoom * np.exp(ds)
    M = cv2.getRotationMatrix2D((W / 2, H / 2), -np.degrees(da), s)   # OpenCV rotates the opposite way to the measured matrix
    M[:, 2] += (dx * s, dy * s)
    out.stdin.write(cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT).tobytes())
out.stdin.close(); out.wait()
