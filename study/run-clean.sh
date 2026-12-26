#!/usr/bin/env bash
# Usage: run-clean.sh <normal|delayed> <part 0-4>
# Runs every fifth test 20 times. A test that fails its first 3 runs is stopped.
mode=$1; part=$2; n=0
for file in $(ls tests/*.spec.ts | sort); do
  id=$(basename "$file" .spec.ts)
  if [ $((n++ % 5)) -ne "$part" ]; then continue; fi
  fails=0
  for run in $(seq ${RUNS:-20}); do
    bash "$STUDY/run-one.sh" "$id" "$mode" "$run" || fails=$((fails + 1))
    if [ "$run" -eq 3 ] && [ "$fails" -eq 3 ]; then break; fi
  done
done
