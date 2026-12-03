#!/usr/bin/env bash
# Builds standalone skill .zip files for claude.ai (web/desktop chat: Settings → Capabilities → Skills → Upload).
# Only strategy/copy skills are packaged — they need no local engine. Each zip bundles STUDIO.md and knowledge/
# and rewrites "<base dir>/../../" references to "<base dir>/" so the skill is self-contained.
# Output: dist/web/<skill>.zip
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PLUGIN="$ROOT/plugins/pixel-pop-studio"
OUT="$ROOT/dist/web"
WEB_SKILLS=(studio research content-plan hook story cta copy script review)

command -v zip >/dev/null || { echo "zip is required"; exit 1; }
rm -rf "$OUT"; mkdir -p "$OUT"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT

for s in "${WEB_SKILLS[@]}"; do
  src="$PLUGIN/skills/$s"
  [ -f "$src/SKILL.md" ] || { echo "skip $s (missing)"; continue; }
  dst="$TMP/$s"; mkdir -p "$dst"
  cp -R "$src/." "$dst/"
  cp "$PLUGIN/STUDIO.md" "$dst/STUDIO.md"
  cp -R "$PLUGIN/knowledge" "$dst/knowledge"
  # make paths self-contained and point knowledge reads at the bundled folder
  for f in "$dst/SKILL.md" "$dst/STUDIO.md"; do
    sed -i.bak -e 's|<base dir>/\.\./\.\./|<base dir>/|g' \
               -e 's|two folders above this skill.s base directory: ||g' \
               -e 's|`PLUGIN` = the folder two levels above the skill.s base directory (`<skill dir>/\.\./\.\.`)|`PLUGIN` = this skill'"'"'s base directory|' "$f"
    rm -f "$f.bak"
  done
  ( cd "$TMP" && zip -qr "$OUT/$s.zip" "$s" )
  echo "built dist/web/$s.zip"
done
