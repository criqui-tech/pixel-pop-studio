"""Transcribes the video with per-word timings (runs locally, free).
Usage: python transcribe.py video.mp4 transcript.json [language]
Output: [{"text": "...", "start": 1.23, "end": 1.5}, ...] and prints the text with timings.
ASR: faster-whisper by default. Falls back to NVIDIA Parakeet TDT 0.6B v3 (sherpa-onnx) when PIXELPOP_ASR=parakeet
or when Whisper can't be imported, loaded or run (e.g. the model download is blocked).
"""
import json, os, shutil, subprocess, sys, tarfile, tempfile, urllib.request
import numpy as np

video, output = sys.argv[1], sys.argv[2]
language = sys.argv[3] if len(sys.argv) > 3 else None
ENGINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SR = 16000

# The audio is read with ffmpeg (more compatible than the internal reader): 16 kHz mono float32.
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0


def whisper(audio):
    from faster_whisper import WhisperModel
    # with an NVIDIA card it uses a bigger, more accurate model; otherwise "small" on the CPU. PIXELPOP_WHISPER changes the model.
    try:
        import ctranslate2
        cuda = ctranslate2.get_cuda_device_count() > 0 and os.environ.get("PIXELPOP_CPU") != "1"
    except Exception:
        cuda = False
    name = os.environ.get("PIXELPOP_WHISPER") or ("medium" if cuda else "small")
    try:
        model = WhisperModel(name, device="cuda" if cuda else "cpu", compute_type="float16" if cuda else "int8")
    except Exception:
        model = WhisperModel("small", device="cpu", compute_type="int8")
    segs, info = model.transcribe(audio, language=language, word_timestamps=True, vad_filter=True)
    words = []
    for s in segs:
        for w in s.words or []:
            words.append({"text": w.word.strip(), "start": round(w.start, 2), "end": round(w.end, 2)})
    return words


# ---- fallback: NVIDIA Parakeet TDT 0.6B v3 (multilingual, includes Spanish) via sherpa-onnx ----
PARAKEET_DIR = os.path.join(ENGINE, "models", "parakeet-v3")
PARAKEET_URL = "https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2"
PARAKEET_FILES = ["encoder.int8.onnx", "decoder.int8.onnx", "joiner.int8.onnx", "tokens.txt"]
CHUNK = 25.0                     # seconds per chunk (the model works best on short audio)


def load_sherpa():
    try:
        import sherpa_onnx
    except ImportError:
        print("Installing sherpa-onnx (first time only)...", flush=True)
        subprocess.run([sys.executable, "-m", "pip", "install", "--quiet", "sherpa-onnx"], check=True)
        import sherpa_onnx
    return sherpa_onnx


