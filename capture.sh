#!/usr/bin/env bash
set -uo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

: "${CAPTURE_URL:?Set CAPTURE_URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR}"

/usr/bin/time -p mkdir -p "$CAPTURE_DIR"

runtime="$HOME/.local/share/omgithub-playwright"
config="$runtime/linux.json"
if [[ ! -f "$config" || ! -f "$runtime/node_modules/playwright/package.json" ]]; then
  echo "Playwright runtime is unavailable; temporary capture infrastructure failure." >&2
  exit 75
fi

/usr/bin/time -p bash -c 'test -s "$1"' _ "$runtime/display" 2>/dev/null || {
  echo "Playwright display is unavailable; temporary capture infrastructure failure." >&2
  exit 75
}
export DISPLAY=":$(cat "$runtime/display")"

/usr/bin/time -p node /tmp/capture-hearth-hollow.cjs "$runtime" "$config" "$CAPTURE_URL" "$CAPTURE_DIR"
