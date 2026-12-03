#!/usr/bin/env bash
# Copies the shared engine (and the audio library) into the plugins that need it, so installs from GitHub
# (which copy each plugin folder on its own) are self-contained. Run before every release; CI checks it.
#   engine/            -> plugins/pixel-pop-video/engine, plugins/pixel-pop-type/engine (+ the shared setup.sh)
#   engine/providers/  -> plugins/pixel-pop-studio/engine/providers
#   library/audio/     -> plugins/pixel-pop-video/library/audio
# Usage: bash scripts/sync-engine.sh [--check]   (--check: exit 1 if any copy is out of date, change nothing)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CHECK=0; [ "${1:-}" = "--check" ] && CHECK=1
EXCL=(--exclude node_modules --exclude .venv --exclude .cache --exclude '_in_*' --exclude __pycache__ --exclude .DS_Store
      --exclude .browser --exclude .library --exclude .ready --exclude .warnings --exclude 'models/hf' --exclude 'models/parakeet-v3'
      --exclude 'models/rvm_*' --exclude 'models/u2net*' --exclude 'models/isnet*')
status=0
sync() { # src dst
  mkdir -p "$2"
  if [ $CHECK = 1 ]; then
    out="$(rsync -a --delete --dry-run --itemize-changes "${EXCL[@]}" "$1/" "$2/" | grep -v '^\.d' || true)"
    if [ -n "$out" ]; then echo "out of date: ${2#$ROOT/}"; echo "$out" | head -5; status=1; fi
  else
    rsync -a --delete "${EXCL[@]}" "$1/" "$2/"; echo "synced ${2#$ROOT/}"
  fi
}
sync "$ROOT/engine" "$ROOT/plugins/pixel-pop-video/engine"
sync "$ROOT/engine/providers" "$ROOT/plugins/pixel-pop-studio/engine/providers"
sync "$ROOT/library/audio" "$ROOT/plugins/pixel-pop-video/library/audio"
if [ -d "$ROOT/plugins/pixel-pop-type/skills" ]; then
  sync "$ROOT/engine" "$ROOT/plugins/pixel-pop-type/engine"
  # both plugins install the same engine with the same setup script
  if [ $CHECK = 1 ]; then cmp -s "$ROOT/plugins/pixel-pop-video/setup.sh" "$ROOT/plugins/pixel-pop-type/setup.sh" || { echo "out of date: plugins/pixel-pop-type/setup.sh"; status=1; }
  else cp "$ROOT/plugins/pixel-pop-video/setup.sh" "$ROOT/plugins/pixel-pop-type/setup.sh"; chmod +x "$ROOT/plugins/pixel-pop-type/setup.sh"; echo "synced plugins/pixel-pop-type/setup.sh"; fi
fi
exit $status
