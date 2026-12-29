#!/usr/bin/env bash
# El resumen usa los másteres originales para no duplicar sus transiciones.
set -euo pipefail
out="$PWD/salida"
sound="$ENGINE/public/sfx"
here=$(cd "$(dirname "$0")" && pwd)
python="$ENGINE/.venv/bin/python"
raw=(-f rawvideo -pix_fmt yuv420p)
input=("${raw[@]}" -s:v 540x810 -framerate 20 -i pipe:0)
# Cada escena dura 60 fotogramas. Forzar un fotograma clave al inicio evita
# descodificar segundos de video previos al abrir una ficha del catálogo.
encode=(-c:v libx264 -preset medium -g 60 -keyint_min 60 -sc_threshold 0 -movflags +faststart)

for k in cafe pasos voz camara noche skate; do
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$k.mp4")
  audio=(-stream_loop -1 -i original.flac)
  if [[ "$k" == noche ]]; then
    filter="volume=0.45,volume=0:enable='between(t,33.8,34.7)+between(t,36,39)+between(t,41.9,45)'"
    audio+=(-i "$sound/shutter.wav" -f lavfi -i "anoisesrc=c=pink:d=1.4:seed=124"
      -filter_complex "[1:a]${filter},afade=out:st=59:d=1[a];[2:a]asplit[b][c];[b]adelay=43100:all=1[b1];[c]adelay=37000:all=1[c1];[3:a]volume=.12,adelay=30000:all=1[noise];[a][b1][c1][noise]amix=inputs=4:duration=first:normalize=0[m]"
      -map 0:v:0 -map '[m]')
  else
    audio+=(-map 0:v:0 -map 1:a:0 -af "volume=.38,afade=out:st=$((${d%%.*} - 1)):d=1")
  fi
  ffmpeg -loglevel error -i "$k.mp4" -an "${raw[@]}" pipe:1 |
    "$python" "$here/transiciones.py" "$k" |
    ffmpeg -loglevel error -y "${input[@]}" "${audio[@]}" "${encode[@]}" -crf 23 -c:a aac -b:a 96k -t "$d" "$out/$k.mp4"
done

# Orden de las seis fichas accesibles desde la demo de portada.
ffmpeg -loglevel error -i cafe.mp4 -i voz.mp4 -i skate.mp4 -i pasos.mp4 -i camara.mp4 -i noche.mp4 \
  -filter_complex "[0:v]trim=9:12,setpts=PTS-STARTPTS[a];[1:v]trim=9:12,setpts=PTS-STARTPTS[b];[2:v]trim=48:51,setpts=PTS-STARTPTS[c];[3:v]trim=54:57,setpts=PTS-STARTPTS[d];[4:v]trim=21:24,setpts=PTS-STARTPTS[e];[5:v]trim=45:48,setpts=PTS-STARTPTS[f];[a][b][c][d][e][f]concat=n=6:v=1:a=0[o]" \
  -map '[o]' "${raw[@]}" pipe:1 |
  "$python" "$here/transiciones.py" demo |
  ffmpeg -loglevel error -y "${input[@]}" -stream_loop -1 -i original.flac \
    -map 0:v:0 -map 1:a:0 -af 'volume=.55,afade=out:st=17:d=1' \
    -t 18 "${encode[@]}" -crf 22 -c:a aac -b:a 128k "$out/demo.mp4"
