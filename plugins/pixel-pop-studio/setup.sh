#!/usr/bin/env bash
# Pixel Pop Studio — setup and health check. Safe to run many times.
#   bash setup.sh                 -> prepares the image composer; last line READY, or MISSING_* lines (one per missing tool)
#   bash setup.sh --doctor [DIR]  -> one status line per part (tools, key, image composer, plugins, engine, audio, project DIR)
#   bash setup.sh --plugins       -> paths of the installed sibling plugins (pixel-pop-video, pixel-pop-type), one per line
#   bash setup.sh --key-status    -> KEY_OK or KEY_MISSING (APIMart)
#   bash setup.sh --set-key       -> asks for the APIMart key without echoing it (run in your own terminal)
#   bash setup.sh --set-key-stdin -> reads the key from stdin
#   bash setup.sh --forget-key    -> removes the stored APIMart key
# The key is stored only in ~/.pixelpop/credentials.env (chmod 600), never in a project.
set -uo pipefail
PLUGIN="$(cd "$(dirname "$0")" && pwd)"
HOME_DIR="${PIXELPOP_HOME:-$HOME/.pixelpop}"
CRED="$HOME_DIR/credentials.env"
CLAUDE_DIR="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
CODEX_DIR="${CODEX_HOME:-$HOME/.codex}"

save_key() {
  local key="$1"
  key="$(printf '%s' "$key" | tr -d '[:space:]')"
  if [ -z "$key" ]; then echo "EMPTY_KEY"; exit 1; fi
  mkdir -p "$HOME_DIR"; chmod 700 "$HOME_DIR"
  umask 077
  if [ -f "$CRED" ]; then grep -v '^APIMART_API_KEY=' "$CRED" > "$CRED.tmp" || true; mv "$CRED.tmp" "$CRED"; fi
  printf 'APIMART_API_KEY=%s\n' "$key" >> "$CRED"
  chmod 600 "$CRED"
  echo "KEY_SAVED"
}
key_status() {
  if [ -n "${APIMART_API_KEY:-}" ] || { [ -f "$CRED" ] && grep -q '^APIMART_API_KEY=.\+' "$CRED"; }; then echo KEY_OK; else echo KEY_MISSING; fi
}
find_python() {
  for v in python3.12 python3.11 python3.13 python3.10 python3 python; do
    if command -v "$v" >/dev/null 2>&1 && "$v" -c 'import sys; sys.exit(0 if sys.version_info[:2] >= (3, 10) else 1)' 2>/dev/null; then echo "$v"; return 0; fi
  done
  return 1
}
# Installed sibling plugin root: repo checkout, Claude's installed_plugins.json, the plugin cache layout, or Codex's plugins folder
# (<cache>/<marketplace>/<plugin>/<version>/).
find_plugin() {
  local name="$1" p
  if [ -f "$PLUGIN/../$name/setup.sh" ]; then (cd "$PLUGIN/../$name" && pwd); return 0; fi
  local reg="$CLAUDE_DIR/plugins/installed_plugins.json"
  if [ -f "$reg" ] && command -v node >/dev/null 2>&1; then
    p="$(node -e '
      const d = JSON.parse(require("fs").readFileSync(process.argv[1], "utf8")).plugins || {};
      for (const [k, v] of Object.entries(d)) if (k.split("@")[0] === process.argv[2]) for (const e of [].concat(v)) if (e && e.installPath) { console.log(e.installPath); process.exit(0); }
    ' "$reg" "$name" 2>/dev/null)"
    if [ -n "$p" ] && [ -f "$p/setup.sh" ]; then echo "$p"; return 0; fi
  fi
  # (paths may contain spaces: read line by line)
  # Codex: plugins live under $CODEX_HOME/plugins (personal copy or cache; layout may vary by version)
  p="$(ls -d "$PLUGIN"/../../"$name"/*/ "$CLAUDE_DIR"/plugins/cache/*/"$name"/*/ \
    "$CODEX_DIR"/plugins/"$name"/ "$CODEX_DIR"/plugins/*/"$name"/ "$CODEX_DIR"/plugins/cache/*/"$name"/*/ 2>/dev/null | sort -rV | while IFS= read -r d; do
    [ -f "$d/setup.sh" ] && { (cd "$d" && pwd); break; }; done)"
  [ -n "$p" ] && { echo "$p"; return 0; }
  return 1
}
missing_tools() {
  local m=0
  command -v node >/dev/null 2>&1 && node -e 'process.exit(+process.versions.node.split(".")[0] >= 18 ? 0 : 1)' \
    || { echo "MISSING_NODE (Node.js 18+ · Mac: brew install node · Windows: winget install OpenJS.NodeJS · Linux: apt install nodejs npm)"; m=1; }
  find_python >/dev/null || { echo "MISSING_PYTHON (Python 3.10+ · Mac: brew install python · Windows: winget install Python.Python.3.12 · Linux: apt install python3 python3-venv)"; m=1; }
  { command -v ffmpeg >/dev/null 2>&1 && command -v ffprobe >/dev/null 2>&1; } \
    || { echo "MISSING_FFMPEG (Mac: brew install ffmpeg · Windows: winget install Gyan.FFmpeg · Linux: apt install ffmpeg)"; m=1; }
  return $m
}

