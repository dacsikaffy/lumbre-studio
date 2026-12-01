#!/usr/bin/env bash
# Cloud sessions only: Remotion can't download its own Chrome there, and it launches Chrome with
# --no-proxy-server, so Google Fonts never load (render times out on "Fetching ... font").
# This wrapper uses the pre-installed headless Chromium and routes it through the session proxy.
#   npx remotion render <Id> out/x.mp4 --browser-executable=scripts/cloud-chrome.sh
BIN="${CLOUD_CHROME_BIN:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}"
[ -x "$BIN" ] || BIN="$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | head -1)"
args=()
for a in "$@"; do
  case "$a" in --no-proxy-server|--proxy-server=*|--proxy-bypass-list=*) ;; *) args+=("$a") ;; esac
done
if [ -n "${HTTPS_PROXY:-${https_proxy:-}}" ]; then
  exec "$BIN" --proxy-server="${HTTPS_PROXY:-$https_proxy}" "${args[@]}"
fi
exec "$BIN" "${args[@]}"
