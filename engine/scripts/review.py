"""Reviews the test stills from test-effects.mjs: what each effect painted (difference from the still without effects),
whether it covers the face, whether it touches the edge and whether it is visible. Prints a JSON with the problems and saves a contact sheet.
Usage: python review.py cases.json sheet.jpg
"""
import json, sys
import cv2
import numpy as np

data = json.load(open(sys.argv[1]))
cases, faces = data["cases"], data["faces"]
FULLSCREEN = {"freeze", "before-after", "logo-sting", "video-carousel", "collage-halftone"}   # they change the whole image on purpose


def face_at(t):
    sel = [c for c in faces if abs(c["t"] - t) <= 0.4 and c["w"] > 0]
    if not sel:
        return None
    return {k: sum(c[k] for c in sel) / len(sel) for k in ("x", "y", "w", "h")}


rows, thumbs = [], []
for c in cases:
    fx, base = cv2.imread(c["fx"]), cv2.imread(c["base"])
    if fx is None or base is None:
        rows.append({"effect": c["effect"], "problems": ["the still wasn't rendered"]})
        continue
    H, W = fx.shape[:2]
    diff = cv2.absdiff(fx, base).max(axis=2)
    m = (diff > 28).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    area = m.mean()
    problems = []
    if area < 0.003:
        problems.append("not visible")
    base_effect = c["effect"].split("#")[0]
    face = face_at(c["t"])
    box = None
    if face and base_effect not in FULLSCREEN:
        # the face with margin for hair and chin
        x0, x1 = (face["x"] - face["w"] * 0.12) * W, (face["x"] + face["w"] * 1.12) * W
        y0, y1 = (face["y"] - face["h"] * 0.25) * H, (face["y"] + face["h"] * 1.08) * H
        x0, y0, x1, y1 = (int(max(0, v)) for v in (x0, y0, x1, y1))
        x1, y1 = min(W, x1), min(H, y1)
        box = (x0, y0, x1, y1)
        if x1 > x0 and y1 > y0:
            covered = m[y0:y1, x0:x1].mean()
            if covered > 0.06:
                problems.append(f"covers the face ({covered * 100:.0f}%)")
    if base_effect not in FULLSCREEN:
        for side, strip, length in (("top", m[:3], W), ("bottom", m[-3:], W), ("left", m[:, :3], H), ("right", m[:, -3:], H)):
            touches = strip.max(axis=0 if side in ("top", "bottom") else 1).sum() / length
            if touches > 0.12:
                problems.append(f"touches the {side} edge ({touches * 100:.0f}%)")
    rows.append({"effect": c["effect"], "area": round(float(area), 4), "problems": problems})
    # thumbnail: outline of what the effect painted (red) and the face (green)
    vis = fx.copy()
    cont, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    cv2.drawContours(vis, cont, -1, (0, 0, 255), max(2, W // 400))
    if box:
        cv2.rectangle(vis, box[:2], box[2:], (0, 220, 0), max(2, W // 400))
    scl = 420 / max(W, H)
    vis = cv2.resize(vis, (int(W * scl), int(H * scl)), interpolation=cv2.INTER_AREA)
    color = (0, 0, 230) if problems else (40, 160, 40)
    cv2.rectangle(vis, (0, 0), (vis.shape[1], 26), color, -1)
    cv2.putText(vis, c["effect"][:34], (6, 19), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 1, cv2.LINE_AA)
    thumbs.append(vis)

if thumbs:
    h = max(f.shape[0] for f in thumbs); w = max(f.shape[1] for f in thumbs)
    thumbs = [cv2.copyMakeBorder(f, 4, h - f.shape[0] + 4, 4, w - f.shape[1] + 4, cv2.BORDER_CONSTANT, value=(30, 30, 30)) for f in thumbs]
    cols = 4 if w < h else 3
    while len(thumbs) % cols:
        thumbs.append(np.full_like(thumbs[0], 30))
    sheet = np.vstack([np.hstack(thumbs[i:i + cols]) for i in range(0, len(thumbs), cols)])
    cv2.imwrite(sys.argv[2], sheet, [cv2.IMWRITE_JPEG_QUALITY, 85])
print(json.dumps(rows, ensure_ascii=False))
