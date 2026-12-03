#!/usr/bin/env bash
# Pixel Pop video engine setup (shared by pixel-pop-video and pixel-pop-type; scripts/sync-engine.sh keeps both copies equal). Safe to run many times (every skill runs it first).
# First run (or when the engine VERSION changes): copies the engine to ~/.pixelpop/engine and installs
# Node + Python dependencies and models. Afterwards it prints READY instantly.
#
# Output contract (last line):
#   READY                      everything usable (WARN_* lines above it are informational)
#   MISSING_FFMPEG|MISSING_NODE|MISSING_PYTHON   install that, then run again
# Informational warnings (the engine falls back automatically):
#   WARN_SAM_UNAVAILABLE        SAM 2.1 (PyTorch + Transformers) could not be installed: object cutouts use U2-Net/IS-Net, tracking uses optical flow
#   WARN_ASR_PARAKEET           Whisper models are unreachable: transcription uses NVIDIA Parakeet v3 (sherpa-onnx)
#   WARN_ASR_UNAVAILABLE        neither Whisper nor Parakeet could be prepared (transcription will retry on first use)
#   WARN_BROWSER_FALLBACK <p>   Remotion's headless Chrome download failed: using an installed browser at <p>
#   WARN_NO_BROWSER             no headless browser available: renders will fail until one is installed
#   WARN_REAL_SFX_UNAVAILABLE   real-sfx (CC0 interface sounds) could not be downloaded: Openverse and the built-in sounds still work
#   WARN_EARS_UNAVAILABLE       earshot's listening models are missing: audio is picked by name, not by how it sounds
#   WARN_EARSHOT_UNAVAILABLE    earshot could not be installed at all: no listening and no synthesized sound effects
#
# Fixes from the reference project's "configuration message" are baked in here and in the engine:
#   headless Chrome fallback, Whisper→Parakeet v3 fallback, SAM availability warning, and the
#   kinetic Math.max(0, …) clamp (engine/src/lib/base.tsx `nn()`).
# Forked from efectos-converzzo's preparar.sh/instalar.sh (MIT, © 2026 Converzzo). See NOTICE.md.
set -e
PLUGIN="$(cd "$(dirname "$0")" && pwd)"
# Engine source: synced copy inside the plugin (published) or the repo's engine/ (development checkout)
if [ -f "$PLUGIN/engine/render.mjs" ]; then SRC="$PLUGIN/engine"; else SRC="$(cd "$PLUGIN/../.." && pwd)/engine"; fi
[ -f "$SRC/render.mjs" ] || { echo "ERROR: engine source not found next to $PLUGIN"; exit 1; }
HOME_DIR="${PIXELPOP_HOME:-$HOME/.pixelpop}"
DEST="$HOME_DIR/engine"
VERSION="$(cat "$SRC/VERSION")"

# earshot (MIT, not vendored, pinned to v1.0.0) is the EARS of the audio skills: nobody running them can hear, so every music
# or sound-effect pick is listened to by its two open models (CLAP + an AudioSet tagger, CPU only, ~1.1 GB to download).
# It also synthesizes sound effects the libraries don't have. Installed with the engine; --with-earshot retries it.
EARSHOT_REF="7a7f7c5c70d4a763a1eca4b3666af7c77e313f97"
install_ears() { # $1 = the engine's python. 0 = ears ready, 2 = earshot without ears, 1 = nothing
  if "$1" -m pip install -q "earshot[listen] @ git+https://github.com/Leonxlnx/earshot@$EARSHOT_REF"; then
    "$1" -m earshot doctor --fetch >/dev/null 2>&1 && return 0
    return 2
  fi
  "$1" -m pip install -q "earshot @ git+https://github.com/Leonxlnx/earshot@$EARSHOT_REF" && return 2
  return 1
}
if [ "${1:-}" = "--with-earshot" ]; then
  VPY="$DEST/.venv/bin/python"; [ -x "$VPY" ] || VPY="$DEST/.venv/Scripts/python.exe"
  [ -x "$VPY" ] || { echo "Run setup.sh first (the engine is not installed yet)."; exit 1; }
  rc=0; install_ears "$VPY" || rc=$?
  case $rc in 0) echo "EARSHOT_READY" ;; 2) echo "EARSHOT_NO_EARS (it makes sounds; the listening models did not download)" ;; *) echo "EARSHOT_FAILED" ;; esac
  exit 0
