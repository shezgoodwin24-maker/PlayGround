#!/usr/bin/env bash
set -uo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

: "${CAPTURE_URL:?Set CAPTURE_URL}"
: "${CAPTURE_DIR:?Set CAPTURE_DIR}"

/usr/bin/time -p mkdir -p "$CAPTURE_DIR" || exit 1

runtime="$HOME/.local/share/omgithub-playwright"
config="$runtime/linux.json"
if [[ ! -f "$config" || ! -f "$runtime/node_modules/playwright/package.json" ]]; then
  echo "Playwright runtime is unavailable; temporary capture infrastructure failure." >&2
  exit 75
fi

/usr/bin/time -p test -s "$runtime/display" 2>/dev/null || {
  echo "Playwright display is unavailable; temporary capture infrastructure failure." >&2
  exit 75
}
DISPLAY_VALUE="$(/usr/bin/time -p cat "$runtime/display")"
if [[ ! "$DISPLAY_VALUE" =~ ^[0-9]+$ ]]; then
  echo "Invalid Playwright display; temporary capture infrastructure failure." >&2
  exit 75
fi
export DISPLAY=":$DISPLAY_VALUE"

/usr/bin/time -p node "$PROJECT_DIR/capture.cjs" "$runtime" "$config" "$CAPTURE_URL" "$CAPTURE_DIR"
status=$?
exit "$status"