case "${1:-}" in
  --key-status) key_status; exit 0 ;;
  --set-key)
    printf 'Pega tu API key de APIMart y presiona Enter (no se mostrará): '
    read -rs KEY; echo
    save_key "$KEY"; exit 0 ;;
  --set-key-stdin)
    read -r KEY || true
    save_key "${KEY:-}"; exit 0 ;;
  --forget-key)
    if [ -f "$CRED" ]; then grep -v '^APIMART_API_KEY=' "$CRED" > "$CRED.tmp" || true; mv "$CRED.tmp" "$CRED"; chmod 600 "$CRED"; fi
    echo "KEY_REMOVED"; exit 0 ;;
  --plugins)
    for n in pixel-pop-video pixel-pop-type; do p="$(find_plugin "$n")" && echo "$n $p" || echo "$n NOT_INSTALLED"; done
    exit 0 ;;
  --doctor)
    PROJECT="${2:-$PWD}"
    echo "STUDIO $(cat "$PLUGIN/VERSION" 2>/dev/null) $PLUGIN"
    command -v node >/dev/null 2>&1 && echo "NODE $(node -v)" || echo "NODE MISSING"
    py="$(find_python)" && echo "PYTHON $("$py" -c 'import platform; print(platform.python_version())')" || echo "PYTHON MISSING (3.10+ required)"
    command -v ffmpeg >/dev/null 2>&1 && echo "FFMPEG $(ffmpeg -version 2>/dev/null | head -1 | awk '{print $3}')" || echo "FFMPEG MISSING"
    echo "APIMART $(key_status)"
    if [ -d "$PLUGIN/compose/node_modules/playwright-core" ]; then echo "IMAGES READY"; else echo "IMAGES NOT_PREPARED (run setup.sh)"; fi
    for n in pixel-pop-video pixel-pop-type; do p="$(find_plugin "$n")" && echo "PLUGIN $n $p" || echo "PLUGIN $n NOT_INSTALLED"; done
    E="$HOME_DIR/engine"
    if [ -f "$E/.ready" ]; then
      echo "ENGINE $(cat "$E/VERSION") $E"
      sed 's/^/ENGINE_/' "$E/.warnings" 2>/dev/null || true
      [ -f "$E/.library" ] && echo "AUDIO_LIBRARY $(cat "$E/.library")"
    elif [ -d "$E" ]; then echo "ENGINE INCOMPLETE (run the video or type plugin's setup.sh)"
    else echo "ENGINE NOT_INSTALLED"; fi
    if [ -d "$PROJECT/.pixelpop" ]; then
      for f in brand.md voice.md design-system.md config.json; do [ -s "$PROJECT/.pixelpop/$f" ] && echo "PROJECT $f OK" || echo "PROJECT $f MISSING"; done
    else echo "PROJECT NO_BRAND ($PROJECT has no .pixelpop/; run /brand)"; fi
    exit 0 ;;
esac

mkdir -p "$HOME_DIR"
if ! missing_tools; then exit 0; fi
# image composer (playwright-core only, no bundled browser; uses the installed Chrome or downloads a headless shell once)
if [ ! -d "$PLUGIN/compose/node_modules/playwright-core" ]; then
  echo "Preparing the image composer (first time only, about a minute)..."
  npm install --prefix "$PLUGIN/compose" --no-audit --no-fund --loglevel=error >/dev/null 2>&1 || echo "WARN_IMAGES_NOT_PREPARED (npm install failed; images will retry on first use)"
fi
echo READY
