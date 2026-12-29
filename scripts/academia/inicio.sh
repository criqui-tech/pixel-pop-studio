#!/usr/bin/env bash
# Desde el área de trabajo con las bases y las máscaras del proyecto.
set -euo pipefail
for src in cafe noche fondo; do
  ffmpeg -loglevel error -y -stream_loop -1 -i "public/$src.mp4" -t 9.2 -an -c:v copy "public/$src-largo.mp4"
done
mkdir -p public/retrato
ffmpeg -loglevel error -y -i public/layer1.png -vf 'format=rgba,pad=540:938:0:128:color=black@0,crop=540:810:0:0' -frames:v 1 retrato.png
cwebp -quiet -q 96 retrato.png -o public/retrato/000000.webp
for ((i=1; i<182; ++i)); do
  dest=$(printf 'public/retrato/%06d.webp' "$i")
  if [[ ! -f "$dest" ]]; then ln public/retrato/000000.webp "$dest"; fi
done
node render.mjs "$1" ejemplos
if [[ "$1" == final ]]; then
  for name in oferta portada evento; do
    ffmpeg -y -loglevel error -i "$name.mp4" -map 0:v -an -c:v copy -movflags +faststart "salida/$name.mp4"
    ffmpeg -y -loglevel error -ss 7.8 -i "$name.mp4" -frames:v 1 "$name.png"
    cwebp -quiet -q 84 "$name.png" -o "salida/$name.webp"
  done
fi
