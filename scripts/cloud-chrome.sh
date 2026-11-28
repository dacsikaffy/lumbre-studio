#!/usr/bin/env bash
# Cloud sessions only (remotion.config.ts uses it on Linux when the file below exists).
# Remotion launches Chrome with --no-proxy-server; in the cloud container, outbound HTTPS
# (Google Fonts) must go through the session proxy, whose CA is already in Chrome's NSS store.
# This wrapper swaps the proxy flags and launches the container's Chrome Headless Shell.
SHELL_BIN=/opt/pw-browsers/chromium_headless_shell
args=()
for a in "$@"; do
  case "$a" in --no-proxy-server|--proxy-bypass-list=*) ;; *) args+=("$a") ;; esac
done
[ -n "${HTTPS_PROXY:-}" ] && args+=("--proxy-server=$HTTPS_PROXY")
exec "$SHELL_BIN" "${args[@]}"
