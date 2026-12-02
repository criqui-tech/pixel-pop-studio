#!/usr/bin/env bash
# Pixel Pop Studio — setup and health check.
#   bash setup.sh                 -> READY, or MISSING_NODE / MISSING_PYTHON / MISSING_FFMPEG (one per line)
#   bash setup.sh --key-status    -> KEY_OK or KEY_MISSING (APIMart)
#   bash setup.sh --set-key       -> asks for the APIMart key without echoing it (run in your own terminal)
#   bash setup.sh --set-key-stdin -> reads the key from stdin
# The key is stored only in ~/.pixelpop/credentials.env (chmod 600), never in a project.
set -euo pipefail
HOME_DIR="${PIXELPOP_HOME:-$HOME/.pixelpop}"
CRED="$HOME_DIR/credentials.env"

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

case "${1:-}" in
  --key-status)
    if [ -n "${APIMART_API_KEY:-}" ] || { [ -f "$CRED" ] && grep -q '^APIMART_API_KEY=.\+' "$CRED"; }; then echo KEY_OK; else echo KEY_MISSING; fi
    exit 0 ;;
  --set-key)
    printf 'Pega tu API key de APIMart y presiona Enter (no se mostrará): '
    read -rs KEY; echo
    save_key "$KEY"; exit 0 ;;
  --set-key-stdin)
    read -r KEY || true
    save_key "${KEY:-}"; exit 0 ;;
esac

missing=0
command -v node >/dev/null 2>&1 || { echo MISSING_NODE; missing=1; }
command -v python3 >/dev/null 2>&1 || command -v python >/dev/null 2>&1 || { echo MISSING_PYTHON; missing=1; }
command -v ffmpeg >/dev/null 2>&1 || { echo MISSING_FFMPEG; missing=1; }
mkdir -p "$HOME_DIR"
[ "$missing" = 0 ] && echo READY || exit 0
