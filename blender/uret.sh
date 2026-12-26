#!/usr/bin/env bash
# Perde videolarını ve poster görsellerini yeniden üretir. Yarıda kalırsa eksik karelerden devam eder.
# Sıfırdan üretmek için geçici klasörü silin (perde.py değiştiyse mutlaka).
# Kullanım: bash blender/uret.sh <blender.exe> <gecici_klasor>
set -euo pipefail
BLENDER="$1"
TMP="$2"
cd "$(dirname "$0")/.."
for m in yatay dikey; do
  mkdir -p "$TMP/$m"
  eksik=""
  for i in $(seq 0 95); do
    [ -s "$TMP/$m/$(printf %03d "$i").png" ] || eksik="$eksik,$i"
  done
  [ -z "$eksik" ] || "$BLENDER" -b -P blender/perde.py -- "$m" "$TMP/$m" "${eksik#,}" >/dev/null
  ffmpeg -v error -y -framerate 30 -i "$TMP/$m/%03d.png" -filter_complex \
    "format=yuva444p,split[c][a];[a]alphaextract[a];[c]format=yuv444p[c];[c][a]vstack,format=yuv420p" \
    -c:v libx264 -crf 24 -preset slow -g 8 -movflags +faststart "public/perde/$m.mp4"
  ffmpeg -v error -y -i "$TMP/$m/000.png" -c:v libwebp -quality 82 "public/perde/$m-kapali.webp"
  ffmpeg -v error -y -i "$TMP/$m/095.png" -c:v libwebp -quality 82 "public/perde/$m-acik.webp"
  echo "$m tamam"
done
