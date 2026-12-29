#!/usr/bin/env bash
# Run from source root. Provide CHROME as a local executable and install playwright.
set -eu
: "${CHROME:?Set CHROME to the path of a Chromium executable}"
export CHROME
d="$(mktemp -d)"
trap 'if [ -n "${pid:-}" ]; then kill "$pid" 2>/dev/null || :; fi; rm -rf "$d"' EXIT
cp -R app/assets "$d/editor"
printf '%s\n' ';window.getA=d;window.getM=M' >> "$d/editor/assets/main-eeb31a7b.js"
python3 -m http.server 8719 --bind 127.0.0.1 --directory "$d/editor" > "$d/log" 2>&1 &
pid=$!
sleep .5
kill -0 "$pid"
timeout 35 python3 -u script-update/verify.py