fi
# real-sfx (Clipwing, MIT scripts + uisfx CC0 sounds, not vendored): fetched at a pinned commit; its interface-sound pack is
# the fallback library used when the person has no audio of their own. Installed with the engine; this flag retries it.
if [ "${1:-}" = "--with-real-sfx" ]; then
  VPY="$DEST/.venv/bin/python"; [ -x "$VPY" ] || VPY="$DEST/.venv/Scripts/python.exe"
  [ -x "$VPY" ] && [ -f "$DEST/audio/library.py" ] || { echo "Run setup.sh first (the engine is not installed yet)."; exit 1; }
  "$VPY" "$DEST/audio/library.py" get-real-sfx --force >/dev/null 2>&1 && echo "REAL_SFX_READY" || echo "REAL_SFX_FAILED"
  exit 0
fi
# remember where the royalty-free audio library is (plugin copy, repo checkout or the user's override); re-done every run
record_library() {
  for d in "${PIXELPOP_AUDIO:-}" "$PLUGIN/library/audio" "$SRC/../library/audio"; do
    if [ -n "$d" ] && [ -d "$d" ]; then (cd "$d" && pwd) > "$DEST/.library"; return; fi
  done
}
if [ "$1" != "--force" ] && [ -f "$DEST/VERSION" ] && [ "$(cat "$DEST/VERSION")" = "$VERSION" ] \
   && [ -d "$DEST/node_modules" ] && [ -d "$DEST/.venv" ] && [ -f "$DEST/.ready" ]; then
  # refresh the guide in case only the plugin docs changed
  for g in EDITOR.md TYPE.md; do [ -f "$PLUGIN/$g" ] && cp "$PLUGIN/$g" "$DEST/$g" 2>/dev/null || true; done
  record_library
  cat "$DEST/.warnings" 2>/dev/null || true
  echo "READY"; exit 0
fi

command -v ffmpeg  >/dev/null 2>&1 || { echo "MISSING_FFMPEG (Mac: brew install ffmpeg · Windows: winget install ffmpeg · Linux: apt install ffmpeg)"; exit 1; }
command -v ffprobe >/dev/null 2>&1 || { echo "MISSING_FFMPEG (ffprobe not found; reinstall ffmpeg)"; exit 1; }
command -v node    >/dev/null 2>&1 || { echo "MISSING_NODE (install Node.js 18 or newer from nodejs.org)"; exit 1; }
node -e 'process.exit(+process.versions.node.split(".")[0] >= 18 ? 0 : 1)' || { echo "MISSING_NODE (Node.js 18 or newer is required)"; exit 1; }
PY=""
for v in python3.12 python3.11 python3.13 python3.10 python3 python; do
  if command -v "$v" >/dev/null 2>&1 && "$v" -c 'import sys; sys.exit(0 if sys.version_info[:2] >= (3, 10) else 1)' 2>/dev/null; then PY="$v"; break; fi
done
[ -n "$PY" ] || { echo "MISSING_PYTHON (install Python 3.10 or newer from python.org)"; exit 1; }

echo "Preparing the Pixel Pop video engine (first time only: 10 to 40 minutes depending on the connection, about 3.5 GB)..."
mkdir -p "$DEST"
rm -f "$DEST/.ready"
WARN="$DEST/.warnings"; : > "$WARN"
warn() { echo "$*" | tee -a "$WARN"; }
# copy the engine (keeps downloaded models, node_modules, .venv and the cache)
( cd "$SRC" && tar --exclude=./node_modules --exclude=./.venv --exclude=./.cache --exclude='./public/_in_*' -cf - . ) | ( cd "$DEST" && tar -xf - )
for g in EDITOR.md TYPE.md; do [ -f "$PLUGIN/$g" ] && cp "$PLUGIN/$g" "$DEST/$g" || true; done
record_library
cd "$DEST"

