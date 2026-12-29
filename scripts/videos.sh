#!/bin/sh
# Monta los vídeos a partir de los fotogramas: ida, pausa y vuelta, para que se repitan sin salto.
# Uso: scripts/videos.sh <carpeta con hero/ frontal/ lateral/ doble/>
set -e; mkdir -p public/media
for k in hero frontal lateral doble; do
  T=$(mktemp -d); i=0; F=$(ls "$1/$k"/*.png); U=$(echo "$F" | tail -1); P=$(echo "$F" | head -1)
  pon() { cp "$1" "$T/$(printf %03d $i).png"; i=$((i+1)); }
  [ $k = hero ] && { FPS=9; Q=8; } || { FPS=12; Q=10; }
  for f in $F; do pon "$f"; done; j=0; while [ $j -lt $Q ]; do pon "$U"; j=$((j+1)); done
  for f in $(echo "$F" | sort -r); do pon "$f"; done; j=0; while [ $j -lt 6 ]; do pon "$P"; j=$((j+1)); done
  V="minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,format=yuv420p"
  ffmpeg -v error -y -framerate $FPS -i "$T/%03d.png" -vf "$V" -c:v libx264 -crf 24 -preset slow -movflags +faststart -an "public/media/$k.mp4"
  ffmpeg -v error -y -i "public/media/$k.mp4" -c:v libvpx-vp9 -crf 36 -b:v 0 -row-mt 1 -an "public/media/$k.webm"
  [ $k = hero ] && M="$P" || M=$(echo "$F" | tail -4 | head -1)
  ffmpeg -v error -y -i "$M" -q:v 3 "public/media/$k.jpg"; rm -rf "$T"
done
ls -la public/media
