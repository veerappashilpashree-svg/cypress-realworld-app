#!/usr/bin/env bash
# Usage: run-bug.sh <B01..B20>
# Runs every working test once against one planted bug.
for id in $(cat "$STUDY/working-tests.txt"); do bash "$STUDY/run-one.sh" "$id" "$1" 1 || true; done
