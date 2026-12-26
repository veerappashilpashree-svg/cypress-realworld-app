#!/usr/bin/env bash
# Usage: run-one.sh <test id> <condition> <run number>
# Resets the data, runs one generated test once, and records the outcome.
id=$1; condition=$2; run=$3
mkdir -p results/logs
curl -fsS -X POST http://localhost:3001/testData/seed > /dev/null || { echo "reset failed"; exit 1; }
start=$SECONDS; log="results/logs/$id-$condition-$run.log"
if npx playwright test "/$id.spec" --reporter=line > "$log" 2>&1; then outcome=pass; rm "$log"; else outcome=fail; fi
echo "$id,$condition,$run,$outcome,$((SECONDS - start))" | tee -a results/results.csv
[ "$outcome" = pass ]
