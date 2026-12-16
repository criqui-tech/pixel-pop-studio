#!/usr/bin/env bash
# Installs the Pixel Pop research agents for OpenAI Codex and checks the Codex settings Pixel Pop needs.
# The skills come with the plugins (codex plugin marketplace add criqui-tech/pixel-pop-studio → /plugins);
# custom agents are not part of Codex plugins, so they are copied here.
#
# Usage:
#   bash scripts/install-codex.sh              agents → ~/.codex/agents (all your projects)
#   bash scripts/install-codex.sh --project D  agents → D/.codex/agents (one project only)
#   bash scripts/install-codex.sh --uninstall  remove the Pixel Pop agents from ~/.codex/agents
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="$HERE/codex/agents"
DEST="$HOME/.codex/agents"
MODE=install

while [ $# -gt 0 ]; do
  case "$1" in
    --project) DEST="$(cd "${2:?folder}" && pwd)/.codex/agents"; shift 2 ;;
    --uninstall) MODE=uninstall; shift ;;
    -h|--help) sed -n 2,10p "$0"; exit 0 ;;
    *) echo "Unknown option: $1" >&2; exit 2 ;;
  esac
done

if [ ! -d "$SRC" ] || ! ls "$SRC"/*.toml >/dev/null 2>&1; then
  echo "MISSING_AGENTS: run 'node scripts/build-codex.mjs' first" >&2; exit 1
fi

if [ "$MODE" = uninstall ]; then
  for f in "$SRC"/*.toml; do rm -f "$DEST/$(basename "$f")"; done
  echo "Removed the Pixel Pop agents from $DEST"; exit 0
fi

mkdir -p "$DEST"
for f in "$SRC"/*.toml; do
  cp "$f" "$DEST/"
  echo "agent: $(basename "$f" .toml) → $DEST"
done

CFG="$HOME/.codex/config.toml"
echo
echo "Codex settings Pixel Pop needs (in $CFG):"
check() { # key-regex, line to suggest, why
  if [ -f "$CFG" ] && grep -Eq "$1" "$CFG"; then echo "  ok   $2"; else echo "  add  $2    # $3"; fi
}
check '^[[:space:]]*web_search[[:space:]]*=[[:space:]]*"live"' 'web_search = "live"' 'fresh trends, competitors and dates for /trends, /research, /content-plan'
check '^[[:space:]]*network_access[[:space:]]*=[[:space:]]*true' '[sandbox_workspace_write] network_access = true' 'lets setup.sh download the video engine, fonts and models'
echo
echo "Codex reads the agents in a new session. Next: open Codex in your project, run /plugins and install pixel-pop-studio,"
echo "pixel-pop-video and pixel-pop-type from the Pixel Pop Studio marketplace, then type \$studio-setup."
echo "READY"
