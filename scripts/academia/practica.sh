#!/usr/bin/env bash
# Ejecutar dentro del proyecto temporal de exportar.sh.
set -euo pipefail
mkdir -p practica
cp public/latte-0{1,2,3}.png public/cafe.webp practica/
cp public/post.png practica/post-cafe.png
cp public/cafe.mp4 practica/cafe.mp4
(cd practica && zip -q -X ../salida/practica-cafe.zip cafe.webp cafe.mp4 post-cafe.png latte-0{1,2,3}.png)