echo "1/4 Animation engine (Remotion)..."
npm install --no-audit --no-fund --loglevel=error

echo "2/4 Face detection and transcription (Python)..."
[ -d .venv ] || "$PY" -m venv .venv
VPY=.venv/bin/python; [ -x "$VPY" ] || VPY=.venv/Scripts/python.exe
"$VPY" -m pip install -q --upgrade pip
"$VPY" -m pip install -q -r requirements.txt
# GPU acceleration (if it fails, everything keeps working on the CPU)
#  - Mac: CoreML is built in.  - Windows: DirectML (NVIDIA, AMD, Intel).  - Linux + NVIDIA: CUDA.
has_ep() { "$VPY" -c "import onnxruntime as o, sys; sys.exit(0 if '$1' in o.get_available_providers() else 1)" 2>/dev/null; }
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*|Windows_NT)
    if ! has_ep DmlExecutionProvider; then
      "$VPY" -m pip install -q --force-reinstall --no-deps onnxruntime-directml || echo "   (no GPU acceleration; using the CPU)"
    fi ;;
  Linux)
    if command -v nvidia-smi >/dev/null 2>&1 && ! has_ep CUDAExecutionProvider; then
      { "$VPY" -m pip install -q "onnxruntime-gpu[cuda,cudnn]" && "$VPY" -m pip install -q --force-reinstall --no-deps onnxruntime-gpu; } || echo "   (no GPU acceleration; using the CPU)"
    fi ;;
esac

# Transcription: faster-whisper downloads its model from Hugging Face on first use. If that host is blocked
# (or faster-whisper did not install), fall back to NVIDIA Parakeet TDT 0.6B v3 through sherpa-onnx.
rm -f .asr
if "$VPY" -c 'import faster_whisper' 2>/dev/null && curl -fsI --max-time 10 https://huggingface.co >/dev/null 2>&1; then
  :
else
  echo "   Whisper unavailable here; preparing Parakeet v3 (sherpa-onnx)..."
  if "$VPY" -m pip install -q sherpa-onnx; then
    PK=models/parakeet-v3
    if [ ! -f "$PK/tokens.txt" ]; then
      mkdir -p "$PK"
      curl -fsSL --retry 2 https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8.tar.bz2 \
        | tar -xjf - -C "$PK" --strip-components=1 || rm -rf "$PK"
    fi
    if [ -f "$PK/tokens.txt" ]; then echo parakeet > .asr; warn "WARN_ASR_PARAKEET"; else warn "WARN_ASR_UNAVAILABLE"; fi
  else
    warn "WARN_ASR_UNAVAILABLE"
  fi
fi

echo "3/4 Object tracking and cutouts (SAM 2.1, may take a while)..."
if ! "$VPY" -c 'import torch, transformers' 2>/dev/null; then
  IDX=""
  case "$(uname -s)" in
    Linux) command -v nvidia-smi >/dev/null 2>&1 || IDX="--index-url https://download.pytorch.org/whl/cpu" ;;
    MINGW*|MSYS*|CYGWIN*|Windows_NT) command -v nvidia-smi >/dev/null 2>&1 && IDX="--index-url https://download.pytorch.org/whl/cu126" ;;
  esac
  { "$VPY" -m pip install -q $IDX torch torchvision && "$VPY" -m pip install -q "transformers>=4.56"; } || true
fi
if "$VPY" -c 'import torch, transformers' 2>/dev/null; then
  if [ ! -d models/hf ]; then
    "$VPY" -c 'from transformers import Sam2VideoModel, Sam2VideoProcessor as P, AutoModelForDepthEstimation as D, AutoImageProcessor as I; r="facebook/sam2.1-hiera-small"; Sam2VideoModel.from_pretrained(r, cache_dir="models/hf"); P.from_pretrained(r, cache_dir="models/hf"); d="depth-anything/Depth-Anything-V2-Small-hf"; D.from_pretrained(d, cache_dir="models/hf"); I.from_pretrained(d, cache_dir="models/hf")' >/dev/null 2>&1 \
      || { rm -rf models/hf; echo "   (SAM 2.1 models will download on first use)"; }
  fi