def ensure_parakeet():
    if all(os.path.exists(os.path.join(PARAKEET_DIR, f)) for f in PARAKEET_FILES):
        return
    print("Downloading Parakeet TDT 0.6B v3 (~640 MB, first time only)...", flush=True)
    os.makedirs(os.path.dirname(PARAKEET_DIR), exist_ok=True)
    tmp = tempfile.mkdtemp(prefix="parakeet_", dir=os.path.dirname(PARAKEET_DIR))
    try:
        archive = os.path.join(tmp, "model.tar.bz2")
        urllib.request.urlretrieve(PARAKEET_URL, archive)
        with tarfile.open(archive, "r:bz2") as tf:
            members = [m for m in tf.getmembers() if m.isfile() and os.path.basename(m.name) in PARAKEET_FILES]
            os.makedirs(PARAKEET_DIR, exist_ok=True)
            for m in members:
                src = tf.extractfile(m)
                with open(os.path.join(PARAKEET_DIR, os.path.basename(m.name)), "wb") as fh:
                    shutil.copyfileobj(src, fh)
        missing = [f for f in PARAKEET_FILES if not os.path.exists(os.path.join(PARAKEET_DIR, f))]
        if missing:
            raise RuntimeError(f"the archive doesn't contain {', '.join(missing)}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def chunk_bounds(audio):
    """Splits into chunks of <= CHUNK s, cutting at the quietest point within the last 4 s before each boundary."""
    n, size = len(audio), int(CHUNK * SR)
    win = int(0.05 * SR)
    bounds, a = [], 0
    while n - a > size:
        lo, hi = a + size - int(4 * SR), a + size
        seg = audio[lo:hi]
        k = len(seg) // win
        if k > 0:
            rms = np.sqrt((seg[:k * win].reshape(k, win) ** 2).mean(axis=1))
            cut = lo + int(np.argmin(rms)) * win + win // 2
        else:
            cut = hi
        bounds.append((a, cut))
        a = cut
    bounds.append((a, n))
    return bounds


def parakeet(audio):
    sherpa_onnx = load_sherpa()
    ensure_parakeet()
    p = lambda f: os.path.join(PARAKEET_DIR, f)
    rec = sherpa_onnx.OfflineRecognizer.from_transducer(
        encoder=p("encoder.int8.onnx"), decoder=p("decoder.int8.onnx"), joiner=p("joiner.int8.onnx"), tokens=p("tokens.txt"),
        num_threads=max(1, min(8, os.cpu_count() or 4)), sample_rate=SR, feature_dim=80,
        decoding_method="greedy_search", model_type="nemo_transducer")
    words = []
    for a, b in chunk_bounds(audio):
        if b - a < int(0.1 * SR):
            continue
        off, chunk_end = a / SR, b / SR
        stream = rec.create_stream()
        stream.accept_waveform(SR, audio[a:b])
        rec.decode_stream(stream)
        r = stream.result
        tokens, times = list(r.tokens), list(r.timestamps)
        durs = list(getattr(r, "durations", None) or [])
        if len(durs) != len(tokens):
            durs = None
        if not tokens or len(times) != len(tokens):
            continue
        # BPE tokens: one that starts with "▁" or a space begins a new word
        cur = None
        for i, tok in enumerate(tokens):
            t = off + float(times[i])
            nxt = off + float(times[i + 1]) if i + 1 < len(times) else chunk_end
            tend = t + float(durs[i]) if durs else min(nxt, t + 0.4)
            new_word = tok.startswith("▁") or tok.startswith(" ") or cur is None
            piece = tok.replace("▁", " ")
            if new_word:
                if cur and cur["text"].strip():
                    words.append(cur)
                cur = {"text": piece.strip(), "start": t, "end": tend}
            else:
                cur["text"] += piece.strip() if piece.startswith(" ") else piece
                cur["end"] = tend
        if cur and cur["text"].strip():
            words.append(cur)
    out = []
    for w in words:
        s, e = round(w["start"], 2), round(w["end"], 2)
        out.append({"text": w["text"].strip(), "start": s, "end": max(e, round(s + 0.05, 2))})
    return out


words = None
# setup.sh writes <engine>/.asr = "parakeet" when Whisper models can't be downloaded on this machine
ASR = os.environ.get("PIXELPOP_ASR", "").lower()
_asr_file = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".asr")
if not ASR and os.path.exists(_asr_file):
    ASR = open(_asr_file).read().strip().lower()
if ASR != "parakeet":
    try:
        words = whisper(audio)
        print("asr: whisper", flush=True)
    except Exception as e:
        print(f"asr: Whisper failed ({type(e).__name__}: {e}); falling back to Parakeet (sherpa-onnx)", file=sys.stderr, flush=True)
if words is None:
    try:
        words = parakeet(audio)
        print("asr: parakeet (sherpa-onnx)", flush=True)
    except Exception as e:
        sys.exit(f"Transcription failed: Parakeet (sherpa-onnx) couldn't run ({type(e).__name__}: {e}). "
                 f"Check the internet connection for the first model download, or install faster-whisper.")

json.dump(words, open(output, "w"), ensure_ascii=False)
line, t0 = [], None
for w in words:
    t0 = w["start"] if t0 is None else t0
    line.append(w["text"])
    if len(line) >= 10:
        print(f"[{t0:6.2f}] {' '.join(line)}"); line, t0 = [], None
if line:
    print(f"[{t0:6.2f}] {' '.join(line)}")
