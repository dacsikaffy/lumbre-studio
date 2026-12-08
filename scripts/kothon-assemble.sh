#!/bin/bash
# Join muted chunk renders, mux the mastered mix, encode the delivery master and split it into parts under 100 MB.
#   bash scripts/kothon-assemble.sh <chunk-dir> <mix.wav> <out-dir> <name> [parts=4] [video kbps=3400]
# The parts are cut on forced keyframes, so they join back losslessly:
#   ffmpeg -f concat -safe 0 -i <(for f in <name>.part*.mp4; do echo "file '$PWD/$f'"; done) -c copy <name>.mp4
set -euo pipefail
CH=$1; MIX=$2; OUT=$3; NAME=$4; PARTS=${5:-4}; KB=${6:-3400}
mkdir -p "$OUT"
LIST=$(mktemp); for f in "$CH"/c[0-9][0-9].mp4; do echo "file '$(realpath "$f")'" >> "$LIST"; done
ffmpeg -loglevel error -y -f concat -safe 0 -i "$LIST" -c copy "$CH/joined.mp4"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$CH/joined.mp4")
echo "joined: $DUR s"
# part boundaries, evenly spaced, forced as keyframes
CUTS=$(python3 -c "d=$DUR;n=$PARTS;print(','.join(f'{d*i/n:.3f}' for i in range(1,n)))")
X264="-c:v libx264 -preset slow -tune animation -pix_fmt yuv420p -b:v ${KB}k -maxrate $((KB*2))k -bufsize $((KB*4))k -g 120 -force_key_frames $CUTS"
P=$(mktemp -d)
( cd "$P" && ffmpeg -loglevel error -y -i "$CH/joined.mp4" $X264 -pass 1 -an -f null /dev/null )
( cd "$P" && ffmpeg -loglevel error -y -i "$CH/joined.mp4" -i "$(realpath "$MIX")" -map 0:v -map 1:a $X264 -pass 2 \
    -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$(realpath "$OUT")/$NAME.master.mp4" )
rm -rf "$P" "$LIST"
ffmpeg -loglevel error -y -i "$OUT/$NAME.master.mp4" -map 0 -c copy -f segment -segment_times "$CUTS" -reset_timestamps 1 \
  -movflags +faststart "$OUT/$NAME.part%d.mp4"
for f in "$OUT/$NAME".part*.mp4; do n=${f##*.part}; mv "$f" "$OUT/$NAME.part$((${n%.mp4}+1))of$PARTS.mp4"; done
ls -la "$OUT"
