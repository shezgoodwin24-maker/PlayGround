#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

PORT="${PORT:-3000}"
OPENCODE_WEB_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"
DIST_DIR="$PROJECT_DIR/dist"

/usr/bin/time -p npm install --no-audit --no-fund
/usr/bin/time -p rm -rf "$DIST_DIR"
/usr/bin/time -p mkdir -p "$DIST_DIR"
/usr/bin/time -p cp index.html styles.css app.js "$DIST_DIR/"

/usr/bin/time -p mkdir -p "$OPENCODE_WEB_DIR"
/usr/bin/time -p python3 - "$OPENCODE_WEB_DIR/deployment-output.json" "$PROJECT_DIR" "$DIST_DIR" <<'PY'
import json, sys
metadata_path, project, directory = sys.argv[1:]
with open(metadata_path, "w", encoding="utf-8") as handle:
    json.dump({"project": project, "directory": directory}, handle)
PY

export PROJECT_DIR PORT
exec /usr/bin/time -p node "$PROJECT_DIR/static-server.cjs"