else
  warn "WARN_SAM_UNAVAILABLE (object cutouts use U2-Net/IS-Net; tracking uses optical flow; parallax-3d is disabled)"
fi
# precise person cutout (Robust Video Matting, ~107 MB); if the download fails the basic cutout is used
RVM=models/rvm_resnet50_fp32.onnx
if [ ! -s "$RVM" ] || [ "$(wc -c < "$RVM")" -lt 50000000 ]; then
  curl -fsSL --retry 2 -o "$RVM.tmp" https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_resnet50_fp32.onnx && mv "$RVM.tmp" "$RVM" \
    || { rm -f "$RVM.tmp"; echo "   (precise cutout model unavailable; using the basic cutout)"; }
fi

# fallback sounds for people without an audio library: real-sfx's CC0 interface pack (a few MB, needs git)
"$VPY" audio/library.py get-real-sfx >/dev/null 2>&1 \
  || warn "WARN_REAL_SFX_UNAVAILABLE (interface sounds come from Openverse or the built-in ones; retry: setup.sh --with-real-sfx)"
# ears: earshot + its listening models (the biggest download after the engine itself)
echo "   Ears for music and sound effects (earshot, about 1.5 GB)..."
rc=0; install_ears "$VPY" || rc=$?
case $rc in
  2) warn "WARN_EARS_UNAVAILABLE (audio is picked by name, not by how it sounds; retry: setup.sh --with-earshot)" ;;
  1) warn "WARN_EARSHOT_UNAVAILABLE (no listening and no synthesized sound effects; retry: setup.sh --with-earshot)" ;;
esac

echo "4/4 Headless browser for rendering..."
# Default: Remotion's own chrome-headless-shell. If that download is blocked, use an installed browser.
rm -f .browser
if ! npx --no-install remotion browser ensure >/dev/null 2>&1; then
  found=""; mode=""
  # 1) an installed chrome-headless-shell (Puppeteer / Remotion caches)
  for p in "$HOME"/.cache/puppeteer/chrome-headless-shell/*/*/chrome-headless-shell \
           "$HOME"/.cache/remotion/*/chrome-headless-shell* \
           "$DEST"/node_modules/.remotion/chrome-headless-shell/*/*/chrome-headless-shell; do
    [ -x "$p" ] && [ -f "$p" ] && { found="$p"; mode="headless-shell"; break; }
  done
  # 2) an installed Chromium / Chrome (needs the new headless mode)
  if [ -z "$found" ]; then
    for p in "$(command -v chromium 2>/dev/null)" "$(command -v chromium-browser 2>/dev/null)" "$(command -v google-chrome 2>/dev/null)" \
             "$(command -v google-chrome-stable 2>/dev/null)" \
             "/Applications/Chromium.app/Contents/MacOS/Chromium" \
             "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
             "/c/Program Files/Google/Chrome/Application/chrome.exe" \
             "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"; do
      [ -n "$p" ] && [ -x "$p" ] && { found="$p"; mode="chrome-for-testing"; break; }
    done
  fi
  # 3) @sparticuz/chromium (Linux x64/arm64 headless build)
  if [ -z "$found" ] && [ "$(uname -s)" = "Linux" ]; then
    mkdir -p fallback-browser
    if ( cd fallback-browser && npm init -y >/dev/null 2>&1; npm install --no-audit --no-fund --loglevel=error @sparticuz/chromium ) >/dev/null 2>&1; then
      p="$(cd fallback-browser && node -e 'require("@sparticuz/chromium").default.executablePath().then(p=>console.log(p))' 2>/dev/null || true)"
      [ -n "$p" ] && [ -x "$p" ] && { found="$p"; mode="headless-shell"; }
    fi
  fi
  if [ -n "$found" ]; then
    printf '%s\n%s\n' "$found" "$mode" > .browser
    warn "WARN_BROWSER_FALLBACK $found"
  else
    warn "WARN_NO_BROWSER (install Google Chrome or Chromium and run this again)"
  fi
fi

echo "$VERSION" > VERSION
echo "$DEST" > "$HOME_DIR/engine.path"
touch .ready
echo "READY"
