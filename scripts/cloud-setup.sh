#!/usr/bin/env bash
# One-time setup for Claude Code cloud sessions (Linux). Safe to run again: every step
# skips itself when its result is already there.
#   bash scripts/cloud-setup.sh
set -euo pipefail
cd "$(dirname "$0")/.."

WHISPER_VERSION="v1.8.2"
WHISPER_DIR="tools/whisper"
WHISPER_BIN="$WHISPER_DIR/build/bin/whisper-cli"
MODEL="$WHISPER_DIR/models/ggml-small.bin"
SUDO=""; [ "$(id -u)" -ne 0 ] && command -v sudo >/dev/null 2>&1 && SUDO="sudo"

step() { printf '\n▶ %s\n' "$*"; }

# 1) Node dependencies
if [ -d node_modules/remotion ] && [ node_modules/.package-lock.json -nt package-lock.json ]; then
  step "npm ci: node_modules up to date, skipped"
else
  step "npm ci"
  npm ci --no-audit --no-fund
fi

# 2) ffmpeg (with loudnorm/ebur128 for master.mjs) + build tools for whisper.cpp
need_apt=()
command -v ffmpeg >/dev/null 2>&1 || need_apt+=(ffmpeg)
command -v cmake  >/dev/null 2>&1 || need_apt+=(cmake)
command -v g++    >/dev/null 2>&1 || need_apt+=(build-essential)
command -v git    >/dev/null 2>&1 || need_apt+=(git)
command -v curl   >/dev/null 2>&1 || need_apt+=(curl)
if [ ${#need_apt[@]} -gt 0 ]; then
  step "apt install ${need_apt[*]}"
  $SUDO apt-get update -y
  DEBIAN_FRONTEND=noninteractive $SUDO apt-get install -y --no-install-recommends "${need_apt[@]}"
else
  step "ffmpeg / cmake / g++ already installed, skipped"
fi

# 3) whisper.cpp $WHISPER_VERSION built in tools/whisper (Windows keeps its own bin/Release/*.exe)
if [ -x "$WHISPER_BIN" ]; then
  step "whisper-cli already built ($WHISPER_BIN), skipped"
else
  step "build whisper.cpp $WHISPER_VERSION"
  mkdir -p "$WHISPER_DIR"
  if [ ! -f "$WHISPER_DIR/CMakeLists.txt" ]; then
    tmp="$(mktemp -d)"
    git clone --depth 1 --branch "$WHISPER_VERSION" https://github.com/ggml-org/whisper.cpp.git "$tmp/whisper.cpp"
    # Copy the sources next to any existing Windows files (bin/, models/) without touching them.
    cp -rn "$tmp/whisper.cpp/." "$WHISPER_DIR/"
    rm -rf "$tmp"
  fi
  cmake -S "$WHISPER_DIR" -B "$WHISPER_DIR/build" -DCMAKE_BUILD_TYPE=Release -DWHISPER_BUILD_TESTS=OFF -DWHISPER_BUILD_EXAMPLES=ON -DBUILD_SHARED_LIBS=OFF
  cmake --build "$WHISPER_DIR/build" --config Release -j"$(nproc)" --target whisper-cli
fi

# 4) Whisper small model (~466 MB)
if [ -s "$MODEL" ]; then
  step "model already downloaded ($MODEL), skipped"
else
  step "download ggml-small.bin"
  mkdir -p "$(dirname "$MODEL")"
  curl -fL --retry 3 -o "$MODEL.part" https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin
  mv "$MODEL.part" "$MODEL"
fi

# 5) Chrome Headless Shell for Remotion
step "npx remotion browser ensure"
npx remotion browser ensure

# 6) Quick check
step "check"
ffmpeg -hide_banner -filters 2>/dev/null | grep -qE '\bloudnorm\b' && echo "  ffmpeg: ok (loudnorm)" || echo "  ! ffmpeg has no loudnorm filter"
"$WHISPER_BIN" --help >/dev/null 2>&1 && echo "  whisper-cli: ok" || echo "  ! whisper-cli does not run"
[ -s "$MODEL" ] && echo "  model: ok ($(du -h "$MODEL" | cut -f1))"
echo
echo "Done. Shorts: npx remotion render src/index.ts <Id> out/<id>.mp4 --concurrency=1"
