#!/usr/bin/env bash
# Converte um trecho do Dreamina para o site: H.264 480p sem áudio, 24 fps, quadro-chave a cada
# 6 quadros (a rolagem vai e volta sem travar), +faststart, e capa .webp do primeiro quadro.
# Uso: production/universo-3d/encode-filme.sh <entrada.mp4> <nome>   → public/filme/<nome>.mp4/.webp
set -euo pipefail
FF="${FFMPEG:-ffmpeg}"
in="$1"; name="$2"; out="$(dirname "$0")/../../public/filme"
mkdir -p "$out"
"$FF" -hide_banner -loglevel error -y -i "$in" -an -vf "scale=480:-2,fps=24" -c:v libx264 -profile:v main \
  -pix_fmt yuv420p -crf 27 -g 6 -keyint_min 6 -sc_threshold 0 -movflags +faststart "$out/$name.mp4"
"$FF" -hide_banner -loglevel error -y -i "$in" -vf "scale=480:-2" -frames:v 1 -c:v libwebp -quality 72 "$out/$name.webp"
ls -la "$out/$name.mp4" "$out/$name.webp"
