#!/usr/bin/env bash
# Usage: setup.sh <none|B01..B20> <normal|delayed>
# Prepares the renamed app, plants at most one bug, and starts the app.
set -euo pipefail
bug=$1; mode=$2; study=$(cd "$(dirname "$0")" && pwd)
git apply "$study/app-rename.patch"
git apply "$study/network-delay.patch"
if [ "$bug" != none ]; then git apply "$study/bugs/$bug.patch"; fi
if [ "$mode" = delayed ]; then export STUDY_DELAY=on; fi
nohup yarn dev > "$RUNNER_TEMP/app.log" 2>&1 &
npx wait-on --timeout 120s http://localhost:3000 tcp:3001
for i in $(seq 30); do curl -fsS -X POST http://localhost:3001/testData/seed > /dev/null && exit 0; sleep 1; done
exit 1
