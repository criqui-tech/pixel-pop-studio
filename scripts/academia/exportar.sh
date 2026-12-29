#!/usr/bin/env bash
# Render independiente. La web y GitHub Pages usan únicamente los MP4 ya exportados.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
export ENGINE="${PIXELPOP_ENGINE:-$HOME/.pixelpop/engine}"
mode=${1:-prueba}
if [[ "$mode" != prueba && "$mode" != final ]]; then
  echo 'Usa prueba para generar imágenes de control o final para exportar los MP4.' >&2
  exit 2
fi
test -f "$ENGINE/src/Edit.tsx" && test -x "$ENGINE/.venv/bin/python" || {
  echo 'Prepara el motor de Pixel Pop con studio-setup antes de exportar.' >&2
  exit 1
}
work=$(mktemp -d "${TMPDIR:-/tmp}/pixel-pop.XXXXXXXX")
echo "Carpeta de trabajo: $work"
cd "$work"
mkdir public salida
cp "$root/docs/catalogo.js" "$here"/{Academia.tsx,PrimerosPasos.tsx,render.mjs,imagenes.cjs,original.flac} .
cp -R "$here/marca" .pixelpop
cp -R "$root/plugins/pixel-pop-studio/compose" compose
if [[ ! -d compose/node_modules/playwright-core ]]; then
  if [[ -n "${PLAYWRIGHT_CORE:-}" ]]; then
    mkdir -p compose/node_modules
    ln -s "$PLAYWRIGHT_CORE" compose/node_modules/playwright-core
  else
    npm ci --prefix compose --ignore-scripts --no-audit --no-fund
  fi
fi
cp -R "$ENGINE/src" .
ln -s "$ENGINE/node_modules" node_modules
cp -R "$ENGINE"/public/{textures,fonts,emoji} public/
cp "$root"/docs/assets/{mark.svg,cafe.webp,camara.webp,voz.webp,noche.webp,pasos.webp,skate.webp} public/
node imagenes.cjs
cp public/post.png salida/post-cafe.png
for name in cafe camara voz noche pasos skate; do
  ffmpeg -loglevel error -loop 1 -i "public/$name.webp" -vf scale=540:810 -t 3.2 -r 20 -pix_fmt yuv420p -preset veryfast -an "public/$name.mp4"
done

# Las fotos se mantienen fijas. Un recorte por estilo basta para todos los fotogramas.
export OUTPUT_SIZE=540x810
cutout=("$ENGINE/.venv/bin/python" "$ENGINE/scripts/cutout.py" public/voz.mp4 0 0.04 20)
"${cutout[@]}" public/recorte
"${cutout[@]}" public/papel collage
mkdir public/fondo public/parallax
ffmpeg -loglevel error -i public/recorte/000000.webp public/layer1.png
ffmpeg -loglevel error -i public/noche.webp -vf 'scale=540:810,boxblur=9' public/layer0.png
ffmpeg -loglevel error -f lavfi -i color=0xcefa09:s=540x810 -i public/recorte/000000.webp -filter_complex overlay -frames:v 1 public/lima.png
cp public/layer*.png public/parallax/
ffmpeg -loglevel error -i public/layer1.png -vf 'scale=454:680,format=rgba,pad=540:810:43:130:color=black@0' -frames:v 1 fondo.png
cwebp -quiet -q 94 fondo.png -o public/fondo/000000.webp
for dir in recorte papel fondo; do
  for ((i=1; i<=62; ++i)); do
    dest=$(printf 'public/%s/%06d.webp' "$dir" "$i")
    if [[ ! -f "$dest" ]]; then ln "public/$dir/000000.webp" "$dest"; fi
  done
done
ffmpeg -loglevel error -loop 1 -i public/layer0.png -t 3.2 -r 20 -pix_fmt yuv420p public/fondo.mp4
bash "$here/practica.sh"
node render.mjs "$mode"
bash "$here/inicio.sh" "$mode"
if [[ "$mode" == final ]]; then
  bash "$here/mezclar.sh"
  node "$here/miniaturas.cjs" "$work" "$work/salida/miniaturas"
fi
echo "Resultados: $work/salida"
