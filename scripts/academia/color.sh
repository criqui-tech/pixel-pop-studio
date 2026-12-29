#!/usr/bin/env bash
# Crear las bases sin corrección. Los navegadores aplican las LUT en tiempo real.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
engine="${PIXELPOP_ENGINE:-$HOME/.pixelpop/engine}"
work=$(mktemp -d "${TMPDIR:-/tmp}/pp-color.XXXXXXXX")
echo "$work"
cd "$work"
mkdir public salida
cp -R "$engine/src" .
cp -R "$engine"/public/{textures,fonts,emoji} public/
ln -s "$engine/node_modules" node_modules
cp "$here"/{Color.tsx,render.mjs} "$here/../../docs/catalogo.js" .
for name in voz skate noche; do
  ffmpeg -v error -loop 1 -i "$here/../../docs/assets/$name.webp" -vf scale=540:810 -t 2.6 -r 20 -pix_fmt yuv420p -an "public/$name.mp4"
done
node render.mjs final color
for name in voz skate noche; do
  ffmpeg -v error -i "$name.mp4" -map 0:v -an -c:v copy -movflags +faststart "salida/$name.mp4"
done
echo "Videos de comparación en $work/salida"
