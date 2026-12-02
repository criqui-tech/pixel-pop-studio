"""Finds the beats of the music or of the video's audio.
Usage: python beats.py audio_or_video from to [offset]
Prints JSON: {"bpm": 118.2, "beats": [[t, strength], ...]} with t in video seconds ('offset' is added).
Method: rising spectral energy (onsets, weighted towards the low end), tempo by autocorrelation and beat
tracking by dynamic programming (Ellis, 2007). Only numpy.
"""
import json, subprocess, sys
import numpy as np

file, start, end = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
offset = float(sys.argv[4]) if len(sys.argv) > 4 else 0.0
SR, HOP, NFFT = 22050, 256, 1024
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", file, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True).stdout
y = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
if len(y) < SR:
    print(json.dumps({"bpm": 0, "beats": []})); sys.exit()

# 1. onset curve
win = np.hanning(NFFT).astype(np.float32)
n = 1 + (len(y) - NFFT) // HOP
frames = np.lib.stride_tricks.as_strided(y, (n, NFFT), (y.strides[0] * HOP, y.strides[0]))
S = np.log1p(1000 * np.abs(np.fft.rfft(frames * win, axis=1)))
freq = np.fft.rfftfreq(NFFT, 1 / SR)
# by bands (mean of each one, so the highs don't win just by having more frequencies): kick and bass weigh more
d = np.maximum(0, np.diff(S, axis=0))
bands = [(0, 180, 2.5), (180, 2000, 1.0), (2000, SR / 2, 0.5)]
flux = sum(p * d[:, (freq >= a) & (freq < b)].mean(axis=1) for a, b, p in bands)
flux = np.concatenate([[0], flux])
flux -= np.convolve(flux, np.ones(32) / 32, mode="same")                 # removes the slow trend
flux = np.maximum(flux, 0)
flux /= flux.std() + 1e-9
fps_o = SR / HOP
DELAY = 0.8 * NFFT / SR          # the onset is detected when it enters the window: shift to the real instant

# 2. tempo: autocorrelation with a preference for ~120 BPM
ac = np.correlate(flux, flux, mode="full")[len(flux) - 1:]
lags = np.arange(len(ac))
bpm_l = 60 * fps_o / np.maximum(lags, 1)
valid = (bpm_l >= 60) & (bpm_l <= 190)
pref = np.exp(-0.5 * (np.log2(np.maximum(bpm_l, 1) / 120) / 0.9) ** 2)
lag = int(lags[valid][np.argmax((ac * pref)[valid])])
bpm = 60 * fps_o / lag

# 3. beats: dynamic programming
alpha = 100.0
score = flux.copy()
back = np.full(len(flux), -1)
for t in range(len(flux)):
    a, b = max(0, t - 2 * lag), t - lag // 2
    if b <= a:
        continue
    prev = np.arange(a, b)
    cost = -alpha * np.log((t - prev) / lag) ** 2
    j = int(np.argmax(score[prev] + cost))
    score[t] = flux[t] + score[prev[j]] + cost[j]
    back[t] = prev[j]
t = int(np.argmax(score[-2 * lag:]) + len(score) - 2 * lag) if len(score) > 2 * lag else int(np.argmax(score))
beats = []
while t >= 0:
    beats.append(t)
    t = back[t]
beats = beats[::-1]
strength = np.array([flux[max(0, g - 2):g + 3].max() for g in beats]) if beats else np.array([])
if len(strength):
    strength = np.clip(strength / (np.percentile(strength, 90) + 1e-9), 0, 1)
output = [[round(g / fps_o + DELAY + offset, 3), round(float(f), 2)] for g, f in zip(beats, strength)
          if start <= g / fps_o + DELAY + offset <= end and f >= 0.15]
print(json.dumps({"bpm": round(bpm, 1), "beats": output}))
