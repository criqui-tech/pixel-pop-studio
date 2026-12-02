"""Measures the color of a span of the video and proposes an automatic correction (exposure and white balance).
Usage: python color.py video.mp4 from to
Prints JSON: {"r": 1.02, "g": 1.0, "b": 0.95, "brightness": 1.08, "contrast": 1.05}
Method: "gray world" for the balance (the scene average should be neutral) and a target exposure
for brightness, with soft limits so it doesn't overdo it.
"""
import json, subprocess, sys
import numpy as np

video, start, end = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
dur = max(0.5, end - start)
n = 12
W, H = 160, 284
cmd = ["ffmpeg", "-v", "error", "-ss", f"{start:.3f}", "-t", f"{dur:.3f}", "-i", video,
       "-vf", f"fps={n / dur:.4f},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
raw = subprocess.run(cmd, capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8)
fr = fr[: (len(fr) // (W * H * 3)) * W * H * 3].reshape(-1, H, W, 3).astype(np.float32) / 255.0
if not len(fr):
    print(json.dumps({"r": 1, "g": 1, "b": 1, "brightness": 1, "contrast": 1})); sys.exit()
px = fr.reshape(-1, 3)
luma = px @ np.array([0.2126, 0.7152, 0.0722])
mid = (luma > 0.05) & (luma < 0.95)                       # without crushed blacks or blown whites
m = px[mid].mean(0) if mid.sum() > 100 else px.mean(0)
gray = m.mean()
gain = np.clip(gray / np.maximum(m, 1e-3), 0.88, 1.15)
gain = 1 + (gain - 1) * 0.85                              # corrects 85 % so it doesn't look "washed out"
y = float(np.median(luma))
# only corrects when really needed: brightens if dark, darkens only if blown out
if y < 0.40:
    brightness = 1 + (min(1.4, 0.46 / max(y, 1e-3)) - 1) * 0.9
elif y > 0.72:
    brightness = 1 - (1 - max(0.88, 0.66 / y)) * 0.75
else:
    brightness = 1.0
std = float(luma.std())
contrast = float(np.clip(0.2 / max(std, 1e-3), 1.0, 1.12)) if std < 0.18 else 1.0
print(json.dumps({"r": round(float(gain[0]), 3), "g": round(float(gain[1]), 3), "b": round(float(gain[2]), 3),
                  "brightness": round(brightness, 3), "contrast": round(contrast, 3)}))
