"""Detects the face in the video (5 times per second) and saves boxes normalized 0..1 as JSON.
Usage: python faces.py video.mp4 faces.json
Effects use it so they never cover the face. Model: YuNet (OpenCV Zoo, MIT).
"""
import json, os, sys
import cv2

video, output = sys.argv[1], sys.argv[2]
MODEL = os.path.join(os.path.dirname(__file__), "..", "models", "yunet.onnx")
cap = cv2.VideoCapture(video)
fps = cap.get(cv2.CAP_PROP_FPS) or 30
W, H = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

# Final framing (object-fit: cover): coordinates relative to the output crop.
_sw, _sh = (int(x) for x in os.environ.get("OUTPUT_SIZE", "1080x1920").split("x"))
target = _sw / _sh   # aspect ratio of the final video
if W / H > target:
    cw, ch = H * target, H
else:
    cw, ch = W, W / target
ox, oy = (W - cw) / 2, (H - ch) / 2

scale = 640 / max(W, H)
det = cv2.FaceDetectorYN.create(MODEL, "", (int(W * scale), int(H * scale)), 0.6, 0.3, 5000)
step = max(1, round(fps / 5))
out, i = [], 0
while True:
    ok = cap.grab()
    if not ok:
        break
    if i % step == 0:
        ok, fr = cap.retrieve()
        if not ok:
            break
        small = cv2.resize(fr, (int(W * scale), int(H * scale)))
        _, faces = det.detect(small)
        if faces is not None and len(faces):
            x, y, w, h = max(faces, key=lambda c: c[2] * c[3])[:4] / scale
            out.append({"t": round(i / fps, 2), "x": round(float((x - ox) / cw), 4), "y": round(float((y - oy) / ch), 4),
                        "w": round(float(w / cw), 4), "h": round(float(h / ch), 4)})
    i += 1
json.dump(out, open(output, "w"))
print(f"faces: {len(out)} samples")
